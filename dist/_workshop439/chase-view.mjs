import { CAMERA_PRESETS,CAMERA_RANGES } from './camera-settings.mjs';
// Shared, visual-only chase behavior. Sampling functions may be different for practice and race.
export const VIEW_SCALE=Object.freeze([.80,1,1.35]);
export const VIEW_HEIGHT=Object.freeze([-.29,0,.46]);
export const PEEK_YAW=139*Math.PI/180,LEAD_CLAMP=12*Math.PI/180;
const bound=(v,l,h)=>Math.max(l,Math.min(h,v));
const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
const heading=p=>Math.atan2(p.normal?.x??p.fx,-(p.normal?.z??p.fz));
const damp=(a,b,rate,dt)=>a+(b-a)*(1-Math.exp(-rate*dt));
export function visualView(){
 const base=CAMERA_PRESETS[1],fields=Object.keys(CAMERA_RANGES);
 let distance=1,peek=0,smooth=base.smooth,yaw=0,yawOrigin=0,yawClock=1,orbit=null,aim={...base},live={...base};
 return {
  set(o={}){
   if(Number.isInteger(o.distance)){distance=bound(o.distance,0,3);aim={...CAMERA_PRESETS[distance]};}
   for(const k of fields)if(Number.isFinite(o[k]))aim[k]=bound(o[k],...CAMERA_RANGES[k]);
   smooth=aim.smooth;
   if(o.orbit===null){if(orbit!==null){orbit=null;yawOrigin=yaw;yawClock=0;}}
   else if(Number.isFinite(o.orbit)){orbit=bound(o.orbit,-2.35,2.35);peek=0;}
   if(Number.isInteger(o.peek)){
    const next=bound(o.peek,-1,1);
    if(next!==peek){yawOrigin=yaw;yawClock=0;peek=next;if(peek)orbit=null;}
   }
   return {distance,peek,...aim,orbit};
  },
  reset(){distance=1;peek=0;aim={...base};live={...base};smooth=base.smooth;yaw=0;yawOrigin=0;yawClock=1;orbit=null;},
  step(dt){
   for(const k of fields)live[k]=damp(live[k],aim[k],smooth,dt);
   if(orbit!==null)yaw=damp(yaw,orbit,17,dt);
   else{
    yawClock=Math.min(1,yawClock+dt/.23);
    const e=yawClock*yawClock*yawClock*(10+yawClock*(-15+6*yawClock));yaw=yawOrigin+(peek*PEEK_YAW-yawOrigin)*e;
   }
   return {r:live.radius,h:live.height,fov:live.fov,smooth,yaw,orbit,distance,tilt:live.tilt,screenX:live.screenX,screenY:live.screenY,bank:live.bank,peek:Math.abs(yaw)>.12?Math.sign(yaw):peek};
  },
 };
}
// Screen-percentage motion is independent of the lens, steering and aim reference.
export function pilotFraming(){
 let lx=0,ly=0,ready=false;
 return {reset(){ready=false;},tick(dt,side,height,w,h,snap=false){
  if(!ready||snap){lx=side;ly=height;ready=true;}
  else{lx=damp(lx,side,5.7,dt);ly=damp(ly,height,5.7,dt);}
  const cross=bound(side/Math.max(8,w||30),-1,1)*.035;
  return {x:bound(cross+(side-lx)*.025,-.08,.08),y:bound((ly-height)*.022,-.05,.05)};
 }};
}
// Read the immediate bend in direction of travel and stop before the first
// material reversal: in an S-bend the next exit stays subordinate.
export function courseLook(sample,s,kph){
 const base=sample(s);if(!base)return {yaw:0,distance:0,used:0,reversed:false};
 const length=.78*Math.max(0,Number(kph)||0)/17.55;
 if(length<1.6)return {yaw:0,distance:length,used:0,reversed:false};
 let curvature=0,sign=0,last=base,pivot=base,used=0,reversed=false;
 for(let k=1;k<=6;k++){
  const p=sample(s+length*k/6);if(!p)break;
  const diff=angle(heading(p)-heading(last));
  if(sign&&diff*sign<-.19*Math.PI/180){reversed=true;break;}
  curvature+=diff;
  if(Math.abs(curvature)>.48*Math.PI/180&&!sign)sign=Math.sign(curvature);
  pivot=p;last=p;used=length*k/6;
 }
 const dx=pivot.x-base.x,dz=pivot.z-base.z;
 if(Math.hypot(dx,dz)<.5)return {yaw:0,distance:length,used,reversed};
 const yaw=angle(Math.atan2(dx,-dz)-heading(base));
 return {yaw:bound(yaw,-LEAD_CLAMP,LEAD_CLAMP),distance:length,used,reversed};
}

// Visual-only, distance-based preview. The caller samples the currently
// selected route, so a close parallel lane can never steal the camera.
export function raceCoursePreview(sample,s,kph){
 const metres=Math.max(0,Number(kph)||0)/17.55;
 const nearDistance=metres*.5,farDistance=metres*1.2;
 if(nearDistance<1.25)return {yaw:0,slope:0,pitch:0,nearDistance,farDistance,distance:farDistance,used:0,reversed:false};
 const base=sample(s),near=sample(s+nearDistance),far=sample(s+farDistance);
 const chord=(a,b)=>Math.atan2(b.y-a.y,Math.max(.1,Math.hypot(b.x-a.x,b.z-a.z)));
 const local=Math.asin(bound(base.normal?.y??0,-1,1));
 const approach=chord(base,near),exit=chord(near,far);
 // The exit receives the larger share so a summit starts lowering the lens
 // before the pilot begins descending. This is absolute, not body pitch.
 const slope=bound(.34*approach+.66*exit,-.64,.64);
 const yawLead=courseLook(d=>d===s?base:sample(d),s,metres*17.55*(1.20/.78));
 return {...yawLead,slope,local,pitch:bound(slope-local,-.52,.52),nearDistance,farDistance};
}

// Optical cues for the same underlying speed. The speed onset and boom
// lag are render-only, and cleared when a position is restored by the race.
export function flightOptics34(){
 let speed=0, previous=0, fov=0, thrust=0, oldBoost=false, brake=0, lift=0, ready=false;
 return {reset(){speed=previous=fov=thrust=brake=lift=0;ready=oldBoost=false;},
  tick(dt,{kph=0,boost=false,pitch=0,braking=0,snap=false,manual=0,nearby=0}={}){
   dt=bound(dt,0,.06);
   if(!ready||snap){speed=previous=kph;oldBoost=boost;thrust=brake=lift=0;ready=true;}
   const pace=bound((kph-270)/300,0,1), target=(kph-previous)/Math.max(dt,.016);
   speed=damp(speed,kph,4.7,dt);previous=kph;
   if(boost&&!oldBoost)thrust=.96;
   else thrust=damp(thrust,0,3.5,dt);
   oldBoost=boost;
   brake=damp(brake,bound(braking,0,1),braking>brake?6:3.6,dt);
   lift=damp(lift,bound(pitch,-.75,.75),5.1,dt);
   const auto=1-bound(Math.abs(manual)/1.2,0,1), rush=bound((speed-275)/295,0,1);
   const wide=1.8*rush+1.55*pace+1.55*thrust+.35*(boost?1:0)-.72*brake;
   fov=damp(fov,wide,5.7,dt);
   return {fov:bound(fov,-.65,4.85)*auto,
    boom:bound(.43*thrust+.13*rush-.25*brake+.13*bound(nearby,0,1),-.24,.57)*auto,
    height:bound((pitch-lift)*-.80,.0-.54,.54)*auto,
    strength:pace, onset:thrust, acceleration:bound(target,-300,300), brake};
  }};
}

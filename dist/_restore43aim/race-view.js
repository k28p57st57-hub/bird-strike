import {routeGuide435} from './course-guide-435.mjs';
import {mainSightRay432} from './race-combat.mjs';
import {courseCamera442,cameraCourseState442} from './course-camera-442.mjs';
import {airEffects43} from './air-effects-43.js';
import {contactPose42} from './race-contact-42.mjs';
import {actualYaw41} from './flight-maneuvers-41.mjs';
import {buildRollTrail38} from './roll-trail-38.js';
import {armorStrain35} from './combat-style-35.mjs';
import {rearPose31} from './rear-look-31.mjs?v=310';
import * as T from './vendor/three.module.js';
import { sampleRace } from './race-course.mjs?v=21';
import {visualView,courseLook,pilotFraming,raceCoursePreview,flightOptics34} from './chase-view.mjs';
import {makeFlightAir34} from './flight-air-34.js';
import {makeRaceFx,combatFrame} from './race-fx.mjs?v=410';
import {PERFECT_LINE_RADIUS} from './loadouts-25.mjs';

const PI=Math.PI, D2R=PI/180;
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const n=(x,f=0)=>Number.isFinite(x)?x:f;
const lerp=(a,b,u)=>a+(b-a)*u;
const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const palette=[
 {color:0x1f8594,wing:0x75e2d8,flame:0x70eeff,num:'06'},
 {color:0xc07614,wing:0xffd458,flame:0xffba70,num:'12'},
 {color:0x7047a5,wing:0xb8a7eb,flame:0xb8b2ff,num:'33'},
 {color:0x3865ad,wing:0x78adff,flame:0x8ebdff,num:'04'},
 {color:0xb64559,wing:0xffa1c4,flame:0xff919f,num:'52'},
 {color:0x526b2b,wing:0xc4e878,flame:0xccff9b,num:'18'},
 {color:0x354956,wing:0xe3edec,flame:0x95d9fb,num:'41'},
 {color:0x1c577c,wing:0x71d7ff,flame:0x90dfff,num:'73'},
 {color:0x754133,wing:0xffaa89,flame:0xffa959,num:'64'},
 {color:0x4e5497,wing:0xc5c2ff,flame:0xacb6ff,num:'85'},
 {color:0x3a6c3a,wing:0x99f0a2,flame:0xa0d99e,num:'97'}
];
export const raceRivalLooks=Object.freeze(palette.map(x=>Object.freeze({...x})));
const digit=['abcedf','bc','abged','abgcd','fgbc','afgcd','afgcde','abc','abcdefg','abfgcd'];
const edgeMap={a:[0,1,1,1],b:[1,1,1,.5],c:[1,.5,1,0],d:[0,0,1,0],e:[0,0,0,.5],f:[0,.5,0,1],g:[0,.5,1,.5]};
const plateGeometry=new T.PlaneGeometry(.28,.198);
const cone=new T.ConeGeometry(.068,.43,5,1,true);
const accentsGeo=(()=>{
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-1.00,.80,.63,-.83,.80,.52,-.78,.80,.61, -.83,.80,.52,-.66,.80,.61,-.78,.80,.61, 1,.80,.63,.78,.80,.61,.83,.80,.52, .83,.80,.52,.78,.80,.61,.66,.80,.61],3));g.computeVertexNormals();return g;
})();
const numberCache=new Map();
function numberGeometry(tag){
 tag=String(tag).padStart(2,'0').slice(-2);if(numberCache.has(tag))return numberCache.get(tag);
 const pts=[];
 for(let i=0;i<2;i++)for(const s of digit[Number(tag[i])]){
  const q=edgeMap[s];const x=-.104+i*.121+q[0]*.081,y=-.062+q[1]*.124,
   x1=-.104+i*.121+q[2]*.081,y1=-.062+q[3]*.124,h=.008,z=.0025;
  const dx=q[0]===q[2]?h:0,dy=q[1]===q[3]?h:0;
  pts.push(x-dx,y-dy,z,x+dx,y+dy,z,x1+dx,y1+dy,z, x-dx,y-dy,z,x1+dx,y1+dy,z,x1-dx,y1-dy,z);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();numberCache.set(tag,g);return g;
}
function adaptRival(source,id,number){
 // Clone shared material at most once per palette. CPU fading never affects player or garage.
 const style=palette[id],model=source?.root??source??new T.Group();
 const mats=new Map(), flames=[], jColor=new T.Color(style.flame);
 model.traverse(o=>{
  if(!o.isMesh||!o.material)return;
  const map=m=>{
   if(!mats.has(m)){
    const c=m.clone(),isJet=m.blending===T.AdditiveBlending;
    if(isJet&&c.color)c.color.copy(jColor);
    mats.set(m,{m:c,opacity:n(c.opacity,1),transparent:c.transparent,depthWrite:c.depthWrite});
   }
   return mats.get(m).m;
  };
  o.material=Array.isArray(o.material)?o.material.map(map):map(o.material);
 });
 const shell=new T.MeshStandardMaterial({color:style.color,roughness:.71,side:T.DoubleSide});
 const accent=new T.MeshBasicMaterial({color:style.wing,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide});
 const jet=new T.MeshBasicMaterial({color:style.flame,transparent:true,opacity:.68,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
 const p=new T.Group();p.name='RIVAL NUMBER DETAIL';p.position.set(0,.875,.47);p.rotation.x=-.15;
 p.add(new T.Mesh(plateGeometry,shell),new T.Mesh(numberGeometry(number??style.num),lit));
 model.add(p,new T.Mesh(accentsGeo,accent));
 for(let side of [-1,1]){
  const q=new T.Mesh(cone,jet);q.rotation.x=PI*.5;q.position.set(side*.18,.77,.54);
  model.add(q);flames.push(q);
 }
 for(const m of [shell,lit,accent,jet])mats.set(m,{m,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});
 const hinges=[-1,1].map(s=>model.getObjectByName('hinge42:'+s)??model.getObjectByName('hinge41:'+s));
 return {model,mats:[...mats.values()],flames,hinges,details:[p,model.getObjectByName("swappable gear LOD")].filter(Boolean),alpha:1,style};
}
function resolveList(state){return state?.pilots??state?.racers??(state?.player?[state.player,...(state.rivals??[])]:[]);}
function data(p){
 const f=p?.flight??{},q=p?.position??p?.pos??f.position??f.pos??p??{};
 const yaw=n(p?.yaw,n(f.yaw,n(p?.heading,n(f.heading))));
 const deg=!!p?.anglesInDegrees;
 let speed=n(p?.speedKph,n(p?.speedKmh,n(p?.kph,n(f.kph,n(p?.speed,n(f.speed))))));
 if(p?.speedMps!=null&&p?.speedKph==null&&p?.speedKmh==null&&p?.kph==null&&f.kph==null)speed=n(p.speedMps)*3.6;
 return {
  x:n(q.x,n(f.x)),y:n(q.y,n(f.y)),z:n(q.z,n(f.z)),
  yaw:deg?yaw*D2R:yaw,pitch:n(p?.pitch,n(f.pitch))*(deg?D2R:1),
  bank:n(p?.bank,n(p?.roll,n(f.bank,n(f.roll))))*(deg?D2R:1),
  speed,velocityPitch:n(p?.velocityPitch,n(f.velocityPitch,n(p?.pitch,n(f.pitch))))*(deg?D2R:1),
  steer:n(p?.steer,n(p?.controlX,n(f.controlX,n(f.bank)*1.65))), lift:n(p?.lift,n(p?.controlY,n(f.controlY))), roll:n(p?.barrelRoll,n(f.roll)),
  boost:!!(p?.boosting??f.boosting??p?.activeBoost),dive:!!(p?.dive??f.dive), recovery:!!(p?.recovery?.active??p?.recovering??f.recovering??(p?.recovery?.mode==='outside')),finish:p?.finishTime,
  id:p?.id??p?.index,name:p?.name,rank:p?.rank??p?.place
 };
}
const timeSinceRelease41=(now,t)=>now-(t??-Infinity);
const polar=(out,yaw)=>out.set(Math.sin(yaw),0,-Math.cos(yaw));
function chaseYaw(a,b,k,dt){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*(1-Math.exp(-k*dt));}

export function makeRaceView({scene,camera,rig,ghostFactory,streaks=true,cameraObstacle=null,lookAhead=true}){
 const view=visualView(), framing=pilotFraming(),courseFollow442=cameraCourseState442();
 const courseEye442=vec(),courseAxis442=vec(),courseUp442=vec(),courseRight442=vec(),courseAnchor442=vec();
 const group=new T.Group();group.name='BAYFRONT / CPU x7';group.visible=false;scene.add(group);
 const air43=airEffects43(group);let slipCamera43=0;
 const fx=makeRaceFx(group), wind34=makeFlightAir34(group), optics34=flightOptics34(),rollTrail38=buildRollTrail38(group);
 /** At most 1 lightweight rival mesh per occupied grid slot; no full hero rigs for CPU. */
 const rivals=palette.map((s,i)=>{const b=adaptRival(ghostFactory?.(s.color),i);b.model.visible=false;b.variant='falcon:axel';group.add(b.model);return b;});
 const axis=new T.Vector3(0,0,1);
 const centerGate=new T.Group();
 const perfectMat=new T.MeshBasicMaterial({color:0xffd67a,transparent:true,opacity:.91,depthWrite:false,side:T.DoubleSide});
 const ring=new T.Mesh(new T.TorusGeometry(PERFECT_LINE_RADIUS,.034,5,32),perfectMat);
 centerGate.add(ring);centerGate.visible=false;group.add(centerGate);
 const driftGeo41=new T.BufferGeometry(),driftPoints41=new Float32Array(6*6);
 driftGeo41.setAttribute('position',new T.BufferAttribute(driftPoints41,3).setUsage(T.DynamicDrawUsage));
 const driftTrail41=new T.LineSegments(driftGeo41,new T.LineBasicMaterial({color:0xbdeaff,transparent:true,opacity:.4,depthWrite:false}));
 driftTrail41.frustumCulled=false;driftTrail41.visible=false;group.add(driftTrail41);
 const slipGeo=new T.BufferGeometry(),slipArray=new Float32Array(12*6);
 slipGeo.setAttribute('position',new T.BufferAttribute(slipArray,3).setUsage(T.DynamicDrawUsage));
 const slipLine=new T.LineSegments(slipGeo,new T.LineBasicMaterial({color:0xbbe4dc,transparent:true,opacity:0,depthWrite:false}));
 slipLine.frustumCulled=false;slipLine.visible=false;group.add(slipLine);
 const trailGeo=new T.BufferGeometry(),points=new Float32Array(13*6);
 trailGeo.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage));
 const rivalsTrails=palette.map(p=>{
  const g=new T.BufferGeometry(),v=new Float32Array(12);g.setAttribute('position',new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage));
  const l=new T.LineSegments(g,new T.LineBasicMaterial({color:p.wing,transparent:true,opacity:.60,depthWrite:false}));
  l.frustumCulled=false;l.visible=false;group.add(l);return {l,g,v,previous:Infinity};
 });
 const wakeGeo=new T.BufferGeometry(),water=new Float32Array(12*6);
 wakeGeo.setDrawRange(0,24);
 wakeGeo.setAttribute('position',new T.BufferAttribute(water,3).setUsage(T.DynamicDrawUsage));
 const wake=new T.LineSegments(wakeGeo,new T.LineBasicMaterial({color:0xe2f6ee,transparent:true,opacity:.4,depthWrite:false}));
 wake.frustumCulled=false;wake.visible=false;group.add(wake);
 const trail=new T.LineSegments(trailGeo,new T.LineBasicMaterial({color:0xc5efff,transparent:true,opacity:.56,depthWrite:false}));
 trail.frustumCulled=false;trail.visible=false;group.add(trail);
 const f=vec(),side=vec(),desired=vec(),body=vec(),pos=vec(),look=vec(),target=vec(),viewForward=vec(),up=vec(0,1,0),flightDir=vec(),unit=vec();
 let active=false,first=true,elapsed=0,camYaw=0,camPitch=0,camBank=0,stats={nearest:null,tags:[]},last=vec(),slowBoost=0,startBlend=1, coursePeek=0,coursePitch=0,courseYaw=0, subVisual=0, hitVisual=0;
 let collisionZoom=1, rearBlend34=0, shoulderRoom34=0;
 const rearPoint=vec(), rearEye34=vec(), rearAxis34=vec();
 const packCenter=vec(),projectionCenter=vec(), opticalForward=vec(), collisionOrigin=vec();
 const rivalForward=vec(),rivalSide=vec(),wPoint=vec(),cuePoint=vec(),heelProbe=vec();
 function reset(){courseFollow442.reset();slipCamera43=0;air43.clear();view.reset();framing.reset();optics34.reset();wind34.reset();rollTrail38.reset();rearBlend34=shoulderRoom34=0;collisionZoom=1;fx.reset();first=true;elapsed=0;stats={nearest:null,tags:[]};for(const a of rivals)a.alpha=1;slipLine.visible=trail.visible=wake.visible=driftTrail41.visible=false;slowBoost=0;startBlend=1;coursePeek=0;coursePitch=0;courseYaw=0;subVisual=hitVisual=0;for(const a of rivalsTrails){a.previous=Infinity;a.l.visible=false;}}
 function enter(){active=true;group.visible=true;reset();}
 function exit(){active=false;group.visible=false;centerGate.visible=false;camera.up.copy(up);}
 function tick(dt,state,events=[],options={}){
  if(!active||!state)return stats;
  const film34=state.config?.race34===true;
  const light=options.quality==='light',soft=!!options.soft;
  dt=clamp(dt,0,.06);elapsed+=dt;
  const pilots=resolveList(state);if(!pilots.length)return stats;
  const firstPilot=state.player??pilots[0],p=data(firstPilot),fc=firstPilot.flight??{},pc=firstPilot.combat??{};
  const victory=state.resultVisual&&Number.isFinite(firstPilot.finishTime)&&firstPilot.rank<=3?Math.min(8,state.resultVisual.age):undefined;
  const fxState=combatFrame(state,firstPilot),eventList=Array.isArray(events)?events:[];
  const actor=e=>e.source??e.pilot;
  const shotEvents=eventList.filter(e=>e.type==='fire'&&e.kind!=='sub'&&actor(e)===p.id).reduce((n,e)=>n+(e.count??1),0);
  const subEvent=eventList.some(e=>e.type==='sub-fire'&&actor(e)===p.id);
  subVisual=Math.max(0,subVisual-dt);
  if(subEvent)subVisual=.68;
  const bump42=state.config?.stage42?contactPose42(firstPilot,state.elapsed):null;
  const contact41=eventList.some(e=>e.type==='contact'&&(e.target===p.id||e.pilot===p.id||e.source===p.id));
  const blastHit41=eventList.some(e=>e.type==='hit'&&e.target===p.id&&['sub','missile','mine','blast'].includes(e.kind));
  const playerHit=eventList.some(e=>(['hit','obstacle'].includes(e.type)||e.type==='contact'&&!e.grade42)&&(e.target??e.pilot)===p.id);
  hitVisual=playerHit?1:Math.max(0,hitVisual-dt*4.8);
  const theAbility=firstPilot.abilities32, jetTechnique=!!theAbility&&Math.max(theAbility.hoverUntil??0,theAbility.fallUntil??0,theAbility.skimBoostUntil??0)>state.elapsed;
  const countdown=['countdown','ready','start'].includes(state.phase),cameraView=view.step(dt);
 const gridPrime=countdown&&state.config?.start39?clamp(1-(state.countdown??3)/3,0,1):0;
  body.set(p.x,p.y,p.z);const jump=body.distanceTo(last)>55, snap=first||jump;
  const chase41=fc.flight41?actualYaw41(fc):p.yaw;
  if(snap){camYaw=chase41;camBank=p.bank;camPitch=p.velocityPitch;}
  else{
   camYaw=chaseYaw(camYaw,chase41,cameraView.smooth,dt);
   camPitch=damp(camPitch,p.velocityPitch,cameraView.smooth*.50,dt);camBank=damp(camBank,p.bank,cameraView.smooth,dt);
  }
  first=false;last.copy(body);
  let proximity=0;
  if(film34&&!countdown)for(const other of pilots){
   if(other===firstPilot||other.finishTime!=null||other.combat?.ejectUntil>state.elapsed)continue;
   const q=other.flight??other, dx=q.x-p.x,dz=q.z-p.z,dy=q.y-p.y;
   const across=dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw);
   const ahead=dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw);
   if(Math.abs(dy)<3&&Math.abs(ahead)<3.8&&Math.abs(across)<5.4&&Math.abs(across)>1)
    proximity=Math.max(proximity,(1-Math.abs(across)/5.7)*(1-Math.abs(ahead)/4));
  }
  shoulderRoom34=damp(shoulderRoom34,proximity,5.1,dt);
  const kinetics=film34?optics34.tick(dt,{kph:p.speed,boost:p.boost,pitch:p.velocityPitch,
   braking:n(fc.brakeAmount),snap,manual:cameraView.yaw,nearby:shoulderRoom34}):{boom:0,height:0,fov:0,strength:0};
  rig.root.visible=true;rig.root.position.copy(body);rig.root.rotation.set(0,-p.yaw,-(p.roll+n(fc.slideBank43)),'YXZ');
  rig.tick(dt,{mode:countdown?'takeoff':'flight',gridPrime,launchDash:firstPilot.start39?.until>state.elapsed,speed:clamp(p.speed/(firstPilot.loadout?.speed??418),0,1),pitch:p.pitch,velocityPitch:p.velocityPitch,controlX:p.steer,controlY:p.lift,takeoffProgress:countdown?.19+.08*gridPrime:1,bank:p.bank,boost:p.boost,dive:p.dive,braking:!!firstPilot.flight?.braking,brakeAmount:n(firstPilot.flight?.brakeAmount),fire:!!fc.fire&&!fxState.ejected,shotEvents:fxState.ejected?0:shotEvents,sub:subVisual>0&&!fxState.ejected,heat:n(fc.heat),overheat:n(fc.overheat),deflect:n(pc.deflectUntil)>state.elapsed,victory,attackBoost:firstPilot.attackBoost31?.until>state.elapsed,jetTechnique,
   hit:Math.max(fxState.effectHit,hitVisual),staggerShake:n(fxState.staggerShake),staggerJetSide:n(fxState.staggerJetSide),staggerPower:n(fxState.staggerPower),edge:fxState.edge,boostRemaining:fc.boosting?n(fc.boost)*(firstPilot.loadout?.boostSeconds??7):0,...(firstPilot.loadout?.craft?.stage441?{frameFold441:!!firstPilot.abilities32?.foldArmed441,slideSign43:fc.slideSign43,slideDuration43:fc.slideDuration43,wake441:(firstPilot.slipstream?.seconds??0)>=.8||(firstPilot.slipstream?.release441??-Infinity)+.8>state.elapsed}:{}),spool:fc.spool,systemLevel:fc.steadyLevel??0,unstoppableStage:fc.steadyLevel??0,steadyLevel:fc.steadyLevel??0,aimDirection:pc.aimDirection,
   contactPose42:bump42,vector42:fc.vector42??0,intercept42:pc.interceptCue42!=null||pc.interceptFx42>state.elapsed,reserve42:Math.min(1,((fc.reserve42??0)+(fc.reserveSpend42??0))/.65),echo42:!!pc.echoTrap42||!!fc.routeEcho42,
   rollAmount:Number(fc.rollDuration)>0?1:0,slideBank43:n(fc.slideBank43),drift41:fc.drift41,boostFraction:fc.boost,boostEnergy:fc.boost,contact41,blastHit41,lock41:pc.subReady?1:0,hyenaCharge41:timeSinceRelease41(state.elapsed,pc.lastRelease32)>=1.5,subCooldown:Math.max(0,n(pc.subReadyAt)-state.elapsed),
   fan40:n(firstPilot.abilities32?.fan40)>state.elapsed,static40:n(firstPilot.abilities32?.static40)>=1.2,cruise40:n(firstPilot.abilities32?.cruise40)>state.elapsed,plate40:n(pc.plateUntil40)>state.elapsed,
   ...(fxState.ejected?{ejectAge:3*fxState.ejectProgress}:{}),folded:false,raceDisplay:true,combatStyle35:!!state.config?.combat35,identity36:firstPilot.flight?.identity36,kinetics34:film34?kinetics:null,time:elapsed});

  polar(f,camYaw);side.set(Math.cos(camYaw),0,Math.sin(camYaw));
  const scale=2.16/clamp(n(camera.aspect,2.16),1.45,2.35);
  startBlend=countdown?1:damp(startBlend,0,5.9,dt);
  let gridOffset=0;
  if(startBlend>.012&&pilots.length>1){
   for(const raw of pilots){const a=data(raw);gridOffset+=((a.x-p.x)*side.x+(a.z-p.z)*side.z)/pilots.length;}
   gridOffset=clamp(gridOffset,-11,11)*startBlend;
  }
  slowBoost=damp(slowBoost,p.boost?1:0,p.boost?5.4:4.25,dt);
  const pr=firstPilot.projection,course=state.course?.sampleRace??sampleRace;
  const route=firstPilot.routeLock??(lookAhead&&pr?.route!=='shared'?pr?.route:null)??'shared';
  const peekAhead=pr&&!countdown&&course(pr.s+28,route);
  const readPath=s=>course(s,route);
  const previewAllowed=pr&&!countdown&&!p.recovery;
  const lead=previewAllowed?(lookAhead?raceCoursePreview(readPath,pr.s,p.speed):courseLook(readPath,pr.s,p.speed))
   :{yaw:0,slope:0,pitch:0,distance:0,used:0,reversed:false};
  courseYaw=snap?(lookAhead?lead.yaw:0):damp(courseYaw,lead.yaw,8.7,dt);
  coursePitch=snap?n(lead.slope):damp(coursePitch,n(lead.slope),6.5,dt);
  const ledge=peekAhead?clamp((peekAhead.y-p.y)*.027,-.57,.59):0;
  coursePeek=snap?ledge:damp(coursePeek,ledge,4.6,dt);
  const forwardBias=1-clamp(Math.abs(cameraView.yaw)*1.8,0,1);
  // Heavy launch rig has longer legs and downward exhaust. Keep the same
  // predictive look and selected screen anchor, only clear the larger hull.
  const hullRoom=firstPilot.loadout?.craftId==='ostrich'?.58:0;
  const rr=lerp(cameraView.r,1,startBlend);
  // Reposition the boom as well as panning the lens. A lens pan alone is
  // cancelled by the screen-space pilot anchor and barely reveals a climb.
  const climbRoom=lookAhead&&!countdown?clamp((coursePitch-.12)*2,0,.9)*(1-startBlend)*forwardBias:0;
  const boomHeight=lookAhead&&!countdown?clamp(-coursePitch*3.55,-2.15,2.15)*(1-startBlend)*forwardBias:0;
  const bendRoom=lookAhead&&!countdown?-courseYaw*3.65*(1-startBlend)*forwardBias:0;
  const slide43=fc.slideDuration43>0, slideT43=slide43?1-fc.slideDuration43/(fc.slideSpan43||.3):1;
  const slideLag43=slide43?Math.sin(Math.PI*clamp(slideT43,0,1))*-(fc.slideSign43??0)*.84:0;
  slipCamera43=snap?0:damp(slipCamera43,slideLag43,slide43?13:6,dt);
  desired.copy(body).addScaledVector(f,-(((4.75+hullRoom)*scale+(film34?kinetics.boom:slowBoost*.14)+climbRoom)*rr+startBlend*17.0*scale)).addScaledVector(side,gridOffset-camBank*.43+bendRoom+(bump42?.shake??0)+slipCamera43);
  desired.y+=(3.00+cameraView.h+startBlend*1.15+boomHeight+kinetics.height)*scale+clamp(-camPitch*.95,-.64,1.05);camera.position.copy(desired);
  look.copy(body).addScaledVector(f,(2.32+4*startBlend)*scale).addScaledVector(side,gridOffset);
  look.y+=1.18+clamp(Math.sin(camPitch)*1.13,-.75,.45)-(p.dive?.15:0)+coursePeek;
  if(Math.abs(cameraView.yaw)>.001&&!countdown){
   desired.sub(body).applyAxisAngle(up,-cameraView.yaw).add(body);
   look.sub(body).applyAxisAngle(up,-cameraView.yaw).add(body);
   camera.position.copy(desired);
  }
  // Pan the lens only. The model stays on the simulated heading and steering axes remain unchanged.
  if(Math.abs(courseYaw)>.00001&&!countdown){
   look.sub(camera.position).applyAxisAngle(up,-courseYaw*forwardBias).add(camera.position);
  }
  if(!countdown){
   collisionOrigin.copy(body);collisionOrigin.y+=.75;
   const blocked=cameraObstacle?.(collisionOrigin,desired);
   const want=Number.isFinite(blocked)?clamp(blocked-.08,.22,1):1;
   collisionZoom=want<collisionZoom?want:damp(collisionZoom,want,6,dt);
   camera.position.copy(collisionOrigin).lerp(desired,collisionZoom);
   const ax=look.x-camera.position.x,az=look.z-camera.position.z,len=Math.max(.5,Math.hypot(ax,az));
   const localTilt=Math.sin(camPitch)*(film34?18:15);
   // Independently pan the optical axis; neither bank nor recoil is fed into
   // the preview. In a manual look, hand control takes precedence.
   const pitchDeg=lookAhead
    ?clamp(cameraView.tilt-localTilt*(1-.55*forwardBias)-coursePitch/D2R*(film34?.73:.70)*forwardBias,-21,46)
    :clamp(cameraView.tilt-localTilt-coursePeek*4+(p.dive?2:0),-8,47);
   look.y=camera.position.y-Math.tan(pitchDeg*D2R)*len;
  }
  if(state.resultVisual?.right){const a=clamp(state.resultVisual.age,0,4)/4;
   const angle=-.60*Math.sin(a*1.5);
   camera.position.sub(body).applyAxisAngle(up,angle).add(body);
   look.sub(body).applyAxisAngle(up,angle).add(body);
  }
  // Only geometry sets the race camera's automatic orientation. The body is
  // a positional anchor, not an optical reference. Manual look is an offset
  // on this same axis; the HUD projects the simulated weapon ray afterward.
  const aim442=lookAhead&&state.course?.sampleRace&&pr&&!countdown&&!fxState.ejected&&!state.resultVisual&&state.phase==='race'
   ?courseCamera442(readPath,pr.s,p.speed,true):null;
  const guide442=courseFollow442.step(dt,aim442,false,snap);
  const follow442=!!aim442;
  if(follow442){
   const y=guide442.yaw+cameraView.yaw,p2=clamp(guide442.pitch-(cameraView.tilt-16)*D2R,-1.13,1.13),c=Math.cos(p2);
   courseAxis442.set(Math.sin(y)*c,Math.sin(p2),-Math.cos(y)*c);
   courseRight442.set(Math.cos(y),0,Math.sin(y));
   courseUp442.crossVectors(courseRight442,courseAxis442).normalize();
   // A stable world-space point keeps gun aiming, animation, wing roll and
   // shot recoil from pulling either the camera position or view direction.
   courseAnchor442.copy(body).y+=.95;
   const boom=(6.85+hullRoom+startBlend*3.3)*scale*cameraView.r;
   const tan=Math.tan(clamp(camera.fov,37,72)*D2R/2);
   const sy=clamp(cameraView.screenY+(cameraView.h-.34)*.023,.53,.73);
   const sx=clamp(cameraView.screenX-clamp(aim442.corner*.13,-.052,.052),.29,.71);
   courseEye442.copy(courseAnchor442).addScaledVector(courseAxis442,-boom)
    .addScaledVector(courseRight442,(1-2*sx)*boom*tan*camera.aspect)
    .addScaledVector(courseUp442,(2*sy-1)*boom*tan);
   const obstacle=cameraObstacle?.(courseAnchor442,courseEye442);
   if(Number.isFinite(obstacle)&&obstacle<1)courseEye442.lerp(courseAnchor442,1-clamp(obstacle-.07,.34,1));
   camera.position.copy(courseEye442);
   look.copy(courseAxis442).multiplyScalar(28).add(camera.position);
  }
  camera.up.copy(up);camera.lookAt(look);
  if(!follow442)camera.rotateZ(-clamp(camBank,-.7,.7)*cameraView.bank);
  camera.updateMatrixWorld();
  const fw=cameraView.fov+(follow442?3.25*clamp((p.speed-270)/300,0,1):(film34?kinetics.fov:slowBoost*1.25)+(p.dive?.35:0))+(camera.aspect<1.25?3:0);
  camera.fov=damp(camera.fov,fw,8,dt);
  // Keep framing independent of the actual boom height and the downward look angle.
  // HUD points and radar use the finished inverse matrix below.
  camera.updateProjectionMatrix();
  if(!fxState.ejected&&rig.pack?.localToWorld)rig.pack.localToWorld(packCenter.set(0,.24,.34));
  else packCenter.copy(body).y+=fxState.ejected?1.35:.95;
  projectionCenter.copy(packCenter).project(camera);
  if(!follow442&&!countdown&&Number.isFinite(projectionCenter.x+projectionCenter.y)){
   const hand=framing.tick(dt,n(pr?.lateral),n(pr?.vertical),n(pr?.halfW,30),n(pr?.halfH,21),snap);
   const inset=clamp(n(state.previewInset),0,.48),bottom=clamp(n(state.previewBottom),0,.50);
   const sx=inset+(1-inset)*clamp(cameraView.screenX+hand.x-slipCamera43*.091,.26,.74),sy=(1-bottom)*clamp(cameraView.screenY+hand.y,.49,.73);
   const returnWeight=1-clamp(Math.abs(cameraView.yaw)*.16,0,.29), gridMix=1-startBlend;
   const resultX=state.resultVisual?.right?.78:sx;
   const xDelta=clamp(resultX*2-1-projectionCenter.x,-.92,.92)*returnWeight*gridMix;
   const yDelta=clamp(1-sy*2-projectionCenter.y,-1.1,1.1)*returnWeight*gridMix;
   camera.projectionMatrix.elements[8]-=xDelta;camera.projectionMatrix.elements[9]-=yDelta;
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
   projectionCenter.copy(packCenter).project(camera);
  }else framing.reset();
  // Compute chase follow every frame, then override rendering only. Releasing lands at the live chase view.
  const requestRear=options.rearHeld===true&&!fxState.ejected&&state.phase==='race';
  if(film34)rearBlend34=clamp(rearBlend34+(requestRear?1:-1)*dt/.19,0,1);
  const rearHeld=requestRear||(film34&&rearBlend34>1e-5);
  if(rearHeld){
   const pose=rearPose31(p);
   rearEye34.fromArray(pose.eye);
   if(film34&&rearBlend34<1){
    const b=rearBlend34*rearBlend34*(3-2*rearBlend34);
    // Move between the two eye points without turning the simulated pilot.
    // Use a consistent sweep instead of quaternion shortest-path ambiguity
    // as lens heading changes around 180 degrees.
    const frontAxis=camera.getWorldDirection(rearAxis34);
    const side0=Math.atan2(frontAxis.x,-frontAxis.z);
    const da=((p.yaw+PI-side0)% (2*PI)+2*PI)%(2*PI);
    const theta=side0+b*(da>PI*1.45?da-2*PI:da);
    const pitch=lerp(Math.asin(clamp(frontAxis.y,-1,1)),-p.velocityPitch,b);
    camera.position.lerp(rearEye34,b);
    rearPoint.set(Math.sin(theta)*Math.cos(pitch),Math.sin(pitch),-Math.cos(theta)*Math.cos(pitch)).multiplyScalar(20).add(camera.position);
   }else{camera.position.copy(rearEye34);rearPoint.fromArray(pose.look);}
   camera.up.copy(up);camera.lookAt(rearPoint);
   camera.updateMatrixWorld();camera.updateProjectionMatrix();projectionCenter.copy(packCenter).project(camera);
  }
  opticalForward.set(0,0,.60).unproject(camera).sub(camera.position).normalize();
  const cameraHeading=Math.atan2(opticalForward.x,-opticalForward.z);
  const cameraFov=2*Math.atan(Math.tan(camera.fov*D2R*.5)*camera.aspect);
  const pilotScreen={x:(1+projectionCenter.x)*.5,y:(1-projectionCenter.y)*.5};
  camera.getWorldDirection(viewForward);
  const tags=[],nearby={left:null,right:null};let passPan=0;
  let combatTarget=null,combatSubTarget=null,combatBoresight=null;const combatProjections={};
  if(state.combat&&!fxState.ejected){
   const ray=mainSightRay432(state,firstPilot);
   const origin=ray?wPoint.set(ray.origin.x,ray.origin.y,ray.origin.z):(rig.getMuzzle?.(wPoint)??wPoint.copy(body));
   const d=state.config?.combat25&&!state.config?.combat32?null:ray?.direction??pc.aimDirection;
   flightDir.set(d?.x??Math.sin(p.yaw)*Math.cos(p.pitch),d?.y??Math.sin(p.pitch),d?.z??-Math.cos(p.yaw)*Math.cos(p.pitch)).normalize();
   target.copy(origin).addScaledVector(flightDir,24);
   const ahead=unit.copy(target).sub(camera.position).dot(viewForward)>1;
   target.project(camera);
   if(ahead&&Math.abs(target.x)<.92&&Math.abs(target.y)<.83)combatBoresight={x:(target.x+1)*.5,y:(1-target.y)*.5};
  }
  const gates=state.gates, gate=firstPilot.started&&gates?.[firstPilot.checkpoint];
  const visibleRing=firstPilot.loadout?.perfectLine&&!countdown&&!fxState.ejected&&gate&&gate.s-(firstPilot.projection?.s??0)<134;
  centerGate.visible=Boolean(visibleRing);
  if(visibleRing){
   centerGate.position.set(gate.x,gate.y,gate.z);
   centerGate.quaternion.setFromUnitVectors(axis,wPoint.set(gate.normal.x,gate.normal.y,gate.normal.z));
   perfectMat.opacity=.70+.19*Math.sin(elapsed*5)**2;
  }
  const targetID=(state.config?.combat35?pc.lock35?.id:null)??pc.target?.id??pc.target?.pilot??pc.target,subID=pc.subTarget?.id??pc.subTarget?.pilot??pc.subTarget;
  const bearingPoint=vec();
  // Picture-space cue when the threat is visible, camera-axis cue when it isn't.
  function combatBearing(point){
   if(!Number.isFinite(point?.x+point?.y+point?.z))return NaN;
   bearingPoint.set(point.x,point.y,point.z);
   const q=bearingPoint.clone().project(camera);
   if(q.z>-1&&q.z<1&&Math.abs(q.x)<.99&&Math.abs(q.y)<.99){
    const dx=((q.x+1)*.5-pilotScreen.x)*camera.aspect,dy=(1-q.y)*.5-pilotScreen.y;
    if(Math.hypot(dx,dy)>.018)return Math.atan2(dx,-dy);
   }
   bearingPoint.sub(body);
   if(bearingPoint.lengthSq()<1e-7)return NaN;
   const x=bearingPoint.x*Math.cos(cameraHeading)+bearingPoint.z*Math.sin(cameraHeading);
   const forward=bearingPoint.x*Math.sin(cameraHeading)-bearingPoint.z*Math.cos(cameraHeading);
   return Math.atan2(x,forward+bearingPoint.y*.4);
  }
  fx.tick(dt,state,pilots,camera,rig,eventList,firstPilot,{light,soft,height:options.height??globalThis.innerHeight});
  const opponents=pilots.filter(x=>x!==firstPilot&&(firstPilot?.id==null||x?.id!==firstPilot.id));
  for(let i=0;i<rivals.length;i++){
   const raw=opponents[i],trail=rivalsTrails[i];let rv=rivals[i];
   if(!raw){rv.model.visible=trail.l.visible=false;continue;}
   const hull=raw.loadout?.craftId??'falcon',pilot=raw.loadout?.pilotId??'axel',gear=raw.loadout?.gearChoices,variant=hull+':'+pilot+':'+(raw.number??'')+':'+(gear?Object.values(gear).join(','):'');
   if(variant!==rv.variant){
    group.remove(rv.model);
    for(const m of rv.mats)m.m.dispose();
    rv=rivals[i]=adaptRival(ghostFactory?.(palette[i].color,hull,pilot,gear),i,raw.number);rv.variant=variant;group.add(rv.model);
   }
   const a=data(raw),sig=combatFrame(state,raw),bump=state.config?.stage42?contactPose42(raw,state.elapsed):null;pos.set(a.x,a.y,a.z);
   const gap=pos.distanceTo(body);
   rv.model.visible=!sig.ejected&&gap<122&&pos.distanceTo(camera.position)<130;
   trail.l.visible=rv.model.visible&&!countdown&&gap<(light?28:soft?38:50);
   for(const detail of rv.details)detail.visible=gap<(light?15:soft?30:64)||targetID===a.id||subID===a.id;
   if(!rv.model.visible){trail.previous=Infinity;continue;}
   const sideGap=(a.x-p.x)*side.x+(a.z-p.z)*side.z,along=(a.x-p.x)*f.x+(a.z-p.z)*f.z;
   const closing=Number.isFinite(trail.previous)?(trail.previous-gap)/Math.max(dt,.011):0;
   trail.previous=gap;
   if(!countdown&&gap<32&&along<.8&&along>-26&&Math.abs(a.y-p.y)<13&&(closing>1.1||gap<8)){
    const direction=sideGap<0?'left':'right';
    if(!nearby[direction]||gap<nearby[direction].gap)nearby[direction]={gap,color:'#'+rv.style.wing.toString(16).padStart(6,'0')};
   }
   if(gap<25&&Math.abs(along)<11&&(!passPan||gap<10))passPan=clamp(sideGap/9,-.76,.76);
   if(trail.l.visible){
    polar(rivalForward,a.yaw);rivalForward.y=Math.sin(a.velocityPitch)*.55;
    rivalSide.set(Math.cos(a.yaw),0,Math.sin(a.yaw));
    const size=a.boost?4.7:a.dive?2.8:1.85;
    trail.l.material.opacity=a.boost?.76:.46;
    for(let j=0;j<2;j++){
     const hand=j===0?-1:1;
     wPoint.copy(pos).addScaledVector(rivalSide,hand*.90).y+=.80;
     wPoint.toArray(trail.v,j*6);wPoint.addScaledVector(rivalForward,-size);wPoint.y-=.08;wPoint.toArray(trail.v,j*6+3);
    }
    trail.g.attributes.position.needsUpdate=true;
   }
   rv.model.position.copy(pos);
   const strain=state.config?.combat35&&!countdown?armorStrain35(raw.combat?.load,raw.combat?.maxLoad):'normal';
   const shiver=strain==='critical'?.035*Math.sin(elapsed*38+i):0;
   rv.model.rotation.set(-.17+(countdown?.16:a.pitch*.43)+(bump?.pitch??0)*.30,-a.yaw,-a.bank*.45-n(raw.flight?.slideBank43)*.78+(bump?.lean??0)*.71+n(sig.staggerShake)+shiver-(raw.flight?.flight41?n(raw.flight.roll):0)+n(raw.flight?.drift41?.slip)*.39,'YXZ');
   for(let k=0;k<rv.hinges.length;k++){
    const hinge=rv.hinges[k], side=k?1:-1;
    if(hinge)hinge.rotation.z=(side===bump?.wing?(bump.flutter??0)*side*.88:0);
   }
   const engine36=raw.flight?.identity36?.jet;
   const thrust=(engine36?.power??1)*(countdown?.38+.33*gridPrime:a.boost?1.45:a.dive?1.14:.80)*(raw.start39?.until>state.elapsed?1.19:1)*(raw.attackBoost31?.until>state.elapsed?1.48:1);
   for(let k=0;k<rv.flames.length;k++){const jet=rv.flames[k],cut=(k?1:-1)===sig.staggerJetSide?n(sig.staggerPower):0;const flutter=strain==='critical'?.24:strain==='high'?.14:0;jet.scale.y=thrust*(.99+.11*Math.sin(elapsed*23*(engine36?.pulse??1)+i))*(1-.97*cut)*(1-((k?1:-1)===bump?.wing?Math.min(.34,bump.flutter*1.27):0))*(1-flutter*Math.max(0,Math.sin(elapsed*32+i+k)));}
   unit.copy(pos).sub(camera.position);
   const depth=unit.dot(viewForward);
   const camDist=unit.length();
   target.copy(pos);target.y+=1.24;target.project(camera);
   const x=(target.x+1)*.5,y=(1-target.y)*.5;
   const centerNear=Math.abs(x-.50)<.23&&Math.abs(y-.47)<.27;
   const threatens=depth>.1&&centerNear&&(camDist<10.9||gap<5.1);
   const alpha=threatens?clamp((camDist-1.3)/10.5,.21,.61):1;
   rv.alpha=damp(rv.alpha,alpha,22,dt);
   const fading=rv.alpha<.985;
   for(const m of rv.mats){
    m.m.opacity=m.opacity*(fading?rv.alpha:1);
    m.m.transparent=fading||m.transparent;
    m.m.depthWrite=fading?false:m.depthWrite;
   }
   const reticleOK=!!state.combat&&!fxState.ejected&&!sig.shielded&&depth>1.4&&target.z>=-1&&target.z<=1&&x>.05&&x<.95&&y>.10&&y<.82;
   if(reticleOK)combatProjections[a.id]={x,y};
   if(reticleOK&&(targetID===a.id||subID===a.id)){
    const mark={id:a.id,x,y,visible:true,number:raw.number??rv.style.num,load:n(raw.combat?.load),distance:Math.round(gap)};
    if(targetID===a.id)combatTarget=mark;
    if(subID===a.id)combatSubTarget=mark;
   }
   if(depth>1.4&&target.z>=-1&&target.z<=1&&x>.05&&x<.95&&y>.08&&y<.76&&gap<100&&targetID!==a.id&&subID!==a.id){
    tags.push({id:a.id??i+1,name:a.name,number:raw.number??rv.style.num,distance:Math.round(gap),far:gap>31,x,y,rank:a.rank,visible:true,color:'#'+new T.Color(rv.style.wing).getHexString()});
   }
  }
  tags.sort((a,b)=>a.distance-b.distance);
  let cue=null;
  if(!rearHeld&&!countdown&&state.phase==='race'&&pr&&!cameraView.peek){
   const markerDepth=p.recovery?21:pr.sector===1&&lead.reversed?clamp(lead.used+8,14,27):clamp(p.speed/17.55*1.28,24,44);
   const f1=course(pr.s+markerDepth,route);
   cuePoint.set(f1.x,f1.y,f1.z);
   const ahead=unit.copy(cuePoint).sub(camera.position).dot(viewForward);
   cuePoint.project(camera);
   const bx=(cuePoint.x+1)*.5,by=(1-cuePoint.y)*.5,usable=ahead>0&&cuePoint.z>=-1&&cuePoint.z<=1;
   if(usable){const x=clamp(bx,.14,.86),y=clamp(by,.20,.63),edge=bx!==x||by!==y;const turn=edge?Math.atan2((bx-.5)*camera.aspect,.45-by)*180/Math.PI:0;cue={x,y,warn:p.recovery,edge,recoverAngle:turn};}
   else if(p.recovery){
    // Projection may be behind the camera during a missed turn. Keep a recoverable directional cue.
    const az=Math.atan2(f1.x-p.x,-(f1.z-p.z))-p.yaw, hand=Math.sin(az)>=0?1:-1;
    cue={x:hand<0?.15:.85,y:.43,warn:true,edge:true,recoverAngle:hand*90};
   }
  }
  const routeGuide=cue&&!fxState.ejected?routeGuide435({
   sample:readPath,s:pr.s,kph:p.speed,gate,pilot:p,aspect:camera.aspect,warning:p.recovery,
   project:q=>{cuePoint.set(q.x,q.y,q.z);const depth=unit.copy(cuePoint).sub(camera.position).dot(viewForward);
    cuePoint.project(camera);return {x:(1+cuePoint.x)*.5,y:(1-cuePoint.y)*.5,depth};}
  }):null;
  stats={routeGuide,rearHeld,nearest:rearHeld?null:tags[0]??null,tags:rearHeld?[]:tags.slice(0,3),nearby,passPan,cue,combatTarget:rearHeld?null:combatTarget,combatSubTarget:rearHeld&&!(state.config?.combat35&&pc.subFacing35==='rear')?null:combatSubTarget,combatBoresight:rearHeld?null:combatBoresight,combatProjections,combatBearing,cameraHeading,cameraFov,pilotScreen,flightOptic:film34?kinetics:null,viewDistance:cameraView.distance,viewPeek:cameraView.peek,courseYaw,coursePitch,cameraYaw:cameraView.yaw,lead,courseFollow:follow442};
  const d41=fc.drift41, flow41=n(d41?.slip);
  driftTrail41.visible=!countdown&&!rearHeld&&!p.recovery&&!fxState.ejected&&state.phase==='race'&&
   (d41?.mode==='drift'||d41?.mode==='recover')&&Math.abs(flow41)>.035;
  if(driftTrail41.visible){
   const actual=actualYaw41(fc), ax=Math.sin(actual),az=-Math.cos(actual), sx=Math.cos(p.yaw),sz=Math.sin(p.yaw),count=light?2:6;
   driftGeo41.setDrawRange(0,count*2);
   for(let j=0;j<count;j++){
    const u=(elapsed*2.7+Math.floor(j/2)*.25)%1, hand=j%2?-1:1, reach=.95+u*.48;
    const x=p.x+sx*hand*reach-ax*(.6+u*3.8),y=p.y+.05-.15*u,z=p.z+sz*hand*reach-az*(.6+u*3.8);
    driftPoints41.set([x,y,z,x-ax*(.9+u*.5)+sx*flow41*.8,y-.08,z-az*(.9+u*.5)+sz*flow41*.8],j*6);
   }
   driftGeo41.attributes.position.needsUpdate=true;driftTrail41.material.opacity=clamp(Math.abs(flow41)*1.9,.08,.48);
  }
  air43.draw(p,fc,{light:light||soft,mass:firstPilot.loadout?.mass,clear:fxState.ejected||p.recovery||state.phase!=='race'});
  if(state.config?.maneuver38)rollTrail38.draw(dt,p,Number(fc.rollDuration)>0,{
   light:light||soft,clear:snap||fxState.ejected||p.recovery||state.phase!=='race',span:firstPilot.loadout?.steady?1.18:1});
  if(film34&&!countdown&&!fxState.ejected&&state.phase==='race'&&!p.recovery){wind34.tick(p,pr,readPath,elapsed,{light,soft,boost:p.boost,braking:fc.braking});}
  else wind34.reset();
  wake.visible=!film34&&!countdown&&p.y<15&&p.y>0&&p.speed>285&&!p.recovery;
  if(wake.visible){
   const count=light?4:soft?8:12;
   wakeGeo.setDrawRange(0,count*2);
   for(let i=0;i<count;i++){
    const q=(elapsed*1.8+Math.floor(i/2)*.173)%1,hand=i%2?1:-1,a=hand*(.21+q*1.2);
    const drop=1.6+p.y*.28;
    pos.copy(body).addScaledVector(f,-drop-q*6.9).addScaledVector(side,a);
    pos.y=-.59+(1-q)*.21;pos.toArray(water,i*6);
    pos.addScaledVector(f,-.41-q*1.3).addScaledVector(side,a*.28);pos.y+=Math.sin(q*PI)*(.21+q*.45);pos.toArray(water,i*6+3);
   }
   wake.material.opacity=clamp((15-p.y)/14,.04,.56);
   wakeGeo.attributes.position.needsUpdate=true;
  }
  const flow=firstPilot.slipstream;
  const strength=clamp(n(flow?.strength,(n(flow?.factor,1)-1)/.06),0,1);
  slipLine.visible=!!(streaks&&!countdown&&!fxState.ejected&&state.phase==='race'&&strength>.035);
  if(slipLine.visible){
   polar(flightDir,p.yaw);flightDir.y=Math.sin(p.velocityPitch)*.50;
   const count=light?6:soft?9:12;
   slipGeo.setDrawRange(0,count*2);
   for(let j=0;j<count;j++){
    const k=(elapsed*1.5+j*.117)%1,sign=j%2?-1:1;
    pos.copy(body).addScaledVector(flightDir,2+k*22).addScaledVector(side,sign*(1.77+k*2.3));
    pos.y+=.5+(.5-j%3*.45);pos.toArray(slipArray,j*6);
    pos.addScaledVector(flightDir,-.8-k*2.1);pos.toArray(slipArray,j*6+3);
   }
   slipGeo.attributes.position.needsUpdate=true;slipLine.material.opacity=.13+.42*strength;
  }
  trail.visible=!!(!film34&&streaks&&!countdown&&(p.boost||p.dive)&&!p.recovery);
  if(trail.visible){
   polar(flightDir,p.yaw);flightDir.y=Math.sin(p.pitch)*.27;
   const count=light?6:soft?9:13;
   trailGeo.setDrawRange(0,count*2);
   for(let i=0;i<count;i++){
    const a=i*2.39996, q=(elapsed*(p.boost?1.48:1.13)+i*.127)%1,clip=1-q;
    pos.copy(body).addScaledVector(flightDir,clip*46-2).addScaledVector(side,Math.sin(a)*(4.4+i%4*.92));
    pos.y+=Math.cos(a)*(2.8+i%4*.5)+1.1;
    pos.toArray(points,i*6);pos.addScaledVector(flightDir,-1.05-2.7*q);pos.toArray(points,i*6+3);
   }
   trailGeo.attributes.position.needsUpdate=true;trail.material.opacity=p.boost?.54:.31;
  }
  if(pc.interceptCue42!=null&&!rearHeld&&!fxState.ejected){
   const a=state.combat?.shots.find(o=>o.id===pc.interceptCue42);
   if(a){target.set(a.x,a.y,a.z).project(camera);
    if(Math.abs(target.x)<.9&&Math.abs(target.y)<.8&&target.z>=-1&&target.z<=1)stats.intercept42={x:(1+target.x)*.5,y:(1-target.y)*.5};
   }
  }
  return stats;
 }
 return {enter,exit,reset,tick,group,setView:o=>view.set(o)};
}


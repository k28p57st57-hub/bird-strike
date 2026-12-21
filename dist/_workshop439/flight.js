import {airEffects43} from './air-effects-43.js';
import {makeRange} from './range.js?v=225';
import * as T from './vendor/three.module.js';
import {installManeuvers41,actualYaw41,resetManeuvers41} from './flight-maneuvers-41.mjs';
import {gates,createFlightState,command,advance} from './flight-core.mjs?v=430';
import {courseAt,courseStart,courseEnd,courseTarget,courseGuidance,guidePreview,gateDepth,outsideCourse,demoCourseInput} from './flight-course.mjs';
import {visualView,courseLook,pilotFraming} from './chase-view.mjs';
import {REPLAY_SECONDS,replayFrame} from './flight-replay.mjs';
import {boostLensClock,speedScenery,edgeBoostStreaks} from './flight-speed.mjs';

const C=(x,a,b)=>Math.max(a,Math.min(b,x));
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const PI=Math.PI, smoother=(v,t,l,d)=>v+(t-v)*(1-Math.exp(-l*d));
const rand=(()=>{let v=35;return()=>{v=(v*1664525+1013904223)>>>0;return v/4294967296;}})();
function textPlaque(text,w,h,bg,fg='#fff'){
 const cn=document.createElement('canvas');cn.width=w;cn.height=h;
 const ctx=cn.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.font='800 '+(h*.62)+'px system-ui,sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=fg;ctx.fillText(text,w/2,h*.51);
 const map=new T.CanvasTexture(cn);map.colorSpace=T.SRGBColorSpace;return map;
}
function seaTexture(){
 const cn=document.createElement('canvas');cn.width=512;cn.height=512;
 const g=cn.getContext('2d');
 g.fillStyle='#1389b0';g.fillRect(0,0,512,512);
 for(let i=0;i<1050;i++){
  const x=rand()*512,y=rand()*512,l=3+rand()*74;
  g.strokeStyle=(i%4===0?'rgba(194,246,242,':'rgba(12,97,166,')+(0.13+rand()*.34)+')';g.lineWidth=.4+rand()*1.8;
  for(const offset of [0,-512]){
   g.beginPath();g.moveTo(x+offset,y);g.quadraticCurveTo(x+offset+l*.51,y+1.2,x+offset+l,y-.65);g.stroke();
  }
 }
 const m=new T.CanvasTexture(cn);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(38,38);m.anisotropy=2;return m;
}
// Screen-space course cue uses camera-relative direction, not a behind-camera
// projected point (which would invert left/right and up/down).
export function courseEdgeArrow(localX,localY,localZ,scaleX,scaleY,force=false){
 const depth=-localZ,behind=depth<=.01,divisor=Math.max(.1,Math.abs(depth));
 let u=localX*scaleX/divisor,v=localY*scaleY/divisor;
 if(!force&&!behind&&Math.abs(u)<.89&&Math.abs(v)<.87)return null;
 if(!Number.isFinite(u)||!Number.isFinite(v))return null;
 // An exactly rearward gate still gets a cue, rather than flickering between edges.
 if((behind||force)&&Math.abs(u)+Math.abs(v)<.055){u=0;v=-1;}
 const toEdge=Math.min(.82/Math.max(1e-5,Math.abs(u)),(v>0?.50:.64)/Math.max(1e-5,Math.abs(v)));
 return {x:50+50*u*toEdge,y:50-50*v*toEdge,angle:Math.atan2(u,v),behind};
}
function makeCourseGuides(parent){
 const segments=[];
 const ink=new T.MeshBasicMaterial({color:'#0e4559',transparent:true,opacity:.65,depthWrite:false,side:T.DoubleSide});
 const glow=new T.MeshBasicMaterial({color:'#89f9de',transparent:true,opacity:.78,depthWrite:false,side:T.DoubleSide});
 const mutedInk=ink.clone(),mutedGlow=glow.clone();mutedInk.opacity=.27;mutedGlow.opacity=.32;
 const asV=p=>V(p.x,p.y,p.z);
 const rim=(p,sign,dy)=>asV(p).add(V(-p.fz*sign*16,dy,p.fx*sign*16));
 function ribbon(out,a,b,w){
  const x=V(-(b.z-a.z),0,b.x-a.x).normalize().multiplyScalar(w),up=V(0,w,0);
  if(x.lengthSq()<1e-8){x.set(w,0,0);up.set(0,0,w);}
  // Both faces of a thin crossed ribbon remain legible at oblique angles.
  for(const o1 of [x,up]){
   const A=a.clone().sub(o1),B=b.clone().sub(o1),C=b.clone().add(o1),D=a.clone().add(o1);
   for(const v of [A,B,C,A,C,D])out.push(v.x,v.y,v.z);
  }
 }
 function paint(list,mat,group){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(list,3));const m=new T.Mesh(geo,mat);group.add(m);return m;}
 const arches=Array.from({length:16},(_,i)=>-18-i*36.5);
 const chevrons=[-142,-219,-302,-421,-484];
 for(let start=courseStart;start>courseEnd;start-=26){
  const end=Math.max(courseEnd,start-26),g=new T.Group(),under=[],over=[];g.name='空域誘導ライン';parent.add(g);
  const stroke=(a,b,w=.13)=>{ribbon(under,a,b,w*2.4);ribbon(over,a,b,w);};
  for(let k=0;k<4;k++){
   const a=courseAt(start+(end-start)*k/4),b=courseAt(start+(end-start)*(k+1)/4);
   for(const sign of [-1,1])stroke(rim(a,sign,-6.8),rim(b,sign,-6.8),.16);
  }
  for(const z of arches)if(z<=start&&z>end){
   const p=courseAt(z);
   for(const sign of [-1,1]){
    for(const dy of [-11,11]){
     const corner=rim(p,sign,dy),tip=corner.clone().add(V(p.fz*sign*3.3,0,-p.fx*sign*3.3));
     stroke(corner,tip,.18);stroke(corner,corner.clone().add(V(0,dy>0?-4.4:4.4,0)),.17);
    }
   }
  }
  // Chevron pairs sit at the outer lanes, not beneath the reticle. Outgoing
  // trail depth (including slope) is baked into their true world-space tips.
  for(const z of chevrons)if(z<=start&&z>end){
   for(let i=0;i<2;i++){
    const p=courseAt(z-i*6),q=courseAt(z-i*6-6);
    const side=z===-302?-1:1,mid=asV(p).add(V(-p.fz*side*10,-5.2,p.fx*side*10));
    const forward=asV(q).sub(asV(p));
    const tip=mid.clone().add(forward);
    for(const wing of [-1,1])stroke(mid.clone().add(V(-p.fz*4*wing,0,p.fx*4*wing)),tip,.28);
   }
  }
  const a=paint(under,ink,g),b=paint(over,glow,g);segments.push({g,a,b,start,end});
 }
 return (z,front)=>{
  for(const {g,a,b,start,end} of segments){
   g.visible=end<=z+10&&start>=front-8;
   const soften=end>z-15||start<front+9;
   a.material=soften?mutedInk:ink;b.material=soften?mutedGlow:glow;
  }
 };
}
function buildBay(){
 const group=new T.Group();group.name='海上試験空域';const mesh=(geom,mat,x=0,y=0,z=0)=>{
  const n=new T.Mesh(geom,mat);n.position.set(x,y,z);group.add(n);return n;
 };
 const skybase=new T.Mesh(
  new T.SphereGeometry(1700,24,12),
  new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color('#46a2e4')},haze:{value:new T.Color('#d9f4f6')}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 top;uniform vec3 haze;void main(){float f=smoothstep(.0,.7,normalize(p).y);gl_FragColor=vec4(mix(haze,top,f),1.); #include <colorspace_fragment>\n}'.replace('; #',';\n#')})
 );
 skybase.position.z=-230;group.add(skybase);
 const seaMap=seaTexture(),sea=mesh(new T.PlaneGeometry(2600,2700),new T.MeshBasicMaterial({map:seaMap}),0,-.7,-190);sea.rotation.x=-PI/2;
 const box=new T.BoxGeometry(1,1,1), basis=new T.Object3D();
 const batches=[];
 function boxList(items,{base='#fff'}={}){
  const n=new T.InstancedMesh(box,new T.MeshLambertMaterial({color:base}),items.length);let i=0;
  for(const a of items){
   basis.position.set(a[0],a[1],a[2]);basis.scale.set(a[3],a[4],a[5]);basis.rotation.set(0,a[7]??0,0);basis.updateMatrix();
   n.setMatrixAt(i,basis.matrix);n.setColorAt(i,new T.Color(a[6]??'#fff'));i++;
  }
  n.userData.staticInstances=true;group.add(n);batches.push(n);return n;
 }
 const quays=[
  [-100,0,-155,88,6,335,'#b5b4a5'],[-133,.9,-156,153,7,350,'#d8cfb1'],[-110,1.8,-155,82,6.1,330,'#98a095'],
  [257,0,-265,82,6.3,350,'#a0a89f'],[291,.5,-265,130,6,368,'#b8b6a7'],[-3,1.2,21,39,7,38,'#adb0a6'],
  [97,1.6,-540,132,8,16,'#939e9b'],[167,.5,-540,58,6,20,'#d2bf9d']
 ];
 const containers=[],stripes=[],fleet=[];
 for(let i=0;i<47;i++){
  const x=-(69+Math.floor(i/4)*6.5),z=-5-i%4*10.5-Math.floor(i/12)*37;
  const h=1+(i%5===0?1:0),clr=['#b74c35','#e2a448','#3f7887','#183d67','#cfb992'][i%5];
  containers.push([x,5.2+h*.7,z,4,1.42*h,8.6,clr]);
  for(let j=0;j<5;j++)stripes.push([x+2.02,5.15+h*.7,z-3.7+j*1.8,.07,1.22*h,.08,'#cfc5ad']);
 }
 for(let i=0;i<28;i++){
  const x=227+Math.floor(i/8)*9,z=-110-i%8*20;
  containers.push([x,4.6+(i%3===0?1.1:0),z,4.2,1.65+(i%3===0?2.2:0),9.5,['#e0cbb4','#ad3d29','#416c9a','#d6a64f'][i%4]]);
 }
 for(let side of [-1,1])for(let i=0;i<24;i++){
  const x=side*(255+rand()*239),z=-120-rand()*520,h=13+rand()*71,wx=10+rand()*24,wz=14+rand()*21;
  quays.push([x,h*.5-2,z,wx,h,wz,['#b6c3be','#8fb2bc','#d8d9cb','#abc5c8'][i%4]]);
  quays.push([x,h-2,z,wx*.78,1.35,wz*.86,'#917d68']);
  if(i%2===0){quays.push([x,h-1,z,wx*.24,4.6,wz*.20,'#b7bfaa']);}
 }
 for(let i=0;i<5;i++){
  const x=119+i*17, z=-513-i*18;fleet.push([x,.9,z,5.5,2.8,17,'#dbe3d9'],[x,2.6,z-1.2,4.1,2.5,6.9,'#f6de96'],[x,4.32,z-1.2,4.6,.5,7.6,'#a74a37'],[x,5.6,z-.6,.13,2.1,.13,'#606a66']);
 }
 // Harbor gantries, roadway pillars and sun-lit platform markings.
 for(let i=0;i<5;i++){
  const x=-57-i%2*11,z=-73-i*42,h=34+i%3*3;
  quays.push([x-4,h*.5,z,1.8,h,1.8,'#a44a3c'],[x+4,h*.5,z-7,1.8,h,1.8,'#994232'],[x,h,z-3.5,11,2.3,9,'#c86747'],[x+11,h+1,z-3.5,27,1.5,1.9,'#dc8660'],[x+22,h-8,z-3.5,.24,16,.24,'#555e59']);
 }
 for(let i=0;i<16;i++)stripes.push([-3,4.73,4+i*2,.19,.02,1.05,'#fff7e0']);
 for(let i=0;i<11;i++){let x=89+i*10;quays.push([x,19.2,-538,10.2,1.7,9.5,'#d9d4bc']);if(i%3===0)quays.push([x,9.4,-538,2.6,19.6,3.3,'#a5a098']);}
 boxList(quays);boxList(containers);boxList(stripes);boxList(fleet);
 const lamps=[];for(let i=0;i<14;i++)lamps.push([-50,6.2,-15-i*20,.3,4.1,.3,'#686c62'],[-50,8.15,-15-i*20,2.3,.29,.43,'#f8cb66']);
 boxList(lamps);
 // Paired lane buoys, offset from the gates: their near-field parallax is independent of the skyline.
 const buoys=[],foam=[];
 for(let i=0;i<20;i++){
  const z=-22-29*i, center=C((-z-115)*.147,0,66), offset=i%3===0?27:20, x=center+(i%2?-offset:offset);
  buoys.push([x,.13,z,1.45,.78,1.45,'#f9c775'],[x,.86,z,.82,.76,.82,i%2?'#e97154':'#eddea2'],[x,1.36,z,.32,.34,.32,'#ffeeb6']);
  if(i%3!==1)foam.push([x+(i%2?.55:-.55),-.62,z+1.15,2.38,.035,.11,'#a0e6e4']);
 }
 boxList(buoys);boxList(foam);speedScenery(boxList);

 // Gentle cloud band, behind the landmarks.
 const puffs=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:'#e8f5f1',fog:false}),30);
 for(let i=0;i<30;i++){
  const a=i%5;
  basis.position.set(-480+Math.floor(i/5)*183+a*14,105+Math.floor(i/5)%3*32+rand()*9,-760-rand()*55);
  basis.scale.set(24+rand()*34,4+rand()*11,10+rand()*9);basis.rotation.set(0,0,0);basis.updateMatrix();puffs.setMatrixAt(i,basis.matrix);
 }
 puffs.userData.staticInstances=true;group.add(puffs);
 const gatesDraw=[];
 for(let i=0;i<gates.length;i++){
  const a=gates[i],g=new T.Group();g.position.set(a.x,a.y,a.z);
  // Plane normal transforms from local -Z to the same course tangent used by crossGate.
  g.rotation.y=-Math.atan2(a.fx,-a.fz);group.add(g);
  const markerMat=new T.MeshBasicMaterial({color:'#9becd9',transparent:true,opacity:.6,depthWrite:false});
  const markers=[];
  function beam(x,y,w,h){const n=new T.Mesh(box,markerMat);n.position.set(x,y,0);n.scale.set(w,h,.31);markers.push(n);g.add(n);}
  const w=a.halfW,h=a.halfH;
  for(const side of [-1,1]){
   beam(side*(w+.16),0,.32,2*h);
   beam(0,side*(h+.16),2*(w+.32),.32);
  }
  // Brighter corners use beams outside, never reducing the clear aperture.
  for(const side of [-1,1])for(const top of [-1,1]){
   beam(side*(w+.40),top*(h-2.5),.8,5);
   beam(side*(w-2.6),top*(h+.40),5.2,.8);
  }
  const label=new T.Mesh(new T.PlaneGeometry(22,3.45),new T.MeshBasicMaterial({map:textPlaque(String(i+1).padStart(2,'0')+'  '+a.name,512,80,'#203b55'),side:T.DoubleSide,transparent:true,depthWrite:false}));
  label.position.set(0,h+3.75,0);g.add(label);gatesDraw.push({g,markers,markerMat,label});
 }
 const recoveryMarker=new T.Group();recoveryMarker.name='前方復帰ポイント';group.add(recoveryMarker);
 const recoveryMat=new T.MeshBasicMaterial({color:'#8df5ec',transparent:true,opacity:.76,depthWrite:false});
 for(const side of [-1,1])for(const vertical of [-1,1]){
  const n=new T.Mesh(box,recoveryMat);n.scale.set(3.9,.42,.39);n.rotation.z=vertical*side*.62;n.position.set(side*5.55,vertical*1.10,0);recoveryMarker.add(n);
 }
 const setGuide=makeCourseGuides(group);
 // Opaque structures only. Course aids, spray, lights, and the other visual
 // test replicas never obstruct the fictional targeting path.
 const blockers=[...quays,...containers,...fleet].map(row=>{
  const [x,y,z,w,h,d]=row;
  return new T.Box3(V(x-w*.5,y-h*.5,z-d*.5),V(x+w*.5,y+h*.5,z+d*.5));
 });
 return {group,seaMap,blockers,updateGate(s,preview){
  setGuide(s.z,preview.z);
  recoveryMarker.visible=s.gateRecovery||outsideCourse(s);
  if(recoveryMarker.visible){const p=courseTarget(s);recoveryMarker.position.set(p.x,p.y,p.z);recoveryMarker.rotation.y=-Math.atan2(p.fx,-p.fz);}
  gatesDraw.forEach(({g,markerMat,label},i)=>{
   const data=gates[i],distance=-gateDepth(data,s);
   const flash=s.gateLastIndex===i&&s.gateResult==='success'&&s.gateFlash>0;
   const active=i===s.gate&&!s.courseComplete;
   const ahead=i===s.gate+1&&data.z>preview.z-12;
   g.visible=active||ahead||flash;
   if(!g.visible)return;
   const soften=C(Math.abs(distance)/14,.18,1);
   markerMat.color.set(flash?'#efffb5':active?'#9de9ff':'#a6e7d0');
   markerMat.opacity=flash?C(s.gateFlash*1.15+.24,0,.95):soften*(active?.84:.37);
   label.visible=active&&!s.gateRecovery&&distance>7;
   label.material.opacity=soften*.94;
  });
 }};

}
function makeLod(){
 // Fallback only for distant load-test replicas. Use the detailed main rig regardless.
 const g=new T.Group(),m=new T.MeshLambertMaterial({color:'#daebe3'}),r=new T.MeshLambertMaterial({color:'#b24b43'}),small=new T.MeshLambertMaterial({color:'#334b61'});
 function part(gm,mat,x,y,z){const v=new T.Mesh(gm,mat);v.position.set(x,y,z);g.add(v);return v;}
 part(new T.CapsuleGeometry(.15,.52,3,5),small,0,.68,-.07).rotation.x=-.77;
 part(new T.IcosahedronGeometry(.16,0),small,0,1.08,-.29);
 part(new T.BoxGeometry(.76,.19,.43),m,0,.92,.21);
 for(const side of [-1,1]){
  part(new T.CylinderGeometry(.155,.115,.55,5),m,side*.36,.89,.31).rotation.x=-PI/2;
  const pos=[side*.26,.96,.06,side*.81,.95,.52,side*.29,.94,.43,side*.26,.94,.06,side*.81,.95,.52,side*.29,.92,.43];
  const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(pos,3));w.computeVertexNormals();
  const wing=part(w,r,0,0,0);wing.material.side=T.DoubleSide;
 }
 return g;
}
const smallColor=[0xd99864,0x9cd6f3,0xdba88d,0xa3dac0,0x9eb5e8,0xf6d688,0xb993d8];
export function makeFlight({scene,camera,rig,ghostFactory,getKit=()=>null,boostLensDegrees=1.25,onStatus=()=>{}}){
 const bay=buildBay(), ghostGroup=new T.Group();ghostGroup.name='遠景表示の負荷試験';bay.group.add(ghostGroup);
 const shots=new T.Group();bay.group.add(shots);
 const lens=boostLensClock(),streaks=edgeBoostStreaks(bay.group);
 const red=new T.MeshBasicMaterial({color:0xff6f59,transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending});
 const streakGeo=new T.CylinderGeometry(.045,.017,1,5);
 const swarm=[];
 for(let i=0;i<7;i++){
  const result=ghostFactory?.(i),obj=(result?.root?.isObject3D?result.root:result?.isObject3D?result:null)||makeLod();
  obj.userData.fallbackTint=smallColor[i];
  ghostGroup.add(obj);swarm.push(obj);
 }
 const shotMeshes=[];for(let i=0;i<6;i++){const m=new T.Mesh(streakGeo,red);shots.add(m);shotMeshes.push(m);}
 const aimCamera=new T.PerspectiveCamera(48,camera.aspect,camera.near,camera.far),aimPivot=V(),aimEye=V(),aimScreen=V(),aimLocal=V();
 let reticleScreen=null;
 const range=makeRange({group:bay.group,camera,aimCamera,rig,blockers:bay.blockers});
 const wake=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xc9f5ef,transparent:true,opacity:.38,depthWrite:false}));
 const wakeLine=new Float32Array(12*6);wake.geometry.setAttribute('position',new T.BufferAttribute(wakeLine,3));wake.frustumCulled=false;shots.add(wake);
 bay.group.visible=false;scene.add(bay.group);
 const view=visualView(),framing=pilotFraming(),frameCenter=V(),frameProjection=V();let cameraView=view.step(0),viewAim='chase',courseYaw=0;
 const forward=V(),side=V(),body=V(),local=V(),look=V(),desired=V(),cam=V(),up=V(0,1,0),aim=V(),aimPoint=V(),beam=V(),guideLocal=V();
 const air43=airEffects43(scene);
 const fresh=()=>{const f=createFlightState();f.stage43=true;const kit=getKit();installManeuvers41(f,{packId:kit?.packId??'falcon'});f.maneuverKit38=kit;return f;};
 let s=fresh(),on=false,demo=false,replay=false,cameraMode='chase',ghosts=1,statusAt=0,flightFog=null,oldBackground,oldFog;
 let ts=0,slowBoost=0,boostRise=0,priorBoost=false,camReset=true,camSlope=0,visStep=0,steer=0,lift=0,turnCue='',gateArrow=null;
 const state=()=>{const shot=range.status(),weapon=rig.getWeapon?.()||{};return {
  speed:Math.round(s.kph),reticleScreen,viewDistance:cameraView.distance,viewPeek:cameraView.peek,braking:!!s.braking,brakeAmount:Number(s.brakeAmount)||0,altitude:Math.round(s.y),boost:s.boost,rollClock:s.rollClock,rollDuration:s.rollDuration,rollCooldown38:s.rollCooldown38,slideDuration43:s.slideDuration43,slideSpan43:s.slideSpan43,slideSign43:s.slideSign43,drift41:s.drift41,boosting:s.boosting,boostRemaining:s.boosting?s.boost*7:0,heat:s.heat,dive:s.dive,diveRemaining:diveTimer(),edge:s.edge,overheat:s.overheat,cooling:s.overheat>0||(!s.fire&&s.heat>0),mode:s.mode,demo,ghosts,replay,camera:cameraMode,beat:replay?replayFrame(s.clock).beat:'',replayTime:replay?s.clock:null,turnCue,gateArrow,phaseGuide:courseGuidance(s),gateEventSeq:s.gateEventSeq,gateResult:s.gateResult,gateCounts:{success:s.gateSuccess,miss:s.gateMiss},gateLastIndex:s.gateLastIndex,nextGate:s.courseComplete?'試験区間終了':gates[s.gate].name,noticeType:s.overheat>0?'heat':(s.hit>.18?'hit':s.edge>0?'edge':s.dive?'dive':''),...shot,notice:s.noticeClock>0?s.notice:shot.notice,gunAngle:(weapon.angle??0)*180/Math.PI,gunExtend:weapon.extension??0,steer,lift
 };};
 function diveTimer(){return s.dive?(s.recover>0?Math.max(0,1.5-s.recover):null):0;}
 function rewind(){
  s=(demo||replay)?createFlightState():fresh();framing.reset();lens.reset();streaks.update(camera,0,false);statusAt=0;slowBoost=0;boostRise=0;priorBoost=false;camReset=true;camSlope=0;courseYaw=0;visStep=0;turnCue='';gateArrow=null;
  for(const m of shotMeshes)m.visible=false;
  wake.visible=false;reticleScreen=null;bay.updateGate(s,guidePreview(s));
 }
 function reset(){rewind();ts=0;onStatus(state());}
 function enter(){
  if(on)return;
  view.reset();cameraView=view.step(0);oldBackground=scene.background;oldFog=scene.fog;flightFog??=new T.Fog('#cee9ea',360,980);scene.fog=flightFog;scene.background=new T.Color('#b0d9ec');
  bay.group.visible=true;on=true;reset();
 }
 function exit(){air43.clear();
  on=false;demo=false;replay=false;cameraMode='chase';view.reset();cameraView=view.step(0);bay.group.visible=false;scene.background=oldBackground;scene.fog=oldFog;camera.up.copy(up);
 }
 function trigger(k){if(!on||replay||demo&&['down','up','roll','roll-left','roll-right','slide-left','slide-right','boost','sub'].includes(k))return false;
  if(k==='sub'){const ok=s.mode==='flight'&&range.launch();if(!ok&&s.mode!=='flight'){s.notice='離陸中：ポッドは使用できません';s.noticeClock=1.2;}onStatus(state());return !!ok;}if(k==='roll')k='roll-right';const result=command(s,k);return result!==false;
 }
 function setPractice(on){range.setEnabled(!!on);onStatus(state());}
 function config(n){ghosts=(Number(n)>=7||n===true)?8:1;ghostGroup.visible=ghosts===8;onStatus(state());}
 function setDemo(value){
  const now=Boolean(value);
  if(now&&replay){replay=false;cameraMode='chase';}
  if(demo===now)return;demo=now;if(on){reset();if(demo){s.notice='デモ再生：操縦入力は無効';s.noticeClock=2.2;}}
 }
 function setReplay(value){
  const next=Boolean(value);if(replay===next)return;replay=next;
  if(replay)demo=false;else cameraMode='chase';
  if(on)reset();
 }
 function setCamera(kind){
  const next=kind==='side'?'side':'chase';if(next===cameraMode)return;
  cameraMode=next;camReset=true;onStatus(state());
 }
 ghostGroup.visible=false;
 function tick(dt,input={}){
  if(!on)return;
  dt=C(dt,0,.045);ts+=dt;
  const lastX=s.x,lastZ=s.z,lastClock=s.clock,lastShotSeq=s.shotSeq,lastEvent=s.gateEventSeq;
  const control=replay?replayFrame(s.clock):demo?demoCourseInput(s):input;
  steer=C(Number(control.x)||0,-1,1);lift=C(Number(control.y)||0,-1,1);
  advance(s,dt,demo?{}:control,demo);
  if(replay&&s.clock>=REPLAY_SECONDS)rewind();else if(s.clock<lastClock)range.reset();
  const shotEvents=Math.max(0,s.shotSeq-lastShotSeq);
  const jumped=Math.hypot(s.x-lastX,s.z-lastZ)>80||s.clock<lastClock;
  const preview=guidePreview(s);bay.updateGate(s,preview);
  body.set(s.x,s.y,s.z);
  forward.set(Math.sin(s.yaw),0,-Math.cos(s.yaw));side.set(Math.cos(s.yaw),0,Math.sin(s.yaw));
  if(s.boosting&&!priorBoost)boostRise=1;
  boostRise*=Math.exp(-dt*5.8);priorBoost=s.boosting;
  // Separate torso movement from camera. FOV gives only after the boost tuck is visible.
  slowBoost=lens.tick(s.boosting,dt);
  camSlope=smoother(camSlope,s.velocityPitch,4.2,dt);
  cameraView=view.step(dt);
  viewAim=cameraMode==='side'?'side':'chase';
  const lead=s.mode==='flight'&&!s.courseComplete&&!s.gateRecovery?courseLook(a=>courseAt(-a),-s.z,s.kph):{yaw:0};
  courseYaw=smoother(courseYaw,lead.yaw,8.7,dt);
  const aspect=C(camera.aspect,1.45,2.35),vertical=camera.aspect<1.25;
  const left=-(s.bank*.43),scale=2.16/aspect;
  // This fixed pilot-aligned reference feeds the original practice ray and lock.
  // None of radius, manual height, orbit, or player-selected FOV reaches this camera.
  aimEye.copy(body).addScaledVector(forward,-(3.96*scale-slowBoost*.21)).addScaledVector(side,left);
  aimEye.y+=3.00*scale+C(-camSlope*.95,-.64,1.05);
  aimPivot.copy(body).addScaledVector(forward,2.32*scale);
  const lip=s.gate===2||s.gate===3?C((s.y-preview.y-8)/27,0,1)*.43:0;
  aimPivot.y+=1.255+C(Math.sin(camSlope)*1.36,-1.02,.48)-lip;
  aimCamera.position.copy(aimEye);aimCamera.lookAt(aimPivot);aimCamera.aspect=camera.aspect;
  aimCamera.near=camera.near;aimCamera.far=camera.far;aimCamera.fov=48+slowBoost*boostLensDegrees+(vertical?3:0);
  aimCamera.updateProjectionMatrix();aimCamera.updateMatrixWorld();
  let fov;
  if(cameraMode==='side'){
   desired.copy(body).addScaledVector(side,5.75).addScaledVector(forward,-1.04);desired.y+=2.05;
   look.copy(body).addScaledVector(forward,.07);look.y+=.96;
   fov=36+(vertical?7:0);
  }else{
   const distance=(3.96*scale-slowBoost*.21)*cameraView.r*.845;
   desired.copy(body).addScaledVector(forward,-distance).addScaledVector(side,left);
   desired.y+=(3.00+cameraView.h)*scale+C(-camSlope*.95,-.64,1.05);
   look.copy(body).addScaledVector(forward,2.32*scale);
   // Peek downhill at the lip even if the body has not pitched down yet.
   // The aim calculation below consumes this exact camera, not the previous ray.
   const crest=s.gate===2||s.gate===3;
   const peek=crest?C((s.y-preview.y-8)/27,0,1)*.43:0;
   look.y+=1.255+C(Math.sin(camSlope)*1.36,-1.02,.48)-peek;
   if(Math.abs(cameraView.yaw)>.001&&s.mode==='flight'){
    desired.sub(body).applyAxisAngle(up,-cameraView.yaw).add(body);
    look.sub(body).applyAxisAngle(up,-cameraView.yaw).add(body);
   }
   fov=cameraView.fov+slowBoost*boostLensDegrees+(vertical?3:0);
  }
  if(camReset||jumped||!visStep){cam.copy(desired);camera.fov=fov;camera.updateProjectionMatrix();}
  else if(cameraView.peek||Math.abs(cameraView.yaw)>.045)cam.copy(desired);
  else cam.lerp(desired,1-Math.exp(-cameraView.smooth*.967*dt));
  camReset=false;visStep++;
  camera.position.copy(cam);
  if(cameraMode!=='side'&&Math.abs(courseYaw)>.00001){
   const forwardBias=1-C(Math.abs(cameraView.yaw)*1.8,0,1);
   look.sub(camera.position).applyAxisAngle(up,-courseYaw*forwardBias).add(camera.position);
  }
  if(cameraMode!=='side'){
   const x=look.x-camera.position.x,z=look.z-camera.position.z;
   const pitch=C(cameraView.tilt-Math.sin(camSlope)*16,-8,47);
   look.y=camera.position.y-Math.tan(pitch*Math.PI/180)*Math.max(.6,Math.hypot(x,z));
  }
  camera.up.copy(up);camera.lookAt(look);
  if(cameraMode!=='side'&&!replay)camera.rotateZ(-C(s.bank,-.7,.7)*cameraView.bank);
  const newFov=smoother(camera.fov,fov,3.4,dt);
  if(Math.abs(camera.fov-newFov)>.025){camera.fov=newFov;camera.updateProjectionMatrix();}
  const gate=courseTarget(s), ax=gate.x-s.x, az=gate.z-s.z;
  const delta=Math.atan2(ax*side.x+az*side.z,ax*forward.x+az*forward.z);
  turnCue=Math.abs(delta)>PI*.115?(delta>0?'右':'左'):'';
  // Apply final framing only to the view. The fixed forward aim lens above remains unchanged.
  camera.updateMatrixWorld();camera.updateProjectionMatrix();
  if(cameraMode!=='side'){
   const f=courseAt(s.z),off=(s.x-f.x)*-f.fz+(s.z-f.z)*f.fx;
   const hand=framing.tick(dt,off,s.y-f.y,19,12.5,jumped);
   frameCenter.copy(body).y+=.92;frameProjection.copy(frameCenter).project(camera);
   const mix=1-C(Math.abs(cameraView.yaw)*.16,0,.29);
   camera.projectionMatrix.elements[8]-=C(C(cameraView.screenX+hand.x,.33,.67)*2-1-frameProjection.x,-.92,.92)*mix;
   camera.projectionMatrix.elements[9]-=C(1-C(cameraView.screenY+hand.y,.49,.73)*2-frameProjection.y,-1.1,1.1)*mix;
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  guideLocal.set(gate.x,gate.y,gate.z).applyMatrix4(camera.matrixWorldInverse);
  const lensMatrix=camera.projectionMatrix.elements;
  gateArrow=viewAim==='chase'&&!cameraView.peek?courseEdgeArrow(guideLocal.x,guideLocal.y,guideLocal.z,lensMatrix[0],lensMatrix[5],s.gateRecovery||outsideCourse(s)):null;
  range.aimPoint(aimPoint,s,viewAim);
  aim.copy(aimPoint).sub(local.copy(body).setY(body.y+1)).normalize();
  air43.draw({x:s.x,y:s.y,z:s.z,yaw:s.yaw},s,{light:true,clear:!on||demo||replay});
  rig.root.position.copy(body);rig.root.rotation.set(0,-s.yaw ,-(s.roll+(s.slideBank43??0)),'YXZ');
  const hit=s.hit*(.65+Math.sin(ts*26)*.25),folded=s.folded&&s.mode==='flight';
  const progress=C(s.clock/1.62,0,1);
  rig.tick(dt,{mode:s.mode,pitch:s.pitch,velocityPitch:s.velocityPitch,controlX:steer,controlY:lift,takeoffProgress:progress,aimDirection:aim,aimTarget:aimPoint,shotEvents,boostRise,bank:s.bank,boost:s.boosting,boostFraction:s.boost,rollAmount:s.rollDuration>0?1:0,slideBank43:s.slideBank43??0,drift41:s.drift41,boostRemaining:s.boosting?s.boost*7:0,dive:s.dive,diveRemaining:diveTimer(),edge:s.edge,braking:!!s.braking,brakeAmount:Number(s.brakeAmount)||0,fire:s.fire,heat:s.heat,overheat:s.overheat,sub:range.status().subPulse>0,hit,folded,time:ts,speed:C(s.kph/390,0,1)});
  range.tick(dt,s,{shots:shotEvents,fire:s.fire,cameraMode:viewAim,aimTarget:aimPoint,lowFx:ghosts===8});
  range.aimPoint(aimPoint,s,viewAim);
  aimLocal.copy(aimPoint).applyMatrix4(camera.matrixWorldInverse);
  aimScreen.copy(aimPoint).project(camera);
  reticleScreen=viewAim==='chase'&&aimLocal.z<-.05&&Math.abs(aimScreen.x)<=.98&&Math.abs(aimScreen.y)<=.98&&aimScreen.z>-1&&aimScreen.z<1?{x:(aimScreen.x+1)*50,y:(1-aimScreen.y)*50,visible:true}:null;
  bay.seaMap.offset.x=ts*.004;
  if(ghosts===8){
   for(let i=0;i<swarm.length;i++){
    const n=swarm[i],k=i-3;
    const q=11+i*3+Math.sin(ts*.8+i)*2.3,offset=k*3.65+Math.sin(ts*.6+i)*2;
    local.copy(body).addScaledVector(forward,q).addScaledVector(side,offset);
    local.y+=3.4+(i%3)*2.5+Math.sin(ts*1.65+i)*1.1;n.position.copy(local);
    n.rotation.set(s.pitch*.55,-s.yaw,Math.sin(ts*.8+i)*.19,'YXZ');
   }
  }
  for(let i=0;i<shotMeshes.length;i++){
   const n=shotMeshes[i],p=s.alerts[i];
   n.visible=!!p;if(!p)continue;
   beam.set(-Math.sin(p.yaw)*Math.cos(p.pitch),-Math.sin(p.pitch),Math.cos(p.yaw)*Math.cos(p.pitch));
   const offset=p.kind==='near'?1.65:0;
   n.position.set(p.x+Math.cos(p.yaw)*offset,p.y+.82,p.z+Math.sin(p.yaw)*offset).addScaledVector(beam,(p.t-.55)*135);
   n.quaternion.setFromUnitVectors(up,beam);n.scale.set(2.8,5,2.8);
  }
  wake.visible=s.mode==='flight'&&s.y<18&&s.kph>285;
  if(wake.visible){
   const opacity=C((18-s.y)/10,.02,.58);
   const total=ghosts===8?8:12;
   for(let i=0;i<12;i++){
    const a=i*2.39996,t=(ts*1.8+i*.133)%1,fs=(i%2?1:-1),r=(.4+t*1.8)*fs;
    local.copy(body).addScaledVector(forward,-1.7-t*8.4).addScaledVector(side,r);local.y=-.59+(1-t)*.46;
    wakeLine.set([local.x,local.y,local.z],i*6);
    local.addScaledVector(forward,i>=total?0:-.45-t*1.25);
    local.addScaledVector(side,i>=total?0:Math.sin(a)*.49);
    local.y+=i>=total?0:Math.sin(t*PI)*.4;
    wakeLine.set([local.x,local.y,local.z],i*6+3);
   }
   wake.geometry.attributes.position.needsUpdate=true;wake.material.opacity=opacity;
  }
  if(lastEvent!==s.gateEventSeq||ts>=statusAt){statusAt=ts+.07;onStatus(state());}
 }
 return {tick,enter,exit,reset,setGhosts:config,setDemo,setReplay,setCamera,setView:o=>view.set(o),setPractice,trigger,state,release41:()=>{resetManeuvers41(s,{keepHeading:true});s.boostRequest=s.boosting=s.braking=s.boostInput41=false;}};
}


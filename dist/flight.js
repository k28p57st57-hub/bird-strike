import {makeRange} from './range.js';
import * as T from './vendor/three.module.js';
import {gates,createFlightState,command,advance} from './flight-core.mjs?v=16';
import {REPLAY_SECONDS,replayFrame} from './flight-replay.mjs';
import {boostLensClock,BOOST_LENS_WIDEN,speedScenery,edgeBoostStreaks} from './flight-speed.mjs';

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
  group.add(n);batches.push(n);return n;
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
 group.add(puffs);
 const gatesDraw=[];const soft=new T.MeshBasicMaterial({color:'#89c2cc',transparent:true,opacity:.48}),on=new T.MeshBasicMaterial({color:'#fff29b'}),stageLine=new T.MeshBasicMaterial({color:'#dde8d9'}); 
 for(let i=0;i<gates.length;i++){
  const a=gates[i],g=new T.Group();g.position.set(a.x,a.y,a.z);g.rotation.y=i===0?0:-.20;group.add(g);
  const markers=[];
  function corner(x,y,ww,hh){
   const n=new T.Mesh(box,soft);n.position.set(x,y,0);n.scale.set(ww,hh,.5);markers.push(n);g.add(n);
  }
  for(const side of [-1,1])for(const y of [-1,1]){
   corner(side*16,y*9,1,7);corner(side*13.1,y*12,6.2,1);
  }
  for(const side of [-1,1]){
   const n=new T.Mesh(box,stageLine);n.scale.set(.68,Math.max(1,a.y-14),.5);n.position.set(side*16,-13-n.scale.y/2,0);g.add(n);
  }
  const label=new T.Mesh(new T.PlaneGeometry(22,3.45),new T.MeshBasicMaterial({map:textPlaque(String(i+1).padStart(2,'0')+'  '+a.name,512,80,'#203b55'),side:T.DoubleSide}));
  label.position.set(0,15.4,0);g.add(label);gatesDraw.push({g,markers,label});
 }
 const points=gates.map(g=>V(g.x,1.25,g.z));const locus=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineDashedMaterial({color:'#a2edf1',dashSize:3.6,gapSize:7.7,transparent:true,opacity:.7}));locus.computeLineDistances();group.add(locus);
 return {group,seaMap,updateGate(index){
  gatesDraw.forEach(({markers,label},i)=>{for(const k of markers)k.material=i===index?on:soft;label.visible=i===index;});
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
export function makeFlight({scene,camera,rig,ghostFactory,boostLensDegrees=BOOST_LENS_WIDEN,onStatus=()=>{}}){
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
 const range=makeRange({group:bay.group,camera,rig});
 const wake=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xc9f5ef,transparent:true,opacity:.38,depthWrite:false}));
 const wakeLine=new Float32Array(12*6);wake.geometry.setAttribute('position',new T.BufferAttribute(wakeLine,3));wake.frustumCulled=false;shots.add(wake);
 const trail=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xff624e,transparent:true,opacity:.63,depthWrite:false}));
 const trailLine=new Float32Array(8*6);trail.geometry.setAttribute('position',new T.BufferAttribute(trailLine,3));trail.frustumCulled=false;shots.add(trail);
 bay.group.visible=false;scene.add(bay.group);
 const forward=V(),side=V(),body=V(),local=V(),look=V(),desired=V(),cam=V(),up=V(0,1,0),aim=V(),aimPoint=V(),beam=V();
 let s=createFlightState(),on=false,demo=false,replay=false,cameraMode='chase',ghosts=1,statusAt=0,flightFog=null,oldBackground,oldFog;
 let ts=0,slowBoost=0,boostRise=0,priorBoost=false,camReset=true,camSlope=0,visStep=0,steer=0,lift=0,turnCue='';
 const state=()=>{const shot=range.status(),weapon=rig.getWeapon?.()||{};return {
  speed:Math.round(s.kph),altitude:Math.round(s.y),boost:s.boost,boosting:s.boosting,heat:s.heat,dive:s.dive,edge:s.edge,overheat:s.overheat,cooling:s.overheat>0||(!s.fire&&s.heat>0),mode:s.mode,demo,ghosts,replay,camera:cameraMode,beat:replay?replayFrame(s.clock).beat:'',replayTime:replay?s.clock:null,turnCue,nextGate:gates[s.gate].name,noticeType:s.overheat>0?'heat':(s.hit>.18?'hit':s.edge>0?'edge':s.dive?'dive':''),...shot,notice:s.noticeClock>0?s.notice:shot.notice,gunAngle:(weapon.angle??0)*180/Math.PI,gunExtend:weapon.extension??0,steer,lift
 };};
 function rewind(){
  s=createFlightState();lens.reset();streaks.update(camera,0,false);statusAt=0;slowBoost=0;boostRise=0;priorBoost=false;camReset=true;camSlope=0;visStep=0;turnCue='';
  for(const m of shotMeshes)m.visible=false;
  wake.visible=trail.visible=false;bay.updateGate(0);
 }
 function reset(){rewind();ts=0;onStatus(state());}
 function enter(){
  if(on)return;
  oldBackground=scene.background;oldFog=scene.fog;flightFog??=new T.Fog('#cee9ea',360,980);scene.fog=flightFog;scene.background=new T.Color('#b0d9ec');
  bay.group.visible=true;on=true;reset();
 }
 function exit(){
  on=false;demo=false;replay=false;cameraMode='chase';bay.group.visible=false;scene.background=oldBackground;scene.fog=oldFog;camera.up.copy(up);
 }
 function trigger(k){if(!on||replay||demo&&['down','up','roll-left','roll-right','boost','sub'].includes(k))return false;
  if(k==='sub'){const ok=s.mode==='flight'&&range.launch();if(!ok&&s.mode!=='flight'){s.notice='離陸中：ポッドは使用できません';s.noticeClock=1.2;}onStatus(state());return !!ok;}command(s,k);return true;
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
 function demoControls(){
  const g=gates[s.gate],dx=g.x-s.x,dz=g.z-s.z,dy=g.y-s.y,h=Math.hypot(dx,dz);
  const a=Math.atan2(dx,-dz),da=Math.atan2(Math.sin(a-s.yaw),Math.cos(a-s.yaw));
  let y=C(Math.atan2(dy,Math.max(17,h))*1.37,-1,1);
  if(s.gate===3&&s.y>g.y+12&&h<90)y=Math.min(y,-.95);
  return {x:C(da*2.6,-1,1),y};
 }
 function tick(dt,input={}){
  if(!on)return;
  dt=C(dt,0,.045);ts+=dt;
  const lastGate=s.gate,lastX=s.x,lastZ=s.z,lastClock=s.clock,lastShotSeq=s.shotSeq;
  const control=replay?replayFrame(s.clock):demo?demoControls():input;
  steer=C(Number(control.x)||0,-1,1);lift=C(Number(control.y)||0,-1,1);
  advance(s,dt,demo?{}:control,demo);
  if(replay&&s.clock>=REPLAY_SECONDS)rewind();else if(s.clock<lastClock)range.reset();
  const shotEvents=Math.max(0,s.shotSeq-lastShotSeq);
  const jumped=Math.hypot(s.x-lastX,s.z-lastZ)>80||s.clock<lastClock;
  if(lastGate!==s.gate||jumped)bay.updateGate(s.gate);
  body.set(s.x,s.y,s.z);
  forward.set(Math.sin(s.yaw),0,-Math.cos(s.yaw));side.set(Math.cos(s.yaw),0,Math.sin(s.yaw));
  if(s.boosting&&!priorBoost)boostRise=1;
  boostRise*=Math.exp(-dt*5.8);priorBoost=s.boosting;
  // Separate torso movement from camera. FOV gives only after the boost tuck is visible.
  slowBoost=lens.tick(s.boosting,dt);
  camSlope=smoother(camSlope,s.velocityPitch,4.2,dt);
  const aspect=C(camera.aspect,1.45,2.35),vertical=camera.aspect<1.25;
  const left=-(s.bank*.43);
  let fov;
  if(cameraMode==='side'){
   desired.copy(body).addScaledVector(side,5.75).addScaledVector(forward,-1.04);desired.y+=2.05;
   look.copy(body).addScaledVector(forward,.07);look.y+=.96;
   fov=36+(vertical?7:0);
  }else{
   const scale=2.16/aspect;
   const distance=3.96*scale-slowBoost*.21;
   desired.copy(body).addScaledVector(forward,-distance).addScaledVector(side,left);
   desired.y+=3.00*scale+C(-camSlope*.95,-.64,1.05);
   look.copy(body).addScaledVector(forward,2.32*scale);
   look.y+=1.01+C(Math.sin(camSlope)*1.42, -1.02,.52);
   fov=48+slowBoost*boostLensDegrees+(vertical?3:0);
  }
  if(camReset||jumped||!visStep){cam.copy(desired);camera.fov=fov;camera.updateProjectionMatrix();}
  else cam.lerp(desired,1-Math.exp(-11.7*dt));
  camReset=false;visStep++;
  camera.position.copy(cam);camera.up.copy(up);camera.lookAt(look);
  const newFov=smoother(camera.fov,fov,3.4,dt);
  if(Math.abs(camera.fov-newFov)>.025){camera.fov=newFov;camera.updateProjectionMatrix();}
  const gate=gates[s.gate], ax=gate.x-s.x, az=gate.z-s.z;
  const delta=Math.atan2(ax*side.x+az*side.z,ax*forward.x+az*forward.z);
  turnCue=Math.abs(delta)>PI*.115?(delta>0?'右':'左'):'';
  // Toy range and mechanical VFX share the screen-calibrated target point.
  camera.updateMatrixWorld();
  range.aimPoint(aimPoint,s,cameraMode);
  aim.copy(aimPoint).sub(local.copy(body).setY(body.y+1)).normalize();
  rig.root.position.copy(body);rig.root.rotation.set(0,-s.yaw,-s.roll,'YXZ');
  const hit=s.hit*(.65+Math.sin(ts*26)*.25),folded=s.folded&&s.mode==='flight';
  const progress=C(s.clock/1.62,0,1);
  rig.tick(dt,{mode:s.mode,pitch:s.pitch,velocityPitch:s.velocityPitch,controlX:steer,controlY:lift,takeoffProgress:progress,aimDirection:aim,aimTarget:aimPoint,shotEvents,boostRise,bank:s.bank,boost:s.boosting,dive:s.dive,fire:s.fire,heat:s.heat,overheat:s.overheat,sub:range.status().subPulse>0,hit,folded,time:ts,speed:C(s.kph/390,0,1)});
  range.tick(dt,s,{shots:shotEvents,fire:s.fire,cameraMode,aimTarget:aimPoint});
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
  trail.visible=s.edge>0;
  if(trail.visible){
   for(let i=0;i<8;i++){
    const t=(ts*2.2+i*.125)%1,r=i%2?.49:-.49;
    local.copy(body).addScaledVector(forward,-1.1-t*4.2).addScaledVector(side,r);local.y+=1.05+.14*t;
    trailLine.set([local.x,local.y,local.z],i*6);local.addScaledVector(forward,-.75-t*.66);trailLine.set([local.x,local.y,local.z],i*6+3);
   }
   trail.geometry.attributes.position.needsUpdate=true;trail.material.opacity=Math.min(.63,s.edge*.9);
  }
  if(ts>=statusAt){statusAt=ts+.07;onStatus(state());}
 }
 return {tick,enter,exit,reset,setGhosts:config,setDemo,setReplay,setCamera,setPractice,trigger,state};
}


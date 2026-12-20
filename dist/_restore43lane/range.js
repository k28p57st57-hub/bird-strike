import * as T from './vendor/three.module.js';

// These dimensions are exclusively stylized gameplay and drawing units.
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const UP=vec(0,1,0), SHOT_V=168, SHOT_TTL=.61, RADIUS=2.65, CAP=24;
const RETICLE_Y=.16, MAIN_X=.148*1.15, MAIN_Y=.257*1.10, SUB_X=.225, SUB_Y=.275;
const GRACE=1.5, SUB_RANGE=106, FOLLOW_LEAD=.98, LOOKAHEAD_MAX=.60, ASSIST_MEMORY=.25, NEAR_EDGE=1.14, REF_ASPECT=844/390, LEAD_CAP=Math.tan(3.4*Math.PI/180);
const ellipse=(x,y,aspect=REF_ASPECT)=>Math.hypot(x*aspect/(REF_ASPECT*MAIN_X),(y-RETICLE_Y)/MAIN_Y);
export function aimAssistStrength(x,y,aspect){
 const q=ellipse(x,y,aspect);
 if(q<=.7)return .90;
 if(q>=1)return 0;
 const t=(q-.7)/.3;
 return .90*(1-t*t*(3-2*t));
}
// Spawn the crossing ring nearer the path and let it actually cross the lane.
// At the previous phase the ring drifted outward from its very first frame.
const CROSS_PHASE=-.64;
const targetNames=['水平・静止','左寄り','横切る標的'];
const mat=color=>new T.MeshBasicMaterial({color});
const allocate=(geometry,material,parent)=>{const m=new T.Mesh(geometry,material);parent.add(m);return m};
const unitCylinder=new T.CylinderGeometry(1,1,1,7);
const sphere=new T.SphereGeometry(1,10,7);
const orange=mat(0xf28529), warm=mat(0xe14d14), white=mat(0xfff5dc), shadow=mat(0x6a3023), yellow=mat(0xffdf78), pecan=mat(0xa53915), sky=mat(0x71dcec);
const smokeMat=new T.MeshBasicMaterial({color:0xf5ffff,transparent:true,opacity:.73,depthWrite:false});
const saturate=n=>Math.min(1,Math.max(0,n));

export function segmentHitsSphere(ax,ay,az,bx,by,bz,x,y,z,r){
 const dx=bx-ax,dy=by-ay,dz=bz-az;
 const q=saturate(((x-ax)*dx+(y-ay)*dy+(z-az)*dz)/(dx*dx+dy*dy+dz*dz||1));
 return (ax+dx*q-x)**2+(ay+dy*q-y)**2+(az+dz*q-z)**2<=r*r;
}

function makeTarget(parent){
 const g=new T.Group();g.name='橙の飛行練習標的';parent.add(g);
 const outline=allocate(new T.TorusGeometry(2.03,.31,6,18),shadow,g);outline.position.z=.08;
 const ring=allocate(new T.TorusGeometry(2.03,.20,6,18),orange,g);ring.position.z=.27;
 const hub=allocate(sphere,warm,g);hub.scale.set(.89,.89,.39);hub.position.z=.16;
 const center=allocate(sphere,white,g);center.scale.set(.32,.32,.12);center.position.z=.56;
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2+Math.PI/4;
  const spoke=allocate(new T.BoxGeometry(.96,.22,.21),white,g);
  spoke.rotation.z=a;spoke.position.set(Math.cos(a)*1.51,Math.sin(a)*1.51,.24);
  const flag=allocate(new T.BoxGeometry(.66,.31,.16),white,g);
  flag.rotation.z=a+Math.PI/2;flag.position.set(Math.cos(a)*2.09,Math.sin(a)*2.09,.33);
 }
 const flare=allocate(new T.TorusGeometry(2.11,.18,5,18),yellow,g);flare.position.z=.4;flare.visible=false;
 return {g,flare,hub,ring};
}
function makeTracer(parent){
 const o=allocate(unitCylinder,pecan,parent),a=allocate(unitCylinder,orange,parent),b=allocate(unitCylinder,white,parent),head=allocate(sphere,yellow,parent);
 o.visible=a.visible=b.visible=head.visible=false;
 return {o,a,b,head};
}
function makeComet(parent){
 const head=allocate(new T.SphereGeometry(1,9,6),white,parent),tip=allocate(sphere,sky,parent),smoke=[];
 for(let i=0;i<5;i++)smoke.push(allocate(sphere,smokeMat,parent));
 head.visible=tip.visible=false;smoke.forEach(x=>x.visible=false);
 return {head,tip,smoke};
}
export function makeRange({group,scene,rig,camera,aimCamera=camera,occluded,blockers=[]}){
 const world=new T.Group();world.name='射撃練習・演出';(group||scene).add(world);
 const target=makeTarget(world),tracers=Array.from({length:CAP},()=>makeTracer(world)),comets=Array.from({length:3},()=>makeComet(world));
 const sparks=Array.from({length:16},()=>{const m=allocate(new T.BoxGeometry(1,1,1),orange,world);m.visible=false;return m});
 const shards=Array.from({length:6},(_,i)=>{const m=allocate(new T.TorusGeometry(2.03,.23,5,4,Math.PI/3-.12),i%2?warm:orange,world);m.visible=false;return m});
 const waveA=allocate(new T.TorusGeometry(1,.09,5,20),pecan,world),waveB=allocate(new T.TorusGeometry(1,.085,5,20),yellow,world);
 waveA.visible=waveB.visible=false;
 const cast=new T.Ray(),castOut=vec(),castOrigin=vec();
 const forward=vec(),right=vec(),reticleRay=vec(),viewer=vec(),basis=vec(),muzzle=vec(),aim=vec(),axis=vec(),point=vec(),screen=vec(),init=vec();
 let flight=null,view='chase',enabled=true,hasTarget=false,wasFlying=false,clock=0,localT=0,serial=0,order=0,nextAt=0,health=0,locked=false;
 let hitPulse=0,missPulse=0,targetPulse=0,subPulse=0,subCooldown=0,fireActive=false,shotCount=0,hitCount=0,missCount=0,subShots=0,subHits=0,breaks=0,notice='',noticeT=0,pending=[];
 const ball=vec(),anchor=vec(),ballSide=vec(),burstAt=vec(),lead=vec(),leadOffset=vec(),impactPoint=vec(),impactScreen=vec(),wavePos=vec();
 let assistSerial=0,assistAge=ASSIST_MEMORY,assistBase=0,assistMargin=0,assistPhase='none';
 let direct=false,grace=0,lockSerial=0,assist=0,lastImpact='',impactT=0,impactHold=0,lowFx=false,waveT=0,waveBig=false,fragmentT=0;
 const shardState=shards.map(()=>({p:vec(),v:vec(),q:new T.Quaternion()}));
 const bullets=[],pods=[],particles=[];
 const reticleNDC=vec(0,RETICLE_Y,.6);
 const say=(text,t=.72)=>{notice=text;noticeT=t};
 const vecState=(s,out,bias=0)=>out.set(Number(s?.x)||0,(Number(s?.y)||0)+bias,Number(s?.z)||0);
 function viewAxes(s){
  const yaw=Number(s?.yaw)||0,p=Number(s?.velocityPitch)||0;
  forward.set(Math.sin(yaw)*Math.cos(p),Math.sin(p),-Math.cos(yaw)*Math.cos(p));
  right.set(Math.cos(yaw),0,Math.sin(yaw));
  camera.updateMatrixWorld();if(aimCamera!==camera)aimCamera.updateMatrixWorld();
 }
 function reticle(s,kind,out){
  if(kind==='side')return vecState(s,out,1).addScaledVector(forward,100);
  reticleRay.copy(reticleNDC).unproject(aimCamera).sub(aimCamera.position).normalize();
  return out.copy(aimCamera.position).addScaledVector(reticleRay,100);
 }
 function projection(s,kind,margin=1,lens=aimCamera){
  if(!hasTarget||kind==='side')return false;
  viewer.copy(ball).sub(vecState(s,basis,1));
  if(viewer.dot(forward)<3)return false;
  screen.copy(ball).project(lens);
  return Math.abs(screen.x)<=margin&&Math.abs(screen.y)<=margin&&screen.z>-1&&screen.z<1;
 }
 function isOccluded(s){
  if(!occluded&&!blockers.length)return false;
  const o=vecState(s,castOrigin,1.1);
  if(occluded?.(o,ball))return true;
  cast.origin.copy(o);cast.direction.copy(ball).sub(o).normalize();
  const rangeSq=o.distanceToSquared(ball);
  return blockers.some(b=>b.isBox3&&cast.intersectBox(b,castOut)&&castOut.distanceToSquared(o)<rangeSq-.05);
 }
 function spawn(s){
  const index=order%3;order++;serial++;localT=0;health=9;
  if(view==='side')vecState(s,anchor,1).addScaledVector(forward,70);
  else{
   reticle(s,view,anchor);
   anchor.sub(aimCamera.position).multiplyScalar(index===0?.78:.87).add(aimCamera.position);
   // Keep the fixed target within the forward camera window during the first level pass.
   anchor.y+=index===0?3.45:2.9;
  }
  ballSide.copy(right);anchor.addScaledVector(right,index===1?-7:index===2?3.5:0);
  anchor.y=Math.max(4.25,anchor.y);
  ball.copy(anchor);hasTarget=true;target.g.visible=true;
  say('試験標的：'+targetNames[index],1);
 }
 function clearAssist(){assist=0;assistSerial=0;assistAge=ASSIST_MEMORY;assistBase=0;assistMargin=0;assistPhase='none';}
 function updateAssist(s,kind,dt){
  if(!enabled||!hasTarget||!s||s.mode!=='flight'||!projection(s,kind)||viewer.lengthSq()>(SHOT_V*SHOT_TTL)**2||isOccluded(s)){clearAssist();return;}
  const aspect=camera.aspect||REF_ASPECT,q=ellipse(screen.x,screen.y,aspect);
  if(q>NEAR_EDGE){clearAssist();return;}
  const live=aimAssistStrength(screen.x,screen.y,aspect);
  if(assistSerial!==serial){clearAssist();if(live<=0)return;assistSerial=serial;}
  assistAge=Math.min(ASSIST_MEMORY,assistAge+dt);
  const remaining=Math.max(0,1-assistAge/ASSIST_MEMORY);
  const decay=assistBase*remaining*remaining;
  if(live>=decay&&live>0){assistBase=live;assistAge=0;}
  assistMargin=q>1?(NEAR_EDGE-q)/(NEAR_EDGE-1):1;
  assist=Math.max(live,decay*assistMargin);
  assistPhase=live>0?'direct':assist>1e-5?'memory':'none';
 }
 function aimPoint(out,s=flight,kind=view){
  if(!s)return out.set(0,0,-100);
  viewAxes(s);reticle(s,kind,out);
  // Querying aim for the drawing layer never advances or retriggers the memory clock.
  if(!enabled||!hasTarget||kind==='side'||assist<=0||assistSerial!==serial)return out;
  const distance=aimCamera.position.distanceTo(ball);
  out.sub(aimCamera.position).normalize().multiplyScalar(distance).add(aimCamera.position);
  lead.copy(ball);
  if((order-1)%3===2){
   const d=ball.distanceTo(vecState(s,basis,1.1)),ahead=Math.min(LOOKAHEAD_MAX,d/SHOT_V);
   const from=localT,at=from+ahead;
   leadOffset.copy(ballSide).multiplyScalar(FOLLOW_LEAD*6.5*(Math.sin(at*1.1+CROSS_PHASE)-Math.sin(from*1.1+CROSS_PHASE)));
   leadOffset.y+=FOLLOW_LEAD*.93*(Math.sin(at*1.45)-Math.sin(from*1.45));
   leadOffset.clampLength(0,d*LEAD_CAP);
   lead.add(leadOffset);
  }
  return out.lerp(lead,assist);
 }
 function fire(s,kind,limit){
  const m=rig?.getMuzzle?.(muzzle);
  if(m&&m!==muzzle)muzzle.copy(m);
  if(!m){vecState(s,muzzle,1.1).addScaledVector(right,rig?.root?.userData?.side==='left'?-.55:.55).addScaledVector(forward,.72);}
  // Build the visible tracer and collision ray from this tick’s authoritative assist.
  aimPoint(aim,s,kind);
  axis.copy(aim).sub(muzzle).normalize();
  for(let i=0;i<limit;i++){
   shotCount++;
   if(bullets.length>=CAP)bullets.shift();
   bullets.push({p:muzzle.clone(),dir:axis.clone(),first:true,t:0,target:enabled&&hasTarget?serial:0,mark:false});
  }
 }
 function addSpark(at,size){
  burstAt.copy(at);
  const n=size?(lowFx?6:12):(lowFx?2:3);
  for(let i=0;i<n;i++){
   const a=(i+.3)*2.399963+clock*.4;
   const v=vec(Math.cos(a)*5.6,Math.sin(a)*5.6,.8*Math.sin(a*1.7));
   if(particles.length>=sparks.length)particles.shift();
   particles.push({p:burstAt.clone(),v,life:size?.45:.22,total:size?.45:.22,large:size});
  }
 }
 function clearLock(){locked=direct=false;grace=0;lockSerial=0;}
 function removeTarget(){hasTarget=false;clearLock();clearAssist();target.g.visible=false;nextAt=clock+.34;}
 function updateLock(s,active,dt){
  const valid=active&&enabled&&hasTarget&&projection(s,view)&&viewer.lengthSq()<=SUB_RANGE*SUB_RANGE&&!isOccluded(s);
  if(!valid){clearLock();return;}
  direct=Math.abs(screen.x)<SUB_X&&Math.abs(screen.y-RETICLE_Y)<SUB_Y;
  if(direct){grace=GRACE;lockSerial=serial;}
  else if(lockSerial===serial)grace=grace>dt+1e-7?grace-dt:0;
  else grace=0;
  locked=direct||(grace>0&&lockSerial===serial);
 }
 function splitRing(){
  fragmentT=.56;
  const n=lowFx?3:6;
  for(let i=0;i<shards.length;i++){
   const r=shards[i],q=shardState[i],a=i*Math.PI*2/n;
   r.visible=i<n;
   q.p.copy(ball);q.q.copy(target.g.quaternion);
   q.v.set(Math.cos(a)*10,Math.sin(a)*8,-4.2).applyQuaternion(q.q);
   r.position.copy(q.p);r.quaternion.copy(q.q);r.rotateZ(a);
  }
 }
 function strike(p,isPod){
  hitCount+=isPod?0:1;subHits+=isPod?1:0;hitPulse=.23;targetPulse=.25;missPulse=0;
  health-=isPod?3:1;const broken=health<=0;addSpark(p,broken);
  impactPoint.copy(p);impactT=.48;impactHold=broken?1.0:.48;lastImpact=broken?'break':isPod?'sub':'main';
  if(isPod||broken){wavePos.copy(ball);waveBig=isPod;waveT=isPod?.42:.30;}
  if(broken){breaks++;splitRing();say('外装リング破損・次の標的',1);removeTarget();}
  else say(isPod?'サブ 命中':'命中',.48);
 }
 function miss(){
  missCount++;
  if(impactHold>0)return;
  missPulse=.24;
  if(noticeT<.28)say('空振り',.38);
 }
 function launch(){
  if(subCooldown>0){say('サブ：再充電中',.86);return false;}
  if(!enabled||!flight||flight.mode!=='flight'||!hasTarget||!locked){say('サブ：対象なし',.86);return false;}
  const t=serial;
  pending=[0,.12,.24].map(time=>({time,target:t}));
  subCooldown=8;subPulse=.51;say('肩ユニット・3発',.8);
  return true;
 }
 function pod(s,targetId){
  const m=rig?.getPodMuzzle?.(init);
  if(m&&m!==init)init.copy(m);
  if(!m)vecState(s,init,1.45).addScaledVector(forward,-.09).addScaledVector(right,rig?.root?.userData?.side==='left'?.29:-.29);
  pods.push({p:init.clone(),launch:init.clone(),target:targetId,dir:forward.clone(),t:0,first:true,path:[]});
  subShots++;
 }
 function renderLine(mesh,p,dir,len,w,offset=0){
  mesh.visible=true;mesh.position.copy(p).addScaledVector(dir,offset-len*.5);
  mesh.quaternion.setFromUnitVectors(UP,dir);mesh.scale.set(w,len,w);
 }
 function render(){
  tracers.forEach(({o,a,b,head},i)=>{
   const s=bullets[i];
   if(!s){o.visible=a.visible=b.visible=head.visible=false;return;}
   const len=Math.max(.32,Math.min(4.25,s.t*39+.40));
   renderLine(o,s.p,s.dir,len,.215);renderLine(a,s.p,s.dir,len*.84,.162,.17);renderLine(b,s.p,s.dir,len*.46,.108,.26);
   head.visible=true;head.position.copy(s.p).addScaledVector(s.dir,.11);head.scale.setScalar(.215);
  });
  comets.forEach(({head,tip,smoke},i)=>{
   const s=pods[i];
   if(!s){head.visible=tip.visible=false;smoke.forEach(x=>x.visible=false);return;}
   head.visible=tip.visible=true;head.position.copy(s.p);head.quaternion.setFromUnitVectors(UP,s.dir);head.scale.set(.25,.49,.25);
   tip.position.copy(s.p).addScaledVector(s.dir,.23);tip.scale.setScalar(.19);
   smoke.forEach((m,j)=>{const old=s.path[Math.min(s.path.length-1,j*3)];m.visible=!!old&&s.t>.035*j;if(m.visible){m.position.copy(old);m.scale.setScalar(.17+j*.055);}});
  });
  waveA.visible=waveB.visible=waveT>0;
  if(waveT>0){
   const t=1-waveT/(waveBig?.42:.30),r=(waveBig?2.1:1.6)+t*(waveBig?4.3:2.25);
   for(const m of [waveA,waveB]){m.position.copy(wavePos);m.quaternion.copy(camera.quaternion);m.scale.set(r,r,Math.max(.025,.23*(1-t)));m.rotateX(Math.PI*.11);}
   waveB.scale.multiplyScalar(.94);
  }
  sparks.forEach((m,i)=>{const p=particles[i];m.visible=!!p;if(!p)return;m.position.copy(p.p);m.rotation.set(p.life*9,i,clock*4+i);m.scale.setScalar((p.large?.53:.28)*saturate(p.life/p.total));m.material=i%3===0?white:i%3===1?yellow:orange;});
 }
 function tick(dt,s,{fire:held=false,shots=0,cameraMode='chase',lowFx:reduce=false}={}){
  dt=Math.max(0,Math.min(.067,dt));flight=s;view=cameraMode;clock+=dt;
  const active=s.mode==='flight';lowFx=!!reduce;
  fireActive=active&&!!held;subCooldown=Math.max(0,subCooldown-dt);subPulse=Math.max(0,subPulse-dt);
  hitPulse=Math.max(0,hitPulse-dt);missPulse=Math.max(0,missPulse-dt);targetPulse=Math.max(0,targetPulse-dt);
  impactT=Math.max(0,impactT-dt);impactHold=Math.max(0,impactHold-dt);waveT=Math.max(0,waveT-dt);fragmentT=Math.max(0,fragmentT-dt);
  if(impactT<=0)lastImpact='';
  for(let i=0;i<shards.length;i++){const r=shards[i];if(!r.visible)continue;if(fragmentT<=0){r.visible=false;continue;}const q=shardState[i];q.p.addScaledVector(q.v,dt);q.v.y-=6*dt;r.position.copy(q.p);r.rotateX((i%2?3:-3)*dt);r.rotateY((i+.8)*dt);r.scale.setScalar(.5+.5*Math.min(1,fragmentT/.2));}
  if((noticeT-=dt)<=0)notice='';
  viewAxes(s);
  if(active&&enabled){
   if(!wasFlying){nextAt=clock;}
   if(!hasTarget&&clock>=nextAt)spawn(s);
   if(hasTarget){
    localT+=dt;
    ball.copy(anchor);
    if((order-1)%3===2){ball.addScaledVector(ballSide,Math.sin(localT*1.1+CROSS_PHASE)*6.5);ball.y+=Math.sin(localT*1.45)*.93;}
    viewer.copy(ball).sub(vecState(s,basis,1));
    if(viewer.dot(forward)<-8||viewer.lengthSq()>200*200){removeTarget();}
    if(hasTarget){
     const shock=targetPulse/.25;
     target.g.position.copy(ball).addScaledVector(forward,shock*.73);
     target.g.lookAt(camera.position);target.g.rotateZ(Math.sin(clock*.91)*.19+(targetPulse>0?Math.sin(5.1*shock)*shock*.52:0));
     target.g.rotateX(shock*-.28);target.flare.visible=targetPulse>0;target.flare.scale.setScalar(1+(.25-targetPulse)*1.35);
    }
   }
  }
  if(!active&&wasFlying)removeTarget();
  wasFlying=active;
  updateLock(s,active,dt);
  updateAssist(s,cameraMode,dt);
  if(active&&shots>0)fire(s,cameraMode,Math.min(CAP,Math.floor(shots)));
  if(pending.length){
   for(const e of pending)e.time-=dt;
   while(pending.length&&pending[0].time<=0)pod(s,pending.shift().target);
  }
  for(let i=bullets.length-1;i>=0;i--){
   const b=bullets[i];
   if(b.first){b.first=false;continue;}
   point.copy(b.p).addScaledVector(b.dir,SHOT_V*dt);b.t+=dt;
   if(hasTarget&&enabled&&b.target===serial&&segmentHitsSphere(b.p.x,b.p.y,b.p.z,point.x,point.y,point.z,ball.x,ball.y,ball.z,RADIUS)){strike(point,false);bullets.splice(i,1);continue;}
   b.p.copy(point);
   if(b.t>=SHOT_TTL){if(b.target===serial&&hasTarget)miss();bullets.splice(i,1);}
  }
  for(let i=pods.length-1;i>=0;i--){
   const p=pods[i];p.t+=dt;
   if(p.first){p.first=false;continue;}
   if(hasTarget&&p.target===serial){
    axis.copy(ball).sub(p.p).normalize();p.dir.lerp(axis,saturate(dt*6.7)).normalize();
   }
   point.copy(p.p).addScaledVector(p.dir,78*dt);
   if(hasTarget&&p.target===serial&&segmentHitsSphere(p.p.x,p.p.y,p.p.z,point.x,point.y,point.z,ball.x,ball.y,ball.z,RADIUS+1.3)){strike(point,true);pods.splice(i,1);continue;}
   p.path.unshift(p.p.clone());if(p.path.length>15)p.path.pop();p.p.copy(point);
   if(p.t>1.4)pods.splice(i,1);
  }
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;if(p.life<=0)particles.splice(i,1);else{p.p.addScaledVector(p.v,dt);p.v.y-=dt*5;}}
  render();
 }
 function setEnabled(on){enabled=!!on;if(!on){removeTarget();pending=[];pods.length=0;subPulse=0;targetPulse=0;waveT=fragmentT=impactT=impactHold=0;lastImpact='';shards.forEach(r=>r.visible=false);render();}else nextAt=clock;}
 function reset(){
  flight=null;hasTarget=wasFlying=false;clearLock();clearAssist();waveT=fragmentT=impactT=impactHold=0;lastImpact='';shards.forEach(r=>r.visible=false);target.g.visible=false;clock=localT=serial=order=nextAt=health=0;
  hitPulse=missPulse=targetPulse=subPulse=subCooldown=shotCount=hitCount=missCount=subShots=subHits=breaks=noticeT=0;notice='';fireActive=false;pending=[];
  bullets.length=pods.length=particles.length=0;render();
 }
 function status(){
  const visible=!!flight&&enabled&&projection(flight,view,1,camera);
  const put=v=>({x:(v.x+1)*50,y:(1-v.y)*50,visible:true});
  const hitOnscreen=impactT>0&&view!=='side'&&(impactScreen.copy(impactPoint).project(camera),Math.abs(impactScreen.x)<=1&&Math.abs(impactScreen.y)<=1&&impactScreen.z>-1&&impactScreen.z<1);
  return {enabled,locked,fireActive,shotCount,bullets:bullets.length,hits:hitCount,misses:missCount,breaks,subShots,subHits,subCooldown,subPulse,hitPulse,missPulse,notice,
   mainAssist:assist>1e-5,mainAssistStrength:assist,mainAssistNormalized:assist/.90,mainAssistState:assistPhase,subGrace:grace,subLockState:direct?'direct':locked?'grace':'none',subReady:locked&&subCooldown<=0,lastImpact,lastImpactScreen:hitOnscreen?put(impactScreen):null,
   targetName:hasTarget?targetNames[(order-1)%3]:'',targetScreen:visible?put(screen):null};
 }
 reset();
 return {tick,setEnabled,reset,launch,status,aimPoint};
}

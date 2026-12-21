import {mainStyle35,subStyle35,armorStrain35} from './combat-style-35.mjs';
import {SUB32} from './combat-spec-32.mjs';
// Decorative VFX only; visibility never influences Arcade race state.
import * as T from './vendor/three.module.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),finite=(x,y=0)=>Number.isFinite(x)?x:y;
const marker=(col,alpha=1)=>new T.MeshBasicMaterial({color:col,opacity:alpha,transparent:alpha<1,depthWrite:alpha>=1,side:T.DoubleSide});
function batch(host,count,color,opacity){
 const g=new T.BufferGeometry(),a=new Float32Array(count*6);g.setAttribute('position',new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage));
 const l=new T.LineSegments(g,new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false}));
 l.visible=false;l.frustumCulled=false;host.add(l);
 return {a,g,l,count,i:0};
}
function pair(b,p,q){if(b.i>=b.count)return;p.toArray(b.a,b.i*6);q.toArray(b.a,b.i*6+3);b.i++;}
function submit(b){if(b.i)b.g.attributes.position.needsUpdate=true;b.g.setDrawRange(0,b.i*2);b.l.visible=b.i>0;b.i=0;}
// Bounded camera-facing strips: unlike WebGL line widths, these keep a visible core.
function strips(host,name,count,color,opacity){
 const g=new T.BufferGeometry(),a=new Float32Array(count*18);
 g.setAttribute('position',new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage));
 const m=new T.Mesh(g,new T.MeshBasicMaterial({color,opacity,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false}));
 m.name=name;m.visible=false;m.frustumCulled=false;m.renderOrder=6;host.add(m);
 return {a,g,m,count,i:0};
}
const stripSide=V(),stripAxis=V(),stripEye=V(),stripRight=V();
function band(buf,p,q,width,endWidth,camera){
 if(buf.i>=buf.count||p.distanceToSquared(q)<1e-5)return;
 stripAxis.subVectors(q,p);stripEye.subVectors(camera.position,p);stripSide.crossVectors(stripAxis,stripEye);
 if(stripSide.lengthSq()<1e-7){
  // End-on projectiles still show a dot plus their bright tip.
  stripRight.set(1,0,0).applyQuaternion(camera.quaternion);
  stripSide.copy(stripRight);
 }
 stripSide.normalize();
 let i=buf.i++*18;
 const put=(pt,w)=>{buf.a[i++]=pt.x+stripSide.x*w;buf.a[i++]=pt.y+stripSide.y*w;buf.a[i++]=pt.z+stripSide.z*w;};
 put(p,width);put(p,-width);put(q,endWidth);put(q,endWidth);put(p,-width);put(q,-endWidth);
}
function seal(buf){
 const count=buf.i;buf.g.setDrawRange(0,count*6);
 if(count)buf.g.attributes.position.needsUpdate=true;
 buf.m.visible=count>0;buf.i=0;
}
const STREAK={
 machine:{length:3.1,width:1,beat:1},
 needle:{length:5.4,width:.88,beat:1},
 gattling:{length:2.25,width:1.06,beat:3},
 hyena:{length:6.3,width:1.28,beat:1},twinbee:{length:1.7,width:.84,beat:2},
 longbow:{length:8.1,width:.97,beat:1},blaster:{length:2.05,width:.82,beat:1},
 talon:{length:4.5,width:1.27,beat:1},harpoon:{length:7.8,width:.79,beat:1},
 vector:{length:5.6,width:.82,beat:1},jackhammer:{length:2.4,width:1.02,beat:2},
 whisper:{length:2.7,width:.69,beat:1}
};
const ownID=p=>p?.id??p?.index;
const valid3=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&Number.isFinite(p?.z);
const contactDir=V(),contactAt=V();
const metalKinds=new Set(['main','sub','pulse','mine','contact','obstacle']);
export function tracerRole33(shot,player){
 const id=ownID(player);
 if(shot.source===id)return 0;
 if(shot.target===id||shot.target===undefined)return 1; // legacy unclassified replay
 if(shot.target!==null||!valid3(shot)||!valid3(shot.dir)||!valid3(player))return 2;
 // Unlocked rounds can still be headed our way. This is purely a rendering
 // classification: it does not alter a projectile's path, warning or hit check.
 const dx=player.x-shot.x,dy=player.y+.65-shot.y,dz=player.z-shot.z;
 const d=shot.dir,l=Math.min(10,Math.max(-2,dx*d.x+dy*d.y+dz*d.z));
 return (dx-l*d.x)**2+(dy-l*d.y)**2+(dz-l*d.z)**2<4.2?1:2;
}
function pinImpact(out,normal,point,from,pl,rig,self,heavy){
 const yaw=finite(pl.yaw,finite(pl.flight?.yaw)),cy=Math.cos(yaw),sy=Math.sin(yaw);
 const x=pl.x,y=pl.y+.68,z=pl.z;
 out.set(x,y,z);
 if(valid3(from)){
  const ref=valid3(point)?point:out;
  contactDir.set(from.x-ref.x,from.y-ref.y,from.z-ref.z);
  if(contactDir.lengthSq()>1e-4)normal.copy(contactDir).normalize();
 }
 // The collision volume is larger than the 3D model. Anchor the point on
 // the nearest visible armor instead of detonating out on the hit bubble.
 const sideAt=valid3(point)?(point.x-x)*cy+(point.z-z)*sy:0;
 const side=sideAt*.75+(normal.x*cy+normal.z*sy)*.44<0?-1:1;
 if(self&&rig.getArmorPoint)rig.getArmorPoint(side,out);
 else{
  const fwd=valid3(point)?(point.x-x)*sy-(point.z-z)*cy:0;
  out.x+=cy*side*.45+sy*clamp(fwd,-.45,.43);
  out.z+=sy*side*.45-cy*clamp(fwd,-.45,.43);
  out.y+=valid3(point)?clamp(point.y-y,-.22,.26):0;
 }
 if(heavy)out.addScaledVector(normal,.11);
 return out;
}
const weaponStyle=p=>STREAK[p?.loadout?.mainKind??p?.loadout?.gearChoices?.main]??STREAK.machine;
// Conservative projected width floor; at long range this prevents a sub-pixel
// stripe over the pale sea under the camera-facing depth ratio of our chase cam.
export function tracerWidth31(distance,camera,height=375){
 const radians=(camera.fov||45)*Math.PI/180,h=Math.max(220,height);
 return clamp(.95*(2*Math.tan(radians*.5)*distance)/h,.038,.48);
}
function shell(){
 const body=new T.Group(),chalk=marker(0xf1e8ce),dark=marker(0x223a52),red=marker(0xbb4d42);
 const hull=new T.Mesh(new T.IcosahedronGeometry(.38,0),chalk);hull.scale.set(.80,.58,1.14);body.add(hull);
 const wings=new Float32Array([-.31,-.013,-.15,-.98,-.05,.66,-.22,-.04,.41,.31,-.013,-.15,.98,-.05,.66,.22,-.04,.41]);const wingGeometry=new T.BufferGeometry();wingGeometry.setAttribute('position',new T.BufferAttribute(wings,3));const wing=new T.Mesh(wingGeometry,chalk);body.add(wing);
 const pods=new T.CylinderGeometry(.089,.116,.62,6);for(const s of [-1,1]){const m=new T.Mesh(pods,dark);m.position.set(s*.30,-.05,.13);m.rotation.x=Math.PI/2;body.add(m);}
 const seam=new T.Mesh(new T.BoxGeometry(.10,.018,.42),red);seam.position.y=.239;body.add(seam);
 return body;
}
function emergency34(){
 const group=new T.Group(), material=marker(0xf1ca7c), dark=marker(0x2e4254), visor=marker(0xb9e7e2);
 const sled=new T.Mesh(new T.BoxGeometry(.43,.19,.54),dark),seat=new T.Mesh(new T.BoxGeometry(.34,.48,.20),material);
 sled.position.y=-.21;seat.position.z=.13;
 const helmet=new T.Mesh(new T.IcosahedronGeometry(.17,0),visor);helmet.position.set(0,.39,.03);
 group.add(sled,seat,helmet);group.visible=false;
 return group;
}
function shield(host){
 const root=new T.Group();host.add(root);
 const aura=new T.Mesh(new T.SphereGeometry(1,10,7),marker(0x7b82fd,.082));aura.scale.set(1.21,1.15,1.53);root.add(aura);
 const rings=batch(root,33,0xa5d8ff,.49),p=V(),q=V();
 for(let a=0;a<11;a++)for(let j=0;j<3;j++){
  const c=a*Math.PI*2/11,d=(a+1)*Math.PI*2/11;
  if(j===0){p.set(Math.cos(c)*1.23,0,Math.sin(c)*1.56);q.set(Math.cos(d)*1.23,0,Math.sin(d)*1.56);}
  if(j===1){p.set(0,Math.cos(c)*1.15,Math.sin(c)*1.56);q.set(0,Math.cos(d)*1.15,Math.sin(d)*1.56);}
  if(j===2){p.set(Math.sin(c)*1.23,Math.cos(c)*1.15,0);q.set(Math.sin(d)*1.23,Math.cos(d)*1.15,0);}
  pair(rings,p,q);
 }
 submit(rings);
 return {root,aura,rails:rings.l};
}
const timer=(pc,key,t)=>finite(pc?.[key])-t>1e-4;
export function combatFrame(r,p){
 const pc=p?.combat,t=finite(r?.elapsed);
 const duration=r?.config?.race34?clamp(finite(pc?.staggerUntil)-finite(pc?.staggerAt),.24,1.0):.7;
 const left=timer(pc,'staggerUntil',t)&&!timer(pc,'ejectUntil',t)?clamp(pc.staggerUntil-t,0,duration):0,age=duration-left;
 const e=pc?.damage, yaw=finite(p?.yaw,finite(p?.flight?.yaw));
 const recoil=r?.config?.race34&&e&&timer(pc,'impactUntil',t)&&!timer(pc,'ejectUntil',t)?
  clamp((pc.impactUntil-t)/.16,0,1)*Math.sign((e.x-p.x)*Math.cos(yaw)+(e.z-p.z)*Math.sin(yaw))*.10:0;
 const side=Math.sign(finite(pc?.staggerTilt))||((Number(p?.id??p?.index??0)%2)?-1:1);
 return {ejected:timer(pc,'ejectUntil',t),shielded:timer(pc,'shieldUntil',t),deflecting:timer(pc,'deflectUntil',t),
 ejectProgress:timer(pc,'ejectUntil',t)?clamp(1-(pc.ejectUntil-t)/3,0,1):0,
 effectHit:clamp(finite(pc?.hitFlash??pc?.hitPulse??p?.flight?.hit),0,1),
 edge:Math.max(0,finite(p?.flight?.edge??pc?.edge)),
 staggerPower:left/duration,staggerShake:left>0?side*(.65*Math.sin(age*17)+.42*Math.sin(Math.min(Math.PI,age/duration*Math.PI)))*(left/duration)**1.2:recoil*(r?.config?.race36?clamp(finite(pc?.impactFeel36,1),.65,1.65):1),
 staggerJetSide:left>.34&&Math.sin(age*32)>.04?side:0};
}
export function makeRaceFx(parent){
 const root=new T.Group();root.name='BAYFRONT / arcade effects';parent.add(root);
 const p=V(),q=V(),a=V(),b=V(),temp=V();
 const pulse=batch(root,74,0xffa249,.88),glow=batch(root,48,0xc6f9ff,.93),ownShots=batch(root,68,0xffe1a6,.92),enemyCore=batch(root,68,0xffd6f8,.98),bypass=batch(root,24,0xf5fdff,.87),hardHit=batch(root,42,0xffab7b,.92),contact=batch(root,32,0xfee1a7,.83),smoke=batch(root,60,0xc9e2e4,.32),spark=batch(root,42,0xffbe68,.82),impact=batch(root,20,0xffffd3,.91),edge=batch(root,24,0xf98175,.65);
 const liveBands={
  trailShade:strips(root,'曳光：海面で消えない暗い縁',108,0x202438,.86),
  foe:strips(root,'敵弾：赤紫の曳光',46,0xe644a5,.96),self:strips(root,'自弾：黄橙の曳光',64,0xf8a337,.98),
  shotTip:strips(root,'自弾：黄白い芯',64,0xfff6cd,.98),foeTip:strips(root,'敵弾：桃白の弾頭',46,0xffd6f8,.99),
  remote:strips(root,'他機同士：薄紫の短い曳光',30,0xaa819e,.67),
  closeImpact:strips(root,'自機被弾：飛来側の星火',16,0xfff0bc,.93),
  thrust:strips(root,'アタックブースト：連続噴射',24,0xe4ac85,.84),
  thrustCore:strips(root,'アタックブースト：白熱芯',24,0xfff0ca,.96),
  pursueOuter:strips(root,'追撃補助：冷青のツイン噴射',16,0x63d5fa,.88),
  pursueCore:strips(root,'追撃補助：白青の噴射芯',16,0xe5faff,.94),
  core:strips(root,'装甲：白熱した着弾芯',25,0xfffcda,.97),hot:strips(root,'装甲：黄白の火花',70,0xffdc86,.93),
  cold:strips(root,'装甲：冷えた橙の火花',70,0xff853f,.79),flare:strips(root,'サブ：短い爆炎',24,0xff8547,.82),
  vapor:strips(root,'サブ：白煙',41,0xe3e9df,.31),debris:strips(root,'装甲片',28,0xffddb1,.76),
  stress:strips(root,'高負荷：断続的な放電',12,0xcdbaff,.89),stressSmoke:strips(root,'高負荷：薄い排煙',12,0x5e6d74,.31),
  jetCut:strips(root,'体勢崩れ：途切れた噴射',18,0xffb46e,.79), gunSteam:strips(root,'過熱：銃身から沿流する冷却蒸気',12,0xe5eefa,.46),
  wake:strips(root,'すれ違い：銀の航跡',12,0xd6f9fc,.54),
  pastTrail:strips(root,'残留気流：船体の外を流れる白い筋',18,0xf6ffff,.61),
  wakeRival:strips(root,'並走：近い機体の噴射',8,0xe3faff,.76)
 };
 const pulseWash=batch(root,144,0x91f5ff,.85), hazard=batch(root,112,0xffa76a,.94), hazardCore=batch(root,72,0xffe5a9,.89);
 const mineOwn36=batch(root,224,0x83eef9,.94),mineRival36=batch(root,224,0xff7965,.94),
  gridOwn36=batch(root,200,0x9deaff,.46),gridRival36=batch(root,200,0xff927e,.46),
  pod36=batch(root,280,0x162b3f,.98),netArc36=batch(root,42,0xccf9ff,.94);
 const spinRing43=batch(root,54,0xffcb74,.91),spinSparks43=batch(root,30,0xffffdb,.96);
 const rollImpacts43=Array.from({length:3},()=>({birth:-1,point:V(),normal:V()}));
 const waves=Array.from({length:5},()=>({birth:-1,where:V(),kind:'pulse',own:false}));
 const itemTint={boost:0xffbd5b,energy:0x7dbeff,repair:0x83eaa3,cool:0xc5faff};
 const batches=[pulse,glow,ownShots,enemyCore,bypass,hardHit,contact,smoke,spark,impact,edge,pulseWash,hazard,hazardCore,mineOwn36,mineRival36,gridOwn36,gridRival36,pod36,netArc36,spinRing43,spinSparks43];
 const pickups=Object.fromEntries(Object.entries(itemTint).map(([kind,col])=>[kind,batch(root,44,col,.84)]));
 const itemCalls=Array.from({length:8},()=>({birth:-1,p:null,kind:'boost'}));
 const rings=Array.from({length:8},()=>shield(root)),fallen=Array.from({length:4},()=>{
  const model=shell(),escape=emergency34();model.visible=false;root.add(model,escape);return {model,escape,time:-1,distance:0,origin:V(),velocity:V(),spin:0,player:false};
 });
 const bursts=Array.from({length:10},()=>({birth:-1,where:V(),size:0,seed:0,cyan:false,who:null,kind:'',normal:V(),forward:V(),actor:null,self:false}));
 const flashes=Array.from({length:12},()=>({birth:-1,where:V(),dir:V(),role:2,source:null}));
 const skims=Array.from({length:8},()=>({birth:-1,where:V(),dir:V()}));
 const lastDamages=new Map();
 const shotRoles=[[],[],[]],byId=new Map(),cards=new Map(),rendered=new Set();let clock=0,lastStateTime=0,tickNum=0,train=0,lastShot=-9;
 function reset(){
  clock=0;tickNum=train=0;lastStateTime=0;lastShot=-9;cards.clear();rendered.clear();lastDamages.clear();
  for(const f of fallen){f.model.visible=f.escape.visible=false;f.time=-1;}
  for(const r of rings)r.root.visible=false;
  for(const e of [...bursts,...itemCalls,...flashes,...skims,...waves,...rollImpacts43])e.birth=-1;
  for(const b of Object.values(pickups)){b.i=0;submit(b);}
  for(const b of batches){b.i=0;submit(b);}
  for(const b of Object.values(liveBands)){b.i=0;seal(b);}
 }
 function beat(pilots,id){return pilots.find(x=>x?.id===id||x?.index===id);}
 function locate(e,pilot,out,raise=0){out.set(finite(e.x,finite(pilot?.x)),finite(e.y,finite(pilot?.y))+raise,finite(e.z,finite(pilot?.z)));return out;}
 function remember(ev,pilots,player,rig,stage35){
  const {type}=ev, id=ev.pilot??ev.target, pl=beat(pilots,id);
  if(type==='item'&&pl&&pickups[ev.itemType]){
   itemCalls[pl.id]&&Object.assign(itemCalls[pl.id],{birth:clock,p:pl,kind:ev.itemType});
  }
  if(type==='sub-fire'&&(ev.kind==='pulse'||ev.kind==='mine'||SUB32[ev.kind]&&['disrupt','ram','smoke','decoy','net','plate'].includes(SUB32[ev.kind].behavior))||type==='sub-zone32'||type==='perfect-line'||type==='heavy-impact'||type==='shield-hit42'||type==='intercept42'){
   const w=waves.find(w=>w.birth<0||clock-w.birth>.55)??waves.reduce((a,b)=>a.birth<b.birth?a:b);
   w.birth=clock;w.own=pl===player;w.kind=type==='sub-fire'||type==='sub-zone32'?ev.kind:type==='shield-hit42'?ev.style==='ram'?'ram-save42':'shield-save42':type;
   locate(ev.point??ev,pl,w.where,type==='sub-fire'&&ev.kind==='mine'?0:.68);
  }
  if((type==='cover-hit'||type==='shield-hit42'||type==='intercept42')&&ev.point){
   const e=bursts.find(b=>b.birth<0||clock-b.birth>.43)??bursts.reduce((a,b)=>a.birth<b.birth?a:b);
   e.birth=clock;e.kind='wall';e.who='wall';e.seed=(tickNum++*2.618)%6.283;e.size=.68;e.cyan=type!=='cover-hit'&&ev.style!=='ram';
   e.where.set(ev.point.x,ev.point.y,ev.point.z);
  }
  if(type==='fire'&&Number.isFinite(ev.x)&&Number.isFinite(ev.y)&&Number.isFinite(ev.z)){
   const role=tracerRole33(ev,player);
   // Own main flash is animated by the detailed rig. A sub outlet is separate.
   if(role!==0||ev.kind==='sub'||!rig.getMuzzle){
    const x=flashes.find(q=>q.birth>=0&&q.source===ev.source&&clock-q.birth<.034)
      ??flashes.find(q=>q.birth<0||clock-q.birth>.078)
      ??flashes.reduce((a,b)=>a.role>b.role||a.role===b.role&&a.birth<b.birth?a:b);
    if(x.role>=role||x.birth<0||clock-x.birth>.078){
     x.birth=clock;x.role=role;x.source=ev.source;
     x.style=stage35?(ev.kind==='sub'?subStyle35(ev.weapon??pl?.combat?.subKind):mainStyle35(ev.weapon??pl?.combat?.mainKind)):null;
     x.where.set(ev.x,ev.y,ev.z);
     if(role===0&&ev.kind==='sub')rig.getPodMuzzle?.(x.where,ev.facing==='rear'?'rear':'front');
     const y=finite(pl?.yaw,finite(pl?.flight?.yaw));
     x.dir.set(valid3(ev.dir)?ev.dir.x:Math.sin(y),valid3(ev.dir)?ev.dir.y:0,valid3(ev.dir)?ev.dir.z:-Math.cos(y));
    }
   }
  }
  if(type==='rolling-attack'&&valid3(ev.point)&&valid3(ev.normal)){
   const bump=rollImpacts43.find(v=>v.birth<0||clock-v.birth>.31)??rollImpacts43.reduce((a,b)=>a.birth<b.birth?a:b);
   bump.birth=clock;bump.point.set(ev.point.x,ev.point.y,ev.point.z);
   bump.normal.set(ev.normal.x,ev.normal.y,ev.normal.z).normalize();
  }
  if(type==='near-pass'&&pl){
   const x=skims.find(q=>q.birth<0||clock-q.birth>.22)??skims[0];
   const source=beat(pilots,ev.source),f=source?.flight??source;
   x.birth=clock;locate(ev.point??ev,pl,x.where,.18);
   const from=f??pl;
   x.dir.set(pl.x-from.x,(pl.y-from.y)*.30,pl.z-from.z).normalize();
   if(!x.dir.lengthSq())x.dir.set(Math.sin(pl.yaw??0),0,-Math.cos(pl.yaw??0));
  }
  if(['hit','contact','obstacle','dodge','eject','respawn'].includes(type)){
   const who=id??'?',kind=type==='hit'?ev.kind??'main':type;
   // The two actors get their own impulse, but the physical point flashes once.
   if(type==='contact'&&ev.grade42&&ev.pilot>ev.source)return;
   if(bursts.some(q=>q.who===who&&q.kind===kind&&q.source===ev.source&&clock-q.birth<(pl===player ? .09 : .12)))return;
   const r=bursts.find(q=>q.birth<0||clock-q.birth>.48)??bursts.reduce((a,b)=>a.birth<b.birth?a:b);
   r.birth=clock;r.seed=(tickNum++*1.618)%6.283;r.size=type==='eject'?2.3:type==='respawn'?1.3:['sub','mine','pulse'].includes(kind)?1.45:type==='dodge'?.48:kind==='main'?.51:.69;
   if(Number.isFinite(ev.strength))r.size*=clamp(.77+ev.strength*.26,.80,1.36);
   if(type==='contact'&&Number.isFinite(ev.severity))r.size*=clamp(.74+ev.severity*.67,.74,1.34);
   const dealer=stage35?beat(pilots,ev.source):null;
   r.profile=dealer?(['sub','mine','pulse'].includes(kind)?subStyle35(dealer.combat?.subKind):mainStyle35(dealer.combat?.mainKind)):null;
   r.who=who;r.grade42=ev.grade42??0;r.kind=kind;r.source=ev.source;r.accent39=kind==='main'?ev.accent:null;r.cyan=type==='respawn'||type==='dodge';
   r.actor=pl;r.self=pl===player;r.normal.set(.28,.12,.4);r.forward.set(0,0,-1);
   if(pl&&metalKinds.has(kind)){
    const source=beat(pilots,ev.source),yaw=finite(pl.yaw,finite(pl.flight?.yaw));
    r.forward.set(Math.sin(yaw),finite(pl.flight?.velocityPitch)*.4,-Math.cos(yaw)).normalize();
    pinImpact(r.where,r.normal,ev.point,ev.fromPosition??pl.combat?.damage??source,pl,rig,r.self,['sub','pulse','mine'].includes(kind));
    if(type==='contact'&&Number.isFinite(ev.severity)&&valid3(ev.point)){
     r.where.set(ev.point.x,ev.point.y,ev.point.z);
     if(valid3(ev.normal))r.normal.set(ev.normal.x,ev.normal.y,ev.normal.z);
    }
   }else locate(ev,pl,r.where,type==='eject'?1.0:.67);
  }
  if(type==='eject'&&pl&&pl!==player){
   const isPlayer=pl===player;
   const f=fallen.find(q=>q.time<0||clock-q.time>3.30)??fallen.filter(q=>!q.player||isPlayer).sort((a,b)=>a.time-b.time)[0];
   if(!f)return;f.time=clock;f.player=isPlayer;
   locate(ev,pl,f.origin,.80);const angle=finite(pl.yaw,finite(pl.flight?.yaw)),speed=finite(pl.kph,finite(pl.flight?.kph,260))/17.55;
   f.velocity.set(Math.sin(angle)*speed*.38,-1.65,-Math.cos(angle)*speed*.38);
   f.spin=(pl.index??0)*.72+1.44;f.model.rotation.set(.05,-angle,.28);
  }
 }
 function tick(dt,state,pilots,camera,rig,events=[],player=pilots[0],quality={}){
  const trailCount=quality.light?2:quality.soft?3:5;
  dt=clamp(dt,0,.06);clock+=dt;
  if(!state?.combat&&!state?.items?.length){root.visible=false;return;}
  root.visible=true;
  const elapsed=finite(state.elapsed),stage35=!!state.config?.combat35;
  if(elapsed<lastStateTime-1){reset();clock+=dt;}lastStateTime=elapsed;
  for(const e of events)remember(e,pilots,player,rig,stage35);
  for(const pl of pilots){
   const d=pl.combat?.damage, key=pl.id??pl.index;
   if(!d||(d.kind!=='contact'&&d.kind!=='obstacle')||d.time===lastDamages.get(key)||d.until<=elapsed)continue;
   lastDamages.set(key,d.time);
   if(state.config?.stage42&&d.kind==='contact')continue;
   remember({type:d.kind,pilot:key,source:d.source},pilots,player,rig,stage35);
  }
  const pool=state.combat?.shots??[],idPlayer=ownID(player),height=quality.height??375;
  byId.clear();
  for(const x of pilots)byId.set(ownID(x),x);
  for(const list of shotRoles)list.length=0;
  for(const s of pool)if(s.launched!==false&&!(s.age<0))shotRoles[tracerRole33(s,player)].push(s);
  function look(shot,own){
   const sub=shot.kind==='sub',shooter=byId.get(shot.source),pod=stage35&&sub?subStyle35(shot.weapon??shooter?.combat?.subKind):null;
   const style=pod??(stage35?mainStyle35(shot.weapon??shooter?.combat?.mainKind):weaponStyle(shooter));
   const max=sub?(pod?.head||8.4):own?style.length:stage35?clamp(style.length,2.4,6.7):style===STREAK.needle?5.7:style===STREAK.gattling?3.0:4.4;
   return {sub,style,max,smoke:pod?.smoke??1};
  }
  function drawShot(role,d2,opt,strong=true){
   // q->p ends at the head. Caps preserve gaps between shots, even on a bad frame.
   temp.copy(p).sub(q);const d=temp.length();
   if(d<.002)return false;
   if(d>opt.max)q.copy(p).addScaledVector(temp,-opt.max/d);
   const sw=tracerWidth31(Math.sqrt(d2),camera,height)*opt.style.width;
   const girth=sw*(role===0?1.22:role===1?1.31:.63)*(opt.sub?1.33:strong?1:.69);
   if(role===2){
    // Quiet context only: one tapered strip, no outline or second core.
    a.copy(q).lerp(p,.36);band(liveBands.remote,p,a,girth,girth*.12,camera);
   }else if(role===0){
    band(liveBands.trailShade,p,q,girth*1.42,girth*.40,camera);
    band(liveBands.self,p,q,girth,girth*.22,camera);
    a.copy(q).lerp(p,strong?.44:.66);band(liveBands.shotTip,p,a,girth*.55,girth*.09,camera);
   }else{
    // Enemy heads are bright and broad; the tail stays more violet and tapered.
    band(liveBands.trailShade,p,q,girth*1.48,girth*.30,camera);
    band(liveBands.foe,p,q,girth*1.04,girth*.07,camera);
    a.copy(q).lerp(p,opt.sub?.61:.73);band(liveBands.foeTip,p,a,girth*.71,girth*.17,camera);
   }
   return true;
  }
  rendered.clear();
  function trail(shot,role){
   const own=role===0,threat=role===1;
   const id=shot.id,d2=camera.position.distanceToSquared(p.set(shot.x,shot.y,shot.z));
   const limit=own?165:threat?152:quality.light?36:quality.soft?45:75;
   if(d2>limit*limit)return;
   let rec=cards.get(id),fresh=!rec;
   if(!rec){
    if(own&&shot.kind==='main'){if(clock-lastShot>.23)train=0;train++;lastShot=clock;}
    rec={last:V(),trail:[],stamp:clock,smokeAt:-999,train:own?train:0};cards.set(id,rec);
   }
   q.set(finite(shot.previous?.x,shot.x),finite(shot.previous?.y,shot.y),finite(shot.previous?.z,shot.z));
   if(!fresh&&q.distanceToSquared(p)<.0001)q.copy(rec.last);
   const opt=look(shot,own);
   // A 25 ms simulation step only travels 1.9 game units. Draw the
   // traveled portion of the same main trajectory back to the stylistic cap,
   // otherwise all guns become the same 1.9-unit dash at steady refresh.
   const d=shot.dir;
   if(!opt.sub&&Number.isFinite(d?.x+d?.y+d?.z)){
    const runway=Math.min(opt.max,Math.max(0,finite(shot.age)*(shot.bulletSpeed??76)));
    q.copy(p).addScaledVector(a.set(d.x,d.y,d.z).normalize(),-runway);
   }
   if(fresh&&own&&finite(shot.age)<.12){
    const signed=rig.root?.userData?.side==='left'?-1:1;
    const port=shot.converge?+(shot.side32*signed>0):undefined;
    const mouth=opt.sub?rig.getPodMuzzle?.(a,shot.rear35?'rear':'front'):rig.getMuzzle?.(a,port);
    // Anchor only the first segment. Subsequent sections follow the actual recorded path.
    if(mouth&&mouth.distanceToSquared(p)<17*17)q.copy(mouth);
   }
   const strong=opt.sub||rec.train<=3||rec.train%opt.style.beat===0;
   if(drawShot(role,d2,opt,strong))rendered.add(id);
   rec.last.copy(p);rec.stamp=clock;
   // Keep smoke away from the near camera, and give distant rival-vs-rival fire no smoke on low.
   if(opt.sub&&d2>10.5*10.5&&(role<2||(!quality.light&&!quality.soft&&d2<48*48))){
    if(clock-rec.smokeAt>.041){rec.smokeAt=clock;rec.trail.push(p.clone());if(rec.trail.length>trailCount)rec.trail.splice(0,rec.trail.length-trailCount);}
    for(let j=1;j<rec.trail.length;j++){
     const left=rec.trail[j-1],right=rec.trail[j];
     if(left.distanceToSquared(right)<14*14){
      pair(smoke,left,right);
      if(!quality.light&&d2<(quality.soft?51*51:72*72))band(liveBands.vapor,left,right,(.065+.028*(5-j))*opt.smoke,(.02+.018*(5-j))*opt.smoke,camera);
     }
    }
   }
  }
  // The queue could contain many CPU rounds on the same render frame. Draw player
  // rounds then shots targeting the player before allocating any scraps to CPU duels.
  for(const shot of shotRoles[0])trail(shot,0);
  // Draw a terminal trace on the same frame as its hit, even if simulation
  // removed the bullet before render. Connect the previous segment to the
  // animated armor point. CPU pairs get one dim context strip only.
  function terminalTrace(e,src){
   if(e.id==null||rendered.has(e.id)||!valid3(e.fromPosition))return;
   const role=tracerRole33({source:e.source,target:e.target},player);
   const victim=byId.get(e.target??e.pilot);
   if(!victim||!valid3(victim))return;
   contactAt.set(.28,.12,.4);
   pinImpact(p,contactAt,e.point,e.fromPosition,victim,rig,victim===player,e.kind==='sub');
   const gap=camera.position.distanceToSquared(p);
   if(gap>(role<2?115:quality.light?29:42)**2)return;
   q.set(e.fromPosition.x,e.fromPosition.y,e.fromPosition.z);
   const old=cards.get(e.id);
   if(old&&old.last.distanceToSquared(p)<42&&old.last.distanceToSquared(p)>.04)q.copy(old.last);
   const sourceEvent=src.find(h=>h.type==='fire'&&h.id===e.id);
   if(role===0&&sourceEvent&&sourceEvent.weapon!=='scissor'){if(e.kind==='sub')rig.getPodMuzzle?.(q,sourceEvent.facing==='rear'?'rear':'front');else rig.getMuzzle?.(q);}
   if(drawShot(role,gap,look(e,role===0),true))rendered.add(e.id);
  }
  const hits=events.filter(e=>e.type==='hit'&&valid3(e.point));
  for(const e of hits)if(e.source===idPlayer)terminalTrace(e,events);
  // Fallback for point-blank launches with no usable trajectory in legacy
  // replays and for first-frame short taps.
  for(const e of events){
   if(e.type!=='fire'||e.kind!=='main'||e.source!==idPlayer||rendered.has(e.id))continue;
   const impactEv=hits.find(h=>h.id===e.id);
   const yaw=finite(player?.yaw,finite(player?.flight?.yaw)),pitch=finite(player?.pitch);
   if(!rig.getMuzzle?.(q))q.set(finite(e.x),finite(e.y),finite(e.z));
   if(impactEv)p.set(impactEv.point.x,impactEv.point.y,impactEv.point.z);
   else p.copy(q).addScaledVector(a.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)),1.48);
   const gap=camera.position.distanceToSquared(p);
   if(drawShot(0,gap,look(e,true),true))rendered.add(e.id);
  }
  for(const shot of shotRoles[1])trail(shot,1);
  for(const e of hits)if(e.target===idPlayer&&e.source!==idPlayer)terminalTrace(e,events);
  for(const shot of shotRoles[2])trail(shot,2);
  if(!quality.light)for(const e of hits)if(e.target!==idPlayer&&e.source!==idPlayer)terminalTrace(e,events);
  for(const [key,val] of cards)if(clock-val.stamp>.11)cards.delete(key);
  if(state.config?.race34&&state.phase==='race'&&player&&!player.combat?.ejectUntil){
   // Actual simulated wake point, already screened for different routes and
   // obstacles by the race state. No broad full-screen speed lines.
   const trace=player.slipstream?.trail34;
   if(valid3(trace)&&(trace.near||finite(trace.strength)>.04)){
    const forward=temp.set(finite(trace.dx),finite(trace.dy),finite(trace.dz));
    const across=b.set(-forward.z,0,forward.x).normalize(),strength=clamp(finite(trace.strength),.08,1);
    const point=a.set(trace.x,trace.y+.65,trace.z),count=trace.near?1:quality.light?3:5;
    for(let i=0;i<count;i++)for(const hand of [-1,1]){
     const travel=(clock*7+i*2.35)%11.7;
     p.copy(point).addScaledVector(forward,(trace.near?4:-4)+travel).addScaledVector(across,hand*(.94+i*.12+.14*travel));
     p.y-=.18+i*.05;
     q.copy(p).addScaledVector(forward,-(1.0+strength*1.25)).addScaledVector(across,hand*.16);
     band(liveBands.pastTrail,p,q,(.026+.047*strength)*(1-travel/14)*(trace.near?.61:1),.002,camera);
    }
   }
  }
  for(const p0 of pilots){
   const sig=combatFrame(state,p0),index=clamp(p0.index??p0.id??0,0,7),rr=rings[index],self=p0===player;
   const d2=camera.position.distanceToSquared(p.set(p0.x,p0.y+.78,p0.z));
   rr.root.visible=(sig.ejected||sig.shielded||sig.deflecting)&&d2<125*125;
   if(rr.root.visible){
    rr.root.position.copy(p);
    if(sig.ejected)rr.root.position.y+=.25+Math.sin(sig.ejectProgress*Math.PI)*1.16;
    rr.root.rotation.y=clock*.63+index;
    const scale=sig.ejected?.83:1;
    rr.root.scale.setScalar(scale+.045*Math.sin(clock*21+index));
    rr.aura.material.color.setHex(sig.deflecting?0x79e6f4:0x7b82fd);
    rr.rails.material.color.setHex(sig.deflecting?0xa0ffe8:0xa5d8ff);
    rr.aura.material.opacity=d2<4?.025:sig.ejected?.15:sig.deflecting?.061:.085;
    rr.rails.material.opacity=sig.ejected?.84:.53;
   }
   if(state.config?.stage42&&p0.combat?.ramUntil32>elapsed&&d2<65*65){
    const th=finite(p0.yaw),fwd0=Math.sin(th),fwd1=-Math.cos(th),side0=Math.cos(th),side1=Math.sin(th);
    const seg=(x,y,z,out)=>out.set(p0.x+x*side0+z*fwd0,p0.y+y,p0.z+x*side1+z*fwd1);
    for(const side of [-1,1]){
     band(liveBands.thrust,seg(side*.43,.85,1.86,p),seg(side*1.23,.72,1.43,q),.115,.025,camera);
     band(liveBands.thrust,seg(side*1.23,.72,1.43,p),seg(side*1.54,.30,.52,q),.083,.022,camera);
     band(liveBands.flare,seg(side*.80,1.01,1.74,p),seg(side*1.34,.88,1.22,q),.028,.012,camera);
    }
   }
   if(p0.combat?.plateUntil40>elapsed&&d2<64*64){
    const th=finite(p0.yaw),fx=Math.sin(th),fz=-Math.cos(th),rx=Math.cos(th),rz=Math.sin(th);
    const face=(out,side,lift)=>out.set(p0.x+fx*1.38+rx*side,p0.y+.69+lift,p0.z+fz*1.38+rz*side);
    const edge=state.config?.stage42?[[-1.38,.22],[-.73,1.05],[.73,1.05],[1.38,.22],[.79,-.61],[-.79,-.61]]:[[-.94,-.22],[-.69,.52],[.69,.52],[.94,-.22],[.58,-.51],[-.58,-.51]];
    if(state.config?.stage42)for(let k=0;k<6;k++){
     const [u0,v0]=edge[k], [u1,v1]=edge[(k+1)%6];
     // Wide low-opacity bands suggest material without a screen-size overlay.
     band(liveBands.cold,face(p,u0*.66,v0*.66),face(q,u1*.66,v1*.66),.29,.018,camera);
    }
    for(let j=0;j<edge.length;j++){const end=edge[(j+1)%edge.length];band(liveBands.cold,face(p,...edge[j]),face(q,...end),.067,.015,camera);}
    for(let j=-1;j<=1;j++)band(liveBands.cold,face(p,j*.42,-.40),face(q,j*.42,.42),.029,.010,camera);
   }
   if(state.config?.race34&&player&&!self&&!sig.ejected&&Math.hypot(player.x-p0.x,player.y-p0.y,player.z-p0.z)<9&&d2<24*24&&
      (!player.routeLock||!p0.routeLock||player.routeLock===p0.routeLock)&&!(player.combat?.ejectUntil)){
    const yaw=finite(p0.yaw,finite(p0.flight?.yaw)),f=temp.set(Math.sin(yaw),0,-Math.cos(yaw)),side=b.set(Math.cos(yaw),0,Math.sin(yaw));
    for(const hand of [-1,1]){
     if(sig.staggerJetSide===hand&&sig.staggerPower>.4)continue;
     p.set(p0.x,p0.y+.70,p0.z).addScaledVector(side,hand*.39).addScaledVector(f,-.48);
     q.copy(p).addScaledVector(f,-(p0.flight?.boosting?1.6:.66));q.y-=.12;
     band(liveBands.wakeRival,p,q,p0.flight?.boosting?.079:.042,.005,camera);
    }
   }
   const chasing=p0.abilities32?.pursuitActive33===true&&!(p0.flight?.brakeAmount>.12);
   const attackBurn=p0.attackBoost31?.until>elapsed;
   if(!sig.ejected&&(chasing||attackBurn)&&(self||d2<(chasing?37:48)**2)){
    const angle=finite(p0.yaw,finite(p0.flight?.yaw));
    const pitch=finite(p0.pitch,finite(p0.flight?.velocityPitch));
    const face=temp.set(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),-Math.cos(angle)*Math.cos(pitch));
    const spread=b.set(Math.cos(angle),0,Math.sin(angle));
    const age=attackBurn?p0.attackBoost31.until-elapsed:0, burn=attackBurn?clamp(age*4,0,1):.66;
    const exhaust=(p0.loadout?.craftId==='ostrich'? .37 : .23);
    for(const s of [-1,1]){
     q.set(p0.x,p0.y+.72,p0.z).addScaledVector(spread,s*exhaust).addScaledVector(face,-.53);
     if(self&&rig.getExhaustAnchor)rig.getExhaustAnchor(s,q);
     a.copy(q).addScaledVector(face,-(1.0+2.25*burn+.30*Math.sin(clock*43+s)));a.y-=.10;
     if(chasing&&!attackBurn){
      a.addScaledVector(spread,s*.19);
      band(liveBands.pursueOuter,q,a,.16,.012,camera);
      a.lerp(q,.48);band(liveBands.pursueCore,q,a,.095,.004,camera);
     }else{
      band(liveBands.thrust,q,a,.083+.10*burn,.009,camera);
      a.lerp(q,.39);band(liveBands.thrustCore,q,a,.068+.035*burn,.004,camera);
     }
    }
   }
   if(sig.edge>0&&d2<65*65&&!sig.ejected&&!self){
    const angle=finite(p0.yaw,finite(p0.flight?.yaw));a.set(Math.sin(angle),0,-Math.cos(angle));b.set(Math.cos(angle),0,Math.sin(angle));
    for(let j=0;j<(self?2:1);j++)for(const s of [-1,1]){
     q.copy(p).addScaledVector(b,s*(.77+j*.18)).addScaledVector(a,-(.18+j*.8));
     temp.copy(q).addScaledVector(a,-(2.3+j*.5+.48*Math.sin(clock*23+j)));temp.y+=.10;pair(edge,q,temp);
    }
   }
   const load=finite(p0.combat?.load),capacity=Math.max(1,finite(p0.combat?.maxLoad,800)),strain=load/capacity;
   const strainMode=stage35?armorStrain35(load,capacity):strain>.8?'high':'normal';
   if(strainMode!=='normal'&&(self||!quality.light||d2<22*22)&&d2<42*42&&!sig.ejected){
    const yaw=finite(p0.yaw,finite(p0.flight?.yaw)),f=temp.set(Math.sin(yaw),0,-Math.cos(yaw)),s0=b.set(Math.cos(yaw),0,Math.sin(yaw));
    const k=clock*(strainMode==='critical'?6.8:strainMode==='mid'?1.18:3.4)+index*.29,w=clamp((strain-(stage35?.66:.8))/(stage35?.34:.2),0,1);
    if(self&&rig.getArmorPoint)rig.getArmorPoint(Math.floor(k)%2?1:-1,p);else p.addScaledVector(s0,.53);
    q.copy(p).addScaledVector(f,-(.68+Math.sin(k)*.25)).addScaledVector(s0,Math.sin(k)*.19);q.y+=.28;
    if(strainMode!=='mid')band(liveBands.stressSmoke,p,q,.028+w*.048,.10+w*.07,camera);
    if(k%1<(strainMode==='critical'?.43:strainMode==='mid'?.085:.22)){
     a.copy(p).lerp(q,.41).addScaledVector(s0,-.14);
     const ink=strainMode==='critical'?liveBands.stress:liveBands.hot;
     band(ink,p,a,.032,.019,camera);band(ink,a,q,.026,0,camera);
    }
   }
   const zap=p0.combat?.netFlash36;
   if(zap?.until>elapsed&&!sig.ejected&&(self||d2<38*38)){
    const side=zap.side||1,yaw=finite(p0.yaw,finite(p0.flight?.yaw)),age=(zap.until-elapsed)*4;
    const axis=b.set(Math.cos(yaw),0,Math.sin(yaw));
    const tail=temp.set(-Math.sin(yaw),0,Math.cos(yaw));
    q.set(p0.x,p0.y+.58,p0.z).addScaledVector(tail,.11);
    for(let j=0;j<4;j++){
     a.copy(q).addScaledVector(axis,side*(.42+j*.05)).addScaledVector(tail,.17+j*.08);
     a.y+=((j%2)?-.16:.19)*age+Math.sin(clock*71+j*2)*.05;
     pair(netArc36,q,a);q.copy(a);
    }
   }
   if(sig.staggerPower>.06&&d2<54*54){
    const yaw=finite(p0.yaw,finite(p0.flight?.yaw)),f=temp.set(Math.sin(yaw),0,-Math.cos(yaw)),s0=b.set(Math.cos(yaw),0,Math.sin(yaw));
    p.set(p0.x,p0.y+.67,p0.z).addScaledVector(s0,.61*(sig.staggerJetSide||Math.sign(sig.staggerShake)||1)).addScaledVector(f,-.38);
    for(let j=0;j<3;j++){
     const pulse=.5+.5*Math.sin(clock*27+j*1.92);
     a.copy(p).addScaledVector(f,-.27-j*.35-.17*pulse);
     q.copy(a).addScaledVector(f,-.20-.13*pulse).addScaledVector(s0,.11*sig.staggerJetSide*j);q.y+=.07+j*.044;
     if(j>0||sig.staggerJetSide)band(j===0?liveBands.jetCut:liveBands.stressSmoke,a,q,(j===0?.054:.095+j*.047)*sig.staggerPower,j===0?.01:.17*sig.staggerPower,camera);
    }
   }
   if(self&&!sig.ejected&&p0.flight?.overheat>0&&rig.getMuzzle){
    rig.getMuzzle(p);const yaw=finite(p0.yaw,finite(p0.flight?.yaw)),f=temp.set(Math.sin(yaw),0,-Math.cos(yaw));
    for(let j=0;j<3;j++){
     const wave=(clock*2.1+j/3)%1;
     a.copy(p).addScaledVector(f,-.25-wave*1.15);a.y+=wave*.34;
     q.copy(a).addScaledVector(f,-.25-wave*.38);q.y+=.12;
     band(liveBands.gunSteam,a,q,.04+wave*.01,.07+wave*.06,camera);
    }
   }
  }
  // Same world axes and extents as the actual gameplay volumes. No
  // camera-dependent model transforms; light mode keeps outline and markers.
  for(const h of state.combat?.hazards36?.values()??[]){
   const d2=camera.position.distanceToSquared(temp.set(h.x,h.y,h.z));
   if(d2>132*132)continue;
   const own=h.owner===ownID(player),ink=own?mineOwn36:mineRival36,mesh=own?gridOwn36:gridRival36;
   const armed=elapsed>=h.arm,amount=armed?1:Math.max(.14,1-(h.arm-elapsed)/Math.max(.01,h.arm-h.born));
   const point=(out,x,y,z=0)=>out.set(h.x+h.right.x*x+h.up.x*y+h.front.x*z,h.y+h.right.y*x+h.up.y*y+h.front.y*z,h.z+h.right.z*x+h.up.z*y+h.front.z*z);
   const line=(batch,x,y,z,x1,y1,z1)=>pair(batch,point(p,x,y,z),point(q,x1,y1,z1));
   if(h.kind==='mine'){
    for(let j=0;j<8;j++){
     const ang=j*Math.PI/4,en=ang+.43,rad=h.width;
     for(let axis=0;axis<2;axis++){
      const k=Math.cos(ang)*rad,l=Math.sin(ang)*rad,m=Math.cos(en)*rad,n=Math.sin(en)*rad;
      if(axis)line(mesh,k,0,l,m,0,n);else line(mesh,k,l,0,m,n,0);
     }
    }
    const flare=armed&&Math.sin(clock*16+h.id)>.14;
    for(let j=0;j<6;j++){
     const u=j*Math.PI/3,k=u+Math.PI/3,c=.66*amount;
     for(const y of [-.28,.28])line(pod36,Math.cos(u)*c,y,Math.sin(u)*c,Math.cos(k)*c,y,Math.sin(k)*c);
     line(ink,Math.cos(u)*c,-.28,Math.sin(u)*c,Math.cos(u)*c,.28,Math.sin(u)*c);
    }
    line(flare?glow:ink,-.45,0,0,.45,0,0);
    line(flare?glow:ink,0,-.37,0,0,.37,0);
    if(!own)line(ink,-.34,-.36,0,.34,.36,0);
   }else {
    const x=h.width*amount,y=h.height*amount,d=h.depth,active=armed?ink:mesh;
    for(const side of [-1,1]){
     line(active,-x,side*y,0,x,side*y,0);line(active,side*x,-y,0,side*x,y,0);
     for(const v of [-1,1]){
      const a=side*x,b=v*y;
      line(pod36,a-.31,b-.25,0,a+.31,b-.25,0);
      line(pod36,a-.31,b+.25,0,a+.31,b+.25,0);
      line(pod36,a-.31,b-.25,0,a-.31,b+.25,0);
      line(pod36,a+.31,b-.25,0,a+.31,b+.25,0);
      line(active,a,b,-d,a,b,d);
      if(own){line(ink,a-.15,b,0,a,b+.17,0);line(ink,a,b+.17,0,a+.15,b,0);line(ink,a+.15,b,0,a,b-.17,0);line(ink,a,b-.17,0,a-.15,b,0);}
      else{line(ink,a-.15,b-.15,0,a+.15,b+.15,0);line(ink,a+.15,b-.15,0,a-.15,b+.15,0);}
     }
    }
    const cols=quality.light||d2>64**2?2:3, rows=quality.light||d2>64**2?2:3;
    // Honeycomb lines use matching staggered horizontal links.
    for(let j=0;j<rows;j++){
     const y0=-y+2*y*j/rows,y1=-y+2*y*(j+1)/rows,ym=(y0+y1)*.5;
     for(let i=0;i<cols;i++){
      const step=2*x/cols,a=-x+step*i,b=a+step;
      const L=a+step*(j%2?.22:.31),R=b-step*(j%2?.22:.31);
      line(mesh,L,y0,0,R,y0,0);line(mesh,L,y0,0,a,ym,0);
      line(mesh,R,y0,0,b,ym,0);line(mesh,a,ym,0,L,y1,0);
      line(mesh,b,ym,0,R,y1,0);if(j===rows-1)line(mesh,L,y1,0,R,y1,0);
     }
    }
   }
  }
  for(const m of state.combat?.traps??[]){
   const center=temp.set(m.x,m.y,m.z),d2=camera.position.distanceToSquared(center);
   if(d2>125*125||d2<1.1||elapsed>=m.expires)continue;
   const armed=elapsed>=m.arm,blink=armed&&Math.sin(clock*18+m.id)>.5;
   const mineRadius=2.35,core=.62,ink=blink?hazardCore:hazard;
   for(let n=0;n<8;n++){
    const q0=n*Math.PI/4,q1=q0+Math.PI/4;
    p.set(Math.cos(q0)*core,.17,Math.sin(q0)*core).add(center);
    q.set(Math.cos(q1)*core,.17,Math.sin(q1)*core).add(center);pair(ink,p,q);
    if(n%2===0){
     a.copy(p);a.y-=.43;pair(ink,p,a);
     p.set(Math.cos(q0)*mineRadius,.04,Math.sin(q0)*mineRadius).add(center);
     q.set(Math.cos(q0+.32)*mineRadius,.04,Math.sin(q0+.32)*mineRadius).add(center);pair(hazard,p,q);
    }
   }
   for(const sign of [-1,1]){
    p.copy(center).addScaledVector(a.set(1,0,0),sign*.38);q.copy(center).addScaledVector(a.set(0,0,1),-sign*.38);
    pair(ink,p,q);p.y+=.46;q.y+=.46;pair(ink,p,q);
   }
  }
  // Persistent small, depth-tested geometry for the four signature effects.
  for(const z of state.combat?.zones32??[]){
   const mover=z.kind==='attach'?pilots.find(o=>ownID(o)===z.who):null;
   if(z.kind==='attach'&&!mover)continue;
   const center=temp.set(mover?.x??z.x,(mover?.y??z.y)+(mover?.combat?.ejectUntil?9:0),mover?.z??z.z);
   if(camera.position.distanceToSquared(center)>92*92)continue;
   if(z.kind==='wake40'||z.kind==='keel441'){
    const f=z.dir;if(!f)continue;
    const dim=Math.max(.22,Math.min(1,(z.until-elapsed)*2));
    const at=(out,u,l,w)=>out.set(z.x+f.x*u-f.z*l,z.y+f.y*u+w,z.z+f.z*u+f.x*l);
    for(let j=0;j<(quality.light?6:9);j++){
     const u=-5.5+j*(quality.light?1.43:.91),r=z.kind==='keel441'?1.9:2.52,wobble=.22*Math.sin(j+clock*4.2);
     band(liveBands.cold,at(p,u-.36,-r,wobble),at(q,u+.46,0,wobble),.045*dim,.008,camera);
     band(liveBands.cold,at(p,u+.46,0,wobble),at(q,u-.36,r,wobble),.045*dim,.008,camera);
    }
   }else if(z.kind==='smoke'){
    for(let j=0;j<(quality.light?3:6);j++){
     const drift=(clock*.8+j*.23)%1,a0=j*2.4;
     p.set(Math.cos(a0)*drift*3,.1+drift*.68,Math.sin(a0)*drift*3).add(center);q.copy(p).add(a.set(-.4,.18,1.05));
     band(liveBands.vapor,p,q,.14+drift*.50,.32+drift*.30,camera);
    }
   }else if(z.kind==='net'){
    const half=z.extent??4.4,ink=elapsed>=z.starts?pulseWash:hazard;
    for(let j=-2;j<=2;j++){
     p.set(j*half/2,-half*.52,0).add(center);q.set(j*half/2,half*.52,0).add(center);pair(ink,p,q);
     p.set(-half,j*half*.26,0).add(center);q.set(half,j*half*.26,0).add(center);pair(ink,p,q);
    }
   }else{
    const radius=z.kind==='splash'?z.extent:.53,ink=Math.sin(clock*20)>.15?hazardCore:hazard;
    for(let j=0;j<8;j++){
     const ang=j*Math.PI/4, end=ang+.39;
     p.set(Math.cos(ang)*radius,0,Math.sin(ang)*radius).add(center);q.set(Math.cos(end)*radius,0,Math.sin(end)*radius).add(center);pair(ink,p,q);
    }
   }
  }
  for(const d of state.combat?.decoys32??[]){
   const center=temp.set(d.x,d.y,d.z);if(camera.position.distanceToSquared(center)>105*105)continue;
   p.set(-.92,0,.34).add(center);q.set(-.12,.18,-.48).add(center);pair(pulseWash,p,q);
   p.set(.92,0,.34).add(center);q.set(.12,.18,-.48).add(center);pair(pulseWash,p,q);
   p.set(-.72,.018,.30).add(center);q.set(.72,.018,.30).add(center);pair(pulseWash,p,q);
  }
  for(const w of waves){
   const age=clock-w.birth;
   if(w.birth<0||age>.49||camera.position.distanceToSquared(w.where)>76*76)continue;
   const kind=w.kind,r=(kind==='pulse'||kind==='flashpulse'?1.1+age*26:kind==='heavy-impact'?1.2+age*8:kind==='perfect-line'?1.05+age*5:1+age*5);
   const ink=['shield-save42','intercept42'].includes(kind)?glow:['pulse','perfect-line','flashpulse','ghost','skynet'].includes(kind)?pulseWash:hazardCore;
   const n=kind==='pulse'?16:stage35&&kind==='thunderfall'?12:8;
   if(stage35&&kind==='thunderfall'&&age<.15){
    for(let j=0;j<4;j++){const angle=j*Math.PI*.5,rx=Math.cos(angle),rz=Math.sin(angle);
     p.set(rx*.65,3.2-age*10,rz*.65).add(w.where);q.set(rx*1.08,.12,rz*1.08).add(w.where);
     band(liveBands.flare,p,q,.09,.014,camera);
    }
   }
   for(let i=0;i<n;i++){
    const u=i*Math.PI*2/n+age*.4,v=u+((age>.32?.42:.74)*Math.PI*2/n);
    if(kind==='perfect-line'){
     p.set(Math.cos(u)*r,Math.sin(u)*r,age*.30).add(w.where);q.set(Math.cos(v)*r,Math.sin(v)*r,age*.30).add(w.where);
    }else{
     const lift=kind==='pulse'?Math.sin(u*2)*r*.13:age*.3;
     p.set(Math.cos(u)*r,lift,Math.sin(u)*r).add(w.where);q.set(Math.cos(v)*r,lift,Math.sin(v)*r).add(w.where);
    }
    pair(ink,p,q);
   }
  }
  for(const e of flashes){
   const t=clock-e.birth;
   if(e.birth<0||t>.078||camera.position.distanceToSquared(e.where)>90*90)continue;
      if(e.role===2&&camera.position.distanceToSquared(e.where)>(quality.light?29:44)**2)continue;
   const profile=e.style,scale=profile?.flash??profile?.width??1;
   const width=(.105+t*.52)*(e.role===2?.58:1)*scale,length=(.43+t*.8)*(e.role===2?.65:1)*scale;
   p.copy(e.where);q.copy(p).addScaledVector(e.dir,length);
   band(e.role===0?liveBands.shotTip:e.role===1?liveBands.foeTip:liveBands.remote,p,q,width,.006,camera);
   if(e.role<2){p.copy(e.where);q.copy(e.where);p.y+=width;q.y-=width;pair(e.role===0?ownShots:enemyCore,p,q);}
  }
  for(const e of skims){
   const t=clock-e.birth;if(e.birth<0||t>.24||camera.position.distanceToSquared(e.where)>90*90)continue;
   p.copy(e.where).addScaledVector(e.dir,t*8);q.copy(p).addScaledVector(e.dir,2.2+t*1.4);pair(bypass,p,q);
   band(liveBands.wake,p,q,.056*(1-t/.24),.003,camera);
   p.y+=.18;q.y+=.21;p.x+=.14;q.x+=.07;pair(bypass,p,q);
  }
  for(const f of fallen){
   const t=clock-f.time;
   f.escape.visible=!!state.config?.race34&&f.time>=0&&t>.15&&t<1.65&&camera.position.distanceToSquared(f.origin)<58*58;
   if(f.escape.visible){
    f.escape.position.copy(f.origin).addScaledVector(f.velocity,t*.66);
    f.escape.position.y+=.35+3.4*t-1.02*t*t;
    f.escape.rotation.set(-.25*t,f.model.rotation.y,.32*t);
   }
   f.model.visible=f.time>=0&&t<=3.3;
   if(!f.model.visible)continue;
   f.model.position.copy(f.origin).addScaledVector(f.velocity,t);f.model.position.y-=t*t*6.7;
   f.model.rotation.x=t*2.25;f.model.rotation.z=t*f.spin;
   if(f.model.position.y<-3)f.model.visible=false;
   if(stage35&&f.model.visible&&typeof state.combat?.obstacles==='function'){
    const age=Math.max(0,t-.09);q.copy(f.origin).addScaledVector(f.velocity,age);q.y-=age*age*6.7;
    const obstruction=state.combat.obstacles(q,f.model.position);
    if(obstruction===true||(Number.isFinite(obstruction)&&obstruction>=0&&obstruction<=1)){f.model.visible=false;f.time=-10;}
   }
   if(stage35&&f.model.visible&&t<1.55&&camera.position.distanceToSquared(f.model.position)<54*54){
    p.copy(f.model.position);const count=quality.light?2:4;
    for(let j=1;j<=count;j++){
     const age=Math.max(0,t-j*.08);q.copy(f.origin).addScaledVector(f.velocity,age);q.y-=age*age*6.7;
     band(liveBands.stressSmoke,p,q,(.06+j*.025)*(1-t/1.6),.09+j*.04,camera);p.copy(q);
    }
   }
  }
  for(const r of rollImpacts43){
   const t=clock-r.birth;
   if(r.birth<0||t>.28||camera.position.distanceToSquared(r.point)>62*62)continue;
   const size=.22+t*3.55,count=quality.light?8:14;
   a.set(-r.normal.z,0,r.normal.x);if(a.lengthSq()<.001)a.set(1,0,0);else a.normalize();
   b.copy(r.normal).cross(a).normalize();
   for(let i=0;i<count;i++){
    const angle=i/count*Math.PI*2,end=angle+Math.PI*1.42/count;
    p.copy(r.point).addScaledVector(a,Math.cos(angle)*size).addScaledVector(b,Math.sin(angle)*size);
    q.copy(r.point).addScaledVector(a,Math.cos(end)*size).addScaledVector(b,Math.sin(end)*size);
    pair(spinRing43,p,q);
    if(i%2===0&&t<.145){
     p.addScaledVector(r.normal,.08+t*3.22);
     q.copy(p).addScaledVector(r.normal,.23+t*2.6).addScaledVector(b,Math.sin(angle)*.05);
     pair(spinSparks43,p,q);
    }
   }
  }
  for(const e of bursts){
   const t=clock-e.birth;if(e.birth<0||t>.43||camera.position.distanceToSquared(e.where)>140*140)continue;
   const metal=metalKinds.has(e.kind);
   if(metal){
    const bump=e.grade42??0, heavy=e.kind==='sub'||e.kind==='mine'||bump===3, scrape=e.kind==='contact'||e.kind==='obstacle';
    const impact39=e.accent39==='heavy-tap',precision39=e.accent39==='needle-hit'||e.accent39==='pierce-hit', scatter39=e.accent39==='scatter-hit';
    const life=bump===1?.18:bump===2?.26:heavy?.32:scrape?.32:impact39?.34:.29;
    if(t>life)continue;
    const lod=camera.position.distanceToSquared(e.where)>(e.self?45*45:quality.light?22*22:45*45), wind=scrape?4.1:3.35;
    const energy=bump?bump===1?.53:bump===2?1:1.28:(e.profile?.impact??1)*(impact39?1.12:1);
    const heat=1-t/life, spread=(scrape?.33:heavy?.78:scatter39?.92:precision39?.51:.70)*energy;
    if((impact39||precision39)&&t<.14&&!lod){
     // Distinct armor-pinned wake; never a full-screen flash. Pools are reused.
     const fall=1-t/.14;
     p.copy(e.where).addScaledVector(e.normal,.10+1.5*t);
     q.copy(p).addScaledVector(e.forward,-(precision39?.55:.39)*fall);
     band(precision39?liveBands.cold:liveBands.flare,p,q,(precision39?.045:.085)*fall,.01,camera);
    }
    if(t<(heavy?.09:.055)){
     // Narrow burst pinned to the side of the actual illuminated armor.
     for(let n=0;n<3;n++){
      p.copy(e.where);q.copy(e.where);
      if(n===0){p.x-=.19;q.x+=.19;}else if(n===1){p.y-=.13;q.y+=.13;}else{p.z-=.18;q.z+=.18;}
      band(liveBands.core,p,q,(heavy?.16:.095)*heat*energy,.009,camera);
     }
     if(heavy){
      for(let n=0;n<4;n++){
       const a0=n*Math.PI*.5+e.seed;
       p.copy(e.where).addScaledVector(e.normal,.09);
       q.copy(p).add(a.set(Math.cos(a0)*.53,Math.sin(a0)*.45,-.29));
       band(liveBands.flare,p,q,.235*heat,.035,camera);
      }
     }
    }
    if(e.self&&!scrape&&t<.125){
     // Fleeting directional rake on the actual hit side, not a screen-space
     // flash or a large opaque object over the runway.
     const flash=1-t/.125;
     for(let j=0;j<3;j++){
      p.copy(e.where).addScaledVector(e.normal,t*(1+j*.72));p.y+=(j-1)*.084;
      q.copy(p).addScaledVector(e.forward,-(.35+.22*j)*flash).addScaledVector(e.normal,(.15+.18*j)*flash);
      band(liveBands.closeImpact,p,q,(.039+.009*j)*flash,.005,camera);
     }
    }
    const count=lod?3:bump===1?4:bump===2?7:heavy?Math.min(12,Math.round(11*energy)):scrape?9:Math.max(4,Math.round(8*energy));
    for(let j=0;j<count;j++){
     const phase=j*2.399963+e.seed, speed=2.1+(Math.sin(phase*1.78)*.5+.5)*(heavy?5.9:4.6);
     a.set(Math.cos(phase),Math.sin(phase)*.92,Math.sin(phase*1.61));
     a.multiplyScalar(spread).addScaledVector(e.normal,scrape?.19:.74).normalize();
     p.copy(e.where).addScaledVector(a,.12+t*speed).addScaledVector(e.forward,-t*wind-t*t*7);p.y-=t*t*2.1;
     q.copy(p).addScaledVector(a,-(.075+.040*(j%4))*heat).addScaledVector(e.forward,-(.18+speed*.055+t*(scrape?3.5:1.35))*heat);q.y-=t*.21;
     const cooled=t>(.064+.023*(j%4));
     band(cooled?liveBands.cold:liveBands.hot,p,q,(.025+.010*(j%3))*heat,.002,camera);
     if(heavy&&!lod&&j%3===0)band(liveBands.debris,p,q,(.075-j*.003)*heat,.017,camera);
     if(scrape)pair(contact,p,q);else if(heavy)pair(hardHit,p,q);else if(!cooled)pair(impact,p,q);else pair(spark,p,q);
    }
    if(heavy&&!lod&&t>.08){
     p.copy(e.where).addScaledVector(e.normal,t*.8);q.copy(p).addScaledVector(e.forward,-t*7.7);
     band(liveBands.stressSmoke,p,q,.11,.29*heat,camera);
    }
    continue;
   }
   const power=(.12+t*5)*e.size;
   const heavy=e.kind==='sub', count=heavy||e.size>=1.4?7:e.kind==='main'?4:5;
   if(heavy&&t<.19){
    const radius=.34+t*7;
    for(let k=0;k<9;k++){
     const a0=k*Math.PI*2/9,d=(k+.63)*Math.PI*2/9;
     p.set(Math.cos(a0)*radius,Math.sin(a0)*radius*.52,Math.sin(a0)*radius*.65).add(e.where);
     q.set(Math.cos(d)*radius,Math.sin(d)*radius*.52,Math.sin(d)*radius*.65).add(e.where);
     pair(hardHit,p,q);
    }
   }
   for(let j=0;j<count;j++){
    const a0=j*2.399963+e.seed,d=Math.sin(e.seed*.8+j*1.91);
    p.set(Math.cos(a0),d,Math.sin(a0)).normalize().multiplyScalar(power).add(e.where);
    q.copy(p).sub(e.where).multiplyScalar(.53+t).add(e.where);q.y-=t*.24;
    pair(e.kind==='contact'||e.kind==='obstacle'?contact:heavy?hardHit:e.cyan?glow:t<.083?impact:spark,p,q);
   }
  }
  for(const e of itemCalls){
   const t=clock-e.birth, m=e.p?.flight;
   if(e.birth<0||t>.38||!m||camera.position.distanceToSquared(a.set(m.x,m.y+.62,m.z))>90*90)continue;
   const forward=temp.set(Math.sin(m.yaw),0,-Math.cos(m.yaw));
   const out=pickups[e.kind],size=e.kind==='boost'?1.06+t*1.7:.77+t*.86;
   a.addScaledVector(forward,-.51-t*3.0);
   for(let j=0;j<8;j++){
    const rad=j*Math.PI/4,end=rad+(e.kind==='boost'?.76:.30);
    const x=Math.cos(m.yaw)*size,z=Math.sin(m.yaw)*size;
    p.set(a.x+Math.cos(rad)*x,a.y+Math.sin(rad)*size,a.z+Math.cos(rad)*z);
    q.set(a.x+Math.cos(end)*x,a.y+Math.sin(end)*size,a.z+Math.cos(end)*z);
    if(e.kind==='cool'){p.y-=.29;q.y+=.17+t*.39;}
    pair(out,p,q);
   }
  }
  for(const b of Object.values(pickups))submit(b);
  spark.l.material.opacity=.78;
  for(const b of batches)submit(b);
  for(const b of Object.values(liveBands))seal(b);
 }
 return {root,tick,reset};
}

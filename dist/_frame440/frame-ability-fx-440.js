// The effect layer reads the simulation's state and never changes it. Only the
// local rig receives ability geometry/audio; rivals cannot reveal stealth.
const TAU=Math.PI*2;
const clamp=(value)=>Math.min(1,Math.max(0,Number(value)||0));
const c=(x)=>Math.cos(x), s=(x)=>Math.sin(x);

// [mark, RGB, tone, frequency steps, paths, waveform]. A path function builds
// part-relative silhouettes: wing flow, duct exhaust, locks, armor and joints.
const art={
 falcon:['↘',0xc2f5ff,'triangle',[390,630,940],2,(u,k,t)=>[.40+.29*u,.23-.17*u,.42+u*.78]],
 swallow:['⌁',0x9cf8e0,'sine',[740,495,820],2,(u,k,t)=>[.40+.43*s(u*2.4),.26+.10*u,.42+.51*u]],
 ostrich:['▰',0xffd991,'triangle',[196,196,245],3,(u,k,t)=>[.24+.17*u+k*.11,.15+k*.10,.46+Math.abs(u-.5)*.09]],
 vulture:['◇',0xffc1e2,'sine',[530,402,663],2,(u,k,t)=>[.32+.28*Math.abs(s(u*TAU)),.27+.18*c(u*TAU),.57+.08*u]],
 hummingbird:['✶',0xfff6b1,'sine',[900,615,1210],3,(u,k,t)=>[.33+k*.10+.045*s(u*TAU*2+t*13),.24-.09*u,.46+u*(.70-k*.10)]],
 albatross:['≋',0xbbf5f4,'sine',[350,440,580],2,(u,k,t)=>[.35+.66*u,.27+.02*c(t*2+u*6),.44+.61*u*u+k*.08]],
 pelican:['▱',0xa3f2ff,'triangle',[158,225,269],2,(u,k,t)=>[.26+.42*u,.12+.08*c(u*TAU),.51+k*.11]],
 eagle:['⌃',0xffd67f,'triangle',[329,523,659],3,(u,k,t)=>[.28+u*.52,.52-.34*u+ k*.034,.44+.22*u]],
 kingfisher:['⌄',0x9cf2ff,'triangle',[692,430,270],2,(u,k,t)=>[.28+Math.abs(.5-u)*.72,.35-.31*u,.46+.85*u]],
 swift:['»',0xcbfbff,'sine',[520,702,955],3,(u,k,t)=>[.42+k*.14+.032*u,.28-.083*u,.40+u*(.56+.19*k)]],
 woodpecker:['⋮',0xffcbab,'square',[220,311,440],3,(u,k,t)=>[.42+k*.15+.045*u,.28+.12*s(u*TAU),.52+.08*c(u*TAU)]],
 owl:['◐',0x8ea7d4,'sine',[430,323,200],2,(u,k,t)=>[.38+.43*u,.29+.10*s(u*TAU),.39+u*.25+k*.12]],
 peacock:['◈',0x9df8ff,'sine',[620,750,1004],3,(u,k,t)=>[.34+(k*.21+.15)*u,.25+.43*s(u*2.5)*(.85-k*.15),.57+.25*u]],
 crane:['┼',0xcbfbff,'sine',[532,665,798],2,(u,k,t)=>[.38+k*.42+.07*c(u*TAU),.25+.24*u,.51+.04*s(u*TAU)]],
 shrike:['⌖',0xffe5a9,'square',[1030,790,1170],2,(u,k,t)=>[.34+u*.42,.34-.16*Math.abs(.5-u),.42+k*.21+.13*u]],
 hornbill:['⬢',0xffdb91,'triangle',[190,136,286],3,(u,k,t)=>[.31+.15*u+.12*k,.21+.12*s(u*Math.PI),.40+.045*k]],
 frigate:['→',0xf1ccff,'sine',[750,569,375],2,(u,k,t)=>[.39+.22*u*u,.30-.13*u,.42+u*(1.27-k*.33)]],
 penguin:['⟲',0x95f5ff,'triangle',[272,424,580],3,(u,k,t)=>[.38+.49*u,.22-.11*s(u*2.6),.46+.35*u*u+.065*k]],
 'bee-eater':['✳',0xffe59c,'square',[792,1110,710],3,(u,k,t)=>[.46+.23*u,.24+(k-1)*.27*u,.40+.22*u]],
 magpie:['⊕',0xbbf7ff,'sine',[470,625,835],3,(u,k,t)=>[.39+.10*c(u*TAU),.20+.10*s(u*TAU)+k*.09,.54+.038*k]],
 kiwi:['⋔',0xffe2a3,'sine',[380,565,785],2,(u,k,t)=>[.27+.42*u+k*.15,.33+.09*c(u*3.2),.48+.10*u]],
 gyr:['⌇',0xe1f9ff,'triangle',[301,448,614],2,(u,k,t)=>[.39+.35*u,.28+.15*u*u,.44+.74*u]],
 avocet:['⟋',0xa6eef9,'triangle',[530,922,620],2,(u,k,t)=>[.55+.48*u,.24+.10*s(u*6),.52+.70*u]],
 gannet:['≋',0xa7f2d9,'sine',[375,549,400],2,(u,k,t)=>[.39+.36*u,.32-.13*u,.44+u*.90+.18*s(Math.PI*u)]],
 raven:['⌑',0xd2bfef,'triangle',[232,292,366],3,(u,k,t)=>[.31+k*.11+.21*u,.24+.07*c(u*TAU*1.5),.49+.26*u]],
 rosefinch:['❯',0xffbad9,'sine',[605,850,1065],3,(u,k,t)=>[.30+.51*u,.24+.19*s(u*Math.PI)*(.6+k*.2),.48+u*(.17+k*.17)]],
 victoria:['⌘',0xffdbac,'triangle',[415,507,662],3,(u,k,t)=>[.32+.09*k+.10*s(u*TAU),.28+.39*u,.49+.085*u]],
 archaeopteryx:['⋈',0xf0e4af,'triangle',[260,395,548],3,(u,k,t)=>[.21+k*.10+.15*s(u*TAU),.22-.14*u,.47+.94*u]],
 sociable:['⟐',0xb4ffc1,'square',[302,462,645],3,(u,k,t)=>[.33+.21*u+.11*k,.18+.073*s(u*TAU)+k*.075,.50+.27*u]],
 ribbontail:['∿',0xe3ebff,'sine',[590,684,891],2,(u,k,t)=>[.31+.22*u+.09*s(6*u-t*4+k),.23-.21*u,.56+u*(1.08+k*.21)]],
};
export const FRAME_ABILITY_ART_440=Object.freeze(art);
// Continuous effects can toggle at corner/pack boundaries; do not retrigger a cue every correction.
const flowing=new Set(['swallow','pelican','raven','sociable','swift','gannet','woodpecker','shrike','crane','penguin']);
const names={ready:'待機',active:'作動中',cooldown:'再使用待ち',passive:'常時',charging:'蓄積',unavailable:'待機'};
const id=(p)=>p?.loadout?.packId;
const model=(p)=>{const key=id(p);return key&&p?.frameAbility440&&Object.hasOwn(art,key)?art[key]:null;};

export function makeFrameAbilityFx(T,scene){
 const g=new T.BufferGeometry();
 // Six mirrored strips with eight sections each; light-mode uses half.
 const buffer=new Float32Array(3*6*6*8), attr=new T.BufferAttribute(buffer,3);
 if(T.DynamicDrawUsage)attr.setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',attr);g.setDrawRange(0,0);
 const mat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthTest:true,depthWrite:false,side:T.DoubleSide});
 const mesh=new T.Mesh(g,mat);
 mesh.name='frame ability FX 440';
 mesh.renderOrder=4;
 mesh.frustumCulled=false;
 mesh.visible=false;
 scene?.add(mesh);
 let prevMode=null,prevPulse=0,left=0,age=0,lastId=null;
 const reset=()=>{mesh.visible=false;prevMode=null;prevPulse=0;left=age=0;lastId=null;};
 return {mesh,reset,tick(dt,p,rig,{quality,hidden}={}){
  const d=model(p), k=id(p), a=p?.frameAbility440;
  if(!d||!rig?.pack||p?.combat?.ejectUntil||p?.finishTime!=null){reset();return;}
  if(lastId!==k){reset();lastId=k;mat.color.setHex(d[1]);}
  if(mesh.parent!==rig.pack)rig.pack.add(mesh);
  if((a.pulse!=null&&a.pulse!==0&&a.pulse!==prevPulse)||(a.mode==='active'&&prevMode!=='active'))left=flowing.has(k)?.18:.48;
  if(a.mode!=='active'&&prevMode==='active'&&a.pulse===prevPulse)left=0;
  prevMode=a.mode;prevPulse=a.pulse;
  const step=Math.min(.1,Math.max(0,dt||0));
  const active=a.mode==='active';age+=step;left=Math.max(0,left-step);
  if(hidden||(!active&&!left)){mesh.visible=false;return;}
  mesh.visible=true;
  // The owl never transmits this presentation and uses a subdued local lattice.
  const dim=k==='owl'?.44:1;
  mat.opacity=dim*(.43+.40*Math.max(left/.48,active?.18+.07*s(age*9):0));
  const N=quality==='light'?4:8, rows=Math.min(d[4],quality==='light'?2:3);
  // Avocet, pelican and penguin use independently mobile structure. If no
  // side is supplied, both sides still communicate the actual active state.
  const sideHint=Math.sign(a.side??p?.flight?.controlX??p?.flight?.rollSign??0);
  let cursor=0;
  const put=(v)=>{buffer[cursor++]=v[0];buffer[cursor++]=v[1];buffer[cursor++]=v[2];};
  for(let side=-1;side<=1;side+=2)for(let k2=0;k2<rows;k2++){
   if(k==='avocet'&&sideHint&&side!==sideHint)continue;
   for(let j=0;j<N;j++){
    const u=j/N,v=(j+1)/N;
    const q=d[5](u,k2,age), q1=d[5](v,k2,age);
    const curl=.036+.016*s((u+age*4+k2)*TAU)**2;
    q[0]=side*(q[0]+.11);q1[0]=side*(q1[0]+.11);
    q[2]+=.125;q1[2]+=.125;
    // Ribbon widths are in metres of the model; no CSS or WebGL line-width reliance.
    const a0=[q[0]-side*curl,q[1]-.014,q[2]],a1=[q[0]+side*curl,q[1]+.014,q[2]];
    const b0=[q1[0]-side*curl,q1[1]-.014,q1[2]],b1=[q1[0]+side*curl,q1[1]+.014,q1[2]];
    put(a0);put(a1);put(b0);put(a1);put(b1);put(b0);
   }
  }
  attr.needsUpdate=true;g.setDrawRange(0,cursor/3);
 }};
}

const speedLimited=(freq)=>Math.max(55,Math.min(1350,freq));
export function playFrameCue440(ctx,packId,ready=false){
 const d=Object.hasOwn(art,packId)?art[packId]:null;
 if(!d||!ctx||ctx.state!=='running')return false;
 try{
  const t=ctx.currentTime, isSquare=d[2]==='square';
  const o=ctx.createOscillator(),v=ctx.createGain();
  o.type=ready?'sine':d[2];
  const vol=ready?.018:isSquare?.026:.045;
  const f=d[3], k=ready?1.22:1, dur=ready?.096:.149+(d[4]-2)*.020;
  o.frequency.setValueAtTime(speedLimited((ready?f[1]:f[0])*k),t+.001);
  o.frequency.exponentialRampToValueAtTime(speedLimited(f[1]*k),t+dur*.56);
  o.frequency.exponentialRampToValueAtTime(speedLimited(f[2]*k),t+dur);
  v.gain.setValueAtTime(.0001,t);
  v.gain.exponentialRampToValueAtTime(vol,t+.013);
  v.gain.exponentialRampToValueAtTime(vol*.57,t+dur*.39);
  v.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(v);v.connect(ctx.destination);o.start(t);o.stop(t+dur+.014);
  o.onended=()=>{o.disconnect();v.disconnect();};
  return true;
 }catch{return false;}
}

export function makeFrameAbilityHud(host,{getAudio=()=>null,soundEnabled=()=>false}={}){
 let symbol,title,caption,bar,lastId,lastMode,lastPulse,debounce=0,progress=null;
 if(host){
  const root=host.ownerDocument;
  symbol=root.createElement('b');title=root.createElement('span');caption=root.createElement('small');bar=root.createElement('i');
  symbol.setAttribute('aria-hidden','true');bar.setAttribute('aria-hidden','true');
  host.replaceChildren(symbol,title,caption,bar);
 }
 const reset=()=>{lastId=lastMode=lastPulse=null;debounce=0;progress=null;if(host)host.hidden=true;};
 return {reset,tick(p,dt=0,{quiet=false}={}){
  const d=model(p), k=id(p), a=p?.frameAbility440;
  if(!d||p?.combat?.ejectUntil||p?.finishTime!=null){reset();return;}
  const fresh=lastId!==k;
  if(fresh)reset();
  const mode=Object.hasOwn(names,a.mode)?a.mode:'ready';
  const trigger=(mode==='active'&&lastMode!=='active')||(a.pulse!=null&&a.pulse!==0&&a.pulse!==lastPulse);
  const ready=lastMode==='cooldown'&&mode==='ready';
  debounce=Math.max(0,debounce-Math.max(0,Number(dt)||0));
  if(!quiet&&!debounce&&soundEnabled()&&(trigger||ready)&&playFrameCue440(getAudio(),k,ready&&!trigger))debounce=flowing.has(k)?3.2:1.1;
  if(host){
   host.hidden=false;
   const name=p.loadout?.craft?.system??'機体能力';
   const remaining=Number(a.remaining)||0;
   const clock=remaining>0&&(mode==='active'||mode==='cooldown');
   const charged=mode==='charging'&&!!a.progress;
   const labelText=names[mode]+(clock?' '+remaining.toFixed(1)+'秒':charged?' '+Math.round(clamp(a.progress)*100)+'%':'');
   if(fresh){
    symbol.textContent=d[0];title.textContent=name;
    host.style.setProperty('--ability440-ink','#'+d[1].toString(16).padStart(6,'0'));
   }
   if(lastMode!==mode||fresh){
    host.dataset.mode=mode;host.setAttribute('aria-label',name+'：'+names[mode]);
   }
   if(caption.textContent!==labelText)caption.textContent=labelText;
   const g=mode==='charging'||clock?Math.round(clamp(a.progress)*64):null;
   if(g!==progress||fresh){host.style.setProperty('--ability440-progress',String(g===null?0:g/64));bar.hidden=g===null;progress=g;}
  }
  lastId=k;lastMode=mode;lastPulse=a.pulse;
 }};
}

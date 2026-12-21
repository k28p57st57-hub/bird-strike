import {F440,frame440} from './frame-ability-440.mjs';
// 3.4 Bayfront drafting: short histories of actual, qualified game-space flight.
const SAMPLE=.10,CAP=23,ENGAGE=.09,SWITCH=.065;
const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
const mix=(a,b,t)=>a+(b-a)*t;
const valid=p=>p?.started&&p.finishTime===null&&!p.dnf&&!p.combat?.ejectUntil&&p.recovery?.mode!=='outside';
const direction=p=>{
 const f=p.flight,k=f.velocityPitch??f.pitch,c=Math.cos(k);
 return {dx:Math.sin(f.yaw)*c,dy:Math.sin(k),dz:-Math.cos(f.yaw)*c};
};
const obscured=(r,a,b)=>{
 const hit=(r.obstacles??r.combat?.obstacles)?.(a,b);return hit!==false&&hit!=null;
};
const route=p=>p.routeLock??'shared';
const sameRoute=(r,a,b,s)=>{
 const bounds=r.course?.BRIDGE_SPLIT;
 const x=route(a),y=b.route34??route(b);
 if(x===y)return true;
 // Different tagged paths may not assist each other until both return to shared air.
 if(x!=='shared'&&y!=='shared')return false;
 return !bounds||s<bounds.dividerStart||s>=bounds.dividerEnd;
};
export function wakeLife34(r){
 const s=r.config?.wake34;
 return s===false||s===0?0:s===2?2:1.5;
}
const identity=(p)=>[p.lap,p.recovery?.count??0,p.combat?.pursuitEpoch??0,route(p)].join(':');
export function recordWake34(r){
 if(!wakeLife34(r))return;
 for(const p of r.pilots){
  const key=identity(p),old=p.wake34;
  if(!valid(p)||p.flight.kph<155){p.wake34=null;continue;}
  const tr=p.wake34=old?.key===key?old:{key,points:[],next:0};
  if(r.elapsed+1e-8<tr.next)continue;
  const prev=tr.points.at(-1);
  // A teleport, respawn or gate recovery must not leave an artificial chord.
  if(prev&&Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z)>8)tr.points.length=0;
  tr.points.push({x:p.x,y:p.y,z:p.z,...direction(p),t:r.elapsed,s:p.progress,
   lane:p.projection?.lateral??0,high:p.projection?.vertical??0,lap:p.lap,route34:route(p)});
  if(tr.points.length>CAP)tr.points.shift();
  tr.next=r.elapsed+SAMPLE;
 }
}
export function findWake34(r,p,{guide=false}={}){
 const life=wakeLife34(r);
 if(!life||!valid(p)||p.flight.kph<140)return null;
 const f=direction(p),keep=p.slipstream?.leader;let best=null;
 for(const q of r.pilots){
  const gap=q.progress-p.progress;
  if(q===p||!valid(q)||p.lap!==q.lap||gap<1.5||gap>82||q.wake34?.key!==identity(q)||!sameRoute(r,p,q,p.progress))continue;
  const points=q.wake34.points;let candidate=null;
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i];
   if(r.elapsed-a.t>life+.12||r.elapsed-b.t<.10||a.lap!==p.lap||a.route34!==b.route34||!sameRoute(r,p,a,a.s))continue;
   const margin=guide?13:5.8, maxY=guide?9:4.4;
   if(Math.min(a.s,b.s)>p.progress+margin||Math.max(a.s,b.s)<p.progress-margin||Math.min(a.y,b.y)>p.y+maxY||Math.max(a.y,b.y)<p.y-maxY)continue;
   const sx=b.x-a.x,sy=b.y-a.y,sz=b.z-a.z,dd=sx*sx+sy*sy+sz*sz;
   if(dd<.01)continue;
   const t=clamp(((p.x-a.x)*sx+(p.y-a.y)*sy+(p.z-a.z)*sz)/dd);
   const age=r.elapsed-mix(a.t,b.t,t);
   if(age<.14||age>=life)continue;
   const x=mix(a.x,b.x,t),y=mix(a.y,b.y,t),z=mix(a.z,b.z,t);
   const inv=1/Math.sqrt(dd),rx=p.x-x,ry=p.y-y,rz=p.z-z,dx=sx*inv,dy=sy*inv,dz=sz*inv;
   if(f.dx*dx+f.dy*dy+f.dz*dz<(guide?.76:.86))continue;
   const s=mix(a.s,b.s,t),err=s-p.progress;
   if(Math.abs(err)>(guide?13:5.8)||Math.abs(ry)>(guide?9:4.4))continue;
   // Candidate-only: enlarge genuine wake entry, not the peak benefit.
   const entry=r.config.combat35&&r.config.wakeEntry35!==false?(r.config.wakeEntry35??.42):0;
   const width=3.5+age*.62+entry;
   const quality=clamp(1-Math.hypot(rx,ry*1.20,rz)/(guide?11:width))
    * (1-.60*age/life);
   if(quality<.035||quality<=(candidate?.quality??0))continue;
   candidate={id:q.id,quality,age,x,y,z,dx,dy,dz,route34:a.route34,
    lane:mix(a.lane,b.lane,t),high:mix(a.high,b.high,t),s};
  }
  if(candidate&&(!best||candidate.quality+(keep===q.id?SWITCH:0)>best.quality+(keep===best.id?SWITCH:0))
   &&!obscured(r,p,candidate)&&!obscured(r,p,q))best=candidate;
 }
 return best;
}
const reset=s=>Object.assign(s,{leader:null,seconds:0,strength:0,factor:1,response34:1,energy34:1,trail34:null,veteran34:0,wakeKey34:null,guide34:null,guideAt34:0,release441:null,strength441:0});
export function resetWake34(p){
 if(p.slipstream)reset(p.slipstream);
 p.wake34=null;p.plan34=null;p.lastLost34=null;
}
export function stepWake34(r,p,dt){
 const s=p.slipstream;if(!s)return;
 const key=identity(p);
 if(!valid(p)||!wakeLife34(r)||s.wakeKey34&&s.wakeKey34!==key){reset(s);return;}
 s.wakeKey34=key;
 const sample=findWake34(r,p);
 if(!sample&&s.leader!=null){
  const leader=r.pilots[s.leader];
  if(!valid(leader)||leader.lap!==p.lap||!sameRoute(r,p,leader,p.progress)||obscured(r,p,leader)){
   reset(s);return;
  }
 }
 const before=s.seconds;
 if(sample&&s.leader===sample.id)s.seconds+=dt;
 else{s.seconds=sample?dt:0;s.leader=sample?.id??null;}
 if(p.loadout?.pilotId==='glenn'&&s.seconds>=1)s.veteran34=.8;
 if(!sample)s.veteran34=Math.max(0,(s.veteran34??0)-dt);
 const target=sample&&s.seconds>=ENGAGE?clamp(sample.quality*1.28):0;
 const approach=1-Math.exp(-dt*(target>s.strength?5.8:s.veteran34>0?2.5:4.7));
 if(p.loadout?.packId==='gannet'&&!sample&&before>=.8&&(frame440(p)||s.veteran34<=0)){
  s.release441=r.elapsed;s.strength441=s.strength;
  r.events?.push({type:'ability32',ability:'wake441',pilot:p.id,time:r.elapsed});
 }
 if(sample)s.release441=null;
 const keep=!sample&&s.release441!=null ? Math.max(0,1-(r.elapsed-s.release441)/(frame440(p)?F440.wake:.8)) : 0;
 const wakeKept=(s.strength441??0)*keep;
 if(frame440(p))s.keep441=wakeKept>s.strength*(1-approach)?keep:0;
 s.strength=Math.max(wakeKept,mix(s.strength,target,approach));
 if(s.strength<.006&&!sample)s.strength=0;
 const tune=Number.isFinite(r.config?.wakeGain34)?clamp(r.config.wakeGain34,.65,1.12):1;
 s.factor=1+.06*tune*s.strength;s.response34=1+.156*tune*s.strength;s.energy34=1-.13*tune*s.strength;
 // Let the visual indicate a real nearby entry or active stream, never linger in a wall.
 if(sample){s.guide34=null;s.trail34={...sample,strength:s.strength};}
 else if(p.id===0){
  if(r.elapsed>=(s.guideAt34??0)){
   s.guideAt34=r.elapsed+.10;
   s.guide34=findWake34(r,p,{guide:true});
  }
  // Faint entry hints react to already flown air, not an injected route line.
  const hint=s.guide34;
  s.trail34=hint&&valid(r.pilots[hint.id])&&r.pilots[hint.id].lap===p.lap&&sameRoute(r,p,hint,hint.s)&&!obscured(r,p,hint)?{...hint,strength:0,near:true}:null;
 }else s.trail34=null;
}

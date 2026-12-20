// Directional drafting for the fictional Bayfront racing simulation.
export const SLIPSTREAM=Object.freeze({minTime:.15,maxTime:.8,engage:.4,full:1.5,fade:.8,bonus:.06,combinedCap:2.05});
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const B=SLIPSTREAM,EPS32=1e-8;
export function newSlipstream(){
 return {factor:1,leader:null,seconds:0,strength:0,release:0,holdStrength:0, veteran32:0};
}
export function resetSlipstream(p){
 if(p.slipstream)Object.assign(p.slipstream,newSlipstream());
}
const forward=p=>{
 const f=p.flight, c=Math.cos(f.velocityPitch??f.pitch);
 return [Math.sin(f.yaw)*c,Math.sin(f.velocityPitch??f.pitch),-Math.cos(f.yaw)*c];
};
export function cruiseCandidate(r,p,q){
 if(!q||p===q||!p.started||!q.started||p.lap!==q.lap||p.finishTime!==null||q.finishTime!==null||p.dnf||q.dnf||
    p.combat?.ejectUntil||q.combat?.ejectUntil||p.recovery?.mode==='outside'||q.recovery?.mode==='outside')return null;
 const speed=q.flight.kph/17.55, window=r.config?.race33?clamp(r.config.draftWindow33??1.05,B.maxTime,1.18):B.maxTime;
 if(speed<8||p.flight.kph<140||p.routeLock&&q.routeLock&&p.routeLock!==q.routeLock)return null;
 const [fx,fy,fz]=forward(q), [px,py,pz]=forward(p);
 if(fx*px+fy*py+fz*pz<.92)return null;
 const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z, gap=dx*fx+dy*fy+dz*fz;
 const courseGap=q.progress-p.progress;
 if(gap<speed*B.minTime||gap>speed*window||courseGap<1||courseGap>speed*window*1.42)return null;
 const axis=Math.hypot(fx,fz)||1, lateral=(dx*-fz+dz*fx)/axis, height=dy-gap*fy;
 const width=2.8+gap*.09, high=2.8+gap*.058;
 if(Math.abs(lateral)>width||Math.abs(height)>high)return null;
 const wall=(r.obstacles??r.combat?.obstacles)?.(p,q);
 if(wall!==false&&wall!=null)return null;
 return {id:q.id,gap,lateral,height,score:(1-Math.abs(lateral)/width)*.55+(1-Math.abs(height)/high)*.25+(1-gap/(speed*window))*.2};
}
export function stepSlipstream(r,p,dt){
 const s=p.slipstream??=(newSlipstream());
 if(p.combat?.ejectUntil||p.finishTime!==null||p.dnf||p.recovery?.mode==='outside'){resetSlipstream(p);return s;}
 let best=null;
 for(const q of r.pilots){
  const candidate=cruiseCandidate(r,p,q);
  if(candidate&&(!best||candidate.score+(s.leader===q.id?.11:0)>best.score+(best.id===s.leader?.11:0)))best=candidate;
 }
 if(best){
  if(s.leader!==best.id){s.leader=best.id;s.seconds=0;s.release=B.fade;}
  s.seconds+=dt;
  if(p.abilities32&&p.loadout.pilotId==='glenn'&&s.seconds>=1-EPS32)s.veteran32=.8;
  const level=clamp((s.seconds-B.engage)/(B.full-B.engage),0,1);
  if(level>=s.strength){s.strength=level;s.release=0;s.holdStrength=level;}
  else{s.release+=dt;s.strength=Math.max(level,s.holdStrength*(1-clamp(s.release/B.fade,0,1)));}
 }else{
  if(s.leader!==null){s.holdStrength=s.strength;s.release=0;}
  s.leader=null;s.seconds=0;
  if(s.veteran32>0){s.veteran32=Math.max(0,s.veteran32-dt);return s;}
  s.release+=dt;
  s.strength=s.holdStrength*(1-clamp(s.release/B.fade,0,1));
 }
 s.factor=1+B.bonus*s.strength;
 return s;
}

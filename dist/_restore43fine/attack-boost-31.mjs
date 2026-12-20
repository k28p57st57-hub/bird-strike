// Rewards for *fictional* arcade duels; all timings use the fixed race clock.
const BASE={pass:true,window:3,duration:.8,factor:1.06,cooldown:3};
export const ATTACK_BOOST31=Object.freeze({
 pass:Object.freeze({...BASE,stagger:0,ko:0}),
 all:Object.freeze({...BASE,stagger:.5,ko:1.5}),
 tuned:Object.freeze({...BASE,stagger:.2,ko:1.05}),
});
export const boostProfile=r=>r.combat&&(!r.config?.race34||r.config?.reward34==='legacy')&&!r.config?.practice26&&r.config?.attackBoost31!=='off'?
 Object.hasOwn(ATTACK_BOOST31,r.config?.attackBoost31)?ATTACK_BOOST31[r.config.attackBoost31]:null:null;
export function attackBoostState(p){
 return p.attackBoost31??={until:0,rearm:0,credits:new Map(),stats:{passes:0,opportunities:0,seconds:0,staggerRefill:0,koRefill:0}};
}
const usable=(p,b)=>p&&b&&p.started&&p.finishTime===null&&!p.dnf&&!b.eject&&!p.combat?.ejectUntil&&p.lap===b.lap&&
 p.recovery?.count===b.restore&&p.recovery?.mode!=='outside';
export function attackBoostFactor(p,now,brake,prev){
 const s=p.attackBoost31;if(!s)return 1;
 if(brake||!usable(p,prev)||now>=s.until){s.until=0;return 1;}
 return 1.06;
}
export function settleAttackBoost31(r,b,start,brakes=[]){
 const rules=boostProfile(r);if(!rules)return;
 const out=r.events, events=out.slice(start);
 const killed=new Set(events.filter(e=>e.type==='eject').map(e=>e.target));
 const weapons=new Set(['main','sub','pulse','mine']);
 const offers=new Map(), passes=new Map();
 const offer=(e,reason,amount)=>{
  if(!(amount>0))return;
  const old=offers.get(e.source);
  if(!old||amount>old.amount+1e-8||Math.abs(amount-old.amount)<1e-8&&reason==='ko'&&old.reason!=='ko')
   offers.set(e.source,{e,reason,amount});
 };
 const note=(p,e,reason,seconds,until)=>out.push({type:'attack-boost',pilot:p.id,source:p.id,target:e.target,
   reason,seconds,time:e.time,x:p.x,y:p.y,z:p.z,...(until?{until}:{})});
 for(const p of r.pilots){
  const s=attackBoostState(p);
  if(!usable(p,b[p.id])){s.until=0;}
  for(const [target,c] of s.credits)if(r.elapsed>c.time+rules.window+1e-8||c.epoch!==r.pilots[target]?.combat?.pursuitEpoch&&!killed.has(target))s.credits.delete(target);
 }
 for(const e of events){
  const p=r.pilots[e.source],q=r.pilots[e.target],a=b[e.source],z=b[e.target];
  if(!p||p===q||p.finishTime!==null||p.dnf)continue;
  if(e.type!=='eject'&&!usable(p,a))continue;
  if(e.type==='stagger'&&!killed.has(e.target)&&usable(q,z)&&a.lap===z.lap&&a.progress+.12<z.progress&&
    !(p.routeLock&&q.routeLock&&p.routeLock!==q.routeLock)){
    p.attackBoost31.stats.opportunities++;offer(e,'stagger',rules.stagger);
  }else if(e.type==='overtake'&&rules.pass&&!killed.has(e.target)&&usable(q,z)&&a.lap===z.lap&&
    !(p.routeLock&&q.routeLock&&p.routeLock!==q.routeLock)&&!passes.has(e.source)){
    passes.set(e.source,e);
  }else if(e.type==='eject'&&weapons.has(e.kind)){
    const c=p.attackBoost31.credits.get(e.target);
    offer(e,'ko',rules.ko-(c&&e.time<=c.time+rules.window+1e-8?c.spent:0));
  }
 }
 for(const [id,{e,reason,amount}] of offers){
  const p=r.pilots[id], s=p.attackBoost31, cap=p.loadout?.boostSeconds??7;
  const units=Math.min(Math.max(0,1-p.flight.boost),amount/cap),seconds=units*cap;
  p.flight.boost+=units;
  if(reason==='stagger')s.credits.set(e.target,{time:e.time,epoch:r.pilots[e.target].combat.pursuitEpoch,spent:amount});
  s.stats[reason==='stagger'?'staggerRefill':'koRefill']+=seconds;s.stats.seconds+=seconds;
  note(p,e,reason,seconds);
 }
 for(const p of r.pilots){
  const s=p.attackBoost31;
  if(p.combat?.ejectUntil||b[p.id]?.eject||p.lap!==b[p.id]?.lap||p.recovery?.count!==b[p.id]?.restore)s.credits.clear();
  else for(const target of killed)s.credits.delete(target);
 }
 for(const [id,e] of passes){
  const p=r.pilots[id], s=p.attackBoost31;
  if(brakes[id]?.brake||p.flight.braking||r.elapsed+1e-8<s.rearm)continue;
  s.until=r.elapsed+rules.duration;s.rearm=r.elapsed+rules.cooldown;s.stats.passes++;
  note(p,e,'pass',0,s.until);
 }
}

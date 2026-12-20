// Launch input is an edge. The UI supplies seconds from its presented GO;
// headless callers use simulation time. Neither requires a key/pointer lift.
import {DASH39,COST39} from './race-start-39.mjs';
export const START_OPEN41=-.10, START_CLOSE41=.25;
const eps=1e-7;
export function newLaunch41(seed,id,cpu,skill){
 const n=Math.sin((seed+77.1)*154.91+id*739.17)*41898.53;
 const u=n-Math.floor(n);
 return {cpu,cpuAt:-.16+u*(.54-.065*skill),pressed:null,resolved:false,result:'ready',until:0};
}
export function launchPress41(s,t){
 if(!s||!Number.isFinite(t)||s.resolved||t>START_CLOSE41+eps)return false;
 if(t<-1)return true; // before last count: consume, don't lock the attempt
 if(s.pressed===null){
  s.pressed=t;s.result=t<START_OPEN41-eps?'early':'queued';
 }else if(t>=0&&s.result==='early'){
  // Explicit second edge after an early attempt is ordinary boost, not a retry.
  s.resolved=true;return false;
 }
 return true;
}
export function launchCancel41(s){
 if(s&&!s.resolved){s.pressed=null;s.result='ready';}
}
export function launchFactor41(p,now,brake,emit){
 const s=p.start39;if(!s)return 1;
 if(s.cpu&&!s.resolved&&s.pressed===null&&now+eps>=s.cpuAt&&s.cpuAt<=START_CLOSE41)launchPress41(s,s.cpuAt);
 if(!s.resolved&&now>=0&&(s.result==='queued'||now>=START_CLOSE41+.055)){
  s.resolved=true;
  if(s.result==='queued'&&!brake&&p.flight.boost>=COST39){
   s.result='perfect';s.until=now+DASH39;
   p.flight.boost=Math.max(0,p.flight.boost-COST39);emit?.({time:now});
  }else if(s.result!=='early')s.result='normal';
 }
 if(brake&&s.until>now)s.until=now;
 const x=Math.min(1,Math.max(0,(s.until-now)/.24));
 return s.until>now?1+1.35*x*x*(3-2*x):1;
}
export function launchTime41(e,go,cue,now){
 const t=Number.isFinite(e?.timeStamp)&&Math.abs(e.timeStamp-now)<10000?e.timeStamp:now;
 return (t-(go??cue))/1000;
}

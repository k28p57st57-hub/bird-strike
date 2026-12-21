// Air-racing launch timing. Only a single short boost tap after displayed GO
// earns acceleration; no extra speed cap, no auto-fire and no repeated starts.
export const GO_WINDOW39=.23, CHECK_AT39=.35, HOLD_LIMIT39=.18, DASH39=.78, COST39=.045;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const smooth=x=>{const a=clamp(x,0,1);return a*a*(3-2*a);};
const hash=(seed,id)=>{const h=Math.sin((seed+57.29)*101.47+(id+1)*141.826)*43758.5453;return h-Math.floor(h);};
export function startState39(seed,id,cpu,handling=.5){
 const u=hash(seed,id),v=hash(seed+794,id),skill=clamp(handling,.25,1.1);
 return {result:'ready',pressed:null,released:null,invalid:false,resolved:false,until:0,
  cpu, cpuAt:cpu?-.11+u*(.43-skill*.04):null, cpuHold:.065+.048*v, cpuDown:false,cpuUp:false};
}
export function startInput39(s,action,time){
 if(!s||s.resolved||time>=CHECK_AT39)return false;
 if(action==='boost'||action==='boost-tap'){
  if(s.pressed!==null||time<0||time>GO_WINDOW39)s.invalid=true;
  if(s.pressed===null)s.pressed=time;
  if(action==='boost-tap')s.released=time;
 }else if(action==='boost-up'){
  if(s.pressed!==null&&s.released===null)s.released=time;
 }else if(action==='boost-cancel'){if(s.pressed!==null&&s.released===null)s.invalid=true;}
 return true;
}
export function launchFactor39(p,now,brake,emit){
 const s=p.start39;if(!s)return 1;
 if(s.cpu&&!s.resolved){
  if(!s.cpuDown&&now+1e-8>=s.cpuAt){s.cpuDown=true;startInput39(s,'boost',s.cpuAt);}
  if(!s.cpuUp&&now+1e-8>=s.cpuAt+s.cpuHold){s.cpuUp=true;startInput39(s,'boost-up',s.cpuAt+s.cpuHold);}
 }
 if(brake&&s.pressed!==null&&!s.resolved)s.invalid=true;
 if(!s.resolved&&now>=CHECK_AT39-1e-8){
  s.resolved=true;
  const ok=!s.invalid&&s.pressed!==null&&s.released!==null&&s.released>=s.pressed&&s.released-s.pressed<=HOLD_LIMIT39+1e-8&&p.flight.boost>=COST39;
  s.result=ok?'perfect':s.pressed!==null&&s.pressed<0?'early':'normal';
  if(ok){p.flight.boost=Math.max(0,p.flight.boost-COST39);s.until=now+DASH39;emit?.({time:now});}
 }
 if(brake&&s.until>now)s.until=now;
 return s.until>now?1+1.35*smooth((s.until-now)/.24):1;
}

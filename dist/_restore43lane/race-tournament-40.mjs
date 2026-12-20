// Keep individual finish times distinct from the end of a live GP heat.
export const terminal40=p=>p.finishTime!==null||!!p.dnf;
export const CPU_STALL_SECONDS40=42;
const progress40=(r,p)=>p.lap*r.length+(p.started?p.safeProgress:Math.min(0,p.projection.s));
export function markTournamentStalls40(r){
 if(!r.config.tournament40)return;
 for(const p of r.pilots){
  // A manual player is never timed out for choosing to fly slowly or idle.
  if(terminal40(p)||(!p.index&&!r.cpuPlayer))continue;
  const now=progress40(r,p);
  if(Number.isFinite(now)&&now>p.watch40.progress+2){
   p.watch40.progress=now;
   p.watch40.at=r.elapsed;
  }else if(r.elapsed-p.watch40.at>=CPU_STALL_SECONDS40){
   p.dnf=true;
   p.dnfReason='no-qualified-progress';
   p.dnfAt=r.elapsed;
   p.flight.fire=p.flight.wasFire=p.flight.boostRequest=p.flight.boosting=false;
   r.events.push({type:'race-dnf40',pilot:p.id,reason:p.dnfReason,
     time:p.dnfAt,lap:p.lap,checkpoint:p.checkpoint,progress:Number.isFinite(now)?now:null});
  }
 }
}

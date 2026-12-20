// Limited overtaking opportunity in the fictional race. A reliable overtake
// still needs steering, clearance and an actual forward crossing of the rival.
export const PURSUIT33=Object.freeze({seconds:1,window:3,ready:3,gap:34,height:9,speed:1.04,accel:1.16,passCharge:.65});
const C=PURSUIT33;
const healthy=p=>p?.started&&p.finishTime==null&&!p.combat?.ejectUntil&&p.recovery?.mode!=='outside';
const sameLine=(a,b)=>!a||!b||a===b;
const cover=(r,a,b)=>{const v=(r.obstacles??r.combat?.obstacles)?.(a,b);return v!=null&&v!==false;};
export function viablePursuit33(r,p,q){
 if(!healthy(p)||!healthy(q)||p.id===q.id||p.lap!==q.lap||!sameLine(p.routeLock,q.routeLock)||
    r.elapsed<(p.combat?.staggerUntil??0))return false;
 const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z,s=q.progress-p.progress,d=Math.hypot(dx,dy,dz);
 if(s<=.05||s>C.gap||d>C.gap+4||Math.abs(dy)>C.height||d<.1)return false;
 const f=(dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw))*Math.cos(p.pitch)+dy*Math.sin(p.pitch);
 if(f/d<.74||cover(r,p,q))return false;
 // If racers are physically close either side of the split, their direct line
 // may be within the view cone but the active corridor must still agree.
 const split=r.course?.BRIDGE_SPLIT;
 if(split&&p.route&&q.route&&p.route!=='shared'&&q.route!=='shared'&&p.route!==q.route&&
    Math.max(p.progress,split.dividerStart)<Math.min(q.progress,split.dividerEnd))return false;
 return true;
}
export function offerPursuit33(r,p,q,previous){
 const a=p?.abilities32,x=previous[p?.id],y=previous[q?.id],chase=r.combat?.chases?.get(q?.id);
 if(!a||a.pursuitReady33>r.elapsed||p.attackBoost31?.until>r.elapsed||!x||!y||x.eject||y.eject||
   x.lap!==p.lap||y.lap!==q.lap||x.progress+.12>=y.progress||
   x.restore!==p.recovery.count||y.restore!==q.recovery.count||
   chase?.source!==p.id||!viablePursuit33(r,p,q))return false;
 a.pursuit33={target:q.id,until:r.elapsed+C.seconds,expires:r.elapsed+C.window,spent:0,aEpoch:p.combat.pursuitEpoch,bEpoch:q.combat.pursuitEpoch,cancelled:false};
 a.pursuitReady33=r.elapsed+C.ready;
 return true;
}
export function stepPursuit33(r,p,c,dt){
 const a=p.abilities32,item=a?.pursuit33;
 if(!item)return false;
 a.pursuitActive33=false;
 const q=r.pilots[item.target];
 if(r.elapsed>item.expires){a.pursuit33=null;return false;}
 if(item.cancelled||r.elapsed>item.until)return false;
 if(c.brake||p.combat.pursuitEpoch!==item.aEpoch||q?.combat?.pursuitEpoch!==item.bEpoch||!viablePursuit33(r,p,q)){
  item.cancelled=true;return false;
 }
 if(item.spent===0)r.events.push({type:'attack-pursuit',pilot:p.id,source:p.id,target:q.id,time:r.elapsed});
 item.spent=Math.min(C.seconds,item.spent+dt);
 return a.pursuitActive33=true;
}
export function debitPursuit33(r,p,e){
 const a=p.abilities32,x=a?.pursuit33;
 if(!x||x.target!==e.target||!p.attackBoost31||r.elapsed>x.expires)return false;
 const s=p.attackBoost31,q=r.pilots[e.target];
 if(p.combat.pursuitEpoch!==x.aEpoch||q?.combat?.pursuitEpoch!==x.bEpoch)return false;
 s.until=Math.max(r.elapsed,s.until-C.passCharge*x.spent);e.until=s.until;e.pursuitSpent=x.spent;
 a.pursuitActive33=false;a.pursuit33=null;
 return true;
}

// Arcade race logic: reaction only to warnings already seen by this competitor.
import {command} from './flight-core.mjs';
export function maneuverCPU38(r,p,c){
 const {flight:f,projection:q,combat:s}=p,t=r.elapsed;
 if(!p.started||!q||p.recovery?.mode==='outside'||q.halfW-Math.abs(q.lateral)<6.5)return;
 if((s.brakeUntil38??0)>t&&!f.rollDuration){c.brake=true;c.boost=false;return;}
 const threat=s.incoming?.find(o=>o.kind==='sub'&&o.eta<.90&&o.eta>.08);
 const a=s.aimThreat34;
 const windup=a&&t-a.time<.085&&a.eta<.7&&a.eta>.12?{...a,kind:'aim'}:null;
 const visible=threat??windup;
 if(!visible){s.notice38=null;return;}
 const token=visible.source+':'+visible.kind;
 if(s.notice38?.token!==token){s.notice38={token,seen:t};return;}
 const delay=.16+(1-p.pacing)*.22;
 if(t-s.notice38.seen<delay||p.pacing<.44||t<(s.nextManeuver38??0))return;
 if(threat&&threat.eta>.34+p.pacing*.18)return;
 s.nextManeuver38=t+2.95+p.pacing;
 if(!threat&&visible.source!=null&&p.pacing<.73&&Math.abs(c.x)<.35){
  s.brakeUntil38=t+.29+p.pacing*.15;c.brake=true;c.boost=false;return;
 }
 if(f.rollClock>0||c.brake&&!f.flight41)return;
 const lateral=q.lateral??0;
 let dir=Math.abs(lateral)>2.0?-Math.sign(lateral):(p.id+r.seed)%2?1:-1;
 // q.right is inward/outward in world space; convert to the craft's right.
 dir*=Math.cos(f.yaw)*q.right.x+Math.sin(f.yaw)*q.right.z>=0?1:-1;
 command(f,dir>0?'roll-right':'roll-left');
}

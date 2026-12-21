// Presentation data for the fictional race. Never alter controls or game state.
const clamp=(n,l,h)=>Math.max(l,Math.min(n,h));
const number=(n,elseValue=0)=>Number.isFinite(n)?n:elseValue;
const angle=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
export function rivalBearing34(viewer,p){
 const f=viewer.flight??viewer,yaw=number(f.yaw);
 if(!Number.isFinite(p?.x)||!Number.isFinite(p?.z))return 0;
 return angle(Math.atan2(p.x-f.x,-(p.z-f.z))-yaw);
}
function velocity(p){
 const s=p.flight??p;
 if(p.combat?.motion&&Number.isFinite(p.combat.motion.x))return p.combat.motion;
 const yaw=number(s.yaw),pitch=number(s.velocityPitch,number(s.pitch)),speed=number(s.kph)/17.55;
 return {x:Math.sin(yaw)*Math.cos(pitch)*speed,y:Math.sin(pitch)*speed,z:-Math.cos(yaw)*Math.cos(pitch)*speed};
}
export function rivalAir34(r,p=r?.pilots?.[0],checkCover=true){
 if(!r||r.phase!=='race'||!p||p.finishTime!=null||p.combat?.ejectUntil>r.elapsed)return null;
 const a=p.flight??p,yaw=number(a.yaw),v=velocity(p);
 let nearest=null;
 for(const q of r.pilots){
  if(q===p||q.finishTime!=null||q.combat?.ejectUntil>r.elapsed||p.routeLock&&q.routeLock&&p.routeLock!==q.routeLock)continue;
  const b=q.flight??q,x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,distance=Math.hypot(x,y,z);
  if(!Number.isFinite(distance)||distance>24||distance<.001)continue;
  const pan=clamp((x*Math.cos(yaw)+z*Math.sin(yaw))/8,-.9,.9);
  const along=x*Math.sin(yaw)-z*Math.cos(yaw),u=velocity(q);
  const closing=clamp(((v.x-u.x)*x+(v.y-u.y)*y+(v.z-u.z)*z)/distance,-38,38);
  const weight=(1-distance/24)**2*(q.loadout?.engineKind==='shade'?.66:1);
  if(nearest&&nearest.weight>=weight)continue;
  const cover=checkCover?(r.obstacles??r.combat?.obstacles)?.(a,b):false;
  if(cover!==false&&cover!=null)continue;
  const pitch=Math.round(clamp(188+number(b.kph)*.22+(b.boosting?75:0)+closing*2.9,190,470));
  nearest={id:q.id,x:b.x,y:b.y,z:b.z,distance,pan,closing,along,pitch,weight};
 }
 return nearest;
}
export function threatStage34({flight=[],aim,subLock,fire,impact,elapsed=0}={}){
 const current=flight.reduce((a,b)=>!Number.isFinite(b?.eta)||b.eta<0||b.lockOnly?a:
  !a||a.eta>b.eta?b:a,null);
 const urgent=current&&current.eta<(current.kind==='main'?.115:.30);
 if(urgent)return {stage:'flight',threat:current};
 if(impact)return {stage:'impact',threat:impact};
 if(current)return {stage:'flight',threat:current};
 if(fire&&elapsed-fire.time<=.22)return {stage:'fire',threat:fire};
 if(aim&&(!Number.isFinite(aim.time)||elapsed-aim.time<=.38))return {stage:'aim',threat:aim};
 if(subLock)return {stage:'aim',threat:subLock};
 return null;
}
export const warningSide34=(a)=>Math.abs(Math.sin(a))>.37?(Math.sin(a)<0?'left':'right'):(Math.cos(a)<0?'rear':'front');
export const alertTone34=(stage,missile,eta)=>stage==='fire'?.45:stage==='aim'?.62:missile?clamp(.16+eta*.43,.16,.62):Infinity;

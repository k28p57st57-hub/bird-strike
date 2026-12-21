import {clearArcadeHeat} from "./flight-core.mjs";
// BIRD STRIKE 2.25: all coordinates and times in race-engine units.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const add=(p,n,l)=>({x:p.x+n.x*l,y:p.y+n.y*l,z:p.z+n.z*l});
export const RING_SECONDS=1.5, RING_MULTIPLIER=1.25, ITEM_SPEED_CAP=920, CELL_RESPAWN=3;
export const ITEM_NAMES=Object.freeze({boost:'ブーストリング',energy:'エナジーセル',repair:'リペアセル',cool:'クーリングゲート'});
const RAW=[
 ['stadium-boost','boost',0,.80,-3,0,7.3],['yard-energy','energy',1,.65,17,4,4.1],
 ['climb-energy','energy',2,.76,8,10,4.1],['city-cool','cool',3,.70,17,0,0,5.9,4.9],
 ['dive-boost-1','boost',4,.36,-10,-3,6.7],['dive-boost-2','boost',4,.56,-8,-4,6.7],
 ['ocean-energy','energy',5,.45,-11,12,4.2],['ocean-cool','cool',5,.45,3,2,0,6.4,4.1],
 ['ocean-boost','boost',5,.45,-4,-10,6.0],['ocean-repair','repair',5,.605,22,1,3.6],
 ['bridge-energy','energy',6,.58,-6,3,4.0,0,0,'outer'],
];
const REJOIN33=['bridge-rejoin-boost','boost',6,.91,-8,-3,6.1];
export function buildRaceItems(course,mode='standard',rejoin=false,recover34=false){
 if(!course?.SECTORS||!course.sampleRace)return [];
 let rows=course.ITEM_SLOTS??(rejoin&&mode==='standard'?[...RAW,REJOIN33]:RAW);
 if(recover34&&mode==='standard')rows=rows.map(row=>row[0]==='ocean-boost'?['ocean-boost','boost',5,.67,-5,-4.8,7.45]:row);
 return rows.filter(row=>mode==='standard'||['energy','boost'].includes(row[1])).map(([id,type,sector,t,lateral,vertical,radius,halfW=radius,halfH=radius,route='shared'])=>{
  const f=course.SECTORS[sector],s=f.start+(f.end-f.start)*t, q=course.sampleRace(s,route);
  const frame={...q,...add(add(q,q.right,lateral),q.up,vertical)};
  return {id,type,s,sector,route,lateral,vertical,frame,radius,halfW,halfH,readyAt:0};
 });
}
const isCell=i=>i.type==='energy'||i.type==='repair';
// The first intersection of the movement segment with the true physical opening/volume.
// Rings/gates use a positive crossing of the oriented plane; cells are solid spheres.
export function itemSweep(i,a,b){
 const u=sub(a,i.frame), d=sub(b,a);
 if(isCell(i)){
  const A=dot(d,d), C=dot(u,u)-i.radius*i.radius;
  if(A<1e-12)return null;
  // A pilot already inside can acquire a freshly respawned cell by continuing through it.
  if(C<=0)return 0;
  const B=dot(u,d), disc=B*B-A*C;
  if(B>=0||disc<0)return null;
  const t=(-B-Math.sqrt(disc))/A;
  return t>=-1e-8&&t<=1+1e-8?clamp(t,0,1):null;
 }
 const n=i.frame.normal,p=dot(u,n),q=dot(d,n);
 if(q<=1e-9||p>1e-8||p+q<-1e-8)return null;
 const t=clamp(-p/q,0,1), relative=add(u,d,t),x=dot(relative,i.frame.right),y=dot(relative,i.frame.up);
 const inside=i.type==='boost'?x*x+y*y<=i.radius*i.radius+1e-7:Math.abs(x)<=i.halfW+1e-7&&Math.abs(y)<=i.halfH+1e-7;
 return inside?t:null;
}
export function initRaceItems(r,mode){
 r.items=buildRaceItems(r.course,mode,r.config?.race33&&r.config.ring33!==false,r.config?.race34&&r.config.recoverRing34===true);r.itemMode=mode;
 for(const p of r.pilots){p.itemClaimed=Object.create(null);p.itemStats={boost:0,energy:0,repair:0,cool:0,energySeconds:0,repairLoad:0,heatRemoved:0};p.itemIntent=null;p.itemTryAt=0;p.ringUntil=0;}
}
export function cancelRing(p){p.ringUntil=0;}
export function hasRing(p,t){return p.ringUntil>t+1e-8;}
function claim(i,p,elapsed,lap,stage42){
 const s=p.flight, c=p.combat, cap=p.loadout?.boostSeconds??7;let amount=0;
 if(i.type==='boost'){amount=RING_SECONDS+(p.abilities32&&p.loadout.supportKind==='airintake'?.4:0);p.ringUntil=elapsed+amount;}
 if(i.type==='energy'){amount=Math.min(2,Math.max(0,(1-s.boost)*cap));if(amount<=1e-7)return null;s.boost=clamp(s.boost+amount/cap,0,1);p.itemStats.energySeconds+=amount;
  if(stage42&&p.loadout?.packId==='magpie')s.reserve42=Math.min(p.loadout?.frame440?1.35:.65,(s.reserve42??0)+(2-amount)*.50);}
 if(i.type==='repair'){if(!c||c.ejectUntil||c.load<=1e-7)return null;amount=Math.min(200,c.load);c.load-=amount;p.itemStats.repairLoad+=amount;}
 if(i.type==='cool'){if(!c)return null;amount=s.heat;clearArcadeHeat(s);c.overheat=0;p.itemStats.heatRemoved+=amount;}
 if(isCell(i))i.readyAt=elapsed+CELL_RESPAWN;else p.itemClaimed[i.id]=lap;
 p.itemStats[i.type]++;
 return amount;
}
export function settleRaceItems(r,moves,t0,t1){
 if(!r.items?.length||!moves.length)return;
 const checks=[];
 for(const m of moves){
  const p=m.p;if(!m.qualifies||p.recovery.count!==m.recoveries||p.combat?.ejectUntil)continue;
  for(let k=0;k<r.items.length;k++){
   const i=r.items[k];
   if(i.route!=='shared'&&p.routeLock!==i.route)continue;
   if(!isCell(i)&&p.itemClaimed[i.id]===m.lap)continue;
   if(Number.isFinite(m.s)&&Math.abs(m.s-i.s)>46)continue;
   const f=itemSweep(i,m.a,m.b),time=t0+(t1-t0)*f;
   if(f===null||time>=(p.finishTime??Infinity)-1e-8||i.readyAt>time+1e-8)continue;
   // Truly coincident entry is extremely rare. Seeded cyclic priority avoids a permanent
   // preference for the player or grid slot, while keeping tests replayable.
   const tie=(p.id+k+Math.floor(r.seed??0))%r.pilots.length;
   checks.push({i,p,time,tie,lap:m.lap});
  }
 }
 checks.sort((a,b)=>a.time-b.time||a.tie-b.tie);
 for(const {i,p,time,lap} of checks){
  if(i.readyAt>time+1e-8||!isCell(i)&&p.itemClaimed[i.id]===lap)continue;
  const amount=claim(i,p,time,lap,r.config?.stage42);
  if(amount===null)continue;
  if(p.flight.braking&&i.type==='boost')cancelRing(p);
  r.events.push({type:'item',pilot:p.id,item:i.id,itemType:i.type,amount,time,lap:lap+1});
 }
}
function utility(r,p,i,now,curve){
 const f=p.flight,c=p.combat,q=p.projection,d=i.s-now, left=f.boost*(p.loadout?.boostSeconds??7);
 if(d<15||d>(i.sector===5?113:96)||i.readyAt>r.elapsed+d*17.55/Math.max(215,f.kph))return -Infinity;
 if(!isCell(i)&&p.itemClaimed[i.id]===p.lap)return -Infinity;
 const intended=p.routeLock||((r.course.COURSE_ID==='quarry'||r.course.PLANNED_FORK)&&p.branchPlanLap===p.lap?p.branchPlan:null);
 if(i.route!=='shared'&&intended&&intended!==i.route)return -Infinity;
 const dest=q,dx=i.lateral-dest.lateral,dy=i.vertical-dest.vertical;
 const stretch=Math.hypot(dx,dy);
 if(stretch>d*.67+7)return -Infinity;
 const targetGap=(r.pilots.length>1)?r.pilots.reduce((min,o)=>{
  if(o===p||o.finishTime!==null||o.dnf||o.combat?.ejectUntil||o.lap!==p.lap)return min;
  const s=o.progress-p.progress;return s>0?Math.min(min,s):min;
 },Infinity):Infinity;
 const oceanStart=r.course.SECTORS[5].start;
 // Wait until all four openings can be considered together; then hold the chosen approach.
 if(r.course.COURSE_ID==='bayfront'&&i.sector===5&&now<oceanStart+23)return -Infinity;
 const weights={
  boost:(i.sector===5?1.08:1.24)+(left<1.7?.22:0)+(targetGap<50?.18:0)-(curve>.24?.70:0)-(p.profile.style==='inside'?.13:0)-(i.id==='bridge-rejoin-boost'?.35:0),
  energy:left>=6.72?-Infinity:(.44+Math.min(1.30,(7-left)*.27)+(i.sector>=5?.23:0)),
  repair:!c||c.load<30?-Infinity:.36+Math.min(2,c.load/(i.sector===5?145:235))+(targetGap<32?.22:0),
  cool:!c||(!f.overheat&&f.heat<.20)?-Infinity:.38+f.heat*1.44+(f.overheat?.56:0)+(targetGap<42?.19:0),
 };
 const roleBias=i.type==='boost'&&p.profile.style==='dive'?.23:i.type==='energy'&&p.profile.style==='outside'?.22:i.type==='repair'&&p.profile.style==='balanced'?.22:0;
 const detour=stretch/Math.max(38,d)*.79+Math.max(0,d-60)*.0025;
 return weights[i.type]+roleBias-detour+(p.pacing-.5)*.19;
}
// Route intent locks one item briefly and glides back to the original racing line
// when another racer takes it. Never asks for a negative-direction turn.
export function cpuItemIntent(r,p,now,curve=0){
 if(!r.items?.length||!p.started||p.recovery.mode==='outside'||p.finishTime!==null||p.dnf||p.combat?.ejectUntil)return null;
 let m=p.itemIntent;
 if(m&&m.lap===p.lap&&m.item.s>=now-14){
  const d=m.item.s-now;
  if(m.item.readyAt>r.elapsed+Math.max(0,d)*17.55/Math.max(215,p.flight.kph)&&m.dropAt==null)m.dropAt=r.elapsed;
  const strength=m.dropAt==null?clamp((d+14)/14,0,1):clamp(1-(r.elapsed-m.dropAt)/.72,0,1);
  if(strength>0)return {item:m.item,strength};
  if(d>0)p.itemTryAt=r.elapsed+.84;
 }
 p.itemIntent=null;
 if(r.elapsed<(p.itemTryAt??0))return null;
 const ranked=r.items.map(i=>[i,utility(r,p,i,now,curve)]).sort((a,b)=>b[1]-a[1]);
 if(ranked[0]?.[1]<.61)return null;
 m=p.itemIntent={item:ranked[0][0],lap:p.lap,dropAt:null};
 return {item:m.item,strength:1};
}

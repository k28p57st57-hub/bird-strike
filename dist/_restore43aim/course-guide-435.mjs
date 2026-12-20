// Read-only guidance. Course-space positions never feed steering, aiming or camera.
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const valid=q=>q&&[q.x,q.y,q.z].every(Number.isFinite);
export function routeGuide435({sample,s,kph,gate,pilot,project,aspect=1.8,warning=false}){
 if(!Number.isFinite(s)||!valid(pilot)||typeof sample!=='function')return null;
 const velocity=clamp((Number(kph)||0)/17.55,15,38);
 const gap=gate?.s-s;
 // Follow only the active course branch. The physical checkpoint may be much
 // farther away than the immediate curve: never draw a straight line to it.
 const gateNear=valid(gate)&&gap>=4&&gap<Math.min(88,velocity*2.55+15);
 const reach=warning?clamp(velocity*.85,15,30):velocity*1.13;
 const depths=warning?[reach]:[reach,velocity*1.62,velocity*2.12];
 const candidates=depths.filter(d=>!gateNear||d<gap-7).map(d=>sample(s+d));
 const first=candidates[0]??(gateNear?gate:sample(s+reach));
 const make=(q,edgeAllowed=false)=>{
  if(!valid(q))return null;
  const u=project(q);if(!u||u.depth<=1||!Number.isFinite(u.x+u.y))return null;
  const x=clamp(u.x,.20,.80),y=clamp(u.y,.23,.70);
  // Do not report opposite/offscreen directions as an exact world position.
  const edge=x!==u.x||y!==u.y;
  if(edge&&!edgeAllowed)return null;
  const angle=edge?Math.atan2((u.x-x)*aspect,y-u.y)*180/Math.PI:0;
  return {x,y,edge,angle};
 };
 const marker=make(first,true);
 if(!marker)return null; // historical recovery arrow handles the behind-camera case
 const heightDelta=first.y-pilot.y;
 const height=Math.abs(heightDelta)>=(warning?5:9)?(heightDelta>0?'上昇':'下降'):'';
 const route=[];
 if(!warning&&!marker.edge){
  for(const q of candidates.slice(1)){
   const m=make(q);
   if(m&&[marker,...route].every(p=>Math.hypot((m.x-p.x)*aspect,m.y-p.y)>.043))route.push(m);
  }
 }
 const same=first===gate;
 const g=!warning&&gateNear?make(gate,same):null;
 const gateMark=g?{...g,height:same?height:Math.abs(gate.y-pilot.y)>=9?(gate.y>pilot.y?'上昇':'下降'):'',goal:!!gate.goal}:null;
 if(gateMark&&!same){
  for(let i=route.length-1;i>=0;i--)if(Math.hypot((route[i].x-g.x)*aspect,route[i].y-g.y)<.065)route.splice(i,1);
 }
 const merge=!!gateMark&&(same||Math.hypot((marker.x-g.x)*aspect,marker.y-g.y)<.066);
 return {marker:merge?null:{...marker,height,warning},route,gate:gateMark};
}

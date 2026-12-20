// Fictional Bayfront race props. All dimensions are arcade course-space units.
export const hasHazards36=r=>!!r.config?.race36&&r.config.hazard36!==false&&!r.config.practice26;
export const HAZARD36=Object.freeze({mine:Object.freeze({radius:2.35,deploy:.35,load:200}),net:Object.freeze({width:3.55,height:2.5,depth:.70,deploy:.32,slow:.16,rearm:.80})});
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const vec=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const size=a=>Math.sqrt(dot(a,a));
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const finite=a=>Number.isFinite(a?.x+a?.y+a?.z);
const sight=(r,a,b)=>{const hit=r.combat?.obstacles?.(a,b);return hit===false||hit==null;};
const tangent=p=>({x:Math.sin(p.yaw)*Math.cos(p.pitch),y:Math.sin(p.pitch),z:-Math.cos(p.yaw)*Math.cos(p.pitch)});
const lateral=p=>({x:Math.cos(p.yaw),y:0,z:Math.sin(p.yaw)});
const upper=(right,front)=>({x:right.y*front.z-right.z*front.y,y:right.z*front.x-right.x*front.z,z:right.x*front.y-right.y*front.x});
export const pointHazard36=(o,x,y,z)=>({x:o.x+o.right.x*x+o.up.x*y+o.front.x*z,
 y:o.y+o.right.y*x+o.up.y*y+o.front.y*z,z:o.z+o.right.z*x+o.up.z*y+o.front.z*z});
export function clearHazards36(r){r.combat?.hazards36?.clear();}
export function planHazard36(r,p,kind){
 if(!hasHazards36(r)||r.phase==='finished'||p.recovery?.mode==='outside'||!finite(p))return null;
 const def=HAZARD36[kind];if(!def)return null;
 const heading=tangent(p),offset=kind==='mine'?-4.2:12;
 const position={x:p.x+heading.x*offset,y:p.y+heading.y*offset,z:p.z+heading.z*offset};
 const length=r.course?.COURSE_LENGTH;
 const s=length?((p.progress+offset)%length+length)%length:p.progress??0;
 const route=p.routeLock??p.projection?.route??'outer';
 const track=r.course?.sampleRace?.(s,route);
 const right=track?.right??lateral(p),front=track?.normal??heading,up=track?.up??upper(right,front);
 const width=kind==='net'?Math.min(def.width,(track?.halfW??24)*.24):def.radius;
 const height=kind==='net'?Math.min(def.height,(track?.halfH??16)*.29):def.radius;
 if(width<1.45||height<1.20||!sight(r,p,position))return null;
 const q={...position,width,height,depth:def.depth??def.radius,right,up,front,s,route,kind};
 if(track){
  const rel=vec(q,track);
  if(Math.abs(dot(rel,right))+width>track.halfW-.65||Math.abs(dot(rel,up))+height>track.halfH-.65)return null;
 }
 if(kind==='net'){
  for(const x of [-width,width])for(const y of [-height,height])if(!sight(r,q,pointHazard36(q,x,y,0)))return null;
 }else if(!sight(r,q,pointHazard36(q,0,-height,0)))return null;
 return q;
}
const local=(h,p)=>{const d=vec(p,h);return [dot(d,h.right),dot(d,h.up),dot(d,h.front)];};
const inside=(h,p,extra=0)=>{
 if(h.kind==='mine')return size(vec(p,h))<=h.width+extra;
 const box=[h.width,h.height,h.depth],d=local(h,p);
 return box.every((k,i)=>Math.abs(d[i])<=k+extra);
};
function crossHazard(h,p,q){
 if(h.kind==='mine'){
  const a=vec(p,h),d=vec(q,p),A=dot(d,d),B=dot(a,d),C=dot(a,a)-h.width*h.width;
  if(C<=0)return 0;
  const disc=B*B-A*C;
  if(A<=1e-12||disc<0)return Infinity;
  const t=(-B-Math.sqrt(disc))/A;return t>=0&&t<=1?t:Infinity;
 }
 const a=local(h,p),b=local(h,q),half=[h.width,h.height,h.depth];
 let lo=0,hi=1;
 for(let i=0;i<3;i++){
  const d=b[i]-a[i],m=half[i];
  if(Math.abs(d)<1e-9){if(Math.abs(a[i])>m)return Infinity;continue;}
  const l=(-m-a[i])/d,r=(m-a[i])/d;lo=Math.max(lo,Math.min(l,r));hi=Math.min(hi,Math.max(l,r));
  if(lo>hi)return Infinity;
 }
 return lo;
}
export function placeHazard36(r,p,kind,q=planHazard36(r,p,kind)){
 if(!q)return null;
 const c=r.combat;if(!c)return null;
 const arm=r.elapsed+HAZARD36[kind].deploy;
 const deployable={...q,id:c.next++,owner:p.id,born:r.elapsed,arm,ownerClear:!inside(q,p,.30),contact:new Map()};
 const map=c.hazards36??=(new Map);
 const old=map.get(p.id);
 if(old)r.events.push({type:'hazard-replace36',pilot:p.id,source:p.id,kind:old.kind,id:old.id,point:{x:old.x,y:old.y,z:old.z},time:r.elapsed});
 map.set(p.id,deployable);
 return deployable;
}
export function settleHazards36(r,prior,finishFractions,eligible){
 const map=r.combat?.hazards36;if(!map?.size)return [];
 const t=r.elapsed,hits=[];
 for(const h of map.values()){
  const owner=r.pilots[h.owner];
  if(!owner)continue;
  if(!h.ownerClear&&!inside(h,owner,.30))h.ownerClear=true;
  if(t+1e-9<h.arm)continue;
  const possible=[];
  for(const p of r.pilots){
   const old=prior[p.id]??p;
   const end=inside(h,p,.38),stay=h.contact.get(p.id);
   if(stay&&!stay.outside&&end)continue;
   if(stay&&!stay.outside&&!end){
    // Require a clean exit; the step that leaves the volume cannot re-hit it.
    h.contact.delete(p.id);
    h.contact.set(p.id,{until:Math.max(stay.until??0,t+.80),outside:true});
    continue;
   }
   if(stay?.outside&&t<stay.until){
    if(end)h.contact.set(p.id,{until:stay.until,outside:false});
    continue;
   }
   if(stay?.outside)h.contact.delete(p.id);
   if(!eligible(p,t)||p.started===false||p.recovery?.mode==='outside'||p.id===h.owner&&!h.ownerClear)continue;
   const d2=(p.x-h.x)**2+(p.y-h.y)**2+(p.z-h.z)**2;
   if(d2>12**2||size(vec(p,old))>8||!sight(r,h,p))continue;
   const at=crossHazard(h,old,p);
   if(at<Infinity&&at<(finishFractions[p.id]??Infinity))possible.push({at,p,source:owner,h});
  }
  possible.sort((a,b)=>a.at-b.at||a.p.id-b.p.id);
  for(const entry of possible){
   hits.push(entry);
   if(h.kind==='mine'){map.delete(h.owner);break;}
   h.contact.set(entry.p.id,{until:t+HAZARD36.net.rearm});
  }
 }
 return hits;
}
export function watchedHazards36(r,p,max=30){
 const map=r.combat?.hazards36;if(!map?.size)return [];
 const heading=tangent(p),arr=[];
 for(const h of map.values()){
  const d=vec(h,p),dist=size(d);
  if(dist>max||dist<.15||dot(d,heading)<dist*.60||!sight(r,p,h))continue;
  arr.push({h,dist,delta:d});
 }
 return arr.sort((a,b)=>a.dist-b.dist);
}
export function avoidHazard36(r,p,aim,lane,high,style){
 const q=p.projection;
 if(!hasHazards36(r)||!q||Math.abs(q.lateral)>aim.halfW*.72)return null;
 const echo=r.config?.stage42&&p.loadout?.packId==='kiwi', look=echo?Math.min(58,31+.9*Math.max(5,p.kph/17.55)):31;
 for(const {h,dist,delta} of watchedHazards36(r,p,look)){
  // Closed-off lanes, hard turns, or a racer opting for the short line can still be hit.
  if(((h.id*173+p.id*349)%100)/100>.35+style.evade*.54||Math.abs(dot(delta,q.up??h.up))>h.height+2.7)continue;
  const across=dot(delta,q.right??h.right),target=q.lateral+across,planned=(q.lateral+lane)*.50;
  if(Math.abs(across)>h.width+2.2&&Math.abs(planned-target)>h.width+1.8)continue;
  const edge=aim.halfW*.63, pad=h.width+2.25, a=target-pad,b=target+pad;
  const cl=clamp(a,-edge,edge),cr=clamp(b,-edge,edge);
  if(Math.abs(cl-target)<h.width+.85&&Math.abs(cr-target)<h.width+.85)continue;
  const choose=Math.abs(cl-target)<h.width+.85?cr:Math.abs(cr-target)<h.width+.85?cl:Math.abs(lane-cl)<=Math.abs(lane-cr)?cl:cr;
  return {lane:lane+(choose-lane)*clamp((look+3-dist)/17,.27,.84),high};
 }
 return null;
}

// This course only appears in free race and never enters a saved GP roster.
const V=(x,y,z)=>({x,y,z});
const sub=(a,b)=>V(a.x-b.x,a.y-b.y,a.z-b.z);
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cross=(a,b)=>V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
const len=(p)=>Math.hypot(p.x,p.y,p.z);
const unit=(p)=>{const n=len(p)||1;return V(p.x/n,p.y/n,p.z/n)};
const ease=t=>(t=clamp(t,0,1),t*t*t*(10+t*(-15+6*t)));
const TAU=2*Math.PI,N=1000;
// Closed, vertically separated figure-eight. Chord-space Hermite tangents
// retain a continuous start-line heading and a gently graded bridge approach.
export const COURSE_ID='mirrorLake441', COURSE_NAME='ミラーレイク・リレー', CUP_NAME='MIRROR LAKE RELAY';
export const SOLID_SCENERY=true, RECORD_REVISION='lake441';
export const COURSE_WIDTH=76, COURSE_HEIGHT=40, GATE_TOLERANCE=1.10;
export const PLANNED_FORK=true;
const pts=[
 [0,24,100],[0,20,-12],[0,17,-124],[31,30,-208],[112,49,-237],
 [191,66,-182],[196,75,-108],[139,78,-59],[78,79,-31],[0,83,-12],
 [-93,85,8],[-160,76,61],[-169,60,142],[-118,46,200],[-49,31,214],
 [-9,26,178],[0,25,137]
].map(p=>V(...p));
function center(t){
 const i=Math.floor(t),a=t-i,get=j=>pts[(j+pts.length)%pts.length];
 const l=get(i-1),p=get(i),q=get(i+1),r=get(i+2),len0=len(sub(p,l)),len1=len(sub(q,p)),len2=len(sub(r,q));
 const mix=(k)=>((2*a-3)*a*a+1)*p[k]+((-2*a+3)*a*a)*q[k]+(((a-2)*a+1)*a)*(q[k]-l[k])*len1/(len0+len1)+(a-1)*a*a*(r[k]-p[k])*len1/(len1+len2);
 return V(mix('x'),mix('y'),mix('z'));
}
const positions=[],distances=[];
for(let i=0;i<=N;i++){
 const p=center(i/N*pts.length);
 distances.push(i?distances.at(-1)+len(sub(p,positions.at(-1))):0);
 positions.push(p);
}
export const COURSE_LENGTH=distances.at(-1);
const markers=[0,.18,.38,.55,.76,.92,1];
const labels=[
 ['湖上滑走','観測列の間を北へ'],
 ['大皿の上昇旋回','低い内側が最短 ／ 高い外側にセル'],
 ['受信塔の切り返し','塔の先で次の出口へ'],
 ['保守橋の立体交差','A 橋上・短い ／ B 上昇・加速'],
 ['外周の下降旋回','合流後に進路を作って降下'],
 ['決着ストレート','格子のゴールへ'],
];
export const SECTORS=Object.freeze(labels.map(([name,guide],i)=>Object.freeze({index:i,name,guide,start:markers[i]*COURSE_LENGTH,end:markers[i+1]*COURSE_LENGTH})));
const fork=SECTORS[3],span=fork.end-fork.start;
export const BRIDGE_SPLIT=Object.freeze({
 start:fork.start,choose:fork.start+span*.26,dividerStart:fork.start+span*.39,dividerEnd:fork.start+span*.66,end:fork.end,
 innerLabel:'低空／最短',outerLabel:'高空／加速',innerName:'橋上 A',outerName:'上昇 B',
});
export const COURSE_CUES=Object.freeze({sExit:SECTORS[4].start,climb:SECTORS[3].start,diveLook:SECTORS[1].start-14,dive:SECTORS[1].start,pullUp:SECTORS[2].end});
const wrap=s=>s>=0&&s<COURSE_LENGTH?s:((s%COURSE_LENGTH)+COURSE_LENGTH)%COURSE_LENGTH;
function base(s){
 s=wrap(s);let lo=0,hi=N;
 while(lo+1<hi){const i=(lo+hi)>>1;if(distances[i]>s)hi=i;else lo=i;}
 const a=positions[lo],b=positions[hi],t=(s-distances[lo])/(distances[hi]-distances[lo]);
 return V(lerp(a.x,b.x,t),lerp(a.y,b.y,t),lerp(a.z,b.z,t));
}
const diverge=t=>ease(t/.39)*ease((1-t)/.41);
function locate(s,route){
 const n=wrap(s),p=base(n),t=(n-fork.start)/span;
 if(t<=0||t>=1)return p;
 const d=sub(base(n+1.3),base(n-1.3)),r=unit(V(-d.z,0,d.x)),b=diverge(t),inner=route==='inner';
 return V(p.x+r.x*(inner?-10:9)*b,p.y+(inner?0:21)*b,p.z+r.z*(inner?-10:9)*b);
}
export function sampleRace(s,route='outer'){
 const n=wrap(s),side=route==='inner'?'inner':'outer';
 let i=0;while(i<SECTORS.length-1&&n>=SECTORS[i].end)i++;
 const sec=SECTORS[i],t=(n-sec.start)/(sec.end-sec.start),b=ease(t);
 const p=locate(n,side),normal=unit(sub(locate(n+1.1,side),locate(n-1.1,side)));
 const right=unit(V(-normal.z,0,normal.x)),up=unit(cross(right,normal));
 const hw=[33,32,24,25,26,30,33],hh=[14,14,18,19,18,16,14];
 const halfW=lerp(hw[i],hw[i+1],b),halfH=lerp(hh[i],hh[i+1],b);
 return {...p,s,fx:normal.x,fz:normal.z,normal,right,up,halfW,halfH,sector:i,route:i===3?side:'shared',guide:sec.guide};
}
const marks=[...SECTORS.slice(1).map(q=>({s:q.start,sector:q.index})),{s:COURSE_LENGTH,sector:0,goal:true}];
export const RACE_GATES=Object.freeze(marks.map((p,index)=>Object.freeze({...sampleRace(p.s),...p,index,goal:!!p.goal,name:p.goal?'スタート／ゴール':labels[p.sector][0]})));
export function gateRaceDepth(g,p){return dot(sub(p,g),g.normal);}
export function sweptRaceGate(g,a,b){
 const d=gateRaceDepth(g,a),e=gateRaceDepth(g,b);
 if(d>1e-9||e<-1e-9||e-d<1e-9)return null;
 const fraction=clamp(-d/(e-d),0,1);
 const q=sub(V(lerp(a.x,b.x,fraction),lerp(a.y,b.y,fraction),lerp(a.z,b.z,fraction)),g);
 const lateral=dot(q,g.right),vertical=dot(q,g.up);
 return {fraction,lateral,vertical,nominal:Math.abs(lateral)<=g.halfW+1e-8&&Math.abs(vertical)<=g.halfH+1e-8,
  inside:Math.abs(lateral)<=g.halfW*GATE_TOLERANCE+1e-8&&Math.abs(vertical)<=g.halfH*GATE_TOLERANCE+1e-8};
}
const projectionGrids=RACE_GATES.map((g,i)=>Object.fromEntries((i===3?['outer','inner']:['outer']).map(route=>{
 const start=i?RACE_GATES[i-1].s:0, end=g.s, n=Math.ceil((end-start)/4.25), out=[];
 let a=start,p=locate(a,route);
 for(let j=1;j<=n;j++){
  const b=lerp(start,end,j/n),q=locate(b,route),d=sub(q,p);
  out.push({a,b,p,d,inv:1/(dot(d,d)||1)});a=b;p=q;
 }
 return [route,out];
})));
export function projectRace(point,index=0,route='auto',window=null){
 const i=clamp(Math.trunc(index)||0,0,RACE_GATES.length-1),from=i?RACE_GATES[i-1].s:0,to=RACE_GATES[i].s;
 const lo=Number.isFinite(window?.low)?clamp(window.low,from,to):from,hi=Number.isFinite(window?.high)?clamp(window.high,lo,to):to;
 let s=lo,best=Infinity,side='outer';
 const use=i===3?(route==='auto'?['outer','inner']:[route==='inner'?'inner':'outer']):['outer'];
 for(const branch of use)for(const {a,b,p,d,inv} of projectionGrids[i][branch]){
  if(b<lo||a>hi)continue;
  const dx=point.x-p.x,dy=point.y-p.y,dz=point.z-p.z;
  const t=clamp((dx*d.x+dy*d.y+dz*d.z)*inv,Math.max(0,(lo-a)/(b-a)),Math.min(1,(hi-a)/(b-a)));
  const err=(dx-d.x*t)**2+(dy-d.y*t)**2+(dz-d.z*t)**2;
  if(err<best){s=lerp(a,b,t);side=branch;best=err;}
 }
 const f=sampleRace(s,side),d=sub(point,f),lateral=dot(d,f.right),vertical=dot(d,f.up);
 return {...f,lateral,vertical,offset:{lateral,vertical},progress:clamp((s-from)/(to-from),0,1),distance:Math.sqrt(best)};
}
const arcLength=route=>{
 let l=0,a=locate(fork.start,route);
 for(let i=1;i<=180;i++){const b=locate(fork.start+span*i/180,route);l+=len(sub(b,a));a=b;}
 return l;
};
export const ROUTE_LENGTHS=Object.freeze({inner:arcLength('inner'),outer:arcLength('outer')});
export const ITEM_SLOTS=Object.freeze([
 ['ml-bank-cell','energy',1,.60,-17,8,5.0],
 ['ml-tower-cool','cool',2,.60,5,1,0,6.6,4.8],
 ['ml-over-boost','boost',3,.55,0,0,7.5,7.5,7.5,'outer'],
 ['ml-dish-repair','repair',4,.57,12,-4,4.0],
 ['ml-final-cell','energy',5,.25,-12,0,4.1],
]);
// The deck sits between the lower lane and the bridge flight lane. This one
// fixed AABB is shared by racing, rendering, camera and combat occlusion.
export const DECK441=Object.freeze({x:0,y:50,z:-12,w:56,h:5,d:93});
export function raceObstacle441(a,b){
 const o=DECK441;
 const lo=[o.x-o.w/2,o.y-o.h/2,o.z-o.d/2],hi=[o.x+o.w/2,o.y+o.h/2,o.z+o.d/2];
 let enter=0,leave=1,i=0;
 for(const k of ['x','y','z']){
  const d=b[k]-a[k];
  if(Math.abs(d)<1e-9){if(a[k]<lo[i]||a[k]>hi[i])return; }
  else{const p=(lo[i]-a[k])/d,q=(hi[i]-a[k])/d;
   enter=Math.max(enter,Math.min(p,q));leave=Math.min(leave,Math.max(p,q));if(leave<enter)return;
  }
  i++;
 }
 return enter;
}

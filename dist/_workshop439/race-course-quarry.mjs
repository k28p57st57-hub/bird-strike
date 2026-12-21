// CROWN CUP: independent arcade track. s is shared scoring distance: each fork
// uses its physical arc length, remapped onto the same start–merge interval.
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const v=(x,y,z)=>({x,y,z});
const sum=(a,b)=>v(a.x+b.x,a.y+b.y,a.z+b.z),sub=(a,b)=>v(a.x-b.x,a.y-b.y,a.z-b.z);
const mul=(a,s)=>v(a.x*s,a.y*s,a.z*s),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const length=a=>Math.hypot(a.x,a.y,a.z),norm=a=>mul(a,1/Math.max(1e-9,length(a)));
const cross=(a,b)=>v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t));
const mix=(a,b,t)=>a+(b-a)*t;
export const COURSE_ID='quarry', COURSE_NAME='クラウン・クォーリー', CUP_NAME='CROWN CUP';
export const SOLID_SCENERY=true;
export const COURSE_WIDTH=66, COURSE_HEIGHT=42, GATE_TOLERANCE=1.10;
// Common route sections use explicit tangent directions. This guarantees the
// same approach headings on either side of the seam and both branch joins.
const raw=[
 [0,90,0, 0,0,1],
 [0,89,127, .15,-.26,1],
 [39,25,257, .55,-.06,1],
 [145,25,375, 1,.03,.35],
 [314,62,228, -.23,.14,-1],
 [284,80,103, -.06,.09,-1],
 [255,92,-73, -.37,.05,-1],
 [89,93,-160, -1,0,.28],
 [16,91,-94, -.25,0,1],
].map(([x,y,z,dx,dy,dz])=>[v(x,y,z),norm(v(dx,dy,dz))]);
const [a,b,c,d,e,f,g,h,i]=raw;
const splitRoutes={
 inner:[d,[v(220,32,373),norm(v(.85,.17,-.58))],[v(243,44,324),norm(v(.65,.19,-1))],[v(291,54,309),norm(v(.67,.15,-.74))],[v(301,57,267),norm(v(.25,.12,-1))],e],
 outer:[d,[v(205,28,401),norm(v(1,.11,.13))],[v(268,38,387),norm(v(.79,.12,-.77))],[v(316,50,328),norm(v(.24,.16,-1))],[v(327,57,276),norm(v(-.12,.10,-1))],e],
};
function curve(p,da,q,db,t){
 const t2=t*t,t3=t2*t;
 return v(p.x*(2*t3-3*t2+1)+da.x*(t3-2*t2+t)+q.x*(-2*t3+3*t2)+db.x*(t3-t2),
          p.y*(2*t3-3*t2+1)+da.y*(t3-2*t2+t)+q.y*(-2*t3+3*t2)+db.y*(t3-t2),
          p.z*(2*t3-3*t2+1)+da.z*(t3-2*t2+t)+q.z*(-2*t3+3*t2)+db.z*(t3-t2));
}
function arc(knots){
 let l=0; const ps=[knots[0][0]],ss=[0];
 for(let k=0;k<knots.length-1;k++){
  const [p,dir1]=knots[k], [q,dir2]=knots[k+1], chord=length(sub(q,p)), t0=mul(dir1,chord),t1=mul(dir2,chord);
  for(let j=1;j<=64;j++){const out=curve(p,t0,q,t1,j/64);l+=length(sub(out,ps.at(-1)));ps.push(out);ss.push(l);}
 }
 return {ps,ss,l};
}
const branchArcs={inner:arc(splitRoutes.inner),outer:arc(splitRoutes.outer)};
export const ROUTE_LENGTHS=Object.freeze({inner:branchArcs.inner.l,outer:branchArcs.outer.l});
const lines=[[a,b],[b,c],[c,d],null,[e,f],[f,g],[g,h],[h,i,a]].map(x=>x?arc(x):branchArcs.outer);
const names=['クラウン・テラス','ドロップ・ゲート','クォーリー・ベイスン','ダブル・ベンチ','リフト・ランプ','スカイ・コンベヤ','ハイ・ウォール','フィニッシュ・アプローチ'];
const guides=['水平で加速','先の灯りへ降下','左右から追い抜く','短距離／旋回 ・ 外周／加速','明るい上り口へ','水平で加速','岩壁を回り込む','ゴールへ再加速'];
let total=0;
export const SECTORS=Object.freeze(names.map((name,index)=>{
 const start=total;total+=lines[index].l;
 return Object.freeze({index,name,guide:guides[index],start,end:total});
}));
export const COURSE_LENGTH=total;
const fork=SECTORS[3], splitSpan=fork.end-fork.start;
export const BRIDGE_SPLIT=Object.freeze({start:fork.start,choose:fork.start+splitSpan*.22,
 dividerStart:fork.start+splitSpan*.23,dividerEnd:fork.start+splitSpan*.80,end:fork.end,
 innerLabel:'短距離／旋回',outerLabel:'外周／加速',innerName:'インナー・カット',outerName:'アウトサイド・リッジ'});
export const COURSE_CUES=Object.freeze({sExit:SECTORS[4].end,climb:SECTORS[4].start+10,
 diveLook:SECTORS[0].end-12,dive:SECTORS[1].start+14,pullUp:SECTORS[1].end-19});
const wrap=s=>s>=0&&s<total?s:((s%total)+total)%total;
function whichSector(n){let i=0;while(i<7&&n>=SECTORS[i].end)i++;return i;}
function location(s,route){
 const n=wrap(s),idx=whichSector(n),sector=SECTORS[idx],line=idx===3?(branchArcs[route]??branchArcs.outer):lines[idx];
 const d=(n-sector.start)*line.l/(sector.end-sector.start);
 const {ps,ss}=line;let lo=0,hi=ss.length-1;
 while(lo+1<hi){const m=(lo+hi)>>1;if(ss[m]>d)hi=m;else lo=m;}
 const ratio=clamp((d-ss[lo])/(ss[hi]-ss[lo]),0,1);
 return sum(ps[lo],mul(sub(ps[hi],ps[lo]),ratio));
}
export function sampleRace(s,route='outer'){
 const n=wrap(s),idx=whichSector(n),side=route==='inner'?'inner':'outer';
 const p=location(n,side), dir=norm(sub(location(n+1.2,side),location(n-1.2,side)));
 const right=norm(v(-dir.z,0,dir.x)),up=norm(cross(right,dir));
 const t=(n-fork.start)/splitSpan;
 const pin=smooth(t/.23)*smooth((1-t)/.27);
 const apron=smooth((t-.45)/.11)*smooth((.81-t)/.09);
 const halfW=idx===3?mix(34,side==='inner'?18+7*apron:27,pin):idx===0?34:idx===1?34:idx===2?34:idx>=4?34:33;
 // A common lower boundary at the basin keeps the visibly open part flyable
 // without letting the flight-floor clamp put a racer outside the course.
 const heightBlend=smooth((p.y-36)/29);
 const halfH=idx===3?mix(mix(18.5,22,heightBlend),side==='inner'?13.8:17.5,pin):mix(18.5,22,heightBlend);
 return {...p,s,fx:dir.x,fz:dir.z,normal:dir,right,up,halfW,halfH,sector:idx,
  route:idx===3?side:'shared',guide:guides[idx]};
}
const points=[...SECTORS.slice(1).map(q=>({s:q.start,sector:q.index})),{s:total,sector:0,goal:true}];
export const RACE_GATES=Object.freeze(points.map((p,index)=>Object.freeze({...sampleRace(p.s),
 ...p,index,goal:!!p.goal,name:p.goal?'スタート／ゴール':names[p.sector]})));
export function gateRaceDepth(g,p){return dot(sub(p,g),g.normal);}
export function sweptRaceGate(g,a,b){
 const d=gateRaceDepth(g,a),e=gateRaceDepth(g,b);
 if(d>1e-9||e<-1e-9||e-d<1e-9)return null;
 const fraction=clamp(-d/(e-d),0,1),delta=sub(sum(a,mul(sub(b,a),fraction)),g);
 const lateral=dot(delta,g.right),vertical=dot(delta,g.up);
 const nominal=Math.abs(lateral)<=g.halfW+1e-8&&Math.abs(vertical)<=g.halfH+1e-8;
 return {fraction,lateral,vertical,nominal,inside:Math.abs(lateral)<=g.halfW*GATE_TOLERANCE+1e-8&&Math.abs(vertical)<=g.halfH*GATE_TOLERANCE+1e-8};
}
// A projection interval never crosses a required gate. Sample short chords
// ahead of time, and refine adjacent chords along the same flight trace.
const projections=RACE_GATES.map((gate,i)=>Object.fromEntries((i===3?['outer','inner']:['outer']).map(route=>{
 const a=i?RACE_GATES[i-1].s:0,b=gate.s,n=Math.ceil((b-a)/5.5),lines=[];
 let s0=a,p0=location(a,route);
 for(let j=1;j<=n;j++){
  const s1=mix(a,b,j/n),p1=location(s1,route),delta=sub(p1,p0);
  lines.push({p0,delta,inv:1/Math.max(1e-8,dot(delta,delta)),s0,s1});s0=s1;p0=p1;
 }
 return [route,lines];
})));
export function projectRace(p,gateIndex=0,route='auto',window=null){
 const i=clamp(Math.trunc(gateIndex)||0,0,RACE_GATES.length-1),from=i?RACE_GATES[i-1].s:0,to=RACE_GATES[i].s;
 const low=Number.isFinite(window?.low)?clamp(window.low,from,to):from, high=Number.isFinite(window?.high)?clamp(window.high,low,to):to;
 let best=Infinity,s=low,which='outer';
 const available=projections[i];
 const routes=i===3?(route==='auto'?['outer','inner']:[route==='inner'?'inner':'outer']):['outer'];
 for(const r of routes)for(const seg of available[r]){
  const {p0,delta,inv,s0,s1}=seg;
  if(s1<low||s0>high)continue;
  const dx=p.x-p0.x,dy=p.y-p0.y,dz=p.z-p0.z;
  const f=clamp((dx*delta.x+dy*delta.y+dz*delta.z)*inv,Math.max(0,(low-s0)/(s1-s0)),Math.min(1,(high-s0)/(s1-s0)));
  const x=dx-delta.x*f,y=dy-delta.y*f,z=dz-delta.z*f,dist=x*x+y*y+z*z;
  if(dist<best){best=dist;s=mix(s0,s1,f);which=r;}
 }
 const g=sampleRace(s,which),delta=sub(p,g),lateral=dot(delta,g.right),vertical=dot(delta,g.up);
 return {...g,lateral,vertical,offset:{lateral,vertical},progress:clamp((s-from)/(to-from),0,1),distance:Math.sqrt(best)};
}
export const ITEM_SLOTS=Object.freeze([
 ['cq-terrace-boost','boost',0,.67,0,-2,7.4],
 ['cq-drop-boost','boost',1,.54,-4,-4,7.8],
 ['cq-basin-cool','cool',2,.46,0,-1,0,7.4,4.9],
 ['cq-basin-repair','repair',2,.69,-16,3,4.2],
 ['cq-ridge-energy','energy',3,.46,-4,0,4.5,0,0,'outer'],
 ['cq-ridge-boost','boost',3,.66,-3,0,7.6,0,0,'outer'],
 ['cq-sky-energy','energy',5,.45,10,3,4.4],
]);

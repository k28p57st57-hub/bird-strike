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
export const COURSE_ID='verdant', COURSE_NAME='ヴァーダント・クラウン', CUP_NAME='VERDANT CROWN';
export const SOLID_SCENERY=true, RECORD_REVISION='crown42';
export const COURSE_WIDTH=68, COURSE_HEIGHT=46, GATE_TOLERANCE=1.10;
export const PLANNED_FORK=true;
function center(t){
 // Broad sweeping track; a smooth local oscillation creates a visible S in C.
 const b=(t/TAU-.308)/.155;
 const weave=Math.abs(b)<1?12.5*(1-b*b)**3*Math.sin(b*4.1):0;
 const rr=1+.038*Math.sin(t*3-.47)+weave/224;
 return V(241*rr*Math.cos(t)+21*Math.sin(t),149+27*Math.sin(t-.30)+10*Math.sin(2*t+.72),220*rr*Math.sin(t));
}
const positions=[],distances=[];
for(let i=0;i<=N;i++){
 const p=center(i/N*TAU);
 distances.push(i?distances.at(-1)+len(sub(p,positions.at(-1))):0);
 positions.push(p);
}
export const COURSE_LENGTH=distances.at(-1);
const markers=[0,.12,.235,.400,.551,.661,.839,1]; // normalized official stations
const labels=[
 ['レース・ガーデン','広場を抜けて加速'],
 ['ガラスアーク','左右の導光板に沿って徐々に内側へ'],
 ['温室の連続回廊','先の導光板を見て切り返す'],
 ['保存デッキ','A 内周・最短 ／ B 外周・セル'],
 ['樹冠の合流','前走との間隔を見て合流'],
 ['大樹の外周','制動と上昇を使い分ける'],
 ['展望ストレート','ゴールへ再加速'],
];
export const SECTORS=Object.freeze(labels.map(([name,guide],i)=>Object.freeze({index:i,name,guide,start:markers[i]*COURSE_LENGTH,end:markers[i+1]*COURSE_LENGTH})));
const fork=SECTORS[3],span=fork.end-fork.start;
export const BRIDGE_SPLIT=Object.freeze({
 start:fork.start,choose:fork.start+span*.26,dividerStart:fork.start+span*.39,dividerEnd:fork.start+span*.66,end:fork.end,
 innerLabel:'内周／最短',outerLabel:'外周／セル',innerName:'保存デッキ A',outerName:'保存デッキ B',
});
export const COURSE_CUES=Object.freeze({sExit:SECTORS[5].start,climb:SECTORS[6].start,diveLook:SECTORS[1].start-14,dive:SECTORS[1].start,pullUp:SECTORS[2].end});
const wrap=s=>s>=0&&s<COURSE_LENGTH?s:((s%COURSE_LENGTH)+COURSE_LENGTH)%COURSE_LENGTH;
function base(s){
 s=wrap(s);let lo=0,hi=N;
 while(lo+1<hi){const i=(lo+hi)>>1;if(distances[i]>s)hi=i;else lo=i;}
 const a=positions[lo],b=positions[hi],t=(s-distances[lo])/(distances[hi]-distances[lo]);
 return V(lerp(a.x,b.x,t),lerp(a.y,b.y,t),lerp(a.z,b.z,t));
}
const diverge=(t)=>ease(t/.47)*ease((1-t)/.46);
function locate(s,route){
 const n=wrap(s),p=base(n),t=(n-fork.start)/span;
 if(t<=0||t>=1)return p;
 const d=sub(base(n+1.3),base(n-1.3)), r=unit(V(-d.z,0,d.x));
 const inner=route==='inner', displacement=(inner?15.5:-23)*diverge(t);
 return V(p.x+r.x*displacement,p.y+(inner?.6:3.6)*diverge(t),p.z+r.z*displacement);
}
export function sampleRace(s,route='outer'){
 const n=wrap(s),side=route==='inner'?'inner':'outer';
 let i=0;while(i<6&&n>=SECTORS[i].end)i++;
 const sec=SECTORS[i],t=(n-sec.start)/(sec.end-sec.start),b=ease(t);
 const p=locate(n,side),normal=unit(sub(locate(n+1.25,side),locate(n-1.25,side)));
 const right=unit(V(-normal.z,0,normal.x)),up=unit(cross(right,normal));
 const narrow=16.5;
 const halfW=[32,lerp(32,17,b),lerp(17,narrow,b),lerp(narrow,17,b)+(side==='outer'?4.2:-1.7)*diverge(t),lerp(17,19,b),lerp(19,26,b),lerp(26,32,b)][i];
 const halfH=[22,lerp(22,14.5,b),lerp(14.5,13,b),lerp(13,14,b)+(side==='outer'?2.45:-.35)*diverge(t),lerp(14,15.5,b),lerp(15.5,19,b),lerp(19,22,b)][i];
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
 ['vc-grid-energy','energy',0,.64,-10,2,4.1],
 ['vc-approach-cool','cool',1,.42,7,1,0,6.5,4.7],
 ['vc-outer-energy','energy',3,.52,-2,1,4.8,0,0,'outer'],
 ['vc-canopy-repair','repair',4,.70,8,1,3.6],
 ['vc-tree-energy','energy',5,.40,-11,3,4.2],
 ['vc-home-boost','boost',6,.64,3,-3,7.4],
]);

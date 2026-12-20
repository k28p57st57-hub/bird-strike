// Lumina: smooth, single-loop route. Samples are spaced by global arc length.
// A periodic cubic B-spline provides continuous tangent and curvature through
// the seam as well as the alternating-radius arcs.
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const V=(x,y,z)=>({x,y,z});
const sub=(a,b)=>V(a.x-b.x,a.y-b.y,a.z-b.z),mix=(a,b,t)=>a+(b-a)*t;
const len=a=>Math.hypot(a.x,a.y,a.z),unit=a=>{const l=len(a)||1;return V(a.x/l,a.y/l,a.z/l);};
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cross=(a,b)=>V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
export const COURSE_ID='lumina', COURSE_NAME='ルミナ・セントラル', CUP_NAME='LUMINA CUP';
export const SOLID_SCENERY=true, RECORD_REVISION='city39';
export const COURSE_WIDTH=82, COURSE_HEIGHT=44, GATE_TOLERANCE=1.10;
export const BRIDGE_SPLIT=null;
const knots=[
 [0,97,0],[-1,98,111],[8,103,238],[60,109,349],[162,112,419],[270,111,423],
 [386,108,375],[444,104,300],[396,105,199],[423,101,106],[473,95,21],
 [430,91,-76],[310,88,-131],[167,92,-143],[44,94,-107],[0,96,-54],
];
const N=knots.length;
const pick=i=>knots[(i+N)%N];
function spline(i,t){
 const [a,b,c,d]=[pick(i-1),pick(i),pick(i+1),pick(i+2)];
 const s=t*t,u=s*t;
 const p=(1-3*t+3*s-u)/6,q=(4-6*s+3*u)/6,r=(1+3*t+3*s-3*u)/6,w=u/6;
 return V(a[0]*p+b[0]*q+c[0]*r+d[0]*w,a[1]*p+b[1]*q+c[1]*r+d[1]*w,a[2]*p+b[2]*q+c[2]*r+d[2]*w);
}
const track=[spline(0,0)],station=[0];
for(let j=0;j<N;j++)for(let k=1;k<=48;k++){
 const p=spline(j,k/48),last=track.at(-1);
 track.push(p);station.push(station.at(-1)+len(sub(p,last)));
}
export const COURSE_LENGTH=station.at(-1);
const fractions=[0,.14,.32,.45,.60,.72,.88,1];
const labels=[
 ['スカイターミナル','前方へ加速'],
 ['オーバルアーク','弧に沿って旋回'],
 ['シビック・リーチ','先のゲートへ'],
 ['スカイブリッジ・S','カーブの出口を先読み'],
 ['テラス・スリップ','先のラインへ降下'],
 ['グランド・アーク','旋回しながら上昇'],
 ['フィニッシュ・ストリート','ゴールへ再加速'],
];
export const SECTORS=Object.freeze(labels.map(([name,guide],index)=>Object.freeze({index,name,guide,
 start:fractions[index]*COURSE_LENGTH,end:fractions[index+1]*COURSE_LENGTH})));
export const COURSE_CUES=Object.freeze({sExit:SECTORS[3].end,climb:SECTORS[5].start,diveLook:SECTORS[4].start-12,dive:SECTORS[4].start,pullUp:SECTORS[4].end});
const wrap=s=>s>=0&&s<COURSE_LENGTH?s:((s%COURSE_LENGTH)+COURSE_LENGTH)%COURSE_LENGTH;
const indexAt=n=>{let i=0;while(i<6&&n>=SECTORS[i].end)i++;return i;};
function xyz(s){
 const d=wrap(s);let lo=0,hi=station.length-1;
 while(lo+1<hi){const middle=(lo+hi)>>1;if(station[middle]>d)hi=middle;else lo=middle;}
 const f=(d-station[lo])/(station[hi]-station[lo]),a=track[lo],b=track[hi];
 return V(mix(a.x,b.x,f),mix(a.y,b.y,f),mix(a.z,b.z,f));
}
export function sampleRace(s){
 const n=wrap(s),idx=indexAt(n),p=xyz(n);
 const dir=unit(sub(xyz(n+1.1),xyz(n-1.1))),right=unit(V(-dir.z,0,dir.x)),up=unit(cross(right,dir));
 // Soft spatial variations rather than instant boundary jumps at gates.
 const t=n/COURSE_LENGTH;
 // Only the inhabited canyons narrow; the turn and plaza retain the full arena.
 const squeeze=center=>{const x=clamp(1-Math.abs(t-center)/.084,0,1);return x*x*(3-2*x);};
 const halfW=40.5+1.20*Math.sin(t*2*Math.PI)-11.4*squeeze(.497)-9.0*squeeze(.654);
 const halfH=21.2+1.1*Math.cos((t+.13)*2*Math.PI);
 return {...p,s,fx:dir.x,fz:dir.z,normal:dir,right,up,halfW,halfH,sector:idx,route:'shared',guide:labels[idx][1]};
}
const gates=[...SECTORS.slice(1).map(q=>({s:q.start,sector:q.index})),{s:COURSE_LENGTH,sector:0,goal:true}];
export const RACE_GATES=Object.freeze(gates.map((p,index)=>Object.freeze({...sampleRace(p.s),...p,index,goal:!!p.goal,name:p.goal?'スタート／ゴール':labels[p.sector][0]})));
export function gateRaceDepth(g,p){return dot(sub(p,g),g.normal);}
export function sweptRaceGate(g,a,b){
 const d=gateRaceDepth(g,a),e=gateRaceDepth(g,b);
 if(d>1e-9||e<-1e-9||e-d<1e-9)return null;
 const fraction=clamp(-d/(e-d),0,1),w=V(mix(a.x,b.x,fraction),mix(a.y,b.y,fraction),mix(a.z,b.z,fraction)),delta=sub(w,g);
 const lateral=dot(delta,g.right),vertical=dot(delta,g.up);
 const nominal=Math.abs(lateral)<=g.halfW+1e-8&&Math.abs(vertical)<=g.halfH+1e-8;
 return {fraction,lateral,vertical,nominal,inside:Math.abs(lateral)<=g.halfW*GATE_TOLERANCE+1e-8&&Math.abs(vertical)<=g.halfH*GATE_TOLERANCE+1e-8};
}
// The requested current checkpoint bounds every projection, so a nearby
// neighbouring leg can never take progress from the forward section.
const segments=RACE_GATES.map((gate,i)=>{
 const a=i?RACE_GATES[i-1].s:0,b=gate.s,n=Math.ceil((b-a)/4.5),out=[];
 let s0=a,p0=xyz(a);
 for(let j=1;j<=n;j++){
  const s1=mix(a,b,j/n),p1=xyz(s1),v=sub(p1,p0);
  out.push({p0,v,inv:1/(dot(v,v)||1),s0,s1});s0=s1;p0=p1;
 }
 return out;
});
export function projectRace(p,gateIndex=0,_route='auto',window=null){
 const i=clamp(Math.trunc(gateIndex)||0,0,RACE_GATES.length-1),from=i?RACE_GATES[i-1].s:0,to=RACE_GATES[i].s;
 const low=Number.isFinite(window?.low)?clamp(window.low,from,to):from,high=Number.isFinite(window?.high)?clamp(window.high,low,to):to;
 let best=Infinity,s=low;
 for(const {p0,v,inv,s0,s1} of segments[i]){
  if(s1<low||s0>high)continue;
  const x=p.x-p0.x,y=p.y-p0.y,z=p.z-p0.z,ds=s1-s0;
  const t=clamp((x*v.x+y*v.y+z*v.z)*inv,Math.max(0,(low-s0)/ds),Math.min(1,(high-s0)/ds));
  const d=(x-v.x*t)**2+(y-v.y*t)**2+(z-v.z*t)**2;
  if(d<best){best=d;s=mix(s0,s1,t);}
 }
 const g=sampleRace(s),d=sub(p,g),lateral=dot(d,g.right),vertical=dot(d,g.up);
 return {...g,lateral,vertical,offset:{lateral,vertical},progress:clamp((s-from)/(to-from),0,1),distance:Math.sqrt(best)};
}
export const ITEM_SLOTS=Object.freeze([
 ['lc-terminal-boost','boost',0,.60,-12,-2,7.4],
 ['lc-arc-energy','energy',1,.64,14,6,4.3],
 ['lc-civic-cool','cool',2,.40,-17,2,0,7.4,4.9],
 ['lc-civic-boost','boost',2,.64,13,-2,7.8],
 ['lc-sky-repair','repair',3,.53,-11,3,4.5],
 ['lc-terrace-energy','energy',4,.36,16,6,4.6],
 ['lc-exit-boost','boost',6,.43,-12,2,7.4],
]);

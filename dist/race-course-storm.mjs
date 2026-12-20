// Original 3D circuit: one continuous ribbon wraps two unequal lobes. The
// one shared plan position is two disjoint vertical volumes, never a fork.
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const V=(x,y,z)=>({x,y,z});
const sub=(a,b)=>V(a.x-b.x,a.y-b.y,a.z-b.z),mix=(a,b,t)=>a+(b-a)*t;
const len=a=>Math.hypot(a.x,a.y,a.z),unit=a=>{const l=len(a)||1;return V(a.x/l,a.y/l,a.z/l);};
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cross=(a,b)=>V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
export const COURSE_ID='storm', COURSE_NAME='ストーム・リレイ', CUP_NAME='STORM RELAY';
export const SOLID_SCENERY=true, RECORD_REVISION='relay40';
export const COURSE_WIDTH=92, COURSE_HEIGHT=50, GATE_TOLERANCE=1.10;
export const BRIDGE_SPLIT=null;
const TAU=2*Math.PI;
const START=.37, RES=960;
function lobes(t){
 const sn=Math.sin(t),twice=Math.sin(2*t);
 return V(1.054*(239+27*sn)*sn,152+46*Math.cos(t),1.054*(143+13*sn)*twice);
}
const track=[],station=[];
for(let i=0;i<=RES;i++){
 const t=START+i*TAU/RES,p=lobes(t);
 station.push(i?station.at(-1)+len(sub(p,track.at(-1))):0);track.push(p);
}
function parameterDistance(t){
 const q=(t-START)/TAU*RES,i=clamp(Math.floor(q),0,RES-1);
 return mix(station[i],station[i+1],q-i);
}
const lower=parameterDistance(Math.PI),upper=parameterDistance(TAU);
export const COURSE_LENGTH=station.at(-1);
export const CROSSINGS=Object.freeze([
 Object.freeze({s:lower,x:0,y:106,z:0,level:'lower'}),
 Object.freeze({s:upper,x:0,y:198,z:0,level:'upper'}),
]);
const fractions=[0,.10,.245,.40,.53,.694,.855,1];
const labels=[
 ['リレイ・ターミナル','前方へ加速'],
 ['風力塔外縁','風力塔を回り込む'],
 ['クロスフロー','風向きを見て横ずれを調整'],
 ['連絡施設','低い進行ガイドへ'],
 ['コンダクター試験区','予告に合わせて横・上へ'],
 ['クラウドアーク','大きく逆向きの旋回'],
 ['ファイナル・リレイ','高い進行ガイドからゴールへ'],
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
 const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t));
 const bump=(c,span)=>1-ease(Math.abs(n-c)/span);
 // The tested corridor is a narrow transition, not a narrower whole circuit.
 const halfW=40+4.6*bump(COURSE_LENGTH*.18,COURSE_LENGTH*.13)+4.5*bump(COURSE_LENGTH*.78,COURSE_LENGTH*.11)
    -6.5*bump(lower,104)-4*bump(upper,104);
 const halfH=23+1.8*bump(COURSE_LENGTH*.73,COURSE_LENGTH*.12)-2.6*bump(lower,82)-2.2*bump(upper,82);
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
 ['sr-launch-boost','boost',0,.65,-12,-1,7.4],
 ['sr-arc-energy','energy',1,.60,15,2,4.6],
 ['sr-wind-boost','boost',2,.48,-16,-1,7.1],
 ['sr-deck-repair','repair',4,.43,-18,7,4.0],
 ['sr-cloud-cool','cool',4,.51,-9,0,0,7.4,5.2],
 ['sr-cloud-energy','energy',4,.67,17,5,4.7],
 ['sr-final-boost','boost',6,.37,-11,1,7.2],
]);
const at=(i,t)=>mix(SECTORS[i].start,SECTORS[i].end,t);
export const WEATHER_ZONES=Object.freeze({
 wind:Object.freeze({start:at(2,.16),end:at(2,.64),dir:1,center:-8,halfW:24,strength:12.3}),
 pulse:Object.freeze({start:at(4,.15),end:at(4,.31),center:0,halfW:15,ceiling:2.2,period:9.4,warning:2.7,active:1.65,offset:1.7}),
 shutter:Object.freeze({start:at(4,.69),end:at(4,.69)+8,side:1,halfW:13,ceiling:3,period:10.4,warning:2.5,active:2.35,offset:5.2}),
});

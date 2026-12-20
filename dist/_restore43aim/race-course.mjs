// Fictional course geometry; visible structures and crossing checks share frames.
export const COURSE_ID='bayfront';
const clip=(v,l,h)=>Math.max(l,Math.min(h,v));
const mul=(a,s)=>({x:a.x*s,y:a.y*s,z:a.z*s}),sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z}),add=(a,b)=>({x:a.x+b.x,y:a.y+b.y,z:a.z+b.z}),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z,norm=a=>mul(a,1/Math.max(1e-9,Math.hypot(a.x,a.y,a.z)));
const cross=(a,b)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const NAMES=['グランドスタジアム','コンテナヤード','スカイクライム','ビルディングスラローム','ダイブポイント','オーシャンストレート','ベイブリッジ'],GUIDES=['大きく右旋回','低空S字','上昇','ビル間を抜ける','急降下','水平で加速','内側・外回り'];
const pts=[
 [-58,25,15],[-9,24,-36],[41,26,-81],[84,22,-125],
 [135,20,-148],[181,20,-186],[228,20,-219],
 [255,20,-237],[280,22,-254],[317,43,-274],[360,75,-285],[412,113,-280],
 [464,112,-245],[495,108,-191],[492,111,-144],
 [472,111,-105],[448,102,-81],[419,78,-64],[387,48,-48],[350,25,-28],[313,18,-8],
 [249,17,10],[174,18,44],[105,23,82],
 [52,31,126],[-3,34,141],[-57,31,118],[-77,27,67]
].map(([x,y,z])=>({x:x*.86,y,z:z*.86}));
const edgeIndex=[0,3,6,11,14,20,23,pts.length],at=i=>pts[(i+pts.length)%pts.length];
function spline(i,t){
 const p=at(i-1),a=at(i),b=at(i+1),q=at(i+2),t2=t*t,t3=t2*t;
 const w=[(-t+2*t2-t3)*.5,1-2.5*t2+1.5*t3,(t+4*t2-3*t3)*.5,(-t2+t3)*.5];
 return {x:p.x*w[0]+a.x*w[1]+b.x*w[2]+q.x*w[3],y:p.y*w[0]+a.y*w[1]+b.y*w[2]+q.y*w[3],z:p.z*w[0]+a.z*w[1]+b.z*w[2]+q.z*w[3]};
}
const tableS=[0],tableP=[at(0)],INDEX=[];
let L=0;
for(let i=0;i<pts.length;i++){
 INDEX.push(L);
 for(let j=1;j<=64;j++){const p=spline(i,j/64),d=sub(p,tableP.at(-1));L+=Math.hypot(d.x,d.y,d.z);tableS.push(L);tableP.push(p);}
}
INDEX.push(L);
export const COURSE_LENGTH=L;
export const SECTORS=Object.freeze(NAMES.map((name,index)=>Object.freeze({index,name,guide:GUIDES[index],start:INDEX[edgeIndex[index]],end:INDEX[edgeIndex[index+1]]})));
const splitStart=INDEX[23]+10,splitEnd=INDEX[27]+6,splitSpan=splitEnd-splitStart;
export const BRIDGE_SPLIT=Object.freeze({start:splitStart,choose:splitStart+splitSpan*.28,dividerStart:splitStart+splitSpan*.32,dividerEnd:splitEnd-splitSpan*.32,end:splitEnd});
export const COURSE_WIDTH=60,COURSE_HEIGHT=42,GATE_TOLERANCE=1.10;
const wrap=s=>((s%L)+L)%L;
function indexAt(s){let lo=0,hi=tableS.length-1;while(lo+1<hi){const m=(lo+hi)>>1;if(tableS[m]>s)hi=m;else lo=m;}return lo;}
function base(s){const n=wrap(s),i=indexAt(n),p=tableP[i],q=tableP[i+1],t=(n-tableS[i])/(tableS[i+1]-tableS[i]);return add(p,mul(sub(q,p),t));}
const smooth=t=>(t=clip(t,0,1),t*t*(3-2*t)),bell=(s,a,b,c,d)=>smooth((s-a)/(b-a))*smooth((d-s)/(d-c));
const bend=n=>n>splitStart&&n<splitEnd?smooth((n-splitStart)/(splitSpan*.36))*smooth((splitEnd-n)/(splitSpan*.36)):0;
function branchPosition(s,route){
 const p=base(s),k=bend(wrap(s));if(!k||route==='shared')return p;
 const t=sub(base(s+2),base(s-2)),h=Math.max(.01,Math.hypot(t.x,t.z)),d=(route==='inner'?1:-1)*3.5*k;
 return {x:p.x-t.z*d/h,y:p.y+(route==='outer'?13:-11)*k,z:p.z+t.x*d/h};
}
export function sampleRace(s,route='outer'){
 const n=wrap(s),k=bend(n),r=k&&route!=='shared'?(route==='inner'?'inner':'outer'):'shared',p=branchPosition(s,r);
 const dir=norm(sub(branchPosition(s+2,r),branchPosition(s-2,r))),right=norm({x:-dir.z,y:0,z:dir.x}),up=norm(cross(right,dir));
 const sector=SECTORS.find(x=>n<x.end)?.index??6;
 const apron=Math.max(bell(n,INDEX[6]-35,INDEX[6]-8,INDEX[8],INDEX[9]),bell(n,INDEX[19]-10,INDEX[19]+14,INDEX[20]+30,INDEX[21]));
 const branch=r==='shared'?0:k;
 const pinches=Math.max(bell(n,INDEX[8]-12,INDEX[8]-3,INDEX[8]+11,INDEX[8]+30)*3,bell(n,INDEX[11]-31,INDEX[11]-13,INDEX[11]+13,INDEX[11]+32)*6);
 const halfW=30+3*apron-(r==='inner'?9:6)*branch,halfH=21+3*apron-(r==='inner'?12:11)*branch-pinches;
 return {...p,s,fx:dir.x,fz:dir.z,normal:dir,right,up,halfW,halfH,sector,route:r,guide:GUIDES[sector]};
}
export const COURSE_CUES=Object.freeze({sExit:INDEX[6],climb:INDEX[8]+8,diveLook:INDEX[14]+8,dive:INDEX[15]+12,pullUp:INDEX[19]+15});
const exactGate=[...SECTORS.slice(1).map(v=>({s:v.start,sector:v.index})),{s:BRIDGE_SPLIT.end+6,sector:6},{s:COURSE_LENGTH,sector:0,goal:true}];
export const RACE_GATES=Object.freeze(exactGate.map((v,index)=>Object.freeze({...sampleRace(v.s),...v,index,goal:!!v.goal,name:v.goal?'スタート／ゴール':SECTORS[v.sector].name})));
export function gateRaceDepth(g,p){return dot(sub(p,g),g.normal);}
export function sweptRaceGate(g,a,b){
 const d=gateRaceDepth(g,a),e=gateRaceDepth(g,b);if(d>1e-9||e<-1e-9||e-d<1e-9)return null;
 const fraction=clip(-d/(e-d),0,1),delta=sub(add(a,mul(sub(b,a),fraction)),g);
 const lateral=dot(delta,g.right),vertical=dot(delta,g.up);
 const nominal=Math.abs(lateral)<=g.halfW+1e-8&&Math.abs(vertical)<=g.halfH+1e-8;
 return {fraction,lateral,vertical,nominal,inside:Math.abs(lateral)<=g.halfW*GATE_TOLERANCE+1e-8&&Math.abs(vertical)<=g.halfH*GATE_TOLERANCE+1e-8};
}
export function projectRace(p,gateIndex=0,route='auto'){
 const i=clip(Math.trunc(gateIndex)||0,0,RACE_GATES.length-1),from=i===0?0:RACE_GATES[i-1].s,to=RACE_GATES[i].s;
 let best=Infinity,dist=from,which='outer';
 const test=r=>{
  let cursor=from,a=branchPosition(cursor,r);
  while(cursor<to-1e-8){
   const end=Math.min(to,cursor+7.5),b=branchPosition(end,r),v=sub(b,a),delta=sub(p,a),t=clip(dot(delta,v)/Math.max(1e-8,dot(v,v)),0,1);
   const rel=sub(delta,mul(v,t)),d=dot(rel,rel);if(d<best){best=d;dist=cursor+t*(end-cursor);which=r;}
   a=b;cursor=end;
  }
 };
 if(route==='auto'||route==='outer')test('outer');
 if(route==='shared')test('shared');
 if(route==='inner'||route==='auto'&&to>BRIDGE_SPLIT.start&&from<BRIDGE_SPLIT.end)test('inner');
 const g=sampleRace(dist,which),delta=sub(p,g),lateral=dot(delta,g.right),vertical=dot(delta,g.up);
 return {...g,lateral,vertical,offset:{lateral,vertical},progress:clip((dist-from)/(to-from),0,1),distance:Math.sqrt(best)};
}

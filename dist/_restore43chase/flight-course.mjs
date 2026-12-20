// One source of truth for the visible runway, control preview and swept openings.
const nodes=[
 [0,24,18,0,0],
 [0,28,-93,.07,.07],
 [26,37,-195,.31,.20],
 [53,64,-296,.21,0],
 [66,15,-383,.06,-.11],
 [66,18,-464,.06,.10],
 [116,37,-534,.60,.21],
 [144,43,-590,.30,0]
];
const names=['水平チェック','緩旋回','上昇頂点','海面へ','水平復帰','帰投の目印'];
const phase=['水平飛行','右旋回','上昇','急降下','水平復帰','右旋回'];
const limit=(v,l,h)=>Math.max(l,Math.min(h,v));
const smooth=(a,b,ma,mb,t)=>((2*t-3)*t*t+1)*a+((t-2)*t+1)*t*ma+((-2*t+3)*t*t)*b+(t-1)*t*t*mb;
const slope=(a,b,ma,mb,t)=>(6*t*t-6*t)*a+(3*t*t-4*t+1)*ma+(-6*t*t+6*t)*b+(3*t*t-2*t)*mb;
export function courseAt(z){
 let j=0;while(j<nodes.length-2&&z<nodes[j+1][2])j++;
 const [ax,ay,az,am,ah]=nodes[j],[bx,by,bz,bm,bh]=nodes[j+1],d=az-bz,t=limit((az-z)/d,0,1);
 const x=smooth(ax,bx,am*d,bm*d,t),y=smooth(ay,by,ah*d,bh*d,t);
 const vx=slope(ax,bx,am*d,bm*d,t)/d,vy=slope(ay,by,ah*d,bh*d,t)/d,m=Math.hypot(vx,1);
 return {x,y,z:az-t*d,fx:vx/m,fz:-1/m,slope:vy};
}
export const gates=Object.freeze(names.map((name,i)=>{
 const [x,y,z]=nodes[i+1],{fx,fz}=courseAt(z);
 // The opening coordinates are also the inner edges of the glowing beams.
 return Object.freeze({name,x,y,z,fx,fz,halfW:19,halfH:12.5});
}));
export const courseStart=nodes[0][2],courseEnd=nodes.at(-1)[2];
export function gateDepth(g,p){return (p.x-g.x)*g.fx+(p.z-g.z)*g.fz;}
const tolerance=1e-9;
export function crossGate(g,a,b){
 const p=gateDepth(g,a),q=gateDepth(g,b);
 if(p>tolerance||q<-tolerance||q-p<=tolerance) return null;
 const t=limit(-p/(q-p),0,1);
 const dx=a.x+t*(b.x-a.x)-g.x,dz=a.z+t*(b.z-a.z)-g.z,vertical=a.y+t*(b.y-a.y)-g.y;
 const lateral=dx*-g.fz+dz*g.fx;
 return {fraction:t,lateral,vertical,inside:Math.abs(lateral)<=g.halfW+tolerance&&Math.abs(vertical)<=g.halfH+tolerance};
}
export function courseReset(s){
 Object.assign(s,{gate:0,gateEventSeq:0,gateResult:null,gateLastIndex:-1,gateFlash:0,gateSuccess:0,gateMiss:0,gateRecovery:false,courseComplete:false,courseFinishClock:0});
}
export function stepCourse(s,previous,dt,{legacy=false}={}){
 s.gateFlash=Math.max(0,s.gateFlash-dt);s.courseFinishClock=Math.max(0,s.courseFinishClock-dt);
 if(s.courseComplete)return;
 if(s.gateRecovery){
  const nearest=courseAt(s.z);
  const lateral=(s.x-nearest.x)*-nearest.fz+(s.z-nearest.z)*nearest.fx;
  const base=baseRecovery(s);
  if(gateDepth(base,s)>=0&&Math.abs(lateral)<16&&Math.abs(s.y-nearest.y)<10)s.gateRecovery=false;
 }
 for(let i=s.gate;i<gates.length;i++){
  const g=gates[i],cross=legacy?(Math.hypot(g.x-s.x,(g.y-s.y)*1.18,g.z-s.z)<25?{inside:true}:null):crossGate(g,previous,s);
  if(!cross)break;
  s.gateEventSeq++;s.gateResult=cross.inside?'success':'miss';s.gateLastIndex=i;s.gateFlash=cross.inside?.62:.9;
  if(cross.inside){s.gateSuccess++;s.gateRecovery=false;}
  else{s.gateMiss++;s.gateRecovery=true;}
  s.notice=cross.inside?'通過：'+g.name:'通過失敗：前方の空域へ戻る';
  s.noticeClock=cross.inside?1.45:2;
  if(i===gates.length-1){s.courseComplete=true;s.courseFinishClock=1.1;break;}
  s.gate=i+1;
  if(legacy)break;
 }
}
function baseRecovery(s){
 const last=gates[Math.max(0,s.gateLastIndex)],next=gates[s.gate];
 return courseAt(s.courseComplete?Math.max(courseEnd,last.z-42):last.z+.45*(next.z-last.z));
}
export function recoveryPoint(s){
 const base=baseRecovery(s);
 const next=gates[s.gate];
 return courseAt(Math.max(s.courseComplete?courseEnd:next.z,Math.min(base.z,s.z-17)));
}
export function outsideCourse(s){
 if(s.mode!=='flight'||s.courseComplete)return false;
 const p=courseAt(s.z), side=(s.x-p.x)*-p.fz+(s.z-p.z)*p.fx;
 return Math.abs(side)>21||Math.abs(s.y-p.y)>16;
}
export function courseGuidance(s){
 if(s.mode==='takeoff')return '離陸';
 if(s.courseComplete)return s.gateRecovery?'進路復帰':'水平飛行';
 if(s.gateRecovery||outsideCourse(s))return '進路復帰';
 return phase[s.gate];
}
export function courseTarget(s){
 if(s.courseComplete||s.gateRecovery)return recoveryPoint(s);
 if(outsideCourse(s)){const g=gates[s.gate];return courseAt(Math.max(g.z,s.z-21));}
 return gates[s.gate];
}
export function guidePreview(s){
 const next=courseTarget(s);
 if(s.courseComplete)return next;
 const end=limit(s.z-Math.max(37,s.kph/17.55*2.05),courseEnd,courseStart);
 return courseAt(end);
}
export function demoCourseInput(s){
 const g=courseTarget(s),p=courseAt(s.z-22);
 // Continue along the next open center; look ahead modestly through bends, but
 // keep steering for the opening itself when it is within a few aircraft spans.
 const range=Math.hypot(g.x-s.x,g.z-s.z),line=range<29?g:p;
 const angle=Math.atan2(line.x-s.x,-(line.z-s.z));
 const d=Math.atan2(Math.sin(angle-s.yaw),Math.cos(angle-s.yaw));
 const climb=Math.atan2(line.y-s.y,Math.max(12,Math.hypot(line.x-s.x,line.z-s.z)));
 return {x:limit(d*2.6,-1,1),y:limit(climb*1.60,-1,1)};
}

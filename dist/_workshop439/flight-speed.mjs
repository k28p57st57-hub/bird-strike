import * as T from './vendor/three.module.js';
export const MARKER_SPACING=13.2, BOOST_LENS_DELAY=.16, BOOST_LENS_WIDEN=5;
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
export function boostLensClock(){
 let holding=0, lens=0;
 return {
  reset(){holding=lens=0;},
  tick(on,dt){holding=on?holding+dt:0;const desired=on&&holding>=BOOST_LENS_DELAY?1:0;lens+=(desired-lens)*(1-Math.exp(-dt*(on?5.4:4.25)));return lens;},
  age(){return holding}
 };
}
const markRail=[[0,27,0],[0,28,93],[26,37,195],[53,64,296],[66,15,383],[66,18,464],[116,37,534],[120,37,650]];
export function speedMarkerPoints(){
 const out=[];
 for(let i=0;i<46;i++){
  const progress=30+i*MARKER_SPACING;
  const next=markRail.findIndex(p=>p[2]>progress);
  if(next<1)continue;
  const a=markRail[next-1],b=markRail[next],f=(progress-a[2])/(b[2]-a[2]);
  const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
  const lr=i%2===0?-1:1;
  out.push({x:x+lr*(10.9+(i%4===0?2.4:0)),y:y-2.25+(i%3)*.58,z:-progress,lr,i});
 }
 return out;
}
export function speedScenery(boxList){
 const lights=[];
 // The bay's unmanned channel markers have a pale pennant and a contrasting body.
 // Staggered every 13.2 units: peripheral flow is visible at cruising height.
 for(const {x,y,z,lr,i} of speedMarkerPoints()){
  lights.push([x,y,z,.38,2.1,.43,'#144f62'],[x-lr*.34,y+.72,z,.94,.67,.54,i%2?'#74e6bf':'#f5c16f'],[x-lr*.8,y+.72,z,.24,.67,.52,'#fff1bd']);
 }
 boxList(lights);
 // On the opposite side to the existing red cranes, keep a contrasting midground.
 const shore=[];
 for(let i=0;i<6;i++){
  const x=57+i%2*8,z=-88-i*49,h=16+i%3*2;
  shore.push([x,-.55,z,24,4.5,12,'#6b8d90'],[x,h/2,z,1.7,h,1.8,'#316b78'],[x-5,h+.1,z,17.5,1.65,1.3,'#83bac3'],[x-12.1,h-2.8,z,.38,5.2,.42,'#f0c983']);
 }
 for(let x=-240;x<=245;x+=32){
  shore.push([x,26,-681,32.5,2.55,11,'#b6c8c0'],[x,25,-675,31.9,.55,.6,'#547e8a']);
  if(x%64===16||x%64===-16||x===-48)shore.push([x*.998,12,-681,3.5,25,5.9,'#73939a']);
 }
 for(const x of [-115,111]){
  shore.push([x-4.9,33,-684,2.8,64,3.2,'#779ca5'],[x+4.9,33,-684,2.8,64,3.2,'#779ca5'],[x,58,-684,13,2.4,3.2,'#e3dfbd']);
 }
 boxList(shore);
}
export function edgeBoostStreaks(scene){
 const pos=new Float32Array(8*6), g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(pos,3));
 const m=new T.LineBasicMaterial({color:'#c4f6f4',transparent:true,opacity:.55,depthWrite:false,depthTest:false,fog:false});
 const n=new T.LineSegments(g,m);
 n.name='ブースト立ち上がりの周辺流';n.visible=false;n.frustumCulled=false;n.renderOrder=8;scene.add(n);
 const a=new T.Vector3(), b=new T.Vector3();
 return { update(camera,age,on){
  n.visible=on&&age>.075&&age<.64;
  if(!n.visible)return;
  m.opacity=.52*clip((age-.075)/.085,0,1)*clip((.64-age)/.29,0,1);
  for(let i=0;i<8;i++){
   const s=i%2?1:-1, r=(age*2.6+i*.247)%1;
   const x=s*(.76+r*.35), y=(((i*3)%7)-3)*.26;
   a.set(x,y*(.79+r*.3),.47).unproject(camera);
   b.set(x+s*(.045+.095*r),y*(.88+r*.36),.47).unproject(camera);
   const j=i*6;pos[j]=a.x;pos[j+1]=a.y;pos[j+2]=a.z;pos[j+3]=b.x;pos[j+4]=b.y;pos[j+5]=b.z;
  }
  g.attributes.position.needsUpdate=true;
 }};
}

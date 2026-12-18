import * as T from './vendor/three.module.js';
const mesh=(g,m,x,y,z,group)=>{let a=new T.Mesh(g,m);a.position.set(x,y,z);group.add(a);return a};
const mat=(c,r=.8)=>new T.MeshStandardMaterial({color:c,roughness:r});
const bx=(w,h,d)=>new T.BoxGeometry(w,h,d);
const V=(a)=>new T.Vector3(...a);
function beam(group,a,b,width,m){const av=V(a),bv=V(b),v=bv.clone().sub(av),p=av.addScaledVector(v,.5);const ob=mesh(bx(width,v.length(),width),m,p.x,p.y,p.z,group);ob.quaternion.setFromUnitVectors(V([0,1,0]),v.normalize());return ob}
function paintTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function sign(group,x,y,z,w,h,txt,small){
 const t=paintTex(512,256,(g,w,h)=>{g.fillStyle='#20384a';g.fillRect(0,0,w,h);g.fillStyle='#f3e7c7';g.fillRect(10,10,w-20,h-20);g.fillStyle='#304856';g.fillRect(25,25,w-50,h-50);g.textAlign='center';g.fillStyle='#ffeccf';g.font='950 119px sans-serif';g.fillText(txt,w/2,144);g.fillStyle='#efb281';g.font='bold 26px sans-serif';g.fillText(small,w/2,196)});
 return mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}),x,y,z,group)
}
export function makeGarage(){
 const g=new T.Group(), b=(x,y,z,w,h,d,m)=>mesh(bx(w,h,d),m,x,y,z,g);
 const iron=mat(0x476d79), navy=mat(0x264854), bolt=mat(0x6e8c94), oyster=mat(0xb2bec0), chalk=mat(0xf5ede0), sand=mat(0xdfa459), brick=mat(0xb85037), teal=mat(0x457a80), red=mat(0xa74439), leaf=mat(0x58adb0,.66);
 const floorTex=paintTex(1024,1024,(c,w,h)=>{
  c.fillStyle='#acb7b6';c.fillRect(0,0,w,h);
  let seed=9233;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let n=0;n<6600;n++){const x=rand()*w,y=rand()*h;c.fillStyle=rand()>.6?'#d9dcce57':'#627a7e2a';c.fillRect(x,y,rand()*8+1,rand()*2+1)}
  c.strokeStyle='#6d858a';c.lineWidth=3;for(let i=0;i<5;i++){c.beginPath();c.moveTo(0,i*h/5);c.lineTo(w,i*h/5);c.stroke()}for(let i=0;i<5;i++){c.beginPath();c.moveTo(i*w/5,0);c.lineTo(i*w/5,h);c.stroke()}
 });
 const floor=mesh(new T.PlaneGeometry(27,33),new T.MeshStandardMaterial({map:floorTex,roughness:.87}),0,-.035,1,g);floor.rotation.x=-Math.PI/2;
 for(const x of [-2.94,2.94]){
  b(x,-.027,-1,.073,.018,15.5,chalk); b(x*.85,-.026,2,.044,.018,9,chalk);
  for(let j=0;j<12;j++){let d=b(x*1.2,-.023,j*.42-2,.18,.021,.31,j%2===0?sand:navy);d.rotation.y=-.27}
 }
 for(const z of [-2.6,-2.1,1.6]) b(0,-.021,z,4.62,.015,.047,chalk);
 const groundMark=paintTex(512,256,(c,w,h)=>{c.font='900 121px system-ui';c.textAlign='center';c.fillStyle='#e6efe9';c.fillText('27',w/2,146);c.font='bold 27px system-ui';c.fillText('KEEP CLEAR',w/2,207)});
 const mark=mesh(new T.PlaneGeometry(2,1),new T.MeshBasicMaterial({map:groundMark,transparent:true,depthWrite:false}),0,-.017,-3.35,g);mark.rotation.x=-Math.PI/2;
 const shade=paintTex(128,128,(c,w,h)=>{const s=c.createRadialGradient(w*.5,h*.5,4,w*.5,h*.5,w*.49);s.addColorStop(0,'#142e3a9e');s.addColorStop(.36,'#27445264');s.addColorStop(1,'#27445200');c.fillStyle=s;c.fillRect(0,0,w,h)});
 const shadow=mesh(new T.PlaneGeometry(2.7,2.4),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),0,-.01,.12,g);shadow.rotation.x=-Math.PI/2;
 for(const x of [-5.5,5.5])for(const z of [-5,0,5.4]){
  b(x,2.25,z,.34,4.6,.36,iron);b(x,.13,z,.56,.26,.58,navy);
  b(x+(x<0?.187:-.187),1.0,z,.026,.53,.21,sand);
  beam(g,[x,3.3,z],[x*.72,4.55,z],.14,iron);
 }
 for(const z of [-5.15,-1.9,1.65,5.42]){
  b(0,4.55,z,11.5,.28,.29,iron);
  b(0,4.29,z,11.24,.055,.16,navy);
  for(let i=-5;i<=5;i++){b(i,4.73,z,.05,.05,.20,bolt)}
 }
 for(const x of [-5.5,-2.8,0,2.8,5.5]) b(x,4.8,0,.13,.14,11.8,navy);
 for(const x of [-4.2,4.2]) b(x,4.87,0,2.13,.09,10.8,oyster);
 for(const x of [-5.63,5.63])for(let i=0;i<7;i++){
  b(x,.88,i*1.25-4.7,.09,1.64,1.21,i%3===1?teal:oyster);
  b(x,1.41,i*1.25-4.7,.11,.075,1.21,brick);
 }
 const plate=sign(g,0,3.65,5.34,1.39,.70,'27','ベイフロント');plate.rotation.y=Math.PI;
 for(const s of [-1,1]){
  const x=s*4.5,z=2.25+s*.78;
  b(x,.28,z,1.05,.5,.59,s<0?teal:red);b(x,.6,z,1.11,.1,.68,iron);
  for(let k=0;k<3;k++){b(x,.18+k*.125,z-.302,.85,.081,.028,s<0?oyster:brick);b(x,.18+k*.125,z-.333,.23,.018,.035,chalk)}
  for(const q of [-.4,.4])b(x+q,.056,z,.13,.15,.22,navy);
 }
 b(0,-.015,28,95,.04,23,leaf);
 const crane=(x,z,s)=>{
  const min=1.15*s, y=5.4*s;
  for(const d of [-min,min]){beam(g,[x+d,0,z-1*s],[x+d,y,z],.19*s,sand);beam(g,[x+d,0,z+2*s],[x+d,y,z],.19*s,sand)}
  for(let j=1;j<5;j++){let Y=j*y/5;beam(g,[x-min,Y,z],[x+min,Y+y/5,z],.103*s,sand);beam(g,[x-min,Y,z],[x+min,Y,z],.10*s,iron)}
  beam(g,[x-min*1.5,y,z],[x+5.3*s,y,z],.24*s,sand);beam(g,[x,y+1.72*s,z],[x+5.1*s,y,z],.11*s,chalk);beam(g,[x,y+1.72*s,z],[x-min*1.5,y,z],.14*s,brick);beam(g,[x+4*s,y,z],[x+4*s,y-2.38*s,z],.035*s,navy);
  b(x+4*s,y-2.4*s,z,.21*s,.38*s,.17*s,iron);
 };
 crane(-8.6,15,1.12);crane(7.0,18,1.28);crane(18.4,26,.95);
 for(let i=0;i<11;i++){
  const x=(i-5)*2.15,z=14.8+(i%3)*2.2,m=[red,teal,sand,oyster][i%4];
  b(x,.39,z,1.98,.76,1.1,m);for(let j=0;j<11;j++)b(x-.89+j*.17,.39,z-.557,.025,.62,.019,i%2===0?iron:chalk);
  if(i%3===0)b(x,1.14,z,1.98,.76,1.1,m);
 }
 return g;
}

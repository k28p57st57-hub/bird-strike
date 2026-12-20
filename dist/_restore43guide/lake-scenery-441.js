import * as T from './vendor/three.module.js';
import {batches,makePickups,tag} from './race-scenery.js';
import {raceObstacle441,DECK441} from './race-course-lake-441.mjs';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const TAU=2*Math.PI;
const world=(f,x,y,z=0)=>V(f.x+x*f.right.x+y*f.up.x+z*f.normal.x,f.y+y*f.up.y+z*f.normal.y,f.z+x*f.right.z+y*f.up.z+z*f.normal.z);
const yaw=f=>Math.atan2(-f.normal.x,-f.normal.z), mix=(a,b,t)=>a+(b-a)*t;
const C={white:0xf1eed5,shell:0xcbdbc9,deep:0x183941,pale:0xa2bcac,glass:0x457e7e,mint:0xaaf5df,warm:0xffdb83,
 amber:0xffc94e,asphalt:0x262f35,wood:0x4f5340,moss:0x376445,leaf:0x6c9854,lime:0xb2c26c,petal:0xd7b39b};
const mat=new Map(),material=(c,alpha=1)=>{
 const key=c+'/'+alpha;
 if(!mat.has(key))mat.set(key,new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}));
 return mat.get(key);
};
const makeLayers=g=>{
 const data=new Map();
 const tri=(c,a,b,d,alpha=1)=>{
  const m=material(c,alpha);
  if(!data.has(m))data.set(m,[]);
  data.get(m).push(a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z);
 };
 const quad=(c,a,b,d,e,alpha=1)=>{tri(c,a,b,d,alpha);tri(c,a,d,e,alpha);};
 function flush(){
  for(const [m,xyz] of data){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   geo.computeBoundingSphere();
   g.add(new T.Mesh(geo,m));
  }
 }
 return {tri,quad,flush};
};
const hash=(i,j)=>{let n=Math.imul(i+659,119419)*16^Math.imul(j+39,230239);n=Math.imul(n^(n>>>15),73244475);return((n^(n>>>16))>>>0)/2**32;};

// Colored banks are co-sited with the scored lateral planes. Black/gold facets
// fold across a luminous top edge; thin support trusses remain outside.
function guidework(root,course){
 const L=course.COURSE_LENGTH,br=course.BRIDGE_SPLIT,S=course.SECTORS;
 const chunks=[],gates=[];
 const makeRun=(from,to,route,side,shared=false)=>{
  for(let s=from;s<to-1e-4;s+=38){
   const end=Math.min(s+38,to),g=new T.Group(),sign=makeLayers(g);
   root.add(g);
   const local=(f,x,y,z=0)=>world(f,side*(f.halfW+x),-f.halfH+y,z);
   let a=course.sampleRace(s,route);
   for(let k=0,n=Math.ceil((end-s)/4.6);k<n;k++){
    const q=course.sampleRace(mix(s,end,(k+1)/n),route);
    const y=1.68,d=.24;
    sign.quad(k%2?C.asphalt:C.amber,local(a,.01,0),local(q,.01,0),local(q,.01,y),local(a,.01,y));
    const lerp=(u,v,t)=>u.clone().lerp(v,t), h0=local(a,-.012,.06), h1=local(q,-.012,.06), h2=local(q,-.012,y-.07), h3=local(a,-.012,y-.07);
    sign.quad(k%2?C.amber:C.asphalt,lerp(h0,h1,.29),lerp(h0,h1,.55),lerp(h3,h2,.88),lerp(h3,h2,.62));
    sign.quad(C.deep,local(a,.17,0),local(q,.17,0),local(q,.17,y),local(a,.17,y));
    sign.quad(route==='inner'?C.mint:C.warm,local(a,-.015,y+.035),local(q,-.015,y+.035),local(q,d,y+.035),local(a,d,y+.035));
    if(k%3===0){
     const y=-a.halfH*.32;
     const q0=(x,h,v)=>world(a,side*(a.halfW+x),y+h,v);
     sign.quad(C.deep,q0(.12,0,-.8),q0(.12,0,.8),q0(.12,1.26,.8),q0(.12,1.26,-.8));
     sign.quad(route==='inner'?C.mint:C.warm,q0(.095,.82,-.64),q0(.095,.82,.64),q0(.095,1.17,.64),q0(.095,1.17,-.64));
    }
    a=q;
   }
   sign.flush();
   chunks.push({g,from:s,to:end,mid:(s+end)/2,route,bank:side,shared});
  }
 };
 for(const side of [-1,1]){
  makeRun(0,br.start,'shared',side,true);makeRun(br.end,L,'shared',side,true);
  // Only outside envelope on the separated legs; internal stripes start where
  // the divider is narrower than the gap, never within the other lane.
  makeRun(br.start,br.end,side>0?'inner':'outer',side);
  makeRun(br.dividerStart,br.dividerEnd,side>0?'outer':'inner',side);
 }

 for(const f of course.RACE_GATES){
  const g=new T.Group(),layer=makeLayers(g),w=f.halfW,h=f.halfH;
  root.add(g);
  const p=(x,y,z=0)=>world(f,x,y,z);
  for(const sx of [-1,1])for(const sy of [-1,1]){
   const c=f.goal?C.warm:C.mint;
   layer.quad(C.deep,p(sx*w,sy*h),p(sx*w,sy*(h-3.6)),p(sx*(w+.65),sy*(h-3.6)),p(sx*(w+.65),sy*(h+.65)));
   layer.quad(c,p(sx*(w-2.28),sy*(h-.04),-.025),p(sx*w,sy*(h-.04),-.025),p(sx*(w+.22),sy*(h+.26),-.025),p(sx*(w-2.28),sy*(h+.26),-.025));
   layer.quad(c,p(sx*w,sy*(h-3.5),-.025),p(sx*(w+.31),sy*(h-3.5),-.025),p(sx*(w+.31),sy*(h+.24),-.025),p(sx*w,sy*h,-.025));
  }
  if(f.goal)for(let i=0;i<34;i++)for(let j=0;j<2;j++){
   const x0=mix(-w,w,i/34),x1=mix(-w,w,(i+1)/34), y=-h+.86*j;
   layer.quad((i+j)%2?C.deep:C.white,p(x0,y),p(x1,y),p(x1,y+.86),p(x0,y+.86));
  }
  layer.flush();
  gates.push({g,k:f});
 }
 // Shape-coded fork boards are positioned off center well before the commit
 // station and thus do not sit directly over the diverging aiming reticle.
 for(const [s,side,text,bg] of [[br.start-21,1,'A   v','#285e59'],[br.start-21,-1,'B   ^','#796226'],
    [br.dividerEnd+5,1,'MERGE','#294b52'],[S[4].end-19,-1,'CLIMB','#294b52']]){
  const f=course.sampleRace(s,side>0?'inner':'outer');
  const g=new T.Group();root.add(g);
  const sideX=side*(f.halfW*.86),up=f.halfH*.67;
  const p=(x,y,z=0)=>world(f,sideX+x,up+y,z);
  const skin=makeLayers(g),color=side>0?C.mint:C.warm;
  const down=f.s>br.dividerEnd, dir=down?-side:side;
  skin.quad(C.deep,p(-4.9,-1.9),p(4.9,-1.9),p(4.9,1.9),p(-4.9,1.9));
  for(const sign of [-1,1])skin.quad(color,p(dir*2.1,0,-.06),p(0,sign*1.47,-.06),p(dir*1.03,sign*1.47,-.06),p(dir*3.12,0,-.06));
  skin.flush();
  tag(g,f,text,9.8,1.45,sideX,world(f,sideX,up+2.65).y,-.1,bg,'#fbf3c9');
  chunks.push({g,from:s,to:s,mid:s,route:'shared',shared:true});
 }
 return {
  layout:()=>({panels:chunks.filter(q=>q.from!==q.to).map(({from:s0,to:s1,route,bank:side})=>({s0,s1,route,side})),gates:gates.map(({k})=>({s:k.s,halfW:k.halfW,halfH:k.halfH}))}),
  update({s=0,grid=true,soft,quality,gateIndex=0,lap=0}={}){
   const light=soft||quality==='light';
   const rel=x=>((x-s+L+70)%L)-70;
   for(const q of chunks)q.g.visible=grid&&rel(q.mid)>-45&&rel(q.mid)<(light?211:258);
   for(const q of gates)q.g.visible=grid&&(rel(q.k.s)>(q.k.goal?-32:-14)&&rel(q.k.s)<(q.k.index===gateIndex?264:100));
  },
 };
}

// Distant architecture is opaque and batched to keep Canvas3D inexpensive.
function facilities(root,course){
 const b=batches(root),l=makeLayers(root),steel=0xa75135,cream=0xe2e6db,shadow=0x6a8288;
 const box=(p,w,h,d,c)=>{const [x,y,z]=p,q=(i,j,k)=>V(x+w*i/2,y+h*j/2,z+d*k/2);
  for(const i of [-1,1]){ l.quad(c,q(-1,i,-1),q(1,i,-1),q(1,i,1),q(-1,i,1));
   l.quad(shadow,q(-1,-1,i),q(1,-1,i),q(1,1,i),q(-1,1,i));l.quad(c,q(i,-1,-1),q(i,-1,1),q(i,1,1),q(i,1,-1)); }
 };
 l.quad(0x81b6ca,V(-1000,-.3,-1000),V(1000,-.3,-1000),V(1000,-.3,1000),V(-1000,-.3,1000));
 for(let i=0;i<140;i++){
  const x=(hash(i,61)-.5)*1050,z=(hash(i,77)-.5)*800,w=17+hash(i,96)*79,d=1.5+hash(i,93)*7;
  l.quad([0x9bc3ce,0x8bbacc,0x9ac3c8,0x9dc1c4][i%4],V(x-w,0,z),V(x+w,0,z+d),V(x+w*.4,0,z+d*1.7),V(x-w*.7,0,z+d));
 }
 for(let i=0;i<14;i++){
  const a=TAU*i/14,r=476+hash(i,7)*58,x=Math.cos(a)*r,z=Math.sin(a)*r,y=43+83*hash(i,49);
  const p=V(x,y,z),q=V(x+92,.1,z-22),s=V(x-102,.1,z+44),t=V(x+14,.1,z+92);
  l.tri(0xc7b5a4,p,q,s);l.tri(0xad9e95,p,s,t);l.tri(0xb9aea4,p,t,q);
 }
 const dish=(p,r,tilt,az,key)=>{
  const C=V(...p),u=V(Math.cos(az),0,Math.sin(az)),axis=V(Math.sin(az)*Math.sin(tilt),Math.cos(tilt),-Math.cos(az)*Math.sin(tilt)),v=axis.clone().cross(u);
  const pt=(a,f)=>C.clone().addScaledVector(u,Math.cos(a)*r*f).addScaledVector(v,Math.sin(a)*r*f).addScaledVector(axis,r*.33*f*f);
  const N=key?28:20;
  for(let i=0;i<N;i++){
   const a=i*TAU/N,z=(i+1)*TAU/N,band=i%3;
   l.tri(band===2?0xd6ddd7:cream,C,pt(a,.5),pt(z,.5));
   l.quad(band===1?0xf4f4e5:cream,pt(a,.5),pt(a,1),pt(z,1),pt(z,.5));
   l.quad(band===1?0xb76f47:0x7e9292,pt(a,1),pt(a,1.035),pt(z,1.035),pt(z,1));
   if(i%4===0){b.beam(pt(a,1),C.clone().addScaledVector(axis,-r*.29),.9,steel,1);b.beam(pt(a,.88),C.clone().addScaledVector(axis,+r*.48),.48,shadow,1);}
   if(key&&i%2===0)b.beam(pt(a,1.06),pt(z,1.06),.76,cream,1);
  }
  const A=C.clone().addScaledVector(axis,-r*.28);
  box([A.x,A.y*.49,A.z],r*.37,Math.max(4,A.y),r*.34,shadow);
  b.beam(C,C.clone().addScaledVector(axis,r*.53),r*.055,steel,1.9);
 };
 dish([109,25,-172],52,.54,-.96,true);dish([285,41,-121],44,.92,.50,false);
 dish([-236,37,172],39,.54,1.55,false);dish([-106,19,152],51,.07,.22,true);
 dish([-119,26,-205],30,.82,-.16,false);dish([104,14,199],30,.64,2.0,false);
 const o=DECK441;
 box([o.x,o.y,o.z],o.w,o.h,o.d,steel);
 for(const side of [-1,1]){
  const dx=side*(o.w/2-.65);b.beam(V(dx,o.y+4,o.z-o.d/2),V(dx,o.y+4,o.z+o.d/2),.67,steel,1);
  for(let j=0;j<10;j++)b.beam(V(dx,o.y+2.5,o.z-o.d/2+j*o.d/10),V(dx,o.y+4.1,o.z-o.d/2+(j+1)*o.d/10),.40,steel,1);
  box([side*41,24,-12],5,47,7,steel);b.beam(V(side*41,43,-12),V(side*26,49,-12),.9,steel,1.5);
 }
 for(const [i,t] of [[0,.30],[0,.42],[0,.55],[0,.68],[0,.78],[0,.90],[2,.4],[2,.8],[4,.75],[5,.4]]){
  const sec=course.SECTORS[i],f=course.sampleRace(mix(sec.start,sec.end,t));
  for(const sign of [-1,1]){
   const q=world(f,sign*(f.halfW+7),0),top=i===2?f.y+14:i===0?6:Math.max(7,f.y-16);
   box([q.x,top*.5,q.z],i===2?5:2,top,i===2?6:2,shadow);box([q.x,top,q.z],i===2?8.4:3,2.3,i===2?6:3,sign<0?0xffb14d:0xffefbe);
   if(i===2){b.beam(V(q.x-5,top+4,q.z),V(q.x+5,top+4,q.z),.55,cream,1);b.beam(V(q.x,top,q.z),V(q.x,top+5,q.z),.53,steel,1);}
  }
 }
 b.flush();l.flush();
}
export function makeLakeScenery441({scene,course,grid=true}){
 const group=new T.Group(),art=new T.Group(),rails=new T.Group(),items=new T.Group();
 group.name='Course 06';group.add(art,rails,items);scene.add(group);group.visible=false;
 facilities(art,course);
 const guide=guidework(rails,course),pickups=makePickups(items,course);
 const f=course.RACE_GATES.at(-1),b=batches(rails),arch=(x,y)=>world(f,x,y,-.15);
 for(const side of [-1,1])b.beam(arch(side*f.halfW,-f.halfH),arch(side*f.halfW,f.halfH+2),.73,C.deep,1.4);
 b.beam(arch(-f.halfW,f.halfH+2),arch(f.halfW,f.halfH+2),.86,C.deep,1.2);b.flush();
 tag(rails,f,'FINISH',34,4.7,0,f.y+f.halfH+4.3,0,'#101e28','#fff8d7');
 let active=false,oldBg,oldFog;
 function enter(){if(active)return;active=true;oldBg=scene.background;oldFog=scene.fog;group.visible=true;scene.background=new T.Color(0xb0daf0);scene.fog=new T.Fog(0xc4d9df,188,691);}
 function exit(){if(!active)return;active=false;group.visible=false;scene.background=oldBg;scene.fog=oldFog;}
 function tick(opts={}){guide.update({...opts,grid:opts.grid??grid});pickups(opts);}
 return {group,enter,exit,tick,setGrid:flag=>{grid=!!flag},setGuideOnly:flag=>{art.visible=!flag},obstacle:raceObstacle441,layout:()=>({...guide.layout(),obstacles:1})};
}

import * as T from './vendor/three.module.js';
import {batches,makePickups,firstSolid,tag} from './race-scenery.js';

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
 for(const [s,side,text,bg] of [[br.start-21,1,'A  /  INNER','#285e59'],[br.start-21,-1,'B  /  OUTER','#796226'],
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

// Pane/fold geometries intentionally use opaque tinted glass; overlapping
// alpha panes are not part of the mobile renderer's critical flight path.
function foliage(layer,at,radii,seed,N=8){
 const [rx,ry,rz]=radii;
 const f=(i,v)=>{const a=i*TAU/N, bump=.86+.31*hash(i,seed),r=v===0?.77:v===1?1:.59;
  return V(at.x+Math.cos(a)*rx*r*bump,at.y+ry*[-.52,.03,.57][v]+(hash(i,seed+12)-.5)*ry*.22,at.z+Math.sin(a)*rz*r*bump);
 };
 const base=V(at.x,at.y-ry*.71,at.z),top=V(at.x+rx*.13,at.y+ry*.83,at.z-rz*.11);
 for(let i=0;i<N;i++){
  layer.tri(i<5?C.moss:C.wood,base,f(i+1,0),f(i,0));
  for(let v=0;v<2;v++)layer.quad([0x407950,C.leaf,0x518553,0x619663][(i+v+seed)%4],f(i,v),f(i+1,v),f(i+1,v+1),f(i,v+1));
  layer.tri(i%3?C.leaf:C.lime,top,f(i,2),f(i+1,2));
 }
}
function grove(b,l,base,scale,seed,light=false){
 const sections=[
  [[0,0,0],.10],[[.02,.25,-.01],.073],[[.07,.51,.021],.061],[[.15,.72,.055],.035],[[-.04,.88,.035],.023],
 ];
 const points=sections.map(([[x,y,z],r])=>[base.clone().add(V(x*scale,y*scale,z*scale)),r*scale]);
 const ring=(p,r,i)=>p.clone().add(V(Math.sin(i*TAU/6)*r,0,Math.cos(i*TAU/6)*r));
 for(let i=1;i<points.length;i++)for(let j=0;j<6;j++)
  l.quad(j<3?0x596446:C.wood,ring(...points[i-1],j),ring(...points[i-1],j+1),ring(...points[i],j+1),ring(...points[i],j));
 const n=light?3:5;
 for(let i=0;i<n;i++){
  const a=i*TAU/n+seed*.3,h=.66+hash(seed,i)*.28;
  const end=base.clone().add(V(Math.cos(a)*scale*.25,h*scale,Math.sin(a)*scale*.22));
  b.beam(points[2][0],end,scale*(.028+.025*hash(seed,i+12)),C.wood);
  foliage(l,end,[scale*.21,scale*.15,scale*.20],seed+i*3,light?5:8);
 }
 for(let i=0;i<(light?1:2);i++)foliage(l,points[4][0].clone().add(V(scale*i*.16,scale*.07,scale*.035)),[.22*scale,.17*scale,.22*scale],seed+28+i,light?5:8);
}
function facilities(root,distant,course){
 const S=course.SECTORS,L=course.COURSE_LENGTH,BR=course.BRIDGE_SPLIT,solids=[],stages=[];
 const station=(i,t)=>mix(S[i].start,S[i].end,t);
 const frame=(s,r='shared')=>course.sampleRace(s,r);
 function stage(s,range){
  const host=new T.Group(),trim=new T.Group(),full=new T.Group(),lite=new T.Group();host.add(trim,full,lite);root.add(host);
  const q={host,trim,full,lite,s,range,b:batches(host,solids),d:batches(trim),l:makeLayers(host),decor:makeLayers(trim),trees:batches(full),leaves:makeLayers(full),treesLite:batches(lite),leavesLite:makeLayers(lite)};
  stages.push(q);return q;
 }
 function block(batch,f,x,y,z,w,h,d,color,solid=false){
  const p=world(f,x,y,z);batch.box(p.x,p.y,p.z,w,h,d,color,yaw(f),solid);
 }
 function drawGrove(o,floor,scale,num){
  grove(o.trees,o.leaves,floor,scale,num);
  grove(o.treesLite,o.leavesLite,floor,scale,num,true);
 }
 function planter(o,f,x,y,z,scale,num){
  const floor=world(f,x,y,z);
  block(o.b,f,x,y-1.65,z,scale*.54,3.2,scale*.46,C.deep);
  block(o.b,f,x,y+.17,z,scale*.59,.62,scale*.49,C.shell);
  block(o.b,f,x,y+.82,z,scale*.53,.8,scale*.43,C.moss);
  drawGrove(o,floor.clone().add(V(0,1.3,0)),scale,num);
  const s=x>0?1:-1;
  for(let j=0;j<4;j++){
   const p=world(f,x+s*(scale*.28+j%2),y-2.6-(j%3)*1.37,z+(j-1.5)*scale*.112);
   const q=p.clone().add(V((hash(j,num)-.5)*1.6,-(2.4+hash(num,j)*3.2),.65));
   o.d.beam(p,q,.26,C.moss);
   foliage(o.decor,q,[2.3,1.2,1.4],num+j*3);
  }
 }
 function spanLink(o,s0,s1,side,route='shared'){
  const sample=s=>frame(s,route);
  const at=(f,w,h)=>world(f,side*(f.halfW+w),-f.halfH+h);
  for(let a=s0;a<s1;a+=12){
   const b=sample(Math.min(a+12,s1)),f=sample(a),offset=Math.floor((a-s0)/12);
   o.l.quad(C.deep,at(f,1.58,-2.3),at(b,1.58,-2.3),at(b,11,-2.7),at(f,11,-2.7));
   o.l.quad(C.shell,at(f,1.58,-2.3),at(b,1.58,-2.3),at(b,1.66,-3.75),at(f,1.66,-3.75));
   o.l.quad(offset%4===2?0x6caa9a:C.glass,at(f,4.2,-1.81),at(b,4.2,-1.81),at(b,6.5,4.3),at(f,6.5,4.3));
   o.l.quad(C.white,at(f,6.5,4.28),at(b,6.5,4.28),at(b,6.62,4.61),at(f,6.62,4.61));
   if(offset%2===0)o.b.beam(at(f,4.18,-1.93),at(f,6.59,5.10),.42,C.white,.49);
   if(offset%3===0)o.b.beam(at(f,5.84,-2.22),at(f,12.5,-13.4),.63,C.pale,.78);
  }
 }
 function hull(o,f,x,y,z,rx,ry,rz,n=10){
  const p=(i,b,m)=>world(f,x+Math.cos(i*TAU/n)*rx*m,y+b,z+Math.sin(i*TAU/n)*rz*m);
  const T=[0,ry*.32,ry*.7,ry];
  for(let j=0;j<n;j++){
   o.l.quad(j%2?C.shell:C.white,p(j,T[0],1),p(j+1,T[0],1),p(j+1,T[1],1.015),p(j,T[1],1.015));
   o.l.quad(j%2?C.glass:0x5e9890,p(j,T[1],1.015),p(j+1,T[1],1.015),p(j+1,T[2],.77),p(j,T[2],.77));
   o.l.quad(j%2?0x6da39f:0x8db5aa,p(j,T[2],.77),p(j+1,T[2],.77),p(j+1,T[3],.19),p(j,T[3],.19));
   o.l.tri(C.white,p(j,T[3],.19),p(j+1,T[3],.19),world(f,x,y+ry+1,z));
   if(j%2===0)for(let n=0;n<3;n++)o.b.beam(p(j,T[n],n===0?1:n===1?1.02:.77),p(j,T[n+1],n===0?1.02:n===1?.77:.195),.45,C.white);
  }
 }
 // Viewing terrace and curved roof structure at the lap line. It recedes
 // underneath the complete free-flight envelope, including the launch grid.
 const f=frame(0),pit=stage(0,192);
 block(pit.b,f,0,-f.halfH-11,3,91,7,43,C.deep,true);
 block(pit.b,f,0,-f.halfH-7.74,3,89,1.04,44,C.white,true);
 for(const side of [-1,1]){
  block(pit.b,f,side*42,-12,-1,13,9,44,C.shell,true);
  block(pit.b,f,side*42,-8.5,-1,13.8,1.4,44,C.white);
  block(pit.b,f,side*42,-4,0,13.6,.72,44,C.warm);
  const fillet=side*48;
  hull(pit,f,fillet,-8,-11,8.7,18.3,16.4,12);
  for(let n=0;n<7;n++)block(pit.d,f,side*36,-8.46,(n-3)*5.4,.54,.33,4.7,n%2?C.amber:C.deep);
  planter(pit,f,side*51,-14,23,23,8+side);
  for(const z of [-23,20])pit.b.beam(world(f,side*42,-f.halfH-5,z),world(f,side*42,9,z),1.12,C.white,1.45,true);
 }
 const w=f.halfW+4.8,h=f.halfH+6.1;
 for(const side of [-1,1]){
  const p=(x,y,z=0)=>world(f,side*x,y,z);
  pit.b.beam(p(w+3.5,-f.halfH-6),p(w,f.halfH+2.3),1.35,C.white,1.68,true);
  pit.b.beam(p(w,f.halfH+2.3),p(w-3.9,h),1.35,C.white,1.67,true);
  pit.b.beam(p(w-3.9,h),p(w-12,h+2.2),1.18,C.shell,1.48);
  pit.b.beam(p(w-12,h+2.2),p(w-21,h+2.2),.84,C.white,1.11);
  pit.l.quad(C.amber,p(w-.18,-f.halfH-5,-.98),p(w-.52,f.halfH+2.3,-.98),p(w-.31,f.halfH+2.3,-.98),p(w+.04,-f.halfH-5,-.98));
 }
  tag(pit.host,f,'V E R D A N T   /   C R O W N',34,4.55,0,world(f,0,-f.halfH-7.01).y,-19.2,'#244941','#f9e6a8');
 const finalTag=tag(pit.host,f,'F I N A L   L A P',22,3.25,0,world(f,0,-f.halfH-7.02).y,-19.32,'#6b5632','#fff2c8');
 finalTag.visible=false;

 // Glasshouse exterior and cut-away spine. Arch geometry sits behind and
 // below the boundary line; no transparent ceiling or unscored obstruction.
 for(let i=0;i<2;i++)for(const [j,t] of [.15,.47,.79].entries()){
  if(i===0&&j===0)continue;
  const s=station(i+1,t),f=frame(s),p=stage(s,132);
  for(const side of [-1,1]){
   const x=side*(f.halfW+9),y=-f.halfH-1.65;
   block(p.b,f,x,y-2.1,0,9.5,4.2,29,C.deep,true);
   block(p.b,f,x,y+.4,0,9.6,.82,29,C.white,true);
   for(const z of [-12.5,12.5]){
    const u=world(f,side*(f.halfW+4.7),y,z),v=world(f,side*(f.halfW+7.5),y+13.6,z),w=world(f,side*(f.halfW+10.8),y+22,z);
    p.b.beam(u,v,.85,C.white,1.12,true);p.b.beam(v,w,.70,C.shell,1.06,true);
   }
   const p0=world(f,side*(f.halfW+5.5),y+1.2,-12),p1=world(f,side*(f.halfW+5.5),y+1.2,12);
   const q0=world(f,side*(f.halfW+7.5),y+11.6,-12),q1=world(f,side*(f.halfW+7.5),y+11.6,12);
   p.l.quad(side===1?0x5d9d93:0x4c7f82,p0,p1,q1,q0);
   for(let j=1;j<=3;j++){
    p.d.beam(p0.clone().lerp(p1,j/4),q0.clone().lerp(q1,j/4),.19,C.shell);
   }
   if((side>0)===(j%2===0))planter(p,f,side*(f.halfW+16),y-1.45,2,21,side+j*13);
  }
 }
 // The ribbed exterior follows the contour across the S rather than
 // reading as a row of isolated cards. The roof is an open-edge eave
 // offset entirely outside the legal corridor. Lower deck bays are linked
 // by a pale keel; nothing intersects the scored airspace.
 for(const i of [1,2,4]){
  const sector=S[i], length=sector.end-sector.start, n=Math.ceil(length/59);
  for(let j=0;j<n;j++){
   const a=sector.start+length*j/n,b=sector.start+length*(j+1)/n;
   const p=stage((a+b)*.5,173);
   const side=i===1?-1:i===4?1:(j<2?1:-1);
   spanLink(p,a,b,side);
   if(i===2){
    // Continuous silhouette, with amber gussets and occasional hanging greenery.
    const f=frame((a+b)*.5);
    const at=(x,h,z=0)=>world(f,side*(f.halfW+x),-f.halfH+h,z);
    p.b.beam(at(8,-2.3),at(13,13.2),1.05,C.shell,1.5);
    p.b.beam(at(13,13.2),at(21,17),.74,C.white,1.12);
    p.b.beam(at(21,17),at(28,17),.5,C.amber,.99);
    if(j%2===0)planter(p,f,side*(f.halfW+28),-f.halfH-1.8,.5,20,55+j);
   }
  }
 }
  // The two fork envelopes remain independent through the divider. Low
 // center beds are below both flights and the center pillar begins only
 // where measured separation exceeds the summed bank widths.
 for(const t of [.30,.50,.70]){
  const s=station(3,t),a=frame(s,'inner'),b=frame(s,'outer'),p=stage(s,125);
  const x=(a.x+b.x)*.5,y=Math.min(a.y-a.halfH,b.y-b.halfH)-14,z=(a.z+b.z)*.5;
  planter(p,{...a,x,y,z},0,0,0,t===.50?10:7,28+Math.floor(t*10));
  if(t===.50){
   const lamp=V(x,y+12.6,z);
   p.b.beam(V(x,y-1,z),lamp,1.05,C.white,1.05,true);
   p.b.box(x,y+13.7,z,2.05,2.4,2.05,C.mint);
  }
  for(const [f,sgn] of [[a,1],[b,-1]]){
   const edge=sgn*(f.halfW+12),base=-f.halfH-4;
   if(t===.50)hull(p,f,edge,base,0,8.2,13.5,13,9);
   for(const w of [-6,6])p.b.beam(world(f,edge-2*sgn,base-7,w),world(f,edge+sgn*3,base+5,w),1.0,C.pale);
  }
 }
 for(const t of [.28,.68]){
  const s=station(4,t),f=frame(s),p=stage(s,150);
  for(const side of [-1,1]){
   block(p.b,f,side*(f.halfW+8),-f.halfH-3,0,7.2,2,24,C.shell,true);
   block(p.b,f,side*(f.halfW+7),-f.halfH-1,0,7.45,.63,23.8,C.warm);
   planter(p,f,side*(f.halfW+18),-f.halfH-2,3,25,42+side);
  }
 }
 const canopyS=station(5,.44),canopyF=frame(canopyS),canopy=stage(canopyS,236);
 const rootX=canopyF.x+canopyF.right.x*88,rootZ=canopyF.z+canopyF.right.z*88;
 const pos=V(rootX,canopyF.y-57,rootZ);
 drawGrove(canopy,pos,78,85);
 for(const [x,z,k] of [[-18,4,1],[22,-12,2],[6,24,3]])drawGrove(canopy,pos.clone().add(V(x,-5,z)),26,85+k);
 hull(canopy,canopyF,77,-54,4,30,16,32,12);
 for(const side of [-1,1])for(const t of [.18,.47,.74]){
  const s=station(6,t),f=frame(s),p=stage(s,150),x=side*(f.halfW+13);
  block(p.b,f,x,-f.halfH-4,0,13,7,24,C.deep,true);
  block(p.b,f,x,-f.halfH+.35,0,12.8,1.4,24,C.white,true);
  if(side>0)hull(p,f,x,-f.halfH+1.4,1,8,12,14,8);
  else planter(p,f,x,-f.halfH+1.45,1,22,34+Math.floor(t*10));
  block(p.b,f,x,-f.halfH+4,-8,4.4,.19,8,C.amber);
 }
 // A suspended institution beyond the route, with tiered canopy silhouettes
 // and tilted module bases. All major shapes sit well below competitive airspace.
 const flat={...f,x:0,y:60,z:0,right:V(1,0,0),up:V(0,1,0),normal:V(0,0,1)};
 const core={b:batches(distant),l:makeLayers(distant)};
 // Distant cloud islands and white underbelly of the research ring define
 // altitude without competing with the amber banks. Flat coarse geometry,
 // entirely static, survives lightweight mode without translucent overdraw.
 for(let i=0;i<11;i++){
  const a=i*TAU/11, r=491+hash(i,271)*141, x=Math.cos(a)*r,z=Math.sin(a)*r;
  const y=39+hash(i,278)*14,k=.72+hash(i,281)*.59;
  for(let j=0;j<7;j++){
   const b=j*TAU/7,c=(j+1)*TAU/7,v=.86+hash(j,i+290)*.22,q=.86+hash(j+1,i+290)*.22;
   const cp=V(x+8*k,y+10*k,z-7*k),outer=V(x+108*k*v*Math.cos(b),y-4,z+56*k*v*Math.sin(b)),next=V(x+108*k*q*Math.cos(c),y-4,z+56*k*q*Math.sin(c));
   core.l.tri(j%3?0xe0eae3:0xe9f0e4,cp,outer,next);
  }
 }
 const rings=16;
 for(let i=0;i<rings;i++){
  const a=i*TAU/rings,b=(i+1)*TAU/rings;
  const at=(t,r,y)=>V(Math.cos(t)*r,y,Math.sin(t)*r*.76);
  core.l.quad(i%2?0xe3ecd9:0xf0edcf,at(a,97,60),at(b,97,60),at(b,126,59),at(a,126,59));
  core.l.quad(i%2?C.pale:C.shell,at(a,126,59),at(b,126,59),at(b,119,54),at(a,119,54));
  core.l.quad(C.deep,at(a,119,54),at(b,119,54),at(b,114,49),at(a,114,49));
 }
 
 hull(core,flat,0,-35,0,104,33,71,16);
 hull(core,flat,0,-3,0,71,43,52,16);
 for(let i=0;i<12;i++){
  const a=i*TAU/12,r=82+hash(i,61)*18,x=Math.cos(a)*r,z=Math.sin(a)*r*.64;
  grove(core.b,core.l,V(x,47,z),12+hash(i,13)*18,i+97);
 }
 for(let i=0;i<10;i++){
  const a=i*TAU/10,r=400+hash(i,151)*90;
  const x=Math.cos(a)*r,z=Math.sin(a)*r,low=-20+hash(i,146)*20;
  const v=V(x,low,z),u=V(x,low-35,z);
  core.b.beam(v,u,.88,C.pale,1.1);
  foliage(core.l,V(x,low+10,z),[27+hash(i+4,151)*18,11,15+hash(i+3,118)*8],i*17);
 }
 core.b.flush();core.l.flush();
 for(const p of stages){p.b.flush();p.d.flush();p.l.flush();p.decor.flush();p.trees.flush();p.leaves.flush();p.treesLite.flush();p.leavesLite.flush();}
 function update({s=0,lap=0,soft,quality}={}){
  const rel=x=>((x-s+L+92)%L)-92,light=soft||quality==='light';
  for(const p of stages){
   const d=rel(p.s);
   p.host.visible=d>=-90&&d<Math.min(p.range,light?156:233);
   p.trim.visible=!light&&d>=-42&&d<100;
   p.full.visible=!light&&d<135;p.lite.visible=!p.full.visible;
  }
  finalTag.visible=lap>0;
 }
 return {update,solids,stages:stages.length};
}
export function makeVerdantScenery({scene,course,grid=true}){
 const group=new T.Group(),art=new T.Group(),dist=new T.Group(),rails=new T.Group(),items=new T.Group();
 group.name='Course environment';group.add(art,dist,rails,items);scene.add(group);group.visible=false;
 const landmarks=facilities(art,dist,course),guide=guidework(rails,course),pickups=makePickups(items,course);
 let active=false,oldBg,oldFog;
 function enter(){
  if(active)return;active=true;oldBg=scene.background;oldFog=scene.fog;group.visible=true;
  scene.background=new T.Color(0xc2dfde);scene.fog=new T.Fog(0xd8e9d8,194,747);
 }
 function exit(){if(!active)return;active=false;group.visible=false;scene.background=oldBg;scene.fog=oldFog;}
 function tick(opts={}){guide.update({...opts,grid:opts.grid??grid});landmarks.update(opts);pickups(opts);}
 return {group,enter,exit,tick,setGrid:flag=>{grid=!!flag;},setGuideOnly:flag=>{art.visible=dist.visible=!flag;},
  obstacle:(a,b)=>firstSolid(landmarks.solids,a,b),layout:()=>({...guide.layout(),obstacles:landmarks.solids.length,stages:landmarks.stages})};
}

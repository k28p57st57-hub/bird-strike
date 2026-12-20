// Bespoke city circuit. Static colored meshes share the same convex shape
// description as nearby collision; skyline/atmosphere remain non-solid.
import * as T from './vendor/three.module.js';
import {batches,firstSolid,makePickups,tag} from './race-scenery.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), P=f=>V(f.x,f.y,f.z);
const AMBER_RGB=new T.Color(0xffdd67);
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const tau=2*Math.PI, material=(color,fog=true)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,fog,toneMapped:false});
const C={night:0x223249,navy:0x2a465d,navyLit:0x3b6275,cyan:0x86e9ea,cyanDeep:0x3bb7c5,
 white:0xf7f0dc,cream:0xdfc3a4,gray:0xb3bbc0,slate:0x6b899d,
 green:0x386979,greenLight:0x68a6ac,amber:0xffdd67,amberBright:0xfff1a0,
 floor:0x938891,road:0x818799,park:0x8ba49e,trim:0xf8edcc,shadow:0x52708b};
function tri(a,p,q,r){for(const v of [p,q,r])a.push(v.x,v.y,v.z);}
function quad(a,p,q,r,s){tri(a,p,q,r);tri(a,p,r,s);}
function colored(g,{fog=true}={}){
 const bins=new Map();const buf=c=>{if(!bins.has(c))bins.set(c,[]);return bins.get(c);};
 const flush=()=>{for(const [c,p] of bins){if(p.length<9)continue;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.computeBoundingSphere();
  g.add(new T.Mesh(geo,material(c,fog)));
 }};
 return {bins,buf,flush,triangle(c,...args){tri(buf(c),...args)},quad(c,...args){quad(buf(c),...args)}};
}
const world=(f,x=0,y=0,z=0)=>V(f.x+f.right.x*x+f.up.x*y+f.normal.x*z,f.y+f.right.y*x+f.up.y*y+f.normal.y*z,f.z+f.right.z*x+f.up.z*y+f.normal.z*z);
const local=(f,x,y,z=0)=>{const v=world(f,x,0,z);v.y=y;return v;};
const oct=(x,z,rx,rz,a=0,k=.20)=>[[-1+k,-1],[1-k,-1],[1,-1+k],[1,1-k],[1-k,1],[-1+k,1],[-1,1-k],[-1,-1+k]].map(([u,v])=>[x+u*rx*Math.cos(a)-v*rz*Math.sin(a),z+u*rx*Math.sin(a)+v*rz*Math.cos(a)]);
const rect=(x,z,rx,rz)=>[[x-rx,z-rz],[x+rx,z-rz],[x+rx,z+rz],[x-rx,z+rz]];
const id=new T.Matrix4().identity().elements;
function prism(draw,poly,bottom,top,colors,solids,kind='block'){
 const p=poly.map(([x,z])=>V(x,bottom,z)),q=poly.map(([x,z])=>V(x,top,z));
 const extent=new T.Box3().setFromPoints([...p,...q]);const {min,max}=extent;
 const planes=[[0,1,0,top],[0,-1,0,-bottom]];
 for(let i=0;i<p.length;i++){const j=(i+1)%p.length;const nx=p[j].z-p[i].z,nz=p[i].x-p[j].x;
  const shade=Math.hypot(nx,nz),sun=(nx-nz)/Math.max(1e-6,shade);
  planes.push([nx,0,nz,nx*p[i].x+nz*p[i].z]);
  draw.quad(sun>.38?colors[0]:sun<-.27?colors[2]??colors[1]:colors[1],p[i],p[j],q[j],q[i]);
 }
 for(let i=1;i<q.length-1;i++)draw.triangle(colors[3]??colors[0],q[0],q[i],q[i+1]);
 // Thin decks and gantries are visible from below, too.
 if(bottom>10)for(let i=1;i<p.length-1;i++)draw.triangle(colors[2]??colors[1],p[0],p[i+1],p[i]);
 if(solids)solids.push({i:id,extent:{min,max},planes,kind});
}
function arcDeck(draw,cx,cz,r,w,y,h,count,palette,solids,phase=0){
 for(let k=0;k<count;k++){const a=phase+k*tau/count,b=phase+(k+1)*tau/count;
  const point=(u,v)=>[cx+Math.cos(u)*v,cz+Math.sin(u)*v];
  const p=[point(a,r-w),point(a,r+w),point(b,r+w),point(b,r-w)];
  prism(draw,p,y-h/2,y+h/2,palette,solids,'ring');
 }
}
function sky(g,cx,cz){
 const hues=[0xffd4a4,0xf8d8b9,0xf0d7c8,0xe6ced0,0xd4c6d7,0xb6b8d0,0x9baed1,0x8197c6].map(c=>new T.Color(c));
 const R=1200,n=22,N=36, y=i=>-75+1273*Math.sin((i/N)*Math.PI/2)**1.49;
 function paint(v){const q=clamp((v+75)/1273,0,.999)*7,i=Math.floor(q);return hues[i].clone().lerp(hues[i+1],q-i);}
 const vertices=[],colors=[], indices=[];
 for(let i=0;i<=N;i++)for(let j=0;j<=n;j++){
  const a=tau*j/n,h=y(i),r=Math.sqrt(Math.max(1,R*R-h*h)),c=paint(h);
  vertices.push(cx+Math.cos(a)*r,h,cz+Math.sin(a)*r);colors.push(c.r,c.g,c.b);
  if(i<N&&j<n){const k=i*(n+1)+j;indices.push(k,k+1,k+n+2,k,k+n+2,k+n+1);}
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);
 const smooth=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false,toneMapped:false}));
 g.add(smooth);g.name='Dusk sky';
 const pixels=Uint32Array.from({length:256},(_,i)=>{const rgb=paint(-75+1273*i/255).getHex();
   return (0xff000000|((rgb&255)<<16)|(rgb&0x00ff00)|((rgb>>16)&255))>>>0;});
 return {update(soft){smooth.visible=!soft;},pixels};
}
function bounds(course){
 const trail=[];for(let s=0;s<course.COURSE_LENGTH;s+=4)trail.push(course.sampleRace(s));
 return {trail,x0:Math.min(...trail.map(f=>f.x)),x1:Math.max(...trail.map(f=>f.x)),z0:Math.min(...trail.map(f=>f.z)),z1:Math.max(...trail.map(f=>f.z))};
}
function clearAt(B,x,z,r,height,margin=8){
 for(const f of B.trail){
  const d=Math.hypot(x-f.x,z-f.z);
  if(d<r+f.halfW+margin && height>f.y-f.halfH-9)return false;
 }
 return true;
}
const ground=[C.cream,C.floor,C.road,C.white], glass=[C.greenLight,C.green,C.navy,C.gray],stone=[C.white,C.gray,C.slate,C.cream],metal=[C.navyLit,C.navy,C.night,C.slate];
function panelLine(draw,poly,base,top,i,color,f=.68){
 const [x0,z0]=poly[i],[x1,z1]=poly[(i+1)%poly.length],dx=x1-x0,dz=z1-z0,mag=Math.hypot(dx,dz);
 const V0=(t,h)=>V(x0+dx*t+dz/mag*.11,h,z0+dz*t-dx/mag*.11);
 draw.quad(color,V0(.5-f*.5,base),V0(.5+f*.5,base),V0(.5+f*.5,top),V0(.5-f*.5,top));
}
function tower(d,detail,solids,{x,z,wide,deep,height,kind,a=0,base=0}){
 const style=[glass,stone,metal,glass][kind], p=oct(x,z,wide,deep,a);
 if(kind===0){ // sculpted crown; a narrow structural seam under the roof
  prism(d,p,base,height-9,style,solids);
  prism(d,oct(x,z,wide*.80,deep*.85,a),height-9,height-3,stone,solids);
  prism(d,oct(x+2,z-1,wide*.57,deep*.69,a),height-3,height,glass,solids);
 }else if(kind===1){
  prism(d,p,base,height*.52,stone,solids);
  prism(d,oct(x+wide*.13,z-deep*.10,wide*.84,deep*.75,a),height*.52,height*.82,glass,solids);
  prism(d,oct(x+wide*.23,z-deep*.17,wide*.59,deep*.56,a),height*.82,height,stone,solids);
 }else if(kind===2){
  prism(d,p,base,height-5,metal,solids);
  prism(d,oct(x,z,wide*.97,deep*.92,a),height-5,height,stone,solids);
 }else{
  prism(d,p,base,height*.73,glass,solids);
  prism(d,oct(x-wide*.10,z,wide*.67,deep*.82,a),height*.73,height,metal,solids);
 }
 const bands=height>82?4:3;
 for(let i=0;i<8;i+=2)for(let j=0;j<bands;j++){
  const y=base+height*(.21+.16*j),limit=kind===1?height*.52:height*.72;
  if(y+1<=limit)panelLine(detail,p,y,y+clamp(height*.027,1.2,3.1),i,kind%2?C.greenLight:C.white,.83);
 }
}
function mod(a,b){return ((a%b)+b)%b;}
function city(group,course,B){
 const solids=[],chunks=[],L=course.COURSE_LENGTH,cx=(B.x0+B.x1)/2,cz=(B.z0+B.z1)/2;
 const choose=(sector,t)=>course.sampleRace(mix(course.SECTORS[sector].start,course.SECTORS[sector].end,t));
 const add=(name,s,reach=107)=>{const root=new T.Group(),orn=new T.Group();root.name=name;orn.name=name+' / detail';root.add(orn);group.add(root);
  const basic=colored(root),fine=colored(orn), entry={root,orn,basic,fine,s,reach};chunks.push(entry);return entry;};
 const floor=new T.Group();group.add(floor);const cityFloor=colored(floor);
 const base=rect(cx,cz,920,920);prism(cityFloor,base,-3,0,ground,null);
 for(let i=-9;i<=9;i++){const x=cx+i*58,z=cz+i*58;
  cityFloor.quad(C.road,V(x-7,.06,cz-570),V(x+7,.06,cz-570),V(x+7,.06,cz+570),V(x-7,.06,cz+570));
  cityFloor.quad(C.road,V(cx-570,.075,z-6),V(cx+570,.075,z-6),V(cx+570,.075,z+6),V(cx-570,.075,z+6));
 }
 const landmark=new T.Group();landmark.name='Civic observatory';group.add(landmark);
 const core=colored(landmark),coreDetail=new T.Group();landmark.add(coreDetail);const d0=colored(coreDetail);
 // Select the nearest usable plaza candidate to the planned city center.
 // Formal bounds are checked before any full-height landmark becomes solid.
 // Bias the plaza toward the launch side of the circuit so the tower
 // silhouette is already in the default horizontal cockpit's first view.
 let center=V(cx-67,0,cz+106);
 const alternatives=[center,...[18,36,54].flatMap(r=>Array.from({length:8},(_,i)=>V(cx+Math.cos(i*tau/8)*r,0,cz+Math.sin(i*tau/8)*r)))];
 center=alternatives.find(p=>clearAt(B,p.x,p.z,41,161,13))??center;
 const elevated=clearAt(B,center.x,center.z,36,161,12),cap=elevated?164:66;
 const scale=cap/164,X=center.x,Z=center.z;
 for(let k=0;k<5;k++){const w=73-k*8;
  prism(cityFloor,oct(X,Z,w,w),k*.22,k*.22+.33,k%2?stone:[C.park,C.slate,C.park,C.park],null);
 }
 cityFloor.flush();
 prism(core,oct(X,Z,32,32),0,9,stone,solids,'observatory podium');
 prism(core,oct(X,Z,10,10,Math.PI/8),9,cap*.90,glass,solids,'observatory core');
 prism(core,oct(X,Z,12,12,Math.PI/8),cap*.90,cap*.93,stone,solids,'observatory crown');
 for(const [radius,width,level] of [[33,5.2,116],[24,4.35,147]]){
  const y=level*scale;arcDeck(core,X,Z,radius,width,y,3.8,20,metal,solids,Math.PI/20);
  arcDeck(d0,X,Z,radius+width*.79,.56,y+1.77,.71,20,[C.cyan,C.cyan,C.cyanDeep,C.white],null,Math.PI/20);
  for(let k=0;k<6;k++){const a=k*tau/6+Math.PI/12;
   const off=(rad,w)=>[X+Math.cos(a)*rad-Math.sin(a)*w,Z+Math.sin(a)*rad+Math.cos(a)*w];
   prism(core,[off(8,-.85),off(radius,-.85),off(radius,.85),off(8,.85)],y-3.1,y-1.52,stone,solids,'observatory spoke');
  }
 }
 for(let k=0;k<4;k++){const a=k*tau/4+Math.PI/4,x=X+Math.cos(a)*4.6,z=Z+Math.sin(a)*4.6;
  prism(core,oct(x,z,.85,.85),cap*.92,cap*(1-k*.015),stone,solids,'mast');}
 core.flush();d0.flush();

 const dims=[
  [[.46,-1,12,14,70,1],[.60,1,16,14,67,2],[.82,-1,13,12,82,0]],
  [[.27,-1,12,12,122,0],[.55,-1,15,15,111,3],[.82,1,18,16,126,1]],
  [[.27,1,16,9,57,2],[.71,-1,23,11,60,1]],
  [[.18,1,13,12,107,0],[.46,-1,14,12,111,1],[.77,1,18,12,117,3]],
  [[.16,-1,17,12,65,1],[.48,-1,18,11,69,1],[.84,1,23,13,74,3]],
  [[.18,1,15,13,111,0],[.47,1,17,15,109,3],[.76,-1,16,11,80,2]],
  [[.15,-1,14,16,93,2],[.45,1,13,14,87,0],[.70,-1,17,14,81,1]]
 ];
 // Occupied street walls have authored mid-height fasciae on the narrowed
 // sections, with far silhouettes remaining useful behind the close roofs.
 dims[2].push([.44,-1,14,9,65,3],[.87,1,14,11,98,0]);
 dims[3]=[[.16,1,10,9,122,0],[.25,-1,11,8,104,1],[.34,1,10,11,109,2],
  [.47,-1,10,13,120,0],[.60,1,12,10,132,1],[.70,-1,10,8,102,3],[.77,1,12,11,116,2],[.89,-1,12,11,105,1]];
 dims[4].push([.28,1,13,14,67,1],[.66,-1,12,10,78,3]);
 const groups=dims.map((rows,k)=>{
  const sector=course.SECTORS[k],d=add('City district '+k,(sector.start+sector.end)/2,(sector.end-sector.start)/2);
  for(const [t,side,w,de,h,kind] of rows){
   const f=choose(k,t),r=Math.hypot(w,de);
   for(const extra of [r+11,r+24,r+40,r+68]){
    const p=local(f,side*(f.halfW+extra-(k===3?5:0)),0,0);
    if(!clearAt(B,p.x,p.z,r,h,k===3?7:9))continue;
    // Align rows with one of two orientations of the urban street grid.
    tower(d.basic,d.fine,solids,{x:p.x,z:p.z,wide:w,deep:de,height:h,kind,a:k%3===0?Math.PI/12:0});break;
   }
  }
  return d;
 });
 const centerX=center.x,centerZ=center.z;
 const start=choose(0,.13);
 const terminal=(f,side)=>{
  const d=groups[0],baseY=f.y-f.halfH-13,offset=side*(f.halfW*.82);
  const point=(lat,forward)=>{const q=local(f,offset+lat,0,forward);return [q.x,q.z];};
  for(let n=0;n<5;n++){
   const span=29-n*2.5,near=-10+2.45*n,far=near+5;
   prism(d.basic,[point(-span/2,near),point(span/2,near),point(span/2,far),point(-span/2,far)].reverse(),baseY-5,baseY+n*1.35,stone,solids,'terminal laurel');
   for(let i=-4;i<=4;i++){const p=local(f,offset+i*2.35,baseY+1.35*n+.39,near+2.35);
    const poly=oct(p.x,p.z,.72,.61,0);
    prism(d.fine,poly,p.y,p.y+.46,(i+n)%3?metal:stone,null);}
  }
  const a=local(f,offset,f.y-f.halfH-1,-14);
  tag(d.root,f,'CENTRAL  /  SKY TERMINAL',22,2.2,offset,a.y,-14,'#23394d','#f8edcc');
 };
 terminal(start,-1);terminal(start,1);
 // Floating spectator balconies: kept beneath the legal floor.
 for(const [k,t,side] of [[0,.67,1],[2,.53,-1],[4,.35,-1],[6,.81,1]]){
  const f=choose(k,t),d=groups[k],x=side*(f.halfW*.76);
  const p=local(f,x,f.y-f.halfH-12);
  prism(d.basic,oct(p.x,p.z,12,6,.38),p.y-2,p.y,metal,solids,'viewing balcony');
  prism(d.basic,oct(p.x,p.z,10.6,4.85,.38),p.y,p.y+.45,stone,solids,'balcony rim');
  for(const xx of [-7.8,7.8])prism(d.basic,oct(p.x+xx,p.z,1.80,2.0),p.y-2.65,p.y-1.65,[C.cyanDeep,C.navyLit,C.navy,C.cyan],null);
 }
 // Twin independent pedestrian bridges. Place entirely below the legal floor.
 for(const [k,t,side,yDiff] of [[3,.21,-1,0],[3,.69,1,-7]]){
  const f=choose(k,t), d=groups[k], height=f.y-f.halfH-17+yDiff;
  const point=(lx,lz)=>{const p=local(f,lx,0,lz);return [p.x,p.z];};
  const p=[point(-66,-3),point(67,-3),point(67,3),point(-66,3)].reverse();
  prism(d.basic,p,height-1.2,height,stone,solids,'link bridge');
  for(let u=-63;u<63;u+=14){
   const xs=[u,u+14,u+8],d2=batches(d.orn);
   for(const zz of [-2.85,2.85]){
    const w=xs.map((x,i)=>local(f,x,height+(i===2?4.1:0),zz));
    d2.beam(w[0],w[2],.40,C.navy,.32);d2.beam(w[1],w[2],.40,C.navy,.32);
   }d2.flush();
  }
  for(const u of [-62,62]){const q=local(f,u,height,0);
   const hh=Math.min(height,f.y-f.halfH-12),rr=4.5;
   prism(d.basic,oct(q.x,q.z,rr,rr),0,hh,metal,solids,'bridge bearing');}
 }
 const streetSlab=(f,x,z,w,len,y,h,colors,d,kind)=>{
  const verts=[[-w,-len],[w,-len],[w,len],[-w,len]].map(([dx,dz])=>{const p=local(f,x+dx,0,z+dz);return [p.x,p.z];});
  // The x/z vertices must be CCW for the visible prism's convex clip.
  const area=verts.reduce((n,v,i)=>n+v[0]*verts[(i+1)%4][1]-v[1]*verts[(i+1)%4][0],0);
  prism(d.basic,area>0?verts:verts.reverse(),y-h,y,colors,solids,kind);
 };
 for(const [k,at,side,x,w,len,height] of [
  [2,.20,1,9,12,19,24],[2,.48,-1,12,13,21,19],[2,.79,1,9,11,20,19],
  [3,.28,-1,16,8,11,12],[3,.64,1,16,8,14,12],
  [4,.12,1,20,16,15,10],[4,.39,-1,14,11,19,11],[4,.61,1,16,11,18,13],[4,.83,-1,20,15,14,11],
  [6,.31,1,16,16,20,23],[6,.63,-1,18,15,20,17]]){
  const f=choose(k,at),y=f.y-f.halfH-height,d=groups[k];
  streetSlab(f,side*x,0,w,len,y,3,metal,d,'urban lower deck');
  streetSlab(f,side*x,0,w-1.45,len-1,y+.22,.22,stone,d,'lower deck fascia');
  for(let u=-4;u<=4;u++)streetSlab(f,side*x+u*w*.18,0,.09,len*.74,y+.28,.06,[C.trim,C.trim,C.trim,C.trim],d,'deck stripes');
 }
 for(const d of chunks){d.basic.flush();d.fine.flush();}
 // Background city: authored eight silhouette rows, no collision, low detail
 // (distant enough that racers can never enter/target it).
 const skyline=new T.Group();group.add(skyline);
 const distances=[418,550,653];
 for(let j=0;j<12;j++){
  const d=new T.Group();skyline.add(d);const d0=colored(d),A=(j+.4)*tau/12,values=[.08,.72,.23,.45,.12,.68,.29];
  for(let k=0;k<values.length;k++){
   const a=A+(k-3)*.053, r=distances[(j+2*k)%3]+values[(j+k)%7]*18;
   const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,h=48+110*values[(j+k)%7];
   const w=9+18*values[k],v=8+20*values[mod(k-1,7)];
   const palettes=[[0xb6adbc,0xa3a1b5,0x999cb6,0xd6c0bc],[0xb4b4c4,0xa9aabc,0x8f9db8,0xdccac5]];
   prism(d0,oct(x,z,w,v,j%2?0:.30),0,h,palettes[(j+k)%2],null);
   if(k%3===1&&h>91)prism(d0,oct(x,z,w*.59,v*.62,j%2?0:.30),h,h+13,palettes[(j+k+1)%2],null);
  }
  d0.flush();
 }
 function cull({s=0,quality,soft}={}){
  const light=quality==='light'||soft===true,s0=mod(s,L);
  for(const d of chunks){const ds=mod(s0-d.s,L),gap=Math.min(ds,L-ds);
   d.root.visible=gap<d.reach+(light?245:340);
   d.orn.visible=!light&&gap<d.reach+(d.orn.visible?105:83);
  }
  coreDetail.visible=!light; for(let i=0;i<skyline.children.length;i++)skyline.children[i].visible=!light||i%3!==0;
 }
 return {solids,chunks,floor,skyline,core:landmark,cull,center:[centerX,centerZ],cap};
}
function circuitLights(group,course){
 const L=course.COURSE_LENGTH,rows=[],gates=[]; let goal=null;
 function segment(chunk,s0,s1,side,h,thick,color,shift=0){
  const at=(s,y)=>{const f=course.sampleRace(s);return world(f,side*f.halfW+shift,y-f.halfH);};
  chunk.quad(color,at(s0,h),at(s1,h),at(s1,h+thick),at(s0,h+thick));
 }
 for(let from=0;from<L-.02;from+=37.5){
  const end=Math.min(from+37.5,L),host=new T.Group(),fine=new T.Group();group.add(host);host.add(fine);
  const d=colored(host),g=colored(fine),stripes=new T.Group();host.add(stripes);const stripeD=colored(stripes);
  for(let t=from;t<end-.01;t+=4.7){
   const b=Math.min(t+4.7,end);
   for(const s of [-1,1]){
    segment(d,t,b,s,.02,1.99,C.night);
    segment(d,t,b,s,1.60,.29,C.amberBright,-s*.085);
    const cap=(u,x)=>{const f=course.sampleRace(u);return world(f,s*(f.halfW+x),-f.halfH+1.90);};
    d.quad(C.amberBright,cap(t,-.09),cap(b,-.09),cap(b,.39),cap(t,.39));
    segment(d,t,b,s,.05,.18,C.navyLit,-s*.10);
    const f=course.sampleRace(t),q=course.sampleRace(b);
    // The bevel matches the legal outer plane; no opaque central wash.
    const stripe=(j,h)=>{const b0=course.sampleRace(j);return world(b0,s*(b0.halfW-.11),-b0.halfH+h);};
    let start=t+.085,stop=b-.09;
    if(stop-start>.5){
     const mid=.23*(stop-start);
     stripeD.quad(C.amber,stripe(start,.30),stripe(stop-mid,.30),stripe(stop,1.51),stripe(start+mid,1.51));
    }
    // Coarse upper limits only: thin emitters are not solid.
    if(Math.floor(t/4.7)%4===0){
     d.quad(C.navy,world(f,s*f.halfW,f.halfH),world(q,s*q.halfW,q.halfH),world(q,s*q.halfW,q.halfH+.13),world(f,s*f.halfW,f.halfH+.13));
     const tick=(ff,n)=>world(ff,s*(ff.halfW-.07),ff.halfH+n);
     d.quad(C.cyanDeep,tick(f,.13),tick(q,.13),tick(q,.35),tick(f,.35));
    }
   }
  }
  const interval=L/Math.round(L/24);
  for(let t=Math.ceil(from/interval)*interval;t<end;t+=interval){
   const f=course.sampleRace(t),p=(x,z)=>world(f,x,-f.halfH+.45,z);
   // Short broken forward cue, not a continuous center stripe.
   for(const side of [-1,1]){
    const ring=[p(side*2.9,-2),p(side*.10,1.60),p(side*.10,2.46),p(side*3.16,-.88)];
    const center=ring.reduce((a,b)=>a.addScaledVector(b,.25),V());
    const inset=ring.map(o=>center.clone().lerp(o,.79));
    // Use a geometric hole (four border quads), never coincident surfaces.
    for(let i=0;i<4;i++){const j=(i+1)%4;d.quad(C.navy,ring[i],ring[j],inset[j],inset[i]);}
    d.quad(C.cyan,...inset);
   }
   for(const side of [-1,1]){
    const edgeX=side*f.halfW;
    g.quad(C.navyLit,world(f,edgeX,-f.halfH,0),world(f,edgeX,-f.halfH,2.9),world(f,edgeX,-f.halfH-.74,2.9),world(f,edgeX,-f.halfH-.74,0));
   }
  }
  d.flush();g.flush();stripeD.flush();
  rows.push({from,end,host,fine,stripes,mid:(from+end)*.5});
 }
 for(const k of course.RACE_GATES){
  const host=new T.Group();group.add(host);const d=colored(host), W=k.halfW,H=k.halfH;
  for(const sx of [-1,1])for(const sy of [-1,1]){
   const pt=(x,y,n=0)=>world(k,sx*x,sy*y,n);
   d.quad(C.night,pt(W-4.6,H-.48),pt(W+.48,H-.48),pt(W+.48,H+.64),pt(W-4.6,H+.64));
   d.quad(C.night,pt(W-.48,H-4.7),pt(W+.48,H-4.7),pt(W+.48,H-.54),pt(W-.48,H-.54));
   d.quad(k.goal?C.amberBright:C.white,pt(W-4.45,H-.21,-.04),pt(W+.18,H-.21,-.04),pt(W+.18,H+.31,-.04),pt(W-4.45,H+.31,-.04));
   d.quad(C.cyan,pt(W-.21,H-4.55,-.05),pt(W+.18,H-4.55,-.05),pt(W+.18,H-.25,-.05),pt(W-.21,H-.25,-.05));
  }
  if(k.goal){
   // This arch is referenced to the exact scoring plane; rigid scenery occupies
   // only space beyond the tolerance box. Labels have physical separation.
   const f=k, groupGoal=new T.Group();groupGoal.name='LUMINA / START FINISH';host.add(groupGoal);
   const art=colored(groupGoal), accents=new T.Group(),ad=colored(accents),local=(x,y,z)=>world(f,x,y,z);
   groupGoal.add(accents);
   function solid(x0,x1,y0,y1,z0,z1,c1=C.navy,c2=C.night){
    const p=(x,y,z)=>local(x,y,z);
    art.quad(c1,p(x0,y0,z0),p(x1,y0,z0),p(x1,y1,z0),p(x0,y1,z0));
    art.quad(c2,p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1));
    art.quad(C.shadow,p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0));
    art.quad(C.green,p(x1,y0,z0),p(x1,y0,z1),p(x1,y1,z1),p(x1,y1,z0));
    art.quad(C.white,p(x0,y1,z0),p(x1,y1,z0),p(x1,y1,z1),p(x0,y1,z1));
    art.quad(C.night,p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1));
   }
   const wid=W*1.10+2.6,h=H*1.10+2.0;
   for(const side of [-1,1]){
    const x=side*(wid+3),sw0=x-2.9,sw1=x+2.9;
    solid(sw0,sw1,-h-5,h+4,-2,2);
    solid(x-2.6,x+2.6,-h-8,-h-5,-4.4,4.4,C.shadow);
    for(let i=0;i<21;i++){
     const y=-h-1.4+i*2.3;
     for(let j=0;j<2;j++){
      const a=sw0+.35+j*2.54, t=(i+j)%2?C.white:C.night;
      art.quad(t,local(a,y,-2.09),local(a+2.49,y,-2.09),local(a+2.49,y+2.25,-2.09),local(a,y+2.25,-2.09));
     }
    }
   }
   solid(-wid,wid,h+.25,h+4.0,-1.1,1.1);
   solid(-wid,wid,-h-4.2,-h-.22,-2.1,2.1);
   const tiles=20,tile=(wid*2-1)/tiles;
   for(let j=0;j<tiles;j++){
    const x=-wid+.5+j*tile, c=j%2?C.night:C.white;
    art.quad(c,local(x,h+.58,-1.175),local(x+tile-.05,h+.58,-1.175),local(x+tile-.05,h+2.84,-1.175),local(x,h+2.84,-1.175));
    art.quad(c,local(x,-h-.31,-2.175),local(x+tile-.05,-h-.31,-2.175),local(x+tile-.05,-h-2.56,-2.175),local(x,-h-2.56,-2.175));
   }
   for(const y of [h+3.40,-h-3.27])ad.quad(C.cyan,local(-wid,y,-2.25),local(wid,y,-2.25),local(wid,y+.43,-2.25),local(-wid,y+.43,-2.25));
   art.flush();ad.flush();
   const name=(name,y)=>tag(groupGoal,f,name,27,3.0,0,world(f,0,y).y,-2.52,'#132d46','#f8f0d8');
   const labels=[name('START / FINISH',h+1.7),name('START / FINISH',-h-2.4),name('FINISH',h+1.7),name('FINISH',-h-2.4)];
   labels.forEach((x,i)=>{x.visible=i<2;});
   goal={labels, accents,active:false};
  }
  d.flush();gates.push({host,s:k.s,index:k.index,halfW:W,halfH:H});
 }
 const signs=[];
 for(const [sector,t] of [[1,.12],[3,.09],[3,.57],[5,.10]]){
  const Z=course.SECTORS[sector],f=course.sampleRace(mix(Z.start,Z.end,t));
  const nf=course.sampleRace(f.s+27),sign=V(nf.normal.x-f.normal.x,0,nf.normal.z-f.normal.z).dot(V(f.right.x,0,f.right.z))>=0?1:-1;
  const host=new T.Group();group.add(host);const d=colored(host),p=(x,y,z=0)=>world(f,sign*(x-f.halfW+3),y-f.halfH+7,z);
  d.quad(C.night,p(-2.6,-1.35),p(5.7,-1.35),p(5.7,1.35),p(-2.6,1.35));
  for(const at of [0,2.8])for(const dy of [-1,1]){
   d.quad(C.cyan,p(at-1.6,dy*1,.08),p(at-.87,dy*1,.08),p(at+.89,0,.08),p(at+.05,0,.08));
  }
  // Material is double-sided; real lenses approach from negative normal.
  for(const at of [0,2.8])for(const dy of [-1,1]){
   d.quad(C.cyan,p(at-1.6,dy*1,-.08),p(at-.87,dy*1,-.08),p(at+.89,0,-.08),p(at+.05,0,-.08));
  }
  d.flush();signs.push({host,s:f.s});
 }
 return {
  update({s=0,quality,soft,gateIndex,grid=true,lap=0,phase}={}){
   group.visible=grid;const light=soft||quality==='light';
   for(const d of rows){
    const n=mod(d.mid-s,L),r=n>L/2?n-L:n;
    d.host.visible=r<(light?265:322)&&r>-(light?63:89);
    d.fine.visible=!light&&Math.abs(r)<(d.fine.visible?107:86);
    const weight=1-clamp((Math.abs(r)-(light?61:83))/(light?64:77),0,1);
    const stripe=d.stripes.children[0];
    d.stripes.visible=weight>.012;
    if(stripe)stripe.material.color.setHex(C.night).lerp(AMBER_RGB,weight);
   }
   for(const d of gates){const ahead=mod(d.s-s,L),next=d.index===gateIndex;
    d.host.visible=d.index===gates.length-1|| (next?ahead<(light?255:335)||ahead>L-36:ahead<(light?196:251)||ahead>L-29);}
   if(goal){
    const ahead=mod(L-s,L),final=phase==='finished'||(lap>=1&&ahead<218&&phase!=='countdown');
    if(final!==goal.active){
     goal.active=final;goal.labels.forEach((l,i)=>{l.visible=final?i>=2:i<2;});
     goal.accents.children.forEach(m=>m.material.color.setHex(final?C.amberBright:C.cyan));
    }
   }
   for(const d of signs){const n=mod(d.s-s,L);d.host.visible=n<(light?145:193)||n>L-12;}
  },
  layout(){return {guideChunks:rows.length,panelVertices:rows.reduce((n,g)=>n+g.host.children.reduce((m,v)=>m+(v.geometry?.attributes.position.count??0),0),0),gates:gates.map(({s,index,halfW,halfH})=>({s,index,halfW,halfH})),directionSigns:signs.length,finishActive:goal?.active};}
 };
}
function accelerationIndex(solids){
 const tile=42,tiles=new Map(), key=(x,z)=>(x+2000)*5000+(z+2000),at=x=>Math.floor(x/tile);
 for(const v of solids){const {min,max}=v.extent;
  for(let x=at(min.x);x<=at(max.x);x++)for(let z=at(min.z);z<=at(max.z);z++){
   const n=key(x,z);if(!tiles.has(n))tiles.set(n,[]);tiles.get(n).push(v);
  }
 }
 return (a,b)=>{
  if(!a||!b||!Number.isFinite(a.x+a.y+a.z+b.x+b.y+b.z))return false;
  const x0=at(Math.min(a.x,b.x)),x1=at(Math.max(a.x,b.x)),z0=at(Math.min(a.z,b.z)),z1=at(Math.max(a.z,b.z));
  let objects;
  if(x0===x1&&z0===z1)objects=tiles.get(key(x0,z0));
  else{
   const d=new Set();
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
    const row=tiles.get(key(x,z));if(row)for(const v of row)d.add(v);
   }objects=d;
  }
  return objects?firstSolid(objects,a,b):false;
 };
}

export function makeLuminaScenery({scene,course,grid=true}){
 const group=new T.Group(),skyGroup=new T.Group(),town=new T.Group(),guide=new T.Group(),items=new T.Group();
 group.name='Third course environment';group.visible=false;group.add(skyGroup,town,guide,items);scene.add(group);
 const B=bounds(course),mx=(B.x0+B.x1)/2,mz=(B.z0+B.z1)/2;
 const skydome=sky(skyGroup,mx,mz);
 const buildings=city(town,course,B),lights=circuitLights(guide,course),pickups=makePickups(items,course),ray=accelerationIndex(buildings.solids);
 let active=false,lastBg,lastFog,lastSoftSky;
 return {
  group,
  enter(){if(active)return;active=true;lastBg=scene.background;lastFog=scene.fog;lastSoftSky=scene.userData.softSky;
    scene.userData.softSky=skydome.pixels;scene.background=new T.Color(0xf4dac4);scene.fog=new T.Fog(0xdbc9c5,230,910);group.visible=true;},
  exit(){if(!active)return;active=false;group.visible=false;scene.background=lastBg;scene.fog=lastFog;if(lastSoftSky===undefined)delete scene.userData.softSky;else scene.userData.softSky=lastSoftSky;},
  tick(o={}){skydome.update(o.soft);buildings.cull(o);lights.update({...o,grid:o.grid??grid});pickups(o);},
  obstacle(a,b){
   const geom=ray(a,b);
   if(!a||!b||!Number.isFinite(a.y+b.y))return false;
   if(a.y<=0)return 0;
   const floor=b.y<=0?a.y/(a.y-b.y):false;
   return geom===false?floor:floor===false?geom:Math.min(floor,geom);
  },
  setGrid(v){grid=!!v;},setGuideOnly(v){town.visible=!v;},
  layout(){const t=(p)=>{let count=0,tris=0;p.traverseVisible(o=>{if(!o.geometry)return;count++;
    const n=o.geometry.index?.count??o.geometry.attributes.position.count;tris+=Math.round(n/3)*(o.isInstancedMesh?o.count:1);});return {count,tris};};
   return {...lights.layout(),city:t(town),ground:t(buildings.floor),visibleSkyline:t(buildings.skyline),guide:t(guide),obstacles:buildings.solids.length,towerCenter:buildings.center,towerHeight:buildings.cap};
  }
 };
}

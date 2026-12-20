// Off-shore flight research facility, with in-world, race-clock driven
// weather readouts. Decorative emissions never participate in collision.
import * as T from './vendor/three.module.js';
import {firstSolid,makePickups,tag} from './race-scenery.js';
import {weatherVisual39 as oldVisual} from './storm-weather-39.mjs';
import {weatherVisual39 as nextVisual} from './storm-weather-42.mjs';
const weatherVisual39=(c,t)=>(c.STAGE42?nextVisual:oldVisual)(c,t);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), vec=p=>V(p.x,p.y,p.z);
const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,mod=(x,n)=>((x%n)+n)%n;
const ink={slate:0x486173,deep:0x17273c,blue:0x375169,steel:0x668996,light:0xb2c2c4,white:0xe5e7d8,pale:0x879ea9,
 teal:0x7ce5d3,tealDark:0x235b66,amber:0xffd270,yellow:0xffeaad,soft:0xaca4cf,violet:0x7950b3,violetDark:0x413961};
const PLATE=[ink.light,ink.slate,ink.blue,ink.pale], PALE=[ink.white,ink.pale,ink.slate,ink.light], DARK=[ink.slate,ink.blue,ink.deep,ink.slate];
const mat=(color,alpha=1,fog=true)=>new T.MeshBasicMaterial({color,transparent:alpha<1,opacity:alpha,side:T.DoubleSide,depthWrite:alpha>=1,fog,toneMapped:false});
const pose=(f,x=0,y=0,z=0)=>V(f.x+f.right.x*x+f.up.x*y+f.normal.x*z,f.y+f.right.y*x+f.up.y*y+f.normal.y*z,f.z+f.right.z*x+f.up.z*y+f.normal.z*z);
const prismPoly=(x,z,w,d,k=.20)=>[[-1+k,-1],[1-k,-1],[1,-1+k],[1,1-k],[1-k,1],[-1+k,1],[-1,1-k],[-1,-1+k]].map(([a,b])=>[x+a*w,z+b*d]);
const rect=(x,z,w,d)=>[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]];
const flat=(p)=>[p.x,p.z];
function sealed(g,opts={}){
 const result=new Map();
 const get=c=>{if(!result.has(c))result.set(c,[]);return result.get(c);};
 function tri(c,a,b,d){const t=get(c);t.push(a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z);}
 return {tri,quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e);},
  flush(){const out=[];for(const [c,p] of result){
   const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(p,3));m.computeBoundingSphere();
   const o=new T.Mesh(m,mat(c,opts.opacity??1,opts.fog??true));g.add(o);out.push(o);
  }return out;}
 };
}
const ID=new T.Matrix4().identity().elements;
function prism(draw,poly,bottom,top,colors,solids,kind='fixture'){
 const P=poly.map(([x,z])=>V(x,bottom,z)),Q=poly.map(([x,z])=>V(x,top,z)),extent=new T.Box3().setFromPoints([...P,...Q]);
 const planes=[[0,1,0,top],[0,-1,0,-bottom]];
 for(let i=0;i<P.length;i++){const j=(i+1)%P.length,nx=P[j].z-P[i].z,nz=P[i].x-P[j].x,shade=(nx-nz)/Math.hypot(nx,nz);
  planes.push([nx,0,nz,nx*P[i].x+nz*P[i].z]);
  draw.quad(shade>.28?colors[0]:shade<-.22?colors[2]:colors[1],P[i],P[j],Q[j],Q[i]);
 }
 for(let i=1;i<P.length-1;i++){draw.tri(colors[3],Q[0],Q[i],Q[i+1]);draw.tri(colors[2],P[0],P[i+1],P[i]);}
 if(solids)solids.push({i:ID,extent,planes,kind});
}
function tube(B,a,b,r,color,clip=9){
 const axis=b.clone().sub(a).normalize(),u=V(0,1,0);
 if(Math.abs(axis.dot(u))>.9)u.set(1,0,0);
 u.cross(axis).normalize();const v=axis.clone().cross(u).normalize();
 const get=(p,t)=>p.clone().addScaledVector(u,r*Math.cos(t)).addScaledVector(v,r*Math.sin(t));
 for(let i=0;i<clip;i++){const t=i*TAU/clip,s=(i+1)*TAU/clip;
  B.quad(color[i%color.length],get(a,t),get(a,s),get(b,s),get(b,t));
 }
}
function ring(draw,{c,r,w,h,u,v},colors,solidList=null,n=22){
 // Construct a segmented annular bulkhead; each obstacle polygon is
 // bounded by the actual mesh, so the bore is never a false solid disk.
 const axis=vec(u).cross(vec(v)).normalize();
 const p=(t,k,z=0)=>c.clone().addScaledVector(vec(u),Math.cos(t)*k).addScaledVector(vec(v),Math.sin(t)*k).addScaledVector(axis,z);
 for(let j=0;j<n;j++){
  const a=j*TAU/n,b=(j+1)*TAU/n,hi=r+w,lo=r-w;
  const P=[p(a,hi,-h),p(b,hi,-h),p(b,lo,-h),p(a,lo,-h),p(a,hi,h),p(b,hi,h),p(b,lo,h),p(a,lo,h)];
  const quads=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]];
  quads.forEach((q,i)=>draw.quad(colors[(i+j)%colors.length],...q.map(k=>P[k])));
  if(solidList){
   const mid=P.reduce((m,p)=>m.add(p),V()).multiplyScalar(.125);
   const planes=quads.map(([a,b,c])=>{const t=P[b].clone().sub(P[a]).cross(P[c].clone().sub(P[a])).normalize();
    if(t.dot(mid.clone().sub(P[a]))>0)t.negate();
    return [t.x,t.y,t.z,t.dot(P[a])];});
   solidList.push({i:ID,extent:new T.Box3().setFromPoints(P),planes,kind:'weather ring'});
  }
 }
}
const sample=(c,k,t)=>c.sampleRace(mix(c.SECTORS[k].start,c.SECTORS[k].end,t));
function envelope(c){const rows=[];for(let s=0;s<c.COURSE_LENGTH;s+=3.4)rows.push(c.sampleRace(s));return rows;}
function clear(rows,p,r){return rows.every(f=>Math.hypot(p.x-f.x,p.z-f.z)>f.halfW+r+9|| Math.abs(p.y-f.y)>f.halfH+r+9);}
function atmosphere(group,c){
 const c0=c.sampleRace(c.COURSE_LENGTH*.35),c1=c.sampleRace(c.COURSE_LENGTH*.87),ctr=vec(c0).lerp(vec(c1),.5);
 const cloud=new T.Group();cloud.name='Cloud sea';group.add(cloud);
 // A smooth vertical palette baked into a 16×128 sky texture. Canvas3D
 // and WebGL use the same mesh and sRGB swatch, without any exposure pulse.
 const R=1110,n=36,y=[-195,-95,61,130,213,325,470,700,905,1140],lo=new T.Color(0xb6c1c6),hi=new T.Color(0x516d94);
 const p=(i,k)=>{const a=k*TAU/n,h=y[i],r=R*Math.sqrt(Math.max(.01,1-.7*(h-125)**2/1140**2));return V(ctr.x+Math.cos(a)*r,h,ctr.z+Math.sin(a)*r);};
 if(globalThis.document?.createElement){
  const canvas=document.createElement('canvas');canvas.width=4;canvas.height=160;const ctx=canvas.getContext('2d');
  if(ctx){const grad=ctx.createLinearGradient(0,0,0,160);grad.addColorStop(0,'#526b8f');grad.addColorStop(.25,'#647b9c');grad.addColorStop(.48,'#7d93af');grad.addColorStop(.69,'#a5b7c5');grad.addColorStop(.81,'#c6cdce');grad.addColorStop(1,'#aab9c5');
   ctx.fillStyle=grad;ctx.fillRect(0,0,4,160);
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
   const pt=[],uv=[],tri=(a,b,c)=>[a,b,c].forEach(({p,v})=>{pt.push(p.x,p.y,p.z);uv.push(.5,v);});
   const q=(i,k)=>({p:p(i,k),v:(y[i]-y[0])/(y.at(-1)-y[0])});
   for(let i=0;i<y.length-1;i++)for(let k=0;k<n;k++){tri(q(i,k),q(i,k+1),q(i+1,k+1));tri(q(i,k),q(i+1,k+1),q(i+1,k));}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pt,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingSphere();
   const m=mat(0xffffff,1,false);m.map=map;group.add(new T.Mesh(g,m));
  }
 }else{
  const d=sealed(group,{fog:false});for(let i=0;i<y.length-1;i++)for(let k=0;k<n;k++)
    d.quad(lo.clone().lerp(hi,i/(y.length-2)).getHex(),p(i,k),p(i,k+1),p(i+1,k+1),p(i+1,k));
  d.flush();
 }
 const layers=[],hues=[0xb9c5ca,0xc9d0cb,0xaabac3,0x9eafbd,0xb0bcc6];
 for(let i=0;i<28;i++){
  const a=(i%14+.31*(i>13))*TAU/14,r=(i>13?435:210)+(i*19)%75,
   x=ctr.x+Math.cos(a)*r,z=ctr.z+Math.sin(a)*r,w=100+(i*37)%75,depth=66+(i*29)%98,base=43+(i*17)%37;
  const layer=new T.Group();cloud.add(layer);layers.push(layer);const d=sealed(layer), poly=(rad,t,h)=>V(x+Math.cos(t)*w*rad,h,z+Math.sin(t)*depth*rad);
  for(let j=0;j<10;j++){
   const q=j*TAU/10,w0=(j+1)*TAU/10,h=base+10;
   const b0=base+5+(i+j*3)%10,b1=base+5+(i+(j+1)*3%30)%10;
   d.tri(hues[(i+1)%hues.length],V(x,h+9,z),poly(.57,q,b0+9),poly(.57,w0,b1+9));
   d.quad(hues[i%hues.length],poly(.57,q,b0+9),poly(.57,w0,b1+9),poly(1,w0,base-2),poly(1,q,base-2));
  }d.flush();
 }
 return {update({quality,soft,clock=0}){const light=soft||quality==='light';
  for(let i=0;i<layers.length;i++)layers[i].visible=!light||i%3!==0;
  cloud.position.set(Math.sin(clock*.052)*5,0,Math.cos(clock*.041)*3);
 }};
}
function platform(draw,p,w,d,h,solids,kind){
 const top=prismPoly(p.x,p.z,w,d),skirt=prismPoly(p.x,p.z,w*.84,d*.83,.27);
 prism(draw,top,p.y-h*.32,p.y,PLATE,solids,kind);
 prism(draw,skirt,p.y-h,p.y-h*.32,DARK,solids,kind);
 const width=w*.74;
 for(const side of [-1,1]){
  prism(draw,rect(p.x,p.z+side*d*.68,width,.56),p.y+.04,p.y+.43,[ink.teal,ink.teal,ink.tealDark,ink.teal],null);
 }
}
function city(group,course){
 const rows=envelope(course),parts=[],solids=[],L=course.COURSE_LENGTH;
 const at=(i,t)=>sample(course,i,t);
 function chunk(k){
  const sc=course.SECTORS[k],root=new T.Group(),orn=new T.Group();root.name='Relay district '+k;root.add(orn);group.add(root);
  const ret={root,orn,d:sealed(root),f:sealed(orn),s:(sc.start+sc.end)*.5,reach:(sc.end-sc.start)*.5};
  parts.push(ret);return ret;
 }
 const ds=course.SECTORS.map((s,i)=>chunk(i));
 const placement=(f,side,r,y=0,pad=0)=>{
  for(const extra of [0,8,18,36,58,84]){
   const p=pose(f,side*(f.halfW+r+pad+extra),y);
   if(clear(rows,p,r))return p;
  }return null;
 };
 const terminal=at(0,.16);
 for(const side of [-1,1]){
  const f=terminal,y0=-f.halfH-13,x=side*(f.halfW*.68),v=pose(f,x,y0);
  platform(ds[0].d,v,19,25,10,solids,'terminal deck');
  for(let k=0;k<4;k++){
   const u=pose(f,x+side*(1+k*3.6),y0+k*1.7,k*.9);
   prism(ds[0].d,rect(u.x,u.z,1.65,16.4-k*.77),u.y-.6,u.y+.82,k%2?PLATE:PALE,solids,'grandstand');
   for(let n=-4;n<=4;n++){
    const s=pose(f,x+side*(1+k*3.6),y0+k*1.7+1.11,n*3.13);
    prism(ds[0].f,rect(s.x,s.z,.5,.48),s.y,s.y+.38,n%3===0?PLATE:DARK,null);
   }
  }
  const panel=tag(ds[0].root,f,'RELAY  /  FIELD CONTROL',23,2.1,x,v.y+2,0,'#273c53','#d4dfd8');
  panel.material.fog=false;
 }
 // Weather wheel: vertical bore, double lip, blade apron and feeder drums.
 const arc=at(1,.50),wheel=placement(arc,1,40,0,10)??placement(arc,-1,40,0,10);
 if(wheel){
  const {d,f}=ds[1],u=vec(arc.normal),v=V(0,1,0),W={c:wheel,r:32,w:5.7,h:3.8,u,v};
  ring(d,W,[ink.slate,ink.pale,ink.blue,ink.light],solids,24);
  ring(f,{...W,r:36.7,w:.41,h:4.05},[ink.teal,ink.slate],null,24);
  const axial=u.clone().cross(v).normalize();
  const shaft0=wheel.clone().addScaledVector(axial,-13),shaft1=wheel.clone().addScaledVector(axial,13);
  tube(d,shaft0,shaft1,6,[ink.blue,ink.white,ink.slate],12);
  for(let i=0;i<8;i++){const a=i*TAU/8+.17,q=a+.24,s=(t,r,z)=>wheel.clone().addScaledVector(u,Math.cos(t)*r).addScaledVector(v,Math.sin(t)*r).addScaledVector(axial,z);
    d.quad(i%2?ink.light:ink.pale,s(a,6,0),s(q,26,0),s(q+.14,25,0),s(a+.13,8,0));}
  for(const side of [-1,1]){const q=wheel.clone().addScaledVector(axial,side*13);q.y-=43;platform(d,q,18,13,11,solids,'wheel float');}
 }
 // Broad fan housings and power field emitters. Unlit structure occupies
 // space only outside/beneath the race envelope; filled effects are never solid.
 for(const [k,t,bias] of [[2,.08,-1],[2,.36,-1],[2,.57,-1],[4,.16,1],[4,.32,-1]]){
  const f=at(k,t),d=ds[k],side=k===2?(course.WEATHER_ZONES?.wind?.dir??1)*-1:bias;
  const pod=placement(f,side,14,-4,5);
  if(!pod)continue;
  const v=V(0,1,0),u=vec(f.normal), R=k===2?9.3:8.8;
  platform(d.d,pod.clone().add(V(0,-17,0)),13,15,10,solids,'weather float');
  if(k===2){
   ring(d.d,{c:pod,r:R,w:3.0,h:5.2,u,v},[ink.slate,ink.light,ink.blue,ink.pale],solids,12);
   ring(d.f,{c:pod,r:R+1.1,w:.47,h:5.31,u,v},[ink.teal,ink.tealDark],null,12);
   for(let i=0;i<4;i++){const q=i*TAU/4,s=(t,r)=>pod.clone().addScaledVector(u,Math.cos(t)*r).addScaledVector(v,Math.sin(t)*r);
    d.d.quad(ink.blue,s(q,1),s(q+.14,6),s(q+.52,5),s(q+.4,1));}
  }else{
   prism(d.d,prismPoly(pod.x,pod.z,5.6,5.6),pod.y-19,pod.y+12,PLATE,solids,'field emitter');
   for(const dy of [-2,5,11])ring(d.d,{c:pod.clone().add(V(0,dy,0)),r:7.5,w:1.5,h:.66,u:V(1,0,0),v:V(0,0,1)},[ink.light,ink.slate,ink.blue],solids,12);
  }
 }
 // Large conductor tower and crown radiators near the second engineered bend.
 const s=at(5,.52),stack=placement(s,1,23,4,5)??placement(s,-1,23,4,5);
 if(stack){
  const {d,f}=ds[5];platform(d,stack.clone().add(V(0,-54,0)),24,24,15,solids,'conductor carrier');
  prism(d,prismPoly(stack.x,stack.z,7.7,7.7),stack.y-52,stack.y+40,PLATE,solids,'conductor mast');
  for(const [r,h] of [[21,-7],[17,10],[12.5,27]]){
   const pose={c:stack.clone().add(V(0,h,0)),r,w:2.35,h:1.3,u:V(1,0,0),v:V(0,0,1)};
   ring(d,pose,[ink.slate,ink.light,ink.blue],solids,20);
   ring(f,{...pose,w:.48,h:1.39},[ink.tealDark,ink.pale],null,20);
  }
  for(const x of [-4.1,4.1])prism(d,prismPoly(stack.x+x,stack.z,.68,.79),stack.y+35,stack.y+53,PALE,solids,'antenna mast');
 }
 for(const [k,t,side] of [[0,.79,1],[1,.1,-1],[4,.39,-1],[4,.69,1],[6,.16,-1],[6,.55,1]]){
  const f=at(k,t),p=pose(f,side*(f.halfW+13),-f.halfH-27),d=ds[k];
  platform(d.d,p,12,20,12,solids,'remote race service float');
  for(const x of [-4,6])prism(d.d,prismPoly(p.x+x,p.z+1,3,4),p.y+.25,p.y+5.2,PALE,solids,'remote control cabin');
 }
 // The two separated decks pass the central truss assembly on
 // opposite sides. Connect the upper/lower flight levels visually
 // without putting a false obstacle in either legal volume.
 if(course.CROSSINGS?.length===2){
  const [a,b]=[...course.CROSSINGS].sort((u,v)=>v.y-u.y),high=course.sampleRace(a.s),low=course.sampleRace(b.s);
  const level=(high.y-high.halfH+low.y+low.halfH)*.5,mid=V((high.x+low.x)*.5,level,(high.z+low.z)*.5);
  const d=ds[3];d.extraCross=a.s;
  platform(d.d,mid,24,25,4.4,solids,'central transfer platform');
  const stacks=[[mid.x-34,mid.z-14],[mid.x+33,mid.z+15]];
  for(const [cx,cz] of stacks){
   if(rows.some(f=>Math.hypot(f.x-cx,f.z-cz)<f.halfW+7&&Math.abs(f.y-level)<f.halfH+12))continue;
   prism(d.d,prismPoly(cx,cz,3.2,4.2),level-11,level+11,PLATE,solids,'weather control array');
   ring(d.d,{c:V(cx,level+12,cz),r:6.2,w:1.35,h:1.55,u:V(1,0,0),v:V(0,1,0)},[ink.slate,ink.light,ink.blue],solids,12);
  }
  for(const u of [high,low]){
   const surface=tag(d.root,u,u===high?'UPPER LEVEL':'LOWER LEVEL',20,2.5,0,level,u===high?8:-12,'#233b51',u===high?'#e9dab6':'#8fe0d8');
   surface.material.fog=false;
  }
 }
 for(const d of parts){d.d.flush();d.f.flush();}
 return {solids,update({s=0,quality,soft}={}){
  const light=soft||quality==='light';
  for(const p of parts){const x=mod(s-p.s,L),alt=Number.isFinite(p.extraCross)?mod(s-p.extraCross,L):Infinity,d=Math.min(x,L-x,alt,Math.abs(L-alt));p.root.visible=d<p.reach+(light?245:350);
   p.orn.visible=!light&&d<p.reach+110;}
 }};
}
function lights(root,course){
 const rail=[],gates=[],L=course.COURSE_LENGTH,gateGoal=course.RACE_GATES.find(g=>g.goal);
 const frame=(s)=>course.sampleRace(s);
 for(let start=0;start<L;start+=36){
  const end=Math.min(start+36,L),host=new T.Group();root.add(host);const d=sealed(host);
  for(let at=start;at<end-.01;at+=5){
   const f=frame(at),g=frame(Math.min(end,at+5));
   for(const u of [-1,1]){
    const b=(q,h,inset=.0)=>pose(q,u*(q.halfW-inset),-q.halfH+h);
    d.quad(ink.deep,b(f,.01),b(g,.01),b(g,1.9),b(f,1.9));
    // Alternating physical panels: no coplanar inset behind amber foil.
    const s0=frame(at+.11),s1=frame(Math.min(end,at+2.95)),s2=frame(Math.min(end,at+3.95));
    if(end-at>.48)d.quad(ink.amber,b(s0,.39,.14),b(s1,.39,.14),b(s2,1.41,.14),b(frame(Math.min(end,at+1)),1.41,.14));
    d.quad(ink.yellow,b(f,1.51,.17),b(g,1.51,.17),b(g,1.72,.17),b(f,1.72,.17));
    if(Math.floor(at/5)%4===0)d.quad(ink.teal,pose(f,u*f.halfW,f.halfH+.04),pose(g,u*g.halfW,g.halfH+.04),pose(g,u*g.halfW,g.halfH+.28),pose(f,u*f.halfW,f.halfH+.28));
   }
  }
  const pitch=L/Math.round(L/28);
  for(let t=Math.ceil(start/pitch)*pitch;t<end;t+=pitch){
   const f=frame(t),p=(x,y=0,z=0)=>pose(f,x,y-f.halfH+.49,z);
   const upstairs=course.CROSSINGS?.some(c=>c.level==='upper'&&Math.abs(c.s-t)<75);
   // Offset the two colored surfaces in world space, not in projection.
   for(const side of [-1,1]){
    d.quad(ink.deep,p(side*3,-.02,-2.3),p(side*.09,-.02,1.7),p(side*.09,-.02,2.54),p(side*3.23,-.02,-.84));
    d.quad(upstairs?ink.white:ink.teal,p(side*2.53,.14,-1.63),p(side*.13,.14,1.84),p(side*.13,.14,2.16),p(side*2.72,.14,-.97));
   }
  }
  d.flush();rail.push({s:(start+end)*.5,host});
 }
 let finishTag, normalTag;
 for(const g of course.RACE_GATES){
  const host=new T.Group();root.add(host);const d=sealed(host),W=g.halfW,H=g.halfH;
  const at=(x,y,z=0)=>pose(g,x,y,z),panel=(C,x,y,w,h,z=0)=>d.quad(C,at(x,y,z),at(x+w,y,z),at(x+w,y+h,z),at(x,y+h,z));
  for(const sx of [-1,1])for(const sy of [-1,1]){
   const x0=sx>0?W-.52:-W-.55,y0=sy>0?H-4.65:-H-.55;
   panel(ink.deep,x0,y0,1.08,5.19);
   panel(ink.deep,sx>0?W-4.88:-W-.42,sy*H-.51,5.32,1.02);
   panel(ink.white,x0+.31,y0+.16,.35,4.84,-.11);
   panel(ink.white,sx>0?W-4.58:-W-.20,sy*H-.15,4.78,.31,-.10);
  }
  if(g.goal){
   panel(ink.deep,-W-4,H+.02,2*W+8,5.5,.02);
   panel(ink.deep,-W-4,-H-4.48,2*W+8,4.45,.02);
   for(const x of [-W-4,W])panel(ink.deep,x,-H,4,2*H,.02);
   for(let i=0;i<24;i++){const x=-W+i*W/12,dx=W/12-.12;
    for(let j=0;j<2;j++){
     const c=(i+j)%2?ink.white:ink.deep;
     panel(c,x,H+.35+j*1.1,dx,1.04,-.12);
     panel(c,x,-H-2.43+j*1.1,dx,1.04,-.12);
    }
   }
   for(const x of [-W-3.5,W+.58])for(let j=0;j<9;j++)
    for(let i=0;i<2;i++)panel((i+j)%2?ink.white:ink.blue,x+i*1.4,-H+2+j*(2*H-4)/9,1.37,(2*H-4)/9-.05,-.11);
   const panelY=at(0,H+3.98,-.16).y;
   normalTag=tag(host,g,'START  /  FINISH',40,3.65,0,panelY,-.33,'#25384d','#f0eee0');
   finishTag=tag(host,g,'F I N I S H',39,3.65,0,panelY,-.37,'#433b57','#ffe5a4');
   finishTag.visible=false;
  }
  d.flush();gates.push({s:g.s,host,index:g.index,goal:g.goal,halfW:W,halfH:H});
 }
 // Start arch landmarks are decorative: mark the plane and do not
 // occupy any legal traversable cell. Gate sensors remain authoritative.
 return {tick({s=0,lap=0,quality,soft,gateIndex,phase,grid=true}={}){
  root.visible=grid;const light=soft||quality==='light';
  for(const r of rail){const x=mod(r.s-s,L);r.host.visible=x<(light?174:245)||x>L-41;}
  for(const g of gates){
   const a=mod(g.s-s,L),next=g.index===gateIndex;
   g.host.visible=g.goal?a<(light?309:390)||a>L-38:next?a<(light?260:325)||a>L-14:a<(light?164:215)||a>L-10;
  }
  if(normalTag){const final=lap>=1&&phase!=='countdown';normalTag.visible=!final;finishTag.visible=final;}
 },data:()=>({gateDimensions:gates.map(({s,index,goal,halfW,halfH})=>({s,index,goal,halfW,halfH})),goalStation:gateGoal?.s,gateText:finishTag?.visible?'FINISH':'START / FINISH',chunks:rail.length})};
}
// Bounded local effects: charge arcs and metal fragments at the actual
// aircraft only when a physical hit event was emitted. No full-screen flash.
function fieldHit42(root){
 const slots=Array.from({length:4},()=>{
  const host=new T.Group(),colors=[0xe2a7ff,0xffd38b],parts=[];
  for(const color of colors){
   const geo=new T.BufferGeometry(),vertices=new Float32Array(16*18);
   geo.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage));
   const mesh=new T.Mesh(geo,mat(color,.85,false));mesh.frustumCulled=false;mesh.renderOrder=9;mesh.visible=false;
   host.add(mesh);parts.push({mesh,vertices});
  }
  host.visible=false;root.add(host);return {host,parts,time:-1,kind:-1};
 });
 return ({events,elapsed=0,body,camera,soft,quality,phase}={})=>{
  if(phase==='countdown'||!body){for(const s of slots){s.time=-1;s.host.visible=false;}return;}
  for(const e of events??[]){
   const kind=e.type==='weather-pulse39'?0:e.type==='weather-shutter40'?1:-1;
   if(kind<0||!e.where||slots.some(s=>s.time===e.time&&s.pilot===e.pilot))continue;
   const distance=Math.hypot(e.where.x-body.x,e.where.y-body.y,e.where.z-body.z);
   if(e.pilot!==0&&distance>(soft||quality==='light'?35:68))continue;
   const s=slots.find(o=>o.time<elapsed-.46)??slots.reduce((a,b)=>a.time<b.time?a:b);
   s.host.position.copy(e.where);s.hit=vec(e.where);s.time=e.time;s.kind=kind;s.pilot=e.pilot;
   s.parts.forEach(({mesh},k)=>mesh.visible=k===kind);
  }
  const cameraRight=V(1,0,0);if(camera?.quaternion)cameraRight.applyQuaternion(camera.quaternion);
  for(const s of slots){
   const age=elapsed-s.time,k=s.kind;
   s.host.visible=s.time>=0&&age<.45&&age>=0;
   if(!s.host.visible)continue;
   // The pulse wakes across the moving airframe; the shutter sparks stay
   // at the strike location, so a passed obstacle does not follow the rig.
   if(k===0&&s.pilot===0)s.host.position.copy(s.hit).lerp({x:body.x,y:body.y+.67,z:body.z},.89);
   const {mesh,vertices}=s.parts[k],count=soft||quality==='light'?5:8,alpha=1-age/.45;
   let n=0;
   for(let i=0;i<count;i++){
    const a=i*2.4+s.pilot*.37,ex=Math.cos(a),ez=Math.sin(a),l=.30+((i*31)%7)*.092,dy=((i*17)%7-3)*.17;
    const head=V(ex*(.44+age*(k?13:8))*l,dy*(1+age*5)+age*.22,ez*(.48+age*(k?13:8))*l);
    const mid=head.clone().multiplyScalar(.74).addScaledVector(cameraRight,k?0:(i%2?1:-1)*.12*alpha);
    const tail=head.clone().multiplyScalar(k?.50:.34);
    const offset=(k?.061:.082)*alpha;
    for(const [A,B] of [[head,mid],[mid,tail]]){
     const put=(p,w)=>{vertices[n++]=p.x+cameraRight.x*w;vertices[n++]=p.y+cameraRight.y*w;vertices[n++]=p.z+cameraRight.z*w;};
     put(A,offset);put(A,-offset);put(B,-offset*.52);put(A,offset);put(B,-offset*.52);put(B,offset*.52);
    }
   }
   mesh.geometry.setDrawRange(0,n/3);mesh.geometry.attributes.position.needsUpdate=true;
   mesh.material.opacity=alpha*.78;
  }
 };
}
function shutterVisual(root,course){
 const zone=course.WEATHER_ZONES.shutter,L=course.COURSE_LENGTH;
 if(!zone)return null;
 const mount=new T.Group(),panel=new T.Group(),f=course.sampleRace((zone.start+zone.end)*.5);
 mount.name='Moving clearance shutter';root.add(mount);mount.add(panel);
 const size=weatherVisual39(course,0).shutter,axis=new T.Matrix4().makeBasis(vec(f.right),vec(f.up),vec(f.normal).negate());
 mount.quaternion.setFromRotationMatrix(axis);mount.position.copy(vec(f));
 const h=size.ceiling-size.floor,z=zone.end-zone.start,y=(size.floor+size.ceiling)*.5;
 const wedge=(w,h,d,x,y,z,color)=>{const ob=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color));ob.position.set(x,y,z);return ob;};
 panel.add(wedge(size.width,h,z,0,y,0,ink.slate),wedge(size.width,.65,z+.25,0,size.ceiling-.34,0,ink.deep));
 const trim=wedge(size.width*.89,.62,.15,0,size.ceiling-1.65,z*.5+.08,ink.amber);panel.add(trim);
 for(const x of [-.36,-.18,0,.18,.36]){
  const rib=wedge(size.width*.075,h*.75,.35,size.width*x,y,z*.50+.16,ink.pale);panel.add(rib);
 }
 const housing=new T.Group();mount.add(housing);
 const sides=zone.alternate42?[1,-1]:[size.side];
 const housings=sides.map(side=>{
  const off=side*(size.guideHalfW+(course.STAGE42?size.width*.89:29));
  const mountPart=wedge(8,h+2,z+1.6,off,y+.2,0,ink.deep);
  const light=wedge(.76,1.95,1,off-side*3,size.ceiling+.78,z*.49,ink.teal);
  housing.add(mountPart,light);return {side,light};
 });
 const markers=new T.Group();root.add(markers);const c=0xacdde4,m=0x344f70;
 // Amber ghost outline predicts the extended silhouette, without removing
 // the real open teal escape lane. Both use the panel's physical box.
 const pre=new T.Group(),clearGuide=new T.Group();mount.add(pre,clearGuide);
 if(course.STAGE42){
  const inner=zone.inner,outer=f.halfW+.55,w=Math.abs(outer-inner),cx=(inner+outer)*.5;
  pre.add(wedge(w,.79,.18,cx,size.ceiling,z*.5+.14,ink.violetDark),wedge(.68,h,.18,inner,y,z*.5+.14,ink.violetDark),
      wedge(w,.44,.17,cx,size.ceiling,z*.5+.30,ink.amber),wedge(w,.34,.18,cx,size.floor,z*.5+.31,ink.amber),
      wedge(.39,h,.18,inner,y,z*.5+.30,ink.amber),wedge(.34,h,.18,outer,y,z*.5+.30,ink.amber));
  const safe=inner-(f.halfW+inner)*.54;
  clearGuide.add(wedge(Math.abs(safe-inner)*1.6,.40,.29,safe,-f.halfH+1.20,z*.5+.32,ink.teal));
  const stripeDraw=sealed(panel),K=size.ceiling-1.66,D=z*.5+.17;
  for(let i=0;i<11;i++){
   const X=size.width*(-.39+i*.077);
   stripeDraw.quad(ink.deep,V(X-.36,K-.31,D),V(X+.11,K-.31,D),V(X+.47,K+.31,D),V(X,K+.31,D));
  }
  stripeDraw.flush();
 }
 const signs=sides.map(side=>{
  const host=new T.Group();markers.add(host);const d=sealed(host);
  for(const s of [zone.start-73,zone.start-39,zone.start-12]){
   const g=course.sampleRace(s),xx=-side*g.halfW*.53;
   const q=(x,y,b=0)=>pose(g,xx+x,-g.halfH+(course.STAGE42?11:7)+y,b);
   d.quad(m,q(-5.7,-1.7),q(5.7,-1.7),q(5.7,1.7),q(-5.7,1.7));
   for(const x0 of [-3,0,3]){
    const a=-side,pt=(x,y)=>q(x0+a*x,y,-.17);
    d.quad(c,pt(-1.22,-1.11),pt(-.47,-1.11),pt(.94,0),pt(.20,0));
    d.quad(c,pt(-1.22,1.11),pt(-.47,1.11),pt(.94,0),pt(.20,0));
   }
  }
  d.flush();return {side,host};
 });
 let current=size,visible=false;
 return {update({s=0,elapsed=0,phase,soft,quality}){
  const lightDraw=soft||quality==='light',ahead=mod(zone.start-s,L),behind=mod(s-zone.end,L);
  visible=ahead<(lightDraw?235:285)||behind<18;
  mount.visible=markers.visible=visible;
  const x=weatherVisual39(course,phase==='countdown'?-zone.offset-1:elapsed).shutter;current=x;
  panel.position.x=x.center;
  pre.visible=x.phase==='warning';pre.scale.x=x.side;clearGuide.visible=!!course.STAGE42&&x.phase!=='clear';clearGuide.scale.x=x.side;for(const {side,host} of signs)host.visible=side===x.side&&(!course.STAGE42||x.phase!=='clear');
  const tone=x.phase==='warning'?0xffd178:x.phase==='active'?(course.STAGE42?0xff9169:0x91dbe5):0x6f9ba9;
  for(const {side,light} of housings)light.material.color.setHex(side===x.side?tone:ink.steel);trim.material.color.setHex(tone);
 },row:()=>({shutterVisible:visible,shutterPhase:current.phase,shutterX:current.center,
  shutterWidth:current.width,shutterSide:current.side,shutterWindow:[current.minX,current.maxX]})};
}
function weather(root,course){
 const Z=course.WEATHER_ZONES,L=course.COURSE_LENGTH;
 let activePhase='clear',pulseVisible=false;const wind=[],shutter=shutterVisual(root,course),feedback=course.STAGE42?fieldHit42(root):null;
 const alpha=.61;
 const makeWind=(spec,name)=>{
  const host=new T.Group();host.name=name;root.add(host);const d=sealed(host,{opacity:alpha});
  for(let along=spec.start+4;along<spec.end;along+=11){
   const f=course.sampleRace(along),u=spec.dir,x=spec.center;
   for(const y of [-f.halfH+1.30,5.5]){
    for(let k=-1;k<=1;k++){
     const w=spec.halfW*.31,base=x+k*w*1.51;
     const p=(a,b)=>pose(f,base+a*u,y,b);
     const a=p(-w,-.34),b=p(w*.48,-.34),c=p(w*.48,.34),e=p(-w,.34);
     d.quad(ink.teal,a,b,c,e);d.tri(ink.teal,p(w*.37,-1.66),p(w,0),p(w*.37,1.66));
    }
   }
  }
  d.flush();
  // Early, repeated direction panel in front of pilots instead of a warning HUD.
  const signs=new T.Group();host.add(signs);const h=sealed(signs);
  for(const s of [spec.start-49,spec.start-17,spec.start+6]){
   const f=course.sampleRace(s),x=spec.dir*(f.halfW*.64);
   const p=(a,b,z=0)=>pose(f,x+a,-f.halfH+7+b,z);
   h.quad(ink.tealDark,p(-5.8,-1.85),p(5.8,-1.85),p(5.8,1.85),p(-5.8,1.85));
   for(let k=-1;k<=1;k++){
    const a=spec.dir*(k*3.5),v=(b,c)=>p(a+b*spec.dir,c,-.18);
    h.quad(ink.teal,v(-1.30,-1.24),v(-.52,-1.24),v(.66,0),v(-.20,0));
    h.quad(ink.teal,v(-1.30,1.24),v(-.52,1.24),v(.66,0),v(-.20,0));
   }
  }
  if(course.STAGE42)for(const s of [spec.start-45,spec.start-14,spec.start+26]){
   const f=course.sampleRace(s),x=-spec.dir*f.halfW*.64,y=Math.min(f.halfH-6,12);
   const p=(a,b)=>pose(f,x+a,y+b,-.24);
   h.quad(0x194653,p(-4.1,-1.7),p(4.1,-1.7),p(4.1,1.7),p(-4.1,1.7));
   for(const off of [-1.5,1.5]){
    h.quad(ink.teal,p(off-1.12,-.88),p(off-.62,-.88),p(off+.24,.67),p(off,.98));
    h.quad(ink.teal,p(off+1.12,-.88),p(off+.62,-.88),p(off-.24,.67),p(off,.98));
   }
  }
  h.flush();
  const vanes=[];
  for(const station of [spec.start-28,spec.start+18,(spec.start+spec.end)*.5]){
   const f=course.sampleRace(station),axis=new T.Group(),fin=new T.Mesh(new T.BoxGeometry(5.7,1.75,.7),mat(ink.teal));
   axis.position.copy(pose(f,-spec.dir*f.halfW*.71,-f.halfH+6.1));
   axis.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(vec(f.right),vec(f.up),vec(f.normal).negate()));
   const swing=new T.Group(),pole=new T.Mesh(new T.BoxGeometry(.26,6.8,.26),mat(ink.slate));
   pole.position.y=-3.2;axis.add(pole,swing);swing.add(fin);fin.position.x=spec.dir*2.7;host.add(axis);vanes.push(swing);
  }
  wind.push({spec,host,vanes});
 };
 makeWind(Z.wind,'Cross-flow guidance');
 if(Z.breeze)makeWind(Z.breeze,'Secondary cross-flow guidance');
 const p=Z.pulse, marker=new T.Group(),f0=course.sampleRace(p.start),early=new T.Group(),tape=new T.Group();
 marker.name='Weather phase boundary';root.add(marker);marker.add(early,tape);
 const staticSafe=sealed(tape),edges=sealed(tape,{opacity:.89}),face=sealed(tape,{opacity:.19}), streak=sealed(tape,{opacity:.48}), status=sealed(early);
 for(const s0 of [p.start-58,p.start-31,p.start-8]){
  const f=course.sampleRace(s0),Y=-f.halfH+7;
  for(const side of [-1,1]){
   const x=side*f.halfW*(course.STAGE42?.73:.61),p0=(a,b,z=0)=>pose(f,x+a,Y+b,z);
   staticSafe.quad(ink.tealDark,p0(-3.8,-1.46),p0(3.8,-1.46),p0(3.8,1.46),p0(-3.8,1.46));
   for(const d of [-1,1])staticSafe.quad(ink.teal,p0(-.67+d*1.55,-.48,-.13),p0(1+d*1.55,.28,-.13),p0(1+d*1.55,.72,-.13),p0(-.67+d*1.55,.02,-.13));
  }
  const p0=(x,z,behind=0)=>pose(f,x,-f.halfH+6+z,behind);
  status.quad(ink.violet,p0(-5.8,-.5,-.17),p0(5.8,-.5,-.17),p0(5.8,2.1,-.17),p0(-5.8,2.1,-.17));
  for(let j=-2;j<=2;j++){
   const X=j*2.1;staticSafe.quad(ink.deep,p0(X-.18,-.4,-.25),p0(X+.21,-.4,-.25),p0(X+.61,1.9,-.25),p0(X+.23,1.9,-.25));
  }
 }
 for(let s=p.start;s<p.end;s+=6.4){
  const a=course.sampleRace(s),b=course.sampleRace(Math.min(p.end,s+6.4)),x0=p.center-p.halfW,x1=p.center+p.halfW;
  for(const x of [x0,x1]){
   const q=(f,y,i=0)=>pose(f,x+i,y);
   edges.quad(ink.violet,q(a,p.ceiling-.2),q(b,p.ceiling-.2),q(b,p.ceiling+.21),q(a,p.ceiling+.21));
   const side=x===x0?-1:1;
   face.quad(ink.violet,q(a,p.ceiling-1.67,-side*.17),q(b,p.ceiling-1.67,-side*.17),q(b,-b.halfH+.18,-side*.17),q(a,-a.halfH+.18,-side*.17));
   staticSafe.quad(ink.violetDark,q(a,-a.halfH+.49),q(b,-b.halfH+.49),q(b,-b.halfH+.49,side*.94),q(a,-a.halfH+.49,side*.94));
  }
  for(const key of [0,-.55,.55]){
   const x=p.center+key*p.halfW,q=(f,y,i)=>pose(f,x+i,y);
   face.quad(ink.violet,q(a,p.ceiling-.08,-.34),q(b,p.ceiling-.08,-.34),q(b,p.ceiling-.08,.34),q(a,p.ceiling-.08,.34));
  }
 }
 // Sparse broken bands show local current through the same volume;
 // low mode retains silhouettes and the face, not a different hazard.
 const pulseS=(p.start+p.end)*.5;
 for(let i=0;i<7;i++){
  const t=pulseS+(i-3)*(p.end-p.start)*.093,f=course.sampleRace(t),n=(i-3)*p.halfW*.18;
  const a=(x,y,z)=>pose(f,p.center+n+x,p.ceiling-y,z);
  for(const j of [-1,0,1]){
   const z=j*2.9;
   streak.quad(0xaf7ade,a(-2.1,2.2,z-3.2),a(-1.6,2.2,z-3.2),a(2.9,2.2,z+1.75),a(2.4,2.2,z+1.75));
  }
 }
 const {halfW,center,ceiling}=p;
 for(const f of [f0,course.sampleRace(p.end)]){
  const a=center-halfW,b=center+halfW;
  // Thin forewarning strip marks top and outside edges only; no opaque wall.
  const e=(x,y)=>pose(f,x,y);
  edges.quad(ink.violet,e(a,ceiling-.23),e(b,ceiling-.23),e(b,ceiling+.23),e(a,ceiling+.23));
  for(const x of [a,b]){
   edges.quad(ink.violet,e(x-.25,-f.halfH+.25),e(x+.25,-f.halfH+.25),e(x+.25,ceiling),e(x-.25,ceiling));
  }
 }
 staticSafe.flush();const glow=[...status.flush(),...edges.flush()],fill=face.flush(),arcs=streak.flush();
 return {tick({s=0,elapsed=0,phase,quality,soft,events,body,camera}={}){
  feedback?.({elapsed,quality,soft,events,body,camera,phase});
  const light=soft||quality==='light';
  shutter?.update({s,elapsed,phase,quality,soft});
  for(const o of wind){const ahead=mod(o.spec.start-s,L),fromBehind=mod(s-o.spec.end,L);
   o.host.visible=ahead<(light?218:273)||fromBehind>L-99||fromBehind<16;
   if(o.host.visible)for(let i=0;i<o.vanes.length;i++)o.vanes[i].rotation.y=.16*Math.sin(elapsed*3+i*.6);}
  const Q=weatherVisual39(course,elapsed)?.pulse;
  const key=phase==='countdown'?'clear':Q?.phase??'clear';
  for(const a of arcs)a.visible=key==='active'&&(!light||!!course.STAGE42);
  pulseVisible=mod(p.start-s,L)<(light?213:270)||mod(s-p.end,L)>L-80||mod(s-p.end,L)<10;
  marker.visible=pulseVisible;early.visible=key!=='clear';
  if(key!==activePhase){activePhase=key;
   const c=key==='active'?0xbd85e8:key==='warning'?0xffd67c:0x8376a2;
   for(const x of glow){x.material.color.setHex(c);x.material.opacity=key==='clear'?.32:.87;x.visible=true;}
   for(const x of fill)x.visible=key==='active';
  }else for(const x of fill)x.visible=key==='active';
 },data:()=>({pulseVisible,pulsePhase:activePhase,windVisible:wind.filter(o=>o.host.visible).length,...shutter?.row()})};
}
function weatherSolids(solids){
 const CELL=48,tile=x=>Math.floor(x/CELL),key=(x,z)=>x*8192+z,bins=new Map();
 for(const ob of solids){const {min,max}=ob.extent;
  for(let x=tile(min.x);x<=tile(max.x);x++)for(let z=tile(min.z);z<=tile(max.z);z++){
   const k=key(x,z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(ob);
  }
 }
 return (a,b)=>{
  if(!a||!b||!Number.isFinite(a.x+a.y+a.z+b.x+b.y+b.z))return false;
  const x0=tile(Math.min(a.x,b.x)),x1=tile(Math.max(a.x,b.x)),z0=tile(Math.min(a.z,b.z)),z1=tile(Math.max(a.z,b.z));
  if((x1-x0+1)*(z1-z0+1)>100)return firstSolid(solids,a,b);
  if(x0===x1&&z0===z1){const hit=bins.get(key(x0,z0));return hit?firstSolid(hit,a,b):false;}
  const seen=new Set();
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)for(const ob of bins.get(key(x,z))??[])seen.add(ob);
  return firstSolid(seen,a,b);
 };
}
export function makeStormScenery({scene,course,grid=true}){
 const group=new T.Group(),background=new T.Group(),props=new T.Group(),route=new T.Group(),wx=new T.Group(),items=new T.Group();
 group.name='Weather course environment';group.add(background,props,route,wx,items);scene.add(group);group.visible=false;
 const sky=atmosphere(background,course),facilities=city(props,course),courseGuide=lights(route,course),storm=weather(wx,course),pickups=makePickups(items,course);
 let active=false,bg0,fog0;
 const ray=weatherSolids(facilities.solids);
 const load=(p)=>{let count=0,tris=0;p.traverseVisible(v=>{if(!v.geometry)return;count++;tris+=(v.geometry.index?.count??v.geometry.attributes.position.count)/3;});return {count,tris};};
 return {
  group,
  enter(){if(active)return;active=true;bg0=scene.background;fog0=scene.fog;
    scene.background=new T.Color(0x8ea3b7);scene.fog=new T.Fog(0x9aaec1,253,925);group.visible=true;},
  exit(){if(!active)return;active=false;group.visible=false;scene.background=bg0;scene.fog=fog0;},
  tick(o={}){sky.update(o);facilities.update(o);courseGuide.tick({...o,grid:o.grid??grid});storm.tick(o);pickups(o);},
  obstacle:ray,
  setGrid(v){grid=!!v;},setGuideOnly(v){props.visible=!v;},
  layout:()=>({...courseGuide.data(),...storm.data(),solids:facilities.solids.length,background:load(background),facility:load(props),route:load(route),weather:load(wx)})
 };
}

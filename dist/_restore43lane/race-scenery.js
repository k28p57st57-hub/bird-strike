import {itemSweep} from './race-items.mjs';
// Shared-frame guide panels and seven bayside landmarks. 3.4 signs bound the volume without occupying the racing line.
import * as T from './vendor/three.module.js';
import * as DEFAULT_COURSE from './race-course.mjs';
const {COURSE_LENGTH,SECTORS,BRIDGE_SPLIT,RACE_GATES,sampleRace}=DEFAULT_COURSE;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),vec=p=>V(p.x,p.y,p.z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=s=>((s%COURSE_LENGTH)+COURSE_LENGTH)%COURSE_LENGTH;
const nearS=(a,b)=>{const d=wrap(a-b);return Math.min(d,COURSE_LENGTH-d)};
const M=(c,alpha=1)=>new T.MeshBasicMaterial({color:c,transparent:alpha<1,opacity:alpha,depthWrite:alpha>=1,side:T.DoubleSide});
const BOX=new T.BoxGeometry(1,1,1);
const C={glass:0x3d739d, amber:0xffc948,black:0x172637,ice:0xe9fbff,clamp:0x455563,frost:0x89aebc};
function poly(a,pts){for(let i=1;i<pts.length-1;i++)for(const q of [pts[0],pts[i],pts[i+1]])a.push(q.x,q.y,q.z);}
const quad=(a,b,c,d,e)=>poly(a,[b,c,d,e]);
function mesh(a,m,g){
 if(!a.length)return null;const z=new T.BufferGeometry();
 z.setAttribute('position',new T.Float32BufferAttribute(a,3));z.computeBoundingSphere();
 const o=new T.Mesh(z,m);g.add(o);return o;
}
function clip(p,level,sg,after){
 const along=([s,h])=>s+sg*h;
 const inside=(p)=>after?along(p)>=level-1e-7:along(p)<=level+1e-7;
 const out=[];for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],x=inside(a),y=inside(b);
  if(x)out.push(a);
  if(x!==y){const t=(level-along(a))/(along(b)-along(a));out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
 }
 return out;
}
const world=(g,x=0,y=0,z=0)=>vec(g).addScaledVector(vec(g.right),x).addScaledVector(vec(g.up),y).addScaledVector(vec(g.normal),z);
const br=BRIDGE_SPLIT;
export function buildGuide(g,{lookAhead=true,course=DEFAULT_COURSE,quarry=false,visibility38=quarry}={}){
 const {COURSE_LENGTH,SECTORS,BRIDGE_SPLIT:br,RACE_GATES,sampleRace}=course;
 const wrap=s=>((s%COURSE_LENGTH)+COURSE_LENGTH)%COURSE_LENGTH;
 const nearS=(a,b)=>{const d=wrap(a-b);return Math.min(d,COURSE_LENGTH-d);};
 const splitHeight=s=>{const a=sampleRace(s,'inner'),b=sampleRace(s,'outer');return quarry?Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y):b.y-a.y;};
 const clearQuarry=quarry&&visibility38;
 // Only strengthen blind approaches; preserve the existing visual rhythm on the long,
 // already readable straights. This does not alter the actual flight envelope.
 const priority38=s=>[1,3,4,6].some(i=>nearS(s,SECTORS[i].start)<28||
  (s>=SECTORS[i].start&&s<SECTORS[i].end+12));
 const chunks=[],planes=[],air=[];
 const wave=new T.Color(C.ice),nearAmber=new T.Color(0xffb742),alert=new T.Color(0xff4d38);
 const blue=new T.Color(C.black),smoke=new T.Color(C.frost),orange=new T.Color(C.amber);
 const point=(s,route,side,h)=>{
  const f=sampleRace(s,route), w=f.halfW,h0=f.halfH;
  return world(f,side*w,-h0+h);
 };
 function strip(s0,s1,route,branch,side){
  const phaseWidth=COURSE_LENGTH/(2*Math.round(COURSE_LENGTH/3.60));
  const g0=new T.Group(),grids=[[],[],[],[],[]],far=[],farLed=[],clamps=[],outline=[];g.add(g0);
  const focus=clearQuarry&&priority38((s0+s1)/2);
  const thickness=focus?.65:0;
  const outward=(s,h,x)=>p(s,h).addScaledVector(vec(sampleRace(s,route).right),side*x);
  if(focus)g0.name='QUARRY / BOUNDARY [same envelope]';
  const p=(s,h)=>point(s,route,side,h);
  const len=Math.max(1,Math.ceil((s1-s0)/8.7));
  const rails=(a,b)=>{
   for(const h of [0,1.45]){
    if(focus){
     // Opaque emissive-looking face and outward bevel remain readable from
     // side and above. The inner edge stays on the scored boundary.
     const y=h===0?.05:1.53;
     const panel=(a0,sw,dh)=>outward(a0,y+dh,sw);
     for(const list of [grids[3],farLed]){
      quad(list,panel(a,-.067,-.07),panel(b,-.067,-.07),panel(b,-.067,.15),panel(a,-.067,.15));
      quad(list,panel(a,-.067,.15),panel(b,-.067,.15),panel(b,thickness*.67,.15),panel(a,thickness*.67,.15));
     }
     quad(far,panel(a,-.005,-.23),panel(b,-.005,-.23),panel(b,-.005,.32),panel(a,-.005,.32));
     quad(far,panel(a,-.005,.122),panel(b,-.005,.122),panel(b,thickness,.122),panel(a,thickness,.122));
    }else quad(grids[3],p(a,h),p(b,h),p(b,h+.14),p(a,h+.14));
    const q=(j,y)=>p(j,y).addScaledVector(vec(sampleRace(j,route).right),side*.035);
    quad(outline,q(a,h-.055),q(b,h-.055),q(b,h+.203),q(a,h+.203));
   }
  };
  for(let i=0;i<len;i++){
   const u=s0+(s1-s0)*i/len,v=s0+(s1-s0)*(i+1)/len,a=u+.18,b=v-.18;
   rails(u,v);
   if(b<=a)continue;
   const p0=p(a,0),p1=p(b,0),p2=p(b,1.48),p3=p(a,1.48);
   quad(grids[0],p0,p1,p2,p3);
   if(!focus)quad(far,p0,p1,p2,p3);
   // Deliberately keep stripes coplanar with each other, offset from substrate.
   const height=1.17, base=.14, mirror=side;
   const rect=[[a,base],[b,base],[b,base+height],[a,base+height]];
   for(let j=Math.floor((a-1.6)/phaseWidth);j<=Math.ceil((b+1.6)/phaseWidth);j++){
    const s=clip(clip(rect,j*phaseWidth,mirror,true),(j+1)*phaseWidth,mirror,false);
    poly(grids[1+(j%2+2)%2],s.map(([x,y])=>{
      const q=p(x,y),f=sampleRace(x,route);return q.addScaledVector(vec(f.right),-.047*side);
    }));
   }
   const h=1.46,over=.22;
   quad(grids[4],p(u,0),p(u+over,0),p(u+over,h),p(u,h));
   const f=sampleRace(u,route),cl=p(u,h+.055),q=vec(f.right).multiplyScalar(side*.10);
   quad(clamps,cl.clone().sub(q),cl.clone().add(q),cl.clone().add(q).addScaledVector(vec(f.normal),.27),cl.clone().sub(q).addScaledVector(vec(f.normal),.27));
  }
  const glass=focus?M(0x263345):M(C.glass,.28),am=focus?M(0xffc740):M(C.amber,.82),blk=focus?M(0x202d3d):M(C.black,.61),rail=M(focus?0xffe1a0:C.ice),plate=M(C.clamp),dist=focus?M(0x253549):M(C.frost,.30);
  const substrate=mesh(grids[0],glass,g0);const stripes=[mesh(grids[1],am,g0),mesh(grids[2],blk,g0)],distant=mesh(far,dist,g0);
  const trim=M(0x10243b);const trimMesh=mesh(outline,trim,g0);
  const led=mesh(grids[3],rail,g0);const mm=grids[4].concat(clamps);const housing=mesh(mm,plate,g0);
  const horizon=focus?mesh(farLed,rail,g0):null;
  if(focus){led.name='QUARRY / AMBER EDGE';horizon.name='QUARRY / AMBER DISTANCE';}
  const mid=(s0+s1)/2,probe=p(mid,.65);
  chunks.push({from:s0,to:s1,route,branch,side,mid,probe,samples:[p(s0,.65),probe,p(s1,.65)],g:g0,substrate,glass,am,blk,rail,trim,trimMesh,plate,dist,led,stripes,distant,horizon,focus,housing});
 }
 const railChunks=(a,b,route,branch)=>{
  for(let s=a;s<b-.001;s+=31){
   const q=Math.min(b,s+31);
   for(const side of [-1,1])strip(s,q,route,branch,side);
  }
 };
 railChunks(0,br.start,'shared',false);
 railChunks(br.start,br.end,'inner',true);
 railChunks(br.end,COURSE_LENGTH,'shared',false);
 // The high deck appears only where route elevations truly start to split.
 // There is never a duplicate of the common guide at either endpoint.
 let open=null;
 for(let s=br.start+1;s<=br.end+1;s+=1){
  const active=s<br.end&&(br.dividerStart==null?splitHeight(s)>2.8:s>=br.dividerStart&&s<=br.dividerEnd);
  if(active&&open===null)open=s;
  if(!active&&open!==null){if(s-open>3)railChunks(open,s-1,'outer',true);open=null;}
 }
 const gateParts=[],arrows=[];
 const sBend=SECTORS[1].start+48,cBend=SECTORS[3].start+108;
 for(const k of RACE_GATES){
  const host=new T.Group();host.name='通過枠 '+k.name;g.add(host);
  const W=k.halfW,H=k.halfH,solid=[],led=[],allow=[];
  const corners=[];
  for(const sx of [-1,1])for(const sy of [-1,1]){
   const xb=sx*W,yb=sy*H;
   quad(solid,world(k,xb,yb),world(k,xb-sx*3.1,yb),world(k,xb-sx*3.1,yb+sy*.68),world(k,xb+sx*.68,yb+sy*.68));
   quad(solid,world(k,xb,yb),world(k,xb+sx*.68,yb+sy*.68),world(k,xb+sx*.68,yb-sy*3.6),world(k,xb,yb-sy*3.6));
   quad(corners,world(k,xb+sx*.21,yb+sy*.14,.02),world(k,xb-sx*1.60,yb+sy*.14,.02),world(k,xb-sx*1.60,yb+sy*.47,.02),world(k,xb+sx*.21,yb+sy*.47,.02));
  }
  for(const d of [-1,1]){
   quad(led,world(k,d*W,-H),world(k,d*W,H),world(k,d*(W+.15),H),world(k,d*(W+.15),-H));
   quad(led,world(k,-W,d*H),world(k,W,d*H),world(k,W,d*(H+.15)),world(k,-W,d*(H+.15)));
  }
  const ratio=k.tolerance??1.10,aw=ratio>1.01?ratio:1.10;
  const limW=W*aw,limH=H*aw, l=.13;
  for(const d of [-1,1]){
   quad(allow,world(k,d*limW,-limH),world(k,d*limW,limH),world(k,d*(limW+l),limH),world(k,d*(limW+l),-limH));
   quad(allow,world(k,-limW,d*limH),world(k,limW,d*limH),world(k,limW,d*(limH+l)),world(k,-limW,d*(limH+l)));
  }
  const m=M(C.ice,.66),a=M(0x9cdbf3,.25),caseMat=M(C.clamp,.78),accent=M(0xde6547,.86);
  mesh(solid,caseMat,host);mesh(corners,accent,host);mesh(led,m,host);mesh(allow,a,host);
  planes.push({gateIndex:k.index,s:k.s,width:W*2,height:H*2});
  gateParts.push({k,host,m,a,caseMat,accent});
 }
 // Non-solid bend signals. The bank that carries each chevron is the
 // outside of the upcoming turn; its nose points toward the inside.
 function bendSigns(s,route){
  const prior=sampleRace(s+4,route),next=sampleRace(s+31,route),f=sampleRace(s+18,route);
  const inside=vec(f.right).dot(vec(next.normal).sub(vec(prior.normal)))>0?1:-1;
  const border=[],ink=[],host=new T.Group();
  host.name='方向 旋回 '+route;g.add(host);
  for(const d of [0,8,16]){
   const k=sampleRace(s+d,route);
   const pt=(x,y,z)=>world(k,inside*(x-k.halfW*.58),y*k.halfH,z);
   for(const sign of [-1,1]){
    quad(border,pt(0,sign*.17,0),pt(2.2,sign*.17,0),pt(5.65,0,0),pt(3.45,0,0));
    quad(ink,pt(.62,sign*.14,-.035),pt(1.96,sign*.14,-.035),pt(5.02,0,-.035),pt(3.64,0,-.035));
   }
  }
  const m=M(route==='outer'?0xffd478:0xa3f6df,.89);
  mesh(border,M(0x19344e,.68),host);mesh(ink,m,host);
  arrows.push({host,s:s+8,route,m});
 }
 // A second set at the alternate direction of the S-bend labels the exit
 // separately instead of displaying opposing chevrons at a single station.
 for(const [s,r] of (quarry?[[SECTORS[6].start+8,'shared'],[SECTORS[6].end-41,'shared'],[br.choose+7,'inner'],[br.choose+17,'outer'],[br.dividerEnd-25,'inner'],[SECTORS[4].start+31,'shared']]:[[sBend-13,'shared'],[sBend+31,'shared'],[cBend-16,'shared'],[br.choose+12,'inner'],[br.choose+12,'outer'],[br.dividerEnd-12,'inner'],[br.dividerEnd-12,'outer']]))bendSigns(s,r);

 // Lower volumetric rails, not a road: leave 76% of every cross section
 // free of wash. Reuse the previous grid, shade and lower-wall batches.
 function airChunk(a,b,route){
  const edge=[],wash=[],upper=[],arch=[],flow=[],heightFlow=[],lowFlow=[],ticks=[];
  const cache=new Map();
  function m(s,x,y){
   if(!cache.has(s))cache.set(s,sampleRace(s,route));
   const f=cache.get(s),v=world(f,x*f.halfW,y*f.halfH);
   // This is the flight simulator's absolute sea-level clamp; never
   // draw guide fragments under the sea for the sake of symmetry.
   v.y=Math.max(v.y,4.92);return v;
  }
  const strip=(list,s0,s1,x0,x1,y)=>quad(list,m(s0,x0,y),m(s1,x0,y),m(s1,x1,y),m(s0,x1,y));
  for(let t=a;t<b-.02;t+=7){
   const end=Math.min(t+7,b);
   for(const x of [-1,1]){
    strip(upper,t,end,x-x*.015,x,1);
    strip(edge,t,end,x*.877,x*.899,-.989);
    strip(wash,t,end,x*.766,x*.988,-.996);
    quad(wash,m(t,x,-.996),m(end,x,-.996),m(end,x,-.81),m(t,x,-.81));
    // A repeated physical ruler makes forward translation visible between gates.
    if(Math.floor(t/7)%2===0 && end-t>.8)
     strip(ticks,t+.12,t+.64,x*.855,x*.993,-.979);
   }
  }
  // Use a global station phase: there is never a different-size
  // chevron or duplicate across a visibility-cell seam.
  const spacing=COURSE_LENGTH/Math.round(COURSE_LENGTH/18);
  for(let t=Math.ceil((a+1e-4)/spacing)*spacing;t<b-1e-4;t+=spacing){
   const f=sampleRace(t,route);
   const p=(x,y,z)=>{const v=world(f,x*f.halfW,y*f.halfH,z);v.y=Math.max(v.y,4.92);return v;};
   // Flight-height cue and lower rim reference use the same station.
   // Split colors distinguish the outside arc before a route is locked.
   for(const side of [-1,1]){
    quad(flow,p(side*.50,-.35,-2.35),p(side*.26,-.35,.75),p(side*.24,-.35,2.30),p(side*.50,-.35,-.57));
    quad(heightFlow,p(side*.50,.58,-2.35),p(side*.26,.58,.75),p(side*.24,.58,2.30),p(side*.50,.58,-.57));
    quad(lowFlow,p(side*.50,-.71,-2.35),p(side*.26,-.71,.75),p(side*.24,-.71,2.30),p(side*.50,-.71,-.57));
   }
  }
  const mid=(a+b)*.5,f=sampleRace(mid,route);
  const grade=Math.abs(f.normal.y),approach=(quarry?[SECTORS[1].start+12,SECTORS[1].end-14,SECTORS[4].start+17]:[SECTORS[2].start-11,SECTORS[2].start+49,SECTORS[4].start+17]).some(s=>nearS(mid,s)<19);
  if((grade>.37||approach)&&f.route==='shared'){
   // Upper corners carry altitude without drawing a ceiling across the usable window.
   for(const x of [-1,1]){
    strip(arch,mid,mid+.50,x*.76,x,1);
    quad(arch,m(mid,x,.68),m(mid+.50,x,.68),m(mid+.50,x,1),m(mid,x,1));
   }
  }
  const edgeM=M(route==='outer'?0xffd478:0x93f1de,.68),washM=M(0x1c668c,.16);
  const upperM=M(0xd5f3ff,.42),archM=M(0xe3f7ff,.68);
  const flowM=M(clearQuarry?0x77f4ff:route==='outer'?0xffd478:0x50e0be,.73),heightFlowM=flowM.clone(),lowFlowM=flowM.clone(),host=new T.Group();
  host.name='飛行空域 / 高度帯 '+route;g.add(host);
  mesh(upper,upperM,host);mesh(arch,archM,host);
  const edgeMesh=mesh(edge.concat(ticks),edgeM,host),washMesh=mesh(wash,washM,host),flowMesh=mesh(flow,flowM,host),heightFlowMesh=mesh(heightFlow,heightFlowM,host),lowFlowMesh=mesh(lowFlow,lowFlowM,host);
  edgeMesh.name='GRID';washMesh.name='LOWER GUIDE TINT';
  if(flowMesh)flowMesh.name=heightFlowMesh.name=lowFlowMesh.name='PROGRESSION CHEVRONS';
  air.push({mid,focus:clearQuarry&&priority38(mid),from:a,to:b,route,host,edgeM,washM,upperM,archM,flowM,heightFlowM,lowFlowM,edgeMesh,washMesh,flowMesh,heightFlowMesh,lowFlowMesh,arch:arch.length>0});
 }
 function drawAir(a,b,route){for(let t=a;t<b-.02;t+=35)airChunk(t,Math.min(b,t+35),route);}
 drawAir(0,br.start,'shared');drawAir(br.start,br.end,'inner');
 // Announce both choices before the lock station. Do not double-draw
 // coincident passages at either endpoint; a clean common exit follows.
 let rise=br.start,join=br.end;
 while(rise<br.choose&&splitHeight(rise)<5)rise++;
 while(join>br.dividerEnd&&splitHeight(join)<5)join--;
 drawAir(rise,join,'outer');drawAir(br.end,COURSE_LENGTH,'shared');
 // Short upper-edge tabs, never an overhead wall.
 const tabs=[];
 for(let s=25;s<COURSE_LENGTH-10;s+=29){
  if(s>br.start&&s<br.end)continue;
  const f=sampleRace(s,'shared');
  for(const side of [-1,1]){
   const X=side*f.halfW,U=f.halfH;
   quad(tabs,world(f,X,U),world(f,X-side*2.7,U),world(f,X-side*2.7,U+.12,1.80),world(f,X,U+.12,1.80));
  }
 }
 mesh(tabs,M(0xbbdce4,.51),g);
 const directional=[];
 // Guide throats sit on the same sectional basis as the envelope. Short
 // detached corner frames give depth without becoming mandatory checkpoints.
 function directionalGate(s,route,label){
  const f=sampleRace(s,route), base=[],amber=[],navy=[],host=new T.Group();
  host.name='方向開口 '+label+' '+route;g.add(host);
  const heading=label==='上昇開始'?1:label==='降下入口'?-1:0;
  const x0=f.halfW,y0=f.halfH;
  for(const side of [-1,1])for(const level of [-1,1]){
   const x=side*x0,y=level*y0,px=x-side*5.15,py=y-level*4.8, xs=side*.62,ys=level*.62;
   function face(a,b,c,d,target){quad(target,world(f,...a),world(f,...b),world(f,...c),world(f,...d));}
   face([x,y,-.85],[px,y,-.85],[px,y-ys,-.85],[x,y-ys,-.85],base);
   face([x,y,-.85],[x-xs,y,-.85],[x-xs,py,-.85],[x,py,-.85],base);
   face([x,y,-.87],[px,y,-.87],[px,y,1.35],[x,y,1.35],navy);
   face([x,y,-.87],[x,py,-.87],[x,py,1.35],[x,y,1.35],navy);
   for(let i=0;i<3;i++){
    const u=i*1.27;
    face([x-side*u,y+level*.012,-.62],[x-side*(u+.57),y+level*.012,-.62],[x-side*(u+1.13),y+level*.012,1.25],[x-side*(u+.56),y+level*.012,1.25],amber);
    face([x+side*.012,y-level*u,-.62],[x+side*.012,y-level*(u+.57),-.62],[x+side*.012,y-level*(u+1.13),1.25],[x+side*.012,y-level*(u+.56),1.25],amber);
   }
  }
  // Color-independent fork identity: the high line has a doubled horizontal
  // lintel, the low line replaces that with an upright notched marker.
  // All signage stays near the boundary outside the aperture's middle.
  const shape=route==='outer'?'double':route==='inner'?'upright':heading?'pitch':'corner';
  for(const side of [-1,1]){
   const X=side*x0, h=y0;
   if(shape==='double')for(const level of [1,1.13]){
    quad(amber,world(f,X-side*6.8,level*h-.28,-.2),world(f,X-side*.35,level*h-.28,-.2),world(f,X-side*.35,level*h+.04,-.2),world(f,X-side*6.8,level*h+.04,-.2));
   }
   if(shape==='upright')for(const lev of [-1,1]){
    const a=lev*h;
    poly(amber,[[X,a],[X-side*.85,a-lev*1.25],[X-side*.45,a-lev*2.45],[X,a-lev*3.7],[X+side*.44,a-lev*2.45],[X+side*.85,a-lev*1.25]].map(([x,y])=>world(f,x,y,-.99)));
   }
   if(shape==='pitch'){
    const x=X-side*1.45, y=h*.62;
    poly(navy,[[x-1.4,y-1.6],[x+1.4,y-1.6],[x+1.4,y+1.6],[x-1.4,y+1.6]].map(([px,py])=>world(f,px,py,.25)));
    poly(amber,[[-.95,-.53],[0,.83],[.95,-.53],[0,-.13]].map(([px,py])=>world(f,x+px,y+heading*py,.23)));
   }
  }
  const wm=M(0xf3fbff,.71),nm=M(C.black,.72),am=M(route==='inner'?0x79efd2:C.amber,.85);
  mesh(base,wm,host);mesh(navy,nm,host);mesh(amber,am,host);
  directional.push({s,route,host,wm,nm,am,shape,label,halfW:f.halfW,halfH:f.halfH});
 }
 if(quarry){
  const [_,drop,basin,fork,ramp,sky,wall,finish]=SECTORS;
  directionalGate(drop.start+18,'shared','降下入口');
  directionalGate(drop.start+.55*(drop.end-drop.start),'shared','降下入口');
  directionalGate(drop.end-16,'shared','引き起こし');
  for(const route of ['inner','outer']){
   directionalGate(br.choose+18,route,'分岐');
   directionalGate(br.dividerEnd+9,route,'分岐出口');
  }
  directionalGate(ramp.start+25,'shared','上昇開始');
  directionalGate(sky.start+44,'shared','中継');
  directionalGate(wall.start+11,'shared','岩盤旋回');
  directionalGate(finish.start+28,'shared','最終直線');
 } else {
 directionalGate(SECTORS[2].start+39,'shared','上昇開始');
 directionalGate(SECTORS[2].end+(lookAhead?34:-19),'shared','頂点越え');
 directionalGate(SECTORS[4].start+(lookAhead?70:27),'shared','降下入口');
 directionalGate(SECTORS[4].end-21,'shared','引き起こし');
 for(const route of ['inner','outer'])directionalGate(br.choose+15,route,'分岐');
 directionalGate(br.end+22,'shared','合流出口');
 for(const route of ['inner','outer'])directionalGate(br.choose+65,route,'橋の旋回出口');
 }
 const camPos=V(),axis=V(),dir=V(),off=V();
 function update(o){
  const s=wrap(Number(o.s)||0),clock=Number(o.clock)||0;
  const quality=o.soft||o.quality==='light',lock=o.routeLock==='inner'||o.routeLock==='outer'?o.routeLock:null;
  const b=o.boundarySide,which=b==='left'?-1:b==='right'?1:Number(b)||0;
  const lane=o.route==='inner'?'inner':'outer',outside=o.recovery?.mode==='outside'||o.edge>1;
  let hasCam=false,camLength=0;
  if(o.camera?.position&&o.body){
   camPos.copy(o.camera.position);axis.copy(o.body).sub(camPos);camLength=axis.length();
   if(camLength>.1){axis.normalize();hasCam=true;}
  }
  for(const c of chunks){
   const d=nearS(c.mid,s),visible=d<(quality?(c.focus?199:170):251),detailed=d<(quality?83:140);
   c.g.visible=visible;if(!visible)continue;
   for(const part of c.stripes)if(part)part.visible=detailed;
   if(c.distant)c.distant.visible=!detailed;if(c.substrate)c.substrate.visible=detailed;
   if(c.trimMesh)c.trimMesh.visible=!c.focus&&d<(quality?58:100);
   if(c.focus){c.horizon.visible=!detailed;c.led.visible=detailed;c.housing.visible=d<(quality?75:105);}

   const wrong=c.branch&&lock&&c.route!==lock;
   let block=1;
   if(hasCam&&d<30){
    for(let i=0;i<c.samples.length-1;i++){
     const a=c.samples[i],b=c.samples[i+1],len=b.distanceToSquared(a);
     const center=dir.copy(axis).multiplyScalar(camLength*.48).add(camPos);
     off.copy(b).sub(a);
     const t=clamp(center.sub(a).dot(off)/Math.max(.001,len),0,1);
     off.multiplyScalar(t).add(a).sub(camPos);
     const k=off.dot(axis);
     if(k>-.5&&k<camLength+.8&&off.addScaledVector(axis,-k).length()<4.4){block=.27;break;}
    }
   }
   const ramp=clamp((d-(quality?55:73))/(quality?47:81),0,1);
   const soft=ramp*.67;
   if(c.focus){
    // The two routes keep their own physical rails. Avoid an overlapping
    // lit second rail after locking, while never turning off the chosen one.
    if(wrong){c.g.visible=false;continue;}
    const f=block, beacon=which===c.side&&d<28&&o.edge>0;
    const wave38=beacon?(outside?alert:nearAmber):nearAmber;
    c.rail.color.copy(wave38).lerp(wave,beacon?0:.31);
    for(const mat of [c.glass,c.am,c.blk,c.dist,c.rail,c.plate]){
     mat.opacity=f;mat.transparent=f<.985;mat.depthWrite=!mat.transparent;
    }
    continue;
   }
   c.am.color.copy(orange).lerp(smoke,soft);
   c.blk.color.copy(blue).lerp(smoke,soft*.88);
   const fade=(wrong?.07:1)*block;
   c.am.opacity=(.82-.29*ramp)*fade;c.blk.opacity=(.60-.18*ramp)*fade;
   c.glass.opacity=.28*fade;c.dist.opacity=.29*fade;
   const beacon=which===c.side&&d<28&&o.edge>0&&(!c.branch||c.route===lane);
   const streak=(1+Math.cos((clock*6-c.mid*.15)))*.5;
   c.rail.color.copy(wave);
   if(beacon)c.rail.color.copy(outside?alert:nearAmber);
   else c.rail.color.lerp(smoke,(wrong?.61:.09)+.065*(1-streak));
   c.rail.opacity=fade;c.rail.transparent=fade<.985;c.rail.depthWrite=!c.rail.transparent;
   c.trim.opacity=.88*fade;c.trim.transparent=true;c.trim.depthWrite=false;
   c.plate.opacity=fade;c.plate.transparent=fade<.985;c.plate.depthWrite=!c.plate.transparent;
  }
  const projection=o.pilot?.projection;
  let relativeHeight=projection?(projection.vertical??0)/Math.max(1,projection.halfH):0;
  if(!projection&&o.body){
   const k=sampleRace(s,lock??lane);
   relativeHeight=off.copy(o.body).sub(dir.set(k.x,k.y,k.z)).dot(dir.set(k.up.x,k.up.y,k.up.z))/k.halfH;
  }
  const altitudeCue=clamp((relativeHeight-.23)/.29,0,1),lowCue=clamp((-relativeHeight-.32)/.29,0,1);
  for(const a of air){
   const ahead=wrap(a.mid-s),signed=ahead>COURSE_LENGTH*.5?ahead-COURSE_LENGTH:ahead;
   const wrong=lock&&a.route!=='shared'&&a.route!==lock;
   // Same markers and extent on standard and light. Only existing
   // scenery/stripe details use LOD; the route itself must not change.
   const focus=a.focus;
   const fade=(1-clamp((signed-(focus?68:52))/(focus?63:60),0,1))*(1-clamp((-signed-12)/14,0,1));
   a.host.visible=!wrong&&fade>.001;
   if(!a.host.visible)continue;
   a.edgeMesh.visible=a.washMesh.visible=o.grid!==false;
   const pulse=.5+.5*Math.cos(a.mid*.195-clock*7.5);
   a.edgeM.opacity=(.54+.13*pulse)*fade;
   a.washM.opacity=.14*fade;
   a.upperM.opacity=.45*fade;a.archM.opacity=.70*fade;
   // Expose only the nearest guidance band, with a short cross-fade
   // between altitudes. Lower chevrons are not a preferred path.
   if(a.flowMesh){
    const midCue=1-altitudeCue-lowCue;
    a.flowMesh.visible=midCue>.005;a.heightFlowMesh.visible=altitudeCue>.005;a.lowFlowMesh.visible=lowCue>.005;
    const pulseAlpha=(focus?.84:(.59+.21*pulse))*fade;
    a.flowM.opacity=pulseAlpha*midCue;
    a.heightFlowM.opacity=pulseAlpha*altitudeCue;a.lowFlowM.opacity=pulseAlpha*lowCue;
   }
  }
  for(const a of directional){
   const ahead=wrap(a.s-s),fade=1-clamp((ahead-58)/(quality?57:81),0,1);
   const active=a.route==='shared'||lock===a.route||!lock;
   a.host.visible=active&&(fade>.02||ahead>COURSE_LENGTH-6);if(!a.host.visible)continue;
   const alpha=ahead>COURSE_LENGTH-6?.18:fade*(lock||a.route==='shared'?1:.60);
   a.wm.opacity=.71*alpha;a.nm.opacity=.82*alpha;a.am.opacity=.83*alpha;
  }
  for(const a of arrows){
   const ahead=wrap(a.s-s),fade=1-clamp((ahead-63)/45,0,1);
   a.host.visible=(fade>.01||ahead>COURSE_LENGTH-10)&&(!lock||a.route==='shared'||a.route===lock);
   a.m.opacity=fade>.01?.89*fade:.23;
  }
  const nextGate=o.gateIndex??gateParts.find(f=>wrap(f.k.s-s)<78)?.k.index;
  for(const f of gateParts){
   const ahead=wrap(f.k.s-s),next=f.k.index===nextGate;
   f.host.visible=next?ahead<(quality?197:258)||ahead>COURSE_LENGTH-10:ahead<(quality?116:172)||ahead>COURSE_LENGTH-8;
   if(!f.host.visible)continue;
   const distant=1-.57*clamp((ahead-20)/138,0,1);
   f.m.opacity=next?.91:.34*distant;f.a.opacity=next?.21:.045*distant;
   f.caseMat.opacity=next?.92:.48*distant;f.accent.opacity=next?.82:.32*distant;
  }
 }
 return {update,layout:()=>({panels:chunks.map(c=>({s0:c.from,s1:c.to,side:c.side,route:c.route,split:c.branch})),gates:planes,directional:directional.map(a=>({s:a.s,route:a.route,shape:a.shape,label:a.label,halfW:a.halfW,halfH:a.halfH})),airspace:air.map(a=>({s:a.mid,route:a.route,arch:a.arch}))})};
}

const billboard=(text,w,h,bg='#15354c',ink='#e6fafb')=>{
 if(globalThis.document?.createElement){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=56;
  const ctx=canvas.getContext('2d');
  if(ctx){ctx.fillStyle=bg;ctx.fillRect(0,0,384,56);ctx.fillStyle=ink;ctx.font='bold 26px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,192,28,360);
   const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
  }
 }
 return new T.Mesh(new T.PlaneGeometry(w,h),M(new T.Color(bg)));
};
export const tag=(group,f,text,w,h,offset,y,z=0,bg,fg)=>{
 const label=billboard(text,w,h,bg,fg);
 const rad=Math.atan2(-f.normal.x,-f.normal.z);
 label.rotation.y=rad;label.position.copy(world(f,offset,0,z));label.position.y=y;group.add(label);return label;
};
// Arcade contact geometry uses the dimensions/orientation supplied to actual
// rendered fixtures. No sign, guide, sea plane, cloud or backdrop is solid.
function makeSolid(p,q,size,planes){
 const matrix=new T.Matrix4().compose(p,q,V(1,1,1)),i=matrix.clone().invert().elements;
 const extent=new T.Box3(size.clone().negate(),size).applyMatrix4(matrix);
 return {i,extent,planes};
}
function makeBoxSolid({p,d,q}){
 const size=d.clone().multiplyScalar(.5),planes=[];
 for(const [j,k] of ['x','y','z'].entries())for(const v of [-1,1]){const a=[0,0,0,size[k]];a[j]=v;planes.push(a);}
 return makeSolid(p,q,size,planes);
}
function makeHullSolid(p,q,polygon,y0,y1,r0,r1){
 const planes=[[0,1,0,y1],[0,-1,0,-y0]];
 for(let j=0;j<polygon.length;j++){
  const [x,z]=polygon[j],[u,w]=polygon[(j+1)%polygon.length];
  const nx=w-z,nz=x-u,k=nx*x+nz*z,ny=-k*(r1-r0)/(y1-y0);
  planes.push([nx,ny,nz,k*r0+ny*y0]);
 }
 return makeSolid(p,q,V(10,Math.max(Math.abs(y0),Math.abs(y1)),42),planes);
}
export function firstSolid(solids,a,b){
 if(!a||!b||!Number.isFinite(a.x+a.y+a.z+b.x+b.y+b.z))return false;
 const ax=Math.min(a.x,b.x),ay=Math.min(a.y,b.y),az=Math.min(a.z,b.z),bx=Math.max(a.x,b.x),by=Math.max(a.y,b.y),bz=Math.max(a.z,b.z);
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;let first=Infinity;
 for(const {i,extent:{min,max},planes} of solids){
  if(ax>max.x||ay>max.y||az>max.z||bx<min.x||by<min.y||bz<min.z)continue;
  const X=i[0]*a.x+i[4]*a.y+i[8]*a.z+i[12],Y=i[1]*a.x+i[5]*a.y+i[9]*a.z+i[13],Z=i[2]*a.x+i[6]*a.y+i[10]*a.z+i[14];
  const U=i[0]*x+i[4]*y+i[8]*z,W=i[1]*x+i[5]*y+i[9]*z,J=i[2]*x+i[6]*y+i[10]*z;let lo=0,hi=Math.min(1,first);
  for(const [nx,ny,nz,k] of planes){
   const e=k-nx*X-ny*Y-nz*Z, d=nx*U+ny*W+nz*J;
   if(Math.abs(d)<1e-9){if(e < -1e-9){lo=2;break;}continue;}
   if(d>0)hi=Math.min(hi,e/d);else lo=Math.max(lo,e/d);
   if(lo>hi+1e-9)break;
  }
  if(lo<=hi+1e-9)first=Math.min(first,lo);
 }
 return first===Infinity?false:Math.min(1,first);
}
export function batches(host,solids){
 const boxmat=new T.MeshLambertMaterial({color:0xffffff}),temp=new T.Object3D(),color=new T.Color(),up=V(0,1,0),l=V(),array=[];
 function box(x,y,z,w,h,d,c,ry=0,solid=false){const item={p:V(x,y,z),d:V(w,h,d),q:new T.Quaternion().setFromAxisAngle(up,ry),c};array.push(item);if(solid)solids?.push(makeBoxSolid(item));}
 function beam(a,b,w,c,d=w,solid=false){
  l.copy(b).sub(a);const len=l.length();if(len<.02)return;
  const item={p:a.clone().lerp(b,.5),d:V(w,len,d),q:new T.Quaternion().setFromUnitVectors(up,l.multiplyScalar(1/len)),c};array.push(item);if(solid)solids?.push(makeBoxSolid(item));
 }
 function flush(){
  if(!array.length)return null;
  const n=new T.InstancedMesh(BOX,boxmat,array.length);n.userData.staticInstances=true;
  array.forEach(({p,d,q,c},i)=>{temp.position.copy(p);temp.quaternion.copy(q);temp.scale.copy(d);temp.updateMatrix();n.setMatrixAt(i,temp.matrix);n.setColorAt(i,color.set(c));});
  n.computeBoundingSphere();host.add(n);return n;
 }
 return {box,beam,flush,count:()=>array.length};
}
let seed=2107;
const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function worldY(f,x,y,z=0){const p=world(f,x,0,z);p.y=y;return p;}
const yaw=f=>Math.atan2(-f.normal.x,-f.normal.z);
function buildLandmarks(g){
 const groups=[],facts=[],solids=[];
 const stage=(i,from,to)=>{const host=new T.Group();host.name='BAYFRONT 景観 '+i;g.add(host);groups.push({host,from,to});return {host,...batches(host,solids)};};
 const row=(b,f,x,y,z,w,h,d,c,solid=false)=>{const p=worldY(f,x,y,z);b.box(p.x,p.y,p.z,w,h,d,c,yaw(f),solid);};
 const report=(b,name,s)=>facts.push({name,s,instances:b.count()});
 // GRANDSTADIUM: terraces, timing gantry and amber/white race signage.
 const st=stage(1,0,SECTORS[0].end);
 const detailStage=(b)=>{const parent=b.host,host=new T.Group();host.name='近景仕上げ';parent.add(host);groups.find(x=>x.host===parent).details=host;return batches(host,solids);};
 const seats=detailStage(st);
 const ss=sampleRace(1,'shared'),width=ss.halfW+6,top=ss.y+ss.halfH+7.6;
 for(let i=0;i<2;i++)for(const side of [-1,1]){
  const s=sampleRace(15+i*36,'shared'),x=side*(s.halfW+13);
  row(st,s,x,3,0,17,7,33,'#949f9c');
  for(let k=0;k<6;k++){
   row(st,s,x+side*(k-2)*2.7,6.0+k*1.7,0,2.85,1.0,32,(side===1?['#c6754f','#e4b761','#edce82']:['#39799a','#5e9aae','#81b1c5'])[k%3]);
  }
  // Viewers and checkerboard seat blocks read as spectator terraces from a banked turn.
  for(let k=0;k<6;k++)for(let j=0;j<12;j++){
   const c=(k*17+j*7+i*3)%17;
   const X=x+side*(k-2)*2.7-side*.45,Y=6+k*1.7,z=(j-5.5)*2.68;
   row(seats,s,X,Y+.53,z,.64,.23,1.94,c%4===0?'#e4ddc9':side>0?'#9a4439':'#2d5d76');
   if(c<11)row(seats,s,X+side*.05,Y+1.05,z+.14,.48,.85,.63,['#26374b','#ececdb','#cf6857','#9eb4bc'][c%4]);
  }
  for(let j=0;j<8;j++)row(seats,s,x-side*7.8,5.19,(j-3.5)*4.4,.16,.95,3.39,j%2?'#bd5c45':'#ddd6c7');
  row(st,s,x+side*7.5,17,0,5,.9,35,'#e7e6d2');
  row(st,s,x+side*7.5,12,0,4,8,31,'#899a99');
 }
 for(let x of [-width,width]){
  const a=worldY(ss,x,0),b=worldY(ss,x,top);st.beam(a,b,2.25,'#2b5266');
  row(st,ss,x,top-.2,0,3.3,2.3,3.5,'#eec759');
 }
 st.beam(worldY(ss,-width,top),worldY(ss,width,top),3.45,'#1d3a52');
 const startName=tag(st.host,ss,'BAYFRONT GRAND PRIX',29,4,-8,top,0);
 const finalName=tag(st.host,ss,'FINAL LAP',29,4,-8,top,0,'#8b482f','#ffe4a1');finalName.visible=false;
 row(st,ss,23,top-.3,-.12,11,3.0,1.2,'#204357');
 for(let j=0;j<3;j++)row(st,ss,20+j*3,top-.25,-.80,1.25,1.25,.22,j===2?'#57e2b8':'#ffca5e');
 for(const side of [-1,1])tag(st.host,ss,side===1?'PIER 27 • LIVE':'FALCON CUP',13,2.3,side*(ss.halfW+6),ss.y+5.5,16,'#e7ce85','#284d64');
 seats.flush();st.flush();report(st,'スタジアム',4);
 // Container stacks catch peripheral motion at low altitude but retreat at the climb.
 const yd=stage(2,SECTORS[1].start,SECTORS[1].end);
 for(let s=SECTORS[1].start+8;s<SECTORS[1].end-30;s+=16){
  const f=sampleRace(s,'shared'),t=Math.floor(s/13),end=(SECTORS[1].end-s)<45;
  for(const sign of [-1,1]){
   const x=sign*(f.halfW+12+(sign===1?2:0)+t%3*1.3+(end?4:0));
   const d=16,h=4.1,stack=2+(t+sign+1)%3;
   row(yd,f,x,1.1,0,18,3.3,d+3,'#9eaba5');
   for(let k=0;k<stack;k++){
    const col=(sign<0?['#bf583e','#a64031','#e19b51']:['#327897','#5e949c','#378097'])[(k+t)%3];
    const a=x+sign*k*.45,y=3.2+h*(k+.5);row(yd,f,a,y,0,9.8-k*.55,h,d-.43*k,col);
    row(yd,f,a-sign*(4.99-k*.28),y-h*.37,0,.18,.32,d-.6,'#bcad9a');
    row(yd,f,a-sign*(4.99-k*.28),y+h*.39,0,.18,.24,d-.6,'#d0b9a7');
   }
  }
 }
 const craneStart=SECTORS[2].start;
 const marker=sampleRace(craneStart+4,'shared');
 tag(yd.host,marker,'CRANE DISTRICT',17,3,marker.halfW+5,marker.y-marker.halfH+3,2,'#465969','#d2d3c9');
 yd.flush();report(yd,'コンテナヤード',SECTORS[1].end-31);
 // Climb: three giant gantries spaced to reveal their open arches, rising roofs behind.
 const cl=stage(3,craneStart,SECTORS[2].end),craneDetails=detailStage(cl);
 for(let k=0;k<3;k++){
  const s=craneStart+19+k*(SECTORS[2].end-craneStart-38)/3,f=sampleRace(s,'shared');
  const top=f.y+f.halfH+11.7, X=f.halfW+12;
  for(const i of [-1,1]){
   const x=i*X;
   cl.beam(worldY(f,x,-1,-5),worldY(f,x,top,0),3.3,'#c66b3e',4.0);
   cl.beam(worldY(f,x+i*4.0,1,9),worldY(f,x,top,0),2.1,'#e7ad63',2.4);
   cl.beam(worldY(f,x,top-10,0),worldY(f,x+i*5,top+2,1),1.35,'#eab96a',1.8);
   // Trolley, hook shank and ladder stay outside the legal path aperture.
   const Xh=x+i*1.7, topH=top+(k%2)*.75;
   row(craneDetails,f,Xh,topH-2.13,0,3.5,1.28,2.2,'#b44e3f');
   row(craneDetails,f,Xh,topH-5.3,0,.12,5.10,.12,'#334a5a');
   row(craneDetails,f,Xh,topH-8.08,0,1.12,.59,.71,'#bd7758');
   for(let j=0;j<10;j++)row(craneDetails,f,x+i*1.91,topH-3.5-j*.79,-1.32,.36,.11,1.12,'#9b684e');
   row(cl,f,x+i*7,2,0,12.5,4,18.5,'#969b94');
   row(cl,f,x+i*18,4.7+k*2,0,22,9.4+k*4,25,'#c1c1ac');
   row(cl,f,x+i*18,9.7+k*4,0,23,1.3,27,'#6e8c94');
  }
  cl.beam(worldY(f,-X,top,0),worldY(f,X,top,0),2.40,'#e8b656',2.10);
  cl.beam(worldY(f,-X,top+5.1,-.85),worldY(f,X,top+5.1,-.85),1.15,'#bc5c42');
  for(let j=0;j<6;j++){
   const a=-X+j*(X/3),b=a+X/3;
   cl.beam(worldY(f,a,top,0),worldY(f,b,top+5.1,-.9),.60,'#b75b41');
  }
  row(cl,f,-X*.60,top-2.95,0,4.7,2.4,3.9,'#447285');
 }
 craneDetails.flush();cl.flush();report(cl,'ガントリークレーン',craneStart+52);
 // Slalom: tall mineral-blue towers form a confident canyon and a single elevated skyway.
 const sk=stage(4,SECTORS[3].start,SECTORS[3].end);
 for(let s=SECTORS[3].start+4;s<SECTORS[3].end-25;s+=30){
  const f=sampleRace(s,'shared'),k=Math.floor(s/23);
  for(const side of [-1,1]){
   const w=11+(k%3)*2.2,d=16+(k%3)*2.6,c=f.halfW+w*.55+9.7+(1+side)*1.65;
   const x=side*c,h=f.y+f.halfH+10+(k+side+3)%3*7;
   row(sk,f,x,h*.51,0,w,h,d,['#82afbe','#7b9fb3','#a7c9cb'][k%3],true);
   row(sk,f,x-side*w*.497,h*.53,0,.57,h*.85,d*.92,['#40697f','#517fa0','#5c8fa3'][(k+2)%3]);
   row(sk,f,x,h+1.7,0,w*.89,1.8,d*.90,'#e8eee2');
   for(let j=0;j<4;j++)row(sk,f,x-side*w*.54,.16*h+j*.19*h,0,.48,.70,d*.96,'#a6c3c5');
   if((k+side)%2===0)row(sk,f,x, h+4.1,0,3.4,4.7,3.8,'#6d9da7');
  }
 }
 const door=SECTORS[3].start+(SECTORS[3].end-SECTORS[3].start)*.56,glass=sampleRace(door,'shared');
 const bridgeY=glass.y+glass.halfH+7;
 row(sk,glass,0,bridgeY,0,(glass.halfW+13)*2,3.6,6.6,'#93c0ce',true);
 row(sk,glass,0,bridgeY-2.1,0,(glass.halfW+13)*2,1,7.1,'#dce7e5',true);
 row(sk,glass,0,bridgeY+2.1,0,(glass.halfW+13)*2,1.05,7.1,'#d6e8e9',true);
 for(let i=-4;i<=4;i++)row(sk,glass,i*8.6,bridgeY,-3.42,.32,3.3,.36,'#d0dfe0');
 tag(sk.host,glass,'BAYFRONT PIER',16,2.7,0,bridgeY,-3.59,'#48606b','#d6d5ca');
 sk.flush();report(sk,'ガラス塔・連絡橋',door-25);
 // Dive: city ends; a few low loose cloud tufts frame the opening without blocking the descent.
 const dv=stage(5,SECTORS[4].start,SECTORS[4].end);
 const seaRim=detailStage(dv);
 const crest=sampleRace(SECTORS[4].start+12,'shared');
 for(let i=0;i<8;i++){
  const a=(i%2===0?-1:1);
  row(dv,crest,a*(crest.halfW+16)+a*(i%4)*6,crest.y+4+(i%4)*2,4+i*6,7.6+i%3*1.8,1.45+i%3*.4,4.4,'#cdeaf0');
 }
 // Low threshold marker, intentionally lower than the bright first dive rails.
 const low=sampleRace(SECTORS[4].end-13,'shared');
 for(let j=0;j<4;j++){
  for(const sign of [-1,1])row(dv,low,sign*(low.halfW+3.3+j*1.36),3.7+j*.78,j*4,1.34,.13,2.8,'#c5f1ec');
 }
 for(let j=0;j<29;j++){
  const f=sampleRace(SECTORS[4].start+14+j*4.8,'shared'),side=j%2===0?1:-1;
  const phase=Math.sin(j*1.95),x=side*(f.halfW+10+phase*9+j*.86);
  row(seaRim,f,x,-.63,phase*4.0,7+j%7*1.15,.023,.33+Math.abs(phase)*.46,['#6cb2c4','#94cdd4','#529eaf'][j%3]);
 }
 seaRim.flush();dv.flush();report(dv,'海へ落ちる頂点',SECTORS[4].start+7);
 // Ocean strait: coherent ship silhouette, painted draught bands, reefer cargo.
 const os=stage(6,SECTORS[5].start,SECTORS[5].end);
 const freighter=sampleRace(SECTORS[5].start+(SECTORS[5].end-SECTORS[5].start)*.46,'shared');
 const o=freighter.halfW+27.8;
 const ship=new T.Group();ship.position.copy(worldY(freighter,o,0));ship.rotation.y=yaw(freighter);os.host.add(ship);
 const hv=(a,b,c)=>V(a,b,c);
 const z0=[[-10,-29],[0,-42],[10,-29],[10,29],[7,36],[-7,36],[-10,29]];
 const shipRotation=new T.Quaternion().setFromAxisAngle(V(0,1,0),ship.rotation.y);
 for(const [c,y0,y1,r0,r1] of [[0x934735,-.67,1.56,1,1],[0x234559,1.56,7.7,1,.97],[0xb88b64,7.7,8.15,.97,.94]]){
  const arr=[];
  solids.push(makeHullSolid(ship.position,shipRotation,z0,y0,y1,r0,r1));
  for(let i=0;i<z0.length;i++){
   const [x,z]=z0[i],[xx,zz]=z0[(i+1)%z0.length];
   quad(arr,hv(x*r0,y0,z),hv(xx*r0,y0,zz),hv(xx*r1,y1,zz),hv(x*r1,y1,z));
  }
  if(y1>8)poly(arr,z0.map(([x,z])=>hv(x*r1,y1,z)));
  mesh(arr,M(c),ship);
 }
 const cargo=batches(ship);
 for(let i=0;i<8;i++)for(let l=0;l<3;l++)for(let j=0;j<1+(i+l)%3;j++){
  cargo.box((l-1)*5.2,9.2+j*2.05,-27+i*6.2,4.86,1.9,5.95,['#ca633f','#daa749','#597d94','#638e80','#dbbaa0'][(i+2*l+j)%5]);
 }
 cargo.box(0,12.2,26,15,8,11,'#eee5d1');cargo.box(0,16,24,16,2,8,'#4d899a');
 cargo.box(-3.6,19,28,3.1,5,3.4,'#c76742');cargo.box(3.6,19,28,3.1,5,3.4,'#c76742');
 for(let i=0;i<11;i++)cargo.box(-10.1,2.2+i%4*.64,-21+i*3.6,.09,.23,.65,'#dfebe1');
 cargo.flush();
 for(let s=SECTORS[5].start+4;s<SECTORS[5].end-8;s+=16){
  const f=sampleRace(s,'shared');
  for(let d of [-1,1]){
   const x=d*(f.halfW*.65+(d>0?0:1));
   row(os,f,x,.23,0,1.08,1.02,1.12,d===1?'#a79773':'#b58068');row(os,f,x,.96,0,.54,.39,.56,'#dbdfcf');
  }
 }
 // Turbines just outside the outer envelope give the shoreline a sparse,
 // recognisable silhouette. These are visual references, never collision bodies.
 for(const [distance,side,extra,height] of [[36,-1,18,22],[104,1,32,28],[146,1,42,24]]){
  const s=SECTORS[5].start+distance,f=sampleRace(s,'shared'),X=side*(f.halfW+extra);
  const root=worldY(f,X,-.4,0),top=worldY(f,X,height,0);
  os.beam(root,top,1.17,0x7092a0,1.30);
  row(os,f,X,.65,0,4.4,2.2,4.1,0x456b7d);
  row(os,f,X,height,0,2.3,1.56,2.25,0xb9cece);
  for(let k=0;k<3;k++){
   const a=k*2*Math.PI/3+distance*.11,r=8.8,dx=Math.sin(a),dy=Math.cos(a);
   const p=worldY(f,X+dx*1.25,height+dy*1.25,-.52),q=worldY(f,X+dx*r,height+dy*r,-.48);
   os.beam(p,q,.94,0xd6ded0,.34);
   os.beam(q,worldY(f,X+dx*(r+1.4),height+dy*(r+1.4),-.47),.69,0xd07859,.31);
  }
 }
 os.flush();report(os,'貨物船・ブイ・風車',freighter.s-22);
 // Bay bridge: distinct stacked route windows with the structural silhouette to the sides.
 const bb=stage(7,SECTORS[6].start,COURSE_LENGTH);
 const q0=br.start+(br.end-br.start)*.43,bridge=sampleRace(q0,'shared');
 const li=sampleRace(q0,'inner'),hi=sampleRace(q0,'outer');
 const yDeck=(li.y+li.halfH+hi.y-hi.halfH)*.5;
 const deck=Math.max(6,yDeck),S=bridge.halfW+11,tower=Math.max(hi.y+hi.halfH+12,deck+39);
 for(const side of [-1,1]){
  const a=worldY(bridge,side*S,-1),b=worldY(bridge,side*S,tower);
  bb.beam(a,b,4.5,'#a2a99f',5.9,true);
  bb.beam(worldY(bridge,side*(S+3),-1,12),worldY(bridge,side*S,tower,0),3.1,'#bbc0ae',3.1,true);
  row(bb,bridge,side*S,tower+.43,0,7.6,1.45,7.7,'#d9d5bd');
  for(const offset of [-1,1]){
   let prev=worldY(bridge,side*S,tower-3.2,0);
   for(let j=1;j<=7;j++){
    const t=j/7, z=offset*54*t,y=deck+2+(tower-deck-5)*(1-t)*(1-t);
    const p=worldY(bridge,side*S,y,z);bb.beam(prev,p,.84,'#6d8490');
    bb.beam(worldY(bridge,side*S,deck,z),p,.20,'#94a4a6');prev=p;
   }
  }
 }
 // One crossing transverse deck in the actual gap. A true route opening remains above and below.
 if(hi.y-hi.halfH>li.y+li.halfH+1.5){
  const p=worldY(bridge,0,deck,0);bb.box(p.x,p.y,p.z,S*2+6,1.35,5.2,'#87959a',yaw(bridge),true);
  row(bb,bridge,0,deck+.77,0,S*2+5,.16,3.2,'#cfb87b');
 }
 row(bb,bridge,0,tower-2.2,0,S*2+1,2.0,1.4,'#c0b9a0');
 tag(bb.host,bridge,'BAY BRIDGE',14,2.5,0,tower-2.15,-1.6,'#245d76','#ecfaff');
 const enter=sampleRace(br.start+5,'shared');
 tag(bb.host,enter,'上段  /  外回り',11,2.65,enter.halfW*.65,enter.y+enter.halfH-3,0,'#435866','#cdd8d5');
 tag(bb.host,enter,'下段  /  内回り',11,2.65,enter.halfW*.65,enter.y-enter.halfH+5,0,'#554e4b','#e0cec1');
 bb.flush();report(bb,'主塔・橋桁・吊りケーブル',br.start+10);
 // Large rasterized triangles must not receive two different flat fog tints.
 const waterMat=M(0x429fb6);waterMat.fog=false;
 const water=new T.Mesh(new T.PlaneGeometry(2600,2600),waterMat);water.rotation.x=-Math.PI/2;water.position.set(50,-.70,-80);g.add(water);
 const distant=batches(g),sea=batches(g),reflectionHost=new T.Group();
 reflectionHost.name='海面の反射筋';g.add(reflectionHost);const reflection=batches(reflectionHost);
 seed=2107;
 for(let i=0;i<42;i++){
  const a=i*2.399963,b=440+rnd()*190,x=Math.cos(a)*b,z=Math.sin(a)*b-60,h=15+rnd()*75,w=10+rnd()*17;
  distant.box(x,h*.52,z,w,h,w*.84,[0x7d9ca9,0x9fb6b7,0x84a0b3,0x9aafb9][i%4],a*.09);
  if(i%4===0)distant.box(x,h,z,w*.69,3,w*.58,0xc1cec7);
 }
 distant.flush();
 for(let i=0;i<53;i++){
  const p=sampleRace(SECTORS[5].start+i*7.9,'shared'),j=(rnd()-.5)*180,pos=worldY(p,j,-.64,rnd()*15);
  sea.box(pos.x,pos.y,pos.z,2+rnd()*13,.029,.17,[0x4fa3b8,0x76bac6,0x56aec2][i%3],i*.040);
 }
 sea.flush();
 // Ribboned sky reflection, clipped by distance and changed only by visual quality.
 for(let i=0;i<57;i++){
  const hand=i%2===0?1:-1,s=SECTORS[5].start+9+i*2.93,f=sampleRace(s,'shared');
  const x=hand*(f.halfW+4+rnd()*38),p=worldY(f,x,-.664,rnd()*9);
  reflection.box(p.x,p.y,p.z,4.8+rnd()*13.3,.011,.20+rnd()*.37,[0x73b8c5,0x86c8d1,0x60afbf,0x57abbb][i%4],.13);
 }
 reflection.flush();
 return {
  facts,solids,stages:groups,update({s=0,lap=0,quality,soft}){
   s=wrap(s);
   for(const q of groups){
    const d=s>=q.from&&s<=q.to?0:Math.min(nearS(q.from,s),nearS(q.to,s));
    q.host.visible=d<(quality==='light'||soft?219:321);
    if(q.details)q.details.visible=quality!=='light'&&!soft&&d<119;
   }
   reflectionHost.visible=quality!=='light'&&!soft&&s>=SECTORS[4].start-35&&s<=SECTORS[5].end+24;
   finalName.visible=lap>=1;startName.visible=lap<1;
  }
 };
}
// Optional item props use the identical frame and aperture as the race item list.
export function itemApproachReady(item,pilot,elapsed=0){
 const p=pilot?.flight;
 if(!item?.frame||!p||pilot.finishTime!=null||pilot.combat?.ejectUntil||item.readyAt>elapsed)return false;
 if(item.route&&item.route!=='shared'&&pilot.routeLock!==item.route)return false;
 if((item.type==='boost'||item.type==='cool')&&pilot.itemClaimed?.[item.id]===pilot.lap)return false;
 if(item.type==='energy'&&p.boost>=1-1e-7||item.type==='repair'&&!(pilot.combat?.load>1e-7))return false;
 if(!Number.isFinite(p.yaw+p.velocityPitch+p.kph)||p.kph<=0)return false;
 const max=Math.min(100,p.kph/17.55*1.9), pitch=p.velocityPitch;
 const to={x:p.x+Math.sin(p.yaw)*Math.cos(pitch)*max,y:p.y+Math.sin(pitch)*max,z:p.z-Math.cos(p.yaw)*Math.cos(pitch)*max};
 return itemSweep(item,p,to)!==null;
}
export function makePickups(group,course=DEFAULT_COURSE){
 const {COURSE_LENGTH,SECTORS,sampleRace}=course;
 const wrap=s=>((s%COURSE_LENGTH)+COURSE_LENGTH)%COURSE_LENGTH;
 const known=new Map(),seedColor={boost:0xff9c33,energy:0x3798f4,repair:0x48d59b,cool:0x92ebff};
 const cube=(root,w,h,d,x,y,z,m)=>{const o=new T.Mesh(BOX,m);o.scale.set(w,h,d);o.position.set(x,y,z);root.add(o);return o;};
 function ring(root,r,w,m,arc=2*Math.PI){
  const o=new T.Mesh(new T.TorusGeometry(r,w,4,24,arc),m);root.add(o);return o;
 }
 function icon(root,type,x,y,size,m,z=.28){
  const shapes={boost:[[[-1,-.5],[0,0],[-1,.5]],[[0,-.5],[1,0],[0,.5]]],energy:[[[.35,1],[-.40,.08],[.16,.08],[-.35,-1],[.59,.20],[.05,.20],[.35,1]]],repair:[[[-.64,-.62],[.65,.68]],[[.25,.77],[.65,.40],[.89,.68]],[[.25,.77],[.40,.94]]],cool:[[[0,-1],[0,1]],[[-.86,-.5],[.86,.5]],[[-.86,.5],[.86,-.5]]]};
  for(const path of shapes[type])for(let k=0;k<path.length-1;k++){
   const [a,b]=path[k], [c,d]=path[k+1],u=x+(a+c)*size/2,v=y+(b+d)*size/2;
   const ob=cube(root,Math.hypot(c-a,d-b)*size+.06,size*.16,size*.12,u,v,z,m);ob.rotation.z=Math.atan2(d-b,c-a);
  }
 }
 function create(item){
  const f=item.frame,type=item.type,r=item.radius??2,w=item.halfW??3,h=item.halfH??3;
  const host=new T.Group(),lit=new T.Group(),empty=new T.Group(),contact=new T.Group();
  host.name='ITEM '+item.id;host.add(lit,empty,contact);group.add(host);
  host.position.set(f.x,f.y,f.z);host.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(vec(f.right),vec(f.up),vec(f.normal).negate()));
  const c=seedColor[type],ink=M(c),navy=M(0x172b3f),white=M(0xf6ffff),parts=[];
  if(type==='boost'){
   ring(lit,r+.12,.135,navy);ring(lit,r+.07,.075,ink);ring(lit,r+.39,.105,ink);
   icon(lit,type,0,r+.78,.69,white);
  }else if(type==='cool'){
   for(const side of [-1,1]){
    cube(lit,.49,h*2,.65,side*(w+.245),0,0,navy);
    cube(lit,.27,h*2,.70,side*(w+.245),0,0,ink);
    icon(lit,type,side*(w+.31),h+.54,.50,white);
   }
   for(const s of [-1,1])cube(lit,w*2,.08,.12,0,s*h,0,M(c,.35));
  }else{
   const gem=new T.Mesh(type==='repair'?new T.CylinderGeometry(chop(r,.72),chop(r,.72),r*.95,6,1):new T.CapsuleGeometry(r*.34,r*.53,3,8),ink);
   if(type==='repair')gem.rotation.x=Math.PI/2;lit.add(gem);
   // Thin capture outline, not filled surface; prevents hiding other racers.
   ring(lit,r,.042,M(c,.52));icon(lit,type,0,0,r*.37,white,r*.57);
   const rest=M(c,.26);cube(empty,r*.64,.15,r*.64,0,-r*.68,0,rest);
   for(let i=0;i<6;i++){
    const bar=ring(empty,r*.77,.055,rest,Math.PI/3-.07);bar.rotation.z=Math.PI/2-i*Math.PI/3;parts.push(bar);
   }
  }
  if(type==='repair'){
   const guide=new T.Group();guide.name='リペア予告';host.add(guide);
   const fore=sampleRace(SECTORS[5].start+.32*(SECTORS[5].end-SECTORS[5].start),'shared');
   const p=world(fore,19,3);
   const d=p.sub(host.position).applyQuaternion(host.quaternion.clone().invert());
   guide.position.copy(item.id==='ocean-repair'?d:V(-r*1.25,r*.3,15));
   cube(guide,r*1.1,r*.83,.095,0,0,0,navy);
   icon(guide,type,0,0,r*.32,ink);
  }
  const marker=new T.Group(),light=M(c,.35),whiteOutline=M(0xf4ffff,.87);
  marker.name='接近アイコン';lit.add(marker);
  const top=type==='boost'?r:type==='cool'?h:r*.84;
  const scale=type==='cool'?1.14:1.24;
  cube(marker,scale*3.22,scale*2.45,.10,0,top+2.12,.31,navy);
  icon(marker,type,0,top+2.12,scale,white,.43);
  if(type==='cool'){
   for(const side of [-1,1]){
    cube(contact,.085,h*2,.11,w*side,0,.03,whiteOutline);
    cube(contact,w*2,.085,.11,0,h*side,.03,whiteOutline);
   }
  } else {
   ring(contact,r+.062,.061,whiteOutline);
   if(type==='repair'||type==='energy'){const globe=ring(contact,r+.062,.045,whiteOutline);globe.rotation.y=Math.PI/2;}
  }
  const ft=sampleRace(item.s,item.route||'shared'),ff=world(ft,item.lateral||0,-ft.halfH);
  const v=ff.sub(host.position).applyQuaternion(host.quaternion.clone().invert());
  const height=Math.min(40,Math.abs(v.y)),offset=type==='cool'?w+.65:(type==='boost'?r+.55:r*.94);
  if(height>1)cube(lit,.085,height,.09,offset,-height*.5,0,light);
  return {host,lit,empty,contact,marker,parts};

 }
 const chop=(a,b)=>a*b;
 return ({items=[],s=0,elapsed=0,soft,pilot})=>{
  const touched=new Set();
  for(const item of items){
   if(!item?.frame||!seedColor[item.type])continue;
   let o=known.get(item.id);
   if(!o){o=create(item);known.set(item.id,o);}
   touched.add(item.id);
   const ahead=wrap(item.s-s),visible=ahead<(soft?138:182)||ahead>COURSE_LENGTH-24;
   o.host.visible=visible;if(!visible)continue;
   const cd=Math.max(0,(item.readyAt||0)-elapsed);
   o.lit.visible=cd<=0;o.empty.visible=cd>0;o.marker.visible=cd<=0&&ahead>48&&ahead<147;
   const calculated=cd<=0&&ahead<105&&itemApproachReady(item,pilot,elapsed);
   o.contact.visible=calculated;
   for(let i=0;i<o.parts.length;i++)o.parts[i].visible=i<Math.ceil(6*Math.min(cd/3,1));
  }
  for(const [id,o] of known)if(!touched.has(id))o.host.visible=false;
 };
}
export function makeRaceScenery({lookAhead=true,scene,grid=true}){
 const group=new T.Group();group.name='BAYFRONT / ベイフロントサーキット3.0';scene.add(group);group.visible=false;
 const landscape=new T.Group(),guide=new T.Group();landscape.name='景観 7区間';guide.name='虎縞導光板 / 路線の判定枠';const items=new T.Group();items.name='任意アイテム';group.add(landscape,guide,items);const pickups=makePickups(items);
 const land=buildLandmarks(landscape),lights=buildGuide(guide,{lookAhead});
 let active=false,oldBg,oldFog;
 function enter(){
  if(active)return;active=true;oldBg=scene.background;oldFog=scene.fog;group.visible=true;
  scene.background=new T.Color(0xc0eaf7);scene.fog=new T.Fog(0xbfdfeb,155,741);
 }
 function exit(){if(!active)return;active=false;group.visible=false;scene.background=oldBg;scene.fog=oldFog;}
 function tick(o={}){land.update(o);lights.update({...o,grid:o.grid??grid});pickups(o);}
 function setGuideOnly(flag){landscape.visible=!flag;}
 const layout=()=>({...lights.layout(),landmarks:land.facts,obstacles:land.solids.length});
 return {group,enter,exit,tick,setGuideOnly,obstacle:(a,b)=>firstSolid(land.solids,a,b),setGrid:flag=>{grid=!!flag;},layout};
}

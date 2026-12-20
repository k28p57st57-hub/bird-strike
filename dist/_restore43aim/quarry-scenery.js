import * as T from './vendor/three.module.js';
import {batches,buildGuide,makePickups,firstSolid,tag} from './race-scenery.js';

// Dry limestone basin and retired mining plant, adapted as air-racing grounds.
// The mesh and the ground ray use the same piecewise planar surface.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const TAU=Math.PI*2;
const rock=[0xa37255,0xb4815e,0xc99267,0xd9a678,0xe2b688,0xedc997,0x94715a,0x866452,0xbc9678,0xceae8c,0xdcc29c,0xe8d6b6];
const C={navy:0x23364c,white:0xefedda,glass:0x6493a5,amber:0xf3bf4e,cyan:0x76d9dd,oxide:0xa56345,metal:0x556272,pale:0xa9a999,ochre:0xce8f47};
function hash(i,j,k=0){let t=Math.imul(i+873,198491317)^Math.imul(j+119,6542989)^Math.imul(k+575,357239);t=Math.imul(t^(t>>>16),0x45d9f3b);return((t^(t>>>16))>>>0)/4294967296;}
const rgba=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide});
function addTri(a,A,B,C){a.push(A.x,A.y,A.z,B.x,B.y,B.z,C.x,C.y,C.z);}
function addQuad(a,A,B,C,D){addTri(a,A,B,C);addTri(a,A,C,D);}
function mesh(p,material,g){if(!p.length)return null;const z=new T.BufferGeometry();z.setAttribute('position',new T.Float32BufferAttribute(p,3));z.computeBoundingSphere();const m=new T.Mesh(z,material);g.add(m);return m;}
const world=(f,x,y,z=0)=>V(f.x+f.right.x*x+f.normal.x*z,y,f.z+f.right.z*x+f.normal.z*z);
const yaw=f=>Math.atan2(-f.normal.x,-f.normal.z);
const height=(f,u=1.1)=>f.y-f.halfH*u*Math.abs(f.up.y);
function courseBounds(course){
 const L=course.COURSE_LENGTH,split=course.BRIDGE_SPLIT,path=[];
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
 for(let s=0;s<L;s+=8)for(const r of (s>split.start&&s<split.end?['inner','outer']:['shared'])){
  const f=course.sampleRace(s,r);x0=Math.min(x0,f.x);x1=Math.max(x1,f.x);z0=Math.min(z0,f.z);z1=Math.max(z1,f.z);path.push(f);
 }
 return {x0,x1,z0,z1,cx:(x1+x0)/2,cz:(z1+z0)/2,rx:(x1-x0)/2,rz:(z1-z0)/2,path};
}
function createTerrain(group,course,B){
 const {x0,x1,z0,z1,cx,cz,rx,rz,path}=B,unit=13,edge=200;
 const xmin=Math.floor((x0-edge)/unit)*unit,zmin=Math.floor((z0-edge)/unit)*unit;
 const nx=Math.ceil((x1+edge-xmin)/unit),nz=Math.ceil((z1+edge-zmin)/unit);
 const rows=[],patches=[],chunk=8;
 const rockMat=rock.map(rgba);
 function profile(x,z){
  const dx=(x-cx)/rx,dz=(z-cz)/rz,a=Math.atan2(dz,dx);
  const d=Math.hypot(dx*.94,dz*.98)+Math.sin(a*5)*.025+Math.cos(a*9+.43)*.032;
  // Excavation benches alternate short risers and broad ground plates.
  const starts=[.31,.43,.55,.67,.81,.96,1.12],raises=[9,14,16,16,16,14,13];
  let h=-1.7;
  for(let n=0;n<starts.length;n++){
   const skirt=.03+Math.abs(Math.sin(4*a+n*2))*.026;
   h+=clamp((d-starts[n])/skirt,0,1)*raises[n];
  }
  // A retained island of amber strata at the high wall and isolated spurs
  // in the basin. The same clearance ramp also trims their collision mesh.
  const mesa=Math.hypot((x-cx+26)/60,(z-z0-108)/58);
  const spur=Math.hypot((x-cx+33)/31,(z-z1+159)/20);
  h=Math.max(h,-2+20*clamp((1.09-mesa)/.28,0,1)+22*clamp((.76-mesa)/.18,0,1)+26*clamp((.52-mesa)/.31,0,1));
  h=Math.max(h,-2+22*clamp((.95-spur)/.62,0,1)+17*clamp((.51-spur)/.38,0,1));
  const N=Math.cos(z*.098+x*.062)*.9+Math.sin(x*.17-z*.05)*1.35;
  h+=N+.8*Math.sin(x*.067+z*.096);
  return h;
 }
 function clearance(x,z,h){
  for(const f of path){
   const xz=Math.hypot(x-f.x,z-f.z),pad=f.halfW*1.10+unit*1.1+4;
   if(xz<pad+35){
    // Outside the actual legal flyable envelope, the cliff may rise again.
    const lim=Math.max(2.3,height(f,1.14)-1.5-Math.abs(f.normal.y)*unit*.63);
    h=Math.min(h,lim+Math.max(0,xz-pad)*2.7);
   }
  }
  return Math.max(-3,h);
 }
 for(let j=0;j<=nz;j++){const row=[];rows.push(row);for(let i=0;i<=nx;i++){const x=xmin+i*unit,z=zmin+j*unit;row.push(V(x,clearance(x,z,profile(x,z)),z));}}
 function col(A,B,C,i,j,k){
  const dx1=B.x-A.x,dy1=B.y-A.y,dz1=B.z-A.z,dx2=C.x-A.x,dy2=C.y-A.y,dz2=C.z-A.z;
  const nx=dy1*dz2-dy2*dz1,nz=dx1*dy2-dx2*dy1,ny=dx2*dz1-dz2*dx1,ln=Math.hypot(nx,nz,ny);
  const h=(A.y+B.y+C.y)/3;
  const sun=(nx*.48+ny*.81+nz*.30)/ln,jitter=(hash(i,j,k)-.5)*2.45;
  if(h<3)return clamp(Math.round(8+jitter),7,10);
  const steep=ny/ln<.72;
  if(steep)return clamp(Math.round(1.65+sun*2.5+jitter+(Math.floor(h/5)%3)*.55),0,5);
  return clamp(Math.round(9.2+sun*.75+jitter),7,11);
 }
 const cell=(i,j)=>[rows[j][i],rows[j][i+1],rows[j+1][i],rows[j+1][i+1]];
 function triangles(i,j){const [A,B,C,D]=cell(i,j);return(i+j)%2?[[A,B,C],[B,D,C]]:[[A,B,D],[A,D,C]];}
 // Axis-aligned spatial chunks skip entire wall batches, including in Canvas mode.
 for(let j=0;j<nz;j+=chunk)for(let i=0;i<nx;i+=chunk){
  const g=new T.Group(),bins=rock.map(()=>[]),quads=Math.min(chunk,nx-i)*Math.min(chunk,nz-j);g.name='Terraced stone';group.add(g);
  for(let v=j;v<Math.min(nz,j+chunk);v++)for(let u=i;u<Math.min(nx,i+chunk);u++)triangles(u,v).forEach(([A,B,C],k)=>addTri(bins[col(A,B,C,u,v,k)],A,B,C));
  bins.forEach((p,m)=>mesh(p,rockMat[m],g));
  patches.push({g,x:xmin+(i+chunk/2)*unit,z:zmin+(j+chunk/2)*unit,quads});
 }
 function locate(x,z){
  const i=Math.floor((x-xmin)/unit),j=Math.floor((z-zmin)/unit);
  return i>=0&&i<nx&&j>=0&&j<nz?[i,j]:null;
 }
 function lerpAt(x,z){
  const ij=locate(x,z);if(!ij)return -3;
  const [i,j]=ij,U=(x-xmin)/unit-i,W=(z-zmin)/unit-j,[A,B,C,D]=cell(i,j);
  if((i+j)%2)return U+W<1?A.y+(B.y-A.y)*U+(C.y-A.y)*W:D.y+(C.y-D.y)*(1-U)+(B.y-D.y)*(1-W);
  return U>W?A.y+(B.y-A.y)*U+(D.y-B.y)*W:A.y+(D.y-C.y)*U+(C.y-A.y)*W;
 }
 function surfaceRay(a,b){
  if(!a||!b||!Number.isFinite(a.x+a.y+a.z+b.x+b.y+b.z))return false;
  if(locate(a.x,a.z)){
   const aDistance=a.y-lerpAt(a.x,a.z);
   if(aDistance<-1e-5||Math.abs(aDistance)<1e-6&&locate(b.x,b.z)&&b.y<lerpAt(b.x,b.z)-1e-5)return 0;
  }
  const i0=clamp(Math.floor((Math.min(a.x,b.x)-xmin)/unit),0,nx-1),i1=clamp(Math.floor((Math.max(a.x,b.x)-xmin)/unit),0,nx-1);
  const j0=clamp(Math.floor((Math.min(a.z,b.z)-zmin)/unit),0,nz-1),j1=clamp(Math.floor((Math.max(a.z,b.z)-zmin)/unit),0,nz-1);
  const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,minY=Math.min(a.y,b.y);
  let best=Infinity;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const q=rows[j],r=rows[j+1];
   if(minY>Math.max(q[i].y,q[i+1].y,r[i].y,r[i+1].y))continue;
   for(const [A,B,C] of triangles(i,j)){
    const ux=B.x-A.x,uy=B.y-A.y,uz=B.z-A.z,vx=C.x-A.x,vy=C.y-A.y,vz=C.z-A.z;
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,den=x*nx+y*ny+z*nz;
    if(Math.abs(den)<1e-9)continue;
    const t=((A.x-a.x)*nx+(A.y-a.y)*ny+(A.z-a.z)*nz)/den;
    if(t<1e-7||t>1||t>=best)continue;
    const px=a.x+x*t-A.x,pz=a.z+z*t-A.z,det=ux*vz-uz*vx;
    const u=(px*vz-pz*vx)/det,v=(ux*pz-uz*px)/det;
    if(u>=-1e-7&&v>=-1e-7&&u+v<=1+1e-7)best=t;
   }
  }
  return best<Infinity?best:false;
 }
 function cull({s=0,pilot,quality,soft,camera}={}){
  const p=camera?.position??pilot?.flight??course.sampleRace(s);
  const distance=soft||quality==='light'?347:425;
  for(const q of patches)q.g.visible=Math.hypot(q.x-p.x,q.z-p.z)<distance;
 }
 return {ray:surfaceRay,height:lerpAt,cull,patches,triangles:2*nx*nz};
}

function buildFacilities(host,course,B,terrain){
 const S=course.SECTORS,L=course.COURSE_LENGTH,br=course.BRIDGE_SPLIT,wrap=s=>((s%L)+L)%L;
 const near=(a,b)=>{const d=wrap(a-b);return Math.min(d,L-d);};
 const stages=[],solids=[];
 function stage(from,to,name){
  const g=new T.Group(),detail=new T.Group();g.name=name;host.add(g);g.add(detail);
  const a=batches(g,solids),d=batches(detail);
  stages.push({g,detail,from,to});
  return {g,a,d};
 }
 const frame=(s,r='shared')=>course.sampleRace(s,r);
 const station=(i,f=.5)=>S[i].start+(S[i].end-S[i].start)*f;
 const row=(o,f,x,y,z,w,h,d,c,solid=false)=>{const p=world(f,x,y,z);o.box(p.x,p.y,p.z,w,h,d,c,yaw(f),solid);};
 const floor=(f,x,z)=>{const p=world(f,x,0,z);return terrain.height(p.x,p.z);};
 const outward=f=>(B.cx-f.x)*f.right.x+(B.cz-f.z)*f.right.z>0?-1:1;
 const hud=(p,f,label,w,x,y,z,bg='#253c53',fg='#edf3dc')=>tag(p.g,f,label,w,w*.16,x,y,z,bg,fg);
 function gearTruss(o,f,x,y,z,depth,sign=1){
  const w=4.4,h=4.25;
  const p=(u,v,l)=>world(f,x+u,y+v,z+l);
  for(const d of [-1,1]){
   for(const k of [-1,1])o.beam(p(k*w,d*h,-depth*.50),p(k*w,d*h,depth*.50),.34,C.pale);
   o.beam(p(-w,d*h,-depth*.5),p(w,d*h,-depth*.5),.41,C.metal);
   o.beam(p(-w,d*h,depth*.5),p(w,d*h,depth*.5),.41,C.metal);
  }
  for(let j=0;j<Math.floor(depth/6);j++){
   const a=-depth*.5+j*6,b=a+6,m=j%2?-1:1;
   for(const k of [-1,1])o.beam(p(k*w,-h*m,a),p(k*w,h*m,b),.34,C.pale);
   o.beam(p(-w,h,a),p(w,h,a),.28,C.pale);
  }
  for(const d of [-1,1])o.beam(p(d*w,-h,-depth*.5),p(d*w,h,-depth*.5),.53,C.metal);
  row(o,f,x,y-h,z,2*w,.58,depth,C.metal,true);
  row(o,f,x,y-.38,z,2*w*.68,.38,depth-.26,C.oxide);
  row(o,f,x+sign*w*.73,y+h*.87,z,1.3,.13,depth-.48,C.amber);
 }
 function pylons(o,f,x,base,top,z=0){
  const p=(a,y,c)=>world(f,x+a,y,z+c);
  for(const sign of [-1,1]){
   o.beam(p(sign*5,base,-4),p(sign*2,top,0),1.50,C.metal,2.21,true);
   o.beam(p(sign*3,base,4),p(sign*2,top,0),1.09,C.pale,1.23,true);
  }
  o.beam(p(-3,base+1,3),p(2,(base+top)*.5,1),.88,C.pale);
  o.beam(p(3,base+1,3),p(-2,(base+top)*.5,1),.88,C.pale);
 }
 const stadium=stage(L-72,108,'Rim sports terrace');
 const ss=frame(0),X=ss.halfW*1.19+3,top=ss.y+ss.halfH*1.10+6;
 for(const k of [-1,1]){
  const base=Math.min(top-1,floor(ss,k*X,0));
  stadium.a.beam(world(ss,k*X,base),world(ss,k*X,top),2.3,C.navy,2.6,true);
  row(stadium.a,ss,k*X,top,0,4.7,4.5,5.7,C.white,true);
  row(stadium.a,ss,k*X,top-.9,-2.9,2.9,1,.2,C.cyan);
 }
 row(stadium.a,ss,0,top,0,2*X+4,2.6,3.8,C.navy,true);
 row(stadium.a,ss,0,top+1.5,0,X*2+4,.26,4.0,C.amber);
 const startLabel=hud(stadium,ss,'C R O W N   /   C U P',38,0,top,-2.04,'#263d59','#f7e0a4');
 const lastLabel=hud(stadium,ss,'F I N A L   L A P',38,0,top,-2.06,'#905537','#fff4cc');
 lastLabel.visible=false;
 for(const s of [18,56,94])for(const side of [-1,1]){
  const f=frame(s),width=side*(f.halfW*1.12+11),base=Math.min(f.y+5,Math.max(f.y-25,floor(f,width,0)+2));
  row(stadium.a,f,width,base-2,0,15,4.2,31,C.metal,true);
  for(let k=0;k<5;k++){
   const y=base+k*.98,x=width+side*(k-2)*2.6;
   row(stadium.a,f,x,y,0,2.8,.95,31,k%2?C.white:side===1?0xb36344:0x577f94);
   for(let j=0;j<8;j++)row(stadium.d,f,x+side*.34,y+.65,(j-3.5)*3.65,.34,.76,1.55,[C.ochre,C.white,C.navy,C.oxide,C.glass][Math.floor(hash(s*4,k,j)*5)]);
  }
  for(const r of [-12,12]){
   const lo=world(f,width+side*7,base,r),hi=world(f,width+side*8,base+12.7,r);
   stadium.a.beam(lo,hi,1.02,C.navy);
  }
  const roof=base+12.2;
  row(stadium.a,f,width+side*2.5,roof,0,11.7,.90,34,C.white,true);
  row(stadium.a,f,width-side*3.55,roof-.23,0,.48,.46,34,C.amber);
  hud(stadium,f,side>0?'NOVA // CIRCUIT':'STRATA · WORKS',19,width,base+7.1,-15.65);
 }
 const drop=stage(S[1].start-35,S[1].end,'Drop beacons and abandoned shafts');
 for(const u of [.14,.37,.62,.86]){
  const f=frame(station(1,u));for(const side of [-1,1]){
   const x=side*(f.halfW*1.13+4),base=floor(f,x,0),tip=f.y+f.halfH*.50;
   if(tip>base+.05)drop.a.beam(world(f,x,base),world(f,x,tip),1.52,C.oxide,2.24,true);
   row(drop.a,f,x,tip,0,4.30,7.5,3.1,C.navy,true);
   row(drop.a,f,x-side*1.62,tip,0,1.0,6.64,3.35,C.cyan);
   row(drop.a,f,x,tip+4,0,4.34,.65,3.18,C.amber);
  }
 }
 const lower=stage(S[2].start,S[2].end,'Basin pump works');
 for(let i=0;i<3;i++){
  const f=frame(station(2,.20+i*.28)),x=outward(f)*(f.halfW*1.12+17),base=floor(f,x,0);
  row(lower.a,f,x,base+1.05,0,21,2.20,25,C.pale,true);
  row(lower.a,f,x,base+6.25,0,13,10.4,17,C.white,true);
  row(lower.a,f,x,base+10.82,0,14.2,2.0,17.8,C.navy,true);
  row(lower.a,f,x-outward(f)*6.55,base+6.5,0,.19,4.0,13.6,C.glass);
  for(let j=0;j<5;j++)row(lower.d,f,x-outward(f)*6.72,base+6.5,(j-2)*2.42,.39,4.23,.28,C.metal);
  const y=base+8+3*hash(i,7);
  lower.a.beam(world(f,x+8,base,-4),world(f,x+8,y,-4),.83,C.pale);
  lower.a.beam(world(f,x+8,y,-4),world(f,x+8,y,11),.83,C.pale);
  hud(lower,f,'BENCH WORKS',13,x,base+12,-8.95,'#486277','#f1e5bd');
 }
 const fork=stage(br.start-41,br.end+12,'Open conveyor branch');
 for(const name of ['inner','outer']){
  const s=br.start+(br.choose-br.start)*.80,f=frame(s,name),other=frame(s,name==='inner'?'outer':'inner');
  const side=(other.x-f.x)*f.right.x+(other.z-f.z)*f.right.z>0?-1:1,x=side*(f.halfW*1.09+5.1);
  const y=f.y+f.halfH*.58;
  row(fork.a,f,x,y,0,11.5,3.55,2.01,C.navy);
  row(fork.a,f,x,y+1.90,0,11.7,.34,2.08,name==='inner'?C.cyan:C.amber);
  hud(fork,f,name==='inner'?'短距離 / 旋回':'外周 / 加速',11.4,x,y,-1.11);
 }
 for(let i=0;i<6;i++){
  const f=frame(br.start+(br.end-br.start)*(.18+i*.115),'inner');
  // Follow a retired narrow-gauge platform below the racing window; the span
  // does not cap turning or touch the neighboring legal branch.
  const y=height(f,1.1)-7.3;
  if(y<terrain.height(f.x,f.z)+3)continue;
  gearTruss(fork.a,f,0,y,0,20,-1);
  const base=floor(f,0,0);
  if(y-4.5-base>4)pylons(fork.a,f,0,base,y-4.5);
 }
 const resume=stage(S[4].start,S[5].end,'Cable conveyor and racing gantries');
 for(let u=0;u<9;u++){
  const s=S[4].start+15+u*23.1;if(s>=S[5].end-11)break;
  const f=frame(s),sign=outward(f),x=sign*(f.halfW*1.13+15.8),base=floor(f,x,0);
  const y=Math.max(base+6,f.y-f.halfH*.41);
  gearTruss(resume.a,f,x,y,0,22,sign);
  if(u%2===0&&y-base>8)pylons(resume.a,f,x,base,y-4.55);
  if(u%3!==0)continue;
  // Lopsided lamp gantry silhouettes sit further outside; the nearest glass
  // rails retain primacy when turning and merging.
  for(const side of [-1,1]){
   const a=side*(f.halfW*1.13+9),v=floor(f,a,4),w=f.y+f.halfH*.66;
   if(w>v){
    resume.a.beam(world(f,a,v,4),world(f,a+side*1.4,w,4),1.33,C.navy,1.6,true);
    row(resume.a,f,a+side*1.3,w,4,3.51,1.59,3.43,C.white,true);
    for(let j=0;j<3;j++)row(resume.d,f,a+side*1.3,w-.3+(j%2)*.64,2.21+j*.012,2.62,.24,.13,j===1?C.amber:C.cyan);
   }
  }
 }
 const wall=stage(S[6].start,S[7].end,'Survey wall and pit buildings');
 for(const u of [.13,.43,.76]){
  const f=frame(station(6,u)),x=outward(f)*(f.halfW*1.14+15),base=floor(f,x,0);
  const y=Math.max(f.y-8,base+7);
  row(wall.a,f,x,y-3,0,10,10,21,C.white,true);
  row(wall.a,f,x,y+2.9,0,12,1.82,23,C.navy,true);
  row(wall.a,f,x,y+3.86,0,12.6,.34,23.8,C.amber);
  row(wall.a,f,x,y-2,-10.65,7.95,4.2,.16,C.glass);
  const mast=world(f,x,y+3.2,0),tip=world(f,x,y+13,1);
  wall.a.beam(mast,tip,.54,C.navy);
  row(wall.a,f,x,y+11.4,1,4.0,2.5,1.12,C.white);
  hud(wall,f,'CROWN / TIMING',11,x,y+5.6,0,'#e4d9b1','#263c51');
 }
 // Wind turbines plus mountain silhouettes far outside the playable scene.
 const distant=new T.Group(),peaks=[[],[],[],[]];distant.name='Distant arid ranges';host.add(distant);
 for(let j=0;j<16;j++){
  const a=j*TAU/16,k=a+TAU/19,r=610+hash(j,8)*79;
  const x=B.cx+Math.cos(a)*r,z=B.cz+Math.sin(a)*r;
  const u=B.cx+Math.cos(k)*r,v=B.cz+Math.sin(k)*r;
  const h=75+hash(j,7)*100,A=V(x,-14,z),D=V(u,-14,v),P=V((x+u)*.5+12,h,(z+v)*.5-18),Q=V((x+u)*.5+3,12,(z+v)*.5+22);
  addTri(peaks[j%4],A,P,Q);addTri(peaks[(j+1)%4],P,D,Q);
 }
 peaks.forEach((p,i)=>mesh(p,rgba([0xa8acb5,0xb4b1b2,0xc5b9b0,0xbab8bc][i]),distant));
 const wind=batches(distant);
 for(let j=0;j<5;j++){
  const a=1+j*.20,r=335+hash(j,34)*38,x=B.cx+Math.cos(a)*r,z=B.cz+Math.sin(a)*r;
  const b=terrain.height(x,z),h=Math.max(89,b+16)+j*.75;
  wind.beam(V(x,b,z),V(x,h,z),1.45,0xc6cbcc,1.8);
  wind.box(x,h,z,2.75,1.21,2.9,C.white);
  for(let k=0;k<3;k++){
   const f=k*TAU/3+j*.41,l=10.9;
   wind.beam(V(x,h,z-1),V(x+Math.cos(f)*l,h+Math.sin(f)*l,z-1),.69,0xe6e1cb,.34);
   wind.beam(V(x+Math.cos(f)*l,h+Math.sin(f)*l,z-1),V(x+Math.cos(f)*(l+1.3),h+Math.sin(f)*(l+1.3),z-1),.38,C.oxide,.29);
  }
 }
 wind.flush();
 for(const p of [stadium,drop,lower,fork,resume,wall]){p.a.flush();p.d.flush();}
 let count=0;for(const p of [stadium,drop,lower,fork,resume,wall])count+=p.a.count()+p.d.count();
 function cull({s=0,lap=0,soft,quality}={}){
  const light=soft||quality==='light';s=wrap(s);
  for(const a of stages){
   const d=a.from<=a.to&&s>=a.from&&s<=a.to?0:a.from>a.to&&(s>=a.from||s<=a.to)?0:Math.min(near(a.from,s),near(a.to,s));
   a.g.visible=d<(light?225:335);a.detail.visible=!light&&d<100;
  }
  startLabel.visible=lap<1;lastLabel.visible=lap>=1;
 }
 return {count,solids,stages,cull};
}

export function makeQuarryScenery({scene,course,grid=true,visibility38=true}){
 const group=new T.Group(),terrainRoot=new T.Group(),scenesRoot=new T.Group(),guideRoot=new T.Group(),itemsRoot=new T.Group();
 group.name='Course environment';scene.add(group);group.add(terrainRoot,scenesRoot,guideRoot,itemsRoot);group.visible=false;
 const bounds=courseBounds(course),terrain=createTerrain(terrainRoot,course,bounds),landmarks=buildFacilities(scenesRoot,course,bounds,terrain);
 const lights=buildGuide(guideRoot,{course,quarry:true,visibility38}),pickups=makePickups(itemsRoot,course);
 let active=false,oldBg,oldFog;
 function enter(){
  if(active)return;
  active=true;oldBg=scene.background;oldFog=scene.fog;group.visible=true;
  scene.background=new T.Color(0xbce4f0);scene.fog=new T.Fog(0xd5dad1,169,795);
 }
 function exit(){if(!active)return;active=false;group.visible=false;scene.background=oldBg;scene.fog=oldFog;}
 function tick(o={}){terrain.cull(o);landmarks.cull(o);lights.update({...o,grid:o.grid??grid});pickups(o);}
 function obstacle(a,b){
  const ground=terrain.ray(a,b),structure=firstSolid(landmarks.solids,a,b);
  return ground===false?structure:structure===false?ground:Math.min(ground,structure);
 }
 return {group,enter,exit,tick,obstacle,terrainHeight:terrain.height,setGrid:flag=>{grid=!!flag;},
  setGuideOnly:flag=>{terrainRoot.visible=scenesRoot.visible=!flag;},
  layout:()=>({...lights.layout(),terrainTriangles:terrain.triangles,terrainChunks:terrain.patches.length,landmarkInstances:landmarks.count,obstacles:landmarks.solids.length})};
}

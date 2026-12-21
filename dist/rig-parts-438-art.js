// Original low-poly competition equipment models. This module only supplies render geometry.
import {IDS438} from './catalog-438.mjs';
export const length438=Object.freeze(Object.fromEntries(IDS438.main.map((id,i)=>[id,[.37,.28,.39,.42,.33,.50][i]])));
const families=[
 [0x404961,0x253047,0x967fb8,0x7988a2,0xb9cfff],
 [0xeee3df,0x774c5b,0xc86c88,0xc3b4b1,0xffdbc6],
 [0x79638f,0x382d49,0xc6a15d,0xa293b2,0xe3ccf6],
 [0xc7b397,0x42372b,0x8f5938,0x8d8173,0x9bd6c8],
 [0xc9b182,0x343e3f,0x66867d,0x97999b,0xc5e8b7],
 [0xe1d9be,0x263744,0xa68d59,0x959da2,0xabede8]
];
const contour=(n,x,y=x,phase=.5,power=1)=>Array.from({length:n},(_,i)=>{
 const t=(i+phase)*Math.PI*2/n, a=Math.sin(t),b=Math.cos(t);
 return [Math.sign(a)*Math.abs(a)**power*x,Math.sign(b)*Math.abs(b)**power*y];
});
function art(H,base,i,lod){
 const {T,panel,group,lat,spindle,wing}=H, n=lod?5:8, b=lod?0:.003;
 const [c,d,t,j,v]=families[i];
 const mat=(color,roughness=.52,metalness=.25)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const skin=mat(c,i===5?.32:i===1?.39:.56),deep=mat(d,.64,.18),accent=mat(t,.43,.35),metal=lod?accent:mat(j,.45,.49);
 const light=new T.MeshBasicMaterial({color:v,toneMapped:false,side:T.DoubleSide});
 const p=(poly,depth,m,x=0,y=0,z=0,o=base,bevel=b)=>panel(o,poly,depth,m,x,y,z,bevel);
 const disc=(x,y,z,r,ry,d,m,segments=n,o=base,phase=.5)=>p(contour(segments,r,ry,phase),d,m,x,y,z,o,0);
 const plate=(poly,d,m,x,y,z,o=base)=>wing(o,poly.map(([u,v])=>[u,-v]),d,m,x,y,z,b);
 const rod=(a,b,r,m,s=n,o=base)=>spindle(o,a,b,r,m,s);
 // Profile loft along local Z, keeping the aircraft's -Z forward convention.
 const zloft=(rings,m,s=n,power=1,o=base)=>{
  const part=lat(o,rings.map(([z,x,y,cx=0,cy=0])=>[z,x,y,cx,-cy]),m,0,0,0,s,power);
  part.rotation.x=Math.PI/2;return part;
 };
 // An open annulus gives the aperture a real silhouette and recessed interior without hidden caps.
 const rim=(x,y,z,r,h,m,s=n,o=base,phase=.5,taper=.68,dir=-1)=>{
  const vs=[],idx=[];
  for(const [w,d] of [[1,0],[1,.013],[taper,.013],[taper,0]]){
   for(const [u,v] of contour(s,r*w,h*w,phase))vs.push(x+u,y+v,z+dir*d);
  }
  for(let k=0;k<4;k++)for(let j=0;j<s;j++){
   const a=k*s+j,b=k*s+(j+1)%s,c=((k+1)%4)*s+(j+1)%s,d=((k+1)%4)*s+j;
   idx.push(a,b,c,a,c,d);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(idx);
  const flat=g.toNonIndexed();g.dispose();flat.computeVertexNormals();
  const mesh=new T.Mesh(flat,m);o.add(mesh);return mesh;
 };
 const nozzle=(x,y,z,r,h,s=n,o=base,dir=-1,edge=metal)=>{
   rim(x,y,z,r,h,edge,s,o,.5,.69,dir);
   disc(x,y,z-dir*.001,r*.69,h*.69,.004,deep,s,o);
 };
 return {skin,deep,accent,metal,light,p,disc,plate,rod,zloft,rim,nozzle,group,n,b};
}
// Retain the original moving transform hierarchy and exact established launch reference.
export function makeMain438Art(H,node,id,rackY,L=length438[id],{lod=false}={}){
 const i=IDS438.main.indexOf(id);if(i<0)return null;
 const {T,group,panel,spindle}=H;
 const rail=group(node,.26,rackY??.235,.252),swivel=group(rail),gun=group(swivel);
 const car=group(gun),telescope=group(node),flash=group(gun,0,0,-L);
 rail.name='main:'+id;flash.visible=false;
 const A=art(H,car,i,lod),{skin,deep,accent,metal,light,p,disc,plate,rod,zloft,nozzle,n}=A;
 const heat=new T.MeshStandardMaterial({color:0x7a9194,emissive:0xffb18a,roughness:.4,metalness:.43});
 const set=(x,y,z,r,h,s=n)=>nozzle(x,y,z,r,h,s);
 const rattle=(x,y,z,count,step)=>{
   for(let k=0;k<(lod?Math.min(count,2):count);k++)disc(x,y,z+k*step,.020,.006,.003,deep,4,car,0);
 };
 p([[-.079,-.037],[.065,-.037],[.079,-.014],[.067,.039],[-.040,.045],[-.076,.012]],.143,deep,0,0,.057,rail);
 p([[-.060,-.015],[.055,-.015],[.055,.009],[-.060,.016]],.171,metal,0,-.006,.044,rail,0);
 const addHeat=(x,y,z,w,h,d)=>disc(x,y,z,w,h,d,heat,lod?4:6);
 switch(i){
  case 0:
   zloft([[-L-.031,.035,.033,0,.014],[-L+.024,.050,.042,0,.022],[-.18,.059,.047,0,.025],[-.106,.083,.061,0,.023],[.074,.076,.051,0,.010],[.105,.053,.031]],skin,6,.67);
   for(const s of [-1,1]){
    plate([[.042*s,.072],[.082*s,.041],[.072*s,-.125],[.044*s,-.20]],.029,deep,0,.047,0);
    rod([s*.056,.039,-.195],[s*.068,.039,.07],.008,accent,5);
   }
   set(0,.013,-L-.030,.034,.028,7);addHeat(0,.065,-.152,.033,.009,.097);
   if(!lod)rattle(.002,.073,-.179,4,.035);
   break;
  case 1:
   zloft([[-L-.029,.027,.023,0,.020],[-L+.041,.042,.038,0,.026],[-.091,.067,.052,0,.028],[.015,.084,.051,0,.020],[.10,.034,.025,0,.010]],skin,n,.84);
   for(const s of [-1,1])plate([[s*.013,.054],[s*.078,.050],[s*.095,-.027],[s*.060,-.097],[s*.020,-.163]],.016,accent,0,.058,.013);
   set(0,.020,-L-.030,.029,.026,8);addHeat(0,-.009,-.15,.016,.009,.103);
   if(!lod)rod([.060,.026,.030],[.038,.040,-.095],.005,metal,5);
   break;
  case 2:
   zloft([[-.20,.059,.046,0,.019],[-.138,.097,.062,0,.022],[-.028,.122,.076,0,.015],[.079,.095,.048],[.121,.069,.032]],skin,7,.72);
   for(const [x,y,z,r] of [[-.063,0,-L+.016,.026],[0,.048,-L-.030,.030],[.063,0,-L+.016,.026]]){
    rod([x,y,-.118],[x,y,z+.008],r*.82,deep,6);
    disc(x,y,-.184,r*1.19,r*1.13,.017,accent,6);set(x,y,z,r,r*.83,6);
   }
   addHeat(0,.079,-.096,.035,.009,.10);
   if(!lod)for(const x of [-.081,.081])disc(x,.047,-.106,.016,.012,.014,metal,5);
   break;
  case 3:
   zloft([[-.29,.043,.040,0,.014],[-.195,.073,.055,0,.008],[.047,.078,.066,0,.010],[.100,.053,.047,0,.006]],deep,6,.63);
   zloft([[-L-.025,.027,.031,0,.014],[-.29,.037,.052,0,.016],[.035,.048,.061,0,.03],[.097,.025,.042,0,.01]],skin,6,.60);
   for(let k=0;k<(lod?2:4);k++)disc(0,.012,-.286+k*.053,.064-k*.003,.044+k*.004,.011,k%2?metal:accent,6);
   set(0,.014,-L-.026,.028,.031,6);addHeat(0,.086,-.123,.024,.008,.103);
   break;
  case 4:
   zloft([[-.21,.056,.034,0,.027],[-.153,.080,.054,0,.017],[.045,.083,.061,0,.015],[.104,.070,.035]],skin,6,.54);
   for(const s of [-1,1]){
    const x=s*.051,z=-L-.022+s*.023;
    rod([x,.017,.038],[x,.017,z+.011],.017,metal,5);
    set(x,.017,z,.026,.022,5);
    rod([s*.081,.05,.052],[s*.036,.062,-.15],.006,accent,5);
    if(!lod)rod([s*.08,.021,.04],[s*.06,.055,-.118],.005,deep,5);
   }
   addHeat(0,.061,-.112,.028,.006,.096);
   break;
  case 5:
   zloft([[-L-.026,.020,.023,0,.017],[-L+.08,.031,.035,0,.017],[-.245,.042,.042,0,.019],[-.107,.066,.052,0,.025],[.077,.074,.045,0,.010],[.110,.045,.032]],skin,8,.72);
   for(const s of [-1,1]){
    plate([[s*.015,-.482],[s*.038,-.419],[s*.061,-.247],[s*.086,-.079],[s*.069,.072],[s*.034,.093],[s*.038,-.093]],.012,deep,0,.025,0);
    if(!lod)rod([s*.045,.057,-.223],[s*.066,.057,.04],.004,accent,5);
   }
   set(0,.017,-L-.029,.022,.024,8);addHeat(0,-.007,-.197,.020,.007,.134);
   break;
 }
 disc(0,.020,-.055,.033,.036,.035,light,6,flash);
 rod([0,0,0],[.9,0,0],.021,metal,6,telescope);
 return {rail,swivel,gun,car,flash,telescope,heat,muzzleZ:-L-.043,moving:[swivel,car],anchors:[flash]};
}
export function main438Art(H,node,frame,id,spots,options){
 return makeMain438Art(H,node,id,spots?.rackY,length438[id],options);
}

function subArt(H,shell,id,i,spots,lod){
 const {group}=H, lid=group(shell),socket=group(shell);socket.position.z=.13;
 const {skin,deep,accent,metal,light,p,disc,plate,rod,zloft,nozzle,rim,n}=art(H,lid,i,lod);
 const raw=.09*(.80+i*.07), w=raw*1.20, d=.075+i*.024;
 const bracket=o=>p([[-w*.82,-.041],[w*.82,-.041],[w*.95,-.016],[w*.56,.008],[-w*.56,.008],[-w*.95,-.016]],d*.79,deep,0,-.005,.008,o);
 bracket(shell);
 switch(i){
  case 0:
   zloft([[-.055,w*.62,w*.41],[-.032,w*.84,w*.56],[.103,w*.70,w*.53],[.116,w*.64,w*.45]],skin,6,.65);
   nozzle(0,0,.116,w*.62,w*.42,7,lid,1,metal);
   for(const s of [-1,1])rod([s*w*.72,.035,-.024],[s*w*.61,.032,.105],.006,accent,5);
   if(!lod){
    p([[-.017,-.003],[.017,-.003],[.012,.01],[-.012,.01]],.003,light,0,.044,.037);
    disc(0,0,-.054,w*.44,w*.34,.008,accent,6,lid);
   }
   break;
  case 1:
   zloft([[-.066,w*.37,w*.32],[-.021,w*.78,w*.51],[.061,w*.69,w*.45],[.117,w*.43,w*.32]],skin,8,.90);
   for(const s of [-1,1])plate([[0,-.054],[s*w*.82,-.045],[s*w*1.01,.027],[s*w*.54,.087],[0,.092]],.012,accent,0,.034,0);
   nozzle(0,0,.117,w*.45,w*.34,8,lid,1,metal);
   if(!lod)disc(0,.001,-.064,w*.29,w*.25,.010,accent,6,lid);

   break;
  case 2:
   zloft([[-.063,w*.58,w*.39],[-.040,w*.94,w*.5],[.072,w*.89,w*.45],[.115,w*.81,w*.36]],skin,6,.61);
   for(const y of [-.017,.019]){
    if(!lod)disc(0,y,-.040,w*.40,.009,.009,accent,4,lid);
    nozzle(0,y,.116,w*.47,.015,6,lid,1,accent);
    if(!lod)rod([-.031,y,.064],[.031,y,.064],.005,metal,5);
   }
   plate([[-w*.83,-.015],[-w*.65,-.061],[w*.65,-.061],[w*.83,-.015],[w*.64,.065],[-w*.64,.065]],.012,accent,0,.035,0);
   break;
  case 3:
   zloft([[-.077,w*.52,w*.34],[-.043,w*.93,w*.49],[.082,w*.70,w*.52],[.116,w*.61,w*.44]],deep,7,.77);
   nozzle(0,0,.116,w*.58,w*.44,7,lid,1,accent);
   for(let k=0;k<(lod?2:4);k++){
    const z=-.048+k*.042;
    rim(0,0,z,w*(.92-k*.045),w*.58,skin,7,lid,.5,.70,1);
   }
   break;
  case 4:
   p([[-w,-.028],[w,-.028],[w*.87,.026],[w*.44,.047],[-w*.56,.047],[-w,.017]],.116,skin,0,.003,.029);
   nozzle(0,-.002,.115,w*.39,w*.30,4,lid,1,metal);
   for(const s of [-1,1]){
    rod([s*w*.86,-.018,-.061],[s*w*.80,-.018,.108],.009,accent,5);
    if(!lod)rod([s*w*.83,-.020,.080],[s*w*.60,.030,-.041],.007,deep,5);
   }
   break;
  case 5:
   zloft([[-.092,w*.31,w*.24],[-.056,w*.55,w*.35],[.045,w*.67,w*.40],[.094,w*.59,w*.36],[.118,w*.42,w*.29]],skin,8,.83);
   for(const s of [-1,1])plate([[0,-.082],[s*w*.51,-.047],[s*w*.70,.031],[s*w*.40,.104],[0,.12]],.008,deep,0,-.028,0);
   nozzle(0,0,.117,w*.43,w*.32,8,lid,1,accent);
   if(!lod)rod([0,.038,-.05],[0,.043,.076],.0035,metal,5);
   break;
 }
 return {shell,lid,socket,moving:[lid]};
}
function motorArt(H,shell,id,i,spots,lod){
 const {skin,deep,accent,metal,light,p,disc,plate,rod,zloft,nozzle,rim,n,group}=art(H,shell,i,lod);
 const {lat}=H,r=spots.engine*.96*(.80+i*.07),L=.075+i*.024;
 const yy=(rings,m,s=n,power=.78)=>lat(shell,rings.map(([y,x,z,cx=0,cz=0])=>[y,x*r,z*r,cx*r,cz*r]),m,0,0,0,s,power);
 const collar=group(shell,0,L,0);collar.rotation.x=-Math.PI/2;
 const end=(x,h,s,edge)=>{nozzle(0,0,0,x*r,h*r,s,collar,1,edge);};
 switch(i){
  case 0:
   yy([[-.065,.70,.70],[-.047,1.04,.89],[L*.70,1.01,.87],[L,.82,.69]],skin,6,.64);
   yy([[-.030,1.045,.91],[.002,1.065,.923]],accent,6,.64);
   end(.82,.70,6,metal);
   for(const s of [-1,1])rod([s*r*.91,-.041,r*.22],[s*r*.75,L*.77,r*.19],r*.13,deep,5);
   break;
  case 1:
   yy([[-.062,.56,.48],[-.035,.82,.71],[.001,1.09,.91],[L*.64,.96,.83],[L,.68,.65]],skin,8,.92);
   end(.68,.65,8,accent);
   for(let k=0;k<(lod?3:5);k++){
    const a=k*2*Math.PI/(lod?3:5),x=Math.cos(a),z=Math.sin(a);
    rod([r*x*.89,-.026,r*z*.77],[r*x*.82,L*.68,r*z*.72],r*.09,accent,5);
   }
   break;
  case 2:
   yy([[-.058,.74,.68],[-.024,1.06,.91],[L*.64,1.13,.94],[L,1.06,.78]],skin,8,.62);
   end(.99,.73,8,accent);
   for(let j=0;j<(lod?2:4);j++){
    const y=-.025+j*.029;
    yy([[y,1.09,.92],[y+.006,1.10,.93]],j%2?accent:metal,8,.62);
   }
   break;
  case 3:
   yy([[-.062,.77,.70],[-.025,.85,.74],[L*.54,.81,.71],[L,.72,.64]],deep,6,.63);
   for(let j=0;j<(lod?2:4);j++){
    const y=-.038+j*(L+.023)/(lod?2:4);
    yy([[y,.96-j*.025,.88-j*.03],[y+.010,1.08-j*.024,.97-j*.03],[y+.020,1.03-j*.026,.91-j*.027]],j%2?skin:accent,6,.68);
   }
   end(.74,.66,6,skin);
   break;
  case 4:
   yy([[-.058,.82,.70],[-.024,.96,.85],[L*.8,.94,.78],[L,.78,.67]],metal,6,.46);
   for(const s of [-1,1]){
    rod([s*r*.79,-.039,r*.43],[s*r*.80,L*.76,-r*.29],r*.12,accent,5);
    if(!lod)rod([s*r*.78,L*.37,r*.49],[s*r*.72,L*.86,r*.21],r*.115,deep,5);
   }
   end(.79,.67,6,skin);
   break;
  case 5:
   yy([[-.059,.64,.52],[-.037,.89,.69],[L*.44,1.00,.88],[L*.82,.90,.77],[L,.77,.68]],skin,10,.78);
   end(.77,.67,10,accent);
   for(const s of [-1,1]){
    rod([s*r*.71,-.038,r*.34],[s*r*.63,L*.83,r*.40],r*.08,deep,5);
    if(!lod)rod([s*r*.68,-.020,-r*.37],[s*r*.63,L*.84,-r*.37],r*.04,metal,5);
   }
   break;
 }
 return shell;
}

function supportArt(H,shell,id,i,spots,lod){
 const {skin,deep,accent,metal,light,p,disc,plate,rod,zloft,nozzle,rim,n}=art(H,shell,i,lod);
 const r=.08*(.80+i*.07);
 const D=(x,y,z,w,h,d,m=metal,n=6)=>disc(x,y,z,w,h,d,m,n);
 switch(i){
  case 0:
   p([[-r*1.32,-r*.35],[-r*1.16,r*.35],[-r*.73,r*.55],[r*.73,r*.55],[r*1.17,r*.35],[r*1.32,-r*.35],[r*.77,-r*.60],[-r*.82,-r*.60]],.075,deep,0,0,0);
   for(const s of [-1,1]){
    D(s*r*.61,0,.048,r*.48,r*.49,.041,skin);
    rod([s*r*.82,r*.25,-.039],[s*r*.82,r*.25,.069],.007,accent,5);
    D(s*r*.59,0,.072,r*.25,r*.28,.006,lod?accent:metal);
   }
   if(!lod)for(const s of [-1,1]){
    D(s*r*.61,0,-.041,r*.37,r*.27,.009,metal);
    rod([s*r*.10,-.032,-.043],[s*r*.80,-.026,-.043],.0045,accent,4);
   }
   break;
  case 1:
   zloft([[-.051,r*.47,r*.37],[-.018,r*.90,r*.45],[.081,r*.79,r*.35],[.097,r*.58,r*.26]],deep,8,.89);
   for(const s of [-1,1])plate([[0,-.042],[s*r*1.05,-.048],[s*r*1.18,.022],[s*r*.57,.090],[0,.109]],.015,skin,0,.023,0);
   for(const x of (lod?[0]:[-.029,0,.029]))D(x,0,.093,.010,.016,.014,accent,6);
   break;
  case 2:
   D(0,0,0,r*1.17,r*.78,.112,deep,8);
   rim(0,0,.056,r*1.04,r*.72,accent,8,shell,.5,.80,1);
   D(0,0,.068,r*.75,r*.48,.016,skin,8);
   for(const s of [-1,1])D(s*r*.62,r*.27,.081,r*.16,r*.10,.006,metal);
   if(!lod){
    D(0,0,.082,r*.16,r*.13,.008,light);
    D(0,0,-.058,r*.88,r*.52,.014,accent,8);
    D(0,0,-.066,r*.67,r*.39,.009,skin,8);
   }
   break;
  case 3:
   for(const s of [-1,1])rod([s*r*.35,-.016,-.066],[s*r*.32,.009,.099],.012,deep,5);
   for(let j=0;j<(lod?2:4);j++){
    const z=-.035+j*.039;
    p([[-r,-r*.42],[-r*.85,r*.33],[-r*.47,r*.47],[r*.47,r*.47],[r*.85,r*.33],[r,-r*.42],[r*.59,-r*.56],[-r*.59,-r*.56]],.012,j%2?metal:skin,0,.001-j*.004,z, shell,0);
   }
   if(!lod)rod([0,.020,-.054],[0,.013,.096],.008,accent,5);
   break;
  case 4:{
   // Hollow diagonal truss: let the frame paint be visible between the beams.
   const a=r*1.05,b=r*.65;
   for(const s of [-1,1]){
    rod([s*a,-.034,-.044],[s*a,-.034,.102],.010,deep,5);
    rod([s*b,.022,-.040],[s*b,.022,.099],.008,metal,5);
    rod([s*a,-.034,-.044],[s*b,.022,.099],.009,accent,5);
    rod([s*b,.022,-.040],[-s*a,-.034,.102],.008,skin,5);
    if(!lod)D(s*b,.022,.10,.016,.016,.013,metal,4);
   }
   rod([-a,-.034,.102],[a,-.034,.102],.009,deep,5);
   break;}
  case 5:
   zloft([[-.064,r*.40,r*.27],[-.034,r*.76,r*.41],[.077,r*1.02,r*.43],[.125,r*.72,r*.31]],skin,8,.74);
   plate([[-r*.32,.067],[-r*1.08,.029],[-r*.96,-.053],[0,-.113],[r*.96,-.053],[r*1.08,.029],[r*.32,.067]],.009,deep,0,.025,0);
   D(0,-.012,.127,r*.50,r*.14,.012,accent,8);
   if(!lod)for(const x of [-.026,0,.026])D(x,-.001,.132,.008,.007,.004,light,5);
   break;
 }
 return shell;
}

export function makePart438Art(H,parent,id,kind,spots,{lod=false}={}){
 const i=kind==='main'?-1:IDS438[kind]?.indexOf(id)??-1;if(i<0)return null;
 const at=kind==='sub'?spots.rear:kind==='engine'?[0,.012,0]:spots.support;
 const shell=H.group(parent,...at);shell.name=kind+':'+id;
 return kind==='sub'?subArt(H,shell,id,i,spots,lod):kind==='engine'?motorArt(H,shell,id,i,spots,lod):supportArt(H,shell,id,i,spots,lod);
}
export function part438Art(H,parent,frame,id,kind,spots,options){
 return makePart438Art(H,parent,id,kind,spots,options);
}


// Distance silhouettes, not scaled-down garage meshes. Each call handles one
// slot and lets non-expansion equipment fall through to its original renderer.
const D438={
 main:[[.051,.026,6],[.043,.021,7],[.080,.032,6],[.053,.028,5],[.063,.021,4],[.036,.019,8]],
 sub:[[.069,.038,.100,6],[.074,.032,.075,8],[.098,.039,.090,6],[.077,.045,.113,7],[.089,.032,.114,4],[.062,.032,.143,8]],
 engine:[[1.05,.84,.098,6],[.84,.82,.077,8],[1.13,.89,.105,8],[.98,.89,.109,6],[.93,.77,.120,5],[.82,.68,.144,8]],
 support:[[.109,.038,.072,6],[.112,.022,.061,6],[.097,.053,.069,8],[.091,.050,.095,4],[.109,.041,.133,4],[.091,.037,.086,7]]
};
export function stampPart438Lod(H,parent,id,kind,spots){
 const i=IDS438[kind].indexOf(id);if(i<0)return false;
 const {T,group,panel,lat,spindle}=H;
 const [shell,dark,trim]=families[i],m=c=>new T.MeshStandardMaterial({color:c,roughness:.60,metalness:.17,side:T.DoubleSide});
 const skin=m(shell),deep=m(dark),accent=m(trim);
 const put=(p,n,r,h,d,material,x,y,z)=>panel(p,contour(n,r,h),d,material,x,y,z,0);
 if(kind==='main'){
  const [r,h,n]=D438.main[i],L=length438[id], x=.31,y=.70,z=.19;
  put(parent,n,r,h,.14,skin,x,y,z-.065);
  const bore=i===2?[-1,0,1]:i===4?[-1,1]:[0];
  for(const s of bore){const a=s*r*.78;
   spindle(parent,[x+a,y,z-.070],[x+a,y,z-L+Math.abs(s)*.022],h*.66,deep,4);
  }
  put(parent,4,r*.61,h*.25,.065,accent,x,y+h*.78,z-.031);
 }else if(kind==='engine'){
  const [u,v,L,n]=D438.engine[i],r=spots.engine*.96;
  for(const s of [-1,1]){
   const z=.444,x=s*spots.span,y=.735;
   const q=lat(parent,[[0,r*u,r*v],[L*.8,r*.85*u,r*.8*v],[L,r*.72*u,r*.7*v]],skin,x,y,z,Math.min(6,n),.75);
   q.rotation.x=Math.PI/2;
   put(parent,Math.min(6,n),r*.70*u,r*.68*v,.020,accent,x,y,z+L);
  }
 }else{
  const [r,h,z,n]=D438[kind][i],sub=kind==='sub',y=sub?.91:.61,w=sub?.455:.535;
  const node=group(parent);
  put(node,n,r,h,z,skin,0,y,w);
  const count=sub&&i===2?2:kind==='support'&&(i===0||i===4)?2:1;
  for(let j=0;j<count;j++){
   const dx=sub?0:(j-(count-1)*.5)*r;
   const dy=sub?(j-(count-1)*.5)*h:0;
   put(node,4,r*(count===2?.28:.54),h*(count===2?.23:.52),.019,accent,dx,y+dy,w+z*.5);
  }
 }
 return true;
}

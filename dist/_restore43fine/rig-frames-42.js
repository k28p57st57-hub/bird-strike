import {CRAFT42} from './frame-catalog-42.mjs';

// Hand-authored shell stations in the standard back-mount coordinates (-Z nose).
// Each moving surface has its own hinge; the same profiles drive the cheaper distant model.
const D={
 penguin:{architecture:'split-vector-duct',colors:[0xe5edf1,0x192735,0xf0884d,0x96e9ff],span:.235,section:[
  [.178,.155,.084,.093,.65],[.234,.180,.174,.096,.78],[.346,.192,.218,.079,.84],[.457,.172,.206,.088,.86],[.525,.126,.131,.118,.8],[.55,.065,.064,.16,.72]
 ],noz:[.235,.105,.416,.094,.073],top:[0,.391,.344],rear:[0,.257,.513],support:[0,.064,.49],armour:[.219,.218,.405]},
 'bee-eater':{architecture:'twin-needle-tail',colors:[0x28a09b,0x153649,0xc48547,0xf7d48b],section:[
  [.158,.083,.044,.198,.75],[.219,.120,.098,.174,.7],[.320,.148,.135,.144,.72],[.407,.105,.131,.155,.8],[.479,.059,.092,.165,.89],[.545,.018,.032,.170,.88]
 ],noz:[.146,.156,.374,.065,.062],top:[0,.308,.356],rear:[0,.232,.499],support:[0,.088,.427],armour:[.153,.193,.362]},
 magpie:{architecture:'capacitor-keel',colors:[0xf3eedf,0x233045,0x534b97,0x9aaeff],section:[
  [.169,.105,.077,.168,.88],[.219,.150,.139,.16,.83],[.299,.168,.182,.157,.64],[.399,.169,.16,.137,.83],[.483,.106,.106,.174,.88],[.519,.043,.063,.195,.79]
 ],noz:[.193,.142,.411,.079,.078],top:[0,.358,.334],rear:[0,.232,.522],support:[0,.073,.486],armour:[.180,.204,.415]},
 kiwi:{architecture:'gimballed-probe',colors:[0xb18b52,0x283e33,0x72694b,0xb4edb2],section:[
  [.151,.097,.092,.133,.86],[.206,.153,.173,.123,.91],[.295,.190,.210,.128,.96],[.401,.203,.193,.136,.97],[.517,.168,.167,.144,.92],[.586,.085,.103,.149,.92],[.608,.028,.041,.154,.86]
 ],noz:[.247,.147,.433,.086,.092],top:[0,.437,.354],rear:[0,.274,.554],support:[0,.077,.541],armour:[.220,.227,.431]}
};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const FRAMES42=Object.freeze(Object.keys(D));
export function mounts42(id){
 const d=D[id];if(!d)return null;
 const [span,,,r,h]=d.noz;
 return {top:d.top,rear:d.rear,support:d.support,armour:d.armour,span,engine:Math.max(r,h)*.96,rackY:.233};
}
const inkCache=new WeakMap();
function ink(H,id,mono){
 const {T}=H;if(!inkCache.has(T))inkCache.set(T,new Map());
 const cache=inkCache.get(T),key=id+':'+mono;
 if(cache.has(key))return cache.get(key);
 const [a,b,c,d]=D[id].colors, matt=(color,roughness,metalness)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const out={shell:matt(mono?0xb5c1c5:a,.49,.30),dark:matt(mono?0x475861:b,.62,.31),brace:matt(0x82949b,.31,.57),secondary:matt(mono?0x82949b:c,.45,.57),lens:matt(mono?0xf1f5ff:d,.21,.32),
 light:new T.MeshBasicMaterial({color:mono?0xffffff:d,toneMapped:false,side:T.DoubleSide})};
 cache.set(key,out);return out;
}
const soft=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);
function shell42(H,p,stations,mat,n,phase=0){
 const v=[],indices=[];
 for(const [z,w,h,y,e=1] of stations)for(let j=0;j<n;j++){
  const a=phase+j/n*Math.PI*2;
  v.push(w*soft(Math.cos(a),e),y+h*soft(Math.sin(a),e),z);
 }
 for(let i=1;i<stations.length;i++)for(let j=0;j<n;j++){
  const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;
  indices.push(a,b,a+n,b,b+n,a+n);
 }
 for(let j=1;j<n-1;j++){const m=(stations.length-1)*n;indices.push(0,j+1,j,m,m+j,m+j+1);}
 return H.mesh(p,H.data(v,indices),mat);
}
// A thick, cambered section, swept rearward or forward depending on the vehicle.
// Stations are [outboard x, leading z, trailing z, y, half thickness].
function foil42(H,p,stations,sign,mat,lod){
 const n=lod?5:8,v=[],q=[];
 for(const [x,a,b,y,t] of stations)for(let i=0;i<n;i++){
  const u=i/n*Math.PI*2,c=(1-Math.cos(u))/2;
  v.push(sign*x,y+Math.sin(u)*t+Math.sin(c*Math.PI)*(b-a)*.034,a+(b-a)*c);
 }
 for(let k=1;k<stations.length;k++)for(let j=0;j<n;j++){
  const a=(k-1)*n+j,b=(k-1)*n+(j+1)%n;
  if(sign>0)q.push(a,a+n,b,b,a+n,b+n);else q.push(a,b,a+n,b,b+n,a+n);
 }
 for(let i=1;i<n-1;i++){
  const t=(stations.length-1)*n;q.push(0,i+1,i,t,t+i,t+i+1);
 }
 return H.mesh(p,H.data(v,q),mat);
}
const profile={
 penguin:[[0,-.054,.143,0,.053],[.116,-.063,.186,-.016,.047],[.250,-.029,.167,-.035,.027],[.375,.047,.151,-.055,.006]],
 'bee-eater':[[0,-.100,.087,0,.022],[.162,-.151,.065,.039,.029],[.331,-.108,.154,.077,.015],[.546,.062,.218,.091,.004]],
 magpie:[[0,-.043,.111,0,.034],[.171,-.087,.141,.044,.031],[.365,-.058,.220,.054,.018],[.548,.102,.243,.046,.003]],
 kiwi:[[0,-.038,.106,0,.039],[.122,-.057,.157,.002,.042],[.208,-.014,.151,.040,.027],[.285,.052,.110,.074,.005]]
};
const hingeX={penguin:.207,'bee-eater':.131,magpie:.151,kiwi:.197};
const trimFoil=s=>s.map(([x,n,t,y,h])=>[x,n+(t-n)*.30,n+(t-n)*.53,y+.68*h,Math.max(.003,h*.43)]);
const vEase=(o,k,t,dt,rate=14)=>{o[k]+=(t-o[k])*(-Math.expm1(-dt*rate));};
export function makeAirframe42(root,id,H,{lod=false,mono=false}={}){
 const {T,group,lat,panel,wing,spindle,stamp}=H,d=D[id];if(!d)return null;
 const M=ink(H,id,mono),get=(s)=>lod?s.filter((_,i)=>i===0||i===Math.floor(s.length/2)||i===s.length-1):s;
 const oct=(w,h)=>[[-w*.72,-h],[w*.72,-h],[w,-h*.54],[w,h*.54],[w*.72,h],[-w*.72,h],[-w,h*.54],[-w,-h*.54]];
 const LX=hingeX[id],color=d.colors[3],ix=d.section.map(row=>[...row]);
 root.name='4.2 · '+CRAFT42[id].typeCode;root.userData.frameArchitecture=d.architecture;root.userData.frameId=id;
 shell42(H,root,get(ix),M.shell,lod?7:14);
 // Tail-caps are actual bays: two nested shells, not painted intake symbols.
 if(!lod)shell42(H,root,get(ix.slice(1,-1).map(([z,w,h,y,e])=>[z+.016,w*.83,h*.46,y-h*.50,e])),M.dark,lod?6:11);
 const moving=[],parts=[],links=[];
 const pivot=(x,y,z,tag,s=0)=>{const o=group(root,x,y,z);o.name='motion42:'+tag+':'+s;moving.push(o);links.push({o,tag,s});return o;};
 const getMat=(m=1)=>new T.MeshBasicMaterial({color:mono?0xc4d2dc:color,side:T.DoubleSide,toneMapped:false,depthWrite:false,transparent:true,opacity:m,blending:T.AdditiveBlending});
 const shell=(p,shape,m=M.shell,n=8)=>shell42(H,p,get(shape),m,lod?Math.max(4,n-2):n);
 for(const s of [-1,1]){
  const [x,y,z,rx,ry]=d.noz,p=profile[id];
  const base=group(root,LX*s,.196,.328),hinge=group(base),flap=group(hinge,s*p[1][0],p[1][3],p[1][2]-.08),spoiler=group(hinge,s*p[1][0],p[1][3]+.024,p[1][1]+.033);
  hinge.name='hinge42:'+s;
  foil42(H,hinge,get(p),s,M.dark,lod);
  if(!lod){foil42(H,hinge,trimFoil(p),s,M.shell,true);
    spindle(root,[s*.083,.215,.201],[s*LX,.203,.316],id==='penguin'?.032:.016,M.brace,6);
    // A fixed trunnion bridges the central back plate and the sliding main rail.
    // Its two limbs leave the wing hinge and engines clear, independent of handedness.
    spindle(root,[s*.091,.247,.249],[s*.259,.251,.220],.019,M.dark,6);
    spindle(root,[s*.229,.235,.248],[s*.355,.25,.219],.018,M.brace,6);
    spindle(root,[s*.113,.188,.272],[s*.277,.228,.230],.012,M.secondary,5);
    panel(root,oct(.031,.028),.025,M.dark,s*.333,.250,.219,.002);
  }
  foil42(H,flap,[[0,-.026,.067,0,.013],[p.at(-1)[0]*.54,.064,.152,.002,.006],[p.at(-1)[0]*.66,.123,.159,0,.003]],s,M.secondary,true);
  if(!lod)foil42(H,spoiler,[[0,-.013,.067,0,.010],[p.at(-1)[0]*.41,.065,.109,.012,.004]],s,M.brace,true);
  const shellY=y+.011,a=group(root,s*x,shellY,z-.120);
  a.rotation.x=-Math.PI*.47;
  lat(a,[[-.057,rx*.62,ry*.69],[0,rx*.91,ry*.92],[.115,rx*1.02,ry],[.202,rx*.91,ry*.89],[.239,rx*.69,ry*.65]],M.dark,0,0,0,lod?5:9,.69);
  const noz=group(root,s*x,y,z);noz.rotation.x=Math.PI*.49;
  const ring=(o,r,m)=>lat(o,r,m,0,0,0,lod?5:8,id==='kiwi'?.68:.88);
  ring(noz,[[0,rx*.86,ry*.88],[.045,rx*1.04,ry],[.095,rx*.84,ry*.78],[.12,rx*.76,ry*.77]],M.brace);
  if(!lod)ring(noz,[[.077,rx*.88,ry*.86],[.098,rx*.89,ry*.87],[.117,rx*.78,ry*.81]],M.secondary);
  const mouth=group(noz,0,.115,0),vent=group(a,0,.142,.035);
  if(!lod)ring(mouth,[[0,rx*.72,ry*.72],[.024,rx*.67,ry*.63],[.044,rx*.47,ry*.49]],M.dark);
  const flame=ring(mouth,[[.016,rx*.40,ry*.47],[.09,rx*.55,ry*.53],[.22,rx*.36,ry*.31],[.40,.002,.002]],getMat(.71));
  const fireCore=ring(mouth,[[.018,rx*.28,ry*.29],[.087,rx*.38,ry*.37],[.153,rx*.27,ry*.27],[.28,.001,.001]],getMat(.86));
  if(lod){noz.rotation.x=Math.PI*.59;flame.scale.y=.61;mouth.remove(fireCore);}
  parts.push({s,noz,mouth,vent,hinge,flap,spoiler,flame,fireCore,tip:[s*p.at(-1)[0],p.at(-1)[3],p.at(-1)[2]]});
  if(id==='penguin'){
   // Recessed, broad split exhausts and thick hydrodynamic flippers.
   const inner=group(root,s*.092,.060,.491);inner.rotation.x=Math.PI*.58;
   lat(inner,[[0,.087,.042],[.04,.095,.047],[.075,.066,.035]],M.secondary,0,0,0,lod?5:8,.64);
   lat(inner,[[.076,.059,.028],[.102,.048,.025]],M.light,0,0,0,lod?4:7,.71);
   const feed=pivot(s*.124,.258,.465,'flow-vane',s);
   wing(feed,[[0,.025],[s*.11,.043],[s*.109,-.088],[s*.039,-.147],[-s*.031,-.101]],.031,M.brace,0,0,0,0);
   if(!lod)for(let i=0;i<3;i++)panel(vent,oct(rx*.78,.007),.012,M.shell,0,i*.019,0,0);
  }
  if(id==='bee-eater'){
   const p=pivot(s*.088,.161,.408,'needle-tail',s);
   foil42(H,p,[[0,-.031,.062,0,.020],[.103,.060,.232,.039,.015],[.135,.169,.515,.074,.004]],s,M.secondary,lod);
   if(!lod)spindle(root,[s*.099,.248,.345],[s*.207,.202,.272],.012,M.brace,5);
   if(!lod){const keel=panel(root,[[0,-.030],[.069,.020],[.106,.067],[.064,.26],[.031,.294],[.020,.11]],.020,M.dark,s*.068,.179,.482,0);keel.rotation.y=-s*.8;}
  }
  if(id==='magpie'){
   const pod=pivot(s*.151,.234,.308,'battery-door',s);
   shell(pod,[[0,.051,.067,.007],[.052,.074,.078,.021],[.161,.072,.070,.02],[.203,.038,.049,0]],M.secondary,10);
   if(!lod)shell(pod,[[.045,.055,.047,.053],[.092,.062,.041,.074],[.152,.058,.039,.072],[.187,.028,.019,.059]],M.lens,9);
   if(!lod)for(let j=0;j<3;j++)panel(pod,oct(.041,.008),.006,M.light,0,.049+j*.016,.181-j*.005,0);
  }
  if(id==='kiwi'){
   const fan=pivot(s*.266,.177,.430,'fan-louvre',s);
   for(const k of [-1,0,1]){
    const petal=wing(fan,[[.008*s,.035],[.074*s,.046],[.122*s,-.008],[.093*s,-.077],[.027*s,-.048]],.022,k===0?M.brace:M.secondary,0,0,0,0);
    petal.rotation.z=k*.63;
   }
   if(!lod)spindle(root,[s*.132,.227,.284],[s*.255,.189,.418],.022,M.brace,6);
  }
 }
 if(id==='penguin')shell(root,[[.314,.082,.047,.323],[.403,.114,.038,.342],[.480,.086,.045,.341],[.522,.043,.036,.317]],M.shell);
 if(id==='bee-eater'){
  const p=pivot(0,.341,.297,'hazard-pickoff');
  shell(p,[[-.174,.003,.005,.072],[-.126,.027,.026,.043],[-.074,.041,.031,.014],[.02,.066,.041,0],[.092,.046,.057,0]],M.secondary,7);
  shell(p,[[-.178,.002,.004,.072],[-.157,.013,.015,.060],[-.128,.015,.014,.045]],M.light,5);
 }
 if(id==='magpie'){
  const p=pivot(0,.209,.500,'tail-spar');
  const fin=panel(p,[[-.026,-.019],[.013,.133],[.302,.208],[.545,.079],[.572,.019],[.122,-.052]],.043,M.dark,0,0,0,lod?0:.003);
  fin.rotation.y=-Math.PI*.5;
  if(!lod)for(const side of [-1,1])foil42(H,p,[[0,0,.477,.003,.020],[.096,.093,.52,.047,.026],[.119,.213,.464,.085,.008]],side,M.secondary,true);
 }
 if(id==='kiwi'){
  const p=pivot(0,.374,.343,'echo-probe');
  shell(p,[[-.206,.004,.006,.135],[-.163,.023,.017,.096],[-.119,.024,.019,.084],[-.052,.032,.023,.064],[.104,.056,.058,.004]],M.secondary,8);
  shell(p,[[-.209,.003,.004,.135],[-.184,.013,.014,.119],[-.161,.018,.018,.098]],M.light,7);
  if(!lod){
   spindle(root,[-.07,.362,.316],[.07,.362,.316],.018,M.brace,8);
   for(let k=0;k<3;k++)panel(root,oct(.105-k*.016,.011),.009,M.dark,0,.262+k*.030,.571-k*.014,0);
  }
 }
 if(!lod&&!mono){
  stamp(root,CRAFT42[id].typeCode,'#eef0df',.122,.028,0,.272,d.rear[2]+.028);
  const [x,y,z]=d.top;
  panel(root,oct(.082,.018),.035,M.dark,x,y-.027,z-.032,.002);
  const [a,b,c]=d.support;
  panel(root,oct(.083,.018),.034,M.brace,a,b,c-.018,.003);
 }
 const subShell=group(root,...d.top),lid=group(subShell,0,0,.009); // Integrated harness/mount fallback.
 if(!lod)panel(lid,oct(.068,.034),.031,M.dark,0,0,0,.003);
 function animate(dt,st={}){
  const t=st.time??0, show=st.showcase===true, b=st.boost?1:0, brake=clamp(st.brake??st.brakeAmount??0), turn=clamp(st.turn??st.controlX??(show?Math.sin(t*1.4)*.35:0),-1,1);
  const x=st.vector42??0, ready=st.intercept42??false, cell=clamp(st.reserve42??0), echo=st.echo42??false;
  for(const {o,tag,s} of links){
   let rx=0,ry=0,rz=0;
   if(tag==='flow-vane'){ry=s*(.31*brake+.36*Math.abs(x))+turn*.13;rx=.15*b;}
   if(tag==='needle-tail'){ry=s*.16*brake-.25*turn;rz=.20*turn;}
   if(tag==='hazard-pickoff'){ry=-turn*.2;rx=(ready||st.fire)?.17:show?.09*Math.sin(t*2.1):0;}
   if(tag==='battery-door'){ry=s*(.18*cell+.07*brake+(show?.12*(.5+.5*Math.sin(t*1.8)):0));rx=.04*b;}
   if(tag==='tail-spar'){rz=-.11*turn;rx=.13*brake;}
   if(tag==='fan-louvre'){ry=s*(.42*brake+.11*b);rz=-.28*turn+s*.09;}
   if(tag==='echo-probe'){ry=echo?.34*Math.sin(t*7):show?.32*Math.sin(t*1.8):-.17*turn;rx=.20*brake;}
   vEase(o.rotation,'x',rx,dt);vEase(o.rotation,'y',ry,dt);vEase(o.rotation,'z',rz,dt);
  }
  if(id==='penguin'&&x)for(const p of parts){
   const side=p.s*Math.sign(x);
   p.flame.material.color.setHex(side>0?0xffad68:0x8be5ff);
   p.noz.rotation.y=turn*.43;
   p.flame.scale.y*=side>0?1.16:.92;
  }
 }
 return {parts,subShell,lid,animate,moving};
}
export function stampGhostFrame42(parent,id,H){
 const root=H.group(parent,0,.584,0);root.rotation.x=-.225;
 makeAirframe42(root,id,H,{lod:true});
 return root;
}

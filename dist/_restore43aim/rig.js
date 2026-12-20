import {makePilot43} from './rig-pilots-43.js?v=430';
import {makeAirframe41,mounts41} from './rig-frames-41.js';
import {tickPilot41} from './rig-pilots-41.js?v=430';
import {makePilot42,pilotMotion42} from './rig-pilots-42.js?v=430';
import {mainStyle35} from './combat-style-35.mjs';
import {makeAirframe40,FRAMES40} from './rig-art-40.js';
import * as T from './vendor/three.module.js';
import {CRAFT,defaultGear,normalizeGear} from './loadouts-25.mjs';
import * as equipment32 from './rig-equipment-26.js?v=410';
const {makeSubEquipment,makeEngineEquipment,makeSupportEquipment,equipmentJet,stampGhostGear}=equipment32;
import {PILOT_ART25,pilotMotion32} from './rig-pilots-25.js?v=430';
import {makeVariantPack,makeVariantGear,makeVariantGhost} from './rig-packs-25.js?v=420';

// BIRD STRIKE, #27. All surfaces are authored lofts, profiles and swept curves.
// Model convention: -Z ahead, +Y up, 1 unit = 1 metre, pelvis articulation at 0.92m.
const palette={skin:0xeeb58d,shadow:0xc77d60,cheek:0xe38975,cream:0xfff2dd,white:0xe9e8df,off:0xd5d9d5,teeth:0xffefd2,
 suit:0x243043,ink:0x171e2c,stitch:0x657382,sole:0x172432,hair:0x181d2b,hairHi:0x323c4c,hairLo:0x0d1322,red:0xc93c31,redHi:0xef6952,redLo:0x841f22,
 brass:0xcaa95e,amber:0xb25a21,eyeLight:0xffbc54,lens:0xe58a3c,metal:0x334753,silver:0xb1bfc0,blue:0x63b6d8,glow:0x65dcff};
const COL={}, materials={};
for (const [k,v] of Object.entries(palette)){COL[k]=new T.Color(v);materials[k]=new T.MeshStandardMaterial({color:v,roughness:k==='silver'?.29:k==='metal'?.37:['cream','white'].includes(k)?.58:k==='red'?.54:k==='sole'?.63:.77,metalness:k==='silver'?.42:k==='metal'?.35:0,side:T.DoubleSide});}
const M = materials;
const pos=(o,x,y,z)=>(o.position.set(x,y,z),o);
function group(parent,x=0,y=0,z=0){const g=new T.Group(); if(parent)parent.add(g);return pos(g,x,y,z);}
function mesh(parent,geo,mat,x=0,y=0,z=0){const m=new T.Mesh(geo,typeof mat==='string'?M[mat]:mat);if(parent)parent.add(m);return pos(m,x,y,z);}
function data(v,idx){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return g;}
// Rings [height, half-width, depth, x, z, frontDepth]. Corresponding y-height of each point
// stays identical, allowing jacket cuffs, shoe soles, and engine vents to match neighboring skins.
function loft(rings,n=16,power=1){
 const values=[],idx=[];const sp=x=>Math.sign(x)*Math.pow(Math.abs(x),power);
 for(const [y,rx,rz,cx=0,cz=0,front=rz] of rings)for(let j=0;j<n;j++){const u=j/n*Math.PI*2,x=sp(Math.cos(u)),z=sp(Math.sin(u)); values.push(cx+rx*x,y,cz+(z<0?front:rz)*z);}
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=b+n,d=a+n;idx.push(a,d,b,b,d,c);}
 const first=values.length/3, end=(rings.length-1)*n;values.push(rings[0][3]||0,rings[0][0],rings[0][4]||0,rings.at(-1)[3]||0,rings.at(-1)[0],rings.at(-1)[4]||0);
 for(let j=0;j<n;j++){idx.push(first,j,(j+1)%n,first+1,end+(j+1)%n,end+j);}
 return data(values,idx);
}
function lat(parent,rings,mat,x=0,y=0,z=0,n=16,p=1){return mesh(parent,loft(rings,n,p),mat,x,y,z);}
function puff(parent,x,y,z,sx,sy,sz,mat,n=16){return lat(parent,[[-sy,.004,.004],[-sy*.82,sx*.57,sz*.57],[-sy*.45,sx*.89,sz*.89],[0,sx,sz],[sy*.45,sx*.89,sz*.89],[sy*.83,sx*.55,sz*.55],[sy,.004,.004]],mat,x,y,z,n);}
function tube(parent,points,r,mat,segs=12,sides=5){return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(z=>new T.Vector3(...z))),segs,r,sides,false),mat);}
function panel(parent,outline,depth,mat,x=0,y=0,z=0,bevel=0){
 const shape=new T.Shape();outline.forEach(([a,b],i)=>i?shape.lineTo(a,b):shape.moveTo(a,b));shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{steps:1,depth,bevelEnabled:bevel>0,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:3});geo.translate(0,0,-depth/2);
 return mesh(parent,geo,mat,x,y,z);
}
function wing(parent,outline,depth,mat,x=0,y=0,z=0,bevel=.007){
 const m=panel(parent,outline,depth,mat,x,y,z,bevel);m.rotation.x=-Math.PI*.5;return m;
}
function stamp(parent,letter,color,w,h,x,y,z,ry=0,rx=0){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=192;c.height=96;const ctx=c.getContext('2d');if(!ctx)return null;
 ctx.font='italic 900 62px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(letter,96,50,180);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 let p=mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}),x,y,z);p.rotation.set(rx,ry,0);return p;
}
function spindle(parent,a,b,r,mat,n=8){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u),m=lat(parent,[[0,r,r],[d.length(),r,r]],mat,...a,n);
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;
}
const ringY=(g,pts,mat,n=8)=>lat(g,pts,mat,0,0,0,n);

function makeHead(body){
 const head=group(body,0,.548,-.012);
 lat(head,[[.002,.067,.069,0,-.015],[.025,.117,.099,0,-.014,.121],[.064,.169,.145,0,-.011,.159],[.128,.221,.193,0,.002,.201],[.205,.235,.209,0,.009,.214],[.288,.231,.213,0,.022,.218],[.36,.199,.19,0,.026,.19],[.412,.126,.126,0,.029],[.435,.006,.008,0,.036]],'skin',0,0,0,24);
 for (let s of [-1,1]){
  const ear=group(head,s*.216,.145,.017);ear.rotation.z=-s*.22;puff(ear,0,0,0,.046,.067,.044,'skin');puff(ear,s*.028,.004,-.017,.015,.035,.012,'cheek',12);
  const eye=group(head,s*.105,.174,-.193);eye.rotation.y=-s*.22;
  const sh=[[-.055,-.016],[-.043,.017],[-.016,.027],[.022,.031],[.055,.013],[.057,-.002],[.042,-.018],[.012,-.024],[-.022,-.022]];
  panel(eye,sh,.003,'ink',0,0,-.001,.002);
  panel(eye,sh.map(([x,y])=>[x*.91,y*.74-.003]),.001,'cream',0,0,-.005);
  const iris=group(eye,-s*.006,-.001,-.008);
  puff(iris,0,0,0,.027,.024,.004,'amber',12);puff(iris,0,-.007,-.003,.02,.015,.004,'eyeLight',12);
  puff(iris,.002,.002,-.008,.012,.015,.003,'ink',10);
  puff(iris,-.009,.010,-.012,.006,.006,.003,'cream',6);
  const brow=[[-.062,-.005],[-.044,.007],[-.014,.008],[.055,.025],[.057,.006],[.021,-.007],[-.034,-.009]];
  panel(eye,brow.map(([x,y])=>[x*s,y]),.004,'hairLo',0,.044,.001,.001);
  lat(head,[[.100,.002,.002],[.106,.027,.01],[.12,.013,.009],[.125,.004,.002]],'cheek',s*.152,0,-.167,8);
 }
 // A dash of shadow below the modelled nose, and an uneven fang across the grin.
 lat(head,[[.093,.011,.002],[.113,.023,.013,0,-.008,.018],[.135,.012,.003]],'skin',0,0,-.207,10);
 const smile=group(head,0,.068,-.177);
 panel(smile,[[-.058,.005],[-.032,-.016],[.002,-.018],[.033,-.009],[.061,.022],[.037,.012],[-.006,.001]],.004,'redLo',0,0,-.008,.001);
 panel(smile,[[-.039,.004],[-.009,-.007],[.034,.007],[.048,.016],[.025,-.002],[.014,-.012],[.008,0],[-.011,-.007]],.001,'teeth',0,0,-.011);
 // Scalp cap: terminate earlier on the forehead than at the temples and nape.
 const hv=[],hi=[],n=26;for(let j=0;j<=7;j++)for(let k=0;k<n;k++){
   const th=k/n*6.2831853,front=Math.max(0,-Math.sin(th)), phi=(j/7)*(2.24-.91*front+.11*Math.cos(th*5)),root=.255+.013*Math.cos(th*3)*j/7;
   hv.push(root*Math.sin(phi)*Math.cos(th),.255+.215*Math.cos(phi),.026+(.237-.012*front)*Math.sin(phi)*Math.sin(th));
 }
 for(let j=0;j<7;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n,c=b+n,d=a+n;hi.push(a,d,b,b,d,c);}
 mesh(head,data(hv,hi),'hair');
 function lock(cps,width,mat){const path=new T.CatmullRomCurve3(cps.map(a=>new T.Vector3(...a))),vv=[],ii=[],steps=7,sides=7;
  for(let i=0;i<=steps;i++){let t=i/steps,p=path.getPoint(t),f=path.getTangent(t),v=new T.Vector3(1,0,0).cross(f).normalize(),u=f.clone().cross(v).normalize(),h=width*Math.sin((.22+.78*t)*Math.PI)**.81+.001;
   for(let k=0;k<sides;k++){let q=2*Math.PI*k/sides,e=p.clone().addScaledVector(v,Math.cos(q)*h*.65).addScaledVector(u,Math.sin(q)*h);vv.push(e.x,e.y,e.z);}
  }
  for(let i=0;i<steps;i++)for(let k=0;k<sides;k++){const a=i*sides+k,b=i*sides+(k+1)%sides;ii.push(a,a+sides,b,b,a+sides,b+sides);}
  mesh(head,data(vv,ii),mat);
 }
 [[[-.18,.32,-.06],[-.189,.445,-.02],[-.16,.49,.035],[-.21,.482,.115]],
  [[-.10,.38,.01],[-.088,.481,-.035],[-.025,.54,-.02],[-.037,.532,.075]],
  [[-.025,.39,.03],[.034,.48,.004],[.107,.52,.025],[.148,.518,.10]],
  [[.08,.37,.04],[.155,.458,.037],[.227,.469,.07],[.29,.446,.109]],
  [[.112,.36,.106],[.199,.42,.125],[.262,.428,.194],[.248,.382,.247]],
  [[-.114,.35,.144],[-.168,.408,.158],[-.22,.421,.207],[-.211,.378,.249]],
  [[-.10,.329,-.114],[-.141,.347,-.18],[-.174,.294,-.208],[-.153,.231,-.207]],
  [[.076,.358,-.127],[.067,.362,-.185],[.027,.3,-.227],[-.042,.241,-.225]],
  [[.14,.36,-.1],[.182,.338,-.152],[.167,.289,-.192],[.123,.252,-.199]],
  [[-.19,.287,.013],[-.244,.28,-.001],[-.245,.221,-.025],[-.222,.166,-.050]],
  [[.193,.278,.012],[.248,.269,.011],[.253,.205,-.017],[.224,.176,-.045]],
  [[.0,.316,.17],[.006,.295,.22],[.0,.214,.241],[-.023,.127,.201]],
  [[.071,.35,.155],[.113,.329,.222],[.142,.252,.234],[.083,.163,.215]]
 ].forEach((p,i)=>lock(p,i<6?.076:i<11?.047:.063,i===4||i===12?'red':i===1||i===3||i===6?'hairHi':'hair'));
 lock([[.103,.401,.085],[.152,.435,.147],[.183,.393,.224],[.154,.3,.244]],.033,'redHi');
 // Wraparound goggle strap floats over temples, not through the skull.
 const goggles=group(head,0,.315,0),strapPts=[];for(let k=0;k<=22;k++){const th=.14+Math.PI*k/22;strapPts.push([Math.cos(th)*.242,-.003+.013*Math.sin(th),Math.sin(th)*.24+.024]);}
 tube(goggles,strapPts,.020,'ink',26,6);
 const lensFace=[[-.1,0],[-.092,.033],[-.057,.059],[.056,.058],[.092,.035],[.102,.005],[.087,-.041],[.052,-.053],[-.053,-.052],[-.086,-.03]];
 for(let s of [-1,1]){
   const frame=group(goggles,s*.103,-.003,-.205);frame.rotation.y=-s*.32;
   panel(frame,lensFace,.024,'ink',0,0,0,.008);
   panel(frame,lensFace.map(([x,y])=>[x*.91,y*.88]),.01,'brass',0,0,-.017,.003);
   panel(frame,lensFace.map(([x,y])=>[x*.79,y*.75]),.008,'lens',0,0,-.024,.001);
   panel(frame,[[-.058,.019],[-.035,.034],[.038,.034],[.068,.016],[.016,.02]],.001,'eyeLight',0,0,-.028);
 }
 tube(goggles,[[-.034,.006,-.218],[0,.022,-.226],[.034,.006,-.218]],.015,'ink',5);
 stamp(goggles,'27','#ffeecc',.15,.06,0,.013,.270);
 return {head,goggles};
}
function makePilot(pilot,body){
 // White shell and black compression suit share sculpted cuffs and collar.
 lat(pilot,[[-.134,.160,.100],[-.095,.185,.113],[-.045,.188,.119],[.041,.159,.105],[.143,.151,.095]],'suit',0,0,0,22);
 lat(body,[[.016,.159,.105,0,.001],[.117,.158,.107],[.209,.197,.122],[.306,.218,.129,0,0,.146],[.363,.199,.108,0,-.003,.123],[.405,.143,.085],[.432,.084,.07]],'white',0,0,0,22);
 lat(body,[[.408,.076,.063],[.450,.072,.059],[.485,.068,.059],[.548,.065,.06]],'ink',0,0,0,14);
 lat(body,[[.485,.067,.060],[.533,.069,.061],[.580,.07,.064]],'skin',0,0,-.01,14);
 for(let s of [-1,1]){
   panel(body,[[s*.16,.078],[s*.134,.127],[s*.126,.238],[s*.154,.31],[s*.201,.351],[s*.213,.304],[s*.17,.222]],.009,'suit',0,0,-.094,.001);
   tube(body,[[s*.13,.049,-.071],[s*.115,.168,-.083],[s*.147,.28,-.107],[s*.155,.348,-.081]],.013,'red',10);
   tube(body,[[s*.146,.408,.047],[s*.147,.337,-.082],[s*.104,.216,-.121],[s*.076,.085,-.11],[s*.079,.035,-.085]],.021,'ink');
   tube(body,[[s*.145,.403,.052],[s*.143,.34,-.094],[s*.103,.217,-.136],[s*.075,.085,-.122]],.004,'stitch',8,4);
 }
 panel(body,[[-.064,-.044],[.069,-.044],[.072,.009],[-.064,.019]],.011,'metal',0,.139,-.117,.004);
 stamp(body,'27','#ffedc0',.137,.081,0,.134,-.126,Math.PI);
 stamp(body,'PRIVATEER','#b52424',.165,.054,0,.30,-.150,Math.PI);
 tube(body,[[0,.389,-.088],[.003,.344,-.125],[.003,.215,-.126],[.008,.189,-.113]],.007,'metal');
 for(let i=0;i<4;i++)panel(body,[[-.025,-.009],[.025,-.009],[.032,.009],[-.018,.009]],.008,i<2?'red':'white',-.05+i*.028,.249,-.128+i*.003);
 const jacket=group(pilot,0,-.018,.003);
 lat(jacket,[[-.157,.177,.109,0,.013],[-.108,.203,.136,0,.014],[-.057,.216,.145,0,.009],[.0,.189,.131,0,0],[.047,.167,.113]],'red',0,0,0,22);
 for(let s of [-1,1]){
  tube(jacket,[[s*.16,.017,.11],[s*.201,-.063,.07],[s*.202,-.093,-.053],[s*.125,-.084,-.118],[s*.041,-.071,-.161]],.032,'redHi',13,8);
  tube(jacket,[[s*.177,-.021,.084],[s*.201,-.077,.04],[s*.18,-.121,-.042],[s*.106,-.144,-.105]],.004,'redLo',9,4);
 }
 puff(jacket,0,-.07,-.149,.065,.047,.036,'redHi',12);
 const tails=[];for(let s of [-1,1]){
   const tail=group(jacket,s*.046,-.085,-.154);
   panel(tail,[[0,0],[s*.051,-.034],[s*.102,-.13],[s*.083,-.186],[s*.039,-.15],[s*.015,-.084]],.023,'red',0,0,0,.006);
   panel(tail,[[s*.067,-.14],[s*.094,-.134],[s*.086,-.166],[s*.065,-.157]],.01,'redLo',0,0,-.012);
   tails.push(tail);
 }
 const arms=[],legs=[];
 for(let s of [-1,1]){
  const shoulder=group(body,s*.203,.345,.0),elbow=group(shoulder,0,-.236,0);
  lat(shoulder,[[-.26,.047,.053],[-.218,.057,.059],[-.105,.070,.069,0,.002],[-.036,.092,.081,0,.008],[.026,.077,.070],[.054,.04,.034]],'white',0,0,0,16);
  lat(shoulder,[[-.14,.069,.068],[-.113,.073,.073],[-.067,.082,.077],[-.053,.084,.076]],s<0?'red':'suit',0,0,0,16);
  puff(elbow,0,0,.007,.057,.065,.058,'ink',12);
  lat(elbow,[[-.205,.048,.039],[-.164,.053,.049],[-.105,.061,.051],[-.034,.057,.049]],'white',0,0,0,15);
  lat(elbow,[[-.214,.050,.042],[-.179,.057,.052],[-.160,.055,.051]],'suit',0,0,0,15);
  lat(elbow,[[-.292,.044,.03,0,-.008],[-.264,.058,.042,0,-.006],[-.228,.051,.044],[-.199,.05,.041]],s<0?'ink':'red',0,0,0,15);
  puff(elbow,s*-.046,-.238,-.025,.025,.045,.025,s<0?'red':'ink',10);
  for(let f=0;f<3;f++)tube(elbow,[[-.035+f*.028,-.252,-.036],[-.037+f*.029,-.282,-.036]],.003,'stitch',3,4);
  const hip=group(pilot,s*.129,-.119,0), knee=group(hip,0,-.354,.003);
  lat(hip,[[-.364,.069,.067],[-.289,.075,.077,0,.005],[-.200,.088,.092,0,.009],[-.076,.097,.098],[-.015,.095,.091]],'suit',0,0,0,18);
  panel(hip,[[s*.033,-.021],[s*.078,-.074],[s*.063,-.212],[s*.034,-.275],[s*.021,-.23],[s*.036,-.136]],.012,'white',0,0,-.092,.003);
  tube(hip,[[s*.08,-.018,.03],[s*.085,-.135,.008],[s*.074,-.253,-.009]],.007,'red',8);
  puff(knee,0,0,-.029,.078,.072,.058,'ink',14);
  panel(knee,[[-.052,-.031],[.062,-.024],[.079,.018],[.039,.046],[-.039,.045],[-.069,.013]],.021,'off',0,0,-.074,.005);
  lat(knee,[[-.347,.067,.070,0,.01],[-.291,.072,.076,0,.016],[-.158,.075,.076,0,.013],[-.063,.068,.064]],'ink',0,0,0,18);
  const boot=group(knee,0,-.222,.002);
  lat(boot,[[-.228,.082,.083,0,.012,.141],[-.199,.086,.077,0,.006,.145],[-.157,.082,.077,0,0,.124],[-.098,.070,.072,0,0,.077],[-.034,.073,.075,0,.011,.073],[.038,.076,.072,0,.014,.066]],'white',0,0,0,18,.78);
  lat(boot,[[-.241,.085,.092,0,.011,.145],[-.224,.089,.092,0,.009,.15],[-.193,.088,.082,0,.009,.151]],'sole',0,0,0,18,.72);
  lat(boot,[[.007,.075,.077,0,.013,.068],[.042,.077,.074,0,.014,.070]],s<0?'red':'suit',0,0,0,16);
  for(let i=0;i<4;i++){tube(boot,[[-.035,-.038-i*.025,-.071-i*.008],[0,-.040-i*.023,-.080-i*.012],[.035,-.039-i*.025,-.075-i*.008]],.005,'ink',6,4);
   panel(boot,[[-.036,-.012],[.037,-.006],[.037,.008],[-.036,.003]],.006,'stitch',0,-.233,-.081+i*.047).rotation.x=Math.PI*.5;
  }
  tube(boot,[[s*.071,-.13,-.060],[s*.080,-.139,-.025],[s*.077,-.14,.033],[s*.069,-.114,.075]],.012,'red',8,5);
  for(let j=0;j<3;j++)tube(boot,[[s*.079,-.157+j*.012,.024],[s*.077,-.150+j*.012,.037]],.003,'brass',3,4);
  arms.push({shoulder,elbow,s});legs.push({hip,knee,boot,s});
 }
 const H=makeHead(body);
 return {...H,arms,legs,tails};
}

function makePack(pack){
 // Scalloped shells over a matte rectangular spar, with visibly separated hinges.
 const core=lat(pack,[[.02,.10,.050,0,0],[.116,.149,.079,0,.005],[.235,.157,.102],[.424,.128,.106],[.503,.098,.073,0,.032]],'off',0,0,.335,14,.70);
 lat(pack,[[.044,.112,.033],[.12,.139,.04],[.373,.111,.037],[.432,.073,.032]],'metal',0,0,.423,14,.65);
 panel(pack,[[-.076,.107],[.074,.107],[.087,.145],[.071,.347],[.035,.392],[-.069,.35],[-.08,.292]],.045,'white',0,0,.460,.011);
 panel(pack,[[-.052,.142],[.043,.156],[.034,.178],[-.047,.162]],.006,'red',0,0,.488);
 stamp(pack,'F•27','#243443',.16,.055,0,.29,.489);
 for (let s of [-1,1]){
   tube(pack,[[s*.078,.403,.203],[s*.177,.353,.215],[s*.165,.194,.218],[s*.102,.084,.219]],.029,'ink',13,7);
   tube(pack,[[s*.071,.421,.213],[s*.151,.391,.241],[s*.205,.312,.291],[s*.216,.187,.308]],.018,'silver',12,7);
   panel(pack,[[s*.050,.09],[s*.093,.113],[s*.101,.151],[s*.058,.133]],.03,'red',0,0,.233,.004);
 }
 const parts=[];
 for (let s of [-1,1]){
  const x=s*.221;
  const nacelle=group(pack,x,.237,.360);
  const pod=lat(nacelle,[[-.177,.060,.058,0,.005],[-.131,.126,.113,0,.004],[-.044,.145,.142,0,.012],[.096,.145,.158,0,.018],[.172,.126,.135,0,.018],[.214,.081,.085,0,.002]],'white',0,0,0,18,.76);pod.rotation.x=-Math.PI*.43;
  const intake=group(nacelle,0,.085,-.123);
  panel(intake,[[-.099,-.021],[-.075,.026],[-.027,.036],[.078,.022],[.087,-.004],[.046,-.027],[-.047,-.035]],.060,'ink',0,0,0,.010);
  panel(intake,[[-.064,-.011],[-.043,.012],[.060,.003],[.028,-.009]],.008,'red',0,0,-.038,.003);
  panel(intake,[[-.061,-.024],[-.016,-.035],[.056,-.019],[.082,-.007]],.011,'metal',0,0,-.041);
  for(let j=0;j<4;j++)tube(intake,[[-.050+j*.032,-.019,-.043],[-.043+j*.032,.016,-.042]],.004,'silver',3);
  const rivets=group(nacelle);
  for(let j=0;j<5;j++)puff(rivets,s*.13,-.05+j*.025,.063+j*.014,.012,.008,.011,'metal',8);
  panel(nacelle,[[s*.03,-.102],[s*.113,-.07],[s*.123,-.029],[s*.086,-.051],[s*.017,-.073]],.013,'red',0,0,.134,.003);
  spindle(nacelle,[s*.115,-.084,.049],[s*.147,.081,.12],.019,'metal');
  spindle(nacelle,[s*.146,.052,.109],[s*.163,.137,.15],.011,'silver');
  const noz=group(nacelle,0,-.048,.152);
  ringY(noz,[[0,.063,.062],[.025,.084,.081],[.095,.084,.08],[.147,.064,.063],[.185,.081,.078]],'metal',15);
  ringY(noz,[[.065,.091,.091],[.086,.093,.093],[.102,.087,.087]],'silver',15);
  for(let j=0;j<7;j++){
   const a=j*2*Math.PI/7;
   puff(noz,Math.cos(a)*.083,.099,Math.sin(a)*.080,.010,.008,.010,'ink',7);
  }
  const mouth=group(noz,0,.178,0);ringY(mouth,[[0,.074,.072],[.016,.072,.070],[.024,.054,.056]],'ink',15);
  for(let j=0;j<9;j++){
    const th=j/9*6.283, pp=group(mouth,Math.cos(th)*.060,.009,Math.sin(th)*.06);pp.rotation.y=-th;
    panel(pp,[[0,-.015],[.030,-.004],[.03,.025],[.009,.032]],.006,'silver',0,0,0,.002).rotation.y=Math.PI*.5;
  }
  const jetMat=new T.MeshBasicMaterial({color:0x8ee7ff,transparent:true,opacity:.73,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  const flame=lat(mouth,[[.0,.049,.048],[.09,.069,.068],[.24,.047,.047],[.40,.018,.019],[.56,.001,.001]],jetMat,0,.013,0,10);
  const jetcoreMat=new T.MeshBasicMaterial({color:0xdfedff,transparent:true,opacity:.86,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  const fireCore=lat(mouth,[[0,.029,.029],[.08,.044,.045],[.16,.023,.024],[.31,.001,.001]],jetcoreMat,0,.016,0,9);
  const hinge=group(nacelle,s*.092,.055,.146);
  ringY(hinge,[[-.034,.052,.049],[.046,.055,.05]],'metal',10);
  ringY(hinge,[[.039,.055,.05],[.057,.057,.052],[.064,.045,.042]],'silver',10);
  spindle(hinge,[s*.04,.055,.066],[s*.151,.022,.172],.012,'metal',7);
  spindle(hinge,[s*.077,.053,.09],[s*.158,.02,.178],.007,'silver',7);
  const blade=wing(hinge,[[0,-.104],[s*.167,-.118],[s*.39,-.185],[s*.61,-.284],[s*.78,-.426],[s*.695,-.453],[s*.375,-.359],[s*.176,-.263],[s*.028,-.240]],.048,s>0?'cream':'white',0,0,0,.011);
  wing(hinge,[[s*.117,-.12],[s*.267,-.151],[s*.53,-.241],[s*.675,-.334],[s*.707,-.395],[s*.586,-.331],[s*.28,-.222],[s*.092,-.182]],.006,'red',0,.031,0,.002);
  wing(hinge,[[s*.178,-.224],[s*.397,-.307],[s*.657,-.402],[s*.678,-.449],[s*.459,-.373],[s*.246,-.305]],.012,'metal',0,-.004,0,.001);
  wing(hinge,[[s*.335,-.189],[s*.425,-.214],[s*.547,-.270],[s*.468,-.272],[s*.329,-.218]],.006,'off',0,.032,0,.002);
  if(s<0)stamp(hinge,'27','#243443',.235,.105,-.37,.04,.269,0,-Math.PI/2);
  const flap=group(hinge,s*.218,0,.259);
  wing(flap,[[0,.014],[s*.12,-.038],[s*.445,-.126],[s*.454,-.169],[s*.376,-.156],[s*.059,-.084]],.026,'off',0,.002,0,.003);
  // The red-trimmed spoiler hinges along the leading edge and lies flush at rest.
  const spoiler=group(hinge,s*.355,.045,.249);
  wing(spoiler,[[0,0],[s*.225,-.073],[s*.258,-.123],[s*.057,-.087]],.019,'metal',0,0,0,.004);
  wing(spoiler,[[s*.018,-.011],[s*.226,-.080],[s*.236,-.097],[s*.033,-.037]],.004,'red',0,.012,0,.002);
  const vent=group(nacelle,s*.033,.111,.146);
  for(let j=0;j<4;j++)panel(vent,[[-.041,-.011],[.044,-.011],[.043,.010],[-.037,.010]],.007,'metal',0,.019*j,0,.003);
  for(let j=0;j<2;j++){
   const t=group(nacelle,s*.033+(j-.5)*.054,-.17,.04);
   lat(t,[[-.075,.029,.031],[-.053,.035,.035],[.023,.035,.035],[.049,.030,.030],[.058,.019,.020]],'silver',0,0,0,13);
   lat(t,[[-.043,.036,.036],[-.025,.037,.037],[.035,.036,.035]],'suit',0,0,0,13);
   panel(t,[[-.004,-.021],[.004,-.021],[.004,.022],[-.004,.022]],.009,'blue',0,0,.036,.002);
  }
  const fin=group(nacelle,s*.084,.056,.207);fin.rotation.z=-s*.30;fin.rotation.y=Math.PI*.50;
  panel(fin,[[-.118,-.036],[-.052,.051],[.009,.155],[.053,.164],[.078,.117],[.062,-.043]],.024,'off',0,0,0,.004);
  parts.push({s,noz,mouth,flame,fireCore,hinge,flap,spoiler,vent});
 }
 const tail=group(pack,0,.319,.498);tail.rotation.y=Math.PI*.5;
 panel(tail,[[-.049,0],[-.021,.056],[.006,.176],[.09,.121],[.105,.051],[.098,-.055]],.027,'white',0,0,0,.005);
 panel(tail,[[.017,.124],[.037,.14],[.08,.099],[.069,.074]],.003,'red',0,0,.018);
 // Covered, fictional test emitter pod. The lid opens only during the non-damaging effect.
 const pod=group(pack,.106,.422,.316);
 const podlo=lat(pod,[[0,.051,.066],[.025,.076,.100],[.086,.076,.1],[.114,.047,.068]],'redLo',0,0,0,12,.64);podlo.rotation.x=-.22;
 const lid=group(pod,0,.095,.065);wing(lid,[[-.065,.06],[-.056,-.038],[.044,-.065],[.065,-.052],[.067,.052]],.03,'white',0,0,0,.007);
 for(let j=0;j<3;j++)puff(pod,(j-1)*.028,.075,-.075,.011,.011,.017,'ink',10);
 return {parts,lid,subShell:pod};
}

function makeGear(pack){
 const rail=group(pack,.32,.25,.219),swivel=group(rail),gun=group(swivel,.025,-.151,-.17);
 const telescope=group(pack,0,.25,.219);
 const slide=spindle(telescope,[0,0,0],[1,0,0],.019,'silver',9);
 const guide=puff(telescope,0,0,0,.04,.033,.028,'metal',9);
 spindle(swivel,[0,.02,0],[.042,-.109,-.02],.026,'metal',10);
 spindle(swivel,[.042,-.109,-.02],[.020,-.163,-.172],.021,'silver',9);
 puff(swivel,.042,-.109,-.020,.039,.039,.039,'ink',10);
 const casing=[[-.080,-.034],[-.061,.036],[.056,.041],[.086,.013],[.065,-.038],[-.033,-.05]];
 panel(gun,casing,.201,'metal',0,0,-.006,.01);
 panel(gun,casing.map(([x,y])=>[x*.98,y*.81+.008]),.136,'white',0,.005,-.036,.005);
 panel(gun,[[-.060,-.007],[-.045,.017],[.028,.020],[.054,.001],[.016,-.019],[-.044,-.023]],.016,'red',0,.008,-.119,.004);
 for(let j=0;j<3;j++)puff(gun,.041-j*.03,.037,-.052,.005,.006,.027,'redLo',8);
 const car=group(gun,0,-.013,-.075);
 const heat=new T.MeshStandardMaterial({color:0x5d727f,roughness:.42,metalness:.24,emissive:0xff4c1f,emissiveIntensity:0});
 const tubeBody=lat(car,[[.06,.039,.035],[.115,.034,.034],[.190,.026,.026],[.235,.039,.037],[.281,.039,.037]],heat,0,0,0,12,.78);tubeBody.rotation.x=-Math.PI*.5;
 const rim=panel(car,[[-.033,-.026],[-.043,.008],[-.025,.032],[.026,.032],[.047,.01],[.035,-.026]],.01,'metal',0,0,-.36,.006);
 // Low-energy flash for prototype; live projectile behavior not part of the model.
 const flashMat=new T.MeshBasicMaterial({color:0xc0efff,transparent:true,blending:T.AdditiveBlending,opacity:.96,toneMapped:false,depthWrite:false,side:T.DoubleSide});
 const flash=lat(car,[[0,.028,.028],[.048,.045,.047],[.098,.028,.026],[.145,.001,.001]],flashMat,0,0,-.365,8);flash.rotation.x=-Math.PI*.5;
 return {rail,swivel,gun,car,flash,heat,telescope,slide,guide};
}

function flattenStill(root, keep) {
 root.updateMatrixWorld(true);
 function gather(o,p) {
  if(o instanceof T.Group){
   const here=keep.has(o)?o:p;
   if(p&&here===o&&o.parent!==p)p.attach(o);
   for(const child of o.children.slice())gather(child,here);
   if(here!==o&&o.children.length===0)o.removeFromParent();
  }else if(p&&o.parent!==p)p.attach(o);
 }
 gather(root,null);
}

function batchStatic(node, except){
 for(const obj of node.children.slice())if(obj.isGroup)batchStatic(obj,except);
 const bins=new Map();
 for(const obj of node.children){
  if(!obj.isMesh||except.has(obj)||obj.material.transparent||obj.material.map)continue;
  const k=obj.material; if(!bins.has(k))bins.set(k,[]);bins.get(k).push(obj);
 }
 for(const [mat,list] of bins){
  if(list.length<2)continue;
  const P=[],N=[],I=[];let offset=0;
  for(const m of list){
   m.updateMatrix();const g=m.geometry,a=g.attributes.position,n=g.attributes.normal;
   const pt=new T.Vector3(),nm=new T.Vector3(),nr=new T.Matrix3().getNormalMatrix(m.matrix);
   for(let i=0;i<a.count;i++){
    pt.fromBufferAttribute(a,i).applyMatrix4(m.matrix);
    nm.fromBufferAttribute(n,i).applyMatrix3(nr).normalize();
    P.push(pt.x,pt.y,pt.z);N.push(nm.x,nm.y,nm.z);
   }
   if(g.index){for(let i=0;i<g.index.count;i++)I.push(offset+g.index.getX(i));}
   else{for(let i=0;i<a.count;i++)I.push(offset+i);}
   offset+=a.count;node.remove(m);g.dispose();
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);
  mesh(node,g,mat);
 }
}

// World-sampled, bounded trails. Body landmarks are never copied as full meshes.
function makeAbilityFlares(root, pilotParts, packParts) {
 const C01=x=>Math.max(0,Math.min(1,x));
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const a=V(),b=V(),u=V(),v=V(),n=V(),transform=new T.Matrix4();
 const sampleCount=9, pointCount=13;
 const history=Array.from({length:sampleCount},()=>Array.from({length:pointCount},()=>V()));
 let count=0,cursor=-1,lastSample=-99,previousT=-99,edgeOn=false,diveOn=false,brakeOn=false,edgeAge=0,diveAge=0;
 function surface(label,color,triangles) {
  const g=new T.BufferGeometry(), rows=new Float32Array(triangles*9);
  const position=new T.BufferAttribute(rows,3);position.setUsage(T.DynamicDrawUsage);g.setAttribute('position',position);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,fog:false}));
  m.visible=false;m.name=label;m.frustumCulled=false;m.renderOrder=7;root.add(m);
  let at=0;
  const vec=x=>{rows[at++]=x.x;rows[at++]=x.y;rows[at++]=x.z;};
  return {m,begin(){at=0;},tri(x,y,z){if(at+9<=rows.length){vec(x);vec(y);vec(z);}},end(opacity){m.visible=at>0&&opacity>.02;m.material.opacity=opacity;
   if(m.visible){rows.fill(0,at);g.setDrawRange(0,at/3);position.needsUpdate=true;}
  }};
 }
 const red=surface('エッジランナー：朱のリボン',0xff593d,140);
 const echo=surface('エッジランナー：残像',0xef382b,70);
 const white=surface('ダイブアクセル：翼端の白線',0xf2fbff,65);
 const brakes=surface('エアブレーキ：翼端の白い気流',0xe7f7ff,48);
 const flash=surface('ダイブアクセル：白い衝撃環',0xffffff,60);
 let bones;
 function setAnchors(pilotParts,packParts){bones=[
  ...pilotParts.arms.flatMap(({shoulder,elbow,s})=>[[shoulder,s*.086,-.044,.03],[elbow,s*.033,-.25,.009]]),
  [pilotParts.head,0,.222,0],...pilotParts.legs.map(({boot})=>[boot,0,-.122,.032]),
  ...packParts.parts.map(({hinge,s,tip})=>[hinge,...(tip??[s*.745,.008,.432])]),
  ...pilotParts.arms.map(({elbow})=>[elbow,0,0,0]),
  ...pilotParts.legs.map(({knee})=>[knee,0,0,0]),
 ];count=0;cursor=-1;lastSample=-99; }
 setAnchors(pilotParts,packParts);
 const crossX=V(1,0,0),crossY=V(0,1,0);
 const w=V(),q=V(),r=V(),h=V(),rr=V();
 function ribbon(buf,one,two,width,direction){
  n.crossVectors(a.subVectors(two,one),direction);
  if(n.lengthSq()<.000001)return;
  n.normalize().multiplyScalar(width);
  w.copy(one).add(n);q.copy(one).sub(n);r.copy(two).addScaledVector(n,.36);h.copy(two).addScaledVector(n,-.36);
  buf.tri(w,q,r);buf.tri(r,q,h);
 }
 const loc=(frame,idx,into)=>into.copy(frame[idx]).applyMatrix4(transform);
 const getRow=i=>history[(cursor+sampleCount-i)%sampleCount];
 function sample(t){
  cursor=(cursor+1)%sampleCount;count=Math.min(sampleCount,count+1);lastSample=t;
  const now=history[cursor];
  bones.forEach(([node,x,y,z],i)=>now[i].set(x,y,z).applyMatrix4(node.matrixWorld));
 }
 const segments=[[0,4],[2,4],[0,2],[0,9],[9,1],[2,10],[10,3],[0,11],[11,5],[2,12],[12,6]];
 const bow=[V(),V(),V(),V()];
 return {
  setAnchors,
  tick(sec,t,fly,edge,dive,brake){
   const activeEdge=fly&&edge>0,activeDive=fly&&dive,activeBrake=fly&&brake>.08;
   if(t<previousT||t-previousT>.3||(!edgeOn&&!diveOn&&!brakeOn)){
    count=0;cursor=-1;lastSample=-99;
   }
   previousT=t;edgeAge=activeEdge?(edgeOn?edgeAge+sec:0):0;diveAge=activeDive?(diveOn?diveAge+sec:0):0;edgeOn=activeEdge;diveOn=activeDive;brakeOn=activeBrake;
   red.begin();echo.begin();white.begin();flash.begin();brakes.begin();
   if(activeEdge||activeDive||activeBrake){
    root.updateWorldMatrix(true,true);transform.copy(root.matrixWorld).invert();
    // Use current actual wing/glove joints, and a short world-space history.
    if(t-lastSample>=.014||count===0)sample(t);
    if(activeEdge){
     // Two long, matched streams originate on the real moving wing anchors.
     const span=.65+3.95*Math.pow(C01(edge/2),.62);
     const strength=.038+.062*C01(edge/2);
     for(let j=7;j<=8;j++){
      const side=j===7?-1:1;
      loc(getRow(0),j,u);v.copy(u).add(rr.set(side*.18,-.09,span));
      ribbon(red,u,v,strength,crossY);ribbon(red,u,v,strength*.72,crossX);
      for(let i=0;i<Math.min(4,count-1);i++){
       const p=loc(getRow(i),j,u),z=loc(getRow(i+1),j,v);
       if(p.distanceToSquared(z)<20){ribbon(red,p,z,strength*(1-i*.16),crossY);ribbon(red,p,z,strength*.63,crossX);}
      }
     }
     // Small shoulder highlights support the bilateral wing signature.
     for(let j=0;j<4;j++){
      for(let i=0;i<Math.min(5,count-1);i++){
       const p=loc(getRow(i),j,u), z=loc(getRow(i+1),j,v);
       if(p.distanceToSquared(z)<16){const wide=(j%2?.073:.092)*(1-i*.12);ribbon(red,p,z,wide,crossY);ribbon(red,p,z,wide*.73,crossX);}
      }
      // Sustained short outer accent also reads at low input speed.
      const p=loc(getRow(0),j,u);v.copy(p).add(rr.set(j<2?-.055:.055,-.028,j%2?.61:.83));
      ribbon(red,p,v,.06,crossY);ribbon(red,p,v,.053,crossX);
     }
     if(edgeAge<.67){
      for(const ago of [1,3,5]){
       if(ago>=count)continue;
       const past=getRow(ago);
       for(const [from,to] of segments){
        loc(past,from,u);loc(past,to,v);ribbon(echo,u,v,from===0||from===2?.030:.022,crossX);
       }
      }
     }
    }
    if(activeBrake){
     // Short, pale streaks keep the brake readable without the dive's shock ring.
     for(let j=7;j<=8;j++){
      const side=j===7?-1:1;
      loc(getRow(0),j,u);
      for(let k=0;k<3;k++){
       b.copy(u).add(rr.set(side*(.025+.039*k),.018*k,.034*k));
       v.copy(b).add(rr.set(side*(.13+.11*k),-.026+.034*k,.47+.17*k+.28*brake));
       if(count>1){
        loc(getRow(1),j,a);
        const stride=a.sub(u);if(stride.lengthSq()<16)v.addScaledVector(stride,.20);
       }
       ribbon(brakes,b,v,.018+.007*brake,crossY);
       ribbon(brakes,b,v,.014+.006*brake,crossX);
      }
     }
    }
    if(activeDive){
     for(let j=7;j<=8;j++){
      for(let i=0;i<Math.min(5,count-1);i++){
       const p=loc(getRow(i),j,u),z=loc(getRow(i+1),j,v);
       if(p.distanceToSquared(z)<19){ribbon(white,p,z,.033*(1-.13*i),crossY);ribbon(white,p,z,.025*(1-.11*i),crossX);}
      }
      loc(getRow(0),j,u);v.copy(u).add(rr.set(0,0,.42));ribbon(white,u,v,.038,crossY);ribbon(white,u,v,.027,crossX);
     }
     if(diveAge<.31){
      const radius=.54+2.6*diveAge,z=.27+2.4*diveAge;
      for(let i=0;i<12;i++){
       if(i%4===3)continue;
       const ang=(i/12)*Math.PI*2,fin=ang+.40;
       bow[0].set(Math.cos(ang)*radius,.83+Math.sin(ang)*radius*.66,z);
       bow[1].set(Math.cos(fin)*radius,.83+Math.sin(fin)*radius*.66,z);
       bow[2].set(Math.cos(ang)*(radius+.065),.83+Math.sin(ang)*(radius+.065)*.66,z+.12);
       bow[3].set(Math.cos(fin)*(radius+.065),.83+Math.sin(fin)*(radius+.065)*.66,z+.12);
       flash.tri(bow[0],bow[1],bow[2]);flash.tri(bow[2],bow[1],bow[3]);
      }
     }
    }
   }
   red.end(activeEdge?.45+.48*C01(edge/2):0);echo.end(activeEdge?.53*(1-edgeAge/.68):0);
   brakes.end(activeBrake?brake*.76:0);white.end(activeDive?.88:0);flash.end(activeDive?.89*(1-diveAge/.31):0);
  },
  state(){return {edge:edgeOn,dive:diveOn,echo:echo.m.visible,diveFlare:flash.m.visible};}
 };
}

// Lightweight make-believe emergency seat: the pilot rises independently of the Falcon shell.
function makeSafetySeat(pilot){
 const seat=group(pilot,0,-.04,.139);seat.name='緊急射出：安全シート';
 lat(seat,[[-.324,.075,.052],[-.282,.195,.112],[-.222,.203,.120],[-.175,.126,.081],[.193,.146,.059],[.307,.110,.046],[.345,.062,.027]],'metal',0,0,0,10);
 const tabs=[];
 for(const side of [-1,1]){
  const tab=group(seat,side*.16,-.14,.038);
  panel(tab,[[0,-.06],[.1,-.06],[.19,.084],[.093,.24],[0,.122]].map(([x,y])=>[x*side,y]),.038,'cream',0,0,0,.01);
  tube(tab,[[side*.018,-.036,.031],[side*.087,-.029,.035],[side*.143,.083,.030],[side*.074,.184,.025]],.013,'red',8,4);
  tabs.push(tab);
 }
 const cushion=puff(seat,0,-.20,-.04,.160,.066,.112,'ink',10);cushion.rotation.x=.04;
 const lampMat=new T.MeshBasicMaterial({color:0xffbd63,toneMapped:false});
 puff(seat,0,.09,.049,.047,.026,.023,lampMat,8);
 const ring=ringY(seat,[[0,.56,.33],[.022,.58,.35],[.050,.54,.32]],new T.MeshBasicMaterial({color:0xfff0b0,transparent:true,opacity:.64,depthWrite:false,side:T.DoubleSide,toneMapped:false}),20);ring.position.y=-.32;
 ring.name='緊急射出：安全浮環';seat.visible=false;
 return {seat,tabs,ring};
}
function makeHeatVapor(pack){
 const lists=[];
 for(const side of [-1,1]){
  const steam=group(pack,side*.228,.34,.48);steam.name=side<0?'左排熱：白い蒸気':'右排熱：白い蒸気';
  const puffs=[];
  for(let j=0;j<3;j++){
   const m=new T.MeshBasicMaterial({color:0xe6f5f7,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
   const plume=puff(steam,0,0,0,.098,.085,.094,m,7);puffs.push(plume);
  }
  steam.visible=false;lists.push({side,steam,puffs});
 }
 return lists;
}

const ART_HELPERS={T,group,mesh,data,lat,puff,tube,panel,wing,stamp,spindle,ringY,M};
export function makeRig({pilotId='axel',frameId='falcon',gear,pilotRevision=43}={}){
 const root=group(), cockpit=group(root,0,.936,0), pilot=group(cockpit), pack=group(cockpit,0,.024,0);
 cockpit.rotation.order='YXZ';
 let activePilot,activeFrame,body,P,F,G,A,chosenGear=null;
 let highlightSlot=null,highlightTime=0;
 const highlightGeo=new T.BufferGeometry(),highlightPositions=new Float32Array(3*2*24);
 highlightGeo.setAttribute('position',new T.BufferAttribute(highlightPositions,3).setUsage(T.DynamicDrawUsage));
 const highlightInk=new T.LineBasicMaterial({color:0xffd59c,transparent:true,depthTest:false,depthWrite:false});
 const highlight=new T.LineSegments(highlightGeo,highlightInk);highlight.visible=false;highlight.frustumCulled=false;
 highlight.renderOrder=9;root.add(highlight);
 const box=new T.Box3(),partBox=new T.Box3(),corner=new T.Vector3();
 function setHighlight(slot){
  highlightSlot=slot;highlightTime=slot?1:0;highlight.visible=false;
 }
 function drawHighlight(dt,idle){
  highlight.visible=false;
  if(!idle||!highlightSlot||!A||highlightTime<=0)return;
  highlightTime=Math.max(0,highlightTime-dt);
  const items=highlightSlot==='engine'?A.engine:
    [highlightSlot==='main'?G.gun:highlightSlot==='sub'?A.sub.shell:highlightSlot==='support'?A.support:null];
  box.makeEmpty();
  for(const o of items)if(o)box.union(partBox.setFromObject(o));
  if(box.isEmpty())return;
  box.expandByScalar(.025);
  let i=0;
  const keys=['x','y','z'];
  for(let a=0;a<8;a++){
   const v=keys.map((k,j)=>box[(a>>j)&1?'max':'min'][k]);
   for(let b=0;b<3;b++) {
    const u=v.slice(),k=keys[b];u[b]+=(box.max[k]-box.min[k])*.19*((a>>b)&1?-1:1);
    for(const p of [v,u]){corner.set(...p);root.worldToLocal(corner);highlightPositions.set(corner.toArray(),i);i+=3;}
   }
  }
  highlightGeo.attributes.position.needsUpdate=true;
  highlightInk.opacity=Math.min(.84,highlightTime*2.5);
  highlight.visible=true;
 }
 function activateGear(){
  if(!activeFrame)return;
  const old=activeFrame.active;
  if(old){
   old.main.rail.visible=old.main.telescope.visible=false;old.sub.shell.visible=false;
   for(const o of old.engine)o.visible=false;old.support.visible=false;
  }
  F.subShell.visible=!chosenGear;
  if(!chosenGear){
   G=activeFrame.gear;G.rail.visible=true;A=null;setSide(side);return;
  }
  const g=chosenGear, art=activeFrame, h=ART_HELPERS;
  const cache=art.cache??=(new Map());
  const install=(kind,id,build)=>{
   const key=kind+':'+id;
   if(!cache.has(key))cache.set(key,build());
   return cache.get(key);
  };
  G=install('main',g.main,()=>{
   const gear=equipment32.makeMainEquipment32?.(h,art.node,currentFrame,g.main)??(g.main==='machine'?makeGear(art.node):makeVariantGear(art.node,g.main==='needle'?'swallow':'ostrich',h));
   for(const obj of [gear.rail,gear.telescope]){
    flattenStill(obj,new Set([obj,gear.swivel,gear.gun,gear.car,gear.flash,...(gear.moving??[]),...(gear.anchors??[])]));
    batchStatic(obj,new Set([gear.flash]));
   }
   return gear;
  });
  // Each gun is stored under its physical rail and does not get merged into the hull.
  art.gear.rail.visible=art.gear.telescope.visible=false;
  const sub=install('sub',g.sub,()=>{
   const part=makeSubEquipment(h,art.node,currentFrame,g.sub);
   flattenStill(part.shell,new Set([part.shell,part.lid,part.socket,...(part.moving??[])]));batchStatic(part.shell,new Set());return part;
  });
  const engine=install('engine',g.engine,()=>F.parts.map(p=>{
   const part=makeEngineEquipment(h,p.noz,currentFrame,g.engine,p.mouth);
   batchStatic(part,new Set());return part;
  }));
  const support=install('support',g.support,()=>{
   const part=makeSupportEquipment(h,art.node,currentFrame,g.support);batchStatic(part,new Set());return part;
  });
  A=art.active={main:G,sub,engine,support,jet:equipmentJet(g.engine,currentFrame)};
  G.rail.visible=sub.shell.visible=support.visible=true;
  for(const o of engine)o.visible=true;
  setSide(side);
 }
 function setGear(value){
  if(value==null){
   if(!chosenGear)return;
   chosenGear=null;root.userData.gear=null;activateGear();return;
  }
  const out=normalizeGear(value,currentFrame);
  if(chosenGear&&Object.keys(out).every(k=>out[k]===chosenGear[k]))return;
  chosenGear=out;root.userData.gear={...out};activateGear();
 }
 function getGear(){return {...(chosenGear??defaultGear(currentFrame))};}
 let currentPilot='axel',currentFrame='falcon',expression='idle';
 const pilots=new Map(),frames=new Map();
 function setPilot(id){
  if(!Object.hasOwn(PILOT_ART25,id))id='axel';
  if(activePilot&&currentPilot===id)return;
  const prev=body;
  if(activePilot)activePilot.node.visible=false;
  let art=pilots.get(id);
  if(!art){
   const node=group(pilot),sub=group(node);
   sub.rotation.order='YXZ';
   const model=pilotRevision===42?makePilot42(id,node,sub,ART_HELPERS):makePilot43(id,node,sub,ART_HELPERS,makeHead);
   flattenStill(node,new Set([node,sub,model.head,model.goggles,...(model.eyes41??[]),...model.tails,...(model.hair??[]).map(a=>a.tail),...(model.brows??[]).map(a=>a.brow),...model.arms.flatMap(a=>[a.shoulder,a.elbow]),...model.legs.flatMap(a=>[a.hip,a.knee,a.boot])]));
   batchStatic(node,new Set(Object.values(model.expressions??{})));
   art={node,body:sub,model};pilots.set(id,art);
  }
  activePilot=art;currentPilot=id;body=art.body;P=art.model;art.node.visible=true;
  if(prev)body.rotation.copy(prev.rotation);
  root.userData.pilot=id;root.userData.kind=id+'-'+currentFrame;
  if(abilityFlares&&F)abilityFlares.setAnchors(P,F);
 }
 function setFrame(id){
  if(!Object.hasOwn(CRAFT,id))id='falcon';
  if(activeFrame&&currentFrame===id)return;
  if(activeFrame)activeFrame.node.visible=false;
  let art=frames.get(id);
  if(!art){
   const node=group(pack);
   const frame=makeAirframe41(node,id,ART_HELPERS);
   const gear=id==='falcon'||CRAFT[id].boostFactor?makeGear(node):makeVariantGear(node,id,ART_HELPERS);
   flattenStill(node,new Set([node,...frame.parts.flatMap(q=>[q.noz,q.mouth,q.hinge,q.flap,q.spoiler,q.vent]),frame.lid,frame.subShell,...(frame.moving??[]),gear.rail,gear.swivel,gear.gun,gear.car,gear.telescope,...(gear.moving??[])]));
   batchStatic(node,new Set([gear.flash,...frame.parts.flatMap(q=>[q.flame,q.fireCore])]));
   art={node,frame,gear};frames.set(id,art);
  }
  activeFrame=art;currentFrame=id;F=art.frame;G=art.gear;art.node.visible=true;
  root.userData.frame=id;root.userData.kind=currentPilot+'-'+id;
  activateGear();
  if(abilityFlares&&P)abilityFlares.setAnchors(P,F);
 }
 function setExpression(id){expression=id==='win'||id==='loss'?id:'idle';}
 const hooks=group(pack,0,.108,.23);hooks.name='背面ロック';
 for(const side of [-1,1])panel(hooks,[[0,-.018],[.065,-.014],[.067,.026],[.021,.036],[0,.018]].map(([x,y])=>[x*side,y]),.025,'redLo',side*.064,0,0,.005);
 hooks.visible=false;
 const safety=makeSafetySeat(pilot),vapor=makeHeatVapor(pack), coolColor=new T.Color(0x5d727f),hotColor=new T.Color(0xff6c39);
 let separated=false,seatRise=0,packDrop=0;
 let side=1,stampT=0,launchTime=0,prior='idle';
 const rad=d=>d*Math.PI/180,C=(x,l,h)=>Math.max(l,Math.min(h,x));
 const lerp=(a,b,p)=>a+(b-a)*p;
 const ramp=(x,a,b)=>{const k=C((x-a)/(b-a),0,1);return k*k*(3-2*k);};
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const origin=v(), tgt=v(), forward=v(0,0,-1), hingeBias=v(), desired=new T.Quaternion();
 let holdGun=0,flashClock=0,deployed=0,abilityFlares=null;
 const sig={lean:0,pelvis:0,legs:0,turn:0,legTurn:0,look:0,boost:0,kick:0,heat:0,edgeLean:0,brake:0,release:0,aero34:0,legAero34:0};
 let wasBraking=false;
 function setSide(which){side=which===-1||which==='left'||which==='L'? -1:1;G.rail.position.x=side*.355;G.swivel.scale.x=side;root.userData.side=side<0?'left':'right';}
 const getMuzzle=(out=v(),port)=>{const anchor=G.muzzleAnchor?.(port);if(anchor)return anchor.localToWorld(out.set(0,0,0));const o=G.muzzleOffset?.()??[0,0];return G.car.localToWorld(out.set(o[0],o[1],G.muzzleZ??-.365));};
 const getArmorPoint=(side,out=v())=>{const [x,y,z]=mounts41(currentFrame)?.armour??[.32,.274,.418];const a=Math.max(.28,x);return pack.localToWorld(out.set(side<0?-a:a,y,z));};
 const getExhaustAnchor=(side,out=v())=>{
  const i=F.parts.findIndex(q=>q.s===side),nozzle=F.parts[i]?.mouth,part=A?.engine[i]?.userData.partAnchor41;
  return part?part.localToWorld(out.set(0,0,0)):(nozzle??root).localToWorld(out.set(0,.026,0));
 };
 const getPodMuzzle=(out=v(),facing='front',port)=>A&&(facing==='rear'?A.sub.rearSocket:A.sub.anchors?.[port])? (facing==='rear'?A.sub.rearSocket:A.sub.anchors[port]).localToWorld(out.set(0,0,0)):facing==='rear'&&A?A.sub.socket.localToWorld(out.set(side*.16,-.045,.17)):A?A.sub.socket.localToWorld(out.set(0,0,0)):F.lid.localToWorld(currentFrame==='swallow'?out.set(0,0,.058):currentFrame==='ostrich'?out.set(0,-.045,.073):out.set(.018,-.035,-.07));
 const getBattleArt=()=>({separated,seatVisible:safety.seat.visible,seatRise,packDrop,venting:vapor.some(q=>q.steam.visible),glow:G.heat.emissiveIntensity,lockVisible:!separated});
 const getWeapon=()=>({angle:G.swivel.rotation.x,extension:deployed});
 const getMuzzleDirection=(out=v())=>{const anchor=G.muzzleAnchor?.();if(anchor)return anchor.localToWorld(out.set(0,0,-1)).sub(getMuzzle(origin)).normalize();const o=G.muzzleOffset?.()??[0,0];return G.car.localToWorld(out.set(o[0],o[1],(G.muzzleZ??-.365)-1)).sub(getMuzzle(origin)).normalize();};
 function getMotion(){return{gunAngle:G.swivel.rotation.x,gunExtend:deployed,torso:-body.rotation.x-cockpit.rotation.x,hip:-cockpit.rotation.x,head:P.head.rotation.x,legs:P.legs.map(q=>q.hip.rotation.x),knees:P.legs.map(q=>q.knee.rotation.x),wings:F.parts.map(q=>q.hinge.rotation.y),nozzles:F.parts.map(q=>q.noz.rotation.x),lift:cockpit.position.y,shoulders:P.arms.map(q=>q.shoulder.rotation.x),spoilers:F.parts.map(q=>-q.spoiler.rotation.x),thrust:F.parts.map(q=>q.flame.scale.y),gaze:P.head.rotation.y,hipsYaw:cockpit.rotation.y,brake:sig.brake,release:sig.release,feet:P.legs.map(q=>root.worldToLocal(q.boot.localToWorld(v(0,-.241,0))).toArray())}}
 function tick(dt,state={}){
  const {mode='idle',speed=0,pitch=0,bank=0,boost=false,dive=false,fire=false,heat=0,hit=0,folded=mode==='idle'}=state;
  const sec=C(Number(dt)||0,0,.14),t=state.time??(stampT+=sec);
  const idle=mode==='idle', take=mode==='takeoff',fly=mode==='flight';
  const eject=fly&&Number.isFinite(state.ejectAge)&&state.ejectAge>=0, ejectAge=eject?C(state.ejectAge,0,3):0;
  const prep=eject?ramp(ejectAge,0,.28):0, separation=eject?ramp(ejectAge,.23,.52):0;
  const couple=eject?ramp(ejectAge,2.43,3):0, airborneSeat=separation*(1-couple);
  separated=eject&&ejectAge>.23&&ejectAge<2.93;
  safety.seat.visible=separated;
  hooks.visible=eject&&!separated;
  // Burst upward, settle under the float, then accept the new shell into the harness.
  seatRise=eject?airborneSeat*(.97+.17*Math.sin(Math.min(2.1,ejectAge)*2.9)+.024*Math.sin(t*9)):0;
  packDrop=eject?(ejectAge<2.43?-2.18*ramp(ejectAge,.28,1.82):-1.86*(1-couple)):0;
  pilot.position.set(0,seatRise,-airborneSeat*.16);
  for(let j=0;j<2;j++)safety.tabs[j].rotation.y=(j?1:-1)*airborneSeat*.48;
  safety.ring.scale.setScalar(.25+.75*airborneSeat);
  safety.ring.material.opacity=.58*airborneSeat;
  const hotVent=fly&&!eject&&(Number(state.overheat)>0||state.overheat===true);
  const hotLevel=C(Number(heat)||0,0,1);
  if(!take||prior!==mode)launchTime=0;
  if(take)launchTime+=sec;
  const p=take?C(state.takeoffProgress??launchTime/1.62,0,1):fly?1:0;
  const vPitch=C(state.velocityPitch??pitch,-.97,.94), wish=C(pitch,-.97,.94);
  const lead=C(wish-vPitch,-.42,.42), preview=C(state.controlY??wish,-1,1);
  const yawIntent=C(state.controlX??bank/.56,-1,1);
  const flightBlend=take?ramp(p,.28,.94):fly?1:0, crouch=take?ramp(p,0,.135)*(1-ramp(p,.17,.56)):0;
  const contact=idle?1:take?1-ramp(p,.22,.48):0;
  const kick=hit*(.80+Math.sin(t*21)*.20), bump=fly&&!eject?state.contactPose42:null;
  const staggerRock=fly&&!eject?C(Number(state.staggerShake)||0,-.45,.45):0;
  const jetCut=fly&&!eject?Math.sign(state.staggerJetSide||0):0;
  const direction=Math.sign(state.sideHit||Math.sin(t*.93))||1;
  const smooth=(q,k,target,hz)=>{q[k]+=(target-q[k])*(1-Math.exp(-hz*sec));};
  const force=fly?C(Number(state.brakeAmount??(state.braking?1:0))||0,0,1):0;
  const braking=fly&&(state.braking===true||(state.braking==null&&force>.06)), activeBrake=force>.02||braking;
  if(wasBraking&&!braking&&fly)sig.release=Math.max(sig.release,.72*sig.brake);
  wasBraking=braking;
  smooth(sig,'brake',Math.max(force,braking?.12:0),braking?20:12);
  smooth(sig,'release',0,9);
  if(!fly){sig.brake=0;sig.release=0;}
  const airbrake=sig.brake,rebound=sig.release*(1-airbrake);
  const diveVisible=dive&&!activeBrake&&airbrake<.13;
  smooth(sig,'boost',boost&&fly&&!eject&&!activeBrake?1:0,boost?22:7);
  smooth(sig,'edgeLean',fly&&!eject&&!activeBrake&&state.edge>0?1:0,16);
  smooth(sig,'kick',kick,17);
  const tuck=sig.boost;
  const speedW=C(speed,0,1);
  const aeroState=state.kinetics34, aeroGoal=fly&&!eject&&aeroState?C(aeroState.strength||0,0,1)*(1-airbrake*.81):0;
  smooth(sig,'aero34',aeroGoal,18);smooth(sig,'legAero34',aeroGoal,7.3);
  const slip34=sig.aero34*(1-.52*tuck), follow34=sig.legAero34*(1-.55*tuck);
  const identity=state.identity36, engine36=identity?.jet;
  const styleTilt=currentPilot==='sena'?4:currentPilot==='bruno'?-5:0;
  const tilt=fly?rad(65+styleTilt+(identity?.lean??0)+(identity?.pilotLean??0)+3*(speedW-.7)+18*tuck+5.6*slip34-23*airbrake+5*rebound+7*sig.edgeLean)-vPitch - .36*lead + C(state.boostRise??0,0,1)*tuck*.071:
    take?rad(10)*ramp(p,.13,.31)+rad(20)*ramp(p,.28,.55)+rad(34)*ramp(p,.60,1):0;
  const viewTilt=C(lerp(tilt,rad(13),eject?Math.max(prep*.95,airborneSeat):0),0,rad(137));
  smooth(sig,'lean',viewTilt,fly?23:17);smooth(sig,'pelvis',viewTilt,12);
  smooth(sig,'legs',viewTilt,8.4);
  smooth(sig,'look',lead+preview*.08,25);
  smooth(sig,'turn',(yawIntent*.86+bank*.59)*(currentPilot==='sena'?1.17:currentPilot==='bruno'?.84:1),24);
  smooth(sig,'legTurn',yawIntent*.54+bank*.49,8.5);
  const legTurn=flightBlend*sig.legTurn,turn=flightBlend*sig.turn;
  const pose41={time:t,idle,fly,turn,boost:tuck,brake:airbrake,dive:diveVisible,fire,take:p,showcase:state.showcase?1:0};
  const sideBrace43=fly&&!eject?C(Number(state.slideBank43)||0,-.28,.28):0;
  const pm=pilotMotion42(currentPilot,{...pose41,base:pilotMotion32(currentPilot,pose41)});
  const tuckLean=sig.kick*.18;
  smooth(cockpit.rotation,'x',-sig.pelvis*.82-tuckLean*.25+crouch*.067,19);
  smooth(cockpit.rotation,'z',-legTurn*.36+direction*sig.kick*.22+(bump?.lean??0)*.28,15);
  smooth(cockpit.rotation,'y',-legTurn*(.055+.048*slip34),16);
  smooth(body.rotation,'x',-(sig.lean-.09*sig.look*flightBlend)-cockpit.rotation.x+sig.kick*.14+(idle?Math.sin(t*2.9)*.012:0),24);
  smooth(body.rotation,'z',-turn*.34+legTurn*.22-direction*sig.kick*.20+pm.bodyZ+(bump?.lean??0)*.65-sideBrace43*.24,24);
  const slip41=C(Number(state.drift41?.slip)||0,-.50,.50);
  smooth(body.rotation,'y',-turn*(.19+.079*slip34)+legTurn*.055+slip41*.39,23);
  // The pack follows the chest hardpoint, not the hips; both can still be shown alone.
  pack.quaternion.copy(body.quaternion);
  const mount=PILOT_ART25[currentPilot];
  pack.position.copy(hingeBias.set(0,mount.mountY,mount.mountZ).applyQuaternion(body.quaternion)).add(body.position);
  if(eject){
   pack.position.y+=packDrop;
   pack.position.z+=.24*separation*(1-couple)+1.56*couple*(1-couple);
   pack.rotateZ(.72*ramp(ejectAge,.25,1.36)*(1-ramp(ejectAge,1.84,2.48)));
  }
  if(eject&&ejectAge>=1.55&&ejectAge<2.43){
   if(pack.visible){pack.visible=false;pack.userData.hideOnEject=true;}
  }else if(pack.userData.hideOnEject){
   pack.userData.hideOnEject=false;pack.visible=true;
  }
  const handFix=idle&&currentPilot==='axel'?Math.pow(Math.max(0,Math.sin(t*.72-.8)),8):0;
  const neck=flightBlend*C(sig.lean*.91+vPitch*.61+sig.look*.43+rad(6),0,rad(69));
  smooth(P.head.rotation,'x',neck+handFix*.04+pm.headX,26);
  smooth(P.head.rotation,'z',turn*.16-direction*sig.kick*.12+(bump?.lean??0)*.46-sideBrace43*.25,22);
  smooth(P.head.rotation,'y',-turn*.255+sig.look*.055+pm.look-(idle?(state.showcaseLook??0):0),28);
  if(currentPilot==='axel'){
   smooth(P.goggles.position,'y',lerp(.316,.223,ramp(p,.04,.44)),16);
   smooth(P.goggles.position,'z',-.024*ramp(p,.04,.44),16);
   smooth(P.goggles.rotation,'x',lerp(-.14,.025,ramp(p,.04,.44)),16);
  }
  if(currentPilot==='luca')smooth(P.goggles.position,'y',pm.visorY,16);
  const face=state.expression??expression;
  if(P.expressions){
   P.expressions.win.visible=face!=='loss';
   P.expressions.loss.visible=face==='loss';
   smooth(P.expressions.win.scale,'x',face==='win'?1.20:.84,12);
   for(const {brow,s} of P.brows)smooth(brow.rotation,'z',face==='loss'?s*.26:face==='win'?s*.07:0,12);
  }
  for(const {tail,s} of P.hair??[]){
   smooth(tail.rotation,'x',-flightBlend*(.36+.32*tuck+.24*follow34)+Math.sin(t*8.5+s)*(.045+flightBlend*.069+.028*follow34),14);
   smooth(tail.rotation,'z',.13*s+turn*.18+Math.sin(t*6+s)*(.025+.03*flightBlend),11);
  }
  for (const {shoulder,elbow,s} of P.arms){
    const fix=s===1?handFix:0, inner=turn*s, hand=s>0?1:0;
    const feel=state.combatStyle35?mainStyle35(chosenGear?.main).kick:chosenGear?.main==='gattling'?1.29:chosenGear?.main==='needle'?.79:1;
    const recoil=s===side?feel*((fire?.45:0)+((Number(state.shotEvents)||0)>0?.26:.23*flashClock/.072)):0;
    const hitSide=s===direction?1:.48;
    const celebrate=!eject&&s===1&&Number.isFinite(state.victory)?Math.sin(Math.min(1,Math.max(0,state.victory/.48))*Math.PI*.5):0;
    const fist=currentPilot==='axel'?celebrate:0,wave=currentPilot==='bruno'?celebrate:0;
    smooth(shoulder.rotation,'z',s*(.123+flightBlend*(.49-.31*tuck-.073*slip34-inner*.21+.16*airbrake+.42*airborneSeat+sig.kick*.44*hitSide)-fix*.165)+staggerRock*.44-sideBrace43*.32,21);
    smooth(shoulder.rotation,'x',fix*1.69+flightBlend*(-.05+.10*tuck+inner*.22+sig.look*.20)+recoil+sig.kick*.22*hitSide-fist*1.62-wave*1.27+pm.shoulderX[hand],20);
    smooth(elbow.rotation,'x',-.055+flightBlend*(.45-.30*tuck-.075*slip34-inner*.16+.30*airbrake)+fix*1.505+recoil*.49+sig.kick*.20*hitSide+fist*.67+wave*(.65+.16*Math.sin(t*13))+pm.elbowX[hand],17);
    smooth(elbow.rotation,'z',-s*fix*.34 + flightBlend*s*(-.10+inner*.11)+sig.kick*s*.12+wave*Math.sin(t*13)*.43+pm.elbowZ[hand],16);
  }
  for (const {hip,knee,boot,s} of P.legs){
    const stagger=s*.067*flightBlend*(1-.48*tuck), leadLeg=legTurn*s;
    const latePitch=(sig.pelvis-sig.legs)*1.07;
    const hipX= .60*crouch+flightBlend*(-sig.legs*.18+latePitch+stagger+leadLeg*.17-.10*tuck-.079*follow34+.13*airbrake+.44*airborneSeat);
    const kneeX=-1.04*crouch+flightBlend*(.39-.30*tuck-.055*follow34-stagger*.52+leadLeg*.14+sig.kick*.33+.60*airbrake+.62*airborneSeat);
    const hipZ=s*(.046+.102*flightBlend-.035*tuck+sig.kick*.11)-legTurn*.26-sideBrace43*.28;
    smooth(hip.rotation,'z',hipZ,11);
    smooth(hip.rotation,'x',hipX+pm.hip,12);
    smooth(knee.rotation,'x',kneeX,10.5);
    smooth(boot.rotation,'x',contact*(-hip.rotation.x-knee.rotation.x-cockpit.rotation.x)+flightBlend*(-.16-.10*tuck),17);
    smooth(boot.rotation,'z',-hip.rotation.z*contact+legTurn*.08,18);
  }
  let support=.936;
  // The ankle center is at the actual outsole, not the box bounds of the boot.
  if(contact>1e-4){
    cockpit.position.y=0;
    let h=Infinity;
    for(const {boot} of P.legs){
      const q=boot.localToWorld(tgt.set(0,-.241,0));
      root.worldToLocal(q);h=Math.min(h,q.y);
    }
    support=-h+.001;
  }
  cockpit.position.y=lerp(.936+Math.sin(t*3.1)*.007*flightBlend,support,contact);
  P.tails.forEach((q,j)=>{smooth(q.rotation,'x',-flightBlend*(.37+.32*tuck+.18*follow34)+Math.sin(t*(fly?13:3)+j)*(.05+fly*.12+.02*follow34),15);smooth(q.rotation,'z',Math.sin(t*6+j)*flightBlend*.12,13)});
  for(const q of F.parts){
    const {s,hinge,flap,noz,mouth,flame,fireCore,spoiler,vent}=q,stow=folded&&!activeBrake;
    const flutter=bump?.wing===s?(bump.flutter??0):0;
    smooth(hinge.rotation,'y',s*(stow?-1.02:(diveVisible?-.58:-.08*tuck+.115*airbrake+turn*s*.092*(identity?.wing??1))),12);
    smooth(hinge.rotation,'z',s*(stow?.75:diveVisible?-.105:.039-.11*airbrake)+staggerRock*(s===jetCut?.90:.55)+s*flutter*.84,14);
    smooth(flap.rotation,'x',s*turn*.86*(identity?.wing??1)+(diveVisible?-.30:0)+(boost?.15:0)-.29*airbrake,21);
    smooth(spoiler.rotation,'x',-airbrake*rad(68)*(identity?.brake??1),26);
    const exhaust=lerp(3.02,Math.PI/2+vPitch,ramp(p,.24,.89));
    smooth(noz.rotation,'x',exhaust-cockpit.rotation.x-body.rotation.x,22);
    smooth(noz.rotation,'z',turn*s*.25-s*flutter*.56,23);smooth(vent.rotation,'x',boost||hotVent||hotLevel>.78?-.76:0,20);
    smooth(mouth.scale,'x',1+.39*tuck,24);smooth(mouth.scale,'z',1+.39*tuck,24);
    flame.visible=fireCore.visible=!idle&&p>.13&&(!eject||ejectAge>2.9);
    const pulse=.96+(.06+.027*slip34)*Math.sin(t*(24+10*slip34)*(engine36?.pulse??1)+s)+.023*slip34*Math.sin(t*39+s*1.9);
    const jet=A?.jet;
    flame.scale.y=(take?.72+flightBlend*.22+(state.gridPrime??0)*.42: .91+speedW*.18+1.46*tuck-.47*airbrake+.53*rebound)*pulse*(state.launchDash?1.24:1)*(1-s*turn*.106)*(1-flutter*1.40)*(s===jetCut?.14:1)*(jet?.[2]??1)*(engine36?.power??1)*(state.attackBoost&&!eject&&fly?1.42:state.jetTechnique&&!eject&&fly?1.16:1);
    fireCore.scale.y=flame.scale.y*(1+.27*tuck);
    if(jet){
      flame.scale.x=flame.scale.z=jet[3];fireCore.scale.x=fireCore.scale.z=jet[3];
      flame.material.color.setHex(jet[0]);fireCore.material.color.setHex(jet[1]);
    }else if(chosenGear==null){
      flame.scale.x=flame.scale.z=fireCore.scale.x=fireCore.scale.z=1;
      flame.material.color.setHex(currentFrame==='ostrich'?0xffb06c:currentFrame==='swallow'?0x7cdbff:0x8ee7ff);
      fireCore.material.color.setHex(currentFrame==='ostrich'?0xffead4:currentFrame==='swallow'?0xe9fbff:0xdfedff);
    }
    flame.material.opacity=.69+.20*tuck;fireCore.material.opacity=.85+.12*tuck;
  }
  const shotEvent=eject?0:Number(state.shotEvents)||0;
  if((fire||state.spool>0)&&fly)holdGun=.28;else holdGun=Math.max(0,holdGun-sec);
  if(shotEvent>0&&fly){
   flashClock=.072;deployed=Math.max(deployed,.80);
   G.swivel.rotation.x=Math.max(G.swivel.rotation.x,.72);
  }else flashClock=Math.max(0,flashClock-sec);
  if(!fly){holdGun=0;flashClock=0;}
  // Presentation only: on the racing grid the stowed training gear remains visibly mounted.
  const docked=state.raceDisplay===true;
  const goal=fly&&(fire||holdGun>0)?1:docked?.51:idle&&highlightSlot==='main'&&highlightTime>0?.6:0;
  deployed+=(goal-deployed)*(1-Math.exp(-(goal?28:12)*sec));
  const outward=.355+mount.reach+deployed*.345;
  G.rail.position.x=side*outward;G.rail.position.y=.25-deployed*.016-(currentFrame==='ostrich'&&A?.main===G ? .021:0);G.rail.position.z=.219-deployed*.09;
  G.telescope.position.x=side*(.31+mount.reach);G.telescope.scale.x=side*Math.max(.035,outward-.31-mount.reach);
  G.telescope.visible=deployed>.07;
  smooth(G.swivel.rotation,'x',docked?.31:fly?.20+deployed*.62:0,25);
  if(!idle&&(!docked||state.aimDirection)){
    // This only orients the decorative emitter; collision/projectile rules stay in the flight core.
    const flightRay=state.aimDirection;
    G.swivel.getWorldPosition(origin);
    if(state.aimTarget)tgt.copy(state.aimTarget);
    else if(flightRay)tgt.copy(flightRay).normalize().add(origin);
    else tgt.set(0,Math.sin(vPitch),-Math.cos(vPitch)).transformDirection(root.matrixWorld).add(origin);
    G.swivel.worldToLocal(origin);G.swivel.worldToLocal(tgt);
    tgt.sub(origin).normalize();
    if(tgt.lengthSq()>.0001)desired.setFromUnitVectors(forward,tgt);
  }else desired.identity();
  G.gun.quaternion.slerp(desired,shotEvent>0?1:1-Math.exp(-36*sec));
  const kickBarrel=flashClock/.072,profile35=state.combatStyle35?mainStyle35(chosenGear?.main):null;
  if(shotEvent>0)G.car.position.z=profile35?-.075+.077*profile35.kick:chosenGear?.main==='gattling'?.025:chosenGear?.main==='needle'?-.038:-.005;else smooth(G.car.position,'z',-.075+kickBarrel*.045,35);
  G.flash.visible=flashClock>0;G.flash.scale.setScalar((.95+1.15*kickBarrel)*(profile35?.flash??1));
  G.heat.color.copy(coolColor).lerp(hotColor,ramp(hotLevel,.69,.99));
  G.heat.emissiveIntensity=.78*hotLevel*hotLevel+(hotVent?(.4+.31*Math.sin(t*14)**2):0);
  for(const {steam,puffs,side} of vapor){
   steam.visible=hotVent;
   if(hotVent)puffs.forEach((q,i)=>{
    const k=(t*2.4+i/3+side*.08+1)%1;
    q.position.set(side*k*.12,k*.25,k*.8);
    q.scale.setScalar(.50+k*1.65);q.material.opacity=.28*Math.sin(k*Math.PI);
   });
  }
  if(A){
   const sub=chosenGear.sub;
   smooth(A.sub.lid.rotation,'x',state.sub?(sub==='mine'?1.02:sub==='pulse'?-.11:-.54):0,16);
   smooth(A.sub.lid.rotation,'z',state.sub&&sub==='pulse'?-.27:0,13);
   if(chosenGear.support==='shield')A.support.scale.setScalar(state.deflect?1+.035*Math.sin(t*12)**2:1);
  }
  smooth(F.lid.rotation,'x',state.sub?-.85:0,15);
  const artState={...state,brakeAmount:airbrake,turn,dive:diveVisible,time:t};
  tickPilot41(currentPilot,P,{time:t,idle,fly,turn,boost:tuck,brake:airbrake});
  A?.sub.animate?.(sec,artState);
  A?.support.userData.animate41?.(sec,{...artState,ejectAge:eject?ejectAge:undefined,hit:eject?0:hit});
  for(const part of A?.engine??[])part.userData.animate40?.(sec,artState);
  F.animate?.(sec,artState);G.animate?.(sec,artState);
  abilityFlares?.tick(sec,t,fly&&!eject,Number(state.edge)||0,diveVisible,airbrake);
  drawHighlight(sec,idle);
  prior=mode;
 }
 setPilot(pilotId);setFrame(frameId);if(gear||CRAFT[frameId]?.boostFactor)setGear(gear??defaultGear(frameId));
 abilityFlares=makeAbilityFlares(root,P,F);
 // Keep the costume rig intact. Two-bone IK aligns the model's molded grip with each trophy handle.
 function poseTrophy40(grips,{headX=0,headY=0}={}){
  const vx=new T.Vector3(),vy=new T.Vector3(),vz=new T.Vector3(),sw=new T.Vector3(),local=new T.Vector3();
  const down=new T.Vector3(0,-1,0),worldQ=new T.Quaternion();
  root.updateMatrixWorld(true);
  for(const {shoulder,elbow,s} of P.arms){
   const goal=grips?.[s<0?0:1];if(!goal)continue;
   const b=elbow.position.length(),gripY=currentPilot==='axel'?-.247:currentPilot==='sena'?-.251:currentPilot==='bruno'?-.314:-b*1.092;
   const gripZ=currentPilot==='axel'?- .006:currentPilot==='sena'||currentPilot==='bruno'?- .008:-.012;
   const localGrip=new T.Vector3(0,gripY,gripZ),a=localGrip.length();
   shoulder.getWorldPosition(sw);
   vx.copy(goal).sub(sw);const distance=Math.max(.13,Math.min(b+a-.008,vx.length()));vx.normalize();
   vy.set(s*.72,-.34,.15).applyQuaternion(shoulder.parent.getWorldQuaternion(worldQ));
   vy.addScaledVector(vx,-vy.dot(vx)).normalize();
   const offset=(b*b+distance*distance-a*a)/(2*distance);
   vz.copy(sw).addScaledVector(vx,offset).addScaledVector(vy,Math.sqrt(Math.max(0,b*b-offset*offset)));
   local.copy(vz);shoulder.parent.worldToLocal(local);local.sub(shoulder.position).normalize();
   shoulder.quaternion.setFromUnitVectors(down,local);
   shoulder.updateMatrixWorld(true);
   local.copy(goal);shoulder.worldToLocal(local);local.sub(elbow.position).normalize();
   elbow.quaternion.setFromUnitVectors(localGrip.normalize(),local);
  }
  P.head.rotation.x=headX;P.head.rotation.y=headY;
  root.updateMatrixWorld(true);
 }
 function trophyHands40(){
  root.updateMatrixWorld(true);
  return P.arms.map(({elbow,s})=>elbow.localToWorld(new T.Vector3(0,currentPilot==='axel'?-.247:currentPilot==='sena'?-.251:currentPilot==='bruno'?-.314:-elbow.position.length()*1.092,currentPilot==='axel'?-.006:currentPilot==='bruno'||currentPilot==='sena'?-.008:-.012)));
 }
 function trophyReach40(){
  return Math.min(...P.arms.map(({elbow})=>elbow.position.length()+(currentPilot==='axel'?.247:currentPilot==='sena'?.251:currentPilot==='bruno'?.314:elbow.position.length()*1.092)));
 }
 function trophyShoulders40(){
  root.updateMatrixWorld(true);
  return P.arms.map(({shoulder})=>shoulder.getWorldPosition(new T.Vector3()));
 }
 const getAbilities=()=>abilityFlares.state();
 setSide('right');tick(.12,{time:0});return {root,pilot,pack,setPilot,setFrame,setGear,getGear,setHighlight,setExpression,getPilotId:()=>currentPilot,getFrameId:()=>currentFrame,setSide,tick,getMuzzle,getMuzzleDirection,getPodMuzzle,getExhaustAnchor,getArmorPoint,getWeapon,getMotion,getAbilities,getBattleArt,poseTrophy40,trophyHands40,trophyShoulders40,trophyReach40};
}

let lod;
// Far-field shapes retain the iconic twin airframes, cockpit silhouette, red flight
// suit and Falcon’s swept outline instead of duplicating the costly facial surfaces.
export function makeGhost(tint,frameId='falcon',pilotId='axel',gear){
 if(gear){
  const g=makeGhost(tint,frameId,pilotId),n=stampGhostGear(ART_HELPERS,g,frameId,normalizeGear(gear,frameId));
  batchStatic(n,new Set());return g;
 }
 return makeVariantGhost(frameId,tint,ART_HELPERS,batchStatic,pilotId);
}


// Isolated product display avoids rendering pilot and hangar on a shop's secondary canvas.
export function makeShowcase40({frameId='falcon',gear,slot}={}){
 const root=group(), mount=group(root),h=ART_HELPERS;
 const frame=slot?null:makeAirframe41(mount,frameId,h);
 const g=gear??defaultGear(frameId);
 const previews=[];
 if(slot){
  root.remove(mount);
  if(slot==='main'){const q=equipment32.makeMainEquipment32(h,root,frameId,g.main)??(g.main==='machine'?makeGear(root):makeVariantGear(root,g.main==='needle'?'swallow':'ostrich',h));q.telescope.visible=false;q.flash.visible=false;if(q.animate)previews.push(q.animate);}
  if(slot==='sub'){const q=makeSubEquipment(h,root,frameId,g.sub);if(q.animate)previews.push(q.animate);}
  if(slot==='engine'){const q=makeEngineEquipment(h,root,frameId,g.engine);if(q.userData.animate40)previews.push(q.userData.animate40);}
  if(slot==='support'){const q=makeSupportEquipment(h,root,frameId,g.support);if(q.userData.animate41)previews.push(q.userData.animate41);}
 }else{
  frame.subShell.visible=false;
  const q=equipment32.makeMainEquipment32(h,mount,frameId,g.main)??(g.main==='machine'?makeGear(mount):makeVariantGear(mount,g.main==='needle'?'swallow':'ostrich',h));
  q.flash.visible=false;q.telescope.visible=false;
  makeSubEquipment(h,mount,frameId,g.sub);makeSupportEquipment(h,mount,frameId,g.support);
  for(const p of frame.parts){makeEngineEquipment(h,p.noz,frameId,g.engine,p.mouth);p.flame.visible=p.fireCore.visible=false;}
 }
 const bounds=new T.Box3();root.updateMatrixWorld(true);root.traverseVisible(o=>{if(o.isMesh)bounds.union(new T.Box3().setFromObject(o));});
 const center=bounds.getCenter(new T.Vector3()), radius=bounds.getSize(new T.Vector3()).length()*.50;
 for(const child of root.children)child.position.sub(center);
 return {root,radius,tick(dt,state={}){if(frame)frame.animate?.(dt,{showcase:true,...state});for(const f of previews)f(dt,state);}};
}

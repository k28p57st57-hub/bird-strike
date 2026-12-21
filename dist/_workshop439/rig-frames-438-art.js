// Expansion workshop: six unique visual load paths. X across, Y up, +Z aft.
// Mount datum, emitter and flight controls remain owned by the original rig.
const paint={
 raven:[0x42465b,0x242d42,0x8872b4,0xa1aabc,0xaccbff],
 rosefinch:[0xf3e8e5,0x854658,0xd26988,0xe9bcae,0xffe9c3],
 victoria:[0x6a68a7,0x292a54,0x8e90c2,0xb99b64,0xdce1ff],
 archaeopteryx:[0xd6c2a0,0x2a302f,0xa58658,0x7c8472,0x9cf2d3],
 sociable:[0xd2b47b,0x343f3f,0x688b80,0xb3b7a7,0xffdc8d],
 ribbontail:[0xefead8,0x232e40,0x638278,0xbdab83,0xb6f9f1]
};
const serial={raven:'CV-01',rosefinch:'PL-11',victoria:'PL-28',archaeopteryx:'PW-07',sociable:'UNI-09',ribbontail:'AL-06'};
const polys=(n,rx,ry=rx,phase=.5)=>Array.from({length:n},(_,i)=>{const a=(i+phase)*2*Math.PI/n;return [rx*Math.sin(a),ry*Math.cos(a)];});
// Each station is [span, forward edge, aft edge, height, thickness].
// Independent camber and thickness are retained even in the distant proxy.
function foil(H,parent,s,stations,m,lod){
 const n=lod?4:8,v=[],i=[];
 for(const [x,z0,z1,y,t] of stations)for(let j=0;j<n;j++){
  const a=2*Math.PI*j/n,q=(1-Math.cos(a))*.5;
  v.push(s*x,y+t*Math.sin(a)+.018*Math.sin(Math.PI*q),z0+(z1-z0)*q);
 }
 const tri=(a,b,c)=>s>0?i.push(a,b,c):i.push(a,c,b);
 for(let k=0;k<stations.length-1;k++)for(let j=0;j<n;j++){
  const a=k*n+j,b=k*n+(j+1)%n;tri(a,b,a+n);tri(a+n,b,b+n);
 }
 for(let j=1;j<n-1;j++){tri(0,j+1,j);const a=v.length/3-n;tri(a,a+j,a+j+1);}
 return H.mesh(parent,H.data(v,i),m);
}
const materials=new WeakMap();
function palette(T,id,mono){
 if(!materials.has(T))materials.set(T,new Map());
 const cache=materials.get(T),k=id+':'+mono;
 if(!cache.has(k)){
  const [a,b,c,d,e]=mono?[0xb5bdc6,0x465366,0x8898aa,0xc6cdd2,0xe8f1ff]:paint[id];
  const m=(color,roughness,metalness)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
  cache.set(k,{skin:m(a,.47,.30),base:m(b,.70,.25),wing:m(c,.39,.39),edge:m(d,.33,.49),eye:new T.MeshBasicMaterial({color:e,toneMapped:false,side:T.DoubleSide})});
 }
 return cache.get(k);
}
 const wingData={
  raven:[[0,-.118,.124,0,.052],[.205,-.202,.237,.005,.043],[.408,-.124,.180,.028,.031],[.574,-.005,.123,.040,.020],[.681,.104,.184,.033,.005]],
  rosefinch:[[0,-.094,.090,0,.031],[.127,-.148,.165,.009,.033],[.262,-.110,.241,.008,.023],[.411,-.017,.234,.019,.013],[.469,.067,.173,.038,.003]],
  victoria:[[0,-.145,.149,0,.052],[.154,-.212,.225,.025,.047],[.331,-.177,.327,.039,.035],[.519,-.084,.336,.052,.023],[.584,.027,.278,.061,.010],[.626,.133,.229,.070,.004]],
  archaeopteryx:[[0,-.098,.113,0,.035],[.161,-.151,.144,.009,.031],[.315,-.126,.128,.024,.020],[.526,-.083,.162,.018,.013],[.670,-.018,.133,.019,.004]],
  sociable:[[0,-.113,.122,0,.036],[.143,-.120,.154,0,.035],[.261,-.122,.158,.011,.026],[.416,-.061,.142,.020,.019],[.527,.026,.128,.023,.008]],
  ribbontail:[[0,-.138,.131,0,.025],[.186,-.202,.125,.008,.027],[.366,-.142,.083,.019,.016],[.532,-.066,.122,.042,.010],[.641,.057,.127,.062,.003]]
 };
 const axes={raven:[.158,.356,.313],rosefinch:[.112,.296,.298],victoria:[.189,.371,.290],archaeopteryx:[.147,.326,.314],sociable:[.144,.312,.312],ribbontail:[.121,.305,.275]};
export function buildFrame438(root,id,H,S,{lod=false,mono=false}={}){
 if(!Object.hasOwn(paint,id))return null;
 const {T,group,lat,panel,wing,spindle,stamp}=H,M=palette(T,id,mono);
 const skin=M.skin,base=M.base,wingMat=M.wing,edge=M.edge;
 const N=lod?6:10,b=lod?0:.005;
 const plate=(g,x,y,z,profile,d,m=skin)=>panel(g,profile,d,m,x,y,z,b);
 const body=(x,z,r,m=skin,n=N,p=.8)=>lat(root,r,m,x,0,z,n,p);
 const rod=(g,a,b,r,m=edge)=>spindle(g,a,b,r,m,lod?4:6);
 const lid=group(root,...S.top),subShell=group(lid);
 const detail=(letter,x,y,z)=>{if(!lod)stamp(root,letter,'#f5efe0',.094,.023,x,y,z);};
 const pairs=[],moves=[];
 const spare=[];
 let decalAt=[0,.19,.465];
 switch(id){
 case 'raven':
  body(0,.338,[[.037,.070,.046],[.095,.163,.085],[.235,.200,.122],[.373,.173,.104],[.438,.091,.054]],base);
  plate(root,0,.245,.441,[[-.170,-.125],[-.176,.045],[-.088,.153],[.085,.153],[.172,.045],[.171,-.124],[0,-.168]],.052);
  plate(root,0,.219,.475,[[-.120,-.082],[-.115,.058],[-.059,.121],[.051,.121],[.111,.066],[.103,-.082],[0,-.125]],.022,wingMat);
  for(const s of [-1,1]){
   rod(root,[s*.142,.116,.410],[s*.153,.342,.42],.017);
   if(!lod)for(let j=0;j<3;j++)plate(root,s*.055,.35+j*.022,.482,polys(4,.036,.005),.011,base);
  }
  decalAt=[0,.186,.49];break;
 case 'rosefinch':
  body(0,.296,[[.044,.035,.036],[.091,.104,.067],[.213,.154,.102],[.316,.141,.081],[.376,.089,.048],[.395,.021,.017]],skin);
  plate(root,0,.22,.397,[[0,-.119],[-.083,-.068],[-.096,.029],[-.049,.111],[.049,.111],[.096,.029],[.083,-.068]],.020,wingMat);
  for(const s of [-1,1]){
   body(s*.119,.315,[[.089,.026,.041],[.157,.040,.045],[.245,.029,.043],[.289,.013,.025]],edge,6);
   const tail=group(root,s*.077,.12,.420);tail.rotation.z=s*.11;
   foil(H,tail,s,[[0,-.008,.075,0,.012],[.04,.035,.226,-.016,.012],[.079,.115,.276,-.028,.003]],skin,lod);
   spare.push({g:tail,s,type:'petal'});
  }
  decalAt=[0,.22,.411];break;
 case 'victoria':
  body(0,.322,[[.048,.087,.067],[.118,.202,.116],[.210,.243,.137],[.354,.226,.115],[.452,.163,.079],[.485,.064,.042]],skin,N,.72);
  plate(root,0,.227,.480,[[-.187,-.101],[-.186,.053],[-.131,.162],[.131,.162],[.186,.053],[.187,-.101],[.116,-.143],[-.116,-.143]],.048,base);
  plate(root,0,.235,.510,polys(8,.115,.091),.023,wingMat);
  for(const s of [-1,1]){
   const crown=group(root,s*.087,.328,.416);
   for(let k=0;k<(lod?2:3);k++){
    const n=lod?k*2:k,g=group(crown,s*n*.031,0,0);g.rotation.z=-s*(.27+.185*n);g.rotation.x=-.16-n*.08;
    plate(g,0,.074,0,[[0,-.033],[-.020,.056],[-.022,.119-n*.014],[0,.149-n*.013],[.024,.115-n*.011],[.018,.058]],.026,n===1?edge:wingMat);
   }
   spare.push({g:crown,s,type:'crown'});
  }
  decalAt=[0,.231,.529];break;
 case 'archaeopteryx':
  // Two exposed keels and diagonal ribs leave real negative space.
  for(const s of [-1,1]){
   body(s*.104,.341,[[.031,.025,.046],[.095,.047,.060],[.267,.055,.061],[.386,.045,.050],[.433,.022,.030]],base,6);
   for(let i=0;i<(lod?2:3);i++){
    const y=.13+i*.094;
    rod(root,[s*.092,y,.338],[s*.181,y+.033,.434],.016,edge);
    plate(root,s*.163,y+.019,.431,polys(5,.037,.026),.032);
   }
  }
  plate(root,0,.303,.433,[[-.081,-.050],[-.079,.058],[0,.108],[.079,.058],[.081,-.050],[0,-.093]],.056);
  for(let i=0;i<(lod?2:3);i++)rod(root,[-.093,.105+.086*i,.369],[.093,.105+.086*i,.369],.013,base);
  const tail=group(root,0,.067,.405);
  for(let j=0;j<(lod?3:5);j++){
   const f=j/(lod?2:4);
   plate(tail,0,-.019*f,.04+f*.28,polys(6,.069-.039*f,.038-.016*f),lod?.075:.050,j%2?wingMat:skin);
  }
  spare.push({g:tail,s:1,type:'keel'});
  decalAt=[0,.309,.466];break;
 case 'sociable':
  // Standard sockets on mismatched but structurally cross-braced tooling.
  for(const s of [-1,1]){
   const x=s*.10,z=s===1?.346:.310;
   body(x,z,[[.077,.061,.043],[.122,.081,.090],[s===1?.291:.330,.081,.090],[s===1?.33:.368,.056,.055]],s===1?skin:wingMat,8,.44);
   rod(root,[x+s*.025,.082,z+.04],[x+s*.061,.355,z+.026],.012,edge);
   const cy=s===1?.21:.263;
   plate(root,x,cy,z+.107,[[-.048,-.042],[-.043,.054],[.042,.054],[.052,.031],[.049,-.042]],.036,base);
   if(!lod)for(let j=0;j<2;j++)rod(root,[x-.025,cy+.008+j*.017,z+.133],[x+.025,cy+.008+j*.017,z+.133],.004,edge);
  }
  rod(root,[-.169,.096,.345],[.176,.304,.408],.017,base);
  rod(root,[-.166,.309,.379],[.174,.113,.393],.016,edge);
  plate(root,0,.18,.428,polys(7,.075,.055),.068);
  decalAt=[0,.183,.470];break;
 case 'ribbontail':
  body(0,.291,[[.043,.018,.028],[.099,.089,.058],[.206,.143,.110],[.315,.130,.080],[.397,.068,.041],[.428,.016,.020]],skin);
  body(0,.378,[[.072,.018,.013],[.146,.058,.062],[.248,.074,.062],[.340,.039,.032],[.383,.011,.012]],base,8);
  plate(root,0,.232,.440,[[-.026,-.074],[-.032,.037],[0,.078],[.032,.037],[.026,-.074],[0,-.092]],.014,wingMat);
  for(const s of [-1,1]){
   const tail=group(root,s*.102,.119,.425),tip=group(tail,s*.070,-.005,.223);tail.rotation.z=s*.09;
   foil(H,tail,s,[[0,-.054,.083,0,.020],[.052,.012,.225,-.009,.013],[.108,.077,.279,-.025,.009]],skin,lod);
   foil(H,tip,s,[[0,-.053,.057,-.011,.013],[.051,.013,.257,-.030,.006],[.092,.185,.344,-.059,.003]],skin,lod);
   if(!lod)rod(tail,[0,.002,.026],[s*.077,-.005,.215],.006,edge);
   spare.push({g:tail,tip,s,type:'ribbon'});
  }
  decalAt=[0,.223,.451];break;
 }
 detail(serial[id],...decalAt);
 for(const s of [-1,1]){
   const axis=axes[id];
  const hinge=group(root,s*axis[0],axis[1],axis[2]),flap=group(hinge),spoiler=group(hinge),vent=group(root,s*S.span,.270,.382);
  const mirror=a=>a.map(([x,z])=>[s*x,z]);
  const tpl=wingData[id];
  foil(H,hinge,s,lod?tpl.filter((_,j)=>j!==1):tpl,skin,lod);
  if(id==='raven'){
   for(let j=0;j<(lod?2:3);j++){
    const k=j*.145;
    foil(H,flap,s,[[.10+k,.050,.207,-.013,.023],[.235+k,.128,.260,-.011,.015],[.335+k,.218,.296,.005,.005]],j===0?base:wingMat,lod);
   }
   if(!lod)for(let j=0;j<2;j++)wing(hinge,mirror([[.18+j*.118,-.13+j*.05],[.26+j*.118,-.118+j*.055],[.43+j*.10,.050+j*.033],[.402+j*.101,.051+j*.041]]),.003,edge,0,.052,0,0);
   wing(spoiler,mirror([[.020,.045],[.195,.083],[.256,.015],[.169,-.041],[.041,-.044]]),.017,edge,0,.035,0,0);
  }else if(id==='rosefinch'){
   foil(H,flap,s,[[.056,-.001,.155,-.018,.014],[.204,.063,.262,-.021,.031],[.333,.148,.299,.002,.014],[.402,.227,.274,.016,.002]],wingMat,lod);
   if(!lod)foil(H,hinge,s,[[.024,-.096,.015,.029,.011],[.146,-.105,.058,.040,.014],[.238,-.003,.081,.039,.003]],edge,false);
   wing(spoiler,mirror([[.065,.114],[.117,.169],[.263,.192],[.287,.155],[.183,.117]]),.016,edge,0,.024,0,0);
  }else if(id==='victoria'){
   for(let j=0;j<(lod?2:3);j++){
    const k=.102*j;
    foil(H,flap,s,[[.099+k,.138,.269,.001,.028],[.200+k,.223,.356+.014*j,.015,.021],[.270+k,.269,.378+.015*j,.024,.004]],j===1?edge:wingMat,lod);
   }
   if(!lod)wing(hinge,mirror([[.166,-.135],[.309,-.118],[.48,-.058],[.40,-.041],[.247,-.090]]),.004,edge,0,.062,0,0);
   wing(spoiler,mirror([[.044,.064],[.118,.125],[.260,.150],[.281,.091],[.212,.059]]),.018,base,0,.041,0,0);
  }else if(id==='archaeopteryx'){
   for(let j=0;j<(lod?3:4);j++){
    const k=.127*j, z=.018*j;
    const a=[s*(.083+k),-.022,.031],p=[s*(.211+k),-.012,.294+z];
    rod(flap,a,p,.013,base);
    foil(H,flap,s,[[.114+k,.098,.186,-.007,.015],[.189+k,.158,.296+z,.003,.013],[.250+k,.226,.347+z,.007,.004]],j%2===0?wingMat:edge,lod);
   }
   wing(spoiler,mirror([[.060,-.017],[.135,.031],[.180,.052],[.178,.086],[.045,.066]]),.025,base,0,.031,0,0);
  }else if(id==='sociable'){
   foil(H,flap,s,[[.053,.102,.198,-.023,.018],[.213,.088,.219,-.015,.023],[.352,.107,.208,-.013,.016],[.457,.131,.171,.002,.005]],s===1?wingMat:edge,lod);
   rod(hinge,[s*.043,.042,-.057],[s*.325,.048,.086],.013,base);
   if(!lod){
    rod(hinge,[s*.096,.036,.093],[s*.367,.034,-.005],.009,edge);
    if(s===1)wing(hinge,mirror([[.250,-.111],[.296,-.09],[.427,-.037],[.42,.072],[.311,.067],[.260,.108]]),.010,wingMat,0,.037,0,0);
    else wing(hinge,mirror([[.285,-.098],[.390,-.053],[.453,.017],[.418,.067],[.298,.063]]),.009,edge,0,.039,0,0);
   }
   wing(spoiler,mirror([[.052,.025],[.202,.025],[.208,.079],[.047,.088]]),.022,base,0,.033,0,0);
  }else{
   foil(H,flap,s,[[.063,.032,.119,-.004,.014],[.18,.063,.154,.005,.017],[.362,.059,.158,.021,.009],[.488,.098,.153,.023,.003]],wingMat,lod);
   wing(spoiler,mirror([[.067,-.061],[.236,-.039],[.349,.014],[.315,.031],[.1,-.011]]),.012,edge,0,.025,0,0);
  }
  // The engine stays on the original pivot, and the exhaust on the original mouth.
  const noz=group(root,s*S.span,.162,.405),mouth=group(noz,0,0,.116);
  const r=S.engine, style={
   raven:[6,1.30,.79,.214],rosefinch:[8,.88,.99,.155],victoria:[10,1.17,.95,.186],
   archaeopteryx:[5,1.05,.98,.190],sociable:[6,1.02,.86,.204],ribbontail:[8,1.43,.64,.182]
  }[id], [n,rx,ry,length]=style;
  const zp=group(noz,0,0,.067);
  const barrel=lat(zp,[[-length*.56,r*.76,r*.68],[-length*.26,r*rx,r*ry],[length*.25,r*rx,r*ry],[length*.48,r*.90,r*.75]],base,0,0,0,lod?6:n,.70);
  barrel.rotation.x=Math.PI/2;
  plate(mouth,0,0,.035,polys(lod?5:n,.86*r,.70*r),.020,edge);
  plate(mouth,0,0,.047,polys(lod?5:n,.66*r,.46*r),.008,base);
  if(!lod){
   const shutter=plate(vent,0,0,.13,polys(5,.037,.017),.025,wingMat);shutter.rotation.z=s*.19;
  }
  const fire=(r1,r2,length,color)=>{const m=lat(mouth,[[0,r*r1,r*r2],[length*.46,r*r1*.52,r*r2*.52],[length,.002,.002]],new T.MeshBasicMaterial({color,toneMapped:false}),0,0,.036,lod?4:6);m.rotation.x=Math.PI/2;return m;};
  const flame=fire(.60,.44,.46,paint[id][4]),fireCore=fire(.29,.21,.23,0xf0ffff);
  fireCore.position.z=.056;
  pairs.push({s,noz,mouth,hinge,flap,spoiler,vent,flame,fireCore});
  moves.push(hinge,flap,spoiler,vent);
 }
 const ease=(q,k,n,dt,rate=13)=>{q[k]+=(n-q[k])*(1-Math.exp(-dt*rate));};
 function animate(dt,s){
  const slide=Math.sign(s.slideSign43??s.slideBank43??0),drift=s.airSlide43||s.sliding||s.slideDuration43>0;
  const flex=Math.max(-1,Math.min(1,s.controlX??s.turn??0));
  const idle=s.showcase?Math.sin((s.time??0)*1.2)*.05:0;
  for(const {g,tip,s:sign,type} of spare){
   const pulse=drift&&(!slide||slide===sign);
   ease(g.rotation,'y',-flex*(type==='ribbon'?.22:.10)+idle,dt,type==='ribbon'?7:13);
   ease(g.rotation,'x',type==='crown'?(s.boost?-.32:.06):type==='keel'?(s.boost?-.11:.08):(s.boost?-.08:.05)+idle,dt);
   ease(g.rotation,'z',sign*(type==='crown'?(pulse?-.30:s.boost?.18:-.13):pulse?.28:.04),dt);
   if(tip){ease(tip.rotation,'y',-flex*.31+idle,dt,6);ease(tip.rotation,'x',s.boost?-.09:.07,dt,6);}
  }
  if(s.showcase)for(const {s:sign,hinge} of pairs)ease(hinge.rotation,'z',sign*(.025+idle),dt);
 }
 root.name='438:workshop:'+id;root.userData.frameArchitecture='438:'+id;
 return {parts:pairs,lid,subShell,moving:moves.concat(spare.flatMap(q=>q.tip?[q.g,q.tip]:[q.g])),animate};
}

// Distant racers only: same outline, three materials, no labels, texture uploads,
// articulated submeshes or hidden crown/plate faces. The CPU's behavior is untouched.
export function stampFrame438Lod(root,id,H,S){
 const {group,panel,lat,wing}=H,T=H.T,M=palette(T,id,false);
 const [x,y,z]=axes[id],w=S.armour[0],h=S.top[1]-.08;
 const central={
  raven:[[-.82,-.91],[-1,-.22],[-.86,.46],[-.42,.89],[.42,.89],[.86,.46],[1,-.22],[.82,-.91]],
  rosefinch:[[-.45,-1],[-.79,-.52],[-.91,.14],[-.71,.57],[0,.89],[.71,.57],[.91,.14],[.79,-.52],[.45,-1]],
  victoria:[[-.56,-.99],[-.96,-.66],[-1,.32],[-.61,.78],[.61,.78],[1,.32],[.96,-.66],[.56,-.99]],
  archaeopteryx:[[-.52,-1],[-.70,-.4],[-.66,.65],[0,.92],[.66,.65],[.70,-.4],[.52,-1],[0,-.59]],
  sociable:[[-.89,-.74],[-.9,.54],[-.48,.89],[-.07,.89],[.17,.59],[.87,.50],[1,-.36],[.56,-.91]],
  ribbontail:[[0,-1],[-.62,-.54],[-.88,.03],[-.72,.54],[0,.95],[.72,.54],[.88,.03],[.62,-.54]]
 }[id];
 const scaled=(q,rx,ry)=>q.map(([a,b])=>[a*rx,b*ry]);
 panel(root,scaled(central,w,.54*h),.143,M.skin,0,.225,S.armour[2]-.12,0);
 panel(root,polys(5,w*.53,.071),.057,M.base,0,.227,S.armour[2]-.028,0);
 if(id==='victoria')panel(root,[[-.125,-.05],[-.105,.111],[-.048,.059],[0,.125],[.050,.059],[.105,.111],[.126,-.05]],.028,M.wing,0,.32,.418,0);
 if(id==='archaeopteryx')wing(root,[[-.069,-.034],[-.047,.205],[-.014,.334],[.016,.351],[.043,.185],[.069,-.034]],.028,M.base,0,.055,.406,0);
 for(const s of [-1,1]){
  const g=group(root,s*x,y,z);
  foil(H,g,s,wingData[id].filter((_,j)=>j===0||j===2||j===wingData[id].length-1),M.skin,true);
  const trailing={
   raven:[[.12,.09],[.38,.095],[.65,.163],[.59,.272],[.38,.225],[.29,.262],[.16,.193]],
   rosefinch:[[.065,.06],[.24,.108],[.40,.191],[.35,.277],[.18,.242],[.08,.160]],
   victoria:[[.14,.134],[.33,.159],[.59,.193],[.54,.359],[.45,.386],[.33,.347],[.24,.378],[.15,.274]],
   archaeopteryx:[[.11,.090],[.325,.073],[.655,.131],[.625,.306],[.55,.220],[.459,.323],[.353,.226],[.289,.301],[.212,.203]],
   sociable:[[.052,.084],[.369,.097],[.479,.141],[.411,.186],[.135,.221],[.06,.167]],
   ribbontail:[[.057,.044],[.211,.039],[.479,.103],[.452,.139],[.232,.154],[.063,.125]]
  }[id];
  wing(g,trailing.map(([a,b])=>[s*a,-b]),.016,M.wing,0,-.013,0,0);
  if(id==='ribbontail'||id==='rosefinch'){
   const ribbon=id==='ribbontail';
   wing(root,[[0,.04],[.04,.067],[.182,-.58],[.11,-.615],[.01,-.246]].map(([a,b])=>[s*a,b*(ribbon?1:.45)]),.018,M.skin,s*.09,.10,.430,0);
  }
  const r=S.engine;
  const g2=lat(root,[[0,r*.82,r*.7],[.16,r,r*.82]],M.base,s*S.span,.16,.348,5,.71);g2.rotation.x=Math.PI/2;
 }
 root.name='438:distance:'+id;
}

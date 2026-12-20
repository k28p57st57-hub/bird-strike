// BIRD STRIKE 4.1 — sport props for the fictional league. Geometry and VFX anchors only.
import {GEAR_SLOTS} from './loadouts-25.mjs';
export const GEAR_ART41=GEAR_SLOTS;
const pi=Math.PI,tau=2*pi,limit=(x,a=0,b=1)=>Math.min(b,Math.max(a,Number(x)||0));
const read=(s,k)=>limit(s[k]===true?1:s[k]);
const ease=(current,target,dt,damp=16)=>current+(target-current)*(1-Math.exp(-limit(dt,0,.14)*damp));
const names=(part,key)=>{part.name='anchor41:'+key;return part;};
const matte=(T,c,m=.06)=>new T.MeshStandardMaterial({color:c,roughness:m>.25?.37:.66,metalness:m,side:T.DoubleSide});
const glass=(T,c,opacity=1)=>new T.MeshBasicMaterial({color:c,toneMapped:false,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide});
const accented=[0x829eef,0x57b8d4,0xc99a4d,0xe77d40,0xf2ae57,0x88a3b5,0x9d9ee4,0xba7171,0xd8915c,0x79d8c8,0xdb7c4a,0x9e93d2,0x63d7bb,0xe87f77,0xd99c69,0xf5c154,0x9c95f2];
const idx=(slot,id)=>GEAR_SLOTS[slot].indexOf(id);
const cross=[[-.77,-1],[-1,-.58],[-1,.58],[-.65,1],[.70,1],[1,.54],[1,-.58],[.63,-1]];
const delta=[[-1,-.57],[-.56,.32],[-.12,1],[.18,1],[.61,.29],[1,-.57],[.42,-1],[-.42,-1]];
const shell=[[-.93,-.31],[-.72,.47],[-.28,.91],[.12,1],[.70,.62],[.95,.06],[.73,-.68],[-.55,-1]];
const circ=(n,a,b)=>Array.from({length:n},(_,i)=>[Math.sin(tau*i/n)*a,Math.cos(tau*i/n)*b]);
const scaled=(points,a,b)=>points.map(([x,y])=>[x*a,y*b]);
const cutRing=(n,oX,oY,iX,iY,d)=>{
 const p=[],q=[];
 for(let layer=0;layer<2;layer++)for(let rim=0;rim<2;rim++)for(let j=0;j<n;j++){
  const angle=tau*(j+.5)/n;
  p.push(Math.sin(angle)*(rim?iX:oX),Math.cos(angle)*(rim?iY:oY),(layer-.5)*d);
 }
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  for(const [a,b] of [[0,1],[1,3],[3,2],[2,0]])q.push(a*n+i,a*n+j,b*n+i,b*n+i,a*n+j,b*n+j);
 }
 return [p,q];
};
function drawing(H,i){
 const {T,group,mesh,data,panel,spindle,lat,wing,puff}=H;
 const alloy=matte(T,0x9fb2be,.44), porcelain=matte(T,0xe3e8df,.21), armor=matte(T,0x48566b,.37), dark=matte(T,0x182534,.14), graphite=matte(T,0x303542,.30), accent=matte(T,accented[i],.32), live=glass(T,accented[i]);
 const plate=(p,w,h,d,m,x=0,y=0,z=0,form=cross,v=.0035)=>panel(p,scaled(form,w,h),d,m,x,y,z,v);
 const pin=(p,a,b,r,m=alloy,sides=6)=>spindle(p,a,b,r,m,sides);
 const frame=(p,x,y,z,w,h,d,m,n=10,wall=.23)=>{
  if(!data){return plate(p,w,h,d,m,x,y,z,circ(n,1,1),0);}
  return mesh(p,data(...cutRing(n,w,h,w*(1-wall),h*(1-wall),d)),m,x,y,z);
 };
 const zhi=(p,x,y,rings,m,n=10,sign=-1)=>{const q=lat(p,rings,m,x,y,0,n,.86);q.rotation.x=sign*pi*.5;return q;};
 const shard=(p,coords,d,m,x=0,y=0,z=0)=>wing(p,coords,d,m,x,y,z,.0025);
 const pivot=(p,x=0,y=0,z=0)=>group(p,x,y,z);
 return {T,group,pivot,plate,pin,frame,zhi,shard,puff,alloy,porcelain,armor,dark,graphite,accent,live};
}
const LENGTHS=[.365,.49,.39,.48,.31,.58,.36,.40,.45,.42,.37,.42,.341,.37,.305,.298,.34];
const MAIN_KICK=[.023,.018,.01,.067,.038,.022,.053,.046,.036,.021,.052,.012,.027,.034,.071,.092,.018];
export function main41(H,node,frameId,id){
 const i=idx('main',id);if(i<0)return null;
 const P=drawing(H,i),{T,pivot,plate,pin,frame,zhi,shard,alloy,porcelain,armor,dark,graphite,accent,live}=P,L=LENGTHS[i],m=i===0;
 // Maintain the original rail and aiming transform. The flash follows an explicit moving display anchor.
 const rail=pivot(node,.355,.25,.219),swivel=pivot(rail),gun=pivot(swivel,m?.025:.03,m?-.151:-.14,m?-.17:-.15),car=pivot(gun,0,m?-.013:-.006,-.075);
 const telescope=pivot(node,.31,.25,.219),slide=pin(telescope,[0,0,0],[1,0,0],.018),guide=plate(telescope,.031,.024,.052,armor);
 rail.name='main:'+id;
 pin(car,[0,0,.043],[0,0,-.147],i===6||i===15?.034:.022,graphite,7);
 pin(swivel,[0,.010,0],[.033,-.112,-.104],.017,alloy);pin(swivel,[.033,-.112,-.104],[.026,-.151,-.169],.015,graphite);
 const heat=new T.MeshStandardMaterial({color:0x5d727f,roughness:.42,metalness:.43,emissive:0xef6545,side:T.DoubleSide});
 const sled=pivot(car), moving=[sled], aux=[];
 sled.name='41:oscillating-emitter';
 const act=(p=sled,x=0,y=0,z=0)=>{const o=pivot(p,x,y,z);moving.push(o);aux.push(o);return o;};
 const emit=(p,x,y,r,ry=r,start=.08,end=L,n=8)=>{
  zhi(p,x,y,[[start,r*.95,ry*.96],[start+.03,r,ry],[end-.019,r*.84,ry*.87],[end,r*.86,ry*.88]],heat,n);
  frame(p,x,y,-end+.015,r*1.18,ry*1.18,.035,alloy,n);
 };
 const profile=(p,w,h,d,m,x=0,y=0,z=0,shape=shell)=>plate(p,w,h,d,m,x,y,z,shape);
 const ramp=(p,points,w,m,x=0,y=0,z=0)=>shard(p,points.map(([u,v])=>[u,-v]),w,m,x,y,z);
 let ports=[[0,0]],groups=[sled],rotor=null;
 switch(id){
 case 'machine': {
  profile(gun,.079,.051,.188,armor,0,0,.014,cross);
  profile(gun,.058,.027,.157,porcelain,.012,.031,.003);
  profile(gun,.047,.058,.087,accent,-.056,-.037,.025,cross);
  emit(sled,0,0,.031,.031,.075);break;}
 case 'needle': {
  ramp(gun,[[-.046,.102],[.043,.103],[.044,-.095],[.031,-.175],[-.017,-.224],[-.037,-.113]],.034,dark,0,.009);
  zhi(sled,0,0,[[.068,.038,.024],[.14,.028,.025],[.30,.018,.019],[L,.011,.011]],heat,10);
  profile(sled,.021,.016,.113,accent,0,.017,-.304,delta);
  frame(sled,0,0,-L,.015,.015,.01,porcelain,8,.32);break;}
 case 'gattling': {
  profile(gun,.109,.069,.157,graphite,0,.01,.009,delta);
  profile(gun,.078,.028,.099,porcelain,0,.045,.006);
  const spin=rotor=act();ports=[];
  for(let j=0;j<5;j++){const a=tau*j/5,x=Math.cos(a)*.044,y=Math.sin(a)*.044;ports.push([x,y]);pin(spin,[x,y,-.055],[x,y,-L],.013,heat);}
  frame(spin,0,0,-L+.058,.073,.073,.027,accent,10,.27);
  frame(spin,0,0,-.102,.069,.069,.024,alloy,10,.30);
  frame(spin,0,0,-L,.019,.019,.021,live,8,.33);break;}
 case 'hyena': {
  profile(gun,.090,.055,.117,armor,0,.003,.041,cross);emit(sled,0,0,.023,.025,.095);
  for(const x of [-.047,.047]){
   const h=act(sled,x,.012,-.096);
   zhi(h,0,.006,[[0,.021,.029],[.017,.040,.029],[.17,.027,.022],[.19,.011,.018]],accent,9);
   pin(h,[0,.033,-.017],[0,.025,-.151],.011,live);
   ramp(h,[[-.021,-.071],[.017,-.03],[.024,-.169],[.008,-.267],[-.012,-.147]],.024,porcelain,0,-.012);
  }
  break;}
 case 'twinbee': {
  profile(gun,.085,.058,.104,accent,0,.026,.036,delta);
  ports=[[-.041,0],[.041,0]];groups=ports.map(([x],j)=>{const a=act(car,x);
    pin(car,[x*.80,0,.023],[x,0,-.092],.020,alloy);
    emit(a,0,0,.023,.026,.054,L);profile(a,.032,.039,.134,j?porcelain:graphite,0,.014,-.135,delta);return a;});
  break;}
 case 'longbow': {
  profile(gun,.060,.085,.105,armor,0,.016,.046,delta);
  emit(sled,0,0,.013,.012,.24);
  for(const s of [-1,1]){
   ramp(sled,[[0,-.061],[s*.033,-.037],[s*.066,-.151],[s*.059,-.272],[s*.028,-.545],[s*.018,-.527]],.022,porcelain,0,-.007);
   pin(sled,[s*.055,.011,-.168],[s*.020,.011,-.526],.006,live);
  }
  frame(sled,0,0,-L+.027,.033,.026,.016,graphite,6,.45);break;}
 case 'blaster': {
  profile(gun,.064,.078,.122,armor,0,-.004,.037);
  for(const s of [-1,1])ramp(sled,[[0,-.057],[s*.046,-.096],[s*.123,-.290],[s*.116,-.344],[s*.065,-.317],[s*.018,-.171]],.049,porcelain);
  frame(sled,0,0,-L+.011,.124,.037,.047,accent,8,.28);
  frame(sled,0,0,-L-.009,.083,.022,.008,graphite,8,.48);
  for(let j=-1;j<=1;j++)pin(sled,[j*.044,-.016,-L],[j*.043,.016,-L],.007,heat);
  break;}
 case 'talon': {
  profile(gun,.051,.123,.143,armor,0,.015,.027,delta);
  ports=[[0,-.042],[0,.042]];
  groups=ports.map(([,y],j)=>{const a=act(car,0,y);pin(car,[0,y*.77,.031],[0,y,-.097],.019,alloy);emit(a,0,0,.026,.022,.063);profile(a,.039,.031,.124,j?porcelain:accent,0,0,-.165,delta);return a;});break;}
 case 'harpoon': {
  profile(gun,.077,.057,.118,graphite,0,.005,.028,delta);
  emit(sled,0,0,.017,.024,.16);
  for(const s of [-1,1]){
   ramp(sled,[[s*.04,-.05],[s*.086,-.18],[s*.062,-.276],[s*.027,-.408],[s*.019,-.325]],.025,accent,0,-.018);
   pin(sled,[s*.022,.036,-.13],[s*.018,.019,-.431],.011,alloy);
  }
  profile(sled,.033,.048,.031,porcelain,0,-.007,-.356,delta);break;}
 case 'vector': {
  ramp(gun,[[-.042,.09],[.021,.086],[.067,-.053],[.041,-.125],[-.014,-.156],[-.051,-.036]],.063,dark,0,.011);
  for(const s of [-1,1])pin(sled,[s*.029,.011,-.074],[s*.014,.008,-.382],.013,s>0?porcelain:accent);
  frame(sled,0,0,-L,.028,.020,.091,alloy,4,.25);
  pin(sled,[0,.01,-.12],[0,.01,-.38],.007,live);break;}
 case 'jackhammer': {
  profile(gun,.069,.062,.142,armor,0,.010,.033,cross);
  emit(sled,0,0,.037,.035,.105);
  const piston=act(sled,0,.087,-.138);
  pin(piston,[0,-.005,.089],[0,-.005,-.126],.027,alloy,8);
  frame(piston,0,0,-.08,.048,.026,.044,accent,8,.32);
  for(let j=0;j<4;j++)profile(sled,.083,.051,.014,j===2?porcelain:graphite,0,-.033,-.139-j*.037,cross);
  break;}
 case 'whisper': {
  profile(gun,.049,.049,.157,graphite,0,.016,.030);
  zhi(sled,0,0,[[.075,.035,.029],[.104,.057,.053],[.196,.053,.059],[.356,.044,.044],[L,.037,.031]],dark,12);
  for(const s of [-1,1])pin(sled,[s*.041,.015,-.129],[s*.030,.010,-.369],.008,accent);
  frame(sled,0,0,-L,.038,.033,.014,alloy,10,.52);
  break;}
 case 'scissor': {
  profile(gun,.094,.039,.113,armor,0,.017,.041,delta);
  ports=[[-.068,0],[.068,0]];groups=ports.map(([x],j)=>{const s=Math.sign(x),a=act(car,x);
    pin(car,[x*.29,-.012,.023],[x,-.005,-.147],.025,alloy);
    frame(car,x,0,-.116,.035,.035,.031,accent,6,.26);
    ramp(a,[[0,-.032],[s*.052,-.081],[s*.067,-.165],[s*.033,-.277],[-s*.019,-.245],[-s*.027,-.135]],.032,porcelain);
    emit(a,0,0,.020,.028,.128);pin(a,[s*.023,.004,-.10],[s*.023,.003,-.245],.006,live);return a;});
  break;}
 case 'metronome': {
  profile(gun,.060,.072,.175,armor,0,.015,.003,cross);
  const bolt=act(sled,0,.044,-.112);
  profile(bolt,.061,.023,.159,porcelain,0,0,-.045,cross);
  for(let j=0;j<3;j++){const bead=act(bolt,0,.026,-.026-j*.048);profile(bead,.024,.007,.017,live,0,0,0,cross);}
  emit(sled,0,0,.020,.023,.083);break;}
 case 'thorn': {
  profile(gun,.083,.045,.114,armor,0,.016,.037,delta);
  emit(sled,0,0,.026,.024,.081);
  for(const s of [-1,1])ramp(sled,[[s*.017,-.044],[s*.086,-.054],[s*.096,-.135],[s*.063,-.230],[s*.012,-.287]],.029,s>0?porcelain:accent,0,-.013);
  frame(sled,0,0,-.192,.047,.044,.020,accent,8,.35);break;}
 case 'bulkhead': {
  profile(gun,.114,.066,.156,armor,0,.016,.015,cross);
  zhi(sled,0,0,[[.049,.081,.053],[.095,.105,.068],[.226,.129,.061],[.274,.128,.05]],porcelain,8);
  frame(sled,0,0,-L+.007,.136,.047,.046,accent,8,.28);
  frame(sled,0,0,-L-.013,.088,.025,.015,heat,8,.43);break;}
 case 'squall': {
  profile(gun,.065,.058,.128,armor,0,.008,.014,delta);
  emit(sled,0,0,.023,.021,.070);
  for(const s of [-1,1]){
   const q=act(sled,s*.030,0,-.118);
   ramp(q,[[0,.032],[s*.040,.003],[s*.046,-.132],[s*.017,-.186],[0,-.148]],.040,porcelain);
   for(let j=0;j<3;j++)pin(q,[s*.039,.015,-.03-j*.039],[s*.04,-.016,-.048-j*.039],.004,live);
  }
  break;}
 }
 const flash=pivot(car,0,0,-L),outlets=ports.map(([x,y],k)=>{
  const at=names(pivot(rotor??groups[k]??sled,groups.length>1?0:x,groups.length>1?0:y,-L),'main-'+k);
  const f=pivot(flash,0,0,0);const r=id==='bulkhead'?.068:id==='blaster'?.087:id==='needle'?.014:.026;
  zhi(f,0,0,[[0,r,.47*r],[.026,r*1.12,r*.67],[.068,r*.6,r*.40],[id==='thorn'?.166:.115,.001,.001]],glass(T,id==='whisper'?0xcbd1f3:id==='machine'?0xfff2cc:0xffe3ae,.86),8);
  return {at,f};
 });
 let shots=0,kick=0,phase=0;
 function animate(dt,state){
  const count=Math.max(0,Math.floor(state.shotEvents??0));
  if(count){shots+=count;kick=1;}
  kick*=Math.exp(-dt*(id==='hyena'?11:id==='bulkhead'?12:25));
  sled.position.z=MAIN_KICK[i]*kick;
  if(groups.length>1)groups.forEach((g,j)=>{g.position.z=ease(g.position.z,(j===shots%2||id==='scissor')?MAIN_KICK[i]*kick:0,dt,28);});
  if(id==='gattling'){phase=(phase+dt*(9+48*read(state,'spool'))*(state.fire?1:0.10))%tau;aux[0].rotation.z=phase;}
  if(id==='hyena')aux.forEach((o,j)=>o.rotation.y=ease(o.rotation.y,(j?1:-1)*(state.hyenaCharge41?.32:.19)*kick,dt,24));
  if(id==='jackhammer')aux[0].position.z=-.138+.047*kick*(.65+.35*Math.cos((state.time??0)*81));
  if(id==='metronome'){aux[0].position.z=-.112+.071*kick;for(let j=1;j<aux.length;j++)aux[j].scale.setScalar(j-1===shots%3?1.18:.9);}
  if(id==='squall')aux.forEach((o,j)=>o.rotation.x=ease(o.rotation.x,(j?1:-1)*.32*read(state,'heat'),dt,12));
  const showAny=id==='scissor'||ports.length===1;
  outlets.forEach(({at,f},j)=>{
   const g=groups[j]??sled,[x,y]=ports[j],c=rotor?Math.cos(phase):1,s=rotor?Math.sin(phase):0;
   f.position.set((x*c-y*s)/flash.scale.x,(x*s+y*c)/flash.scale.y,g.position.z/flash.scale.z);
   f.visible=showAny||shots%ports.length===j;
  });
 }
 const muzzleAnchor=(j)=>outlets[j??(ports.length>1?shots%ports.length:0)]?.at??outlets[0].at;
 return {rail,swivel,gun,car,flash,heat,telescope,slide,guide,moving,muzzleZ:-L,animate,anchors:outlets.map(o=>o.at),muzzleAnchor,
  muzzleOffset:()=>{const j=ports.length>1?shots%ports.length:0;return ports[j]??ports[0];}};
}


export function sub41(H,node,frameId,id,spots){
 const i=idx('sub',id);if(i<0)return null;
 const {T,pivot,plate,pin,frame,zhi,shard,puff,alloy,porcelain,armor,dark,graphite,accent,live}=drawing(H,i);
 const tail=['pulse','mine','flashpulse','smoketail','ghost','wakecutter'].includes(id);
 const shell=pivot(node,...(tail?spots.rear:spots.top)),lid=pivot(shell),socket=names(pivot(shell),'sub-front'),rearSocket=names(pivot(shell),'sub-rear');
 shell.name='sub:'+id;lid.name='41:sub-display-hinge';
 let ports=[[0,0,-.13]],back=[0,0,.15],by='x',movement=.24;
 const moving=[],controls=[];
 const actuator=(x=0,y=0,z=0,key='x',amount=.5,axis='rotation')=>{const g=pivot(shell,x,y,z);g.name='41:sub-linkage';moving.push(g);controls.push({g,key,amount,axis,rest:g[axis][key]});return g;};
 const block=(w,h,d,x=0,y=0,z=0,form=cross)=>plate(shell,w,h,d,armor,x,y,z,form);
 const face=(p,x,y,z,w,h,d,m=accent,n=8)=>frame(p,x,y,z,w,h,d,m,n);
 const well=(p,x,y,z,w,h)=>{face(p,x,y,z,w,h,.036,alloy);plate(p,w*.71,h*.69,.009,live,x,y,z+.011,delta);};
 const cup=(p,x,y,end,r,q=r)=>zhi(p,x,y,[[0,r*.86,q*.83],[.029,r,q],[Math.abs(end),r*.73,q*.79]],porcelain,9,Math.sign(end)||1);
 switch(id){
 case 'missile':{
  block(.135,.055,.137,0,.007,.014,cross);
  ports=[[-.074,-.003,-.108],[0,-.003,-.122],[.074,-.003,-.108]];
  ports.forEach(([x,y,z],j)=>{cup(shell,x,y,z+.01,.035);well(shell,x,y,z,.032,.031);
   const flap=actuator(x,.020,z+.031,'x',-1.03);plate(flap,.027,.024,.022,j===1?accent:porcelain,0,0,0,cross);});
  break;}
 case 'pulse':{
  block(.075,.049,.095,0,0,-.037,delta);ports=[[0,.005,.142]];movement=0;
  const rotor=actuator(0,.005,.054,'z',1.88);
  for(let j=0;j<4;j++){const a=j*pi/2;const g=pivot(rotor,Math.sin(a)*.087,Math.cos(a)*.071,.01);g.rotation.z=a;
   plate(g,.040,.035,.049,accent,0,0,0,cross);pin(g,[-.061,-.004,.019],[.061,-.004,.019],.006,live);}
  face(rotor,0,0,.063,.097,.077,.024,alloy,10);
  face(rotor,0,0,.083,.064,.055,.017,live,10);break;}
 case 'mine':{
  block(.131,.044,.128,0,0,.021,delta);ports=[[0,-.03,.174]];back=ports[0];
  for(const s of [-1,1]){const claw=actuator(s*.080,0,.055,'y',s*.81);
   pin(claw,[0,0,-.072],[0,0,.091],.018,porcelain);
   plate(claw,.025,.031,.062,accent,-s*.020,-.009,.104,shellOutline());}
  face(shell,0,-.032,.110,.052,.043,.061,graphite,6);break;}
 case 'jackal': {
  block(.093,.087,.105,0,.017,.02,delta);ports=[[0,-.019,-.156]];
  cup(shell,0,-.019,-.136,.055,.040);well(shell,0,-.019,-.151,.050,.037);
  const scan=actuator(0,.061,-.030,'y',.45);
  plate(scan,.073,.023,.065,porcelain,0,0,-.030,delta);
  face(scan,0,0,-.066,.036,.015,.008,live,6);break;}
 case 'flashpulse': {
  block(.075,.038,.09,0,0,-.016,delta);ports=[[0,.017,.108]];movement=0;
  const leaf=actuator(0,.021,.042,'x',-.64);
  const p=plate(leaf,.145,.126,.027,porcelain,0,0,0,delta);p.rotation.x=pi*.47;
  for(let j=0;j<4;j++){const a=j*pi/2;pin(leaf,[0,.014,0],[Math.cos(a)*.097,.015,Math.sin(a)*.084],.006,live);}
  break;}
 case 'skynet': {
  block(.080,.046,.135,0,0,.018,delta);ports=[[0,.031,.115]];
  for(const s of [-1,1]){
   const arm=actuator(s*.061,.021,.032,'y',s*1.07);arm.rotation.y=-s*.23;controls.at(-1).rest=arm.rotation.y;
   shard(arm,[[0,-.077],[s*.053,-.052],[s*.067,.091],[s*.030,.138],[0,.080]],.026,porcelain);
   for(let j=0;j<3;j++)pin(arm,[s*.025,0,.012+j*.037],[s*.046,.047,.013+j*.037],.006,live);
  }break;}
 case 'wasp': {
  block(.096,.059,.105,0,.003,.016,delta);ports=[[-.106,-.008,-.151],[0,.009,-.17],[.106,-.008,-.151]];
  ports.forEach(([x,y,z],j)=>{const cell=actuator(x*.66,y,.003,'y',(.92-j)*.24);cell.rotation.y=(1-j)*.24;controls.at(-1).rest=cell.rotation.y;
    cup(cell,0,0,z+.010,.036,.043);face(cell,0,0,z,.031,.037,.021,accent,7);
    pin(cell,[-.018,.019,-.104],[.018,.019,-.103],.007,live);
  });break;}
 case 'thunderfall': {
  block(.114,.078,.117,0,.035,.02,cross);ports=[[0,-.154,-.071]];
  const tray=actuator(0,-.037,-.014,'x',.38);tray.rotation.x=.91;controls.at(-1).rest=.91;
  cup(tray,0,0,.136,.085,.042);face(tray,0,0,.141,.080,.043,.022,accent,7);
  pin(tray,[-.047,0,.141],[.047,0,.141],.007,live);break;}
 case 'ramshield': {
  block(.081,.051,.109,0,-.017,.031,delta);ports=[[0,0,-.181]];movement=0;
  const press=actuator(0,.017,-.095,'z',-.061,'position');
  plate(press,.167,.103,.050,armor,0,0,0,delta);
  for(const s of [-1,1]){
    const wing=pivot(press,s*.064,0,-.015);wing.rotation.y=s*.35;
    plate(wing,.097,.087,.042,porcelain,0,0,0,delta);
    pin(wing,[-.043,.037,-.025],[.041,.038,-.025],.008,accent);
  }break;}
 case 'smoketail': {
  block(.076,.047,.116,0,0,-.024,delta);ports=[[-.091,-.009,.127],[.091,-.009,.127]];back=[0,-.009,.136];
  for(const s of [-1,1]){
   const x=s*.085;puff(shell,x,.008,-.023,.048,.037,.107,porcelain,8);
   cup(shell,x,0,.127,.027);face(shell,x,0,.128,.035,.035,.025,graphite,8);
   const flap=actuator(x,.024,.112,'x',.68);plate(flap,.024,.017,.012,accent);
  }break;}
 case 'bunker': {
  block(.108,.044,.132,0,-.015,.021,cross);ports=[[0,.006,-.164]];
  const drawer=actuator(0,0,-.058,'z',-.035,'position');
  cup(drawer,0,.006,-.091,.066,.053);face(drawer,0,.007,-.097,.058,.042,.032,graphite,8);
  for(const s of [-1,1]){pin(shell,[s*.074,-.014,.041],[s*.074,-.013,-.13],.013,accent);
   pin(drawer,[s*.042,-.028,.02],[s*.042,-.027,-.10],.010,alloy);}
  break;}
 case 'ghost': {
  block(.063,.075,.089,0,0,-.005,delta);ports=[[0,.045,.115]];
  const prism=actuator(0,.044,.046,'z',2.0);
  const mesh=plate(prism,.083,.064,.061,accent,0,0,0,delta,.008);mesh.rotation.z=pi/2;
  for(const s of [-1,1]){const fold=actuator(s*.048,.029,.009,'y',s*.90);
   shard(fold,[[0,-.045],[s*.075,-.073],[s*.093,.011],[s*.035,.083],[0,.040]],.017,porcelain);
   pin(fold,[0,0,-.044],[s*.072,.015,-.068],.007,live);}
  break;}
 case 'sidejet': {
  block(.074,.064,.112,0,0,.015,delta);ports=[[-.166,.003,.029],[.166,.003,.029]];
  for(const s of [-1,1]){
   const a=actuator(s*.074,.003,.029,'z',s*.24);
   pin(a,[0,0,0],[s*.090,0,0],.037,porcelain,8);
   const rim=face(a,s*.090,0,0,.041,.039,.035,live,8);rim.rotation.y=pi/2;
   pin(shell,[s*.048,.033,-.027],[s*.085,.034,.06],.010,alloy);
  }break;}
 case 'anchor': {
  block(.098,.077,.14,0,.004,.004,delta);ports=[[0,.004,-.155]];
  cup(shell,0,.004,-.133,.042,.062);well(shell,0,.004,-.145,.036,.040);
  const fork=actuator(0,.041,-.032,'y',.54);
  for(const s of [-1,1]){pin(fork,[s*.012,0,0],[s*.052,.029,-.05],.014,porcelain);
   puff(fork,s*.050,.028,-.055,.016,.016,.015,live,7);}
  break;}
 case 'crossbolt': {
  block(.060,.051,.105,0,-.019,.035,cross);ports=[[0,0,-.212]];
  const slide=actuator(0,0,0,'z',.032,'position');
  for(const s of [-1,1]){pin(slide,[s*.038,0,.045],[s*.031,0,-.189],.012,alloy);
   pin(slide,[0,s*.044,.035],[0,s*.045,-.189],.011,accent);}
  face(shell,0,0,-.195,.043,.042,.030,porcelain,4);
  face(shell,0,0,-.212,.025,.023,.008,live,4);break;}
 case 'deflector': {
  block(.090,.049,.083,0,-.013,.037,delta);ports=[[0,.014,-.121]];movement=0;
  for(const s of [-1,1]){
   const flute=actuator(s*.035,0,-.028,'y',s*.85);
   plate(flute,.073,.087,.018,alloy,s*.030,0,-.046,delta);
   pin(flute,[s*.035,-.061,-.042],[s*.072,.055,-.044],.007,live);
  }
  face(shell,0,.018,-.104,.040,.029,.025,accent,6);break;}
 case 'wakecutter': {
  block(.091,.051,.143,0,0,.022,delta);ports=[[0,-.005,.166]];back=ports[0];
  for(let j=-1;j<=1;j++){
   const reed=actuator(j*.063,.020,.034,'y',j*.64);
   shard(reed,[[-.023,-.067],[.016,-.059],[.042,.133],[.012,.166],[-.019,.089]],.028,j===0?accent:porcelain);
   pin(reed,[0,-.011,-.034],[.019,-.005,.139],.006,live);
  }
  face(shell,0,-.005,.137,.052,.039,.027,dark,7);
  break;}
 }
 // A small secondary faceted outlet makes rear-shot camera effects readable without relocating the logical launch.
 if(['missile','jackal','anchor','wasp','bunker','crossbolt'].includes(id)){
  back=[0,-.016,.128];well(shell,...back,.031,.025);
 }
 if(ports.length===2)socket.position.set(0,...ports[0].slice(1));
 else socket.position.set(...ports[Math.floor(ports.length/2)]);
 rearSocket.position.set(...back);
 const anchors=ports.map((v,j)=>names(pivot(shell,...v),'sub-port-'+j));
 let st=0;
 function animate(dt,state){
  const hit=state.sub&&!state.ejectAge;
  st=ease(st,hit?1:0,dt,hit?22:12);
  for(const c of controls)c.g[c.axis][c.key]=c.rest+c.amount*st;
  lid.rotation[by]=movement*st;
 }
 return {shell,lid,socket,rearSocket,moving:[...moving,...anchors,rearSocket],animate,anchors};
}
const shellOutline=()=>[[-.8,-.77],[-.99,-.1],[-.5,.72],[.42,1],[1,.22],[.66,-.49],[.41,-.77]];

// Profiles are in nozzle-relative dimensions; rotational mechanisms and material faces are authored per family.
const ENGINE41={
 // [-axial extent, width, thickness, next station ...]; +Y is exhaust, opening remains hollow.
 sprinter:[8,[[-.081,.86,.84],[-.057,1.13,1.09],[.006,1.09,1.07],[.028,.91,.89]]],
 feather:[10,[[-.093,1.08,.76],[-.054,1.10,.79],[.005,.88,.75],[.025,.77,.70]]],
 bison:[8,[[-.117,1.02,1.04],[-.084,1.27,1.23],[.018,1.26,1.22],[.045,1.05,1.06]]],
 grim:[8,[[-.128,1.14,1.14],[-.087,1.24,1.28],[-.038,.99,1.04],[.029,.76,.88]]],
 spark:[7,[[-.073,.81,.80],[-.043,.91,.90],[.018,.81,.85],[.029,.71,.73]]],
 cruiser:[12,[[-.155,.71,.72],[-.113,.92,.96],[-.05,1.03,1.03],[.024,.93,.96]]],
 mammoth:[8,[[-.118,1.12,1.13],[-.079,1.39,1.36],[.005,1.31,1.30],[.041,1.11,1.09]]],
 atlas:[9,[[-.11,.95,1.19],[-.075,1.04,1.27],[-.02,.97,1.13],[.022,.91,1.03]]],
 fallline:[8,[[-.114,.72,.98],[-.065,1,.91],[.010,.88,.77],[.037,.74,.60]]],
 redline:[10,[[-.155,.72,.85],[-.087,.96,.86],[-.051,.85,.72],[.025,.73,.65]]],
 ratchet:[8,[[-.103,.92,1.0],[-.063,1.20,1.14],[.016,1.18,1.10],[.031,.95,.91]]],
 shade:[12,[[-.106,1.12,.98],[-.080,1.21,1.12],[.041,1.15,1.05],[.052,1.02,.92]]],
 iris:[10,[[-.097,.77,.77],[-.071,1.11,1.11],[.007,1.20,1.2],[.036,1.08,1.07]]],
 trim:[8,[[-.135,1.20,.68],[-.094,1.20,.79],[.008,1.02,.79],[.032,.83,.59]]],
 widevane:[8,[[-.105,1.11,.71],[-.068,1.21,.89],[.001,1.11,.88],[.027,.90,.74]]],
 torquevane:[8,[[-.107,1.21,1.07],[-.063,1.34,1.14],[.018,1.24,1.12],[.045,1.03,.95]]],
 ramair:[7,[[-.141,1.33,1.11],[-.104,1.43,1.20],[-.044,1.03,.97],[.031,.83,.84]]]
};
export function engine41(H,nozzle,frameId,id,spots,mouth=null){
 const i=idx('engine',id);if(i<0)return null;
 const {T,pivot,plate,pin,frame,puff,shard,alloy,porcelain,armor,dark,graphite,accent,live}=drawing(H,i);
 const y=mouth?.position.y??(frameId==='ostrich'?.35:frameId==='swallow'?.176:frameId==='falcon'?.178:spots.span!=null&&['peacock','hornbill','crane','frigate','shrike'].includes(frameId)?.151:.158);
 const shell=pivot(nozzle,0,y,0);shell.name='engine:'+id;
 const r=spots.engine,n=ENGINE41[id][0],many=[];
 const at=(key,offset=0)=>names(pivot(shell,0,offset,0),key);
 const rim=(p,w,h,d,m,dy=0,n2=n,wall=.25)=>{const q=frame(p,0,dy,0,w,h,d,m,n2,wall);q.rotation.x=pi*.5;return q;};
 // Hollow color-coded sleeve: continuous surface, no fabricated mechanical internals.
 const section=ENGINE41[id][1],last=section.at(-1);
 const vv=[],ii=[];
 for(const [z,x,y] of section)for(let j=0;j<n;j++){const a=tau*(j+.5)/n;vv.push(Math.sin(a)*x*r,z,Math.cos(a)*y*r);}
 for(let a=0;a<section.length-1;a++)for(let j=0;j<n;j++){const x=a*n+j,y=a*n+(j+1)%n;ii.push(x,x+n,y,y,x+n,y+n);}
 if(H.data)H.mesh(shell,H.data(vv,ii),['shade','grim','redline'].includes(id)?graphite:porcelain);
 else H.lat(shell,section.map(([z,w,h])=>[z,w*r,h*r]),porcelain,0,0,0,n);
 rim(shell,last[1]*r,last[2]*r,.031,graphite,last[0]-.002,n,.20);
 rim(shell,last[1]*r*.94,last[2]*r*.94,.014,accent,last[0]+.012,n,.15);
 const exhaust=at('engine-exhaust',last[0]+.005);
 const vane=(a,outline,{width=r,start=0,turn='x',sign=1,tx=0,ty=0,tz=0,shapeMat=accent,th=.018}={})=>{
  const outer=pivot(shell,Math.sin(a)*width+tx,ty,Math.cos(a)*width+tz);outer.rotation.y=a;
  const p=pivot(outer);p.name='41:vane';p.rotation[turn]=start;
  plate(p,1,1,th,shapeMat,0,0,0,outline,.002);
  many.push({p,turn,start,sign});return p;
 };
 switch(id){
 case 'sprinter':
  for(let j=0;j<3;j++)vane(j*tau/3,[[0,-.079],[.023,-.043],[.019,.015],[.004,.042],[-.012,.016]],{start:-.24});
  break;
 case 'feather':
  for(const s of [-1,1]){const p=vane(s*pi/2,[[-.016,-.104],[.046,-.091],[.079,-.024],[.066,.019],[-.012,.030]],{sign:s,start:.15,shapeMat:porcelain});
   pin(p,[.014,-.067,.009],[.041,.013,.011],.007,live);}
  break;
 case 'bison':
  for(let j=0;j<4;j++){const a=j*pi/2,x=Math.sin(a)*r,z=Math.cos(a)*r;
   pin(shell,[x*1.08,-.109,z*1.08],[x*1.31,.032,z*1.31],.018,armor);}
  rim(shell,1.20*r,1.19*r,.031,accent,-.067,8,.17);break;
 case 'grim':
  for(let j=0;j<3;j++)vane(j*tau/3,[[-.023,-.126],[.031,-.118],[.047,-.086],[.008,-.040],[-.024,-.064]],{width:r*1.13,start:.12,shapeMat:dark});
  rim(shell,r*.76,r*.86,.041,alloy,.002,8,.17);break;
 case 'spark':
  for(let j=0;j<3;j++){const a=j*tau/3,x=Math.sin(a)*r*.98,z=Math.cos(a)*r*.98;
   pin(shell,[x,-.086,z],[x,.019,z],.026,accent,7);
   const seg=pivot(shell,x,.02,z);seg.name='41:chamber';plate(seg,.018,.018,.010,live).rotation.x=pi/2;}
  break;
 case 'cruiser':
  for(let j=0;j<4;j++){const a=j*tau/4,x=Math.sin(a)*r*.99,z=Math.cos(a)*r*.99;pin(shell,[x,-.118,z],[x,.019,z],.007,accent);}
  rim(shell,.92*r,.95*r,.019,armor,-.071,12,.18);break;
 case 'mammoth':
  for(let j=0;j<4;j++){const a=(j+.5)*tau/4,x=Math.sin(a)*r,z=Math.cos(a)*r;
   pin(shell,[x*1.11,-.13,z*1.11],[x*1.46,-.026,z*1.46],.022,armor);
   pin(shell,[x*1.46,-.026,z*1.46],[x*1.26,.037,z*1.26],.017,accent);}
  rim(shell,1.41*r,1.34*r,.026,alloy,-.038,8,.15);break;
 case 'atlas':
  for(const s of [-1,1]){const p=vane(s*pi/2,[[-.023,-.106],[.031,-.092],[.051,.009],[.036,.057],[0,.045]],{start:-.19,sign:s,th:.023});
   pin(p,[.017,-.065,.013],[.029,.022,.013],.011,alloy);}
  rim(shell,.94*r,1.09*r,.026,graphite,-.036,9,.18);break;
 case 'fallline':
  vane(0,[[-.035,-.068],[.027,-.079],[.058,-.027],[.019,.070],[-.022,.027]],{start:-.24,th:.018});
  vane(pi,[[-.023,-.093],[.019,-.089],[.048,-.014],[.014,.051],[-.015,.023]],{start:.15,th:.016});break;
 case 'redline':
  for(const s of [-1,1]){const p=pivot(shell,s*r*.71,-.064,0);p.rotation.y=s*pi/2;
   plate(p,.038,.094,.023,accent,0,0,0,delta);pin(p,[0,-.060,.016],[0,.067,.017],.006,live);}
  break;
 case 'ratchet':
  for(let j=0;j<3;j++){const a=j*tau/3;vane(a,[[-.029,-.097],[.029,-.099],[.035,.002],[.008,.041],[-.028,.004]],{start:-.14,shapeMat:armor});
   const x=Math.sin(a)*r*1.23,z=Math.cos(a)*r*1.23;pin(shell,[x,-.063,z],[x,.018,z],.008,live);}
  break;
 case 'shade':
  rim(shell,1.16*r,1.05*r,.032,dark,.024,12,.19);
  rim(shell,.83*r,.78*r,.010,live,.002,9,.15);
  for(const s of [-1,1])pin(shell,[s*r*.94,-.096,0],[s*r*1.13,.005,0],.014,graphite);
  break;
 case 'iris':
  for(let j=0;j<5;j++)vane(j*tau/5,[[.003,-.035],[.043,-.033],[.045,.007],[.008,.046],[-.026,.025]],{start:-.43,ty:.022,th:.011});
  break;
 case 'trim':
  for(const s of [-1,1])vane(s*pi/2,[[-.024,-.139],[.019,-.125],[.032,-.060],[.012,.045],[-.013,.026]],{start:.09,sign:s,shapeMat:alloy});
  rim(shell,r*.95,r*.72,.025,accent,-.03,8,.2);break;
 case 'widevane':
  for(const s of [-1,1])vane(s*pi/2,[[-.030,-.110],[.062,-.096],[.076,.048],[.030,.062],[-.023,.014]],{start:.13,sign:s,th:.016});
  break;
 case 'torquevane':
  for(const s of [-1,1]){const p=vane(s*pi/2,[[-.037,-.090],[.040,-.088],[.056,.010],[.038,.069],[-.028,.047]],{start:-.14,sign:s,th:.027,shapeMat:graphite});
   pin(p,[.014,-.073,.020],[.020,.049,.021],.013,accent);}
  break;
 case 'ramair':
  rim(shell,1.38*r,1.12*r,.036,accent,-.114,7,.27);
  for(let j=0;j<3;j++)vane((j+.5)*tau/3,[[-.023,-.132],[.045,-.113],[.036,-.045],[.013,-.025],[-.017,-.063]],{width:r*1.18,start:.20,shapeMat:alloy});
  break;
 }
 function animate(dt,s){
  const br=read(s,'brakeAmount'),roll=read(s,'rollAmount'),boost=read(s,'boost'),turn=limit(s.turn,-1,1),pitch=Number(s.velocityPitch)||0,h=read(s,'heat');
  for(const d of many){
   const goal={
    sprinter:.48*boost,feather:.65*turn*d.sign,grim:.50*read(s,'speed'),
    atlas:.58*Math.max(0,pitch)-.32*br,fallline:.46*read(s,'dive')+.21*br,
    ratchet:.53*Math.max(read(s,'spool'),h),iris:.43*boost+.42*roll,trim:.23*turn*d.sign,
    widevane:.62*roll+.14*turn*d.sign,torquevane:-.61*br,ramair:.50*read(s,'speed')
   }[id]??0;
   d.p.rotation[d.turn]=ease(d.p.rotation[d.turn],d.start+goal,dt,21);
  }
 }
 shell.userData.animate40=animate;
 shell.userData.partAnchor41=exhaust;
 return shell;
}

export function support41(H,node,frameId,id,spots){
 const i=idx('support',id);if(i<0)return null;
 const {T,pivot,plate,pin,frame,zhi,shard,puff,alloy,porcelain,armor,dark,graphite,accent,live}=drawing(H,i);
 const root=pivot(node,...spots.support);root.name='support:'+id;
 const shell=pivot(root),seq=[];
 const focus=names(pivot(root,0,0,.093),'support-indicator');
 // Two hidden-side contact rails are shared; visible equipment volumes are not.
 for(const s of [-1,1])pin(shell,[s*.039,-.021,-.061],[s*.043,-.021,.043],.008,graphite);
 const focusAt=(x,y,z)=>focus.position.set(x,y,z);
 const move=(axis,key,amount,state,p=shell,x=0,y=0,z=0)=>{
  const o=pivot(p,x,y,z);o.name='41:support-linkage';seq.push({o,axis,key,amount,state,rest:o[axis][key]});return o;};
 const band=(p,x,y,z,w,h,d,m=accent,n=10)=>frame(p,x,y,z,w,h,d,m,n,.24);
 const mark=(p,x,y,z,w,h,d=.007)=>plate(p,w,h,d,live,x,y,z,delta,.001);
 switch(id){
 case 'tank':{
  for(const s of [-1,1]){
   const x=s*.052;zhi(shell,x,0,[[-.077,.025,.027],[-.055,.039,.042],[.070,.041,.041],[.103,.028,.032]],porcelain,10,1);
   band(shell,x,0,.026,.044,.046,.025,graphite,10);
   pin(shell,[x,.035,.078],[x,.035,-.036],.008,accent);
  }
  const meter=move('scale','y',-.7,s=>Number.isFinite(s.boostEnergy)?1-read(s,'boostEnergy'):undefined,shell,0,.011,.101);seq.at(-1).rest=1;
  mark(meter,0,0,0,.017,.035);focusAt(0,.013,.112);break;}
 case 'shield':{
  const cover=move('position','z',.025,s=>read(s,'deflect'),shell,0,0,.035);
  plate(cover,.131,.079,.037,armor,0,0,0,delta);plate(cover,.106,.055,.021,porcelain,0,.01,.032,delta);
  band(cover,0,.008,.046,.046,.029,.012,accent,8);mark(cover,0,.005,.051,.018,.013);break;}
 case 'gyro':{
  const roll=s=>read(s,'rollAmount')*.95+read(s,'brakeAmount')*.28;
  const ring=move('rotation','z',1.10,roll,shell,0,.001,.040),inner=move('rotation','y',1.20,roll,ring,0,0,0);
  band(ring,0,0,0,.094,.082,.020,alloy,12);band(inner,0,0,.007,.063,.057,.016,accent,11);
  puff(inner,0,0,.021,.028,.028,.023,live,8);break;}
 case 'reaper':{
  plate(shell,.080,.060,.104,graphite,0,0,.019,delta);
  const cell=move('position','z',.039,s=>read(s,'repairActive41'),shell,0,0,.086);
  plate(cell,.044,.035,.057,porcelain,0,0,0,delta);
  for(const t of [-1,1])pin(cell,[t*.019,-.016,.029],[t*.019,.022,.029],.005,live);
  focusAt(0,0,.120);break;}
 case 'quickvalve':{
  plate(shell,.066,.048,.082,armor,0,0,.003,delta);
  for(const s of [-1,1])pin(shell,[s*.058,-.026,-.063],[s*.060,-.021,.055],.019,alloy,8);
  const stem=move('rotation','z',.94,s=>Math.abs(limit(s.velocityPitch,-1,1)),shell,0,0,.055);
  band(stem,0,0,.014,.049,.049,.020,accent,7);
  pin(stem,[-.035,-.006,.021],[.039,.015,.021],.009,live);break;}
 case 'airintake':{
  zhi(shell,0,0,[[-.072,.090,.062],[-.051,.110,.064],[.035,.068,.043],[.078,.050,.034]],porcelain,8,1);
  band(shell,0,0,-.078,.108,.060,.017,armor,8);
  const gate=move('rotation','x',.48,s=>read(s,'boost'),shell,0,0,-.078);
  for(let j=-1;j<=1;j++)pin(gate,[-.065,j*.025,0],[.065,j*.025,0],.007,j?alloy:live);
  focusAt(0,0,-.080);break;}
 case 'submagazine':{
  plate(shell,.111,.055,.114,graphite,0,0,.004,cross);
  for(let j=-1;j<=1;j++)pin(shell,[j*.055,-.004,-.083],[j*.055,-.004,.087],.023,j===0?accent:porcelain,8);
  const slide=move('position','z',-.044,s=>read(s,'sub'),shell,0,.035,.071);
  pin(slide,[-.087,0,0],[.087,0,0],.012,alloy);mark(slide,0,.008,.018,.021,.016);break;}
 case 'altimeter':{
  plate(shell,.051,.092,.074,alloy,0,.015,.015,delta);
  pin(shell,[0,.046,.055],[0,.114,.074],.013,armor);
  band(shell,0,.113,.084,.041,.020,.019,accent,8);
  mark(shell,0,.112,.094,.023,.011);
  for(let j=0;j<4;j++)mark(shell,0,-.041+j*.025,.061,.012+.004*j,.005);
  focusAt(0,.113,.089);break;}
 case 'impactguard':{
  for(const s of [-1,1]){
   const beam=move('position','x',-s*.018,t=>Math.max(read(t,'contact41'),read(t,'hit')*.65),shell,s*.068,0,.014);
   pin(beam,[0,-.031,-.076],[s*.045,-.008,.015],.017,graphite);
   pin(beam,[s*.045,-.008,.015],[.005,.043,.091],.018,armor);
   plate(beam,.032,.031,.029,accent,s*.040,-.008,.018,delta);
  }break;}
 case 'quickcooler':{
  plate(shell,.102,.066,.102,armor,0,0,.014,cross);
  band(shell,0,0,.071,.068,.047,.025,accent,8);
  for(const s of [-1,1]){
   const latch=move('rotation','y',s*.74,q=>q.overheat>0?1:read(q,'heat')*.42,shell,s*.063,0,.073);
   plate(latch,.041,.046,.023,porcelain,0,0,0,delta);mark(latch,s*.013,0,-.011,.013,.023);
  }break;}
 case 'heatsink':{
  plate(shell,.058,.064,.094,alloy,0,0,.016,cross);
  for(let j=0;j<5;j++){
   const w=.058+Math.sin(j/4*pi)*.053;
   plate(shell,w,.009,.130+j*.004,j%2?graphite:accent,0,-.044+j*.023,.030,delta,.002);
  }
  const heat=move('scale','x',.72,s=>read(s,'heat'),shell,0,.050,.104);seq.at(-1).rest=1;mark(heat,0,0,0,.022,.009);break;}
 case 'jammer':{
  plate(shell,.078,.046,.069,graphite,0,.005,.021,delta);
  const antenna=move('rotation','y',.68,s=>read(s,'jamActive41'),shell,0,.022,.053);
  for(const s of [-1,1]){pin(antenna,[s*.027,-.006,0],[s*.098,.091,.010],.008,accent);
   puff(antenna,s*.098,.091,.013,.014,.017,.014,live,6);}
  for(let j=0;j<3;j++)pin(antenna,[-.043-j*.014,.039+j*.023,.017],[.043+j*.014,.039+j*.023,.017],.005,alloy);
  break;}
 case 'turnbrace':{
  plate(shell,.061,.038,.090,armor,0,-.010,.020,delta);
  for(const s of [-1,1]){
   const a=move('rotation','y',s*.44,t=>read(t,'brakeAmount')*(.52+.48*Math.abs(limit(t.turn,-1,1))),shell,s*.029,.008,-.045);
   pin(a,[0,0,0],[s*.074,.014,.118],.012,alloy);pin(a,[s*.074,.014,.118],[s*.089,-.028,.071],.011,accent);
   band(a,s*.075,.013,.116,.020,.018,.012,live,6);
  }break;}
 case 'resonance':{
  plate(shell,.098,.060,.081,graphite,0,.005,.015,cross);
  for(const s of [-1,1])pin(shell,[s*.064,-.049,.018],[s*.064,.041,.072],.012,alloy);
  for(let j=0;j<3;j++){
   const p=move('position','z',-.014*(j+1),s=>read(s,'hit'),shell,0,0,.051+j*.022);
   plate(p,.085-j*.010,.052-j*.006,.009,j===1?accent:porcelain,0,0,0,delta,.002);
  }break;}
 case 'targetrelay':{
  plate(shell,.067,.054,.083,graphite,0,.011,.008,delta);
  const scan=move('rotation','y',.40,s=>read(s,'lock41'),shell,0,.035,.031);
  for(const s of [-1,1]){pin(scan,[0,-.009,0],[s*.065,.025,.039],.010,alloy);
   puff(scan,s*.067,.029,.047,.031,.023,.024,porcelain,8);mark(scan,s*.072,.031,.067,.015,.010);}
  break;}
 case 'lamella':{
  for(let j=0;j<4;j++){
   const flap=move('rotation','x',.10*(4-j),s=>read(s,'blastHit41'),shell,0,-.045+j*.029,.032+j*.018);
   plate(flap,.116-j*.009,.023,.057,j%2?graphite:porcelain,0,0,0,delta);
   pin(flap,[-.069,0,.031],[.069,0,.031],.005,accent);
  }break;}
 case 'sealduct':{
  const pipe=H.tube??((parent,points,r,mat)=>pin(parent,points[0],points.at(-1),r,mat,8));
  for(const s of [-1,1])pipe(shell,[[s*.033,.025,-.052],[s*.080,.014,-.024],[s*.094,-.008,.029],[s*.046,-.013,.099]],.022,porcelain,7,6);
  band(shell,0,.008,.110,.065,.041,.031,armor,8);
  const signal=move('scale','y',.58,s=>read(s,'boost')*read(s,'heat'),shell,0,.010,.129);seq.at(-1).rest=1;mark(signal,0,0,0,.029,.014);
  focusAt(0,.010,.129);break;}
 }
 root.userData.partAnchor41=focus;
 root.userData.animate41=(dt,s)=>{
  // Unknown signals default inactive rather than falsely implying a triggered gameplay ability.
  for(const q of seq){if(q.state(s)!==undefined)q.o[q.axis][q.key]=ease(q.o[q.axis][q.key],q.rest+q.amount*limit(q.state(s)),dt,17);}
 };
 return root;
}

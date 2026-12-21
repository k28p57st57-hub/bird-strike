// Individually shaped fictional league attachments. Rendering only.
import {frameNozzle32} from './rig-airframes-32.js';
const COAL=0x202c3d,SHELL=0xe2e7e1,SILVER=0x9baab9;
const MAT=(T,color,m=.16)=>new T.MeshStandardMaterial({color,roughness:m>.32?.36:.57,metalness:m,side:T.DoubleSide});
const GLOW=(T,color,o=1)=>new T.MeshBasicMaterial({color,transparent:o<1,opacity:o,toneMapped:false,depthWrite:o===1,side:T.DoubleSide});
const colors=[0x9caaff,0xef71ad,0x77b4d7,0xf3b75a,0xf4d48a,0xf97751,0xee4156,0xe34d78,0xbf99f0,0x7fe5e9];
const circle=(n,rx,ry=rx)=>Array.from({length:n},(_,i)=>{let a=2*Math.PI*i/n;return [Math.sin(a)*rx,Math.cos(a)*ry]});
const PROFILE = {
 hyena:['HY',.027,.48,.091,0,[[-1,-.45],[-.91,.54],[-.56,.84],[.73,.63],[1,-.22],[.47,-.78],[-.86,-.72]]],
 twinbee:['TB',.015,.31,.079,1,[[-1,-.59],[-1,.46],[-.68,.8],[.67,.8],[1,.44],[1,-.54],[.47,-.38],[0,-.69],[-.40,-.38]]],
 longbow:['LB',.019,.58,.069,2,[[-1,-.19],[-.86,.59],[-.47,.95],[.47,.95],[.80,.63],[1,.17],[.66,-.29],[.46,-.59],[-.57,-.69]]],
 blaster:['BL',.067,.36,.124,3,[[-1,-.51],[-.91,.58],[-.55,.79],[.55,.79],[.94,.55],[1,-.49],[.83,-.72],[-.87,-.72]]],
 talon:['TA',.025,.40,.082,4,[[-.63,-.74],[-.86,-.22],[-.62,.70],[0,.87],[.67,.67],[.88,.09],[.54,-.72],[0,-.89]]],
 harpoon:['HP',.018,.45,.074,5,[[-1,-.12],[-.62,.60],[.05,.88],[.67,.59],[1,-.12],[.55,-.37],[.28,-.79],[-.35,-.73]]],
 vector:['VT',.019,.42,.056,6,[[-.97,-.13],[-.64,.63],[-.13,.86],[.51,.71],[.98,.15],[.39,-.63],[-.48,-.72]]],
 jackhammer:['JH',.04,.37,.1,7,[[-1,-.37],[-.91,.49],[-.70,.80],[.65,.80],[.94,.47],[1,-.41],[.58,-.87],[-.50,-.85]]],
 whisper:['WH',.036,.42,.059,8,[[-.88,-.50],[-.93,.26],[-.55,.67],[.53,.72],[.94,.39],[.88,-.49],[0,-.63]]],
};
const PODS={jackal:[0,'JK'],flashpulse:[1,'FP'],skynet:[2,'SN'],wasp:[3,'WP'],thunderfall:[4,'TF'],ramshield:[5,'RS'],smoketail:[6,'ST'],bunker:[7,'BK'],ghost:[8,'GH']};
const ENGINES={grim:[0,1.02,1.07],spark:[1,.83,.97],cruiser:[2,1.02,.86],mammoth:[3,1.27,1.14],atlas:[4,1.12,1.27],fallline:[5,.91,1.08],redline:[6,.88,1.33],ratchet:[7,1.15,.96],shade:[8,.96,.60]};
const SUPPORT={reaper:[0,'RP'],quickvalve:[1,'QV'],airintake:[2,'AI'],submagazine:[3,'SM'],altimeter:[4,'AL'],impactguard:[5,'IG'],quickcooler:[6,'QC'],heatsink:[7,'HS'],jammer:[8,'JM'],gyro:[9,'GY']};
export const GEAR_ART32=Object.freeze({main:Object.keys(PROFILE),sub:Object.keys(PODS),engine:Object.keys(ENGINES),support:Object.keys(SUPPORT)});
const shape=(ps,X,Y)=>ps.map(([x,y])=>[x*X,y*Y]);
const skew=[[-.95,-.54],[-.76,.48],[-.40,.72],[.63,.71],[.93,.31],[.90,-.50],[.15,-.72],[-.67,-.68]];
export function makeMainEquipment32(H,node,frame,id){
 if(!Object.hasOwn(PROFILE,id))return null;
 const {T,group,panel,lat,spindle,puff,stamp}=H, [tag,r,L,w,a,body]=PROFILE[id];
 const coal=MAT(T,COAL),skin=MAT(T,SHELL),edge=MAT(T,colors[a],.44),metal=MAT(T,SILVER,.44);
 const heat=new T.MeshStandardMaterial({color:0x5d727f,roughness:.42,metalness:.23,emissive:0xe65341});
 const rail=group(node,.355,.25,.219),swivel=group(rail),gun=group(swivel,.03,-.14,-.15),car=group(gun,0,-.006,-.075),barrel=group(car);
 rail.name='main:'+id;barrel.name='銃身アクション';
 const telescope=group(node,.31,.25,.219),slide=spindle(telescope,[0,0,0],[1,0,0],.019,metal,7),guide=puff(telescope,0,0,0,.036,.027,.026,coal,7);
 spindle(swivel,[0,.023,.01],[.047,-.103,-.032],.023,coal,7);spindle(swivel,[.047,-.103,-.032],[.029,-.151,-.151],.019,metal,8);
 panel(gun,shape(body,w,.087),.215,coal,0,0,.021,.012);panel(gun,shape(body,w*.81,.066),.159,skin,0,.008,-.022,.006);panel(gun,shape(body,w*.67,.04),.015,edge,0,.019,-.114,.003);
 stamp(gun,tag,'#e7e6db',.052,.023,-w*.42,-.018,.139);
 const rod=(x,y,z,end,rad,mat=heat,n=8)=>spindle(barrel,[x,y,z],[x,y,end],rad,mat,n);
 const ring=(z,x,y,rx,ry,depth,mat)=>panel(barrel,circle(id==='blaster'?6:10,rx,ry),depth,mat,x,y,z,.004);
 if(id==='twinbee'||id==='talon'){
  const twin=id==='twinbee';
  for(const s of [-1,1]){
   const x=twin?s*.035:0,y=twin?0:s*.034;
   rod(x,y,-.052,-L,twin?.021:.028);ring(-L+.032,x,y,twin?.026:.037,twin?.028:.034,.036,s<0?edge:metal);ring(-L-.003,x,y,.015,.017,.007,coal);
  }
  spindle(gun,[0,-.041,.028],[0,-.061,-.116],.024,edge,7);
 }else if(id==='longbow'){
  for(const s of [-1,1]){panel(barrel,[[-.014,-.026],[.012,-.018],[.016,.031],[-.011,.043]],L-.048,metal,s*.027,0,-.276,.006);rod(s*.029,.021,-.086,-L,.008,edge);}
  ring(-L+.014,0,0,.049,.033,.017,coal);ring(-L-.003,0,0,.013,.012,.008,metal);
 }else if(id==='blaster'){
  rod(0,0,-.075,-L+.030,r,metal,6);ring(-L+.015,0,0,r*1.26,r*.73,.048,coal);ring(-L-.010,0,0,r*.96,r*.51,.016,edge);
  for(let j=0;j<3;j++)ring(-L-.018,(j-1)*.037,0,.014,.015,.009,coal);
 }else if(id==='jackhammer'){
  rod(0,0,-.045,-L,.034);for(const s of [-1,1])rod(s*.052,-.004,-.087,-L+.023,.013,metal);
  for(let j=0;j<5;j++)ring(-.109-j*.047,0,0,.057,.046,.015,j%2?edge:coal);
  ring(-L-.007,0,0,.037,.031,.012,metal);
 }else{
  rod(0,0,-.052,-L,r);ring(-L+.035,0,0,id==='whisper'?r*1.40:r*1.26,r*1.13,id==='whisper'?.11:.054,coal);ring(-L-.003,0,0,r*.65,r*.65,.006,metal);
  if(id==='hyena'){for(const s of [-1,1])rod(s*.025,-.018,-.106,-L+.045,.009,metal);for(const z of [-.14,-.238,-.319])ring(z,0,0,r*1.42,r*1.18,.018,edge);}
  if(id==='harpoon')for(const s of [-1,1])panel(barrel,[[0,0],[s*.078,-.016],[s*.045,.018],[s*.016,.032]],.038,edge,0,.002,-L+.11,.004);
  if(id==='vector'){panel(gun,[[-.026,-.010],[.028,-.011],[.015,.009],[-.018,.025]],.27,edge,0,.027,-.148,.005);rod(0,-.022,-.075,-L+.04,.009,metal);}
  if(id==='whisper')for(let j=0;j<6;j++)ring(-L+.035+j*.023,0,0,r*1.27,r*1.13,.010,j%2?coal:edge);
 }
 const flash=lat(car,[[0,r*.68,r*.68],[.03,r*1.15,r*1.12],[.082,r*.6,r*.68],[id==='whisper'?.08:.142,.001,.001]],GLOW(T,id==='whisper'?0xbac0f9:0xffe9b3,.87),0,0,-L,8);flash.rotation.x=-Math.PI/2;
 let count=0,kick=0;
 function animate(dt,state){if((state.shotEvents??0)>0){count+=Number(state.shotEvents)||1;kick=1;}kick*=Math.exp(-dt*(id==='hyena'?12:25));
  barrel.position.z=(id==='hyena'?.084:id==='jackhammer'?.051:.026)*kick+(id==='jackhammer'&&state.fire?(.5+.5*Math.sin(state.time*84))*.037:0);
  if(id==='twinbee'&&flash.visible)flash.position.x=count%2?.035:-.035;
  if(id==='talon'&&flash.visible)flash.position.y=count%2?.034:-.034;
 }
 return {rail,swivel,gun,car,flash,heat,telescope,slide,guide,muzzleZ:-L,animate,moving:[barrel],
  muzzleOffsets:id==='twinbee'?[[-.035,0],[.035,0]]:id==='talon'?[[0,-.034],[0,.034]]:null,muzzleOffset:()=>[flash.position.x,flash.position.y]};
}
export function sub32(H,node,frame,id,spots){
 if(!Object.hasOwn(PODS,id))return null;
 const {T,group,panel,spindle,puff,stamp}=H,[a,tag]=PODS[id], front=!['ghost','smoketail','flashpulse'].includes(id);
 const shell=group(node,...(front?spots.top:spots.rear)),lid=group(shell),socket=group(shell);shell.name='sub:'+id;
 const m=MAT(T,SILVER,.38),coal=MAT(T,COAL),white=MAT(T,SHELL),edge=MAT(T,colors[a],.35),light=GLOW(T,colors[a]);
 const disc=(src,x,y,z,r,h,depth,mat,n=10)=>panel(src,circle(n,r,h),depth,mat,x,y,z,.006);
 const p=(src,ps,w,h,depth,mat,x=0,y=0,z=0)=>panel(src,shape(ps,w,h),depth,mat,x,y,z,.009);
 for(const s of [-1,1])spindle(shell,[s*.048,-.024,-.057],[s*.082,-.039,.075],.014,m,7);
 if(id==='jackal'||id==='bunker'){
  p(shell,skew,id==='jackal'?.097:.122,.061,.176,coal);const r=id==='jackal'?.036:.067;
  disc(shell,0,0,-.092,r,r,.035,white,8);disc(shell,0,0,-.117,r*.76,r*.76,.018,coal,8);disc(lid,0,0,-.132,r*.58,r*.58,.018,light,8);socket.position.set(0,0,-.145);
 }else if(id==='flashpulse'||id==='ghost'){
  disc(shell,0,0,.015,.134,.090,.107,coal);disc(shell,0,0,.061,.109,.075,.033,m);const n=id==='flashpulse'?4:7;
  for(let j=0;j<n;j++){const th=j*Math.PI*2/n;disc(lid,Math.sin(th)*.069,Math.cos(th)*.051,.092,id==='flashpulse'?.031:.019,.012,.021,j%2?white:edge,6).rotation.z=-th;}
  puff(lid,0,0,.12,.037,.033,.027,light,10);socket.position.set(0,0,.148);
 }else if(id==='skynet'||id==='ramshield'){
  p(shell,skew,.118,.049,.137,m);const half=id==='skynet'?.153:.188;
  for(const s of [-1,1]){spindle(lid,[s*.066,.012,-.084],[s*half,.044,-.142],.014,coal,8);
   if(id==='skynet'){for(let j=0;j<3;j++)spindle(lid,[s*(half-.036*j),.043,-.137],[s*(half-.036*j),.106,-.112],.008,j%2?m:light,7);}
   else{const phi=[[0,-.70],[.81,-1],[1,.23],[.68,.98],[0,.66]];p(lid,phi,.104,.101,.029,edge,s*.076,.045,-.131).scale.x=s;p(lid,phi,.082,.083,.016,white,s*.075,.047,-.149).scale.x=s;}
  }socket.position.set(0,.037,-.162);
 }else if(id==='wasp'){
  p(shell,skew,.175,.101,.21,coal);p(lid,skew,.166,.082,.143,edge,0,.018,.025);
  for(let j=0;j<3;j++){const x=(j-1)*.101;disc(shell,x,0,-.107,.038,.031,.058,m,8);disc(shell,x,0,-.142,.019,.018,.017,light,6);}socket.position.set(0,0,-.162);
 }else if(id==='thunderfall'){
  p(shell,skew,.124,.082,.16,coal);const drum=group(lid,0,-.022,-.047);drum.rotation.x=-.73;
  for(const s of [-1,1]){disc(drum,s*.063,0,-.033,.041,.040,.133,edge,9);disc(drum,s*.063,-.008,-.111,.029,.027,.014,light,7);}socket.position.set(0,-.080,-.156);
 }else{
  p(shell,skew,.125,.062,.127,coal);
  for(const s of [-1,1]){spindle(shell,[s*.076,-.003,-.052],[s*.139,.024,.121],.021,edge,8);disc(lid,s*.139,.024,.115,.033,.028,.047,m,8);}
  p(lid,skew,.089,.051,.033,white,0,.012,.099);socket.position.set(0,.008,.159);
 }
 stamp(shell,tag,'#e5efd7',.062,.025,.074,.023,front?.103:.148);return {shell,lid,socket};
}
export function engine32(H,nozzle,frame,id,spots){
 if(!Object.hasOwn(ENGINES,id))return null;
 const {T,group,panel,spindle,ringY}=H,[a,scale,len]=ENGINES[id],r=spots.engine*scale,y=frame==='ostrich'?.32:frameNozzle32(frame)?.[3]? .14:.151;
 const shell=group(nozzle,0,y,0);shell.name='engine:'+id;
 const m=MAT(T,SILVER,.39),coal=MAT(T,COAL),edge=MAT(T,colors[a],.43),light=GLOW(T,colors[a]);
 const [n,fins]=[[8,3],[11,3],[12,4],[8,8],[9,5],[9,2],[10,6],[12,7],[10,3]][a];
 ringY(shell,[[-.071,r*.80,r*.81],[-.037,r*1.08,r*.94],[.040*len,r*1.06,r],[.086*len,r*.88,r*.86]],m,n);
 ringY(shell,[[.021,r*1.01,r],[.049*len,r*1.13,r],[.064*len,r*.97,r*.97]],edge,n);
 for(let j=0;j<fins;j++){
  let theta=j*2*Math.PI/fins,x=Math.sin(theta)*r,z=Math.cos(theta)*r,g=group(shell,x,0,z);g.rotation.y=theta;
  if(id==='mammoth'||id==='atlas')spindle(shell,[x*1.03,-.059,z*1.03],[x*1.19,.045*len,z*1.19],id==='mammoth'?.017:.013,coal,7);
  else panel(g,[[-.008,-.063],[.028,-.036],[.035,.039*len],[.004,.068*len],[-.013,.02]],id==='cruiser'?.079:.027,j%2?coal:edge,0,.01,.009,.003);
 }
 if(id==='redline'||id==='shade')ringY(shell,[[.076,r*.81,r*.81],[.083,r*.91,r*.92],[.091,r*.89,r*.9]],id==='shade'?coal:light,n);
 return shell;
}
export function support32(H,node,frame,id,spots){
 if(!Object.hasOwn(SUPPORT,id))return null;
 const {T,group,panel,lat,spindle,puff,stamp,ringY}=H,[a,tag]=SUPPORT[id],shell=group(node,...spots.support);shell.name='support:'+id;
 const m=MAT(T,SILVER,.39),coal=MAT(T,COAL),edge=MAT(T,colors[a],.43),light=GLOW(T,colors[a]);
 const disk=(p,n,r,y,z,dep,mat)=>panel(p,circle(n,r,y),dep,mat,0,0,z,.006);
 if(id==='gyro'||id==='altimeter'){
  disk(shell,11,.106,.073,.0,.077,m);disk(shell,11,.083,.060,.049,.037,coal);const mirror=group(shell,0,0,.074);mirror.rotation.x=Math.PI/2;
  ringY(mirror,[[0,.053,.053],[.020,.069,.069],[.033,.053,.051]],edge,10);disk(shell,10,.045,.038,.085,.009,light);
  if(id==='gyro'){disk(shell,8,.031,.036,.092,.018,edge);for(const s of [-1,1])spindle(shell,[0,0,.094],[s*.090,s*.040,.102],.007,m,7);}
  else spindle(shell,[0,-.038,.088],[.038,.035,.090],.006,m,8);
 }else if(id==='quickvalve'||id==='submagazine'||id==='quickcooler'){
  disk(shell,8,.125,.067,.004,id==='submagazine'?.114:.076,coal);
  for(const s of [-1,1]){const x=s*.073;lat(shell,[[-.073,.020,.029],[-.052,.038,.037],[.043,.037,.033],[.063,.021,.026]],edge,x,0,.052,8,.8);spindle(shell,[x,.035,.044],[x+.007,.073,.064],.016,m,7);puff(shell,x,.057,.082,.015,.012,.009,light,7);}
  if(id==='submagazine')for(let j=0;j<5;j++)disk(group(shell,(j-2)*.037,-.016,0),7,.014,.021,.102,.063,m);
  if(id==='quickcooler')spindle(shell,[-.064,.043,.10],[.067,.043,.10],.012,light,7);
 }else if(id==='airintake'||id==='jammer'){
  disk(shell,6,.109,.071,0,.076,coal);
  for(let j=0;j<4;j++){const x=(j-1.5)*.037;
   if(id==='airintake')panel(shell,[[-.017,-.037],[.016,-.029],[.014,.028],[-.012,.042]],.031,m,x,.003,.061,.003);
   else{spindle(shell,[x,-.022,.058],[x*1.28,.047+j*.013,.135],.008,j%2?m:edge,7);puff(shell,x*1.28,.047+j*.013,.135,.011,.013,.01,light,7);}
  }
 }else if(id==='heatsink'){
  disk(shell,8,.106,.072,.007,.071,m);for(let j=0;j<7;j++)panel(shell,[[-.010,-.055],[.005,-.05],[.016,.049],[0,.061]],.064,j%2?edge:m,(j-3)*.030,0,.060,.004);
 }else{
  const n=id==='reaper'?10:6;disk(shell,n,.128,.087,0,.077,coal);disk(shell,n,.112,.067,.043,.029,edge);disk(shell,n,.071,.043,.068,.017,m);
  for(const s of [-1,1])if(id==='reaper')spindle(shell,[s*.042,-.033,.077],[s*.098,.031,.109],.012,light,7);else spindle(shell,[s*.082,-.054,.058],[s*.109,.044,.088],.016,coal,7);
 }
 stamp(shell,tag,'#edf2dd',.054,.024,.008,-.025,.100);return shell;
}
export const mount32=frame=>{const n=frameNozzle32(frame);if(!n)return null;const v=n[2],delta=frame==='pelican'?.09:frame==='swift'?-.026:frame==='hummingbird'?-.024:0;return {top:[.015,.475+delta,v+.131],rear:[0,.251,v+.295],support:[0,.086+delta*.36,v+.269],engine:n[3]};};
export const gearPaint32=id=>{if(Object.hasOwn(PROFILE,id))return colors[PROFILE[id][4]];for(const d of [PODS,ENGINES,SUPPORT])if(Object.hasOwn(d,id))return colors[d[id][0]];return null;};
export const jet32=id=>{const q=ENGINES[id];if(!q)return null;const [a,r,L]=q;return [colors[a],id==='shade'?0xc2c5ed:0xf6f1df,L,Math.min(1.18,r)];};
export const gearLength32=id=>PROFILE[id]?.[2];

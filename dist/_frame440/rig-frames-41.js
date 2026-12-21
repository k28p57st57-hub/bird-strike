import {FRAMES438} from './catalog-438.mjs';
import {FRAMES441} from "./catalog-441.mjs";
import {frame441,ghost441,mounts441} from "./rig-441.js";
import {FRAMES42, makeAirframe42, mounts42, stampGhostFrame42} from './rig-frames-42.js';
// BIRD STRIKE 4.1: bespoke race-frame topology; all dimensions are visual only.
// y-up, -z travel, hardware accepts the same standardized interfaces.
const RED=0xaa3038, IV=0xf1eade, TI=0x8b9fa5, NC=0x283345;
const D={
 falcon:['F-27',[IV,NC,RED,0x7edbff],[.17,.14,.315,.012,.50,.68],[[.12,.115,.08,.15,.29],[.33,.096,.11,.13,.31],[.61,.058,.17,.11,.37],[.87,.028,.255,.105,.45],[1.025,.005,.353,.104,.47]],[[.22,.244,.43,.088,.083,10]],'blade','piston'],
 swallow:['SW-03',[0xaabdcf,0x233752,0xac344e,0xa5edff],[.112,.12,.303,-.005,.405,.74],[[.13,.08,.02,.245,.24],[.39,.11,.08,.214,.26],[.66,.12,.203,.21,.32],[.9,.07,.318,.225,.41],[1.026,.008,.465,.234,.49]],[[.17,.242,.372,.061,.071,9]],'fork','tether'],
 ostrich:['OS-64',[0x979e8a,0x34403f,0xdbae52,0xffad61],[.19,.145,.269,-.434,.515,.46],[[.27,.073,.127,.299,.261],[.42,.1,.18,.278,.354],[.63,.09,.23,.192,.431],[.69,.02,.27,.143,.439]],[[.35,.114,.424,.103,.145,6]],'feet','cage'],
 vulture:['VU-06',[0x6b556a,0x282039,0xd78558,0xfca773],[.157,.158,.293,-.075,.463,.48],[[.14,.09,.06,.266,.43],[.30,.12,.052,.205,.389],[.51,.11,.094,.105,.324],[.66,.028,.246,.044,.401],[.61,.009,.39,.029,.427]],[[.195,.16,.438,.082,.068,6]],'hook','cowl'],
 hummingbird:['HB-01',[0x9ccfb7,0x253844,0xffa547,0x82ffe0],[.095,.08,.254,.024,.383,1.02],[[.13,.10,.082,.234,.288],[.27,.134,.058,.285,.352],[.405,.074,.092,.321,.348],[.54,.01,.219,.337,.26]],[[.184,.336,.286,.052,.059,8],[.12,.098,.334,.055,.063,8]],'rotor','truss'],
 albatross:['AB-19',[0xe2e8e1,0x2c485c,0xdfa455,0xb6f4ff],[.108,.104,.28,.013,.364,.62],[[.105,.095,.131,.188,.41],[.4,.102,.148,.197,.386],[.77,.084,.159,.203,.357],[1.09,.046,.161,.214,.322],[1.298,.012,.177,.261,.263]],[[.252,.184,.337,.069,.054,12]],'glide','laminar'],
 pelican:['PL-11',[0xb8bcc2,0x334352,0xda9057,0xffd47d],[.27,.176,.308,-.16,.427,.46],[[.19,.05,.067,.251,.36],[.43,.085,.116,.233,.442],[.65,.068,.191,.199,.453],[.71,.02,.293,.176,.403]],[[.403,.167,.39,.106,.086,6]],'cargo','rail'],
 eagle:['EA-32',[0xe9c37d,0x363548,0xab6948,0xffda91],[.167,.143,.30,.031,.522,.49],[[.16,.085,.044,.365,.37],[.37,.085,.102,.411,.446],[.59,.083,.213,.409,.534],[.784,.04,.283,.355,.544],[.908,.008,.401,.265,.54]],[[.246,.299,.43,.095,.108,8]],'pinions','braced'],
 kingfisher:['KF-16',[0x5faea3,0x233949,0xeb9042,0xa3feee],[.109,.118,.29,-.095,.465,.85],[[.115,.03,.014,.251,.25],[.24,.103,.114,.212,.31],[.43,.057,.224,.19,.346],[.53,.009,.323,.141,.35]],[[.098,.101,.442,.062,.067,10]],'needle','spine'],
 swift:['SF-14',[0xc0c7dd,0x252945,0x9084bc,0xa2cbff],[.081,.103,.31,-.045,.428,.76],[[.09,.004,.032,.206,.324],[.25,.025,.21,.196,.407],[.47,.037,.392,.163,.555],[.65,.008,.56,.149,.62]],[[.026,.192,.494,.062,.072,6]],'slit','laminar'],
 woodpecker:['WP-40',[0x777d84,0x282d3a,0xe26652,0xff9776],[.205,.136,.29,-.041,.448,.37],[[.167,.05,.083,.243,.33],[.334,.083,.087,.23,.431],[.48,.06,.127,.212,.453],[.546,.027,.24,.168,.363]],[[.216,.084,.388,.08,.087,8]],'damper','piston'],
 owl:['OW-04',[0x848692,0x2c2b40,0x6a9aab,0x9ab9d5],[.192,.177,.261,.025,.435,.94],[[.14,.096,.054,.195,.34],[.34,.081,.046,.171,.378],[.55,.066,.084,.149,.402],[.72,.038,.168,.118,.399],[.775,.008,.259,.122,.354]],[[.292,.141,.362,.092,.050,12]],'halo','cowl'],
 peacock:['PC-31',[0xece6d5,0x263b5f,0xd0a44b,0x78f6d9],[.123,.092,.306,.051,.41,.58],[[.13,.087,.057,.297,.295],[.36,.105,.103,.269,.339],[.54,.072,.202,.243,.385],[.65,.014,.301,.187,.35]],[[.183,.189,.387,.065,.074,10]],'fan','tether'],
 crane:['CR-25',[0xe9e6d6,0x353840,0xba4549,0xffddad],[.132,.103,.26,.028,.518,.44],[[.125,.093,.117,.226,.35],[.367,.087,.119,.283,.354],[.655,.068,.123,.35,.31],[.9,.028,.16,.40,.272],[1.049,.008,.225,.446,.278]],[[.165,.253,.362,.055,.077,8]],'spire','truss'],
 shrike:['SK-14',[0x9ca8aa,0x31343b,0xc78754,0x99f0f3],[.107,.121,.265,.035,.391,.37],[[.124,.016,.075,.226,.369],[.26,.037,.027,.236,.36],[.46,.045,.029,.264,.285],[.63,.014,.072,.253,.197]],[[.17,.158,.35,.053,.075,6]],'sight','rail'],
 hornbill:['HN-27',[0xe8d3a1,0x38434a,0xe6ac3a,0xffc478],[.199,.162,.341,-.071,.548,.43],[[.261,.058,.044,.265,.425],[.416,.1,.056,.244,.464],[.592,.07,.103,.201,.353],[.66,.03,.225,.155,.294]],[[.308,.127,.44,.098,.117,4]],'cask','braced'],
 frigate:['FR-18',[0x5d596e,0x2c2638,0xa13547,0xc3adff],[.141,.109,.325,-.045,.431,.52],[[.132,.087,.055,.236,.36],[.36,.098,.101,.228,.396],[.677,.098,.217,.2,.476],[.96,.056,.408,.162,.532],[1.141,.009,.552,.114,.585]],[[.175,.169,.386,.065,.078,8]],'wake','spine']
};
export const FRAMES41=Object.freeze(Object.keys(D));
export const ALL_RIG_FRAMES=Object.freeze([...FRAMES41,...FRAMES42,...FRAMES441,...FRAMES438]);
// Slots are render coordinates only. The save identifiers and race physics are
// independent of the observed visual intersections and swept foil shape.
export function mounts41(id){
 const def=D[id];if(!def)return mounts441(id)??mounts42(id);
 const [, , [w,d,z,low,top], , [[span,_y,_z,rx,rz]], signature]=def;
 const spine=signature==='spire'||signature==='hook', cargo=signature==='cargo', fan=signature==='fan';
 const upper=[0,Math.min(.511,top-.035),z-(fan||spine?.059:.019)];
 const rear=[0,cargo?.22:Math.min(.28,top*.55),z+d+(fan?.108:signature==='wake'?.021:.038)];
 const support=[0,cargo?-.023:Math.max(.057,low+.136),z+d+(cargo?.022:.016)];
 return {top:upper,rear,support,engine:Math.max(rx,rz)*.95,span,rackY:Math.min(.25,top*.62),armour:[w*.89,top*.63,z+d*.88]};
}
// Chordwise airfoil loft: each span station is individually posed, including a
// folded trailing edge and a thicker leading edge instead of flat extrusions.
function airfoil(H,parent,stations,sign,mat,{lod=false}={}){
 const pts=[],ids=[],steps=lod?4:7,N=2*steps;
 for(const [x,nose,tail,y,thick] of stations){
  for(let j=0;j<N;j++){
   const theta=j/N*2*Math.PI,k=(1-Math.cos(theta))/2,camber=.04*(tail-nose)*Math.sin(k*Math.PI);
   pts.push(x*sign,y+Math.sin(theta)*(thick??Math.min(.027,(tail-nose)*.135))+camber,nose+(tail-nose)*k);
  }
 }
 for(let i=0;i+1<stations.length;i++)for(let j=0;j<N;j++){const a=i*N+j,b=i*N+(j+1)%N,c=b+N,d=a+N;
  if(sign>0)ids.push(a,b,d,d,b,c);else ids.push(a,d,b,b,d,c);
 }
 for(let k=1;k<N-1;k++){ids.push(0,k,k+1);const a=(stations.length-1)*N;ids.push(a,a+k+1,a+k);}
 return H.mesh(parent,H.data(pts,ids),mat);
}
const ease=(o,k,n,dt,hz=17)=>{o[k]+=(n-o[k])*(1-Math.exp(-hz*dt));};
const mirror=(p,s)=>p.map(([x,y])=>[s*x,y]);
const oct=[[-.75,-1],[.75,-1],[1,-.55],[1,.55],[.75,1],[-.75,1],[-1,.55],[-1,-.55]];
const plane=(shape,x,y)=>shape.map(([a,b])=>[a*x,b*y]);
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
const std=(T,c,r=.48,m=.32)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:T.DoubleSide});
const glow=(T,color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,toneMapped:false,depthWrite:opacity===1,blending:opacity<1?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide});
const realColors=new WeakMap();
function palette(H,colors,mono){
 const {T}=H;if(!realColors.has(T))realColors.set(T,new Map());const c=realColors.get(T),key=colors[0]+':'+colors[1]+':'+colors[2]+':'+colors[3]+':'+mono;
 if(!c.has(key))c.set(key,{shell:std(T,mono?0xb4bec8:colors[0]),tube:std(T,mono?0x667583:colors[1],.65,.16),trim:std(T,mono?0x858f99:colors[2],.41,.46),titan:std(T,TI,.33,.54),deep:std(T,0x182631,.72,.25),on:glow(T,mono?0xdde5ee:colors[3])});
 return c.get(key);
}
function sweepProfile(H,parent,root,segments,s,lo,hi,mat){
 const q=segments.map(([x,n,t,y])=>[x,n+(t-n)*lo,n+(t-n)*hi,y+.004,Math.max(.003,(t-n)*.035)]);
 return airfoil(H,root,q,s,mat);
}
export function makeAirframe41(root,id,H,{lod=false,mono=false}={}){
 if(FRAMES441.includes(id)||FRAMES438.includes(id))return frame441(root,id,H,{lod,mono});
 if(FRAMES42.includes(id))return makeAirframe42(root,id,H,{lod,mono});
 const {T,mesh,group,lat,puff,panel,tube,spindle,stamp,wing}=H;
 const [label,colors,core,span,pods,signature,structure]=D[id]??D.falcon;
 const [width,depth,back,heel,crown,mass]=core;
 const M=palette(H,colors,mono),N=lod?7:12;
 root.name='4.1 · '+label;root.userData.frameArchitecture=signature;
 const shape=[[-width*.37,heel],[-width*.88,heel+.10],[ -width,.17],[-width*.78,crown-.091],[-width*.34,crown],[width*.34,crown],[width*.78,crown-.091],[width,.17],[width*.88,heel+.10],[width*.37,heel]];
 const shell=(points,length,m=M.shell,x=0,y=0,z=back)=>panel(root,points,length,m,x,y,z,lod?0:.010);
 // Distinct load paths are structural; surface trim only follows the metal.
 if(['fork','spire','wake'].includes(signature)){
  const tall=signature==='spire', spread=tall?.083:signature==='wake'?.092:.066;
  for(const s of [-1,1])lat(root,[[heel,.029,depth*.43],[heel+.08,.044,depth*.78],[.2,.049,depth],[crown-.044,.034,depth*.72],[crown,.014,.033]],M.shell,s*spread,0,back,N,mass);
  lat(root,[[heel+.085,.029,.026],[.165,.037,.044],[crown-.1,.045,.028]],M.tube,0,0,back-.039,N);
  spindle(root,[-spread,.216,back-.018],[spread,.216,back-.018],.024,M.titan,7);
 }else if(signature==='cargo'){
  lat(root,[[heel,.11,.07],[heel+.043,.224,.115],[.024,.26,.173],[.145,.256,.183],[.253,.19,.13],[.31,.092,.085]],M.shell,0,0,back,N,.72);
  shell(plane(oct,.218,.124),.023,M.tube,0,.076,back+.165);
  shell(plane(oct,.171,.083),.014,M.trim,0,.075,back+.182);
 }else if(signature==='cask'){
  lat(root,[[heel,.065,.072],[.083,.145,.111],[.235,.219,.126],[.335,.244,.178,0,.032],[.432,.216,.161,0,.047],[.523,.115,.101,0,.063],[.584,.025,.027,0,.075]],M.shell,0,0,back+.027,N,.63);
  shell([[-.187,.276],[-.174,.398],[-.085,.451],[.081,.45],[.168,.396],[.19,.272],[0,.214]],.037,M.trim,0,0,back+.174);
 }else if(signature==='halo'){
  lat(root,[[heel,.045,.038],[.068,.129,.100],[.146,.190,.151],[.26,.196,.167],[.35,.153,.151],[.418,.072,.104],[.434,.009,.038]],M.shell,0,0,back,N,.87);
  for(const s of [-1,1]){shell(plane(oct,.055,.060),.024,M.tube,s*.076,.325,back+.132);shell(plane(oct,.034,.038),.005,M.on,s*.076,.327,back+.146);}
 }else if(signature==='needle'||signature==='slit'){
  const slit=signature==='slit';
  lat(root,[[heel,.015,.018],[heel+.05,width*.65,depth*.78],[.151,width,depth],[.275,width*.79,depth*.8],[crown-.061,width*.34,depth*.68,0,-.076],[crown,.008,.01,0,-.10]],M.shell,0,0,back,N,mass);
  const ridge=lat(root,[[0,.013,.02],[.05,.044,.036],[.19,.051,.057],[.26,.018,.021],[.304,.004,.005]],M.trim,0,crown-.064,back+.045,N,.61);ridge.rotation.x=slit?.91:-.66;
 }else if(signature==='feet'||signature==='damper'){
  shell(shape,.080,M.tube,0,0,back+.05);
  for(const s of [-1,1]){
   lat(root,[[heel,.03,.04],[heel+.061,.07,.064],[.22,.076,.084],[crown-.03,.048,.065],[crown,.030,.049]],M.shell,s*width*.60,0,back+.045,N,.39);
   if(!lod)spindle(root,[s*width*.33,heel+.038,back+.122],[s*width*.95,crown-.07,back+.105],.011,M.titan,6);
  }
 }else if(signature==='hook'||signature==='sight'){
  lat(root,[[heel,.054,.064],[heel+.075,width*.68,depth*.83],[.235,width,depth],[.355,width*.73,depth*.75,0,.049],[crown,.038,.035,0,.087]],M.tube,0,0,back,N,mass);
  shell([[-width*.64,.015],[-width,.262],[-width*.47,crown],[width*.47,crown],[width,.262],[width*.64,.015],[0,heel-.026]],.023,M.shell,0,0,back+.10);
 }else {
  lat(root,[[heel,width*.41,depth*.5],[heel+.073,width*.89,depth*.77],[.225,width,depth],[crown-.08,width*.78,depth*.91],[crown,width*.39,depth*.47]],M.shell,0,0,back,N,mass);
  shell(shape.map(([x,y])=>[x*.63,y*.84]),.021,M.tube,0,.078,back+depth*.79);
 }
 const moving=[],parts=[],servos=[],stages=[];
 if(!lod){
  const plug=mounts41(id)??mounts41('falcon');
  for(const [where,center] of Object.entries({top:plug.top,rear:plug.rear,support:plug.support})){
   const [x,y,z]=center,w=where==='support'?.070:.080;
   panel(root,plane(oct,w,where==='rear'?.02:.017),where==='rear'?.04:.032,M.tube,x,y-.028,z-.009,.004);
   for(const s of [-1,1])spindle(root,[s*w*.61,y-.024,z-.011],[s*width*.58,y-.042,back+depth*(where==='top'?.23:.61)],.010,M.titan,6);
  }
 }
 const actuator=(x,y,z,kind,s)=>{const p=group(root,x,y,z);p.name='motion41:'+signature+':'+kind+':'+s;moving.push(p);servos.push({p,s,kind,bx:p.rotation.x,by:p.rotation.y,bz:p.rotation.z});return p;};
 const surface=(p,profile,s,m=M.shell)=>airfoil(H,p,profile,s,m,{lod});
 for(const s of [-1,1]){
  const [x,y,z,rx,rz,count]=pods[0],shroud=group(root,s*x,y+.013,z-.11);
  const rings=id==='swift'?[[ -.07,rx*.71,rz*.83],[0,rx*.89,rz],[.103,rx*.91,rz*.87],[.157,rx*.60,rz*.63]]:[[-.091,rx*.75,rz*.49],[-.034,rx*.96,rz*.91],[.046,rx*1.02,rz],[.119,rx*.86,rz*.8],[.165,rx*.55,rz*.54]];
  const intake=lat(shroud,rings,M.shell,0,0,0,lod?7:count,mass);intake.rotation.x=-Math.PI*.46;
  const noz=group(root,s*x,y,z);noz.rotation.x=Math.PI*.47;
  ring(noz,[[0,rx*.87,rz*.87],[.025,rx*.99,rz*.93],[.067,rx*.72,rz*.72],[.091,rx*.86,rz*.88]],M.titan);
  if(!lod)ring(noz,[[.027,rx*1.02,rz*.97],[.047,rx*1.01,rz*.96]],M.trim);
  if(signature==='feet'){ring(noz,[[.082,rx*.85,rz*.86],[.115,rx*.73,rz*.79],[.201,rx*.60,rz*.69],[.225,rx*.78,rz*.85]],M.tube);ring(noz,[[.217,rx*.79,rz*.84],[.244,rx*.73,rz*.79]],M.titan);}
  const mouth=group(noz,0,signature==='feet'?.239:.089,0);
  ring(mouth,[[0,rx*.74,rz*.78],[.021,rx*.68,rz*.70],[.025,rx*.47,rz*.57]],M.deep);
  const flame=ring(mouth,[[.018,rx*.52,rz*.53],[.09,rx*.67,rz*.62],[.24,rx*.36,rz*.42],[signature==='feet'?.69:.49,.001,.001]],glow(T,colors[3],.72));
  const fireCore=ring(mouth,[[.024,rx*.28,rz*.35],[.069,rx*.44,rz*.44],[.144,rx*.27,rz*.29],[.32,.001,.001]],glow(T,0xf8fcff,.86));
  if(lod){noz.rotation.x=Math.PI*.62;flame.visible=true;fireCore.visible=false;flame.scale.y=.64;mouth.remove(fireCore);}
  function ring(p,r,m){return lat(p,r,m,0,0,0,lod?6:count,mass+.09);}
  const h=group(root,s*span[0][0],span[0][3],span[0][1]);h.name='hinge41:'+s;
  const local=span.map(([a,b,web,d,e])=>[a-span[0][0],b-span[0][1],Math.max(b+.018,e)-span[0][1],d-span[0][3],Math.max(.004,Math.min(.055,(e-b)*.17,web*.43))*(id==='hornbill'?1.45:id==='swift'?.72:1)]);
  // The continuity of each outer airfoil is shared between LODs.
  surface(h,local,s);
  if(!lod){sweepProfile(H,h,h,local,s,.31,.45,M.trim);spindle(root,[s*span[0][0]*.45,span[0][3],span[0][1]+.057],[s*span[0][0],span[0][3],span[0][1]+.057],.024,M.titan,8);}
  const flap=group(h,s*local[1][0],local[1][3],local[1][2]-.09),spoiler=group(h,s*local[1][0],local[1][3]+.025,local[1][1]+.066),vent=group(shroud,0,.048,.061);
  if(!lod){
   const width=Math.abs(local.at(-1)[0]-local[1][0]);
   surface(flap,[[0,-.016,.079,0,.014],[width*.53,.02,.103,0,.012],[width*.89,.063,.121,-.01,.005]],s,M.tube);
   surface(spoiler,[[0,-.005,.081,0,.008],[width*.43,.058,.12,0,.006],[width*.62,.09,.12,0,.004]],s,M.trim);
   for(let i=0;i<3;i++)panel(vent,plane(oct,rx*.72,.009),.009,M.tube,0,i*.017,0,.002);
  }
  const tip=local.at(-1);parts.push({s,noz,mouth,flame,fireCore,hinge:h,flap,spoiler,vent,tip:[s*tip[0],tip[3],(tip[1]+tip[2])*.5]});
  if(pods.length>1){
   const [ax,ay,az,ar,br]=pods[1],q=actuator(s*ax,ay,az,'vector',s);
   lat(q,[[0,ar,br],[.038,ar*.91,br*.99],[.079,ar*.61,br*.77]],M.trim,0,0,0,lod?6:9).rotation.x=Math.PI*.55;
   lat(q,[[0,ar*.57,br*.70],[.025,ar*.46,br*.54]],M.on,0,.002,.071,6).rotation.x=Math.PI*.55;
  }
  if(signature==='fork'||signature==='wake'||signature==='feet'){
   const wide=signature==='wake', low=signature==='feet';
   const p=actuator(s*(wide?.112:low?.28:.066),low?-.051:.134,back+.056,'tail',s);
   if(signature==='fork')p.name='SWALLOW｜'+(s<0?'左':'右')+'の可変尾翼';
   surface(p,[[0,-.045,.046,0,.017],[wide?.13:.058,.065,wide?.20:.13,low?-.041:.016,.024],[wide?.27:low?.23:.16,wide?.213:.135,wide?.426:low?.25:.596,low?-.113:-.068,.008]],s,M.shell);
  }
  if(signature==='hook'||signature==='pinions'){
   const p=actuator(s*(signature==='hook'?.374:.514),signature==='hook'?.14:.367,signature==='hook'?.233:.366,'tip',s);
   surface(p,[[0,-.092,.04,0,.018],[.178,.016,.097,-.07,.016],[.226,.074,.155,-.143,.011],[.181,.132,.181,-.151,.006]],s,M.tube);
  }
  if(signature==='cargo'||signature==='damper'||signature==='cask'){
   const p=actuator(s*(signature==='cargo'?.177:.16),signature==='cask'?.286:signature==='cargo'?.05:.162,back+.119,'shutter',s);
   panel(p,mirror([[0,-.085],[.066,-.086],[.107,-.021],[.103,.072],[.068,.117],[0,.083]],s),signature==='cask'?.060:.031,M.tube,0,0,0,lod?0:.006);
   if(!lod)spindle(p,[0,-.072,.024],[s*.078,.076,.018],.009,M.titan,6);
  }
  if(!lod&&signature==='feet')for(let i=0;i<3;i++){
   const m=glow(T,0x343d3b),p=group(root,s*(x+.052),y-.03-i*.045,z+.178);moving.push(p);
   panel(p,plane(oct,.030,.012),.008,m,0,0,0,.001);stages.push({i,m});
  }
  if(!lod){
   if(structure==='cage'||structure==='rail'||structure==='braced'){
    tube(root,[[s*.082,crown-.07,back-.07],[s*(x+.048),y+.11,back-.03],[s*(x+.045),y-.075,back+.156],[s*.096,heel+.047,back+.145]],.018,M.titan,6,5);
    spindle(root,[s*.093,.18,back-.067],[s*(x+.033),.158,back+.16],.011,M.trim,6);
   }else if(structure==='piston'||structure==='truss'||structure==='tether'){
    spindle(root,[s*.046,.13,back+.061],[s*(x+.05),y+.026,z-.103],.018,M.tube,6);
    spindle(root,[s*.065,.149,back+.079],[s*(x+.05),y+.047,z-.086],.009,M.titan,6);
   }else if(structure==='cowl'||structure==='laminar'||structure==='spine'){
    tube(root,[[s*.078,crown-.054,back-.015],[s*.125,.287,back+.045],[s*(x+.05),y+.017,back+.082]],.012,M.titan,5,5);
   }
  }
 }
 if(signature==='fan'){
  for(let i=-2;i<=2;i++){
   const p=actuator(i*.045,.271-Math.abs(i)*.027,back+.14+Math.abs(i)*.018,'fan',i);
   const t=.239-Math.abs(i)*.014,v=.065+Math.abs(i)*.008;
   p.name='fan40:'+i;p.rotation.z=-i*.18;
   const z=[[-.019,-.044],[-v*.47,.083],[-v*.56,t*.81],[-v*.27,t],[v*.22,t+.015],[v*.62,t*.70],[v*.41,.073],[.022,-.044]];
   panel(p,z,.024,M.shell,0,0,0,lod?0:.006);
   panel(p,plane(oct,.026,.033),.007,M.trim,0,t*.73,.016,0);
   if(!lod){panel(p,plane(oct,.014,.021),.008,M.on,0,t*.73,.020,0);spindle(p,[0,-.017,.015],[0,t*.45,.015],.008,M.titan,5);}
  }
 }
 if(signature==='spire'||signature==='sight'||signature==='hook'||signature==='needle'){
  const tall=signature==='spire',p=actuator(0,crown-.034,back+.012,'scanner',0);
  const shape=tall?[[-.033,0],[-.035,.143],[.012,.231],[.045,.213],[.054,.087],[.036,0]]:[[-.07,0],[-.065,.072],[-.031,.114],[.024,.125],[.067,.074],[.056,0]];
  panel(p,shape,tall?.062:.043,M.titan,0,0,0,lod?0:.005);
  panel(p,plane(oct,tall?.024:.039,.014),.005,M.on,0,tall?.175:.067,.039,0);
 }
 if(signature==='glide'||signature==='blade'||signature==='slit'){
  const p=actuator(0,signature==='blade'?.323:.22,back+.092,'keel',0);
  const f=panel(p,[[-.02,.003],[.008,.095],[.061,.143],[.137,.056],[.125,-.034],[.025,-.042]].map(([a,b])=>[a,b*(signature==='slit'?.55:1)]),.023,M.shell,0,0,0,lod?0:.003);f.rotation.y=-Math.PI/2;
 }
 if(!lod&&!mono)stamp(root,label,'#f7f1df',.098,.032,0,.175,back+depth+.024);
 const subShell=group(root,.104,.409,.302),lid=group(subShell,0,.056,.037);
 if(!lod){
  lat(subShell,[[0,.043,.05],[.031,.055,.069],[.076,.046,.057]],M.tube,0,0,0,8,.6);
  wing(lid,[[-.054,.05],[-.047,-.032],[.041,-.039],[.057,-.017],[.054,.048]],.021,M.trim,0,0,0,.004);
 }
 function animate(dt,st={}){
  const show=st.showcase===true, hover=show?Math.sin((st.time??0)*1.6):0, turn=clamp(st.turn??st.controlX??hover*.19,-1,1), brake=clamp(st.brake??st.brakeAmount??(st.braking?.7:0)), drift=clamp(Math.abs((st.drift41?.slip!==undefined?st.drift41.slip*2:undefined)??st.driftVisual41??st.driftAmount??0)),roll=clamp(Math.abs(st.rollAmount??st.rollActive??st.roll??st.dodge??0)), soar=clamp(st.speed??0), boost=st.boost?1:0;
  const fire=clamp(st.fire?1:st.recoil??0),hit=clamp(st.hit??0),pitch=clamp(st.pitch??0,-1,1);
  for(const a of servos){const {p,s,kind}=a;let x=0,y=0,z=0;
   if(kind==='fan'){z=-s*(.18+.28*Math.max(roll,(st.fan40||st.fanStabilize)?.9:0)+.16*brake+(show?.068:0));x=-.19*brake+.16*boost;}
   if(kind==='vector'){x=-.32+.65*boost-1.16*brake+.35*pitch;z=turn*.49+s*roll*.27;}
   if(kind==='tail'){x=-.30*brake-.24*boost+.29*pitch-(st.cruise40?.095:0);y=s*((signature==='fork'?.34:.17)*brake+.24*drift)+turn*.38;z=turn*.19+s*(st.steadyLevel??0)*.045;}
   if(kind==='tip'){x=-.37*brake-.14*boost;z=-s*(.19*soar-.27*brake)+turn*.29;}
   if(kind==='shutter'){y=s*(.32*brake+.19*fire+(signature==='cask'&&st.plate40?.225:0));x=-.38*hit+.24*boost*(signature==='cargo'?1:.29)+(signature==='damper'&&fire?.075*Math.sin((st.time??0)*47+s):0);}
   if(kind==='scanner'){y=-turn*(signature==='sight'?.73:st.static40?.04:.39);x=.12*boost+.28*hit-(st.static40?.15:0)+(st.dive?.09:0);}
   if(kind==='keel'){x=.47*brake-.19*boost-(st.dive?.13:0);y=-turn*.24;}
   ease(p.rotation,'x',x,dt);ease(p.rotation,'y',y,dt);ease(p.rotation,'z',z,dt);
  }
  for(const {i,m} of stages)m.color.setHex(i>=(st.steadyLevel??st.systemLevel??0)?0x343d3b:i===2?0xff6c42:i===1?0xffbd59:0xffef9e);
  for(const {s,noz,vent,flap} of parts){
   const y=signature==='sight'?turn*.65:signature==='rotor'?turn*.30+s*roll*.32:signature==='pinions'?-.17*s*Math.max(0,pitch):turn*.075;
   ease(noz.rotation,'y',y,dt,24);
   ease(flap.rotation,'y',s*(.18*drift+.11*brake),dt);
   if(signature==='slit'&&st.jetTechnique)vent.rotation.x=Math.min(vent.rotation.x,-.39);
   if(signature==='damper'&&fire)vent.rotation.x+=.059*Math.sin((st.time??0)*49+s);
  }
 }
 return {parts,lid,subShell,animate,moving};
}
// Race-distance renderer keeps the exact outer foil plan and each identifying
// mechanism, but replaces small depth layers with one-piece cross sections.
export function stampGhostFrame41(parent,id,H){
 if(FRAMES441.includes(id)||FRAMES438.includes(id))return ghost441(parent,id,H);
 if(FRAMES42.includes(id))return stampGhostFrame42(parent,id,H);
 const [label,colors,core,span,pods,signature]=D[id]??D.falcon;
 const {T,group,lat,panel,wing}=H, root=group(parent,0,.584,0);root.rotation.x=-.225;
 const [w,d,back,low,high]=core,M=palette(H,colors,false);
 const cheap=(p,a,b,w,d,m)=>lat(p,[[a,w*.74,d*.74],[(a+b)*.5,w,d],[b,w*.70,d*.72]],m,0,0,0,5,.64);
 if(['fork','spire','wake','feet','damper'].includes(signature)){
  for(const s of [-1,1])cheap(group(root,s*w*.57,0,back),low,high,w*.46,d*.80,M.shell);
 }else cheap(group(root,0,0,back+.042),low,high,w,d,M.shell);
 for(const s of [-1,1]){
  const foil=span.filter((_,i)=>i===0||i===Math.floor(span.length/2)||i===span.length-1);
  const [px,pz,,py]=foil[0], hinge=group(root,s*px,py,pz);hinge.name='hinge41:'+s;
  airfoil(H,hinge,foil.map(([x,n,web,y,t])=>[x-px,n-pz,Math.max(n+.015,t)-pz,y-py,.011+web*.035]),s,M.shell,{lod:true});
  const [x,y,z,r,h,seg]=pods[0],p=group(root,s*x,y,z-.101);p.rotation.x=Math.PI*.58;
  lat(p,[[0,r,h],...(['damper','rotor','cask'].includes(signature)?[]:[[.13,r*.93,h*.87]]),[.209,r*.52,h*.66]],M.tube,0,0,0,seg===4?4:5,.60);
  lat(p,[[.204,r*.43,h*.51],[.229,r*.62,h*.61],[signature==='feet'?.75:.42,.002,.002]],glow(T,colors[3],.69),0,0,0,4);
  if(['fork','wake','feet'].includes(signature)){
   const wide=signature==='wake',feet=signature==='feet', a=wide?.30:feet?.43:.20;
   wing(root,mirror([[.058,.03],[.12,-.047],[a,-.243-(wide?.29:signature==='fork'?.211:0)],[a-.06,-.16],[.075,-.078]],s),.018,M.trim,0,feet?-.093:.144,back+.025,0);
  }
  if(['cargo','cask','damper','pinions'].includes(signature))
   panel(root,[[0,-.12],[.09,-.05],[.11,.061],[.011,.095]].map(([a,b])=>[a*s,b]),.032,M.trim,s*w*.74,signature==='cargo'?.056:signature==='pinions'?.365:.235,back+.146,0);
  if(signature==='rotor'){
   const [ax,ay,az,ar,br]=pods[1],q=group(root,s*ax,ay,az);q.rotation.x=Math.PI*.63;
   lat(q,[[0,ar,br],[.06,ar*.65,br*.65]],M.trim,0,0,0,4);
  }
 }
 if(signature==='fan')for(let i=-2;i<=2;i++){
   const p=panel(root,[[-.027,-.026],[-.035,.178],[0,.236],[.039,.168],[.021,-.029]],.018,M.trim,i*.052,.27-Math.abs(i)*.031,back+.151,0);p.rotation.z=-i*.24;
 }
 if(['hook','sight','spire','needle','blade','slit','glide'].includes(signature)){
  const tall=signature==='spire',p=panel(root,[[-.030,-.032],[-.021,.091+(tall?.143:0)],[.028,.098+(tall?.143:0)],[.046,0]],.024,M.trim,0,high-.047,back+.080,0);
  if(['blade','slit','glide'].includes(signature))p.rotation.y=Math.PI*.5;
 }
 return root;
}

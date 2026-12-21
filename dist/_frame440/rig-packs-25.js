import {stampGhostFrame41} from './rig-frames-41.js';
import {FRAMES40,makeAirframe40,makeGhostAirframe40} from './rig-art-40.js';
import {dressPilotGhost42} from './rig-pilots-42.js';
import { makeAirframe32,makeGhostAirframe32,NEW_FRAMES32 } from './rig-airframes-32.js';
export {NEW_FRAMES32} from './rig-airframes-32.js';
// BIRD STRIKE 2.5 | authored, low-poly fictional race gear. -Z forward; +Z exhaust.
const ink=0x182839, navy=0x263c59, red=0xb83c49, pearl=0xf1ede5, copper=0xc18c49;
const material=(T,color,metalness=.14)=>new T.MeshStandardMaterial({color,metalness,roughness:metalness>=.34?.36:.62,side:T.DoubleSide});
const signal=(T,color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,toneMapped:false,side:T.DoubleSide});
const c=(n,l,h)=>Math.min(h,Math.max(l,n));
const tilt=(o,k,target,dt,s=13)=>{o[k]+=(target-o[k])*(1-Math.exp(-s*dt))};
export function makeVariantPack(pack,kind,H){
 if(FRAMES40.includes(kind))return makeAirframe40(pack,kind,H);
 if(NEW_FRAMES32.includes(kind))return makeAirframe32(pack,kind,H);
 const {T,group,wing,panel,lat,puff,spindle,ringY,tube,stamp,mesh}=H;
 const swallow=kind==='swallow', wide=swallow ? .218 : .385;
 const coat=material(T,swallow?pearl:0x7f8172),dark=material(T,swallow?navy:0x37494b),trace=material(T,swallow?red:0xdaac5f),black=material(T,ink);
 const rib=material(T,swallow?0xbacdd8:0x9eaa9c,.34), white=material(T,swallow?0xf5f7ef:0xbbbe9e), hazard=material(T,swallow?0x6aa9be:copper);
 pack.name=swallow?'SWALLOW｜流線型中央双発':'OSTRICH｜独立式貨物フレーム';
 const keel=group(pack,0,.275,.285);
 if(swallow){
  lat(keel,[[-.18,.019,.035,0,.12],[-.12,.10,.078,0,.076],[-.04,.18,.144],[.11,.15,.170],[.22,.082,.118,0,-.06],[.265,.017,.045,0,-.086]],dark,0,0,0,14,.74);
  panel(keel,[[-.137,-.058],[-.163,.048],[-.111,.149],[-.035,.182],[.13,.126],[.136,.046],[.064,-.109],[-.025,-.165]],.039,coat,0,0,.132,.012);
  panel(keel,[[-.052,-.103],[-.041,-.051],[-.014,-.022],[.084,.126],[.109,.103],[.016,-.067]],.006,trace,0,0,.162,.002);
  for(let j=0;j<4;j++){
    panel(keel,[[-.057,-.007],[.066,-.002],[.057,.006],[-.065,.002]],.006,dark,0,.175-j*.025,.096,.003).rotation.x=-.51;
  }
  stamp(keel,'AILE','#f4f5e2',.12,.051,.049,.1,.182);
 }else{
  // A load-bearing visual cage around the central block; material patches are real depth.
  lat(keel,[[-.24,.095,.146],[-.21,.224,.17],[-.15,.276,.19],[.07,.277,.225],[.12,.218,.213],[.23,.112,.149],[.264,.093,.116]],dark,0,0,0,14,.48);
  for(const s of [-1,1]){
   tube(keel,[[s*.132,.199,-.125],[s*.251,.143,-.095],[s*.264,.027,-.053],[s*.239,-.185,.046],[s*.154,-.233,.081]],.025,rib,8,5);
   spindle(keel,[s*.081,.16,.11],[s*.32,.069,.116],.02,trace,8);
  }
  panel(keel,[[-.177,-.151],[-.19,.052],[-.122,.136],[.12,.135],[.193,.051],[.169,-.151]],.041,coat,0,0,.229,.011);
  const hex=[[-.12,-.052],[-.12,.048],[0,.114],[.12,.048],[.12,-.05],[0,-.113]];
  panel(keel,hex,.027,rib,0,.017,.27,.008);
  panel(keel,hex.map(([x,y])=>[x*.78,y*.78]),.007,dark,0,.017,.291,.003);
  for(let j=0;j<6;j++){
   const th=j*Math.PI/3;
   puff(keel,Math.sin(th)*.087,.017+Math.cos(th)*.079,.301,.011,.009,.006,hazard,7);
  }
  stamp(keel,'CARGO','#f4d894',.18,.083,0,-.116,.264);
 }
 const parts=[],tail=[],status=[];
 for(const s of [-1,1]){
  const nacelle=group(pack,s*wide,.224,swallow?.306:.36);
  if(swallow){
   lat(nacelle,[[-.16,.012,.051,0,.045],[-.11,.081,.118],[-.025,.087,.133],[.10,.09,.13],[.172,.068,.101,0,-.025],[.215,.028,.093,0,-.073]],coat,0,0,0,13,.78);
   panel(nacelle,[[s*-.065,-.075],[s*.031,-.096],[s*.048,-.028],[s*.043,.085],[s*.013,.126],[s*-.064,.125]],.016,dark,s*.021,0,-.124,.005);
   panel(nacelle,[[0,-.076],[s*.025,-.063],[s*.025,.065],[0,.088]],.01,hazard,0,0,-.138,.002);
  }else{
   lat(nacelle,[[-.25,.071,.092,0,.05],[-.17,.103,.122],[-.06,.127,.138],[.13,.112,.163],[.26,.093,.109,0,-.03],[.285,.067,.085,0,-.045]],coat,0,0,0,14,.56);
   lat(nacelle,[[.04,.13,.154],[.12,.119,.152],[.141,.109,.166]],dark,0,0,0,12,.58);
   spindle(nacelle,[s*.09,.215,-.081],[s*.133,-.155,.039],.017,rib,8);
   tube(nacelle,[[s*.06,.224,.012],[s*.109,.222,.074],[s*.134,.111,.121],[s*.115,-.105,.11]],.017,trace,8,6);
   for(let j=0;j<4;j++){const g=group(nacelle,s*.124,-.043+j*.032,-.043);g.rotation.y=s*Math.PI/2;
    panel(g,[[-.027,-.007],[.03,-.007],[.036,.007],[-.022,.007]],.01,dark);
   }
  }
  const noz=group(nacelle,0,swallow?-.037:-.134,swallow?.145:.139);
  if(swallow){
   ringY(noz,[[0,.068,.067],[.032,.079,.076],[.089,.078,.073],[.140,.052,.052],[.178,.064,.062]],rib,13);
   ringY(noz,[[.064,.086,.084],[.091,.087,.085],[.111,.073,.072]],dark,13);
   ringY(noz,[[.105,.078,.076],[.119,.078,.076],[.128,.069,.067]],rib,13);
  }else{
   ringY(noz,[[0,.114,.093],[.064,.107,.094],[.13,.079,.076],[.22,.069,.070],[.254,.107,.097],[.32,.103,.094],[.356,.084,.079]],dark,13);
   ringY(noz,[[.047,.114,.101],[.069,.118,.101],[.09,.109,.099]],trace,13);
   ringY(noz,[[.248,.112,.1],[.27,.114,.104],[.29,.112,.101]],rib,13);
   for(let j=0;j<7;j++){const a=j*Math.PI*2/7,x=Math.sin(a),z=Math.cos(a);
    spindle(noz,[x*.085,.208,z*.08],[x*.098,.319,z*.088],.009,rib,5);
   }
  }
  const mouth=group(noz,0,swallow?.176:.35,0), R=swallow?.061:.09;
  ringY(mouth,[[0,R,R],[.022,R*.87,R*.85],[.028,R*.77,R*.74]],black,10);
  for(let j=0;j<(swallow?6:7);j++){
   const a=j*Math.PI*2/(swallow?6:7);
   spindle(mouth,[Math.sin(a)*R*.88,.008,Math.cos(a)*R*.88],[Math.sin(a)*R,.027,Math.cos(a)*R],.007,rib,5);
  }
  const glow=(color,opacity)=>new T.MeshBasicMaterial({color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,side:T.DoubleSide});
  const flame=lat(mouth,[[0,R*.62,R*.62],[.11,R*.9,R*.85],[.28,R*.7,R*.62],[swallow?.46:.57,R*.32,R*.33],[swallow?.74:.97,.001,.001]],glow(swallow?0x7cdbff:0xffb06c,.76),0,.023,0,10);
  const fireCore=lat(mouth,[[0,R*.40,R*.41],[.10,R*.60,R*.61],[.23,R*.25,R*.26],[swallow?.41:.51,.001,.001]],glow(swallow?0xe9fbff:0xffead4,.84),0,.028,0,9);
  const hinge=group(nacelle,s*(swallow?.06:.095),.109,.092);
  ringY(hinge,[[-.039,.052,.052],[.037,.055,.058]],dark,10);
  ringY(hinge,[[.039,.052,.053],[.053,.056,.055],[.061,.042,.041]],rib,10);
  if(swallow){
   spindle(hinge,[s*.051,.055,.083],[s*.158,.025,.189],.011,rib,8);
  }else{
   for(let j=0;j<2;j++)spindle(hinge,[s*(.037+j*.034),.058,.08],[s*(.132+j*.032),.025,.174],.012,j?rib:trace,8);
  }
  if(swallow){
   const shape=[[0,-.060],[.134,-.131],[.340,-.164],[.645,-.250],[.867,-.386],[.911,-.528],[.706,-.444],[.462,-.367],[.284,-.316],[.084,-.252],[0,-.177]];
   wing(hinge,shape.map(([x,z])=>[x*s,z]),.032,coat,0,0,0,.007);
   wing(hinge,[[.119,-.125],[.338,-.173],[.581,-.214],[.805,-.347],[.87,-.417],[.533,-.30],[.282,-.246],[.136,-.225]].map(([x,z])=>[x*s,z]),.01,dark,0,.023,0,.002);
   wing(hinge,[[.365,-.203],[.585,-.251],[.807,-.367],[.883,-.473],[.771,-.418],[.357,-.271]].map(([x,z])=>[x*s,z]),.006,trace,0,.034,0,.003);
   for(let j=0;j<3;j++)spindle(hinge,[s*(.109+j*.091),.028,.205+j*.024],[s*(.131+j*.091),.028,.193+j*.024],.004,white,5);
  }else{
   const shape=[[0,-.056],[.12,-.078],[.286,-.146],[.416,-.228],[.455,-.329],[.386,-.399],[.15,-.323],[0,-.230]];
   wing(hinge,shape.map(([x,z])=>[x*s,z]),.084,coat,0,0,0,.010);
   wing(hinge,[[.043,-.086],[.244,-.167],[.348,-.231],[.37,-.29],[.29,-.348],[.14,-.29]].map(([x,z])=>[x*s,z]),.017,dark,0,.051,0,.006);
   for(let j=0;j<4;j++)wing(hinge,[[.21+j*.041,-.21-j*.021],[.237+j*.04,-.214-j*.023],[.211+j*.04,-.289-j*.023],[.184+j*.041,-.285-j*.021]].map(([x,z])=>[x*s,z]),.006,j%2?black:trace,0,.068,0,.002);
   for(let j=0;j<3;j++){
    const emitter=signal(T,0x343d3b);const x=s*(.17+j*.055), z=.272+j*.018;
    wing(hinge,[[0,0],[s*.025,0],[s*.025,-.033],[0,-.033]],.008,emitter,x,.069,z,.003);status.push({emitter,j});
   }
  }
  const flap=group(hinge,s*(swallow?.27:.08),-.012,swallow?.29:.26);
  wing(flap,[[0,0],[s*(swallow?.42:.237),-.064],[s*(swallow?.54:.26),-.169],[s*.093,-.135],[0,-.084]],swallow?.018:.034,white,0,0,0,.005);
  const spoiler=group(hinge,s*(swallow?.363:.123),.029,swallow?.25:.205);
  wing(spoiler,[[0,0],[s*(swallow?.32:.234),-.087],[s*(swallow?.40:.26),-.139],[s*.045,-.082]],.018,rib,0,swallow?0:.016,0,.004);
  const vent=group(nacelle,0,.134,.126);
  for(let j=0;j<3;j++)panel(vent,[[-.036,-.006],[.037,-.006],[.033,.009],[-.033,.009]],.012,dark,0,j*.017,j*.016,.002);
  parts.push({s,noz,mouth,flame,fireCore,hinge,flap,spoiler,vent});
  if(swallow){
   const t=group(keel,.07*s,.066,.148);t.name=s<0?"SWALLOW｜左の可変尾翼":"SWALLOW｜右の可変尾翼";
   wing(t,[[0,0],[s*.105,-.07],[s*.179,-.22],[s*.185,-.385],[s*.091,-.329],[s*.02,-.17]],.032,coat,0,0,0,.007);
   wing(t,[[s*.044,-.075],[s*.116,-.168],[s*.169,-.337],[s*.099,-.289],[s*.038,-.167]],.009,trace,0,.021,0,.002);
   const vane=group(t,s*.106,0,.21);panel(vane,[[-.083,-.024],[-.039,.101],[.013,.068],[.043,-.055]],.026,dark,0,0,0,.004).rotation.y=Math.PI/2;
   tail.push({s,t,vane});
  }
 }
 const lid=group(pack,swallow?0:-.027,swallow?.38:.145,swallow?.472:.56);
 if(swallow){
  const shape=[[-.13,-.062],[-.15,.012],[-.082,.073],[.08,.073],[.152,.013],[.121,-.061]];
  panel(lid,shape,.05,dark,0,0,0,.008);
  for(let j=0;j<3;j++){
   const f=j===0?1:.8,side=j-1;
   panel(lid,shape.map(([x,y])=>[x*.29,y*.58*f]),.022,swallow?hazard:trace,side*.087,0,.036,.006);
   panel(lid,shape.map(([x,y])=>[x*.19,y*.34*f]),.008,signal(T,0x9de8ff),side*.087,0,.054,.003);
  }
 }else{
  const shape=[[-.144,-.046],[-.129,.075],[.105,.089],[.151,.02],[.106,-.068],[-.113,-.072]];
  panel(lid,shape,.074,dark,0,0,0,.009);
  panel(lid,shape.map(([x,y])=>[x*.79,y*.72]),.016,hazard,0,0,.041,.006);
  for(let j=0;j<4;j++)panel(lid,[[-.011,-.028],[.009,-.031],[.025,.028],[.005,.032]],.008,black,(j-1.5)*.04,0,.054,.001);
 }
 function animate(dt,state){
  const brake=c(Number(state.brakeAmount??state.braking)||0,0,1),bank=c(Number(state.bank)||0,-.7,.7);
  for(const {s,t,vane} of tail){
   tilt(t.rotation,'y',bank*.69+s*(.055+.48*brake),dt);
   tilt(t.rotation,'z',-s*.04+s*.38*brake-bank*.17,dt);
   tilt(vane.rotation,'x',s*bank*.25-.47*brake,dt);
  }
  if(!swallow){
   const level=c(Number(state.systemLevel??state.unstoppableStage??state.unstoppable)||0,0,3);
   for(const {emitter,j} of status)emitter.color.set(j>=level?0x343d3b:j===2?0xff6c42:j===1?0xffbd59:0xffef9e);
  }
 }
 return {parts,lid,subShell:lid,tail,animate,moving:tail.flatMap(({t,vane})=>[t,vane])};
}
export function makeVariantGear(pack,kind,H){
 const {T,group,lat,puff,spindle,panel}=H, swallow=kind==='swallow';
 const dark=material(T,swallow?navy:0x37494b), coat=material(T,swallow?pearl:0xa8a991), accent=material(T,swallow?red:copper), steel=material(T,0xaebfc1,.4);
 const heat=new T.MeshStandardMaterial({color:0x5d727f,roughness:.43,metalness:.2,emissive:0xff4c1f});
 const rail=group(pack,.32,.25,.219),swivel=group(rail),gun=group(swivel,.03,-.15,-.17);
 const telescope=group(pack,0,.25,.219),slide=spindle(telescope,[0,0,0],[1,0,0],.02,steel,8),guide=puff(telescope,0,0,0,.042,.032,.031,dark,8);
 spindle(swivel,[0,.025,0],[.045,-.119,-.015],swallow?.023:.038,dark,10);
 spindle(swivel,[.045,-.119,-.015],[.026,-.157,-.158],swallow?.02:.032,steel,10);
 const body=[[-.083,-.041],[-.084,.020],[-.05,.052],[.04,.051],[.068,.034],[.079,-.013],[.046,-.048]];
 const width=swallow?.76:1.21;
 panel(gun,body.map(([x,y])=>[x*width,y*width]),swallow?.23:.27,dark,0,0,-.02,.008);
 panel(gun,body.map(([x,y])=>[x*width*.89,y*width*.76]),swallow?.19:.24,coat,0,.006,-.061,.005);
 panel(gun,[[-.036,-.019],[.056,-.013],[.05,.009],[-.018,.015]].map(([x,y])=>[x*width,y]),.017,accent,0,.015,swallow?-.162:-.19,.004);
 const car=group(gun,0,-.013,-.075), spin=group(car);spin.name=swallow?"NEEDLE":"OSTRICH｜銃身の装飾作動";
 const muzzleZ=swallow?-.49:-.39;
 const barrel=(obj,x,y,start,end,r,mat)=>spindle(obj,[x,y,start],[x,y,end],r,mat,swallow?9:8);
 if(swallow){
  barrel(car,0,0,-.09,-.445,.021,heat);
  barrel(car,0,-.027,-.124,-.408,.011,dark);
  for(const s of [-1,1]){
   barrel(car,s*.025,.006,-.10,-.43,.009,steel);
   panel(car,[[-.016,-.014],[.014,-.016],[.012,.015],[-.01,.019]],.055,dark,s*.032,.003,-.262,.003);
  }
  const tip=[[-.036,-.014],[-.028,.023],[.028,.024],[.037,.006],[.03,-.019],[0,-.026]];
  panel(car,tip,.054,dark,0,0,-.457,.005);
  panel(car,tip.map(([x,y])=>[x*.69,y*.69]),.007,steel,0,0,-.487,.002);
  panel(car,[[-.011,-.008],[.011,-.008],[.009,.007],[-.009,.007]],.006,dark,0,0,-.491,.001);
 }else{
  const shell=lat(car,[[.084,.071,.067],[.102,.083,.075],[.136,.081,.077],[.162,.059,.057]],steel,0,0,0,14);shell.rotation.x=-Math.PI/2;
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3,x=Math.cos(a)*.049,y=Math.sin(a)*.048;
   const tube=(inset,m)=>barrel(spin,x,y,inset,-.375,m,heat);tube(-.109,.015);
   barrel(spin,x,y,-.366,-.392,.019,dark);
  }
  for(const z of [-.223,-.323]){
   const ring=lat(spin,[[0,.067,.065],[.029,.069,.068],[.034,.066,.064]],steel,0,0,z,12);ring.rotation.x=-Math.PI/2;
  }
  barrel(spin,0,0,-.122,-.377,.012,accent);
 }
 const flashMat=new T.MeshBasicMaterial({color:swallow?0xd1fbff:0xffd6a9,transparent:true,blending:T.AdditiveBlending,opacity:.9,toneMapped:false,depthWrite:false,side:T.DoubleSide});
 const r=swallow?.024:.040;
 const flash=lat(car,[[0,r*.81,r],[.049,r*1.3,r*1.3],[.10,r,r*.82],[swallow?.145:.183,.001,.001]],flashMat,0,0,muzzleZ,8);flash.rotation.x=-Math.PI/2;
 let angular=0;
 function animate(dt,state){
  if(swallow)return;
  const target=state.fire?28:28*c((Number(state.spool)||0)/.32,0,1);
  angular+=(target-angular)*(1-Math.exp(-(target>0?10:4.2)*dt));
  spin.rotation.z=(spin.rotation.z+angular*dt)%(2*Math.PI);
 }
 return {rail,swivel,gun,car,flash,heat,telescope,slide,guide,muzzleZ,animate,moving:[spin]};
}

// Cost-bounded race silhouettes for the active seven rivals. Animated full-size versions
// are used only for the currently equipped player; these meshes share immutable geometry.
const cpuMeshes=new Map();
export function makeVariantGhost(kind,tint,H,batchStatic,pilotKind){
 const {T,group,wing,panel,lat,puff,spindle,ringY}=H;
 const key=kind+'/'+pilotKind, b=pilotKind==='bruno', s=pilotKind==='sena';
 if(!cpuMeshes.has(key)){
  const g=group(), marked=material(T,s?navy:b?0x605335:0xc34a46), metal=material(T,0x7d98ae),body=marked,black=material(T,0x152033);
  lat(g,[[0,.06,.057],[.41,b?.16:.094,.084],[.51,b?.213:.155,.096],[.795,b?.25:.163,.11],[.88,.080,.080]],body,0,.03,-.053,8,.8);
  if(!dressPilotGhost42(pilotKind,g,H))lat(g,[[0,.066,.070],[.064,b?.164:.115,.13],[.162,b?.164:.126,.136],[.236,b?.099:.100,.101],[.274,.02,.025]],black,0,.89,-.020,8,.82);
  for(const h of [-1,1]){
   spindle(g,[h*(b?.22:.151),.73,-.036],[h*(b?.271:.214),.49,-.124],b?.079:.052,body,7);
   spindle(g,[h*(b?.271:.214),.49,-.124],[h*(b?.292:.215),.44,-.244],b?.074:.047,metal,7);
   spindle(g,[h*.075,.45,-.01],[h*(b?.177:.106),.09,.27],b?.062:.045,black,7);
   if(s)spindle(g,[.051*h,1.066,.074],[h*.14,.84,.319],.031,black,6);
  }
  if(b)spindle(g,[0,.92,-.13],[0,.995,-.168],.071,material(T,0x9b6d53),8);
  stampGhostFrame41(g,kind,H);
  const all=[];g.traverse(o=>{if(o.isMesh&&o.parent!==g&&!/^hinge4[12]:/.test(o.parent.name))all.push(o)});
  g.updateMatrixWorld(true);for(const o of all)g.attach(o);
  batchStatic(g,new Set());cpuMeshes.set(key,{g,marked});
 }
 const {g,marked}=cpuMeshes.get(key),clone=g.clone(true), paint=marked.clone();if(tint!=null)paint.color.set(tint);
 clone.traverse(o=>{if(o.material===marked)o.material=paint;});return clone;
}

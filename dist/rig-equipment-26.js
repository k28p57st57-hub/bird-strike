import {stampPart438Lod} from './rig-parts-438-art.js';
import {main441,part441,gearColors441,gunLengths441} from "./rig-441.js";
import {mounts41} from './rig-frames-41.js';
import {main41,sub41,engine41,support41} from './rig-parts-41.js';
import {mounts40,makeMain40,makeSub40,makeEngine40,makeSupport40,gearColor40,gearLength40,jet40} from './rig-art-40.js';
import { frameNozzle32 } from './rig-airframes-32.js';
import {makeMainEquipment32 as legacyMain,sub32,engine32,support32,gearPaint32,jet32,mount32,gearLength32} from './rig-attachment-32.js';
export {GEAR_ART32} from './rig-attachment-32.js';
export const makeMainEquipment32=(H,node,frame,id)=>main441(H,node,frame,id)??main41(H,node,frame,id)??makeMain40(H,node,frame,id)??legacyMain(H,node,frame,id);
// Swappable arcade-racing visual assemblies. Hulls carry the joints;
// each equipment selection supplies a separate visible mesh.
const sizes={
 falcon:{top:[.085,.397,.448],rear:[0,.211,.511],support:[0,.100,.468],engine:.086},
 swallow:{top:[.055,.444,.358],rear:[0,.229,.505],support:[0,.10,.435],engine:.074},
 ostrich:{top:[.058,.466,.427],rear:[0,.245,.624],support:[0,.092,.572],engine:.10}
};
const findSpots=(frame)=>mounts41(frame)??sizes[frame]??mounts40(frame)??mount32(frame)??sizes.falcon;
const colors={missile:0xd96649,pulse:0x61d0f2,mine:0xeab451,sprinter:0xf39160,feather:0x83e5ff,bison:0xf4be71,tank:0x78c8e2,shield:0x73ebc3};
const outline=[[-.75,-.6],[-1,-.15],[-.83,.64],[-.46,1],[.62,1],[.96,.51],[1,-.45],[.57,-.76]];
const shape=(r,h,a=outline)=>a.map(([x,y])=>[x*r,y*h]);
const poly=(n,r,h=r)=>Array.from({length:n},(_,i)=>[Math.sin(Math.PI*2*i/n)*r,Math.cos(Math.PI*2*i/n)*h]);
const solid=(T,color,metalness=.13)=>new T.MeshStandardMaterial({color,roughness:.54,metalness,side:T.DoubleSide});
const glow=(T,color)=>new T.MeshBasicMaterial({color,toneMapped:false,side:T.DoubleSide});
const icons={missile:'MP',pulse:'PLS',mine:'MD',tank:'B+',shield:'RX'};
export function makeSubEquipment(H,node,frame,id){
 const {T,group,panel,lat,puff,spindle,stamp}=H;
 const spots=findSpots(frame),fresh=part441(H,node,frame,id,'sub',spots)??sub41(H,node,frame,id,spots)??makeSub40(H,node,frame,id,spots)??sub32(H,node,frame,id,spots);if(fresh)return fresh;
 const spot=id==='missile'?spots.top:spots.rear;
 const shell=group(node,...spot), lid=group(shell), socket=group(shell);shell.name='sub:'+id;
 const steel=solid(T,0xaebdc6,.32), coal=solid(T,0x263949), skin=solid(T,frame==='ostrich'?0xaaa78b:0xe8eef2);
 const trim=solid(T,colors[id]), light=glow(T,colors[id]);
 for(const s of [-1,1])spindle(shell,[s*.052,-.035,-.066],[s*.095,-.04,.025],.019,steel,7);
 if(id==='missile'){
  panel(lid,shape(.132,.060),.157,coal,0,0,0,.010);
  panel(lid,shape(.115,.047),.132,skin,0,.025,-.012,.008);
  for(let j=0;j<3;j++){
   const x=(j-1)*.061;
   panel(shell,poly(8,.029),.018,trim,x,-.006,-.085,.003);
   panel(shell,poly(8,.018),.02,coal,x,-.006,-.099,.002);
   panel(shell,poly(6,.010),.002,light,x,-.006,-.111);
  }
  socket.position.set(0,-.006,-.116);
 }else if(id==='pulse'){
  panel(shell,poly(9,.142,.103),.092,coal,0,0,0,.012);
  panel(shell,poly(9,.123,.089),.029,skin,0,0,.053,.006);
  panel(shell,poly(9,.100,.072),.022,trim,0,0,.071,.007);
  panel(lid,poly(9,.075,.061),.023,coal,0,0,.085,.004);
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4;
   const fin=panel(lid,shape(.013,.046),.017,steel,Math.sin(a)*.067,Math.cos(a)*.054,.102,.004);
   fin.rotation.z=-a;
  }
  puff(lid,0,0,.123,.038,.033,.014,light,10);
  socket.position.set(0,0,.14);
 }else{
  const fork=shape(.124,.074);
  panel(shell,fork,.096,coal,0,0,0,.007);
  panel(shell,shape(.107,.058),.055,steel,0,0,.058,.007);
  for(let s of [-1,1]){
   panel(shell,shape(.034,.062),.078,trim,s*.074,.011,.061,.006);
   spindle(shell,[s*.072,.025,.055],[s*.115,.052,.146],.013,coal,7);
  }
  panel(lid,shape(.081,.044),.025,coal,0,-.021,.104,.005);
  for(let j=0;j<3;j++)panel(lid,shape(.013,.024),.004,j===1?steel:trim,(j-1)*.041,-.024,.12,.002);
  socket.position.set(0,-.058,.148);
 }
 stamp(shell,icons[id],'#f9f2d5',.060,.026,.087,.026,id==='missile'?.081:.105);
 return {shell,lid,socket};
}
export function makeEngineEquipment(H,nozzle,frame,id,mouth){
 const {T,group,lat,panel,spindle}=H;
 const spots=findSpots(frame),fresh=part441(H,nozzle,frame,id,'engine',spots)??engine41(H,nozzle,frame,id,spots,mouth)??makeEngine40(H,nozzle,frame,id,spots)??engine32(H,nozzle,frame,id,spots);if(fresh)return fresh;
 const r=spots.engine,y=frame==='ostrich'?.33:(mount32(frame)?0.14:0.166);
 const shell=group(nozzle,0,y,0);shell.name='engine:'+id;
 const steel=solid(T,0xaac1c8,.38), coal=solid(T,0x293c4a,.17), trim=solid(T,colors[id],.38);
 const scale=id==='bison'?1.22:id==='feather'?1.02:1.09;
 lat(shell,[[-.076,r*scale*.88,r*scale*.88],[-.049,r*scale,r*scale],[.045,r*scale*.97,r*scale*.97],[.067,r*scale*.86,r*scale*.86]],steel,0,0,0,id==='bison'?10:11,.74);
 lat(shell,[[.024,r*scale,r*scale],[.046,r*scale*1.02,r*scale*1.02],[.057,r*scale*.91,r*scale*.91]],trim,0,0,0,10,.75);
 if(id==='feather'){
  for(let j=0;j<3;j++){
   const a=j*Math.PI*2/3,x=Math.cos(a),z=Math.sin(a),fin=group(shell,x*r,0,z*r);fin.rotation.y=-a;
   panel(fin,[[0,-.092],[.039,-.057],[.046,.036],[.009,.064],[0,.059]],.018,coal,0,0,0,.004);
   panel(fin,[[.009,-.065],[.032,-.042],[.035,.030],[.014,.045]],.007,trim,0,0,.012,.002);
  }
 }else if(id==='bison'){
  for(let j=0;j<6;j++){const a=j*Math.PI/3,x=Math.cos(a),z=Math.sin(a);
   spindle(shell,[x*r*1.11,-.069,z*r*1.11],[x*r*1.19,.044,z*r*1.19],.012,coal,6);
  }
 }else{
  const stripe=lat(shell,[[-.043,r*1.1,r*1.1],[-.021,r*1.1,r*1.1]],trim,0,0,0,10);stripe.rotation.y=.30;
 }
 return shell;
}
export function makeSupportEquipment(H,node,frame,id){
 const {T,group,lat,panel,spindle,puff,stamp}=H;
 const spots=findSpots(frame),fresh=part441(H,node,frame,id,'support',spots)??support41(H,node,frame,id,spots)??makeSupport40(H,node,frame,id,spots)??support32(H,node,frame,id,spots);if(fresh)return fresh;
 const shell=group(node,...spots.support);shell.name='support:'+id;
 const coal=solid(T,0x293b49), steel=solid(T,0xaebec3,.35), trim=solid(T,colors[id]), lamp=glow(T,colors[id]);
 if(id==='tank'){
  for(const side of [-1,1]){
   const x=side*.093;
   lat(shell,[[-.108,.034,.045],[-.075,.064,.057],[.071,.065,.059],[.112,.043,.045],[.124,.026,.029]],steel,x,0,.023,11,.77);
   lat(shell,[[-.044,.066,.060],[-.023,.067,.062],[.040,.066,.062]],trim,x,0,.023,11,.77);
   spindle(shell,[x,-.076,-.030],[x*1.17,-.038,.082],.013,coal,7);
   puff(shell,x,.008,.085,.022,.016,.012,lamp,7);
  }
  spindle(shell,[-.091,.073,.01],[.091,.073,.01],.011,coal,6);
 }else{
  panel(shell,poly(6,.135,.104),.079,coal,0,0,0,.011);
  panel(shell,poly(6,.111,.083),.028,steel,0,0,.048,.006);
  panel(shell,poly(6,.083,.062),.008,trim,0,0,.068,.004);
  panel(shell,poly(6,.052,.041),.015,coal,0,0,.075,.004);
  for(let j=0;j<6;j++){const a=j*Math.PI/3;
   puff(shell,Math.sin(a)*.072,Math.cos(a)*.058,.087,.009,.008,.007,lamp,6);
  }
 }
 stamp(shell,icons[id],'#dfece1',.058,.024,0,id==='tank'?-.044:0,.092);
 return shell;
}
export const equipmentJet=(id,frame)=>{
 const custom=gearColors441[id]?[gearColors441[id],0xf0ffff,id==='longtail'?1.06:.88,1]:jet40(id)??jet32(id);if(custom)return custom;
 if(id==='feather')return [0x82ddff,0xf2ffff,.72,.84];
 if(id==='bison')return [0xffac67,0xffedd2,1.13,1.17];
 return [0x8ee7ff,0xdfedff,frame==='ostrich'?.77:1,.97];
};
export function stampGhostGear(H,ghost,frame,gear){
 const {T,panel,spindle,lat}=H;
 const node=H.group(ghost);node.name='swappable gear LOD';
 const spots=findSpots(frame);
 const mg=gear.main,col=solid(T,gearColors441[mg]??gearColor40(mg)??gearPaint32(mg)??0x546d81);
 const dz=gunLengths441[mg]??gearLength40(mg)??gearLength32(mg)??(mg==='needle'?.53:mg==='gattling'?.39:.34);
 const mains={
  doublet:[.028,.051,2],stitch:[.020,.034,2],breaker:[.064,0,1],machine:[.036,0,1],needle:[.019,0,1],gattling:[.063,0,1],hyena:[.038,.031,1],
  twinbee:[.021,.038,2],longbow:[.035,0,1],blaster:[.082,0,1],talon:[.030,.029,2],
  harpoon:[.027,.023,1],vector:[.022,0,1],jackhammer:[.054,0,1],whisper:[.045,0,1],
  scissor:[.021,.055,2],metronome:[.029,0,1],thorn:[.036,0,1],bulkhead:[.084,0,1],squall:[.029,.020,1]
 };
 const [f,gap,count]=mains[mg]??mains.machine;
 if(!stampPart438Lod(H,node,mg,'main',spots)){
 for(let i=0;i<count;i++){
  const x=.31+(mg==='talon'?0:(i-(count-1)/2)*2*gap),y=.70+(mg==='talon'?(i-.5)*2*gap:0);
  spindle(node,[x,y,.19],[x,y,.19-dz],f,col,5);
 }
 if(count===1&&gap)panel(node,[[-.032,-f],[.020,-f],[gap+.023,f],[gap*.8,f*1.3]],.027,col,.31,.70,.19-dz*.58,0);
 }
 const pods={
  crownpod:[.10,.081,.073,7],sidecar:[.116,.035,.086,5],keel:[.13,.032,.046,5],missile:[.12,.055,.071,6],pulse:[.122,.074,.041,8],mine:[.13,.043,.084,4],jackal:[.078,.074,.072,6],
  flashpulse:[.13,.035,.056,6],skynet:[.134,.054,.037,4],wasp:[.147,.045,.078,6],thunderfall:[.12,.073,.064,5],
  ramshield:[.15,.074,.042,6],smoketail:[.14,.04,.080,4],bunker:[.103,.072,.080,8],ghost:[.069,.094,.045,4],
  sidejet:[.139,.043,.057,5],anchor:[.083,.061,.066,7],crossbolt:[.084,.048,.127,4],deflector:[.119,.085,.031,4],wakecutter:[.11,.045,.088,5]
 };
 const [x,y,z,n]=pods[gear.sub]??pods.missile;
 if(!stampPart438Lod(H,node,gear.sub,'sub',spots))panel(node,poly(n,x,y),z,solid(T,colors[gear.sub]??gearColors441[gear.sub]??gearColor40(gear.sub)??gearPaint32(gear.sub)??0x6e8fab),0,.91,.46,0);
 const supports={aimcradle:[.076,.052,7],finstop:[.125,.033,4],rudderguard:[.12,.066,5],tank:[.094,.041,8],shield:[.112,.063,6],gyro:[.079,.079,10],reaper:[.063,.050,4],
 quickvalve:[.082,.042,4],airintake:[.094,.038,5],submagazine:[.110,.042,4],altimeter:[.037,.107,5],impactguard:[.119,.054,4],
 quickcooler:[.09,.054,7],heatsink:[.103,.047,4],jammer:[.113,.053,3],turnbrace:[.101,.047,6],resonance:[.089,.051,7],
 targetrelay:[.102,.044,8],lamella:[.114,.059,4],sealduct:[.098,.056,5]};
 const [u,v,sN]=supports[gear.support]??supports.tank;
 if(!stampPart438Lod(H,node,gear.support,'support',spots))panel(node,poly(sN,u,v),.044,solid(T,colors[gear.support]??gearColors441[gear.support]??gearColor40(gear.support)??gearPaint32(gear.support)??0x6e8fab),0,.61,.55,0);
 const engine=gear.engine,jet=solid(T,colors[engine]??gearColors441[engine]??gearColor40(engine)??gearPaint32(engine)??0x72a5b3,.36);
 const [rr,ell,facet]=({
 longtail:[.061,.146,7],pivot:[.049,.076,9],tugboat:[.078,.093,6],sprinter:[.058,.071,7],feather:[.047,.062,5],bison:[.077,.085,7],grim:[.068,.088,7],spark:[.051,.074,5],
 cruiser:[.060,.112,7],mammoth:[.085,.099,7],atlas:[.066,.104,6],fallline:[.050,.094,6],
 redline:[.051,.102,6],ratchet:[.061,.083,5],shade:[.063,.083,7],iris:[.066,.063,5],
 trim:[.049,.089,6],widevane:[.057,.078,5],torquevane:[.070,.083,7],ramair:[.067,.091,6]
 })[engine]??[.058,.071,7];
 const span=mounts41(frame)?.span??mounts40(frame)?.span??frameNozzle32(frame)?.[0]??(frame==='ostrich'?.35:frame==='swallow'?.21:.17);
 if(!stampPart438Lod(H,node,engine,'engine',spots))for(const side of [-1,1]){
  const nozzle=lat(node,[[0,rr,rr*.91],[ell*.30,rr*1.08,rr*.99],[ell,rr*.80,rr*.81]],jet,side*span,.735,.445,facet,.76);
  nozzle.rotation.x=Math.PI/2;
 }
 return node;
}

import {makeMain438Art,makePart438Art} from './rig-parts-438-art.js';
import {buildFrame438,stampFrame438Lod} from './rig-frames-438-art.js';
import {FRAMES438,IDS438} from './catalog-438.mjs';
import {FRAMES441} from './catalog-441.mjs';
const skins={
 raven:[0x20252e,0x111924,0x625697,0x91acff],
 rosefinch:[0xf4e8e2,0xa14461,0xf096ad,0xffe4c7],
 victoria:[0x7655a9,0x35254f,0xd3a95c,0xdbcaff],
 archaeopteryx:[0xb6a183,0x4a4032,0xe8cba1,0x79caba],
 sociable:[0xc8ae71,0x435c58,0xedd8a4,0xc7e8d5],
 ribbontail:[0xeee8d2,0x23394b,0xbca46b,0xa5f5ef],
 gyr:[0xe8edeb,0x263544,0xc04537,0x94dafa],
 avocet:[0xe5e9de,0x253832,0x7ca78f,0xa7f5cc],
 gannet:[0xc4ab83,0x36505a,0x697e8b,0xfdca79]
};
const mount=(w,z,y,span,eng)=>({top:[0,y+.08,z-.1],rear:[0,.23,z+.14],support:[0,.07,z+.12],engine:eng,span,rackY:.23,armour:[w,y*.7,z]});
const mounts={
 raven:mount(.21,.49,.4,.26,.085),
 rosefinch:mount(.16,.40,.36,.19,.062),
 victoria:mount(.25,.48,.46,.29,.088),
 archaeopteryx:mount(.23,.48,.39,.27,.081),
 sociable:mount(.20,.43,.39,.25,.068),
 ribbontail:mount(.17,.42,.36,.23,.072),
 gyr:{top:[0,.433,.286],rear:[0,.237,.500],support:[0,.095,.51],engine:.080,span:.27,rackY:.238,armour:[.21,.34,.44]},
 avocet:{top:[0,.365,.246],rear:[0,.236,.408],support:[0,.105,.451],engine:.065,span:.19,rackY:.214,armour:[.16,.25,.37]},
 gannet:{top:[0,.451,.296],rear:[0,.215,.605],support:[0,.033,.562],engine:.105,span:.304,rackY:.238,armour:[.26,.31,.50]}
};
export const mounts441=id=>mounts[id];
const round=(n,rx,ry=rx)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*Math.PI*2/n;return [Math.sin(a)*rx,Math.cos(a)*ry];});
const shape=(T,color,metalness=.24)=>new T.MeshStandardMaterial({color,roughness:.44,metalness,side:T.DoubleSide});
const shine=(T,color)=>new T.MeshBasicMaterial({color,toneMapped:false,side:T.DoubleSide});
export function frame441(root,id,H,{lod=false,mono=false}={}){
 const {T,group,wing,panel,lat,spindle,stamp}=H,S=mounts[id];
 if(FRAMES438.includes(id))return buildFrame438(root,id,H,S,{lod,mono});
 const [paint,dark,trim,jet]=skins[id],body=shape(T,mono?0x82918f:paint),skin=shape(T,mono?0x485153:dark,.40),mark=shape(T,trim),light=shine(T,jet);
 const N=lod?6:10,b=lod?0:.008,hull=(v,z,d,mat=body)=>panel(root,v,d,mat,0,0,z,b);
 const lid=group(root,...S.top),subShell=group(lid);
 const p=(sx,sy,z,d,mat)=>hull(round(6,sx,sy).map(([x,y])=>[x,y+.225]),z,d,mat);
 const panels=[],parts=[];
 if(id==='gyr'){
  hull([[-.25,.18],[-.236,.405],[-.13,.503],[.13,.503],[.236,.405],[.25,.18],[.14,.064],[-.14,.064]],.305,.242);
  p(.216,.159,.441,.070,skin);
  for(const x of [-.124,-.062,0,.062,.124])spindle(root,[x,.158,.483],[x,.420,.444],.01,skin,6);
  if(!lod)stamp(root,'AR-26','#f5f1de',.11,.026,0,.21,.482);
 }else if(id==='avocet'){
  lat(root,[[.075,.065,.044],[.135,.096,.101],[.246,.117,.152],[.375,.089,.101],[.41,.030,.028]],body,0,0,.238,N,.74);
  p(.074,.146,.389,.041,skin);
  spindle(root,[0,.15,.316],[0,.47,.40],.022,mark,N);
  if(!lod)stamp(root,'VX-17','#e9ffeb',.09,.022,0,.27,.418);
 }else{
  for(const side of [-1,1]){
   lat(root,[[-.044,.064,.072],[.045,.114,.132],[.198,.133,.173],[.316,.105,.165],[.424,.076,.11],[.474,.040,.06]],skin,side*.151,0,.359,N,.67);
   const f=[[-.107,.187],[-.074,.328],[.035,.409],[.113,.302],[.094,.085],[0,.064],[-.102,.098]];
   panel(root,f,.106,body,side*.152,0,.50,b);
  }
  hull([[-.148,.12],[-.124,.248],[-.059,.296],[.059,.296],[.124,.248],[.148,.12],[-.127,.08]],.372,.235,body);
  if(!lod)stamp(root,'BW-33','#fbdfba',.117,.026,0,.18,.438);
 }
 for(const sign of [-1,1]){
  const nx=S.span*sign,hinge=group(root,sign*(id==='avocet'?.117:.202),id==='gannet'?.350:.40,.275);
  const flip=pts=>pts.map(([x,z])=>[x*sign,z]);
  const flap=group(hinge),vent=group(root,nx,.27,.382),spoiler=group(hinge);
  if(id==='gyr'){
    wing(hinge,flip([[0,.16],[.24,.24],[.52,.18],[.72,.028],[.73,-.089],[.37,-.10],[.08,-.137]]),.052,body,0,0,0,b);
    wing(flap,flip([[.08,.126],[.40,.105],[.63,-.027],[.36,-.151],[.07,-.12]]),.031,mark,0,-.115,.012,b);
    if(!lod)for(const x of [.54,.61,.67])wing(hinge,flip([[x,.046],[x+.022,.036],[x+.015,-.069],[x-.014,-.065]]),.004,skin,0,.029,0,0);
  }else if(id==='avocet'){
    wing(hinge,flip([[0,.098],[.23,.163],[.43,.113],[.59,.018],[.74,-.22],[.70,-.211],[.54,-.074],[.30,-.035],[.05,-.137]]),.034,skin,0,0,0,b);
    wing(flap,flip([[.015,.094],[.230,.128],[.49,.052],[.39,-.064],[.042,-.094]]),.030,mark,0,-.006,0,b);
    panel(hinge,flip([[0,0],[.10,-.035],[.143,.035],[.165,.059],[.082,.06],[0,.034]]),.024,skin,sign*.57,.023,.065,b);
  }else{
    wing(hinge,flip([[0,.246],[.26,.167],[.39,.041],[.39,-.092],[.101,-.14],[0,-.069]]),.075,body,0,0,0,b);
    const beam=panel(flap,flip([[0,-.012],[.08,.01],[.23,.24],[.22,.30],[.15,.265],[.05,.105]]),.042,skin,0,0,.093,b);
    for(let k=0;k<3;k++){
     const a=.025+.032*k;
     panel(vent,round(4,.018,.008),.006,light,sign*.053,.01+k*.029,.254+a,b);
    }
  }
  const noz=group(root,nx,id==='avocet'?.183:.162,id==='gannet'?.545:id==='gyr'?.48:.405),mouth=group(noz,0,0,.116);
  const size=S.engine*(id==='gannet'?1.06:1);
  panel(noz,round(id==='avocet'?8:4,size*1.2,size*.93),.22,skin,0,0,.055,b);
  panel(mouth,round(id==='avocet'?8:4,size*.82,size*.57),.018,mark,0,0,.040,b);
  const flame=lat(mouth,[[0,size*.6,size*.44],[.19,size*.36,size*.22],[.46,.003,.003]],light,0,0,.036,lod?4:6);
  flame.rotation.x=Math.PI/2;
  const fireCore=lat(mouth,[[0,size*.29,size*.21],[.23,.003,.003]],shine(T,0xf9feff),0,0,.056,5);fireCore.rotation.x=Math.PI/2;
  panels.push({sign,hinge,flap,vent});
  parts.push({s:sign,noz,mouth,hinge,flap,spoiler,vent,flame,fireCore});
 }
 const smooth=(obj,key,to,dt)=>{obj[key]+=(to-obj[key])*(1-Math.exp(-dt*16));};
 function animate(dt,s){
  const folded=!!(s.frameFold441||s.folded),slide=Math.sign(s.slideSign43??s.slideBank43??0),drift=s.airSlide43||s.sliding||s.slideDuration43>0;
  for(const {sign,hinge,flap,vent} of panels){
   const same=drift&&slide===sign;
   smooth(hinge.rotation,'z',id==='gyr'?sign*(folded?-.32:.085):id==='avocet'?sign*(same?-.72:.14):sign*(s.wake441?-.11:.48),dt);
   smooth(flap.rotation,'y',sign*(id==='avocet'&&same?.55:id==='gyr'&&folded?.29:.04),dt);
   smooth(vent.rotation,'x',s.wake441||same?.37:0,dt);
  }
 }
 root.name='441:'+id;root.userData.frameArchitecture=id;
 return {parts,lid,subShell,moving:panels.flatMap(q=>[q.hinge,q.flap,q.vent]),animate};
}
export function ghost441(parent,id,H){
 const root=H.group(parent,0,.584,0);root.rotation.x=-.225;
 if(FRAMES438.includes(id)){stampFrame438Lod(root,id,H,mounts[id]);return root;}
 const m=frame441(root,id,H,{lod:true});root.userData.anim441=m.animate;return root;
}
const colors438=[0x625697,0xe392ab,0xbb9c5b,0xcbb294,0x77988b,0xa7d9d7];
 export const gearColors441=Object.freeze({...Object.fromEntries(FRAMES438.flatMap((_,i)=>Object.keys(IDS438).map(k=>[IDS438[k][i],colors438[i]]))),doublet:0xe0eaed,crownpod:0xc64e39,longtail:0x77c7ee,aimcradle:0x6a8fb8,stitch:0x88b397,sidecar:0x748e74,pivot:0x97bca0,finstop:0xbccdbf,breaker:0xa88b69,keel:0x607e89,tugboat:0xefb75d,rudderguard:0xd2a675});
export const gunLengths441={...Object.fromEntries(IDS438.main.map((id,i)=>[id,[.37,.28,.39,.42,.33,.50][i]])),doublet:.43,stitch:.30,breaker:.38};
export function main441(H,node,frame,id){
 if(!Object.hasOwn(gunLengths441,id))return null;
 const {T,group,panel,spindle,stamp}=H, s=mounts[frame], dim=id==='breaker'?.068:id==='doublet'?.042:.031;
 const coal=shape(T,0x253441),steel=shape(T,0xa1afb2,.42),accent=shape(T,gearColors441[id]),L=gunLengths441[id];
 const upgraded=makeMain438Art(H,node,id,s?.rackY,L);if(upgraded)return upgraded;
 const rail=group(node,.26,s?.rackY??.235,.252),swivel=group(rail),gun=group(swivel),car=group(gun),telescope=group(node),flash=group(gun,0,0,-L);
 rail.name='main:'+id;flash.visible=false;
 panel(rail,round(6,.072,.045),.184,steel,0,0,.062,.006);
 const newGun=IDS438.main.indexOf(id);
 const widths=id==='breaker'||newGun===0||newGun===3?[0]:newGun===2?[-1,0,1]:[-1,1];
 for(const k of widths){
  const x=k*(id==='stitch'?.050:.068),start=k*.023;
  spindle(car,[x,.021,start],[x,.021,-L+start],dim*.69,accent,id==='breaker'?6:7);
  panel(car,round(id==='breaker'?5:6,dim,dim*.74),.081,coal,x,.019,-L+start,.004);
  panel(car,round(6,dim*.48),.004,steel,x,.019,-L-.043+start,.001);
 }
 for(let n=0;n<(id==='breaker'?3:2);n++)panel(gun,round(6,dim*1.44,dim*.94),.028,n%2?coal:steel,0,.016,-.11-n*.077,.003);
 panel(flash,round(7,.033,.036),.035,shine(T,0xeafcff),0,.020,-.055,0);
 stamp(rail,id.toUpperCase(),'#f3e9d9',.074,.02,0,.04,.16);
 const heat=new T.MeshStandardMaterial({color:0x7a9194,emissive:0xffb18a,metalness:.43,roughness:.4});
 panel(car,round(6,dim*.7,dim*.42),.11,heat,0,.035,-.225,.003);
 spindle(telescope,[0,0,0],[.9,0,0],.021,steel,6);
 const g={rail,swivel,gun,car,flash,telescope,heat,muzzleZ:-L-.043,moving:[swivel,car],anchors:[flash]};
 return g;
}
export function part441(H,parent,frame,id,kind,spots){
 if(!Object.hasOwn(gearColors441,id))return null;
 const upgraded=makePart438Art(H,parent,id,kind,spots);if(upgraded)return upgraded;
 const {T,group,panel,spindle,lat,stamp}=H;
 const col=shape(T,gearColors441[id]), frameMat=shape(T,0x3d5159,.31), bright=shine(T,gearColors441[id]);
 const sub=kind==='sub', motor=kind==='engine', socketAt=sub?(id==='crownpod'?spots.top:spots.rear):motor?[0,.012,0]:spots.support;
 const shell=group(parent,...socketAt), lid=group(shell), socket=group(shell);
 const newid=Object.values(IDS438).find(ids=>ids.includes(id))?.indexOf(id)??-1;
 const r=(motor?spots.engine*.96:sub?.090:.080)*(newid>=0?.80+newid*.07:1),len=newid>=0?.075+newid*.024:id==='longtail'?.19:id==='tugboat'?.133:id==='pivot'?.10:id==='sidecar'?.159:.09;
 shell.name=kind+':'+id;
 if(motor){
  lat(shell,[[-.065,r*.88,r*.84],[-.031,r*1.1,r*.99],[len*.78,r*.95,r*.91],[len,r*.80,r*.80]],frameMat,0,0,0,id==='tugboat'?6:id==='pivot'?9:8,.76);
  const ribs=id==='longtail'?5:id==='pivot'?4:8;
  for(let i=0;i<ribs;i++){
   const a=i*2*Math.PI/ribs;spindle(shell,[Math.cos(a)*r,-.025,Math.sin(a)*r],[Math.cos(a)*r*.9,len*.88,Math.sin(a)*r*.9],.011,col,5);
  }
  return shell;
 }
 const two=newid>=0?newid%2===0:['crownpod','aimcradle','rudderguard','finstop','sidecar'].includes(id);
 for(const sign of two?[-1,1]:[0]){
  const x=sign*r*.62, off=id==='crownpod'?sign*.036:0;
  panel(lid,round(id==='keel'?5:id==='finstop'?4:7,r*(two?.58:1.15),r*.63),len,frameMat,x,off,0,.007);
  panel(lid,round(id==='rudderguard'?4:6,r*.46,r*.46),.029,col,x,off,len*.56,.005);
  spindle(lid,[x,off-r*.35,-len*.4],[x+sign*.019,off-r*.12,len*.52],.009,bright,4);
 }
 socket.position.z=id==='sidecar'?-.12:.13;
 stamp(lid,id.slice(0,3).toUpperCase(),'#f5f0dc',.06,.023,0,.038,len*.57);
 return sub?{shell,lid,socket,moving:[lid]}:shell;
}

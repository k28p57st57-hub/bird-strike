// Authored Bayfront league shell and wing surfaces, -Z forward, +Z thrust.
const MAP = {
 vulture:{mark:'NX-02',name:'ヴァルチャー',paint:0x555068,accent:0xae7cf2,metal:0x8696ab,hull:[.176,.255,.29],pod:[.268,.231,.31,.081],wing:[[0,-.10],[.27,-.18],[.45,-.29],[.78,-.58],[.68,-.34],[.91,-.49],[.76,-.23],[.95,-.29],[.65,-.11],[.41,-.10],[.10,.15],[0,.08]],t:.040, bank:.62,offset:.17},
 hummingbird:{mark:'VX-03',name:'ハミングバード',paint:0xe7ece7,accent:0xef587c,metal:0xa9c6ce,hull:[.105,.162,.24],pod:[.146,.224,.28,.048],wing:[[0,-.07],[.12,-.12],[.52,-.19],[.67,-.31],[.62,-.35],[.36,-.37],[.10,-.23],[0,-.15]],t:.023,bank:1.5,offset:.04},
 albatross:{mark:'AR-12',name:'アルバトロス',paint:0xe2e6da,accent:0x29466f,metal:0x779db3,hull:[.142,.240,.26],pod:[.211,.253,.33,.065],wing:[[0,-.07],[.23,-.09],[.62,-.13],[.97,-.19],[1.24,-.29],[1.16,-.36],[.70,-.34],[.29,-.30],[0,-.24]],t:.031,bank:.33,offset:.09},
 pelican:{mark:'BW-14',name:'ペリカン',paint:0xa5a48f,accent:0xecba4e,metal:0x879ea3,hull:[.295,.382,.33],pod:[.351,.221,.41,.112],wing:[[0,.02],[.15,.035],[.39,-.05],[.58,-.04],[.57,-.23],[.27,-.29],[.15,-.15],[0,-.15]],t:.098,bank:.24,offset:.37},
 eagle:{mark:'BW-21',name:'イーグル',paint:0xd7ded3,accent:0xe5ad52,metal:0x776967,hull:[.192,.285,.31],pod:[.286,.224,.36,.088],wing:[[0,-.04],[.17,.08],[.43,.01],[.73,-.14],[.81,-.33],[.66,-.44],[.61,-.22],[.27,-.29],[.11,-.19],[0,-.17]],t:.089,bank:.56,offset:.22},
 kingfisher:{mark:'VX-05',name:'キングフィッシャー',paint:0xc2e0de,accent:0xf36445,metal:0x377a8b,hull:[.140,.235,.25],pod:[.193,.238,.30,.064],wing:[[0,.06],[.23,-.11],[.39,-.34],[.55,-.54],[.53,-.64],[.44,-.51],[.30,-.41],[.11,-.24],[0,-.17]],t:.036,bank:.9,offset:.16},
 swift:{mark:'VX-09',name:'スイフト',paint:0xf3e7e4,accent:0xe53850,metal:0xacbccc,hull:[.082,.191,.29],pod:[.115,.220,.32,.045],wing:[[0,.0],[.18,-.14],[.74,-.56],[1.01,-.70],[.91,-.72],[.48,-.50],[.17,-.32],[0,-.19]],t:.030,bank:.47,offset:.04},
 woodpecker:{mark:'NX-06',name:'ウッドペッカー',paint:0x5c5a71,accent:0xe74851,metal:0x9ca1ba,hull:[.189,.325,.32],pod:[.252,.220,.39,.092],wing:[[0,-.04],[.21,-.03],[.30,.055],[.51,.00],[.73,-.25],[.64,-.36],[.34,-.34],[.26,-.24],[0,-.21]],t:.063,bank:.84,offset:.23},
 owl:{mark:'NX-11',name:'アウル',paint:0x4b5365,accent:0xbc9bda,metal:0x908899,hull:[.178,.255,.28],pod:[.220,.207,.325,.063],wing:[[0,.0],[.18,.07],[.38,.02],[.66,-.055],[.81,-.16],[.76,-.27],[.66,-.22],[.59,-.34],[.50,-.29],[.38,-.36],[.21,-.28],[0,-.19]],t:.043,bank:.55,offset:.05},
};
export const NEW_FRAMES32=Object.freeze(Object.keys(MAP));
export const frameNozzle32=(id)=>MAP[id]?.pod;
const coal=0x222e41;
const col=(T,color,roughness=.53,metalness=.20)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
const lamp=(T,color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide,toneMapped:false});
const ang=(x,n)=>Math.min(n,Math.max(-n,x));
const smooth=(obj,key,to,dt,r=12)=>{obj[key]+=(to-obj[key])*(1-Math.exp(-r*dt))};
const multi=(outline,s,stretch=1)=>outline.map(([x,z])=>[x*s*stretch,z]);
const inlaid=(outline,x=.85,z=.62)=>outline.map(([a,b])=>[a*x,b*z-.043]);
// Silhouette data also makes an economical audited far model, not a duplicate of a prior plane.
export function makeAirframe32(node,id,H,{lod=false}={}){
 const d=MAP[id];if(!d)return null;
 const {T,group,lat,wing,panel,puff,spindle,ringY,stamp}=H, parts=[], supplements=[];
 const M={ink:col(T,coal,.69),coat:col(T,d.paint),letter:col(T,d.accent,.36),metal:col(T,d.metal,.36,.44),white:col(T,0xeaf1e8,.52),hot:lamp(T,0x83deff,.76),core:lamp(T,0xe5f6ff,.88),lamp:lamp(T,d.accent)};
 node.name=d.mark+' '+d.name;
 const [fw,fh,fz]=d.hull;
 const body=group(node,0,.255,fz), shell=lat(body,[[-.19,.026,.034],[-.14,fw*.55,.084],[.012,fw,.12],[fh*.54,fw*.89,.145],[fh*.92,fw*.59,.105],[fh,fw*.30,.056]],M.ink,0,0,0,lod?6:12,.65);
 const backbone=[[-fw*.86,-.16],[-fw,.015],[-fw*.67,fh*.59],[0,fh*.86],[fw*.59,fh*.53],[fw*.89,.09],[fw*.74,-.165],[0,-.20]];
 panel(body,backbone,.040,M.coat,0,0,.135,.010);
 panel(body,backbone.map(([x,y])=>[x*.69,y*.82]),.010,M.metal,0,.007,.166,.006);
 panel(body,[[-fw*.054,-.15],[-fw*.21,-.043],[fw*.14,fh*.71],[fw*.31,fh*.48],[fw*.023,-.12]],.010,M.letter,0,0,.174,.004);
 if(!lod){
  const grip=group(body,0,-.095,.187);
  for(const s of [-1,1])spindle(grip,[s*fw*.54,-.071,-.032],[s*fw*.61,.052,-.023],.009,M.metal,6);
  stamp(body,d.mark,'#e7edf1',.13,.04,0,.026,.181);
 }
 if(id==='vulture'){
  const neck=group(body,-.11,.26,.008);
  spindle(neck,[0,-.12,0],[.055,.02,-.08],.031,M.metal,7);
  spindle(neck,[.055,.02,-.08],[.021,.132,-.17],.025,M.ink,7);
  panel(neck,[[-.048,-.021],[-.028,.03],[.052,.032],[.060,-.018],[.025,-.042]],.046,M.coat,.023,.135,-.164,.008);
  panel(neck,[[-.031,-.009],[.039,-.009],[.014,.012],[-.017,.012]],.009,M.lamp,.021,.132,-.194,.002);
  supplements.push({part:neck,mode:'neck'});
 } else if(id==='pelican'){
  const bay=group(node,0,-.040,.35);
  const cargo=[[-.282,.071],[-.243,.140],[.229,.14],[.282,.073],[.245,-.073],[.143,-.136],[-.146,-.136],[-.24,-.078]];
  panel(bay,cargo,.34,M.metal,0,0,0,.024);
  panel(bay,cargo.map(([x,y])=>[x*.89,y*.81]),.025,M.ink,0,0,.18,.010);
  for(const s of [-1,1]){const door=group(bay,s*.131,0,.205);
   panel(door,[[-.117,.045],[.117,.045],[.095,-.077],[-.1,-.079]],.037,M.letter,0,0,0,.010);
   for(let i=0;i<3;i++)panel(door,[[-.011,-.044],[.017,-.044],[.034,.038],[.009,.038]],.008,M.ink,(i-1)*.064,-.004,.025,.001);
   supplements.push({part:door,mode:'door',s});
  }
 } else if(id==='kingfisher'){
  const prow=group(node,0,.35,.10);
  spindle(prow,[0,-.07,.018],[0,-.018,-.36],.029,M.ink,7);
  wing(prow,[[-.10,.137],[-.056,0],[0,.39],[.052,0],[.10,.138],[0,.185]],.049,M.metal,0,0,0,.007);
  wing(prow,[[-.057,.085],[0,.343],[.054,.092],[0,.113]],.018,M.letter,0,.028,0,.004);
  supplements.push({part:prow,mode:'neck'});
 } else if(id==='woodpecker'){
  const shank=group(node,0,.448,.425);
  panel(shank,[[-.035,-.034],[-.023,.181],[.019,.278],[.043,.236],[.052,-.07]],.095,M.letter,0,.009,0,.015);
  panel(shank,[[-.010,.035],[-.003,.169],[.023,.198],[.034,.16],[.026,.030]],.020,M.white,0,0,.061,.004);
  supplements.push({part:shank,mode:'fin'});
 } else if(id==='owl'){
  for(const s of [-1,1]){
   const dish=group(node,s*.167,.416,.345);dish.rotation.y=s*.28;
   const r=.115,poly=(n,a)=>Array.from({length:n},(_,i)=>{const z=i*2*Math.PI/n;return [a*Math.sin(z),a*Math.cos(z)]});
   panel(dish,poly(11,r),.068,M.metal,0,0,0,.014);
   panel(dish,poly(11,r*.72),.045,M.ink,0,0,-.039,.007);
   panel(dish,poly(11,r*.42),.010,M.lamp,0,0,-.073,.004);
   supplements.push({part:dish,mode:'dish',s});
  }
 } else if(id==='swift'){
  const keel=group(node,0,.325,.35);
  panel(keel,[[-.024,-.085],[-.018,.119],[.061,.178],[.056,.045],[.039,-.064]],.142,M.letter,0,.105,.096,.006).rotation.y=Math.PI/2;
 }
 for(const s of [-1,1]){
  const [ns,ny,nz,R]=d.pod;
  const pod=group(node,s*ns,ny,nz);
  const length=id==='swift'?.239:id==='pelican'?.164:.181;
  const runner=lat(pod,[[-length-.05,R*.18,R*.35],[-length*.75,R*.89,R*.85],[-.032,R*1.23,R*1.11],[.105,R*1.03,R*1.14],[.20,R*.61,R*.78]],M.coat,0,0,0,lod?6:11,.72);runner.rotation.x=-.58;
  if(!lod)for(let i=0;i<(id==='eagle'?2:3);i++){
   const g=group(pod,s*(R*.87),.034+i*.036,-.021+i*.026);g.rotation.y=s*Math.PI/2;
   panel(g,[[-.033,-.007],[.024,-.010],[.029,.005],[-.03,.011]],.010,i?M.ink:M.letter,0,0,0,.002);
  }
  const noz=group(pod,0,-.028,.102), flared=id==='eagle'||id==='pelican';
  ringY(noz,[[0,R*.78,R*.92],[.055,R*1.08,R],[.115,R*(flared?1.23:.97),R],[.158,R*.87,R*.91]],M.metal,lod?7:11);
  const mouth=group(noz,0,.158,0);
  ringY(mouth,[[0,R*.91,R*.93],[.025,R*.91,R*.96],[.033,R*.71,R*.75]],M.ink,9);
  const flame=lat(mouth,[[0,R*.70,R*.70],[.088,R*.88,R*.86],[.23,R*.51,R*.55],[id==='albatross'?.68:.48,.001,.001]],M.hot.clone(),0,.026,0,8);
  const fireCore=lat(mouth,[[0,R*.35,R*.35],[.083,R*.50,R*.45],[.17,R*.27,R*.23],[.29,.001,.001]],M.core.clone(),0,.031,0,7);
  const hinge=group(pod,s*(R*.86),.096+d.offset*.17,.048);
  hinge.name=(s<0?'左':'右')+'主翼';
  const shape=multi(d.wing,s,(id==='vulture'&&s>0?.74:1));
  wing(hinge,shape,d.t,M.coat,0,0,0,lod?0:.009);
  wing(hinge,inlaid(shape,.84,.57),.009,M.letter,0,d.t*.55+.011,.024,.002);
  if(!lod){
   spindle(hinge,[s*.046,.012,.017],[s*.207,.023,-.128],.010,M.metal,7);
   wing(hinge,inlaid(shape,.70,.40),.008,M.ink,0,d.t*.55+.018,.06,.002);
   const tip=shape.reduce((a,b)=>Math.abs(a[0])>Math.abs(b[0])?a:b);
   puff(hinge,tip[0]*.94,.012,-tip[1]*.93,.014,.012,.023,s<0?M.lamp:M.white,7);
  }
  const p= (id==='albatross'?.44:id==='hummingbird'?.23:id==='pelican'?.20:.27);
  const flap=group(hinge,s*p,-.005,.122),spoiler=group(hinge,s*(p*.62),.012,.141),vent=group(pod,0,.112,.105);
  if(!lod){
   wing(flap,multi([[0,0],[.27,-.068],[.28,-.183],[.095,-.147],[0,-.085]],s),.022,M.metal,0,0,0,.004);
   wing(spoiler,multi([[0,.007],[.23,-.028],[.21,-.136],[.025,-.088]],s),.019,M.letter,0,.018,0,.004);
   for(let i=0;i<3;i++)panel(vent,[[-R*.48,-.006],[R*.5,-.006],[R*.39,.010],[-R*.38,.012]],.013,M.ink,0,i*.016,i*.016,.002);
  }
  if(id==='hummingbird'||id==='albatross'||id==='eagle'||id==='owl'){
   const a=group(pod,s*(id==='albatross'?.38:.083),id==='hummingbird'?-.083:.001,.198);
   a.name=id==='hummingbird'?'独立下翼':id==='eagle'?'鉤爪補助噴射口':id==='owl'?'羽毛消音フラップ':'折り畳み外翼';
   const tailShape=id==='hummingbird'?[[0,0],[.23,-.069],[.55,-.32],[.38,-.33],[.19,-.23],[0,-.15]]:id==='eagle'?[[0,0],[.18,-.06],[.25,-.28],[.18,-.34],[.15,-.18],[.035,-.11]]:id==='owl'?[[0,0],[.35,-.03],[.51,-.13],[.42,-.248],[.286,-.197],[.183,-.25],[0,-.17]]:[[0,.04],[.57,-.042],[.65,-.135],[.61,-.225],[0,-.142]];
   wing(a,multi(tailShape,s),.026,id==='hummingbird'?M.letter:M.metal,0,0,0,.005); supplements.push({part:a,mode:'tail',s});
  }
  if(id==='woodpecker')for(let i=0;i<3;i++){
   const a=group(pod,s*.026,.098+i*.031,.095+i*.038);
   panel(a,[[-.070,0],[.070,0],[.067,.02],[-.068,.02]],.11,i%2?M.metal:M.letter,0,0,0,.003);
   supplements.push({part:a,mode:'heat',s});
  }
  if(id==='swift'){
   const a=group(pod,s*.046,.097,.024);
   wing(a,multi([[0,0],[.123,-.069],[.241,-.254],[.150,-.216],[0,-.09]],s),.016,M.metal,0,0,0,.003);
   supplements.push({part:a,mode:'tail',s});
  }
  if(id==='eagle')spindle(pod,[s*.12,-.04,.191],[s*.15,-.12,.29],.027,M.ink,8);
  parts.push({s,noz,mouth,flame,fireCore,hinge,flap,spoiler,vent});
 }
 const lid=group(node,0,.435,fz+.08);panel(lid,[[-.107,-.038],[-.091,.049],[.086,.048],[.108,-.022],[.074,-.05],[-.062,-.05]],.051,M.ink,0,0,0,.006);
 function animate(dt,state){
  const bank=ang(Number(state.turn??state.bank)||0,.9),brake=ang(Number(state.brakeAmount)||0,1),heat=ang(Number(state.heat)||0,1);
  for(const {part,s,mode} of supplements){
   if(mode==='tail'){
    smooth(part.rotation,'z',s*(d.bank*bank*.33+brake*.39),dt,id==='hummingbird'?26:14);
    smooth(part.rotation,'y',s*((state.dive?.58:0)+d.bank*bank*.29),dt);
   }else if(mode==='door')smooth(part.rotation,'y',s*(state.sub?.72:0),dt);
   else if(mode==='heat')smooth(part.rotation,'x',.72*Math.max(heat,state.fire?.43:0),dt,24);
   else if(mode==='dish')smooth(part.rotation,'y',s*.28+bank*.34,dt);
   else if(mode==='neck')smooth(part.rotation,'x',state.dive?.36:-.16*brake,dt,16);
   else smooth(part.rotation,'z',bank*.24,dt);
  }
  if(id==='swift'||id==='hummingbird'){
   const target=state.boost&&id==='swift'?-.43:state.dive&&id==='hummingbird'?.19:0;
   for(const q of parts){q.hinge.rotation.y+=q.s*target*.19;q.flap.rotation.z=bank*.30*q.s;}
  }
 }
 return {parts,lid,subShell:lid,animate,moving:supplements.map(x=>x.part)};
}

// Each distant hull retains its identifying outline. No hinge, vent, or decal draw calls.
export function makeGhostAirframe32(node,id,H){
 const d=MAP[id],{T,group,lat,wing,panel,spindle}=H;if(!d)return;
 const body=col(T,d.paint),trim=col(T,d.accent),steel=col(T,d.metal,.37,.4),dark=col(T,coal);
 const hot=lamp(T,id==='pelican'?0xffb066:id==='owl'?0xafaefa:0x90d6f2,.83);
 const [hw,hh,hz]=d.hull,[w,y,z,r]=d.pod;
 const raised=y+.495;
 lat(node,[[-.105,hw*.61,.07],[.061,hw,.12],[hh*.65,hw*.62,.09]],dark,0,.65,hz,6,.72);
 for(const s of [-1,1]){
  const sh=multi(d.wing,s,id==='vulture'&&s>0?.74:1),bx=s*(w+r*.65),by=raised+.073,bz=z+.037;
  wing(node,sh,d.t,body,bx,by,bz,0);
  wing(node,inlaid(sh,.8,.56),.013,trim,bx,by+d.t*.65,bz+.011,0);
  const a=lat(node,[[0,r*.62,r*.63],[.095,r,r],[.31,r*.9,r*.96],[.37,r*.61,r*.61]],steel,s*w,raised-.063,z,6,.80);a.rotation.x=-.74;
  lat(node,[[0,r*.51,r*.52],[.099,r*.72,r*.68],[.33,.002,.002]],hot,s*w,raised,z+.234,5).rotation.x=Math.PI/2;
  if(id==='hummingbird'||id==='eagle'||id==='owl'){
   const x=id==='hummingbird'?.48:id==='owl'?.42:.24;
   wing(node,multi([[0,.026],[.18,-.05],[x,-.30],[x*.80,-.39],[.08,-.171],[0,-.12]],s),.021,steel,s*(w+.045),raised-.04,z+.20,0);
  }
  if(id==='owl'){
   const c=Array.from({length:8},(_,i)=>[.089*Math.sin(i*Math.PI/4),.083*Math.cos(i*Math.PI/4)]);
   panel(node,c,.058,steel,s*.142,raised+.186,z+.049,0);
  }
 }
 if(id==='pelican')panel(node,[[-.242,-.081],[-.251,.072],[.227,.072],[.245,-.09],[.157,-.14],[-.158,-.142]],.29,steel,0,.53,.43,0);
 if(id==='woodpecker'||id==='swift')panel(node,[[-.016,-.041],[-.021,.138],[.035,.226],[.06,.139],[.052,-.04]],id==='woodpecker'?.12:.235,trim,0,.945,.406,0).rotation.y=Math.PI/2;
 if(id==='vulture'){spindle(node,[-.10,.898,.29],[-.09,1.055,.121],.022,steel,5);spindle(node,[-.09,1.055,.121],[-.147,1.14,.094],.019,trim,5);}
 if(id==='kingfisher')wing(node,[[-.095,.05],[-.052,0],[0,.347],[.049,0],[.10,.051],[0,.11]],.038,trim,0,.833,.129,0);
}

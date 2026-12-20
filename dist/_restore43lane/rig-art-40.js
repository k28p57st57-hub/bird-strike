// Stage 4 airframe industrial design. All visible surfaces are animated, authored profiles.
const DB={
 peacock:{label:'AR-31',colors:[0xede8dd,0x273f61,0xd8a449,0x71f0d5],span:.23,r:.067,z:.304,back:.37,
 outline:[[0,.09],[.15,.034],[.40,-.035],[.60,-.18],[.55,-.29],[.29,-.19],[.11,-.18],[0,-.10]]},
 crane:{label:'AR-25',colors:[0xf7ead1,0x413d43,0xa9373c,0xf8dca8],span:.245,r:.054,z:.28,back:.32,
 outline:[[0,.11],[.23,.105],[.53,.069],[.87,-.011],[1.12,-.115],[1.17,-.18],[1.06,-.178],[.82,-.142],[.53,-.116],[.21,-.092],[0,-.14]]},
 shrike:{label:'VX-14',colors:[0xa4aeb4,0x20242e,0xc57840,0x8ce4f2],span:.16,r:.055,z:.255,back:.31,
 outline:[[0,.08],[.41,.145],[.59,.04],[.61,-.035],[.36,-.235],[.25,-.272],[.075,-.205],[0,-.16]]},
 hornbill:{label:'BW-27',colors:[0xeee0ba,0x39454a,0xe2a82e,0xffb97c],span:.322,r:.121,z:.354,back:.45,
 outline:[[0,.115],[.16,.147],[.36,.105],[.50,-.033],[.55,-.19],[.45,-.24],[.30,-.19],[.13,-.22],[0,-.18]]},
 frigate:{label:'NX-18',colors:[0x575066,0x231f2e,0x9f303d,0xb4a1fa],span:.219,r:.082,z:.305,back:.346,
 outline:[[0,.146],[.24,.11],[.47,.028],[.71,-.102],[.92,-.257],[1.10,-.440],[1.05,-.462],[.85,-.349],[.67,-.266],[.43,-.225],[.22,-.253],[0,-.184]]}
};
export const FRAMES40=Object.freeze(Object.keys(DB));
export function mounts40(id){const d=DB[id];return d&&{top:[0,id==='hornbill'?.577:.50,d.z+.09],rear:[0,.26,d.back+.19],support:[0,.102,d.back+.145],engine:d.r,span:d.span};}
const poly=(n,rx,ry=rx,off=0)=>Array.from({length:n},(_,i)=>[rx*Math.sin(i*2*Math.PI/n+off),ry*Math.cos(i*2*Math.PI/n+off)]);
const mirror=(a,s)=>a.map(([x,z])=>[s*x,z]);
const clip=(v,L=1)=>Math.max(-L,Math.min(L,v));
const aTo=(a,key,b,dt,k=17)=>{a[key]+=(b-a[key])*(1-Math.exp(-dt*k));};
const mat=(T,color,roughness=.53,metalness=.25)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
const light=(T,color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,toneMapped:false,side:T.DoubleSide});
export function makeAirframe40(root,id,H,{lod=false}={}){
 const d=DB[id];if(!d)return null;
 const {group,lat,wing,panel,spindle,tube,stamp,T,puff}=H;
 const [paint,carbon,mark,energy]=d.colors;
 const M={shell:mat(T,paint,.47,.28),ink:mat(T,carbon,.66,.16),trim:mat(T,mark,.37,.32),st:mat(T,0x91a5ae,.38,.50),core:light(T,energy),plume:light(T,energy,.75),warm:light(T,0xfff5eb,.89)};
 const hd=id==='hornbill', pk=id==='peacock', cr=id==='crane', sh=id==='shrike', fr=id==='frigate';
 const hw=hd?.235:sh?.102:cr?.135:.161, sb=hd?7:lod?6:11, back=d.back;
 root.name=d.label+' | Stage 4 engineering';
 lat(root,[[-.07,hw*.46,.050],[.018,hw*.83,.091],[.18,hw,.111],[.36,hw*.88,.114],[hd?.56:.47,hw*.41,.070]],M.ink,0,0,d.z,sb,hd?.62:.84);
 const spine=hd?[[-hw*.80,-.06],[-hw,.12],[-hw*.79,.34],[-hw*.39,.53],[hw*.38,.54],[hw*.87,.41],[hw,.165],[hw*.66,-.064]]:
 sh?[[-.083,-.06],[-.13,.205],[-.061,.395],[.058,.398],[.137,.200],[.074,-.06]]:
 [[-hw*.66,-.04],[-hw*.88,.15],[-hw*.69,.34],[0,.45],[hw*.69,.34],[hw*.85,.15],[hw*.61,-.04]];
 panel(root,spine,.047,M.shell,0,0,back+.035,lod?0:.012);
 if(!lod){
  panel(root,spine.map(([x,y])=>[x*.57,y*.82+.022]),.013,M.ink,0,0,back+.061,.003);
  for(const s of [-1,1]){
   spindle(root,[s*hw*.69,.045,back+.068],[s*hw*.46,.323,back+.068],.008,M.st,6);
   for(const y of [.09,.32])puff(root,s*hw*.43,y,back+.075,.010,.010,.007,M.trim,6);
  }
  stamp(root,d.label,hd?'#22282c':'#fff3dc',.102,.036,0,.147,back+.079);
 }
 const actuators=[];
 if(pk){
  // Visible five independently hinged stabilizer petals. They rest against the spine.
  for(let i=-2;i<=2;i++){
   const p=group(root,i*.057,.275-Math.abs(i)*.034,back+.044+Math.abs(i)*.018);p.name='fan40:'+i;
   const s=Math.sign(i),h=.254-Math.abs(i)*.017;
   panel(p,[[0,-.055],[-.047,.06],[-.045,h*.75],[-.026,h],[.02,h+.015],[.047,h*.68],[.045,.04],[.016,-.055]],.029,M.shell,0,0,0,lod?0:.005);
   panel(p,[[-.019,.036],[-.023,h*.68],[0,h*.90],[.023,h*.68],[.018,.035]],.007,M.trim,0,0,.019,0);
   if(!lod){panel(p,poly(7,.019,.038),.008,M.ink,0,h*.69,.025,.002);panel(p,poly(7,.010,.023),.005,M.core,0,h*.70,.031);}
   p.rotation.z=-s*(.20+.24*Math.abs(i));p.rotation.x=-.08;
   actuators.push({p,x:-.08,z:p.rotation.z,w:i,type:'fan'});
  }
 }else if(cr){
  const boom=group(root,0,.297,.205);boom.name='sensor40';
  tube(boom,[[0,-.074,.057],[.015,.049,.027],[.011,.174,-.055],[0,.247,-.17]],.033,M.ink,lod?5:12,6);
  tube(boom,[[0,.072,.032],[0,.193,-.035],[0,.264,-.180]],.017,M.st,lod?4:10,5);
  panel(boom,poly(10,.047,.044),.039,M.trim,0,.242,-.172,.006);
  panel(boom,poly(10,.027,.028),.013,M.core,0,.242,-.199,.003);
  actuators.push({p:boom,x:0,z:0,w:0,type:'sensor'});
 }else if(sh){
  const beak=group(root,0,.34,.264);beak.name='sensor40';
  wing(beak,[[-.126,.05],[-.116,.166],[-.057,.298],[0,.465],[.055,.298],[.118,.166],[.126,.05],[0,.035]],.079,M.ink,0,0,0,.008);
  wing(beak,[[-.078,.101],[0,.449],[.077,.102],[0,.151]],.009,M.shell,0,.044,0,.003);
  panel(beak,poly(6,.028,.014),.011,M.core,0,.015,-.294,.002);
  actuators.push({p:beak,x:0,z:0,w:0,type:'sensor'});
 }else if(hd){
  // Upper casqued armored cowl: its shape is not reducible to paired engine boxes.
  const cask=group(root,0,.325,back-.07);cask.name='cask40';
  lat(cask,[[0,.19,.143],[.042,.24,.152,0,.016],[.114,.212,.170,0,.035],[.177,.145,.17,0,.048],[.236,.065,.126,0,.026],[.245,.013,.072]],M.trim,0,0,0,sb,.62);
  panel(cask,[[-.192,.019],[-.16,.075],[-.093,.116],[.11,.123],[.163,.083],[.189,.019],[0,-.016]],.018,M.ink,0,0,.178,.009);
  if(!lod)for(let i=-2;i<=2;i++)panel(cask,[[-.016,-.020],[.012,-.020],[.028,.019],[0,.019]],.008,M.shell,i*.052,.060,.190,.002);
  actuators.push({p:cask,x:0,z:0,w:0,type:'cask'});
 }else if(fr){
  for(const s of [-1,1]){
   const p=group(root,s*.064,.186,.408);p.name='tail40:'+s;
   wing(p,mirror([[0,.067],[.123,.04],[.235,-.065],[.36,-.31],[.389,-.52],[.283,-.461],[.178,-.246],[.047,-.146]],s),.029,M.ink,0,0,0,.005);
   wing(p,mirror([[.048,.019],[.172,-.05],[.29,-.265],[.176,-.191],[.092,-.127]],s),.008,M.trim,0,.021,0,.002);
   actuators.push({p,x:0,z:s*.09,w:s,type:'tail'});p.rotation.z=s*.09;
  }
 }
 const parts=[];
 for(const s of [-1,1]){
  const pod=group(root,d.span*s,hd?.195:.245,d.z);
  const r=d.r;
  const podGeo=lat(pod,[[-.205,r*.35,r*.57],[-.165,r*.77,r*.81],[-.095,r*1.04,r*1.11],[.015,r*(hd?1.25:1.12),r*1.15],[.162,r*.88,r],[.223,r*.74,r*.84]],M.shell,0,0,0,sb,.70);
  podGeo.rotation.x=hd?-.70:cr?-1.06:-.83;
  const noz=group(pod,0,-.039,.115);noz.rotation.x=1.49;
  lat(noz,[[0,r*.75,r*.83],[.04,r,r],[.092,r*1.095,r*1.03],[.151,r*.86,r*.89]],M.st,0,0,0,sb,.81);
  const mouth=group(noz,0,.151,0);
  lat(mouth,[[-.026,r*.90,r*.95],[0,r*.96,r*.98],[.032,r*.89,r*.91]],M.ink,0,0,0,sb);
  const flame=lat(mouth,[[0,r*.75,r*.71],[.11,r*.91,r*.77],[.245,r*.51,r*.47],[fr?.67:.52,.001,.001]],M.plume.clone(),0,.02,0,lod?5:7);
  const fireCore=lat(mouth,[[0,r*.53,r*.52],[.073,r*.55,r*.54],[.226,r*.20,r*.19],[.32,.001,.001]],M.warm.clone(),0,.028,0,lod?5:7);
  const hinge=group(pod,s*r*.82,hd?.113:.09,.025);
  const shP=mirror(d.outline,s), w=hd?.080:cr?.025:.042;
  wing(hinge,shP,w,M.shell,0,0,0,lod?0:.005);
  const stripe=shP.map(([ax,az])=>[ax*(cr?.93:.82)+s*.014,az*(fr?.86:.56)-.025]);
  wing(hinge,stripe,.009,M.trim,0,w*.5+.005,0,lod?0:.003);
  const flap=group(hinge,s*(cr?.49:fr?.40:.22),.009,.14),spoiler=group(hinge,s*(hd?.12:.24),.014,.145), vent=group(pod,s*r*.32,.112,.094);
  const f=cr?[[0,.06],[.41,.026],[.61,-.051],[.6,-.12],[.23,-.094],[0,-.069]]:[[0,.042],[.22,.023],[.31,-.089],[.265,-.132],[.045,-.079],[0,-.073]];
  wing(flap,mirror(f,s),.018,M.st,0,0,0,lod?0:.004);
  if(!lod){
   const x= Math.max(...d.outline.map(a=>a[0]));
   spindle(hinge,[s*.063,w*.64,.017],[s*x*.59,w*.64,fr?.189:.091],.007,M.ink,6);
   wing(spoiler,mirror([[0,.016],[.16,.007],[.20,-.062],[.01,-.055]],s),.017,M.ink,0,0,0,.003);
   for(let j=0;j<(hd?4:3);j++) panel(vent,[[-r*.51,-.007],[r*.48,-.007],[r*.39,.006],[-r*.45,.006]],.014,j===0?M.trim:M.ink,0,j*.016,j*.015,.002);
   const tip=shP.reduce((a,b)=>Math.abs(a[0])>Math.abs(b[0])?a:b);
   puff(hinge,tip[0]*.94,.016,-tip[1]*.99,.014,.010,.029,M.core,6);
  }
  if(sh){
   spindle(pod,[s*.085,.01,.171],[s*.113,-.035,.278],.022,M.trim,7);
   panel(pod,poly(6,.015,.014),.005,M.core,s*.112,-.034,.280,0);
  }
  if(hd){
   const inset=group(pod,s*.069,.057,.053);inset.rotation.y=s*.58;
   panel(inset,[[-.065,-.07],[-.083,.072],[-.034,.135],[.063,.114],[.086,.031],[.052,-.080]],.059,M.ink,0,.018,.096,.009);
   if(!lod)spindle(inset,[s*.029,-.04,.129],[s*.029,.128,.125],.016,M.trim,6);
  }
  parts.push({s,noz,mouth,flame,fireCore,hinge,flap,spoiler,vent});
 }
 const lid=group(root,0,.41,back+.081);
 panel(lid,[[-.064,-.018],[-.072,.026],[-.040,.066],[.035,.064],[.069,.018],[.055,-.03]],.028,M.st,0,0,0,.004);
 function animate(dt,state){
  const brake=clip(state.brakeAmount??0),turn=clip(state.turn??0),roll=clip(state.rollAmount??state.roll??0),hover=state.showcase===true;
  const bank=turn||roll;
  for(const {p,x,z,w,type} of actuators){
   if(type==='fan'){aTo(p.rotation,'z',z-w*(.30*Math.abs(bank)+.36*brake+(state.fan40?.22:0)+(hover?.21:0)),dt,15);aTo(p.rotation,'x',x+brake*.34+Math.abs(roll)*.20,dt);}
   if(type==='sensor'){aTo(p.rotation,'y',(state.static40?.08:.32)*bank,dt,23);aTo(p.rotation,'x',x+brake*.093+(state.dive?.13:0)-(state.static40?.055:0),dt);}
   if(type==='cask')aTo(p.rotation,'x',x+(state.fire?.09:0)+((state.deflect||state.plate40)?.15:0)+brake*.07,dt,23);
   if(type==='tail'){aTo(p.rotation,'z',z+w*(brake*.23+bank*.18),dt);aTo(p.rotation,'y',-w*((state.boost?.16:state.cruise40?.07:0)+bank*.15),dt);}
  }
  for(const {s,hinge,noz,flap} of parts){
   if(sh)aTo(noz.rotation,'y',.71*bank,dt);
   if(cr)aTo(flap.rotation,'y',s*(.28*bank+.37*brake+(hover?.2*Math.sin((state.time??0)*1.4):0)),dt,12);
   if(fr)hinge.rotation.z+=s*.095*brake;
  }
 }
 return {parts,lid,subShell:lid,animate,moving:actuators.map(q=>q.p)};
}
export function makeGhostAirframe40(node,id,H){
 const d=DB[id];if(!d)return;
 const {T,panel,wing,lat,spindle}=H,[p,c,m,e]=d.colors;
 const a=mat(T,p),b=mat(T,c),q=mat(T,m),j=light(T,e,.81);
 const heavy=id==='hornbill',n=heavy?8:6,r=d.r,w=heavy?.22:.132;
 lat(node,[[-.10,w*.56,.067],[.05,w,.112],[.28,w*.88,.098],[heavy?.47:.34,w*.47,.080]],b,0,.65,d.z,n,.72);
 for(const sign of [-1,1]){
  const x=sign*d.span,y=heavy?.677:.726,z=d.z;
  const intake=lat(node,[[0,r*.54,r*.72],[.074,r*1.20,r*1.10],[.245,r*1.12,r*.99],[.37,r*.62,r*.78]],a,x,y-.07,z-.08,n,.70);intake.rotation.x=-.65;
  const blade=mirror(d.outline,sign);
  wing(node,blade,heavy?.065:.035,a,x+sign*.045,y+.073,z+.034,0);
  wing(node,blade.map(([u,v])=>[u*.89+sign*.001,v*.65-.017]),.010,q,x+sign*.045,y+.116,z+.032,0);
  lat(node,[[0,r*.72,r*.71],[.084,r*.87,r*.81],[.164,r*.58,r*.57],[id==='frigate'?.47:.29,.001,.001]],j,x,y-.007,z+.216,5).rotation.x=Math.PI/2;
  if(id==='frigate')wing(node,mirror([[0,.035],[.115,.021],[.36,-.510],[.283,-.447],[.142,-.234],[0,-.120]],sign),.026,b,sign*.064,y-.022,.416,0);
  if(id==='shrike')spindle(node,[x+sign*.085,y-.08,z+.12],[x+sign*.113,y-.105,z+.235],.016,q,5);
 }
 if(id==='peacock')for(let i=-2;i<=2;i++) {
  panel(node,poly(5,.032,.122),.020,Math.abs(i)%2?q:a,i*.061,.965-Math.abs(i)*.045,d.back+.067,0).rotation.z=-i*.30;
 }
 if(id==='crane'){
  spindle(node,[0,.825,.315],[0,1.007,.103],.023,b,5);
  panel(node,poly(7,.039,.041),.034,q,0,1.014,.095,0);
 }
 if(id==='shrike')wing(node,[[-.106,.052],[-.073,.269],[0,.392],[.075,.269],[.106,.056]],.056,q,0,.975,.25,0);
 if(heavy)lat(node,[[0,.18,.14],[.066,.22,.165],[.138,.13,.145],[.226,.032,.089]],q,0,.93,.39,7,.70);
}

const MAIN={
 scissor:['SC',.341,.091,0x83ebd2],metronome:['MT',.37,.055,0xd94b4e],thorn:['TH',.305,.054,0xc58e55],bulkhead:['BH',.298,.132,0xe3b149],squall:['SQ',.34,.046,0xab8deb]
};
const SUB={
 sidejet:['SJ',0x8aeed7],anchor:['AN',0xce5855],crossbolt:['CB',0xcc8f54],deflector:['DF',0xe7ad55],wakecutter:['WC',0x9a87dd],
};
const ENGINE={
 iris:[0x79ebcd,0xe9ffdf,1.07,1.11],trim:[0xecc599,0xfaf0d4,.87,.82],widevane:[0xa7c6fa,0xeff1fc,1.03,.92],torquevane:[0xffad58,0xffe4bd,.98,1.11],ramair:[0xb6a8f9,0xf1e7ff,1.34,.86]
};
const SUPPORT={
 turnbrace:['TB',0x9acbb9],resonance:['RD',0xce5855],targetrelay:['TR',0xcc9461],lamella:['LM',0xd3a54c],sealduct:['SD',0x9e79cf]
};
export const GEAR_ART40=Object.freeze({main:Object.keys(MAIN),sub:Object.keys(SUB),engine:Object.keys(ENGINE),support:Object.keys(SUPPORT)});
export const gearColor40=id=>MAIN[id]?.[3]??SUB[id]?.[1]??ENGINE[id]?.[0]??SUPPORT[id]?.[1];
export const jet40=id=>ENGINE[id];
export const gearLength40=id=>MAIN[id]?.[1];
const baffle=(w,h)=>[[-w*.76,-h],[-w,-h*.32],[-w*.79,h*.55],[-w*.45,h],[w*.54,h],[w,h*.35],[w*.77,-h*.71],[w*.27,-h]];
const metalKit=(T,accent)=>[mat(T,0x26323f),mat(T,0x9eabba,.4,.46),mat(T,accent,.41,.33),light(T,accent)];
export function makeMain40(H,node,frame,id){
 const spec=MAIN[id];if(!spec)return null;
 const [tag,L,w,C]=spec,{T,group,spindle,panel,lat,puff,stamp,wing}=H,[dark,steel,trim,lume]=metalKit(T,C);
 const rail=group(node,.355,.25,.219),swivel=group(rail),gun=group(swivel,.03,-.14,-.15),car=group(gun,0,-.006,-.075),barrel=group(car);
 rail.name='main:'+id;barrel.name='アクチュエータ';
 const telescope=group(node,.31,.25,.219),slide=spindle(telescope,[0,0,0],[1,0,0],.018,steel,7),guide=puff(telescope,0,0,0,.036,.027,.027,dark,7);
 const heat=new T.MeshStandardMaterial({color:0x516c7d,roughness:.42,metalness:.44,emissive:0xef674a,side:T.DoubleSide});
 spindle(swivel,[0,.010,.01],[.037,-.127,-.120],.020,steel,7);
 panel(gun,baffle(w,.060),.168,dark,0,0,.028,.011);
 panel(gun,baffle(w*.83,.042),.114,trim,0,.015,.018,.005);
 stamp(gun,tag,'#fff0de',.055,.022,0,.02,.118);
 const ring=(x,y,z,a,b,depth,m,n=9)=>panel(barrel,poly(n,a,b),depth,m,x,y,z,.003);
 const rod=(x,y,z,e,r,m=heat,n=8)=>spindle(barrel,[x,y,z],[x,y,e],r,m,n);
 let offsets=[0];
 if(id==='scissor'){
  offsets=[-.049,.049];
  for(const s of [-1,1]){
   const x=s*.049;
   spindle(barrel,[s*.017,0,-.065],[x,0,-.186],.013,steel,7);
   rod(x,0,-.094,-L,.019); ring(x,0,-L+.026,.031,.025,.043,steel);
   ring(x,0,-L-.002,.017,.016,.007,lume,6);
   wing(barrel,mirror([[0,.055],[.041,.097],[.071,.27],[.059,.308],[.020,.243],[0,.165]],s),.037,dark,x,.008,0,.004);
  }
 }else if(id==='metronome'){
  rod(0,0,-.080,-L,.023);
  for(let j=0;j<3;j++){const z=-.114-j*.073;ring(0,0,z,.043-j*.004,.033-j*.003,.021,j===2?steel:trim,8);}
  spindle(barrel,[-.032,.017,-.086],[-.025,.017,-L],.009,steel,6);
  ring(0,0,-L,.018,.018,.013,lume,7);
 }else if(id==='thorn'){
  rod(0,0,-.047,-L,.027);
  for(const s of [-1,1]){
   wing(barrel,mirror([[0,.067],[.039,.078],[.067,.174],[.047,.257],[.015,.225],[0,.145]],s),.04,steel,0,-.008,0,.005);
   rod(s*.021,0,-.085,-L+.031,.010,trim,6);
  }
  ring(0,0,-L+.015,.041,.036,.041,dark,6);ring(0,0,-L-.007,.024,.022,.008,lume,6);
 }else if(id==='bulkhead'){
  panel(barrel,[[-.109,-.040],[-.133,-.006],[-.100,.057],[-.055,.07],[.063,.07],[.12,.033],[.127,-.022],[.089,-.045]],.19,steel,0,0,-.175,.011);
  panel(barrel,baffle(.131,.044),.071,dark,0,.002,-L+.039,.009);
  panel(barrel,baffle(.106,.025),.014,trim,0,.002,-L,.003);
  panel(barrel,baffle(.074,.012),.012,lume,0,.004,-L-.012,.003);
  for(let i=-2;i<=2;i++)panel(barrel,[[-.006,-.012],[.006,-.012],[.009,.019],[-.006,.017]],.02,heat,i*.043,.063,-.158,.003);
 }else{
  rod(0,0,-.09,-L,.022);
  for(const s of [-1,1]){
   rod(s*.036,.008,-.078,-.273,.012,steel,7);
   for(let j=0;j<5;j++){const z=-.105-j*.033;panel(barrel,baffle(.014,.031),.015,j%2?dark:trim,s*.04,.003,z,.003);}
  }
  ring(0,0,-L+.024,.035,.035,.054,dark,8);ring(0,0,-L,.018,.018,.009,lume,7);
 }
 const flash=group(car);flash.position.z=-L;
 for(const x of offsets){
  const r=id==='bulkhead'?.069:.021;
  lat(flash,[[0,r,r*.50],[.020,r*1.18,r*.77],[.069,r*.56,r*.53],[id==='thorn'?.18:.118,.001,.001]],light(T,id==='bulkhead'?0xffbf76:0xfce8b3,.89),x,0,0,8).rotation.x=-Math.PI/2;
 }
 let kick=0;
 function animate(dt,state){if(state.shotEvents>0)kick=1;kick*=Math.exp(-dt*(id==='bulkhead'?10:26));barrel.position.z=kick*(id==='bulkhead'?.084:id==='thorn'?.047:.026);if(id==='squall')barrel.rotation.z=Math.sin((state.time??0)*3)*.021;}
 return {rail,swivel,gun,car,flash,heat,telescope,slide,guide,muzzleZ:-L,animate,moving:[barrel],muzzleOffset:()=>[0,0]};
}
export function makeSub40(H,node,frame,id,spots){
 const spec=SUB[id];if(!spec)return null;
 const {T,group,panel,lat,spindle,wing,stamp}=H,[tag,C]=spec,[dark,steel,trim,lume]=metalKit(T,C);
 let plate=null;
 const front=id==='anchor'||id==='crossbolt', shell=group(node,...(front?spots.top:spots.rear)),lid=group(shell),socket=group(shell);
 shell.name='sub:'+id;
 if(id==='sidejet'){
  panel(shell,baffle(.121,.051),.114,dark,0,0,0,.008);
  for(const s of [-1,1]){
   const n=group(shell,s*.086,-.01,.051);n.rotation.y=s*.88;
   lat(n,[[0,.027,.026],[.042,.046,.029],[.063,.033,.024]],steel,0,0,0,8).rotation.x=Math.PI/2;
   panel(n,poly(7,.029,.024),.008,lume,0,0,.064,.003);
   wing(lid,mirror([[0,.048],[.019,.097],[.119,.045],[.132,-.065],[.041,-.060]],s),.028,trim,0,.056,.03,.006);
  }
 }else if(id==='anchor'){
  panel(shell,baffle(.091,.055),.186,steel,0,0,0,.011);
  panel(lid,baffle(.079,.032),.135,trim,0,.037,-.003,.005);
  for(const x of [-.040,.040]){
   panel(shell,poly(8,.029),.028,dark,x,0,-.091,.003);
   panel(shell,poly(8,.017),.006,lume,x,0,-.108,.002);
  }
 }else if(id==='crossbolt'){
  panel(shell,baffle(.095,.054),.146,dark,0,0,-.018,.010);
  for(const s of [-1,1]){
    spindle(shell,[s*.079,.008,.068],[s*.030,.017,-.151],.020,steel,6);
    wing(lid,mirror([[0,0],[.055,.051],[.073,.176],[.045,.186],[0,.09]],s),.029,trim,0,.045,0,.004);
  }
  panel(shell,poly(4,.030,.023),.012,lume,0,.017,-.119,.004);
 }else if(id==='deflector'){
  panel(shell,baffle(.135,.086),.087,steel,0,0,0,.009);
  panel(lid,[[-.131,-.041],[-.125,.064],[-.092,.093],[.09,.093],[.123,.066],[.134,-.046],[.060,-.083],[-.06,-.083]],.047,dark,0,0,.065,.006);
  panel(lid,baffle(.108,.067),.013,trim,0,.002,.093,.003);
  for(const s of [-1,1])spindle(lid,[s*.066,-.032,.104],[s*.073,.055,.104],.008,lume,6);
  plate=group(lid,0,.053,.12);
  for(const s of [-1,1]){
   panel(plate,[[0,-.100],[s*.22,-.081],[s*.275,.035],[s*.19,.087],[0,.105]],.008,light(T,0xffbe65,.24),0,0,0,.003);
   spindle(plate,[0,.104,.006],[s*.19,.087,.007],.006,lume,6);
   spindle(plate,[s*.19,.087,.007],[s*.275,.035,.009],.006,lume,6);
  }
  plate.visible=false;
 }else{
  for(const s of [-1,1]){
   const p=group(shell,s*.067,.004,.023);p.rotation.y=s*.22;
   panel(p,baffle(.072,.038),.14,dark,0,0,0,.008);
   panel(p,baffle(.056,.023),.018,trim,0,0,.071,.004);
   panel(p,baffle(.037,.013),.008,lume,0,0,.084,.002);
  }
  wing(lid,[[-.111,-.030],[-.087,.080],[.086,.080],[.11,-.03],[0,-.074]],.024,steel,0,.047,0,.003);
 }
 stamp(shell,tag,'#e7edeb',.05,.020,0,-.019,front?.105:.121);
 socket.position.set(0,0,front?-.139:.15);
 return {shell,lid,socket,moving:plate?[plate]:[],animate(dt,state){
  if(plate){plate.visible=!!state.plate40;plate.rotation.x=-lid.rotation.x*.70;plate.scale.setScalar(.91+.06*Math.sin((state.time??0)*7));}
 }};
}
export function makeEngine40(H,nozzle,frame,id,spots){
 const spec=ENGINE[id];if(!spec)return null;
 const {T,group,lat,panel,spindle}=H,[dark,steel,trim,lume]=metalKit(T,spec[0]),r=spots.engine;
 const shell=group(nozzle,0,frame==='ostrich'?.29:.143,0),n=id==='iris'?10:id==='ramair'?13:9;
 shell.name='engine:'+id;
 const vane=[];
 lat(shell,[[-.086,r*.94,r*.91],[-.041,r*1.15,r*1.10],[.026,r*1.15,r*1.10],[.064,r,r*.96]],steel,0,0,0,n,.72);
 lat(shell,[[.030,r*1.125,r*1.05],[.066,r,r*.94],[.080,r*.81,r*.8]],dark,0,0,0,n);
 if(id==='iris'){
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,p=group(shell,Math.sin(a)*r,.042,Math.cos(a)*r);p.rotation.y=a;vane.push(p);panel(p,[[-.024,-.044],[.015,-.041],[.030,.010],[.023,.051],[-.009,.045]],.014,trim,0,0,.005,.005);}
 }else if(id==='trim'||id==='widevane'||id==='torquevane'){
  const count=id==='widevane'?2:id==='trim'?3:6;
  for(let i=0;i<count;i++){
   const a=i*Math.PI*2/count,p=group(shell,Math.sin(a)*r,0,Math.cos(a)*r);p.rotation.y=a;vane.push(p);
   const w=id==='widevane'?.049:id==='torquevane'?.021:.032;
   panel(p,[[0,-.083],[w,-.059],[w*.81,.034],[.009,.069],[-.009,.050]],.013,trim,0,0,.014,.004);
   if(id==='torquevane')spindle(p,[0,-.048,.023],[0,.035,.023],.004,dark,6);
  }
 }else{
  lat(shell,[[-.113,r*1.29,r*.91],[-.071,r*1.44,r*1.11],[-.031,r*1.25,r*1.05]],trim,0,0,0,n,.62);
  for(const s of [-1,1])spindle(shell,[s*r*.75,-.072,0],[s*r*.75,.044,0],.007,lume,6);
 }
 shell.userData.parts40=vane;
 shell.userData.animate40=(dt,state)=>{
  for(const v of vane)aTo(v.rotation,'x',id==='iris'?(state.boost?.27:-.19)+.30*clip(state.rollAmount??0):id==='torquevane'?-.42*clip(state.brakeAmount??0):id==='widevane'?.65*clip(state.rollAmount??0):.23*clip(state.turn??0),dt,21);
 };
 return shell;
}
export function makeSupport40(H,node,frame,id,spots){
 const spec=SUPPORT[id];if(!spec)return null;
 const {T,group,lat,panel,spindle,tube,stamp}=H,[tag,C]=spec,[dark,steel,trim,lume]=metalKit(T,C),shell=group(node,...spots.support);
 shell.name='support:'+id;
 if(id==='turnbrace'){
  for(const s of [-1,1]){
   spindle(shell,[s*.02,.049,-.04],[s*.104,-.015,.072],.015,steel,8);
   spindle(shell,[s*.104,-.015,.072],[s*.119,-.073,.019],.016,trim,7);
   panel(shell,poly(7,.032),.032,dark,s*.103,-.016,.064,.007);
  }
 }else if(id==='resonance'){
  panel(shell,baffle(.115,.059),.102,dark,0,0,0,.009);
  for(let j=-2;j<=2;j++){
    const x=j*.04;
    lat(shell,[[-.052,.008,.014],[-.043,.015,.019],[.036,.019,.020],[.060,.013,.016]],j%2?steel:trim,x,0,.046,7);
  }
 }else if(id==='targetrelay'){
  const ray=group(shell,0,0,.031);ray.rotation.x=-.41;
  panel(ray,poly(8,.092,.063),.055,steel,0,0,0,.006);
  panel(ray,poly(8,.069,.046),.023,dark,0,0,.037,.006);
  panel(ray,poly(8,.024,.019),.039,lume,0,0,.060,.004);
  spindle(shell,[-.064,-.029,.010],[-.104,.068,.077],.011,trim,7);
 }else if(id==='lamella'){
  for(let j=0;j<4;j++){
   const w=.098+(3-j)*.011;
   panel(shell,[[-w,-.019],[-w*.88,.025],[w*.87,.024],[w,-.018],[w*.67,-.038],[-w*.73,-.038]],.033,j%2?steel:trim,0,j*.027-.055,.093-j*.020,.005).rotation.x= -.41;
  }
 }else{
  panel(shell,baffle(.081,.064),.08,dark,0,0,0,.008);
  for(const s of [-1,1]){
   tube(shell,[[s*.035,-.042,-.051],[s*.096,-.012,.018],[s*.082,.043,.047],[s*.038,.049,.063]],.020,trim,8,7);
   panel(shell,poly(8,.015),.007,lume,s*.038,.046,.082,.001);
  }
 }
 stamp(shell,tag,'#fff3db',.047,.018,0,-.022,.105);
 return shell;
}

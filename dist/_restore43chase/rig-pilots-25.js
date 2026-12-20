// Hand-profiled, articulated non-photoreal pilots for BIRD STRIKE. -Z is forward.
import {PILOT_ART32,makeNewPilot32} from './rig-pilots-32.js?v=430';
export {pilotMotion32} from './rig-pilots-32.js?v=430';
export const PILOT_ART25=Object.freeze({
 ...PILOT_ART32,
 axel:{mountY:.024,mountZ:0,reach:0},sena:{mountY:.017,mountZ:-.027,reach:-.027},
 bruno:{mountY:.081,mountZ:.072,reach:.095}
});
export function makeVariantPilot(id,pilot,body,H,{headOnly=false}={}){
 if(Object.hasOwn(PILOT_ART32,id))return makeNewPilot32(id,pilot,body,H,{headOnly});
 const {T,group,mesh,data,lat,puff,tube,panel,stamp}=H;
 const small=id==='sena';
 const mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.76,side:T.DoubleSide,...props});
 const C=small?{skin:mat(0xffd5ab),shade:mat(0xd78b6a),nose:mat(0xf2ad8c),hair:mat(0xa7abba),lit:mat(0x6e7897),dark:mat(0x0d172c),crimson:mat(0xa82746),high:mat(0xf45e70),cloth:mat(0x202f4b),seam:mat(0x506783),base:mat(0xedf3f3),plate:mat(0xe1ecf4),rubber:mat(0x172333),metal:mat(0x768f9f),visor:mat(0x94e7fa,{transparent:true,opacity:.23,depthWrite:false,roughness:.19}),eye:mat(0xc6782d),iris:mat(0xffc960),white:mat(0xfffff5),mouth:mat(0xbb5b66)}:
 {skin:mat(0xbc805c),shade:mat(0x91553d),nose:mat(0xc98c64),hair:mat(0x392e31),lit:mat(0x59464a),dark:mat(0x23252e),crimson:mat(0xa75230),high:mat(0xd48951),cloth:mat(0x364740),seam:mat(0x759083),base:mat(0x506457),plate:mat(0xd0a645),rubber:mat(0x27332f),metal:mat(0x859087),visor:mat(0xc9decb,{transparent:true,opacity:.3,depthWrite:false,roughness:.24}),eye:mat(0x3b675b),iris:mat(0x8ab188),white:mat(0xfff9ef),mouth:mat(0x6b443b),gray:mat(0x8a837b)};
 const neckTop=small?.477:.601,collar=small?.37:.47,tails=[],arms=[],legs=[];
 if(!headOnly){
 const chest=small?[[.008,.131,.085],[.09,.133,.092],[.18,.158,.105],[.27,.18,.105,0,.0,.125],[.32,.166,.092],[.36,.127,.066],[.387,.067,.055]]:
  [[0,.217,.143,0,.02,.143],[.102,.232,.151],[.245,.277,.153,0,0,.173],[.352,.305,.157,0,.006,.184],[.423,.266,.135],[.47,.187,.10],[.49,.109,.082]];
 lat(body,chest,C.base,0,0,0,24,small?1:.84);

 lat(body,[[collar,.071,.064],[collar+.04,small?.073:.113,small?.06:.092],[neckTop-.04,small?.057:.086,small?.055:.074]],C.crimson,0,0,-.007,18);
 lat(body,[[neckTop-.065,small?.055:.088,small?.046:.072],[neckTop+.023,small?.053:.089,small?.049:.073]],C.skin,0,0,-.011,18);
 lat(pilot,[[-.145,small?.124:.219,small?.083:.143],[-.101,small?.163:.242,small?.094:.147],[-.041,small?.169:.245,small?.106:.149],[.035,small?.13:.219,small?.087:.137],[.091,small?.13:.216,small?.088:.134]],C.cloth,0,0,0,22);

 for(const s of [-1,1]){
  if(small){
   panel(body,[[.063,.033],[.125,.033],[.161,.147],[.156,.242],[.184,.313],[.166,.339],[.109,.294],[.089,.221],[.088,.11]].map(([x,y])=>[s*x,y]),.012,C.cloth,0,0,-.095,.006);
   tube(body,[[s*.067,.043,-.092],[s*.071,.146,-.104],[s*.072,.224,-.122],[s*.105,.316,-.09]],.007,C.crimson,10,5);
   const latch=group(body,s*.121,.295,-.112);latch.rotation.z=-s*.40;
   panel(latch,[[-.018,-.028],[.017,-.029],[.020,.019],[.006,.029],[-.018,.018]],.012,C.metal,0,0,-.003,.003);
   tube(body,[[s*.13,.331,.069],[s*.119,.23,.100],[s*.105,.10,.085]],.012,C.rubber,8,6);
  }else{
   // The cargo harness loops across the padded back into a front load-bearing buckle.
   tube(body,[[s*.179,.465,.066],[s*.205,.414,-.11],[s*.165,.274,-.166],[s*.135,.118,-.165],[s*.161,.057,-.123]],.039,C.rubber,12,8);
   tube(body,[[s*.17,.46,.062],[s*.190,.408,-.146],[s*.152,.268,-.197],[s*.119,.126,-.195]],.008,C.plate,10,5);
   tube(body,[[s*.194,.452,.066],[s*.187,.357,.142],[s*.128,.192,.155],[s*.134,.09,.111]],.036,C.cloth,10,6);
   panel(body,[[-.050,-.036],[.048,-.034],[.043,.027],[-.034,.032]],.025,C.metal,s*.136,.130,-.196,.008);
   const hipBag=group(pilot,s*.16,-.01,.082);
   panel(hipBag,[[-.076,-.145],[.04,-.149],[.075,-.108],[.069,.023],[-.057,.027],[-.073,.001]],.067,C.cloth,0,0,0,.012);
   panel(hipBag,[[-.067,-.020],[.066,-.039],[.066,-.003],[-.063,.016]],.013,C.plate,0,0,.041,.004);
   const strap=group(hipBag,s*.012,-.051,.047);tube(strap,[[0,0,0],[s*.018,-.045,.007],[s*.020,-.092,-.012]],.012,C.rubber,7,5);tails.push(strap);
  }
 }
 if(small){
  stamp(body,'AILE','#a82746',.149,.044,0,.261,-.132,Math.PI);
  panel(body,[[-.027,0],[0,.016],[.027,0],[.003,-.014]],.002,C.high,0,.202,-.115,.002);
 }else{
  tube(body,[[-.182,.089,-.152],[0,.070,-.18],[.180,.089,-.152]],.034,C.rubber,10,7);
  panel(body,[[-.059,-.038],[.059,-.038],[.052,.041],[-.047,.044]],.028,C.metal,0,.078,-.209,.009);
  panel(body,[[-.032,-.019],[.032,-.019],[.03,.024],[-.025,.024]],.004,C.plate,0,.078,-.232,.003);
  stamp(body,'CARGO','#e2c47b',.195,.057,0,.314,-.184,Math.PI);
  for(let i=-1;i<=1;i++)tube(body,[[i*.028,.190,-.172],[i*.028,.155,-.172]],.005,C.seam,2,4);
 }

 for(const s of [-1,1]){
  const shoulder=group(body,s*(small?.166:.272),small?.294:.371,0);
  const elbow=group(shoulder,0,small?-.206:-.287,0);
  const a=small?[[ -.23,.045,.043],[-.157,.053,.049],[-.051,.069,.061],[.025,.067,.063],[.047,.044,.041]]:
   [[-.302,.078,.072],[-.212,.094,.085],[-.103,.112,.096],[.004,.125,.11],[.076,.083,.081]];
  lat(shoulder,a,C.cloth,0,0,0,16);
  lat(shoulder,small?[[-.046,.062,.061],[-.019,.073,.064],[.030,.062,.053]]:[[-.064,.120,.104],[-.021,.130,.119],[.056,.106,.096]],C.plate,0,0,-.015,15);
  const broad=small?.052:.084;
  puff(elbow,0,0,.003,broad,.064,broad*.9,C.rubber,12);
  lat(elbow,small?[[-.224,.036,.036],[-.184,.045,.037],[-.057,.049,.04],[-.032,.046,.04]]:[[-.275,.064,.069],[-.237,.084,.086],[-.117,.097,.089],[-.045,.086,.075]],small?C.base:C.plate,0,0,0,16);
  for(let j=0;j<3;j++){
   const d=(j-1)*broad*.82;
   tube(elbow,[[d,small?-.08:-.123,small?-.036:-.08],[d,small?-.15:-.210,small?-.036:-.086]],.004,C.seam,4,4);
  }
  const glove=small?-.229:-.281;
  lat(elbow,[[glove-(small?.056:.091),small?.037:.061,small?.036:.054],[glove-.021,small?.049:.074,small?.041:.064],[glove+.023,small?.039:.066,small?.035:.057]],C.rubber,0,0,-.008,15);
  puff(elbow,-s*broad*.69,glove-.018,-.032,broad*.44,.041,broad*.48,C.rubber,10);
  const hip=group(pilot,s*(small?.101:.15),small?-.099:-.153,0);
  const knee=group(hip,0,small?-.326:-.394,.004);
  lat(hip,small?[[-.339,.052,.054],[-.233,.067,.069],[-.10,.084,.079],[-.012,.091,.088]]:
   [[-.409,.087,.084],[-.294,.101,.091],[-.175,.122,.115],[-.013,.127,.123]],C.cloth,0,0,0,18);
  tube(hip,[[s*(small?.066:.105),-.045,-.04],[s*(small?.071:.115),-.143,-.03],[s*(small?.049:.099),-.26,-.02]],.010,C.crimson,8,5);
  const k=small?.068:.102;
  panel(knee,[[-k*.64,-.05],[k*.7,-.044],[k,.013],[k*.52,.055],[-k*.57,.062],[-k,.014]],.027,C.plate,0,0,-k*.86,.009);
  lat(knee,small?[[-.331,.05,.051],[-.24,.059,.062],[-.13,.065,.072],[-.04,.059,.055]]:
   [[-.361,.086,.087],[-.29,.089,.086],[-.192,.098,.092],[-.042,.090,.096]],C.cloth,0,0,0,18);
  const boot=group(knee,0,small?-.184:-.246,.003);
  lat(boot,small?[[-.226,.067,.066,0,.006,.12],[-.194,.072,.068,0,.006,.125],[-.126,.061,.063,0,.004,.095],[-.045,.060,.062],[.052,.066,.064]]:
   [[-.241,.105,.10,0,.011,.168],[-.194,.107,.103,0,.015,.171],[-.147,.10,.098,0,.017,.13],[-.083,.083,.086],[.059,.086,.091]],C.base,0,0,0,18,.74);
  lat(boot,small?[[-.241,.070,.07,0,.008,.123],[-.218,.074,.068,0,.008,.129],[-.198,.072,.069,0,.008,.129]]:
   [[-.241,.105,.101,0,.010,.167],[-.224,.111,.106,0,.010,.178],[-.202,.11,.105,0,.009,.176]],C.rubber,0,0,0,16,.72);
  for(let j=0;j<3;j++){
   tube(boot,[[-k*.64,-.073-j*.038,-.077-j*.016],[0,-.070-j*.038,-.084-j*.021],[k*.64,-.075-j*.038,-.078-j*.016]],.006,C.metal,5,4);
  }
  arms.push({shoulder,elbow,s});legs.push({hip,knee,boot,s});
 }

 }
 const head=group(body,0,neckTop,small?-.014:-.005);
 const profile=small?[[.0,.048,.054,0,-.012,.066],[.02,.086,.076,0,-.018,.09],[.054,.130,.111,0,-.012,.131],[.11,.169,.152,0,.008,.167],[.185,.186,.17,0,.014,.184],[.257,.18,.175,0,.027,.185],[.323,.152,.153,0,.032,.146],[.371,.096,.102,0,.039,.103],[.392,.008,.008,0,.044]]:
 [[0,.107,.090,0,-.025,.117],[.024,.145,.113,0,-.021,.131],[.066,.182,.139,0,.001,.169],[.126,.200,.174,0,.012,.185],[.202,.211,.189,0,.02,.21],[.295,.206,.180,0,.025,.204],[.367,.175,.156,0,.041,.165],[.416,.102,.113,0,.032,.117],[.443,.008,.009,0,.038]];
 lat(head,profile,C.skin,0,0,0,26,small?1:.88);
 const mouth=group(head,0,small?.055:.070,small?-.134:-.175);
 const win=panel(mouth,[[-.052,.005],[-.023,-.010],[.015,-.011],[.052,.019],[.023,.008],[-.018,.001]],.004,C.mouth,0,0,-.009,.002);
 const loss=panel(mouth,[[-.047,-.002],[-.025,.010],[.010,.012],[.042,.007],[.052,-.009],[.014,-.000],[-.018,0]],.004,C.mouth,0,0,-.009,.002);
 loss.visible=false;
 const noseY=small?.119:.132;
 lat(head,[[noseY-.027,.018,.011],[noseY-.014,small?.022:.035,.022,0,-.009,.032],[noseY+.002,small?.019:.031,.021,0,-.018,.028],[noseY+.047,.008,.005]],C.nose,0,0,small?-.167:-.18,14);
 const brows=[],eyes41=[];
 for(const s of [-1,1]){
  puff(head,s*(small?.165:.193),small?.138:.156,.013,small?.028:.040,small?.047:.059,.031,C.skin,12);
  puff(head,s*(small?.18:.217),small?.139:.151,-.005,.01,small?.021:.030,.016,C.shade,10);
  if(!small)puff(head,s*.202,.130,-.018,.022,.032,.023,C.rubber,10);
  const eye=group(head,s*(small?.082:.093),small?.161:.184,small?-.157:-.184);
  eye.rotation.y=-s*.23;
  eye.rotation.z=s*(small?.23:-.11);
  const contour=small?[[-.053,-.014],[-.044,.007],[-.025,.02],[.016,.026],[.053,.012],[.059,.000],[.041,-.022],[.012,-.024],[-.027,-.022]]:
   [[-.059,-.007],[-.041,.011],[-.012,.019],[.018,.018],[.048,.009],[.058,-.006],[.038,-.020],[.012,-.018],[-.025,-.015]];
  panel(eye,contour,.004,C.dark,0,0,-.002,.002);
  panel(eye,contour.map(([x,y])=>[x*.90,y*.70-.004]),.002,C.white,0,0,-.007);
  puff(eye,-s*.007,-.001,-.011,.020,small?.021:.016,.004,C.eye,10);
  puff(eye,-s*.007,-.008,-.014,.014,.008,.005,C.iris,9);
  puff(eye,-s*.006,0,-.017,.008,.011,.004,C.dark,8);
  puff(eye,-.012,.006,-.020,.004,.004,.002,C.white,6);
  const lid=group(eye);lid.name='まぶた';for(const o of eye.children.slice(0,-1))lid.add(o);eyes41.push(lid);
  const brow=group(eye,0,small?.043:.040,-.006);
  panel(brow,[[-.057,-.006],[-.042,.008],[-.011,.010],[.047,.013],[.056,.001],[.021,-.006],[-.026,-.011]],.005,C.hair,0,0,0,.002);
  brows.push({brow,s});
 }
 if(!small){
  // Sideburns, beard along the rim of the jaw, and shallow cheek creases.
  for(const s of [-1,1]){
   panel(head,[[.059,.029],[.103,.037],[.136,.058],[.167,.106],[.182,.112],[.181,.066],[.155,.031],[.105,.018],[.053,.016]].map(([x,y])=>[x*s,y]),.009,C.lit,0,0,-.117,.003);
   tube(head,[[s*.170,.111,-.101],[s*.152,.072,-.133],[s*.117,.037,-.134]],.012,C.hair,7,5);
   tube(head,[[s*.134,.123,-.143],[s*.112,.118,-.156],[s*.092,.105,-.166]],.004,C.shade,5,4);
  }
  lat(head,[[.014,.043,.021],[.030,.077,.027],[.052,.086,.028],[.061,.064,.012]],C.lit,0,0,-.111,12);
 }
 // Hair cap follows the skull while leaving styled forehead and temple silhouettes.
 const hv=[],hi=[],n=28;
 const rx=small?.201:.227,ry=small?.194:.211,rz=small?.191:.204,cy=small?.222:.251;
 for(let j=0;j<=8;j++)for(let k=0;k<n;k++){
  const th=k/n*Math.PI*2,front=Math.max(0,-Math.sin(th));
  const phi=(j/8)*(2.45-(small?1.39:1.10)*front+.10*Math.cos(th*5));
  hv.push(rx*Math.sin(phi)*Math.cos(th),cy+ry*Math.cos(phi),.027+rz*Math.sin(phi)*Math.sin(th));
 }
 for(let j=0;j<8;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;hi.push(a,a+n,b,b,a+n,b+n);}
 mesh(head,data(hv,hi),C.hair);
 function lock(parent,points,w,color,flat=.67){
  const p=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))), vv=[],ii=[],N=8,S=8;
  for(let i=0;i<=N;i++){
   const t=i/N,x=p.getPoint(t), f=p.getTangent(t),v=new T.Vector3(0,0,1).cross(f).normalize(),u=f.clone().cross(v).normalize();
   const h=w*(.02+Math.pow(Math.max(0,Math.sin((.24+.76*t)*Math.PI)),.72));
   for(let k=0;k<S;k++){
    const a=k/S*Math.PI*2,e=x.clone().addScaledVector(v,Math.cos(a)*h).addScaledVector(u,Math.sin(a)*h*flat);vv.push(e.x,e.y,e.z);
   }
  }
  for(let i=0;i<N;i++)for(let k=0;k<S;k++){const a=i*S+k,b=i*S+(k+1)%S;ii.push(a,a+S,b,b,a+S,b+S);}
  mesh(parent,data(vv,ii),color);
 }
 const hair=[];
 if(small){
  for(const s of [-1,1]){
   lock(head,[[s*.094,.388,-.030],[s*.140,.339,-.128],[s*.177,.269,-.166],[s*.143,.174,-.133]],.051,C.hair);
   lock(head,[[s*.035,.380,-.067],[s*.006,.361,-.135],[s*.053,.281,-.186],[s*.124,.242,-.147]],.054,s<0?C.lit:C.hair);
  }
  lock(head,[[-.096,.383,-.069],[-.045,.355,-.142],[.028,.306,-.178],[.102,.261,-.180]],.030,C.crimson,.38);
  lock(head,[[-.082,.377,-.092],[-.034,.351,-.153],[.028,.314,-.193],[.066,.287,-.187]],.013,C.high,.53);
  const tie=group(head,0,.336,.196);
  tube(tie,[[-.045,0,-.013],[0,.030,.026],[.048,0,-.012]],.021,C.crimson,8,6);
  for(const s of [-1,1]){
   const tail=group(tie,s*.031,-.016,.018);
   lock(tail,[[0,0,0],[s*.103,-.031,.105],[s*.154,-.137,.105],[s*.149,-.265,.132],[s*.181,-.378,.158]],.056,C.hair);
   lock(tail,[[s*.022,-.013,.037],[s*.094,-.036,.131],[s*.148,-.14,.136],[s*.153,-.243,.151],[s*.177,-.332,.17]],.022,s<0?C.crimson:C.lit,.65);
   hair.push({tail,s});
  }
 }else{
  for(let i=0;i<6;i++){
   const x=(i-2.4)*.050;
   lock(head,[[x,.377,-.100],[x+.015,.410-i*.004,-.071],[x+.050,.439-i*.005,-.012],[x+.057,.394,.107]],.055,i===2?C.lit:C.hair);
  }
  for(const s of [-1,1]){
   lock(head,[[s*.159,.305,-.062],[s*.199,.264,-.064],[s*.207,.205,-.036],[s*.200,.157,-.018]],.033,C.hair);
   lock(head,[[s*.166,.283,-.076],[s*.200,.246,-.068],[s*.206,.196,-.048]],.014,C.gray,.54);
  }
 }

 const goggles=group(head,0,0,0);
 if(small){
  const arm=group(goggles,.17,.192,-.108);
  const sh=[[-.142,.030],[-.091,.066],[-.018,.069],[.021,.049],[.017,-.024],[-.027,-.041],[-.102,-.036]];
  panel(arm,sh,.004,C.visor,0,0,-.077,.002);
  tube(arm,[[.017,.050,-.080],[-.008,.069,-.079],[-.083,.064,-.080],[-.127,.042,-.078]],.007,C.metal,8,5);
  tube(arm,[[.019,.04,-.081],[.020,.028,-.035],[.019,.022,.024],[.012,.018,.055]],.017,C.cloth,8,6);
  panel(arm,[[-.069,.043],[-.050,.054],[-.023,.051],[-.042,.043]],.002,C.white,0,0,-.080);
 }else{
  const comm=group(goggles,-.206,.163,.008);
  lat(comm,[[-.061,.029,.045],[-.034,.037,.054],[.040,.038,.057],[.072,.027,.049]],C.metal,0,0,0,12);
  panel(comm,[[-.018,-.030],[.015,-.027],[.019,.030],[-.014,.031]],.006,C.plate,-.032,.006,-.010,.005).rotation.y=Math.PI/2;
  tube(comm,[[-.003,-.017,-.043],[.010,-.031,-.093],[.026,-.063,-.148],[.070,-.06,-.188]],.008,C.rubber,9,5);
  puff(comm,.081,-.060,-.193,.022,.012,.010,C.metal,10);
 }
 return {head,goggles,arms,legs,tails,hair,brows,eyes41,expressions:{win,loss}};
}

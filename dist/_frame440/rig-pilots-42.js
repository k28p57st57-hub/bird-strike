// Sculpted anime sports figures; convention -Z forward, hips at origin.
// Profiles are measured at the existing skeleton mounts. Render skins do not
// affect pilot stats, weapon sockets, balance, saved IDs, or race collision.
import {PILOT_LOOK41,refinePilotMotion41} from './rig-pilots-41.js';

// skin, hair, hair face, iris, suit, shell, accents, liner
const COLORS={
 axel:[0xeeb58d,0x191e2c,0x37404f,0x986140,0x29344c,0xf0ede1,0xcb3028,0x984231],
 sena:[0xffd5ab,0xa7abba,0xdce2ed,0xb16d29,0x273149,0xe0e5f0,0xa82746,0x596584],
 bruno:[0xbc805c,0x392e31,0x655051,0x499072,0x364740,0x646849,0xd0a645,0x4b564a],
 rave:[0xd49782,0xc5c6d6,0xeee9f8,0x927242,0x29233c,0x583386,0xc76dd7,0x3a294f],
 mint:[0xffc8b2,0x47978b,0x91d8bd,0x367e88,0x33405a,0xf7eee8,0xe374ad,0x6f9b97],
 glenn:[0xbf8a66,0x787071,0xc6b9ac,0x5e8274,0x353a39,0x77503e,0xcc985f,0x604d40],
 dorothy:[0xa9664a,0x88362c,0xc66f50,0xc18442,0x313740,0x535c62,0xe09e58,0x725041],
 victor:[0xe9b38a,0xaa7430,0xe6bd68,0x5a747e,0x25354c,0x29466d,0xd9ab55,0x15243c],
 kai:[0xc8916f,0x17696e,0x499f9c,0x786347,0x203644,0x2c5f68,0xf38a45,0x2a424f],
 luca:[0xf6bea2,0xc09b57,0xf8d88f,0x427492,0x24283b,0xa83445,0xfb8d64,0x633f54],
 rocca:[0xf0b38e,0x9a2e37,0xe97c5b,0x6a8363,0x353b41,0x586162,0xe07051,0x303944],
 noel:[0xf5d3c7,0xb7b6cc,0xecedf8,0xa47f35,0x222233,0x55476e,0xc1aed0,0x36344c]
};
// shoulder x/y, neck Y, face height/width, arm segment L, hip spacing, leg segments L, limb girth, chest depth, waist width, jaw silhouette, eye tilt/open, mouth angle.
const FORM={
 axel:[.205,.342,.553,.376,.184,.233,.126,.354,.222,1.01,.143,.157,.64,.08,1.00,.14],
 sena:[.167,.298,.478,.355,.160,.218,.100,.343,.221,.86,.112,.132,.51,.15,.82,.01],
 bruno:[.271,.372,.601,.380,.205,.249,.156,.372,.233,1.30,.175,.199,.88,.01,.74,.08],
 rave:[.190,.292,.488,.362,.175,.224,.113,.345,.222,1.00,.128,.143,.53,-.06,.72,.24],
 mint:[.165,.259,.434,.345,.163,.206,.100,.313,.203,.82,.110,.119,.50,-.09,1.13,.19],
 glenn:[.213,.315,.554,.367,.177,.231,.124,.354,.220,1.04,.145,.151,.82,.10,.69,-.04],
 dorothy:[.234,.324,.521,.363,.178,.224,.120,.341,.208,1.13,.151,.150,.84,.02,.91,.26],
 victor:[.224,.323,.576,.369,.181,.227,.121,.369,.230,1.03,.144,.150,.93,.22,.66,.02],
 kai:[.202,.267,.482,.358,.176,.232,.113,.349,.226,1.00,.132,.137,.70,.14,.86,-.07],
 luca:[.166,.258,.446,.351,.159,.232,.094,.330,.209,.83,.110,.120,.62,.10,.91,.17],
 rocca:[.203,.301,.515,.358,.172,.219,.115,.334,.210,1.11,.133,.143,.70,.05,1.07,.14],
 noel:[.163,.259,.457,.349,.160,.217,.095,.327,.207,.78,.106,.119,.54,-.08,.73,-.04]
};
// Independent hairline/back growth, crown direction and terraced cut.
const HAIR={
 axel:{nape:2.18,ear:1.73,bang:.35,sweep:.29,crown:.139,part:-.33,waves:7,tip:1.0,style:'quiff'},
 sena:{nape:2.31,ear:1.93,bang:.29,sweep:-.17,crown:.070,part:.44,waves:5,tip:.38,style:'tied'},
 bruno:{nape:1.98,ear:1.50,bang:.13,sweep:.10,crown:.059,part:.07,waves:5,tip:.30,style:'crop'},
 rave:{nape:2.21,ear:1.81,bang:.38,sweep:.50,crown:.134,part:-.56,waves:5,tip:1.0,style:'undercut'},
 mint:{nape:2.44,ear:1.87,bang:.35,sweep:.17,crown:.067,part:.22,waves:6,tip:.60,style:'twin'},
 glenn:{nape:2.55,ear:1.94,bang:.17,sweep:.24,crown:.084,part:-.17,waves:7,tip:.58,style:'mane'},
 dorothy:{nape:2.42,ear:1.76,bang:.28,sweep:-.26,crown:.090,part:.42,waves:6,tip:.55,style:'braid'},
 victor:{nape:2.11,ear:1.53,bang:.22,sweep:-.31,crown:.100,part:.43,waves:5,tip:.42,style:'part'},
 kai:{nape:2.16,ear:1.68,bang:.19,sweep:.18,crown:.122,part:-.27,waves:7,tip:.89,style:'crest'},
 luca:{nape:2.19,ear:1.75,bang:.37,sweep:-.43,crown:.079,part:.42,waves:5,tip:.74,style:'chop'},
 rocca:{nape:2.14,ear:1.38,bang:.19,sweep:.09,crown:.269,part:.03,waves:6,tip:.50,style:'hawk'},
 noel:{nape:2.67,ear:2.26,bang:.17,sweep:.27,crown:.065,part:-.26,waves:8,tip:.35,style:'bob'}
};
// torso seam and silhouette: waist, mantle, hard forearm, coat length, badge
const CUT={
 axel:[.92,.085,.68,.115,'27'],sena:[.91,.026,.34,.025,'AILE'],bruno:[1.10,.115,.67,.055,'CARGO'],
 rave:[.88,.053,.61,.142,'RAVE'],mint:[.89,.062,.30,.020,'LIVE'],glenn:[.99,.056,.51,.164,'GLENN'],
 dorothy:[1.09,.073,.42,.090,'DORO'],victor:[.93,.109,.48,.135,'VTR'],kai:[.90,.041,.26,.018,'KAI'],
 luca:[.88,.028,.24,.022,'LUCA'],rocca:[1.01,.094,.77,.084,'RCCA'],noel:[.90,.091,.29,.097,'NOEL']
};
export const PILOT_SHAPE42=Object.freeze(Object.fromEntries(Object.keys(FORM).map(id=>[id,Object.freeze({silhouette:HAIR[id].style,uniform:PILOT_LOOK41[id].wear,shoulder:FORM[id][0],faceHeight:FORM[id][3]})])));
const C=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const lerpRows=(p,x)=>{const n=p.findIndex(q=>q[0]>=x);if(n<0)return p.at(-1);if(!n)return p[0];const a=p[n-1],b=p[n],t=(x-a[0])/(b[0]-a[0]);return a.map((v,i)=>mix(v,b[i],t));};


export function makePilot42(id,node,body,H,{lod=false,neutral=false,headBuilder=null,tailored=false}={}){
 const {T,group,mesh,data,lat,stamp}=H;
 const [sw,sh,neck,fh,fw,arm,hx,thigh,shin,girth,depth,waist,jaw,slant,aperture,smile]=FORM[id];
 const [skin,hair,hairLit,iris,suit,shell,accent,liner]=COLORS[id];
 const hp=HAIR[id],[waistCut,mantle,gauntlet,hem,mark]=CUT[id];
 const m=(c,roughness=.82,metalness=0,opts={})=>new T.MeshStandardMaterial({color:neutral?0xa7a7a7:c,roughness,metalness,side:T.DoubleSide,...opts});
 const K={skin:m(skin),ear:m(skin),hair:m(hair,.72),hairLit:m(new T.Color(hair).lerp(new T.Color(hairLit),.42),.68),iris:m(iris,.45),pupil:m(0x222031,.52),white:m(0xfff3e6,.68),suit:m(suit,.88),shell:m(shell,.77),a:m(accent,.62),lining:m(liner,.87),rubber:m(0x252e3a,.90),metal:m(0xa9b7be,.47,.28),mouth:m(new T.Color(skin).lerp(new T.Color(0x281e28),.69)),deep:m(new T.Color(skin).lerp(new T.Color(0x614346),.26)),glass:m(0x6ea5b7,.36,.32),eyeshine:m(0xfffaf2,.49)};
 const seg=lod?10:headBuilder?16:20, skinSeg=lod?12:40;
 const arms=[],legs=[],tails=[],hairBones=[],brows=[],eyes41=[];
 // Regular lathe with a per-face material picker. Multi-material data groups
 // are split into at most one batch per material, not one mesh per panel.
 function submesh(parent,full,ids,mat,name){
  const pos=[],nor=[],index=[],seen=new Map(),from=full.attributes.position,norm=full.attributes.normal;
  for(const src of ids){
   let dest=seen.get(src);
   if(dest===undefined){
    dest=pos.length/3;seen.set(src,dest);pos.push(from.getX(src),from.getY(src),from.getZ(src));nor.push(norm.getX(src),norm.getY(src),norm.getZ(src));
   }
   index.push(dest);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(index);
  mesh(parent,g,mat).name=name;
 }
 function skinTube(parent,rings,n,power,palette,paint,name) {
  let coords=[],bins=palette.map(()=>[]),sin=x=>Math.sign(x)*Math.pow(Math.abs(x),power);
  for(const [y,x,z,dx=0,dz=0,front=z] of rings)for(let k=0;k<n;k++){const a=k/n*Math.PI*2,b=sin(Math.sin(a));coords.push(dx+x*sin(Math.cos(a)),y,dz+b*(b<0?front:z));}
  for(let i=0;i<rings.length-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;bins[paint(i,k,n)].push(a,a+n,b,b,a+n,b+n);}
  const end=(rings.length-1)*n,f=coords.length/3;coords.push(rings[0][3]??0,rings[0][0],rings[0][4]??0,rings.at(-1)[3]??0,rings.at(-1)[0],rings.at(-1)[4]??0);
  for(let k=0;k<n;k++){bins[paint(0,k,n)].push(f,k,(k+1)%n);bins[paint(rings.length-2,k,n)].push(f+1,end+(k+1)%n,end+k);}
  const full=data(coords,bins.flat());
  for(let j=0;j<bins.length;j++)if(bins[j].length)submesh(parent,full,bins[j],palette[j],name);
  full.dispose();
 }
 function strip(parent,rows,mat,name='Seam'){
  if(rows.length<2)return;const n=rows[0].length,ix=[];
  for(let j=0;j<rows.length-1;j++)for(let k=0;k<n-1;k++){const p=j*n+k;ix.push(p,p+n,p+1,p+1,p+n,p+n+1);}
  const o=mesh(parent,data(rows.flat(2),ix),mat);o.name=name;return o;
 }
 function seam(parent,path,width,mat,name){
  const rows=path.map((p,i)=>{
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],u=width/Math.max(.001,Math.hypot(dx,dy));
   return [[p[0]-dy*u,p[1]+dx*u,p[2]],[p[0]+dy*u,p[1]-dx*u,p[2]]];
  });
  return strip(parent,rows,mat,name);
 }
 // Rounded compressed textile, not a sphere with clothing props attached.
 const torTop=neck-.075, trows=[
  [-.065,waist*1.07,depth*.88,0,.008,depth*.85],[.012,waist*waistCut,depth*.79,0,.003,depth*.85],
  [sh*.34,waist*.98,depth*.83,0,0,depth*.95],[sh*.65,sw*.93,depth*.92,0,.002,depth*1.04],
  [sh*.90,sw*1.016,depth*.92,0,.010,depth*1.05],[sh*1.05,sw*.94,depth*.82,0,.013,depth*.81],
  [torTop-.016,sw*.62,depth*.61,0,.006,depth*.64],[torTop+.012,sw*.37,depth*.48,0,.001,depth*.51]
 ];
 const torsoTailor={
  axel:[1.06,1.04,1.01,1.00,1.00,1.02,1.02,1.00],
  sena:[.98,.95,.95,1.00,1.02,1.03,1.06,1.04],
  bruno:[1.10,1.11,1.09,1.07,1.05,1.03,1.07,1.25],
  rave:[1.12,1.06,.97,.99,1.03,1.07,1.10,1.04],
  mint:[.90,.88,1.11,1.10,1.03,1.01,1.06,1.01],
  glenn:[1.16,1.10,1.03,1.01,1.02,1.04,1.13,1.21],
  dorothy:[1.08,1.08,1.01,1.04,1.00,.99,1.01,1.03],
  victor:[1.10,1.06,.97,.99,1.00,1.09,1.16,1.17],
  kai:[.98,.94,.95,.99,1.04,1.04,1.09,1.05],
  luca:[.93,.95,.94,.99,1.01,1.04,1.09,1.04],
  rocca:[1.13,1.08,1.03,1.08,1.04,1.06,1.12,1.05],
  noel:[.94,.89,.95,.98,1.05,1.16,1.20,1.12],
 }[id];
 trows.forEach((r,i)=>{r[1]*=torsoTailor[i];r[5] *= (1+(torsoTailor[i]-1)*.49);});
 skinTube(body,trows,seg,.82,[K.shell,K.suit,K.a,K.lining],(i,k,n)=>{
  const u=(k+.50)/n*Math.PI*2,s=Math.sin(u),x=Math.cos(u);
  if(i===0)return id==='axel'||id==='rave'?2:3;
  if(id==='bruno')return s>.05?3:Math.abs(x)>.42?1:0;
  if(id==='sena')return tailored&&i<4||s>.46||Math.abs(x)>.94?1:0;
  if(id==='dorothy')return s<-.63&&i<5?3:1;
  if(id==='glenn')return s>.64?3:0;
  if(id==='victor')return Math.abs(x)>.90&&i>3?2:0;
  if(id==='mint')return i<3?1:tailored&&i===3&&s<-.55?2:Math.abs(x)>.93?2:0;
  if(id==='luca'||id==='kai')return Math.abs(x)>.80||s>.67?1:0;
  if(id==='rave')return x>.67&&s<.25?3:0;
  if(id==='noel')return i<3?1:(Math.abs(x)>.61&&i>4)?2:0;
  return tailored&&id==='axel'&&i===1&&s<-.40?2:Math.abs(x)>.85||s>.59?1:0;
 },PILOT_LOOK41[id].wear);
 body.name=PILOT_LOOK41[id].wear;
 lat(node,[[-.157,hx*1.05,depth*.72],[-.128,waist*1.16,depth*.88],[-.063,waist*1.17,depth*.97],[.023,waist*.99,depth*.87],[.063,waist*.88,depth*.77]],K.suit,0,0,.003,seg,.79).name='Continuous pelvis';
 const nr=girth*(tailored?.068:.061),colStart=torTop-.023;
 skinTube(body,[[colStart,nr*1.43,depth*.51,0,-.006],[torTop+.017,nr*1.38,depth*.51,0,-.005],[neck-.043,nr*1.13,nr*.98,0,-.01],[neck+.009,nr*.92,nr*.85,0,-.017],[neck+.040,nr*.93,nr*.85,0,-.017]],seg,.92,[K.a,K.lining,K.skin,K.suit],(i)=>i===0?1:i===1?1:i===2&&tailored&&['axel','sena','mint','victor','noel'].includes(id)?id==='sena'||id==='mint'?0:3:2,'Fitted collar and neck');

 const frontOf=(x,y,rear=false)=>{
  const [,w,d,cx=0,cz=0,fd=d]=lerpRows(trows,y),xp=C((x-cx)/w,-.985,.985);
  return cz+(rear?d:-fd)*Math.pow(1-Math.pow(Math.abs(xp),2/.82),.41);
 };
 const onTorso=(path,width,mat,rear=false,name='Stitched seam')=>{
  const rows=path.map(([y,sl,w=width,raised=0],i)=>{
   const [,x]=lerpRows(trows,y),cx=x*sl;
   return [-1,-.72,.72,1].map((q,k)=>{const xx=cx+w*q;return [xx,y,frontOf(xx,y,rear)+(rear?1:-1)*(.004+raised+(k===1||k===2?.003:0))];});
  });
  return strip(body,rows,mat,name);
 };
 // Each uniform has a different construction path, with contrasting material
 // in at least one physical seam rather than a graphic placard on the chest.
 const cuts={
 axel:[[.040,.52],[.135,.56],[.205,.59],[.290,.65],[.344,.73],[.382,.49]],
 sena:[[.039,.15],[.155,.22],[.223,.38],[.268,.59],[.312,.70],[.351,.55]],
 bruno:[[.010,.52],[.123,.58],[.222,.54],[.305,.51],[.378,.50],[.439,.39]],
 rave:[[.037,-.62],[.129,-.43],[.204,-.03],[.293,.50],[.354,.60],[.404,.55]],
 mint:[[.147,.52],[.213,.47],[.246,.42],[.276,.57],[.296,.62],[.328,.43]],
 glenn:[[.036,.31],[.141,.39],[.211,.52],[.293,.59],[.346,.55],[.424,.49]],
 dorothy:[[.040,.48],[.152,.36],[.202,.42],[.257,.45],[.329,.50],[.390,.33]],
 victor:[[.037,.17],[.170,.20],[.223,.35],[.287,.55],[.346,.61],[.432,.49]],
 kai:[[.029,.48],[.108,.30],[.176,.42],[.244,.56],[.276,.65],[.337,.51]],
 luca:[[.040,.56],[.124,.52],[.180,.57],[.226,.67],[.282,.67],[.328,.61]],
 rocca:[[.064,.23],[.139,.35],[.207,.44],[.246,.52],[.305,.51],[.371,.53]],
 noel:[[.077,.31],[.138,.31],[.187,.18],[.225,.31],[.278,.55],[.333,.61]]
 }[id];
 for(const s of [-1,1]){
  const w=id==='bruno'||id==='dorothy'?.025:id==='glenn'||id==='victor'?.016:.010;
  if(id!=='rave'||s===1)onTorso(cuts.map(([y,x])=>[y,x*s]),w,id==='bruno'||id==='dorothy'?K.rubber:K.a,false,'Uniform closure');
  if(!lod){
   onTorso(cuts.map(([y,x])=>[y,(x+.088)*s]),w*.23,id==='bruno'?K.a:K.lining,false,'Edge stitch');
   onTorso([[.030,.53*s,.013],[sh*.44,.55*s,.022],[sh*.86,.60*s,.019],[torTop-.042,.51*s,.013]],.016,K.lining,true,'Load path / harness');
  }
 }
 if(!lod){
  const y=sh*.62,x=id==='rave'?-.066:.067,z=frontOf(x,y);
  // Each jacket has its own functional construction, outlined from shared
  // torso coordinates so the details retain clearances in flight and trophies.
  const at=(x,y,delta=.005)=>[x,y,frontOf(x,y)-delta];
  const addPanel=(rows,mat,name)=>strip(body,rows.map(([yy,xy,w,th])=>[-1,-.70,.70,1].map((u,i)=>at(xy+w*u,yy,th+((i===1||i===2)?.008:0)))),mat,name);
  const stitch=(rows,w,mat,name)=>seam(body,rows.map(([x,y,th])=>at(x,y,th??.010)),w,mat,name);
  if(tailored&&id==='glenn'){
   for(const f of [-1,1]){
    addPanel([[.297,f*.055,.023,.013],[.344,f*.081,.035,.018],[.414,f*.067,.044,.017],[.442,f*.045,.040,.009]],K.lining,'Flight coach folded lapel');
    stitch([[f*.030,.327,.024],[f*.060,.378,.029],[f*.087,.405,.028]],.005,K.a,'Weathered lapel edge');
   }
   lat(body,[[.406,.094,.072],[.429,.109,.080],[.464,.102,.068],[.476,.089,.060]],K.lining,0,0,-.012,12,.80).name='High folding jacket collar';
  }
  if(tailored&&id==='axel'){
   // Wind-swept jacket belt and asymmetrical front-facing fabric tails.
   lat(node,[[-.110,.176,.130,0,.008,.125],[-.086,.188,.143,0,.005,.147],[-.060,.185,.136,0,.006,.139],[-.034,.172,.117,0,.007,.115]],K.a,0,0,0,14,.82).name='27 red jacket belt';
   for(const f of [-1,1]){
    addPanel([[.065,f*.079,.030,.005],[.098,f*.093,.036,.011],[.124,f*.106,.034,.010],[.140,f*.105,.026,.006]],K.a,'Red flight harness hip release');
    stitch([[f*.069,.095,.021],[f*.095,.106,.021],[f*.121,.106,.021]],.0038,K.metal,'Harness quick-release');
    stitch([[f*.046,.274],[f*.085,.299],[f*.144,.312]],.0065,K.a,'Team shoulder sweep');
   }
  }else if(tailored&&id==='sena'){
   for(const f of [-1,1]){
    addPanel([[.178,f*.086,.021,.005],[.218,f*.107,.025,.006],[.277,f*.111,.029,.006],[.325,f*.078,.018,.005]],K.suit,'Insulated shoulder yoke');
    stitch([[f*.114,.162],[f*.108,.225],[f*.128,.265],[f*.109,.323]],.003,K.metal,'Coolant route');
   }
  }else if(id==='dorothy'){
   for(const f of [-1,1]){
    addPanel([[.063,f*.027,.027,.008],[.127,f*.047,.057,.014],[.180,f*.042,.052,.016],[.194,f*.049,.046,.007]],K.lining,'Reinforced overall tool pocket');
    stitch([[f*.033,.181,.019],[f*.066,.177,.019],[f*.098,.168,.019]],.005,K.metal,'Pocket clip');
   }
  }else if(id==='bruno'){
   for(const f of [-1,1]){
    addPanel([[.046,f*.083,.051,.012],[.072,f*.086,.058,.015],[.106,f*.089,.054,.018],[.116,f*.086,.043,.011]],K.lining,'Load harness pouch');
    stitch([[f*.041,.099,.027],[f*.123,.104,.027]],.004,K.metal,'Load strap adjustment');
   }
  }else if(id==='victor'){
   for(const f of [-1,1]){
    addPanel([[.254,f*.047,.019,.005],[.311,f*.077,.042,.012],[.361,f*.065,.049,.010],[.425,f*.043,.025,.009]],K.lining,'Structured officer lapel');
    for(let i=0;i<3;i++){const yy=.093+i*.048;stitch([[f*.048,yy,.008],[f*.064,yy+.002,.009]],.0036,K.a,'Officer clasp');}
   }
  }else if(id==='glenn'){
   addPanel([[.291,-.070,.028,.008],[.352,-.058,.048,.012],[.405,-.040,.062,.010],[.449,-.020,.051,.010]],K.lining,'Instructor wind scarf');
   stitch([[-.096,.374],[-.036,.391],[.032,.399]],.005,K.a,'Scarf hem');
  }else if(id==='mint'){
   for(const f of [-1,1]){
    addPanel([[.177,f*.073,.036,.005],[.204,f*.075,.046,.014],[.220,f*.073,.045,.012],[.231,f*.064,.038,.005]],K.a,'Bolero knit edge');
    stitch([[f*.079,.248],[f*.110,.273]],.004,K.lining,'Stream radio routing');
   }
  }else if(id==='noel'){
   for(const f of [-1,1]){
    addPanel([[.239,f*.059,.022,.010],[.272,f*.058,.047,.014],[.311,f*.033,.046,.012],[.349,f*.029,.026,.009]],K.lining,'Layered owl collar');
    stitch([[f*.055,.246],[f*.083,.278],[f*.102,.299]],.0035,K.a,'Feather-cut collar edge');
   }
  }else if(id==='rave'){
   addPanel([[.083,-.033,.033,.006],[.179,-.005,.049,.009],[.253,.047,.048,.012],[.334,.073,.049,.012],[.398,.058,.035,.006]],K.lining,'Asymmetric moto lapel');
  }else if(id==='sena'){
   for(const f of [-1,1])for(let j=0;j<3;j++){
    const yy=.124+j*.036;stitch([[f*.043,yy+.008],[f*.104,yy]],.004,K.lining,'Temperature vent');
   }
  }else if(id==='rocca'){
   for(const f of [-1,1]){
    addPanel([[.124,f*.075,.043,.006],[.169,f*.078,.056,.010],[.214,f*.075,.047,.013],[.234,f*.058,.039,.009]],K.lining,'Flexible blast guard');
    stitch([[f*.041,.167],[f*.108,.177]],.0036,K.a,'Guard hinge');
   }
  }else if(id==='kai'){
   for(const f of [-1,1])stitch([[f*.040,.236],[f*.068,.195],[f*.106,.185]],.007,K.lining,'Free-dive suit bonded seal');
  }else if(id==='luca'){
   for(const f of [-1,1])stitch([[f*.033,.107],[f*.081,.171],[f*.084,.218]],.005,K.lining,'Flush speed-suit seam');
  }else{
   for(const f of [-1,1])stitch([[f*.034,.301],[f*.057,.327],[f*.118,.342]],.009,K.a,'Axel team striping');
  }
  seam(body,[[x-.035,y+.017,frontOf(x-.035,y+.017)-.008],[x+.038,y+.017,frontOf(x+.038,y+.017)-.008]],.012,K.suit,'Name plate inset');
  stamp(body,mark,id==='axel'?'#efddc4':'#f2e7cf',.079,.027,x,y+.016,z-.023,Math.PI);
 }
 // Individual growth pattern; angle is continuous from forehead to chin/nape.
 let graft=null, head, goggles, win, loss;
 if(headBuilder){graft=headBuilder(body,neck);({head,goggles}=graft);}
 else {
 head=group(body,0,neck,-.013);const face=head;
 head.name='Connected head '+id;
 const frows=[
  [-.015,fw*.20,.031,-.032],[.018,fw*(.27+jaw*.22),.057,-.043],
  [.053,fw*(.51+jaw*.19),.087,-.060],[.096,fw*(.79+jaw*.09),.121,-.083],
  [.135,fw*.975,.147,-.108],[.183,fw,.159,-.125],[.232,fw*.99,.162,-.127],
  [.277,fw*.95,.154,-.119],[.320,fw*.82,.136,-.101],[.353,fw*.57,.106,-.079],
  [.375,fw*.27,.060,-.032],[.383,fw*.03,.012,.008]
 ].map(([a,b,c,d])=>[a*fh/.383,b,c*(.92+fw*.47),d*(.92+fw*.62)]);
 const faceAt=(y)=>{
  const n=frows.findIndex(q=>q[0]>=y);
  if(n<1)return n===0?frows[0]:frows.at(-1);
  const i=n-1,j=n,a=frows[i],b=frows[j],prev=frows[i-1]??a,next=frows[j+1]??b,span=b[0]-a[0],t=C((y-a[0])/span,0,1);
  return a.map((x,k)=>{if(!k)return y;const ta=(b[k]-prev[k])*span/(b[0]-prev[0]),tb=(next[k]-a[k])*span/(next[0]-a[0]),p=t*t,q=p*t;return x*(2*q-3*p+1)+ta*(q-2*p+t)+b[k]*(-2*q+3*p)+tb*(q-p);});
 };
 // A single joined cheek/bridge/brow surface. Peaks are narrow, so the nose
 // remains a soft wedge in side view and does not become a separate bubble.
 function warp(x,y,baseZ,fore){
  if(!fore)return baseZ;
  const v=y*.383/fh,X=Math.abs(x)/fw;
  const nose=(id==='glenn'||id==='victor'?1.15:id==='mint'||id==='noel'?.83:1)*(
   .040*Math.exp(-Math.pow(X/.22,2)-Math.pow((v-.139)/.027,2))+
   .022*Math.exp(-Math.pow(X/.124,2)-Math.pow((v-.173)/.069,2)));
  const lips=.011*Math.exp(-Math.pow(X/.33,4)-Math.pow((v-.077)/.018,2));
  const cheek=.018*Math.exp(-Math.pow((X-.57)/.29,2)-Math.pow((v-.128)/.043,2));
  const socket=.010*Math.exp(-Math.pow((X-.52)/.29,2)-Math.pow((v-.180)/.038,2));
  return baseZ-nose-cheek-lips+socket;
 }
 function zSkin(x,y){
  const [,w,b,d]=faceAt(y),q=C(x/w,-.998,.998);
  const si=Math.sqrt(1-q*q);return warp(x,y,(d-b*.28)*Math.pow(si,.84),true);
 }
 {
  const raw=[],ix=[],ys=lod?frows.map(a=>a[0]):Array.from(new Set(frows.flatMap(([y],i)=>i===frows.length-1?[y]:[y,(y+frows[i+1][0])*.50]))).sort((a,b)=>a-b);
  for(const y of ys){const [,w,b,f]=faceAt(y);for(let j=0;j<skinSeg;j++){
   const a=(j+.5)/skinSeg*Math.PI*2,si=Math.sin(a),x=w*Math.cos(a);
   const zz=si<0?warp(x,y,(f-b*.28)*Math.pow(-si,.84),true):si*b;
   raw.push(x,y,zz);
  }}
  for(let i=0;i<ys.length-1;i++)for(let j=0;j<skinSeg;j++){const a=i*skinSeg+j,b=i*skinSeg+(j+1)%skinSeg;ix.push(a,a+skinSeg,b,b,a+skinSeg,b+skinSeg);}
  mesh(face,data(raw,ix),K.skin).name='Face sculpt / crown, eye sockets, cheekbones, nose, lips and jaw';
 }
 function patch(parent,outline,mat,{cy=0,cx=0,lift=.002,scale=1,name='Face contour'}={}){
  const pts=outline.map(([x,y])=>[x*scale,y*scale]);const mid=pts.reduce((a,b)=>[a[0]+b[0]/pts.length,a[1]+b[1]/pts.length],[0,0]);
  const f=([x,y])=>[x,y,zSkin(x+cx,y+cy)-lift];
  const pos=[f(mid),...pts.map(f),...pts.map(([x,y])=>f([mix(mid[0],x,.51),mix(mid[1],y,.51)]))].flat(),idx=[],n=pts.length;
  for(let i=0;i<n;i++){const a=1+i,b=1+(i+1)%n,c=a+n,d=b+n;idx.push(0,c,d,a,b,c,c,b,d);}
  const o=mesh(parent,data(pos,idx),mat);o.position.set(cx,cy,0);o.name=name;return o;
 }
 const oval=(w,h,n=10)=>Array.from({length:n},(_,i)=>[w*Math.cos(i/n*2*Math.PI),h*Math.sin(i/n*2*Math.PI)]);
 for(const s of [-1,1]){
  // Attached pinna is one rolled fold and a recessed concha.
  lat(head,[[.113,fw*.037,.013],[.137,fw*.137,.024],[.167,fw*.156,.025],[.194,fw*.103,.018],[.201,fw*.024,.006]],K.ear,s*fw*.91,0,.004,lod?6:9,.80).name='Ear / outer rim';
  if(lod)continue;
  const cx=s*fw*.506,cy=fh*.453, ew=fw*(id==='mint'||id==='rocca'?.282:.263),eh=.024*aperture;
  const eyeOutline=({
   sena:[[-1,-.13],[-.68,.31],[-.18,.57],[.37,.77],[.83,.65],[1,.20],[.73,-.39],[.06,-.57],[-.54,-.45]],
   bruno:[[-1,-.15],[-.76,.37],[-.12,.66],[.55,.62],[.88,.31],[1,-.03],[.61,-.44],[.03,-.51],[-.62,-.49]],
   noel:[[-1,-.08],[-.70,.34],[-.22,.46],[.33,.38],[.76,.30],[1,-.02],[.63,-.53],[.01,-.63],[-.58,-.51]],
   rocca:[[-1,-.16],[-.75,.44],[-.28,.84],[.22,.95],[.82,.64],[1,.05],[.61,-.56],[.14,-.71],[-.55,-.56]],
   glenn:[[-1,-.12],[-.72,.30],[-.22,.50],[.35,.53],[.81,.42],[1,.07],[.60,-.34],[.11,-.52],[-.45,-.47]],
   victor:[[-1,-.17],[-.64,.40],[-.15,.58],[.38,.68],[.85,.57],[1,.16],[.71,-.34],[.06,-.52],[-.61,-.42]],
   rave:[[-1,-.23],[-.68,.31],[-.18,.57],[.37,.53],[.77,.37],[1,.00],[.64,-.48],[.09,-.59],[-.49,-.49]],
  })[id]??[[-1,-.16],[-.72,.38],[-.24,.84],[.31,.88],[.77,.59],[1,.06],[.67,-.49],[.11,-.66],[-.48,-.54]];
  const e=group(face,0,cy,0);e.name='まぶた';
  // The dialed Y coordinates are local to the moving lid, but surface samples
  // use original head Y so brow/eyelid stay inside the facial contour.
  const op=(a,sy=1,off=0)=>a.map(([x,y])=>[s*x*ew,y*eh*sy+x*slant*.040+off]);
  patch(e,op(eyeOutline),K.pupil,{cx,cy:0,lift:.003,name:'Upper lid'});
  for(const o of e.children){const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,zSkin(a.getX(i)+cx,a.getY(i)+cy)-.0031);a.needsUpdate=true;o.geometry.computeVertexNormals();}
  function eyeSurface(out,mat,lift,xOff=0,yOff=0,name='Sclera'){
   const o=patch(e,out,mat,{cx:cx+xOff,cy:0,lift,name});o.position.y=yOff;
   const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,zSkin(a.getX(i)+cx+xOff,a.getY(i)+cy+yOff)-lift);
   a.needsUpdate=true;o.geometry.computeVertexNormals();return o;
  }
  eyeSurface(op(eyeOutline.map(([x,y])=>[x*.92,y]),.74,-.0015),K.white,.0047);
  eyeSurface(oval(ew*.36,eh*.62,11),K.iris,.0067,s*(-.006),-.003,'Iris');
  eyeSurface(oval(ew*.19,eh*.49,9),K.pupil,.0078,s*(-.006),-.0035,'Pupil');
  eyeSurface(oval(ew*.075,eh*.17,6),K.eyeshine,.0087,s*(-.012),.0028,'Eye highlight');
  eyes41.push(e);
  const dy=id==='noel'?.025:id==='victor'?.032:.036;
  const b=group(face,cx,cy+dy,zSkin(cx,cy+dy));brows.push({brow:b,s});
  const out=op([[-.96,-.02],[-.65,.23],[.16,.39],[.84,.18],[.99,-.05],[.31,.03],[-.17,-.04],[-.82,-.26]],.62);
  const o=patch(b,out,id==='glenn'?K.hairLit:K.hair,{cx:0,cy:0,lift:.002,name:'Sculpted brow'});
  const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,zSkin(cx+a.getX(i),cy+dy+a.getY(i))-b.position.z-.0058);a.needsUpdate=true;o.geometry.computeVertexNormals();
 }
 const mouthY=fh*.221,wM=fw*(id==='glenn'?.242:id==='dorothy'?.276:.237);
 const lip=(loss)=>[[-1,loss?-.23:.16],[-.66,.11],[-.17,.04],[.33,.08],[.80,loss?-.07:.22],[1,loss?-.21:.47],[.56,-.23],[-.09,-.36],[-.73,-.13]].map(([x,y])=>[x*wM,y*(loss?.011:.013)+x*smile*.038]);
 win=patch(face,lip(false),K.mouth,{cy:mouthY,lift:.004,name:'Composed expression'});
 loss=patch(face,lip(true),K.mouth,{cy:mouthY-.003,lift:.004,name:'Disappointed expression'});loss.visible=false;
 if(!lod&&(id==='glenn'||id==='victor'||id==='bruno'))for(const s of [-1,1]){
  const x=s*fw*.755,y=fh*.373, dots=[[x-s*.024,y+.003],[x-s*.010,y-.005],[x+s*.003,y-.004]];
  seam(face,dots.map(([x,y])=>[x,y,zSkin(x,y)-.006]),.00145,K.deep,'Lower eye crease');
 }
 if(!lod&&id==='glenn'){
  const beard=m(new T.Color(skin).lerp(new T.Color(0x675955),.39),.92);
  const yy=fh*.118, u=fw*.37;
  patch(face,[[-u,.007],[-u*.61,-.015],[-u*.27,-.021],[u*.24,-.021],[u*.62,-.016],[u,.007],[u*.46,.012],[0,.006],[-u*.49,.012]],beard,{cy:yy,lift:.0043,name:'Subtle veteran stubble'});
 }
 if(!lod&&id==='rocca')for(const s of [-1,1])for(let j=0;j<5;j++){
  const x=s*fw*(.43+j*.096),y=fh*(.349+.022*Math.sin(j*1.6));
  patch(face,oval(.0023,.002,6),K.deep,{cx:x,cy:y,lift:.006,name:'Freckle'});
 }

 // Scalp surface grafted continuously to the underlying skull. Angular
 // material variation follows growth, with a swept hairline instead of
 // intersecting tufts; the crown from profile is independent of palette.
 const hn=lod?12:32, hm=lod?6:12;
 const Hbins=[[],[],[]], hcoords=[];
 function crown(a,t){
  const h=hp, s=Math.sin(a),c=Math.cos(a),front=Math.max(0,-s),back=Math.max(0,s),side=Math.abs(c);
  const part=h.part+.17*Math.sin(a);
  const wave=Math.cos((a+h.sweep*t)*h.waves+h.part);
  const bangs=h.bang*(.22+.78*Math.sin((c-part)*Math.PI*.77+.48)**2)*front;
  const hairline=mix(mix(h.ear,h.nape,back),1.050+bangs*.55,Math.pow(front,.69));
  const rip=.013*h.tip*wave*(Math.sin(t*Math.PI*.61)**2);
  const p=t*hairline+rip*5;
  const peak=fh*.54+.033+h.crown*.17;
  const growth=h.crown*Math.sin(p)*Math.pow(1-t,1.56)*(h.style==='hawk'?.26:.26+.21*(.5+.5*s));
  const y=fh*.522+peak*Math.cos(p)+growth+rip*.23;
  let x=(fw+(h.style==='bob'?.025:.013)+rip)*Math.sin(p)*c+h.sweep*.053*Math.pow(1-t,.86);
  let z=.019+(.180+rip*1.32)*Math.sin(p)*s+h.sweep*.011*t*Math.sin(a);
  if(y>frows[0][0]&&y<frows.at(-1)[0]){
   const [,wid,dep,frontD]=faceAt(y), cx=Math.abs(x);
   if(cx<wid+.002){
    if(s<-.06)z=Math.min(z,zSkin(x,y)-.009-rip*.32);
    else if(s>.06)z=Math.max(z,dep*Math.sqrt(Math.max(0,1-(x/wid)**2))+.009+rip*.32);
    else x=Math.sign(c)*(wid+.011+Math.abs(rip)*.31);
   }
  }
  return [x,y,z];
 }
 for(let i=0;i<=hm;i++)for(let k=0;k<hn;k++)hcoords.push(...crown(k/hn*2*Math.PI,i/hm));
 for(let i=0;i<hm;i++)for(let k=0;k<hn;k++){const a=i*hn+k,b=i*hn+(k+1)%hn, u=(k+.5)/hn*Math.PI*2;
  Hbins[!lod&&i>=2&&i<=hm-3&&Math.cos(hp.waves*(u+hp.sweep*i/hm)+hp.part)>.87?1:!lod&&i>hm-3&&Math.abs(Math.cos(u))>.55?2:0].push(a,a+hn,b,b,a+hn,b+hn);
 }
 const HG=data(hcoords,Hbins.flat());for(let j=0;j<3;j++)if(Hbins[j].length)submesh(head,HG,Hbins[j],[K.hair,K.hairLit,K.hair][j],'Connected hairstyle / '+hp.style);
 HG.dispose();
 function strand(parent,path,width,depth,mat,name){
  const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),n=lod?5:8,M=lod?4:9,vs=[],ix=[];
  for(let i=0;i<=M;i++){
   const t=i/M,p=curve.getPoint(t),f=curve.getTangent(t),u=(Math.abs(f.z)>.94?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).cross(f).normalize(),v=f.clone().cross(u).normalize(),w=Math.pow(Math.max(.005,1-t),.70)*(1+.22*Math.sin(t*Math.PI));
   for(let j=0;j<n;j++){const a=(j+.5)/n*Math.PI*2,q=p.clone().addScaledVector(u,Math.cos(a)*width*w).addScaledVector(v,Math.sin(a)*depth*w);vs.push(...q.toArray());}
   if(i<M)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}
  }
  const o=mesh(parent,data(vs,ix),mat);o.name=name;
 }
 function tail(s,x,y,z,kind){
  const p=group(head,x,y,z);hairBones.push({tail:p,s});
  if(kind==='braid'){
   const r=[0,1,2].map(i=>Array.from({length:lod?7:13},(_,j)=>{
    const t=j/(lod?6:12),a=t*8.7+i*2.094,r=.025*(1-.47*t);
    return [s*.103*(t*t)+Math.cos(a)*r,-.327*t,.066*t+Math.sin(a)*r];
   }));
   r.forEach((v,i)=>strand(p,v,.029,.027,i===1?K.hairLit:K.hair,'Ribboned triple braid'));
  }else if(kind==='mane'){
   strand(p,[[0,.013,.029],[s*.051,-.036,.052],[s*.066,-.132,.073],[s*.016,-.203,.109]],.061,.035,K.hair,'Long nape lock');
  }else if(kind==='tied'){
   for(let i=0;i<(lod?1:3);i++){const a=(i-1)*.025;strand(p,[[a,.014,0],[a-.020,-.018,.057],[a-.051,-.128,.130],[a-.031,-.232,.182]],.045,.025,i===1?K.hairLit:K.hair,'Braided racing knot and trailing hair');}
  }else{
   const sign=kind==='twin'?1:.46;
   strand(p,[[0,0,.007],[s*.097*sign,.030,.040],[s*.148*sign,-.062,.077],[s*.128*sign,-.190,.118],[s*.055*sign,-.221,.140]],kind==='twin'?.058:.042,.034,K.hair,kind==='twin'?'Twin streamer tied lock':'Sculpted bob flyaway');
  }
 }
 if(hp.style==='braid')tail(1,.037,fh*.40,.167,'braid');
 if(hp.style==='tied')tail(-1,.018,fh*.52,.166,'tied');
 if(hp.style==='mane')for(const s of [-1,1])tail(s,s*fw*.72,fh*.19,.112,'mane');
 if(hp.style==='twin'||hp.style==='bob')for(const s of [-1,1])tail(s,s*fw*.89,fh*(hp.style==='twin'?.67:.54),.117,hp.style);
 if(hp.style==='quiff'||hp.style==='crest'||hp.style==='chop'||hp.style==='undercut'||hp.style==='part'){
  const hi=hp.style==='quiff'||hp.style==='crest', n=lod?2:4, side=hp.sweep>0?1:-1;
  for(let i=0;i<n;i++){
   const key=(i-(n-1)*.5), x=key*.044, d=Math.abs(key)*.019;
   const path=hi?[[x-.014,fh+.020,-.080],[x+side*.012,fh+.065-d,-.071],[x+side*.038,fh+hp.crown*.84-d,-.004],[x+side*.059,fh+.062-d*.7,.074]]:
    [[x-side*.043,fh+.015,-.057],[x-side*.017,fh+.014-d,-.127],[x+side*.042,fh*.825-d,-.171],[x+side*.061,fh*.614-d,-.140]];
   strand(head,path,lod?.046:.034,.028,i===1?K.hairLit:K.hair,'Grafted crown lock / '+hp.style);
  }
 }
 if(hp.style==='hawk'){
  strand(head,[[0,fh*.88,-.099],[.009,fh+.064,-.077],[.021,fh+.078,.016],[.039,fh+.046,.107],[.059,fh*.797,.166]],.100,.054,K.hair,'Sculpted overcut');
  if(!lod)strand(head,[[.012,fh+.026,-.041],[.023,fh+.080,.006],[.032,fh+.078,.063],[.045,fh+.035,.134]],.032,.015,K.hairLit,'Overcut directional ridge');
 }
 goggles=group(head);
 function visor(y,w,h,mat,kind){
  const a=[[-1,0],[-.65,h*.75],[-.11,h*.72],[.52,h*.8],[1,h*.12],[.84,-h*.39],[.38,-h*.65],[-.29,-h*.58],[-.83,-h*.40]];
  for(const s of [-1,1]){
   const cx=s*w*.77, out=a.map(([x,y])=>[x*w*.84,y]);
   const f=(v)=>[v[0]+cx,v[1]+y,id==='axel'?-.181-.022*Math.max(0,1-Math.abs((v[0]+cx)/.18)):zSkin(v[0]+cx,v[1]+y)-.017];
   const mk=(pts,dy,c)=>{const vv=pts.map(f),g=data(vv.map(([x,Y,z])=>[x,Y,z-dy]).flat(),pts.slice(1,-1).flatMap((_,i)=>[0,i+1,i+2]));mesh(goggles,g,c).name=kind;};
   mk(out,0,K.rubber);mk(out.map(([x,y])=>[x*.85,y*.72]),.004,mat);
   if(!lod)seam(goggles,[[cx-w*.36,y+h*.20,-.161],[cx+w*.28,y+h*.34,-.155]],.0021,K.metal,'Visor reflection');
  }
 }
 if(id==='axel')visor(0,.073,.028,K.glass,'Retractable sprint goggles');
 if(id==='rave')visor(fh*.452,.069,.025,K.glass,'Offset racing shades');
 if(id==='luca')visor(fh*.802,.068,.034,K.a,'Visor / brow');
 if(id==='mint'||id==='rocca'){
  const sides=id==='mint'?[-1,1]:[-1];for(const s of sides){
   lat(head,[[.100,.011,.024],[.116,.025,.035],[.155,.029,.042],[.187,.024,.038],[.205,.014,.028]],K.rubber,s*fw*1.05,0,.008,seg*.5,.77).name='Radio shell';
   lat(head,[[.113,.008,.021],[.128,.017,.023],[.172,.019,.027],[.188,.010,.021]],K.a,s*fw*1.18,0,.008,seg*.5,.72).name='Headset cap';
  }
 }
 }
 function limbStripe(parent,rows,mat,name) {return strip(parent,rows.map(([y,x,z,w])=>[[x-w,y,z],[x,y,z-.003],[x+w,y,z]]),mat,name);}
 for(const s of [-1,1]){
  const shoulder=group(body,s*sw,sh,0),elbow=group(shoulder,0,-arm,0),r=.064*girth;
  const ua=[[-arm-.045,r*.61,r*.66,0,.002],[-arm-.012,r*.80,r*.73,0,.004],[-arm*.75,r*.89,r*.90,s*.006,.007],[-arm*.46,r*1.02,r*1.02,s*.007,.004],[-arm*.22,r*(1.02+mantle*.93),r*(.98+mantle*.89),s*.002,.004],[-.010,r*(1.10+mantle),r*1.04,-s*.015,.007],[.032,r*1.04,r*.91,-s*.025,.006],[.061,r*.49,r*.53,-s*.033,.004]];
  skinTube(shoulder,ua,seg,.86,[K.shell,K.suit,K.a,K.skin],(i,k,n)=>id==='dorothy'&&i<4?3:i<1?1:i===5&&Math.cos((k+.5)*2*Math.PI/n)*s>.12?2:id==='noel'&&i>4?2:tailored&&id==='sena'&&i===3?1:tailored&&id==='mint'&&i===4?2:0,'Integrated shoulder and sleeve');
  const la=arm*(id==='bruno'?1.18:id==='mint'?.99:1.06),g=r*gauntlet*.25;
  skinTube(elbow,[[-la-.046,r*.48,r*.39,0,-.014],[-la-.034,r*.68,r*.56,-s*.004,-.018],[-la-.007,r*.74,r*.68,-s*.003,-.016],[-la+.013,r*.62,r*.58,0,-.007],[-la+.045,r*.67,r*.65,0,.004],[-la*.58,r*.78+g,r*.79+g,0,.007],[-la*.22,r*.86+g,r*.82,0,.004],[-.022,r*.81,r*.77,0,0],[.013,r*.71,r*.70,0,.004],[.041,r*.49,r*.47,0,.011]],seg,.81,[K.lining,K.rubber,K.shell,K.a,K.skin],(i,k,n)=>i<3?1:i===3?3:i>=7?1:id==='dorothy'&&i>5?4:Math.sin((k+.5)/n*2*Math.PI)<-.45?2:0,'Sleeve, cuff and glove loft');
  // Thumb ridge merges into the glove, with articulated bony knuckles visible.
  if(!lod){
   lat(elbow,[[-la-.030,r*.083,r*.12],[-la-.018,r*.218,r*.29],[-la+.012,r*.26,r*.25],[-la+.030,r*.115,r*.13]],K.rubber,-s*r*.56,0,-r*.40,8).name='Thumb crease';
   for(let j=0;j<3;j++)limbStripe(elbow,[[-la-.040,s*(j-1)*r*.33,-r*.64,.0014],[-la-.018,s*(j-1)*r*.34,-r*.90,.002],[-la-.003,s*(j-1)*r*.31,-r*.83,.0014]],K.lining,'Glove knuckle seam');
   if(id==='rocca'||id==='victor'||id==='bruno')limbStripe(elbow,[[-.194,s*.015,-r*.73-.007,.022],[-.124,s*.013,-r*.92-.007,.021],[-.090,s*.006,-r*.97-.006,.013]],K.a,'Forearm protector / load rib');
  }
  const hip=group(node,s*hx,-.099*girth,0),knee=group(hip,0,-thigh,.005),boot=group(knee,0,-shin,.011),l=r*(id==='luca'?1.04:1.10);
  skinTube(hip,[[-thigh-.048,l*.57,l*.58,0,.008],[-thigh-.01,l*.79,l*.83,0,.012],[-thigh*.68,l*.92,l*1.00,0,.015],[-thigh*.39,l*1.23,l*1.19,s*.004,.013],[-thigh*.15,l*1.31,l*1.32,-s*.006,.013],[.002,l*1.30,l*1.35,-s*.015,.008],[.049,l*.96,l*1.07,-s*.022,.008]],seg,.82,[K.suit,K.shell,K.a],(i,k,n)=>i>1&&(Math.cos((k+.5)/n*2*Math.PI)*s)>.52?(id==='kai'||id==='luca'||id==='axel'?2:1):0,'Body fitted thigh');
  const bootH=id==='glenn'||id==='bruno'?.063:id==='mint'||id==='luca'?.026:.048;
  skinTube(knee,[[-shin-.088,l*.71,l*.74,0,.014],[-shin-.021,l*.79,l*.78,0,.013],[-shin*.69,l*.92,l*.88,0,.014],[-shin*.35,l*.97,l*.89,0,.017],[-.038,l*.88,l*.87,0,.012],[-.006,l*.86,l*.91,0,-.004,.091*girth],[.019,l*.72,l*.77,0,-.008],[.051,l*.44,l*.43,0,.003]],seg,.83,[K.suit,K.lining,K.shell,K.a],(i,k,n)=>i>3&&i<6&&Math.sin((k+.5)/n*2*Math.PI)<-.27?i===4?2:3:i<=1?1:0,'Patella, tendon and calf');
  const sole=.076*girth, toe=(id==='bruno'?.144:id==='victor'?.132:id==='mint'?.102:.125)*(.79+.19*girth);
  skinTube(boot,[[-.241,sole*.90,.074,0,.008,toe*.90],[-.229,sole*1.10,.081,0,.006,toe],[-.205,sole*1.09,.078,0,.007,toe*.99],[-.185,sole*1.02,.073,0,.010,toe*.96],[-.146,sole*.92,.071,0,.010,toe*.78],[-.105,sole*.83,.069,0,.017,.082],[-.022,sole*.80,.062,0,.008,.067],[bootH,sole*.75,.052,0,.009,.061]],seg,.71,[K.rubber,K.shell,K.suit,K.a],(i,k,n)=>i<2?0:i===2?3:Math.sin((k+.5)/n*2*Math.PI)<-.15?1:2,'Integrated outsole and boot');
  if(!lod){
   limbStripe(boot,[[-.183,-s*.010,-toe+.006,.037],[-.166,-s*.007,-toe*.88+.009,.033],[-.154,-s*.006,-toe*.85+.007,.021]],K.lining,'Boot cap air channel');
  }
  if(!lod&&tailored){
   if(id==='rocca'){
    const pad=lat(shoulder,[[-.035,.057,.066],[-.014,.086,.082],[.017,.097,.088],[.047,.089,.075],[.055,.063,.053]],K.lining,s*.017,0,-.009,12,.73);
    pad.rotation.z=-s*.18;pad.name='Two-layer shoulder blast mantle';
    limbStripe(shoulder,[[-.015,s*.056,-.083,.026],[.008,s*.060,-.097,.028],[.035,s*.059,-.083,.024]],K.a,'Rocca shoulder identification bar');
    const wrist=lat(elbow,[[-la+.013,.052,.051],[-la+.035,.065,.067],[-la+.078,.072,.074],[-la+.102,.071,.073],[-la+.117,.063,.066]],K.lining,0,0,-.004,10,.72);
    wrist.name='Rocca articulated blade-proof gauntlet';
    limbStripe(elbow,[[-la+.029,0,-.068,.031],[-la+.069,0,-.084,.036],[-la+.103,0,-.079,.027]],K.a,'Raised blast gauntlet plate');
   }else if(id==='luca'){
    const bow=lat(elbow,[[-la+.024,.039,.043],[-la+.064,.050,.050],[-la+.093,.049,.051],[-la+.125,.039,.041]],K.a,s*.017,0,.004,10,.84);
    bow.rotation.z=s*.16;bow.name='Luca contoured aero fairing';
    strip(knee,[[[-.036,.022,-.060],[0,.024,-.069],[.037,.018,-.059]],
     [[-.053,-.022,-.065],[0,-.020,-.088],[.051,-.014,-.063]],
     [[-.033,-.075,-.058],[0,-.079,-.077],[.033,-.066,-.060]],
     [[-.013,-.101,-.050],[0,-.109,-.061],[.014,-.096,-.048]]],K.a,'Tapered speed suit knee dart');
   }
   const markType={axel:'Parachute quick-release',sena:'Temperature cable cap',bruno:'Reinforced tow ring',rave:'Raised offset cuff',
    mint:'Stream wrist transmitter',glenn:'Old stitched cuff',dorothy:'Magnetic tool keeper',victor:'Academy cuff bar',
    kai:'Pressure hose relief',luca:'Race glove quick tab',rocca:'Finger guard lock',noel:'Coolant collar keeper'}[id];
   const u=id==='rave'||id==='dorothy'?1:s;
   const yy=-(la*.78),z=-r*(.86+gauntlet*.20);
   limbStripe(elbow,[[yy-.014,s*r*.07,z+.004,.014],[yy,s*r*.03,z-.004,.017],[yy+.020,s*r*.03,z+.001,.012]],u>0?K.a:K.lining,markType);
  }
  if(!lod&&hem>.094){
   const p=group(node,s*waist*(tailored&&id==='axel'?.50:.72),-.046,.003);tails.push(p);
   const z=id==='rave'?-.073:tailored&&id==='axel'?-.143:.081;
   strip(p,[[[-.026,.026,z],[0,.018,z-(z<0?.017:-.017)],[.027,.031,z]],[[-.035,-hem*.40,z+.007],[0,-hem*.50,z+.014],[.036,-hem*.39,z+.007]],[[-.032,-hem*.82,z+.024],[.012,-hem*(tailored&&id==='axel'?1.28:1),z+.031],[.048,-hem*.79,z+.024]]],id==='axel'?K.a:K.shell,'Swept coat hem');
  }
  arms.push({shoulder,elbow,s});legs.push({hip,knee,boot,s});
 }
 node.userData.pilot42=id;
 return {head,goggles,arms,legs,tails,hair:graft?.hair??hairBones,brows:graft?.brows??brows,eyes41:graft?.eyes41??eyes41,expressions:graft?.expressions??(win?{win,loss}:null)};
}

// Stable data for each action persona, applied before weapon grip IK.
const ACT42={
 axel:[.03,.025,.010,.031,.05],sena:[-.012,.009,-.016,.027,-.02],bruno:[.018,-.027,.028,.058,.07],
 rave:[-.077,.040,.024,.018,.12],mint:[.044,.035,-.030,.026,-.10],glenn:[-.028,.020,.006,.019,.01],
 dorothy:[.055,-.009,.012,.043,.07],victor:[.008,-.018,.017,.015,-.05],kai:[-.028,.031,-.022,.051,.04],
 luca:[.035,.044,-.026,.045,-.02],rocca:[.024,.011,.021,.052,-.06],noel:[-.039,-.013,-.021,.018,.035]
};
export function pilotMotion42(id,state){
 const a=ACT42[id],p=refinePilotMotion41(id,state.base,state);
 if(!a)return p;
 const [look,pitch,weight,grip,skew]=a,glide=state.fly?1:0, coast=state.idle?Math.sin(state.time*.91+.7):0,
   ease=state.idle?Math.sin(state.time*.59+.25):0, bank=state.turn??0,stab=state.brake??0, thrust=state.boost??0;
 return {...p,look:p.look+look*(state.idle?.76:1-glide*.48)+wobble(state.time,bank)*glide*.018,
   headX:p.headX+pitch*(state.idle?1:.35+thrust-.34*stab),bodyZ:p.bodyZ+weight*(state.idle?.65+.30*coast:.35*bank),
   hip:p.hip+weight*ease*.8+grip*stab*glide*.28,
   shoulderX:[p.shoulderX[0]+grip*(ease*.47+glide*(-.48*thrust+.39*stab)),p.shoulderX[1]+skew*ease*.19+grip*(state.fire?.38:0)],
   elbowX:[p.elbowX[0]+grip*coast*.37,p.elbowX[1]-grip*coast*.43]};
}
function wobble(t,x){return Math.sin(t*1.9)*Math.min(1,Math.abs(x)*.65);}

// Far field shares the same 12 hair/face profiles. One compact 10-sided
// contiguous cap replaces multiple independently placed hair primitives.
export function dressPilotGhost42(id,parent,H,{x=0,y=1.035,z=-.017}={}){
 if(!Object.hasOwn(FORM,id))return null;
 const {T,group,lat,mesh,data,spindle}=H, f=FORM[id],h=HAIR[id];
 const [skin,hair,hi,,suit,,accent]=COLORS[id],base=group(parent,x,y,z);
 const m=c=>new T.MeshStandardMaterial({color:c,roughness:.79,side:T.DoubleSide});
 const A=m(hair),B=m(suit),C=m(accent),F=m(skin);
 const fw=.650*f[4],jaw=f[12],crest=h.crown*.23,rows=[[-.128,fw*(.40+jaw*.21),.048],[-.095,fw*(.73+jaw*.11),.078],[-.030,fw,.098],[.046,fw*.97,.096],[.086,fw*.52,.051]];
 base.name='選手輪郭 '+id;lat(base,rows,F,0,0,.0,9,.85);
 const v=[],ix=[],N=10,J=4;
 for(let j=0;j<=J;j++)for(let i=0;i<N;i++){
  const t=j/J,a=i/N*Math.PI*2,s=Math.sin(a),b=Math.max(0,s),front=Math.max(0,-s),p=t*mix(mix(h.ear,h.nape,b),1.16+front*h.bang*.36,front**.70);
  v.push((fw+.012)*Math.sin(p)*Math.cos(a)+h.sweep*.026*(1-t),.015+(.104+crest)*Math.cos(p),.013+.110*Math.sin(p)*s);
  if(j<J){const g=j*N+i,k=j*N+(i+1)%N;ix.push(g,g+N,k,k,g+N,k+N);}
 }
 mesh(base,data(v,ix),A).name='4.2 fitted distant hair';
 if(h.style==='tied'||h.style==='braid')spindle(base,[.018,.036,.089],[h.style==='braid'?.049:-.017,-.138,.221],.029,A,5);
 if(h.style==='twin'||h.style==='bob')for(const s of [-1,1])spindle(base,[fw*.79*s,.017,.041],[(fw+(h.style==='twin'?.071:.022))*s,-.111,.114],.033,A,5);
 if(h.style==='hawk')spindle(base,[-.017,.106,-.036],[.036,.121,.067],.040,A,6);
 if(h.style==='mane')spindle(base,[.016,.012,.100],[.020,-.119,.168],.044,A,5);
 if(h.style==='crop')spindle(base,[-fw*.33,-.078,-.071],[fw*.45,-.079,-.073],.009,B,5);
 if(h.style==='quiff'||h.style==='chop'||h.style==='crest'||h.style==='part'||h.style==='undercut')spindle(base,[-h.sweep*.030,.093,-.057],[h.sweep*.11,.115,.031],.029,A,5);
 if(id==='axel'||id==='rave'||id==='luca')spindle(base,[-fw*.73,.019,-.094],[fw*.73,.018,-.094],.010,id==='rave'?B:C,6);
 if(id==='mint'||id==='rocca')spindle(base,[-fw,.024,.017],[-fw,-.038,.014],.018,C,5);
 return base;
}

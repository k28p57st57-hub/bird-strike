// Hand-shaped anime flight crew. Coordinates: -Z ahead, Y up; hips articulate at Y=0.
// Primary palettes: epidermis, hair, cut hair edge, iris, textile, jacket, trim, hard plate.
const specs={
 rave:    {palette:[0xd49782,0xc5c6d6,0xe8e5f4,0xaa825f,0x29233c,0x6e3db0,0xd34bda,0x21172d],form:[1.00,.93,1.04,1.01,.97],face:[.94,.93,.78,.17,.022],mark:'RAVE',hair:'sweep'},
 mint:    {palette:[0xffc8b2,0x55ad9b,0xa5e7c9,0x367e88,0x33405a,0xf7eee8,0xf083b0,0xd5f4de],form:[.85,.83,.86,.87,.96],face:[1.01,1.03,1.09,-.08,-.019],mark:'MINT',hair:'twin'},
 glenn:   {palette:[0xbf8a66,0x898483,0xc9bfb4,0x68867d,0x353a39,0x624133,0xc48454,0x868885],form:[1.09,1.06,1.01,.99,1.00],face:[1.05,1.03,.78,.09,.005],mark:'GLENN',hair:'mane'},
 dorothy: {palette:[0xa9664a,0x913d32,0xc76a49,0xd69752,0x313740,0x40303d,0xe39c59,0xbb713c],form:[1.10,1.09,1.14,.96,.91],face:[1.04,.96,1.02,.22,.034],mark:'DORO',hair:'braid'},
 victor:  {palette:[0xe9b38a,0xb98435,0xe8c269,0x5a747e,0x25354c,0x1e3457,0xd9ab55,0x9ba9b2],form:[1.12,1.02,1.09,1.07,.96],face:[1.02,1.06,.73,.29,.009],mark:'VTR',hair:'part'},
 kai:     {palette:[0xc8916f,0x176f73,0x41a6a1,0x876e55,0x203644,0x2f515d,0xf38a45,0xbac2b5],form:[.99,.90,1.04,1.02,1.02],face:[.96,1.00,.82,.02,-.010],mark:'KAI',hair:'crest'},
 luca:    {palette:[0xf6bea2,0xceac67,0xffdf9d,0x427492,0x24283b,0xa92d40,0xfb6752,0xcfcecf],form:[.86,.86,.87,.94,1.07],face:[.90,.99,.91,.16,.022],mark:'LUCA',hair:'chop'},
 rocca:   {palette:[0xf0b38e,0x9e2c38,0xf47553,0x6a8363,0x353b41,0x515760,0xd65a3c,0xb2a69b],form:[1.04,1.02,1.03,.96,.93],face:[1.00,.93,1.10,.10,.039],mark:'ROCCA',hair:'hawk'},
 noel:    {palette:[0xf5d3c7,0xc7ccdc,0xe9edf8,0xbc812b,0x222233,0x343245,0x9c8abb,0x59526c],form:[.84,.87,.89,.89,.98],face:[.96,.94,.88,-.05,-.005],mark:'NOEL',hair:'bob'}
};
export const PILOT_ART32=Object.freeze({
 rave:{mountY:.034,mountZ:.031,reach:.014},mint:{mountY:.004,mountZ:-.023,reach:-.035},
 glenn:{mountY:.060,mountZ:.039,reach:.036},dorothy:{mountY:.051,mountZ:.042,reach:.028},
 victor:{mountY:.061,mountZ:.043,reach:.028},kai:{mountY:.032,mountZ:.002,reach:.012},
 luca:{mountY:.012,mountZ:-.015,reach:-.018},rocca:{mountY:.031,mountZ:.028,reach:.020},
 noel:{mountY:.016,mountZ:-.019,reach:-.026}
});
const beat=(t,w=1)=>Math.pow(Math.max(0,Math.sin(t*w)),12);
const flat={look:0,headX:0,shoulderX:[0,0],elbowX:[0,0],elbowZ:[0,0],hip:0,bodyZ:0,visorY:0};
export function pilotMotion32(id,{time=0,idle=false,fly=false,turn=0,boost=0,brake=0,dive=false,fire=false,take=0,showcase=0}={}){
 if(!specs[id])return flat;
 const q={...flat,shoulderX:[0,0],elbowX:[0,0],elbowZ:[0,0]};
 const k=idle?beat(time+.45,.99):0, w=Math.sin(time*12), af=fly?1:0;
 const act=(hand,a,b,c=0)=>{q.shoulderX[hand]=a;q.elbowX[hand]=b;q.elbowZ[hand]=c;};
 if(id==='rave'){q.look=.34*k-.15*af*turn;q.headX=.12*k;act(1,-1.23*k-.13*af*Number(fire),1.3*k,-.34*k);}
 if(id==='mint'){q.look=.24*k;q.bodyZ=.11*k+.11*af*turn;act(1,-1.42*k,1.39*k,.44*k*w);q.hip=.085*af*turn;}
 if(id==='glenn'){q.look=-.14*k;q.headX=.13*k;act(0,-.82*k,.90*k,.25*k);act(1,-.87*k,1.04*k,-.29*k);q.bodyZ=-.055*af*turn;}
 if(id==='dorothy'){q.look=.11*k;act(0,-.46*k,.82*k,.30*k);act(1,.07*af*Number(fire),.13*af*Number(fire));q.hip=.12*af*boost;}
 if(id==='victor'){q.look=.15*k;q.headX=.125*af*Number(dive);act(1,-1.39*k,1.48*k,-.52*k);}
 if(id==='kai'){q.look=-.20*k;act(0,-.24*af*Number(dive),-.22*af*Number(dive));act(1,-.23*af*Number(dive),-.22*af*Number(dive));q.hip=-.15*af*Number(dive);}
 if(id==='luca'){q.look=.13*k;q.visorY=-Math.min(1,take*4)*.094;act(1,-1.21*k,1.40*k,-.31*k);q.hip=-.14*af*boost;}
 if(id==='rocca'){q.look=.27*k;q.headX=.08*k;act(0,-.73*k,.87*k,.18*k);act(1,-.34*k,.55*k,-.19*k+af*.07*Number(fire));q.bodyZ=.045*af*Number(fire);}
 if(id==='noel'){q.look=.19*k+showcase*.34;q.headX=.18*k-.09*af;q.hip=.044*af*brake;q.bodyZ=.085*k;}
 return q;
}
const shape={
 lapel:[[.018,.14],[.075,.35],[.13,.386],[.174,.317],[.120,.263],[.136,.222],[.081,.167]],
 bolero:[[.012,.245],[.091,.219],[.170,.232],[.187,.325],[.139,.374],[.06,.357]],
 overall:[[.011,.052],[.144,.044],[.156,.191],[.121,.207],[.086,.189],[.085,.306],[.046,.311]],
 officer:[[.032,.054],[.147,.065],[.170,.306],[.102,.390],[.049,.336]],
 swim:[[.011,.054],[.127,.069],[.138,.215],[.167,.307],[.130,.358],[.073,.270],[.034,.097]],
 shell:[[.013,.112],[.113,.084],[.160,.164],[.166,.303],[.131,.343],[.051,.306]],
 feather:[[0,.015],[.044,.001],[.076,.059],[.092,.109],[.053,.096],[.004,.061]]
};
const eyeShapes={
 sharp:[[-.058,-.013],[-.040,.009],[-.014,.014],[.038,.024],[.055,.007],[.049,-.010],[.011,-.019],[-.026,-.015]],
 round:[[-.056,-.004],[-.043,.020],[-.017,.029],[.018,.030],[.044,.018],[.053,.002],[.039,-.018],[.003,-.026],[-.035,-.020]],
 aged:[[-.054,-.009],[-.043,.004],[-.016,.013],[.017,.011],[.055,.005],[.049,-.011],[.019,-.018],[-.022,-.015]],
 drowsy:[[-.055,.005],[-.034,.009],[.016,.008],[.054,.002],[.046,-.014],[.007,-.021],[-.027,-.019]]
};
export function makeNewPilot32(id,pilot,body,H,{headOnly=false}={}){
 const d=specs[id],{T,group,mesh,data,lat,puff,tube,panel,stamp}=H;
 if(!d)throw new RangeError('Unknown artist profile '+id);
 const m=(c,r=.74,metal=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:metal,side:T.DoubleSide});
 const [skin,hair,hairHi,iris,suit,jack,accent,plate]=d.palette;
 const C={skin:m(skin),nose:m(new T.Color(skin).lerp(new T.Color(0xe98a76),.19)),shade:m(new T.Color(skin).multiplyScalar(.66)),hair:m(hair),hi:m(hairHi,.49),iris:m(iris,.46),pupil:m(0x191420),cloth:m(suit),jack:m(jack),accent:m(accent),plate:m(plate,.44,.15),black:m(0x1c2431),seam:m(new T.Color(suit).lerp(new T.Color(0xe7ede5),.45)),silver:m(0xadbbc1,.27,.42),white:m(0xfff7e6),mouth:m(new T.Color(skin).multiplyScalar(.41))};
 const [sx,sy,depth,legL,armL]=d.form;
 const [hx,hy,open,browTilt,mouthTilt]=d.face;
 const side=(p,s)=>p.map(([x,y])=>[s*x,y]);
 const on=(p,u,z,c,x=0,y=0,th=.005)=>panel(p,u,th,c,x,y,z,.002);
 const curves=(p,rows,c,r=.006)=>tube(p,rows,r,c,Math.max(4,rows.length*2),5);
 if(!headOnly){
 const torso=id==='dorothy'?[[0,.145,.105],[.08,.146,.109],[.16,.183,.124],[.26,.228,.147],[.33,.234,.14],[.39,.14,.085],[.414,.063,.056]]:
 id==='luca'||id==='mint'||id==='noel'?[[0,.129,.084],[.067,.124,.082],[.162,.145,.106],[.247,.176,.119],[.325,.177,.101],[.382,.120,.071],[.41,.063,.054]]:
 id==='kai'?[[0,.153,.091],[.082,.145,.088],[.185,.179,.113],[.309,.232,.139],[.372,.200,.105],[.43,.071,.062]]:
 [[0,.159,.103],[.086,.149,.104],[.159,.165,.124],[.268,.203,.137],[.35,.206,.121],[.411,.133,.082],[.433,.073,.06]];
 const R=rows=>rows.map(([y,x,z])=>[y*sy,x*sx,z*depth]);
 lat(body,R(torso),C.jack,0,0,0,18,.87);
 lat(pilot,R([[-.132,.121,.091],[-.089,.167,.114],[-.022,.177,.126],[.052,.150,.100]]),C.cloth,0,0,.008,16,.82);
 lat(body,R([[.391,.084,.066],[.420,.093,.061],[.475,.076,.059],[.502,.066,.053]]),id==='noel'?C.cloth:C.accent,0,0,0,14);
 lat(body,R([[.470,.056,.045],[.530,.059,.047]]),C.skin,0,0,0,12);
 }
 const head=group(body,0,.517*sy,-.009), face=group(head);
 face.scale.set(hx,hy,.94+(hx-1)*.55);
 // Sculpted lower face: chin width, jaw curve and cheek volume, in metres.
 const [chin,jaw,cheek,temple]= {
  rave:[.047,.102,.148,.172],mint:[.044,.110,.150,.180],glenn:[.068,.123,.158,.175],
  dorothy:[.071,.126,.162,.181],victor:[.076,.124,.153,.177],kai:[.062,.115,.156,.176],
  luca:[.045,.103,.147,.173],rocca:[.060,.117,.159,.179],noel:[.049,.107,.149,.178]
 }[id];
 lat(face,[[0,chin,.047,0,-.014],[.038,jaw,.090,0,-.010,.117],[.091,cheek,.133,0,.008,.151],[.161,.176,.160,0,.012,.175],[.229,temple,.169,0,.019,.174],[.299,.163,.158,0,.025],[.354,.114,.128,0,.029],[.389,.013,.022,0,.037]],C.skin,0,0,0,23);
 const noseY=id==='glenn'?.127:id==='victor'?.131:.116;
 lat(face,[[noseY-.022,.017,.008],[noseY-.008,id==='glenn'?.027:.020,.016,0,-.009,.028],[noseY+.013,.012,.010],[noseY+.052,.008,.007]],C.nose,0,0,-.163,11);
 const mouth=group(face,0,.051,-.122);mouth.rotation.z=mouthTilt*12;
 const win=on(mouth,[[-.047,.005],[-.023,-.009],[.011,-.009],[.045,.011],[.013,.003],[-.025,.004]],-.002,C.mouth);
 const loss=on(mouth,[[-.044,-.009],[-.018,.004],[.015,.007],[.044,.001],[.014,.001],[-.019,-.004]],-.002,C.mouth);loss.visible=false;
 const brows=[],hairParts=[],tails=[],eyes41=[];
 const kind=id==='noel'?'drowsy':id==='glenn'?'aged':id==='mint'||id==='rocca'?'round':'sharp';
 for(const s of [-1,1]){
  puff(face,s*.173,.147,.008,.026,.044,.032,C.skin,10);
  puff(face,s*.190,.146,-.011,.011,.023,.012,C.shade,9);
  const e=group(face,.087*s,.164,-.146);e.rotation.y=s*.26;e.rotation.z=-s*browTilt*.65;
  const sh=eyeShapes[kind].map(([x,y])=>[x,y*open]);on(e,sh,-.006,C.pupil);on(e,sh.map(([x,y])=>[x*.87,y*.65-.003]),-.010,C.white,0,0,.002);
  puff(e,-s*.004,-.005,-.016,.019,id==='noel'?.012:.018,.005,C.iris,9);puff(e,-s*.004,-.005,-.020,.008,.009,.004,C.pupil,8);puff(e,-.011,.001,-.023,.004,.004,.002,C.white,6);
  const lid=group(e);lid.name='まぶた';for(const o of e.children.slice(0,-1))lid.add(o);eyes41.push(lid);
  const brow=group(e,0,id==='noel'?.029:.041,-.007);
  on(brow,side([[-.049,-.008],[-.029,.003],[.014,.009],[.053,.008],[.044,.000],[-.023,-.006]],s),0,C.hair);brows.push({brow,s});
  if(id==='rocca')for(let i=0;i<6;i++)puff(face,s*(.098+i*.008),.103+.009*Math.sin(1.6*i),-.137+i*.003,.0036,.0031,.0025,C.shade,5);
  if(id==='glenn'||id==='victor')curves(face,[[s*.136,.126,-.122],[s*.123,.117,-.137],[s*.109,.121,-.147]],C.shade,.0028);
 }
 // Every forelock is a tapered swept surface with a flattened, faceted cross-section.
 function strand(parent,path,width,c=C.hair,e=.57){
  const curve=new T.CatmullRomCurve3(path.map(a=>new T.Vector3(...a))),v=[],ix=[],steps=7,n=7;
  for(let j=0;j<=steps;j++){
   const t=j/steps,at=curve.getPoint(t),f=curve.getTangent(t),axis=Math.abs(f.z)>.92?new T.Vector3(0,1,0):new T.Vector3(0,0,1),u=axis.cross(f).normalize(),w=f.clone().cross(u).normalize(),h=width*(.055+Math.pow(Math.sin((.21+.79*t)*Math.PI),.70));
   for(let i=0;i<n;i++){const a=i/n*Math.PI*2, q=at.clone().addScaledVector(u,Math.cos(a)*h).addScaledVector(w,Math.sin(a)*h*e);v.push(q.x,q.y,q.z);}
   if(j===steps)continue;
   for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;ix.push(a,a+n,b,b,a+n,b+n);}
  }
  mesh(parent,data(v,ix),c);
 }
 const [capShift,capCurl,capPic]= {rave:[.024,.074,.048],mint:[0,.037,.018],glenn:[0,.063,.030],dorothy:[-.018,.043,.024],victor:[-.020,.024,.014],kai:[.013,.060,.026],luca:[-.014,.027,.021],rocca:[.018,.021,.036],noel:[.011,.052,.007]}[id];
 const cap=(rx,ry,rz,nape,front)=>{const v=[],ix=[],N=25,J=9;for(let j=0;j<=J;j++)for(let i=0;i<N;i++){
   const a=i/N*2*Math.PI,u=j/J,p=u*(nape-front*Math.max(0,-Math.sin(a))+.065*Math.sin(a*5));v.push(rx*Math.sin(p)*Math.cos(a)+capShift*Math.pow(Math.cos(p*.72),2),.222+(ry+capPic*Math.cos(a)*u)*Math.cos(p)-capCurl*Math.sin(a)*u*u,.024+rz*Math.sin(p)*Math.sin(a));
  }for(let j=0;j<J;j++)for(let i=0;i<N;i++){let a=j*N+i,b=j*N+(i+1)%N;ix.push(a,a+N,b,b,a+N,b+N);}mesh(face,data(v,ix),C.hair);};
 cap(id==='rocca'?.185:.194,id==='luca'?.187:.201,.181,id==='noel'?2.88:id==='glenn'?2.57:2.21,id==='rocca'?1.27:1.02);
 const lens=m(id==='luca'?0xb52d3f:0x283442,.23,.3), goggles=group(head);
 function glasses(sports=false){
  const z=sports?-.177:-.171,yy=sports?.252:.168;
  for(const s of [-1,1]){
   const g=group(goggles,.088*s,yy,z);g.rotation.y=s*.22;
   const outline=sports?[[-.077,.003],[-.06,.038],[.051,.035],[.084,.013],[.060,-.021],[.022,-.030],[-.054,-.018]]:[[-.069,.008],[.067,.011],[.063,-.012],[.046,-.027],[-.052,-.018]];
   on(g,outline,-.008,C.black,0,0,.009);on(g,outline.map(([x,y])=>[x*.89,y*.77]),-.017,lens);
   on(g,[[-.053,.008],[-.031,.013],[.033,.013],[.049,.008],[.017,.004]],-.020,sports?C.accent:C.hi,0,0,.002);
   curves(goggles,[[s*.134,yy,-.170],[s*.185,yy+.005,-.12],[s*.190,yy-.015,.024]],sports?C.accent:C.black,.007);
  }
  curves(goggles,[[-.024,yy-.004,z],[0,yy+.004,z-.008],[.024,yy-.004,z]],C.black,.007);
 }
 if(id==='rave'){
  for(let i=0;i<6;i++){
   const x=(i-2.4)*.042, ease=i/5;
   strand(face,[[x-.031,.323,-.087],[x-.025,.414-ease*.024,-.067],[x+.059,.426-ease*.071,.026],[x+.085,.253+(.055*ease),.104]],.052+.009*ease,i===1?C.hi:C.hair,.42);
  }
  strand(face,[[.016,.365,-.071],[.101,.411,-.135],[.190,.315,-.134],[.189,.196,-.073]],.055,C.hair,.38);
  glasses(false);const h=mesh(face,new T.TorusGeometry(.019,.0036,5,11),C.silver,-.192,.101,-.010);h.rotation.y=.3;
 }else if(id==='mint'){
  for(let i=0;i<5;i++){const x=(i-2)*.058;strand(face,[[x,.378,-.047],[x+.008,.325,-.150],[x+.029,.250,-.161],[x+.045,.188,-.139]],.048,i%2?C.hair:C.hi);}
  curves(face,[[-.191,.173,.016],[-.195,.30,.042],[-.129,.413,.040],[.002,.441,.043],[.144,.383,.054],[.195,.27,.043],[.194,.173,.014]],C.plate,.016);
  for(const s of [-1,1]){
   const t=group(face,s*.161,.280,.085);hairParts.push({tail:t,s});
   for(let j=0;j<3;j++)strand(t,[[.0,0,0],[s*.124,.062-j*.035,.012],[s*(.201-j*.021),-.051,.091],[s*(.138+j*.020),-.208-j*.044,.118],[s*(.078+j*.030),-.184-j*.043,.147]],.050,j===1?C.hi:C.hair,.40);
   const earmuff=puff(face,s*.196,.156,.019,.041,.060,.056,C.jack,10), badge=puff(face,s*.228,.154,.019,.017,.045,.042,C.accent,10);earmuff.name='ヘッドホン';badge.name='ヘッドホン外装';
  }
 }else if(id==='glenn'){
  for(let i=0;i<8;i++){const s=i<4?-1:1,u=(i%4)*.037;strand(face,[[s*u,.345,-.081],[s*(.050+u),.372,-.104],[s*(.139+u*.48),.246,-.045],[s*(.145+u*.30),.082,.122]],.052,i===0||i===7?C.hi:C.hair,.44);}
  const tie=group(face,0,.163,.181);hairParts.push({tail:tie,s:-1});for(let i=0;i<4;i++)strand(tie,[[(i-1.5)*.054,.042,0],[(i-1.5)*.058,-.057,.035],[(i-1.5)*.056,-.171,.078],[(i-1.5)*.034,-.247,.11]],.049,i%2?C.hair:C.hi);
  for(const s of [-1,1])curves(face,[[s*.049,.025,-.114],[s*.119,.053,-.107],[s*.148,.112,-.097]],C.hi,.017);
  lat(face,[[.003,.04,.021],[.026,.069,.022],[.049,.045,.012]],C.hair,0,0,-.103,10);
 }else if(id==='dorothy'){
  for(let i=0;i<5;i++){const x=(i-2)*.054;strand(face,[[x,.362,-.053],[x-.007,.384-i*.007,-.115],[x-.028,.305-i*.015,-.162],[x-.052,.196-i*.004,-.124]],.058,i===1?C.hi:C.hair,.43);}
  const braid=group(face,.045,.183,.205);hairParts.push({tail:braid,s:1});
  // Three continuous interlaced tapes form a single braid (no linked beads).
  for(let lane=0;lane<3;lane++){
   const ph=lane*2*Math.PI/3, vv=[],ii=[],n=6,steps=16;
   for(let j=0;j<=steps;j++){
    const t=j/steps, a=ph+t*Math.PI*5, w=.023*(1-.47*t), x=.099*Math.sin(t*2.16)+Math.cos(a)*w, z=.090*t+Math.sin(a)*w;
    for(let k=0;k<n;k++){const b=k*Math.PI*2/n;vv.push(x+Math.cos(b)*w*.88,-t*.422+Math.sin(b)*w*.42,z+Math.sin(b)*w*.81);}
    if(j<steps)for(let k=0;k<n;k++){const p=j*n+k,q=j*n+(k+1)%n;ii.push(p,p+n,q,q,p+n,q+n);}
   }
   mesh(braid,data(vv,ii),lane===1?C.hi:C.hair);
  }
  curves(braid,[[.068,-.387,.074],[.107,-.391,.086],[.120,-.407,.101]],C.accent,.013);
 }else if(id==='victor'){
  for(let i=0;i<6;i++){const x=-.122+i*.043;strand(face,[[x,.347,-.133],[x-.029,.375+i*.006,-.084],[x-.068,.352,-.025],[x-.066,.325,.094]],.058,i===3?C.hi:C.hair,.36);}
  for(let i=0;i<3;i++){const x=.063+i*.043;strand(face,[[x,.355,-.117],[x+.050,.339,-.111],[x+.043,.263,-.079],[x+.055,.209,-.030]],.043,i===0?C.hi:C.hair);}
 }else if(id==='kai'){
  for(let i=0;i<7;i++){const x=(i-3)*.046;strand(face,[[x,.317,-.092],[x+.014,.406-Math.abs(i-3)*.023,-.071],[x+.036,.433-Math.abs(i-3)*.025,.068],[x+.060,.370-Math.abs(i-3)*.012,.194]],.054,i===3?C.hi:C.hair,.40);}
  for(const s of [-1,1])on(face,side([[.013,-.01],[.058,-.005],[.050,.008],[.008,.005]],s),-.146,C.accent,s*.091,.101);
 }else if(id==='luca'){
  for(let i=0;i<6;i++){const x=(i-2)*.052;strand(face,[[x,.355,.014],[x-.001,.392-i*.009,-.032],[x-.054,.326-i*.009,-.144],[x-.062,.233+i*.009,-.145]],.064,i===2?C.hi:C.hair,.44);}
  glasses(true);
 }else if(id==='rocca'){
  for(let i=0;i<8;i++){const z=.153-i*.037;strand(face,[[-.016,.318,z],[.002,.409,z-.045],[.022,.521-Math.abs(i-4)*.022,z+.035],[.058,.462-Math.abs(i-3)*.014,z+.138]],.061,i===3||i===6?C.hi:C.hair,.53);}
  const radio=group(face,-.189,.17,.012);puff(radio,0,0,0,.032,.053,.046,C.black,10);curves(radio,[[0,.030,.022],[-.019,.075,.040],[-.017,.135,.045]],C.silver,.007);
  curves(radio,[[0,-.016,-.024],[-.014,-.039,-.069],[.033,-.059,-.133]],C.black,.006);
 }else{
  for(let i=0;i<8;i++){const x=(i-3.45)*.044;strand(face,[[x,.368,-.060],[x+.020,.316,-.150],[x+.031,.251-Math.abs(i-3.5)*.016,-.167],[x+.045,.231-Math.abs(i-2.6)*.020,-.122]],.057,i===4?C.hi:C.hair,.37);}
  for(const s of [-1,1]){
   const guard=group(face,s*.135,.235,.086);hairParts.push({tail:guard,s});strand(guard,[[0,.049,.03],[s*.067,-.020,.035],[s*.052,-.11,.039],[s*.019,-.169,.022]],.074,C.hair);
  }
 }
 if(headOnly)return {head,goggles,arms:[],legs:[],tails,hair:hairParts,brows,eyes41,expressions:{win,loss}};
 const arms=[],legs=[],w=.193*sx,y=.296*sy;
 const chestShape={rave:shape.lapel,mint:shape.bolero,glenn:shape.lapel,dorothy:shape.overall,victor:shape.officer,kai:shape.swim,luca:shape.swim,rocca:shape.shell,noel:shape.bolero}[id];
 for(const s of [-1,1]){
  const coat=chestShape.map(([x,y])=>[s*x*sx,y*sy]);const p=on(body,coat,-.129*depth,id==='mint'?C.accent:id==='dorothy'?C.jack:id==='glenn'?C.accent:C.cloth,0,0,.008);p.rotation.y=s*.05;
  const trace=(xs,y,z)=>[s*xs*sx,y*sy,z*depth];
  const seam=id==='victor'?[[.056,.369,-.103],[.110,.307,-.139],[.080,.234,-.151],[.050,.081,-.119]]:
    id==='kai'||id==='luca'?[[.091,.355,-.101],[.148,.258,-.130],[.101,.158,-.123],[.061,.057,-.106]]:
    [[.092,.352,-.107],[.136,.274,-.142],[.093,.173,-.136],[.114,.075,-.116]];
  curves(body,seam.map(([x,y,z])=>trace(x,y,z)),id==='glenn'?C.seam:C.accent,id==='victor'?.009:.006);
  const harness=curves(body,[[.143,.368,.057],[.143,.275,.126],[.104,.157,.141],[.12,.077,.096]].map(([x,y,z])=>trace(x,y,z)),C.black,id==='dorothy'||id==='rocca'?.022:.014);
  harness.name='バックハーネス';
  const muscle=id==='dorothy'?1.22:1, shoulder=group(body,s*w*muscle,y,.0),elbow=group(shoulder,0,-.221*armL,0);shoulder.name='肩';elbow.name='肘';
  lat(shoulder,[[-.235*armL,.042*sx,.043*depth],[-.163*armL,.053*sx*muscle,.052*depth],[-.07*armL,.067*sx*muscle,.069*depth],[.013,.081*sx*muscle,.078*depth],[.046,.062*sx,.058*depth]],id==='dorothy'?C.skin:C.jack,0,0,0,12);
  if(id==='noel'){
   for(let j=0;j<4;j++){const plume=on(shoulder,side(shape.feather,s),.001+j*.021,j%2?C.accent:C.plate,s*(.020+j*.014),.034-j*.023,.016);plume.rotation.set(.43,.33*s,.38*s);}
  }else if(id==='rocca'||id==='victor'||id==='dorothy'){
   lat(shoulder,[[-.034,.075*sx,.080],[.011,.091*sx,.088],[.047,.062*sx,.065]],C.plate,0,.017,-.008,10,.7);
   for(let j=0;j<3;j++)on(shoulder,side([[0,-.013],[.038,-.010],[.048,.008],[.003,.006]],s),-.093,j===1?C.silver:C.accent,s*.036,.019-j*.023);
  }else{
   lat(shoulder,[[-.032,.072*sx,.068],[.025,.078*sx,.070],[.041,.059*sx,.053]],C.accent,0,.002,-.003,10);
  }
  puff(elbow,0,0,0,.044*sx,.056,.044*depth,C.black,9);
  lat(elbow,[[-.230*armL,.039*sx,.043],[-.178*armL,.048*sx,.047],[-.077*armL,.057*sx,.049],[-.028,.044*sx,.041]],id==='glenn'?C.jack:id==='dorothy'?C.skin:C.plate,0,0,0,12);
  lat(elbow,[[-.275*armL,.036*sx,.037],[-.252*armL,.051*sx,.050],[-.227*armL,.052*sx,.052],[-.199*armL,.043*sx,.043]],C.black,0,0,-.011,12);
  for(let j=0;j<2;j++)curves(elbow,[[s*.006,-.204*armL+j*.019,-.060],[s*.043,-.19*armL+j*.019,-.052]],C.seam,.004);
  const hip=group(pilot,s*.102*sx,-.092*sy,0),knee=group(hip,0,-.343*legL,.012),boot=group(knee,0,-.220*legL,.013);
  lat(hip,[[-.352*legL,.052*sx,.059],[-.221*legL,.062*sx,.073],[-.112*legL,.087*sx,.088],[-.012,.093*sx,.097]],C.cloth,0,0,0,13);
  curves(hip,[[s*.063,-.065,-.067],[s*.060,-.144,-.068],[s*.039,-.277*legL,-.051]],C.accent,id==='luca'?.013:.007);
  lat(knee,[[-.332*legL,.052*sx,.057],[-.239*legL,.058*sx,.065],[-.134*legL,.060*sx,.074],[-.03,.054*sx,.062]],C.cloth,0,0,0,12);
  on(knee,[[ -.048,-.040],[.048,-.043],[.065,.012],[.024,.047],[-.034,.045],[-.063,.009]],-.059,C.plate,0,0,.028);
  lat(boot,[[-.241,.064*sx,.074,0,-.009,.126],[-.224,.071*sx,.079,0,-.014,.135],[-.196,.068*sx,.073,0,-.012,.126],[-.120,.060*sx,.063,0,0,.091],[.018,.056*sx,.060],[.044,.054*sx,.052]],C.plate,0,0,0,14,.74);
  lat(boot,[[-.241,.065*sx,.075,0,-.009,.125],[-.220,.073*sx,.080,0,-.014,.138],[-.209,.071*sx,.079,0,-.013,.133]],C.black,0,0,0,12,.75);
  curves(boot,[[-.035,-.143,-.088],[0,-.135,-.097],[.037,-.142,-.086]],C.accent,.007);
  arms.push({shoulder,elbow,s});legs.push({hip,knee,boot,s});
 }
 if(id==='rave'||id==='glenn'||id==='dorothy'){
  const scarf=group(body,id==='dorothy'?.117:0,.319*sy,.123*depth);
  const p=on(scarf,[[0,.006],[.084,.007],[.145,-.150],[.089,-.133],[.067,-.172],[.021,-.109]],.028,C.accent,0,0,.011);p.rotation.y=.23;tails.push(scarf);
 }
 if(id==='dorothy'||id==='rocca'||id==='glenn'){
  const hip=group(pilot,id==='dorothy'?.115:-.112,-.036,.055);const o=on(hip,[[-.065,.016],[.058,.013],[.071,-.09],[.041,-.112],[-.057,-.108],[-.077,-.059]],.057,C.plate,0,0,.08);o.rotation.y=.12;
  for(let j=0;j<3;j++)curves(hip,[[-.038,-.019-j*.021,.115],[.035,-.020-j*.021,.124]],C.black,.005);
 }
 if(id==='dorothy'){
  lat(pilot,[[-.12,.139*sx,.108],[-.047,.192*sx,.126],[.036,.153*sx,.114]],C.accent,0,0,.013,14,.83);
  const knot=group(pilot,-.110,-.046,-.129);
  curves(knot,[[-.040,.025,0],[0,.001,-.025],[.049,.011,.004]],C.jack,.023);
  on(knot,[[.013,.006],[.044,-.005],[.045,-.126],[-.006,-.091],[-.013,-.024]],-.010,C.accent,0,0,.027).rotation.z=-.33;
 }
 const chestMark=id==='victor'?C.accent:C.white;
 on(body,[[0,.016],[.075,.019],[.056,-.020],[.001,-.014]],-.146*depth,chestMark,.039,.273*sy,.004);
 stamp(body,d.mark,'#242837',.105,.028,.078,.276*sy,-.152*depth,Math.PI);
 return {head,goggles,arms,legs,tails,hair:hairParts,brows,eyes41,expressions:{win,loss}};
}

// Low topology portrait silhouette placed on CPU body. Independent of paint and airframe.
export function dressPilotGhost32(id,parent,H,{x=0,y=1.035,z=-.017}={}){
 const D=specs[id]??({
  axel:{palette:[0xeeb58d,0x181d2b,0xc93c31,0,0x243043,0,0xcaa95e],face:[1.12,1.04]},
  sena:{palette:[0xffd5ab,0xa7abba,0xaa3356,0,0x263554,0,0xd0d5e4],face:[.96,1.00]},
  bruno:{palette:[0xbc805c,0x392e31,0x59464a,0,0x364740,0,0xd0a645],face:[1.34,1.12]},
 })[id];if(!D)return;
 const {T,group,lat,panel,spindle,puff}=H,base=group(parent,x,y,z);
 base.name='選手輪郭 '+id;
 const [skin,hair,accent,,suit,,detail]=D.palette;
 const m=c=>new T.MeshStandardMaterial({color:c,roughness:.82,side:T.DoubleSide});
 const A=m(hair),B=m(accent),C=m(detail),N=m(suit),F=m(skin);
 const hz=.111*D.face[0],h=.253*D.face[1];
 lat(base,[[-.121,hz*.46,hz*.57],[-.080,hz*.80,hz*.87],[-.019,hz,hz],[.045,hz*.89,hz*.94],[.084,hz*.42,hz*.47]],F,0,0,-.006,8);
 lat(base,[[-.015,hz*.99,hz*.97],[.031,hz*1.05,hz*1.03],[.066,hz*.94,hz*.92],[.095,hz*.47,hz*.57]],A,0,0,.012,8);
 if(id==='axel'){
  spindle(base,[-.041,.083,-.050],[.049,.113,.024],.038,A,6);
  spindle(base,[-.098,.036,-.105],[.097,.030,-.105],.014,C,6);
  spindle(base,[-.038,.061,.099],[.017,.022,.132],.018,B,5);
 }
 if(id==='sena'){
  spindle(base,[0,.048,.079],[-.031,-.108,.210],.038,A,6);
  spindle(base,[-.015,.050,.084],[-.075,-.095,.218],.013,B,5);
 }
 if(id==='bruno'){
  lat(base,[[.052,.132,.109],[.070,.131,.105],[.102,.095,.089],[.116,.046,.062]],A,0,0,.011,8,.76);
  for(const s of [-1,1])spindle(base,[s*.111,-.024,-.065],[s*.075,-.079,-.105],.013,B,6);
 }
 if(id==='rave'){lat(base,[[.044,.109,.088],[.091,.087,.084],[.113,.039,.056]],A,.018,0,.037,7);panel(base,[[-.10,-.008],[.09,-.003],[.082,.013],[-.09,.013]],.011,N,0,-.016,-.114);}
 if(id==='mint'){for(const s of [-1,1]){spindle(base,[s*.059,.035,.044],[s*.163,-.089,.19],.037,A,6);puff(base,s*.106,.001,.014,.026,.042,.043,C,7);}}
 if(id==='glenn'){lat(base,[[-.158,.075,.064],[-.109,.097,.068],[-.016,.104,.080]],A,0,0,.078,7);spindle(base,[-.055,-.095,-.075],[.058,-.086,-.074],.013,B,7);}
 if(id==='dorothy'){for(let j=0;j<4;j++)puff(base,.041+Math.sin(j*.55)*.036,-.026-j*.048,.126+j*.014,.031-j*.003,.035,.031,j%2?B:A,6);}
 if(id==='victor'){lat(base,[[.035,.091,.106],[.082,.099,.094],[.106,.044,.052]],A,-.026,0,-.028,7);spindle(base,[-.081,-.133,.004],[-.147,-.154,.016],.018,C,6);}
 if(id==='kai'){spindle(base,[-.018,.070,-.076],[.033,.123,.043],.040,A,6);spindle(base,[-.062,.058,.022],[.075,.073,.059],.020,B,6);}
 if(id==='luca'){panel(base,[[-.105,.001],[-.076,.034],[.066,.027],[.102,.003],[.078,-.015],[-.093,-.014]],.023,C,0,.024,-.096);}
 if(id==='rocca'){ const spine=panel(base,[[-.079,.003],[-.059,.071],[.006,.103],[.080,.031],[.085,-.007]],.053,A,0,.081,.019);spine.rotation.y=Math.PI*.5;spindle(base,[-.115,-.016,.011],[-.117,.081,.028],.014,N,6);}
 if(id==='noel'){lat(base,[[-.117,.10,.096],[-.071,.113,.105],[.02,.109,.103],[.05,.096,.093]],A,0,0,.046,8);for(const s of [-1,1])spindle(base,[s*.091,-.125,.018],[s*.155,-.171,.075],.031,B,5);}
 return base;
}

// BIRD STRIKE 4.1 / flightwear tailoring. 3D patterns fit the rest mesh,
// not a flat decal. The animation harness and equipment sockets stay fixed.
const D=Object.freeze({
 axel:['Privateer sprint shell',0xf4eee3,0xc73027,0x26344b,.43,.20,3.85,.55,[[.06,.16,.12],[.16,.28,.08],[.28,.40,.21],[.34,.53,.45],[.37,.61,.58]],[[.04,.06],[.10,.17],[.24,.30],[.35,.50]],'chevron'],
 sena:['AILE insulated flightliner',0x263554,0xaa3356,0xc2cce2,.387,.18,4.60,1.10,[[.07,.16,.36],[.15,.18,.43],[.23,.38,.58],[.30,.57,.74],[.33,.54,.62]],[[.08,.12],[.18,.25],[.24,.49],[.31,.62]],'vent'],
 bruno:['Cargo load-bearing vest',0x555c47,0xc9a85b,0x37413b,.49,.30,5.17,1.62,[[.06,.18,.67],[.14,.15,.70],[.25,.21,.69],[.34,.33,.76],[.39,.38,.67]],[[.07,.23],[.15,.32],[.29,.36],[.36,.52]],'cargo'],
 rave:['Offset underground moto jacket',0x372b52,0xb363c9,0x211a34,.40,.194,4.21,1.23,[[.05,-.67,-.49],[.12,-.48,-.29],[.20,-.25,-.04],[.26,.15,.38],[.34,.42,.65]],[[.06,-.43],[.15,-.22],[.22,.18],[.34,.56]],'moto'],
 mint:['Streamer varsity bolero',0xffeadf,0xe375ae,0x739f98,.358,.161,3.15,2.55,[[.14,.16,.72],[.18,.09,.82],[.25,.26,.85],[.30,.40,.72]],[[.07,.10],[.17,.24],[.20,.38],[.31,.70]],'radio'],
 glenn:['Weathered instructor flight coat',0x755640,0xc3986b,0x3b494a,.46,.221,5.81,1.89,[[.035,.35,.62],[.10,.30,.65],[.20,.37,.69],[.31,.31,.62],[.39,.36,.54]],[[.08,.15],[.19,.20],[.29,.25],[.39,.43]],'leather'],
 dorothy:['Maintenance overall bib',0x404952,0xd59355,0x685044,.46,.240,4.42,1.90,[[.04,.05,.56],[.13,.04,.57],[.21,.06,.56],[.28,.14,.47],[.31,.17,.30]],[[.06,.34],[.16,.35],[.27,.52],[.38,.62]],'harness'],
 victor:['Academy double-breasted jacket',0x213b5d,0xd9ae55,0x131f38,.44,.23,5.33,3.22,[[.06,.16,.42],[.14,.15,.43],[.22,.21,.49],[.31,.28,.58],[.39,.29,.56]],[[.04,.15],[.18,.21],[.32,.49],[.405,.43]],'officer'],
 kai:['Free-dive buoyancy liner',0x255762,0xe98944,0x172f40,.403,.206,4.83,2.35,[[.05,.42,.53],[.13,.36,.49],[.22,.39,.67],[.30,.51,.74],[.35,.55,.71]],[[.05,.40],[.18,.43],[.27,.55],[.34,.64]],'diver'],
 luca:['Laminar speed suit',0xa83343,0xf89168,0x272e52,.355,.157,4.30,.88,[[.05,.29,.48],[.13,.43,.57],[.21,.48,.65],[.28,.48,.72],[.324,.39,.62]],[[.07,.04],[.15,.16],[.25,.29],[.32,.45]],'speed'],
 rocca:['Weapon test blast jacket',0x525c5d,0xd66549,0x2d3237,.435,.214,3.68,2.01,[[.05,.21,.57],[.13,.16,.62],[.17,.19,.73],[.28,.28,.68],[.35,.39,.65]],[[.06,.27],[.18,.28],[.26,.45],[.365,.50]],'blast'],
 noel:['Owlet folded-collar jacket',0x4a3f62,0xb4a4c6,0x242438,.37,.156,6.39,2.45,[[.05,.38,.56],[.14,.27,.46],[.22,.16,.45],[.28,.24,.61],[.33,.49,.74]],[[.05,.25],[.15,.20],[.23,.30],[.35,.58]],'feather'],
});
export const PILOT_LOOK41=Object.freeze(Object.fromEntries(Object.entries(D).map(([id,[wear,,,,,,,,,detail]])=>[id,Object.freeze({wear,detail})])));
export function refinePilot41(id,model,pilot,body,H){
 const d=D[id];if(!d)return;
 const {T,mesh,data,lat,group}=H;
 const [wear,cloth,trim,lining,height,width,,,rows,back,detail]=d;
 const material=(colour,r=.78,m=0)=>new T.MeshStandardMaterial({color:colour,roughness:r,metalness:m,side:T.DoubleSide});
 const textile=material(cloth,.90), stitch=material(trim,.69), rubber=material(lining,.88), buckle=material(0xaeb8ba,.47,.29);
 const source=body.children[0];
 body.updateWorldMatrix(true,true);
 const ray=new T.Raycaster(),loc=new T.Vector3(),direction=new T.Vector3();
 function fit(x,y,rear,raise){
  loc.set(x,y,rear?.7:-.7);body.localToWorld(loc);
  direction.set(0,0,rear?-1:1).transformDirection(body.matrixWorld);
  ray.set(loc,direction);
  const hit=ray.intersectObject(source,false)[0];
  return hit?body.worldToLocal(hit.point).z+(rear?raise:-raise):null;
 }
 function weave(profile,side,rear,materials,kind){
  const v=[],ix=[],ids=[],n=5;
  for(let j=0;j<profile.length;j++){
   const [y,l,r]=profile[j];
   for(let k=0;k<n;k++){
    const t=k/(n-1),x=side*width*(l+(r-l)*t),p=fit(x,y,rear,.0038+.010*Math.sin(t*Math.PI));
    if(p===null)return;
    v.push(x,y,p); 
   }
  }
  for(let j=1;j<profile.length;j++)for(let k=0;k<n-1;k++){
   const a=(j-1)*n+k,b=a+n;ix.push(a,a+1,b,b,a+1,b+1);ids.push(k===0?1:k===n-2?2:0);
  }
  for(let m=0;m<3;m++){const indices=ids.flatMap((id,i)=>id===m?ix.slice(i*6,i*6+6):[]);const o=mesh(body,data(v,indices),materials[m]);o.name=kind;}
 }
 const pattern=detail==='moto'?[1]:[-1,1];
 for(const side of pattern)weave(rows,side,false,[textile,stitch,rubber],wear);
 for(const side of [-1,1])weave(back.map(([y,v])=>[y,v-.075,v+.095]),side,true,[rubber,stitch,buckle],wear+' / back attachment');
 // Individually cut pocket or vent closure, routed to the existing material surface.
 const trimShape={
 chevron:[[.008,-.013],[.035,-.003],[.065,.016],[.061,.004],[.036,-.014],[.005,-.021]],
 vent:[[.01,-.014],[.067,-.007],[.078,.001],[.065,.006],[.014,.001]],
 cargo:[[.01,-.013],[.07,-.011],[.083,.007],[.014,.011]],
 moto:[[.003,-.015],[.080,.009],[.080,.017],[.012,-.004]],
 radio:[[.008,-.009],[.070,-.007],[.067,.007],[.046,.017],[.031,.008],[.008,.010]],
 leather:[[.011,-.009],[.067,-.013],[.074,.004],[.070,.011],[.013,.014]],
 harness:[[.01,-.018],[.064,-.018],[.067,.015],[.018,.015]],
 officer:[[.012,-.008],[.064,-.008],[.072,.0],[.060,.008],[.012,.008]],
 diver:[[.01,-.007],[.069,.008],[.067,.014],[.02,.008]],
 speed:[[.004,.001],[.077,.022],[.060,.006],[.006,-.010]],
 blast:[[.011,-.011],[.060,-.011],[.070,.010],[.019,.010]],
 feather:[[.011,-.004],[.037,.002],[.071,.018],[.058,.001],[.028,-.014]],
 }[detail];
 for(const side of pattern){
  for(let j=0;j<(detail==='vent'||detail==='officer'||detail==='blast'?3:2);j++){
   const h=height*(.43+j*.055)+(side===1&&detail==='radio'?.025:0),m=detail==='cargo'||detail==='harness'?buckle:stitch;
   const pts=trimShape.map(([x,y])=>[side*x,h+y,fit(side*x,h+y,false,.022)]);if(pts.some(p=>p[2]===null))continue;
   const tri=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(p[0],p[1])),[]).flat();mesh(body,data(pts.flat(),tri),m).name=wear+' / '+detail;
  }
 }
 // The existing shoulder/elbow pivot remains the skinning datum.
 const armR=width*(id==='bruno'?.29:.32);
 for(const {shoulder,elbow,s} of model.arms){
  const asymmetric=['rave','mint','dorothy','rocca','noel'].includes(id);
  const protector=asymmetric&&s===-1?rubber:textile;
  const v=detail==='cargo'?1.22:detail==='feather'?.80:1;
  const patch=lat(shoulder,[[-.075,armR*.75,armR*.86],[-.05,armR*1.25,armR*1.24],[-.004,armR*1.44,armR*1.32],[.037*v,armR*1.22,armR*1.15],[.06*v,armR*.65,armR*.67]],protector,0,.004,.008,9,.68);
  patch.name=wear+' / articulated pauldron';patch.rotation.z=-s*(detail==='blast'? .20 : .10);
  const band=lat(elbow,[[-.082,armR*.86,armR*.82],[-.070,armR*.93,armR*.93],[-.054,armR*.93,armR*.91],[-.05,armR*.86,armR*.82]],stitch,0,0,.004,8,.86);
  band.name=wear+' / joint reinforcement';
 }
 fitEyes41(model,H);
 body.name=wear;
 pilot.userData.pilot41=id;
 return model;
}
export function fitEyes41(model,H){
 const {T,group}=H;const ray=new T.Raycaster();
 // The eye rigs are pinched about the lower lid, not hidden behind a flat oval.
 let eyeGroups=model.eyes41;
 if(!eyeGroups){
  eyeGroups=model.head.children.filter(o=>o.isGroup&&Math.abs(o.position.z+.193)<1e-5&&Math.abs(Math.abs(o.position.x)-.105)<1e-5);
  for(const eye of eyeGroups){
    const groupEye=group(eye);groupEye.name='まぶた';
    for(const o of eye.children.slice(0,3))groupEye.add(o);
  }
  eyeGroups=eyeGroups.map(e=>e.children.find(o=>o.name==='まぶた'));
 }
 model.eyes41=eyeGroups;
 // Refit the two eyelid inserts to the actual curvature of the sculpted face.
 // The outline moves with the eyelid but the outer corner no longer projects
 // a flat card out of the cheek in profile.
 const first=model.head.children[0],skull=first?.isMesh?first:first?.children?.find(x=>x.isMesh);
 if(skull&&eyeGroups.length){
  const face=skull.parent,pt=new T.Vector3(),origin=new T.Vector3(),dir=new T.Vector3(0,0,1);
  model.head.updateWorldMatrix(true,true);dir.transformDirection(face.matrixWorld);
  const open=new T.Vector3();
  for(const lid of eyeGroups)lid.traverse(o=>{
   if(!o.isMesh)return;
   const a=o.geometry.attributes.position;
   for(let i=0;i<a.count;i++){
    pt.fromBufferAttribute(a,i);o.localToWorld(pt);open.copy(pt);lid.worldToLocal(open);face.worldToLocal(pt);
    origin.set(pt.x,pt.y,-.72);face.localToWorld(origin);ray.set(origin,dir);
    const hit=ray.intersectObject(skull,false)[0];if(!hit)continue;
    const z=face.worldToLocal(hit.point).z;pt.z=z-.0026+Math.min(.002,Math.max(-.025,open.z))*.48;
    face.localToWorld(pt);o.worldToLocal(pt);a.setXYZ(i,pt.x,pt.y,pt.z);
   }
   a.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere();
  });
 }
 return model;
}
export function tickPilot41(id,model,{time=0,idle=false,fly=false,turn=0,boost=0,brake=0}={}){
 const d=D[id];if(!d||!model?.eyes41?.length)return;
 const period=d[6],off=d[7],phase=((time+off)%period+period)%period;
 const pulse=phase<.18?Math.sin(Math.PI*phase/.18)**2:0;
 const concentration=fly?Math.min(.28,.13*boost+.10*Math.abs(turn)+.08*brake):0;
 for(const lid of model.eyes41){
   lid.scale.y=Math.max(.055,1-.96*pulse-concentration);
   lid.userData.openY41??=lid.position.y; lid.position.y=lid.userData.openY41-.010*(1-lid.scale.y);
 }
}


// Lightweight additive acting on the common skeleton. Profile weights stay well
// within the original reach; the weapon's active-grip IK still sees the final pose.
const ACT=Object.freeze({
 axel:[.017,.034,.025,.023,.004,1.3],sena:[.010,-.018,.032,.013,-.008,.8],bruno:[.020,.010,-.021,.018,.008,.6],
 rave:[.018,-.041,.011,.029,.014,.9],mint:[.024,.041,.039,.030,-.020,1.4],glenn:[.014,-.013,-.016,.011,.006,.6],
 dorothy:[.020,.022,.024,.025,.013,.9],victor:[.011,-.015,.025,.009,.003,.7],kai:[.021,.032,.028,.028,-.013,1.0],
 luca:[.012,-.019,.036,.021,-.018,1.2],rocca:[.017,.017,.019,.028,.012,1.1],noel:[.009,.024,-.029,.010,.021,.65],
});
export function refinePilotMotion41(id,base,{time=0,idle=false,fly=false,turn=0,boost=0,brake=0,dive=false,fire=false}={}){
 const spec=ACT[id];if(!spec)return base;
 const [breath,look,pitch,task,weight,rate]=spec, a=idle?Math.sin(time*rate):0, b=idle?Math.sin(time*.57+rate):0;
 const squint=fly?(brake*.4-boost*.6+(dive?-.24:0)):0,torsion=fly?turn:0;
 return {...base,look:base.look+look*b+.018*torsion,headX:base.headX+pitch*squint+breath*.20*a,bodyZ:base.bodyZ+weight*.50*a+torsion*weight*.42,
  hip:base.hip+weight*squint,shoulderX:[base.shoulderX[0]+breath*a-task*squint,base.shoulderX[1]+breath*a+(fire?.35*task:0)],
  elbowX:[base.elbowX[0]+.5*task*a,base.elbowX[1]+.31*task*b],elbowZ:[base.elbowZ[0]-weight*b,base.elbowZ[1]+weight*b]};
}


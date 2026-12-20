// 4.3 art direction: recover the original readable head shapes, swept hair and
// expressions (4.1 source); keep the individually tailored 4.2 body and IK.
import { fitEyes41 } from './rig-pilots-41.js?v=430';
import { makePilot42 } from './rig-pilots-42.js?v=430';
import {makeVariantPilot} from './rig-pilots-25.js?v=430';
export const PILOT_MODEL43=Object.freeze({
 // width, height, depth, fit Z; confidence, groom type, expressive spec
 axel:[.965,.96,.97,-.002,'sprint','quiff',.74],
 sena:[.994,.975,.97,-.001,'precision','tied',.81],
 mint:[.973,.982,.96,-.005,'showtime','twin',.83],
 bruno:[.990,.95,.94,.002,'heavy','crew',.63],
 rave:[.970,.95,.96,-.002,'underground','swept',.73],
 glenn:[.992,.98,.96,.003,'mentor','mane',.64],
 dorothy:[.996,.98,.96,.002,'mechanic','braid',.76],
 victor:[.988,.99,.98,.001,'officer','part',.67],
 kai:[.980,.98,.95,-.004,'freedive','crest',.71],
 luca:[.970,.98,.95,-.006,'speed','chop',.82],
 rocca:[.980,.99,.96,-.002,'gunsmith','hawk',.75],
 noel:[.995,.98,.99,-.001,'night','bob',.81],

});
const PROFILES={
 // lower cheek spread, mouth corner lift, chest silhouette marks
 axel:[.013,.005,0xdf412e],sena:[.020,.002,0x95acd0],mint:[.002,.008,0xe85aa6],
 bruno:[.024,.000,0xdbad54],rave:[.013,.008,0xc87fde],glenn:[.009,-.006,0xd3ac76],
 dorothy:[.021,.007,0xf1b063],victor:[.024,-.002,0xeac076],kai:[.009,-.003,0x48bbbd],
 luca:[.017,.006,0xffad70],rocca:[.014,.006,0xe98b64],noel:[.010,.001,0xb8a4d9],
};
export function makePilot43(id,node,body,H,makeAxel,{trial='B'}={}){

 if(!PILOT_MODEL43[id])return makePilot42(id,node,body,H);
 const {T}=H;
 const model=makePilot42(id,node,body,H,{headBuilder(body,neck){
  const proxy=new T.Group(),chest=new T.Group();proxy.add(chest);
  const previous=id==='axel'?makeAxel(chest):makeVariantPilot(id,proxy,chest,H,{headOnly:true});
  const {head}=previous;head.removeFromParent();proxy.traverse(o=>{if(o.geometry)o.geometry.dispose(); if(o.material?.map)o.material.map.dispose();});
  const [x,y,z,d,identity,style,soft]=PILOT_MODEL43[id];
  body.add(head);head.position.set(0,neck-.003,-.013+d);head.scale.set(x,y,z);
  head.name='Pilot 43 / '+identity;head.userData.hairSilhouette=style;
  fitEyes41(previous,H);
  if(trial==='B'){
   const motion=PROFILES[id];
   // Affine cheek volumes (not full recasts) keep the rounder 4.1 base.
   // Apply to accessories and facial details in one consistent space.
   const p=new T.Vector3(),c=new T.Vector3();head.updateWorldMatrix(true,true);
   head.traverse(o=>{
    if(!o.isMesh||o.material?.map)return;
    const v=o.geometry.attributes.position;
    for(let i=0;i<v.count;i++){
     p.fromBufferAttribute(v,i);o.localToWorld(p);head.worldToLocal(p);
     c.copy(p); const g=Math.exp(-(((p.y-.078)/.067)**2));
     c.x+=p.x*motion[0]*g*7;
     if(p.z<-.10&&p.y>.045&&p.y<.093)c.y+=motion[1]*Math.pow(Math.min(1,Math.abs(p.x)/.065),.8)*Math.exp(-(((p.y-.062)/.019)**2));
     head.localToWorld(c);o.worldToLocal(c);v.setXYZ(i,c.x,c.y,c.z);
    }
    v.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere();
   });
   if(id==='sena')previous.goggles.traverse(o=>{if(o.material?.transparent&&o.material.opacity>.11){o.material=o.material.clone();o.material.opacity=.13;}});
   if(id==='axel')head.traverse(o=>{if(o.material===H.M.cheek){o.material=o.material.clone();o.material.color.lerp(H.M.skin.color,.56);}});
  }
  const existing=head.children[0],face=existing?.isMesh?existing:existing?.children.find(o=>o.isMesh);
  if(face&&trial==='B'){
   // Restore the split locks, but close the pinholes shown when the head is
   // inspected from the rear. Only the original cap responds to the skull;
   // fringe, hairstyle outline, ties and animation bones are not inflated.
   let cap=null;
   head.traverse(o=>{const n=o.geometry?.attributes.position?.count;if(!cap&&(n===208&&id==='axel'||n===252&&(id==='sena'||id==='bruno')||n===250&&id!=='axel'&&id!=='sena'&&id!=='bruno'))cap=o;});
   if(cap){
    const v=cap.geometry.attributes.position,probe=new T.Raycaster();
    head.updateWorldMatrix(true,true);
    const center=head.localToWorld(new T.Vector3(0,id==='bruno'?.211:.19,.021)),pos=new T.Vector3(),dir=new T.Vector3();
    for(let i=0;i<v.count;i++){
     pos.fromBufferAttribute(v,i);cap.localToWorld(pos);dir.copy(pos).sub(center);
     const distance=dir.length();if(distance<.035)continue;
     probe.set(center,dir.normalize());
     const hit=probe.intersectObject(face,false)[0];
     if(hit&&hit.distance+.010>distance){
      const fitted=cap.worldToLocal(center.clone().addScaledVector(dir,hit.distance+.010));
      v.setXYZ(i,fitted.x,fitted.y,fitted.z);
     }
    }
    v.needsUpdate=true;cap.geometry.computeVertexNormals();cap.geometry.computeBoundingBox();cap.geometry.computeBoundingSphere();
   }
  }
  if(face){
   // The game uses a softly-lit skin surface while cloth and hardware
   // retain their edge and specular contrast.
   const material=face.material.clone();face.material=material;
   material.userData.pilotFaceFill=soft;
   material.roughness=1;material.emissive.copy(material.color); material.emissiveIntensity=.075;
   face.name='Pilot facial surface';
  }
  if(trial==='B'){
   const accent=new T.MeshStandardMaterial({color:PROFILES[id][2],roughness:.46,metalness:.18,side:T.DoubleSide});
   const {tube,lat}=H;
   if(id==='sena'){
    // A narrow regular magenta pin showing where her racing knot is clasped.
    tube(head,[[-.029,.344,.173],[0,.359,.176],[.028,.349,.175]],.0055,accent,7,4).name='AILE knot clasp';
   }else if(id==='mint'){
    const radioAccent=head.getObjectByName('ヘッドホン外装')?.material??accent;
    for(const sign of [-1,1])tube(head,[[sign*.204,.138,-.017],[sign*.218,.139,-.013],[sign*.226,.149,.004]],.004,radioAccent,7,4).name='Radio seam';
   }else if(id==='glenn'){
    lat(head,[[.157,.008,.010],[.175,.010,.012],[.191,.006,.009]],accent,-.180,0,.026,8).name='Instructor ear clip';
   }else if(id==='dorothy'){
    tube(head,[[-.044,.297,-.166],[-.027,.289,-.177],[-.013,.282,-.180]],.005,accent,6,4).name='Brass hairpin';
   }
  }
  return previous;
 },tailored:trial==='B'});
 node.userData.pilot43=id;
 return model;
}

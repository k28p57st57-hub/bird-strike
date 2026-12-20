import * as T from './vendor/three.module.js';
import {makeRig,makeShowcase40} from './rig.js?v=430';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const mat=(color,roughness=.39,metalness=.40)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
const glow=(color)=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
function obj(root,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;}
function step(t,a,b){const v=Math.min(1,Math.max(0,(t-a)/(b-a)));return v*v*(3-2*v);}
function loft(root,points,material,x=0,y=0,z=0){return obj(root,new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),14),material,x,y,z);}
function profile(root,points,depth,material,x=0,y=0,z=0,bevel=.003){
 const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth,steps:1,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});g.translate(0,0,-depth/2);
 return obj(root,g,material,x,y,z);
}
function tube(root,points,radius,material,n=14){return obj(root,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),n,radius,6,false),material);}
export const TROPHY_BOX40=Object.freeze({min:[-1.55,-.23,-.70],max:[1.55,2.14,.93]});
export function makeTrophy40({pilotId='axel',frameId='falcon',gear}={}){
 const root=new T.Group(),actor=new T.Group(),award=new T.Group();
 const gold=mat(0xe8b447,.30,.56),lightgold=mat(0xffdf82,.32,.52),shadowGold=mat(0xa37332,.46,.48),night=mat(0x26364d,.63,.21),bronze=mat(0xae835b,.52,.39),marble=mat(0x456579,.62,.18),lamp=glow(0x9fdfda);
 root.add(actor,award);
 const podium=loft(root,[[0,0],[.59,0],[.64,-.035],[.67,-.130],[.67,-.172],[.65,-.215],[0,-.219]],night);
 podium.position.set(-.28,0,.065);
 loft(root,[[.64,-.074],[.664,-.096],[.668,-.119],[.65,-.130],[.64,-.126]],bronze,-.28,0,.065);
 const pylon=loft(root,[[0,0],[.26,0],[.31,-.048],[.34,-.13],[.34,-.205],[0,-.204]],marble,1.09,0,.29);
 loft(root,[[.316,-.079],[.339,-.109],[.34,-.13],[.328,-.142]],lamp,1.09,0,.29);
 const word=profile(root,[[-.041,.021],[-.018,.046],[.02,.046],[.02,-.043],[.043,-.043],[.043,-.062],[-.054,-.062],[-.054,-.043],[-.016,-.043],[-.016,.014],[-.041,.007]],.004,gold,-.28,-.105,-.589,.001);
 word.rotation.y=Math.PI;
 const rig=makeRig({pilotId,frameId,gear});actor.add(rig.root);rig.pack.visible=false;rig.setExpression('win');actor.position.x=-.28;
 const frame=makeShowcase40({frameId,gear});root.add(frame.root);
 const display=frame.root,displayScale=Math.min(.64,.64/Math.max(.60,frame.radius));display.scale.setScalar(displayScale);display.position.set(1.09,.48,.28);
 const handoff=new T.Group();root.add(handoff);
 loft(handoff,[[0,-.01],[.112,-.01],[.112,.024],[.086,.051],[.073,.073],[0,.074]],marble);
 const piston=new T.Group(),cap=new T.Group();handoff.add(piston,cap);
 loft(piston,[[0,.00],[.042,.00],[.041,.95],[.032,1.0],[0,1]],bronze);
 loft(cap,[[0,-.014],[.085,-.014],[.087,-.002],[.070,.013],[0,.014]],night);
 loft(cap,[[.071,.005],[.086,.000],[.086,-.004],[.070,-.006]],lamp);
 const spindle=loft(award,[[0,-.156],[.096,-.156],[.103,-.143],[.087,-.121],[.052,-.113],[.054,-.095],[.046,-.089],[0,-.085]],night);
 loft(award,[[.105,-.143],[.103,-.136],[.091,-.13],[.088,-.13],[.089,-.142]],shadowGold);
 loft(award,[[.056,-.108],[.045,-.070],[.028,-.040],[.032,.018],[.061,.047],[.083,.069],[.076,.09],[.056,.077],[.052,.047],[.024,.034],[.018,-.052],[.043,-.103]],gold);
 profile(award,[[0,.036],[-.041,.053],[-.057,.094],[-.036,.142],[0,.159],[.037,.142],[.057,.094],[.041,.053]],.027,lightgold,0,0,0);
 for(const s of [-1,1]){
  const blade=[[s*.021,.049],[s*.072,.076],[s*.13,.135],[s*.201,.171],[s*.251,.174],[s*.218,.146],[s*.191,.119],[s*.159,.108],[s*.145,.073],[s*.081,.042]];
  profile(award,blade,.015,gold,0,0,.018,.005);
  profile(award,[[s*.065,.065],[s*.129,.113],[s*.206,.153],[s*.185,.129],[s*.148,.118],[s*.098,.073]],.005,shadowGold,0,0,.030,.001);
  tube(award,[[s*.025,-.049,-.010],[s*.094,-.041,-.012],[s*.123,.008,-.012],[s*.110,.055,-.010],[s*.080,.069,-.009]],.010,shadowGold);
 }
 tube(award,[[-.241,.085,.054],[-.153,.026,.089],[0,.010,.114],[.156,.044,.072],[.231,.111,.022]],.006,lightgold,20);
 profile(award,[[-.022,.102],[0,.13],[.021,.102],[0,.078]],.006,lamp,0,0,-.022,.002);
 const gripL=V(-.112,.004,-.012),gripR=V(.112,.004,-.012);
 const datum=V();let poseBaseline=0;
 function tick(elapsed){
  const t=Math.max(0,Math.min(6.4,elapsed)),arrive=step(t,.03,1.12),raise=step(t,1.20,3.08),photo=step(t,3.08,5.05);
  rig.tick(.043,{time:t,expression:'win',showcaseLook:0});
  actor.rotation.y=.34-.47*photo+.10*Math.sin(Math.PI*raise);
  root.updateMatrixWorld(true);
  const [l,r]=rig.trophyShoulders40(), shoulder=datum.copy(l).add(r).multiplyScalar(.5);
  const reach=rig.trophyReach40(), lateral=l.distanceTo(r)*.5-.112;
  const armRadius=Math.sqrt(Math.max(.03,(reach-.023)**2-lateral*lateral));
  const base=V(0,-armRadius*.45,-armRadius*.68).applyAxisAngle(V(0,1,0),actor.rotation.y),
   up=V(-.006,armRadius*.78,-armRadius*.57).applyAxisAngle(V(0,1,0),actor.rotation.y);
  const begin=shoulder.clone().add(base),finish=shoulder.clone().add(up);
  const held=begin.lerp(finish,raise);
  award.position.copy(held);
  award.position.y-=.39*(1-arrive);
  award.position.z-=.15*(1-arrive);
  award.rotation.set(-.14*(1-raise)+.08*photo,actor.rotation.y,.075*step(t,3.0,3.85)*(1-.45*photo));
  award.scale.setScalar(.82+.18*arrive);
  award.updateMatrixWorld(true);
  const plinthRetract=step(t,1.13,1.66);
  handoff.position.set(begin.x,0,begin.z-.15);
  const top=award.position.y-.156*Math.max(.8,award.scale.y);
  const support=(top-.068)*(1-plinthRetract)+.037*plinthRetract;
  piston.position.set((award.position.x-handoff.position.x)*.6,.043,(award.position.z-handoff.position.z)*.6*(1-plinthRetract));
  piston.scale.y=Math.max(.033,support);
  cap.position.set(piston.position.x,.045+piston.scale.y,piston.position.z);
  handoff.visible=t<2.26;

  const a=award.localToWorld(gripL.clone()),b=award.localToWorld(gripR.clone());
  if(arrive<.995){
   const hands=rig.trophyHands40(),handBlend=step(t,.36,1.11);
   a.lerpVectors(hands[0],a,handBlend);b.lerpVectors(hands[1],b,handBlend);
  }
  rig.poseTrophy40([a,b],{headX:.17*(1-raise)-.28*raise+.22*photo,headY:.18*Math.sin(photo*Math.PI)});
  poseBaseline=Math.max(rig.trophyHands40()[0].distanceTo(a),rig.trophyHands40()[1].distanceTo(b));
  display.rotation.set(.11,2.35-.395*photo+.19*Math.sin(t*.72),-.058);
  frame.tick(.041,{time:t,brakeAmount:.3+.15*Math.sin(t*.7)});
 }
 tick(0);
 return {root,tick,focus:[.20,.97,0],duration:6.4,trophy:award,rig,getGripError:()=>poseBaseline};
}

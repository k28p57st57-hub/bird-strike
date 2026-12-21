import {CRAFT42} from './frame-catalog-42.mjs';
// Deterministic arcade flight; horizontal world heading is independent from nose yaw.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
const follow=(a,b,k,dt)=>a+wrap(b-a)*(-Math.expm1(-k*dt));
const EPS=1e-8;
export const BOOST_MIN_41=Object.freeze({falcon:.35,swallow:.30,ostrich:.35,vulture:.30,hummingbird:.25,albatross:.35,pelican:.40,eagle:.35,kingfisher:.30,swift:.40,woodpecker:.35,owl:.30,peacock:.30,crane:.35,shrike:.25,hornbill:.35,frigate:.40,...Object.fromEntries(Object.entries(CRAFT42).map(([id,frame])=>[id,frame.boostMin]))});
export const boostMin41=pack=>BOOST_MIN_41[pack]??.35;
export const boostReady41=s=>s.boost+EPS>=(s.boostMin41??.35);
export const actualYaw41=s=>s.lane445?.travel??(s.flight41&&s.drift41?.mode!=='normal'?s.drift41?.velocityYaw??s.yaw:s.yaw);
export function resetManeuvers41(s,{keepHeading=false}={}){
 const trueYaw=actualYaw41(s);
 s.lane445=null;
 if(keepHeading&&Number.isFinite(trueYaw))s.yaw=trueYaw;
 s.drift41={mode:'normal',slip:0,velocityYaw:s.yaw,direction:0,since:0,held:0,latched:false,release:''};
 s.pitchGesture41={direction:0,hold:0,fired:false};
}
export function installManeuvers41(s,loadout){
 s.flight41=true;s.maneuver38=true;s.maneuverKit38=loadout;s.boostMin41=boostMin41(loadout?.packId??loadout?.craftId);
 s.boostInput41=false;resetManeuvers41(s);
}
export function resolveBoost41(s,wants,blocked=false){
 // A holding control is not a request to retry when energy recovers.
 const edge=!!wants&&!s.boostInput41;
 s.boostInput41=!!wants;
 if(blocked||!wants||s.boost<=0)return false;
 return !!s.boostRequest||(edge&&boostReady41(s));
}
export function stepPitchGesture41(s,x,y,dt,kphBase=418){
 const g=s.pitchGesture41??=( {direction:0,hold:0,fired:false} );
 if(Math.abs(y)<.43){g.direction=0;g.hold=0;g.fired=false;return null;}
 const dir=Math.sign(y), strong=Math.abs(y)>=.85&&Math.abs(y)>=Math.abs(x)*1.13;
 if(!strong){if(!g.fired)g.hold=0;return null;}
 if(g.direction!==dir){g.direction=dir;g.hold=0;g.fired=false;}
 g.hold+=dt;
 if(g.fired||g.hold+EPS<.10||s.kph<kphBase*.50||(s.velocityPitch??0)*dir<.09)return null;
 g.fired=true;
 if(s.quickValve32)s.quickResponsiveness32=.36;
 return dir>0?'up':'down';
}
export function interruptDrift41(s,reason){
 const d=s.drift41;
 if(!d||d.mode==='normal')return;
 if(reason==='roll'||reason==='eject'||reason==='finish'||reason==='reset'){
  // Keep the actual and visible headings continuous through the roll transition.
  if(reason==='roll'){
   if(d.mode==='drift'){d.mode='recover';d.since=0;d.release=reason;}
   if(s.braking)d.latched=true;
  }else resetManeuvers41(s,{keepHeading:true});
  return;
 }
 if(d.mode==='drift'){d.mode='recover';d.since=0;d.release=reason;d.latched=true;}
}
export function stepDrift41(s,dt,{x,rawX=x,base,kit,course,blocked=false,yawDelta}){
 const d=s.drift41, brake=!!s.braking;
 if(!d)return {yaw:s.yaw+yawDelta,travelYaw:s.yaw+yawDelta,loss:1};
 let result=null;
 if(!brake){d.latched=false;d.held=0;}
 else if(!blocked&&!s.rollDuration&&!s.slideDuration43)d.held+=dt;
 else {d.held=0;d.latched=true;}
 if(d.mode==='normal'&&brake&&!blocked&&!s.rollDuration&&!s.slideDuration43)d.mode='brake';
 if(d.mode==='brake'){
  d.velocityYaw=s.yaw;
  if(!brake)d.mode='normal';
  else if(!blocked&&!s.rollDuration&&!s.slideDuration43&&!d.latched&&d.held>=.115&&s.kph>=base*.65&&Math.abs(rawX)>=.40&&
      (!course||(Math.abs(course.curve)>=.13&&Math.sign(course.curve)===Math.sign(rawX)&&course.margin<.84))){
   d.mode='drift';d.direction=Math.sign(rawX);d.since=0;d.quiet=0;d.entry=s.kph;d.latched=true;d.release='';
  }
 }
 const tech=clamp(((kit?.pilot?.technique??3)-3)*.22,-.44,.44);
 const mass=clamp(((kit?.mass??125)-125)*.006,-.28,.45);
 const agility=clamp((kit?.steer??1)-1,-.18,.24);
 if(d.mode==='drift'){
  d.since+=dt;
  d.quiet=Math.abs(rawX)<.27||Math.sign(rawX)!==d.direction?d.quiet+dt:0;
  let reason=blocked?'impact':s.rollDuration>0||s.slideDuration43>0?'roll':!brake?'release':s.kph<base*.638?'slow':d.quiet>.095?'steer':d.since>1.02?'hold':null;
  if(reason){
   const e=course?.exitYaw, a=Number.isFinite(e)?Math.abs(wrap(e-d.velocityYaw)):1;
   if(reason==='release'&&d.since>=.25&&a<=.21&&Math.abs(d.slip)<.37&&course.margin<.80&&s.kph>=base*.665)
     result={type:'just-drift41',speed:s.kph,slip:d.slip,error:a,span:d.since};
   d.mode='recover';d.release=reason;d.since=0;
  }
 }
 if(d.mode==='drift'){
  const response=Math.min(Math.abs(yawDelta)/dt,1.60);
  const noseRate=d.direction*response*(1.24+tech*.09+agility*.30);
  const nose=wrap(s.yaw+noseRate*dt);
  const omega=clamp(5.1+tech*.65+agility*2-mass*1.3,3.6,6.6);
  d.velocityYaw=follow(d.velocityYaw,nose,omega,dt);
  d.slip=clamp(wrap(nose-d.velocityYaw),-.46,.46);
  return {yaw:wrap(d.velocityYaw+d.slip),travelYaw:d.velocityYaw,loss:.74,result};
 }
 if(d.mode==='recover'){
  d.since+=dt;
  const prevSlip=d.slip;
  const nose=wrap(s.yaw+yawDelta);
  // Follow normal input immediately while only the pre-existing sideways slip settles.
  d.slip=prevSlip*Math.exp(-dt*(9+tech-mass*1.1));
  d.velocityYaw=wrap(nose-d.slip);
  if(d.since>=.48&&Math.abs(d.slip)<.025){d.mode=brake?'brake':'normal';d.slip=0;d.velocityYaw=nose;}
  return {yaw:nose,travelYaw:d.velocityYaw,loss:1,result};
 }
 d.velocityYaw=s.yaw+yawDelta;d.slip=0;
 return {yaw:d.velocityYaw,travelYaw:d.velocityYaw,loss:1,result};
}

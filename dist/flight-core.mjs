import {normalBoostCost437} from './chase-437.mjs';
import {lanePose445} from './lane-steering-445.mjs';
import {beginAir43,stepAir43,moveAir43,clearAir43} from './air-maneuvers-43.mjs';
import {resolveBoost41,boostReady41,interruptDrift41,stepDrift41,stepPitchGesture41,resetManeuvers41} from './flight-maneuvers-41.mjs';
import {SLIPSTREAM} from './race-flow-26.mjs';
// BIRD STRIKE — deterministic controls & game-fiction flight, independent of rendering.
const PI=Math.PI,rad=d=>d*PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,f)=>a+(b-a)*f,sm=(a,b,lambda,dt)=>lerp(a,b,1-Math.exp(-lambda*dt));
import {gates,courseReset,stepCourse,demoCourseInput} from './flight-course.mjs';
export {gates};
export function createFlightState(){
 const s={x:0,y:9,z:12,yaw:0,pitch:0,velocityPitch:0,bank:0,roll:0,travel:0,clock:0,kph:0,boost:1,boostRequest:false,boosting:false,heat:0,overheat:0,fire:false,shot:0,shotSeq:0,wasFire:false,sub:0,folded:false,edge:0,edgeCooldown:0,hit:0,dive:false,diveClock:0,recover:0,quickClock:0,quickPitch:0,rollClock:0,rollDuration:0,rollSign:1,mode:'takeoff',gate:0,notice:'離陸：ノズルを下へ',noticeClock:1.35,projectiles:[],alerts:[],pendingAlert:null};
 Object.assign(s,{braking:false,brakeAmount:0,brakeEntrySpeed:0,brakeBoostBlocked:false});
 courseReset(s);return s;
}
export function command(s,kind){
 const flash=(text,t=1.5)=>{s.notice=text;s.noticeClock=t;};
 if(kind==='boost'){if(!s.braking&&s.mode==='flight'){s.boostRequest=(s.flight41?boostReady41(s):s.boost>0.03)&&!s.boostRequest;return s.boostRequest;}return false;}
 if(kind==='hit'||kind==='near'){
  if(s.mode!=='flight'){s.pendingAlert=kind;flash('離陸後に模擬試験を開始',2);return;}
  s.alerts.push({kind,x:s.x,y:s.y,z:s.z,yaw:s.yaw,pitch:s.velocityPitch,t:0,done:false});flash(kind==='near'?'模擬弾：すれすれを通過':'模擬弾：衝撃試験');return;
 }
 if(kind==='heat'){if(s.overheat<=0){s.heat=.92;flash('排熱試験：メインを押して限界へ');}return;}
 if(kind==='sub'){s.sub=.75;flash('肩ユニット：作動灯の点検');return;}
 if(kind==='fold'){s.folded=!s.folded;flash(s.folded?'主翼を収納':'主翼を再展開');return;}
 if((kind==='up'||kind==='down')&&s.mode==='flight'&&s.quickClock<=0){
  s.quickClock=1.5;if(s.quickValve32)s.quickResponsiveness32=.36;s.quickPitch=kind==='up' ? .74:-.79;flash(kind==='up'?'急上昇':'急降下');return;
 }
 if(s.stage43&&['roll-right','roll-left','slide-right','slide-left'].includes(kind))return beginAir43(s,kind);
 if((kind==='roll-right'||kind==='roll-left')&&s.mode==='flight'&&s.rollClock<=0){
  const k=s.maneuverKit38, nimble=clamp(((k?.steer??1)-1)*1.35+((k?.pilot?.technique??3)-3)*.06,-.30,.30);
  s.rollClock=s.rollCooldown38=(s.maneuver38?2.05-.35*nimble:2)*(s.vane40?.88:1);
  s.rollDuration=s.rollSpan38=s.maneuver38?.60-.20*nimble:.62;
  s.rollReach38=s.maneuver38?5.35+4.4*nimble:0;s.rollOffset38=0;s.rollLift38=0;
  s.rollSign=kind==='roll-right'?1:-1;if(s.flight41)interruptDrift41(s,'roll');flash('バレルロール',.95);return true;
 }
 if(kind==='roll-right'||kind==='roll-left')return false;
}
export const ARCADE_HEAT=Object.freeze({hold:5.5,coolingDelay:.30,coolRate:.35,overheat:2.5,shotGap:.10});
const EPS=1e-8;
export function clearArcadeHeat(s){
 Object.assign(s,{heat:0,overheat:0,arcadeCoolDelay:0});
}
export function stepArcadeHeat(s,dt,wantsFire,legacy=false,weapon='machine',heatFactor=1){
 if(legacy){
  s.overheat=Math.max(0,s.overheat-dt);
  s.fire=wantsFire&&s.overheat<=0;
  if(s.overheat>0)s.heat=clamp(s.overheat/3,0,1);
  else s.heat=clamp(s.heat+(s.fire?.32:-.35)*dt,0,1);
  if(s.heat>=1&&s.overheat<=0){s.overheat=3;s.fire=false;}
  if(s.fire){
   if(!s.wasFire){s.shotSeq++;s.shot=0;}
   else{s.shot+=dt;while(s.shot+EPS>=.1){s.shot=Math.max(0,s.shot-.1);s.shotSeq++;}}
  }else s.shot=0;
  s.wasFire=s.fire;
  return;
 }
 const heavy=weapon==='gattling', needle=weapon==='needle';
 const hold=(heavy?3.25:ARCADE_HEAT.hold)/clamp(heatFactor,.75,1.3), cfg=ARCADE_HEAT;
 const ready=heavy ? Math.max(0,.32-(s.spool??0)) : 0;
 if(heavy)s.spool=Math.min(.32,Math.max(0,(s.spool??0)+(wantsFire&&s.overheat<=EPS?1:-2.4)*dt));
 const first=Math.max(0,s.arcadeFireDelay??0);
 s.arcadeFireDelay=Math.max(0,first-dt);
 s.fire=false;
 if(s.overheat>EPS){
  s.overheat=Math.max(0,s.overheat-dt);
  if(s.overheat<EPS)s.overheat=0;
  s.heat=s.overheat/cfg.overheat;
  s.arcadeCoolDelay=0;
  return;
 }
 s.overheat=0;
 if(!wantsFire){
  const delay=s.arcadeCoolDelay??0;
  s.arcadeCoolDelay=Math.max(0,delay-dt);
  s.heat=Math.max(0,s.heat-cfg.coolRate*Math.max(0,dt-delay));
  return;
 }
 const runway=Math.max(0,(1-s.heat)*hold);
 const room=Math.min(dt,runway);
 s.fire=true;
 // Fire at the start of this integration interval. A late re-press must still respect the last pulse gap.
 let next=Math.max(first,ready);
 while(next<room-EPS){
  s.shotSeq++;
  if(needle){s.needleStep=((s.needleStep??0)+1)%3;next+=s.needleStep===0?.24:.08;}
  else next+=heavy?.05:cfg.shotGap;
 }
 s.arcadeFireDelay=Math.max(0,next-dt);
 s.arcadeCoolDelay=cfg.coolingDelay;
 s.heat=Math.min(1,s.heat+room/hold);
 if(runway<=dt+EPS){
  s.overheat=cfg.overheat;
  s.fire=false;s.notice='オーバーヒート：排熱 2.5 秒';s.noticeClock=2;
 }
}
export function advance(s, dt, input={}, demo=false, race=false) {
 dt=clamp(dt,0,.05);s.clock+=dt;s.sub=Math.max(0,s.sub-dt);s.noticeClock=Math.max(0,s.noticeClock-dt);
 if(s.mode==='takeoff'){
  const k=clamp(s.clock/1.62,0,1),e=k*k*(3-2*k);
  s.y=9+18*e;s.z=12-18*e;s.kph=274*e;
  if(k>=1){s.mode='flight';s.notice='手動操縦：次の枠に向かう';s.noticeClock=2.8;if(s.pendingAlert){command(s,s.pendingAlert);s.pendingAlert=null;}}
  return s;
 }
 const loadout=race||s.flight41?input.loadout:null, stability=loadout?.stability??1, cap=loadout?.boostSeconds??7, base=loadout?.speed??418, nominal=base*(input.speedFactor32??1);
 s.quickResponsiveness32=Math.max(0,(s.quickResponsiveness32??0)-dt);
 s.quickClock=Math.max(0,s.quickClock-dt);
 s.rollClock=Math.max(0,s.rollClock-dt);
 s.edgeCooldown=Math.max(0,s.edgeCooldown-dt);
 s.edge=Math.max(0,s.edge-dt);
 const identity=race?s.identity36:null;
 s.vane40=!!input.vane40;
 s.hit=sm(s.hit,0,3.3*stability*(identity?.settle??1)*(input.gyro32?1.2:1),dt);
 let sidestep38=0,lift38=0;
 const airDrag43=s.stage43?stepAir43(s,dt,input):1;
 if(!s.stage43&&s.rollDuration>0){
  s.rollDuration=Math.max(0,s.rollDuration-dt);
  const p=1-s.rollDuration/(s.maneuver38?s.rollSpan38:.62);
  if(s.maneuver38){
   const offset=s.rollSign*s.rollReach38*(p*p*(3-2*p));
   const lift=.55*Math.sin(Math.PI*p)**2;
   sidestep38=offset-s.rollOffset38;lift38=lift-s.rollLift38;
   s.rollOffset38=offset;s.rollLift38=lift;
  }
  s.roll=s.rollSign*2*PI*(p*p*(3-2*p));
 } else if(!s.stage43)s.roll=0;
 let x=clamp(Number(input.x)||0,-1,1),y=clamp(Number(input.y)||0,-1,1);
 if(demo){
  const autopilot=demoCourseInput(s);x=autopilot.x;y=autopilot.y;
  s.boostRequest=s.gate===0||s.gate===4;
 }
 const wasBraking=s.braking;
 s.braking=!!input.brake;
 if(s.braking){
  if(!wasBraking)s.brakeEntrySpeed=s.kph;
  s.dive=false;s.diveClock=0;s.recover=0;s.boostRequest=false;
  if(input.boost===true)s.brakeBoostBlocked=true;
 }else if(input.boost!==true)s.brakeBoostBlocked=false;
 const pitch=!s.flight41&&s.quickClock>0.99?s.quickPitch:y*.86;
 const control=(s.dive?.8:1)*(s.overheat>0?.9:1);
 if(s.braking){
  const earned=clamp((Math.max(nominal,s.brakeEntrySpeed)-s.kph)/(Math.max(nominal,s.brakeEntrySpeed)-nominal*.65),0,1);
  s.brakeAmount=Math.min(earned,s.brakeAmount+dt*2.4);
 }else s.brakeAmount=sm(s.brakeAmount,0,9,dt);
 const braking38=race&&s.maneuver38;
 const brakeGain38=braking38?clamp(.29+.095*((loadout?.steer??1)-1)+.03*((loadout?.stability??1)-1),.24,.35):.60;
 const brakeFloor38=braking38?clamp(.63-.06*((loadout?.stability??1)-1),.59,.67):.65;
 const quickResponse=s.quickResponsiveness32>0?1/.85:1;
 s.pitch=sm(s.pitch,pitch+.15*s.hit,6.1*control*(loadout?.response??1)*quickResponse*(identity?.pitchResponse??1),dt);
 s.velocityPitch=sm(s.velocityPitch,s.pitch,3.6*control*(loadout?.response??1)*quickResponse,dt);
 const lateral42=Number(input.rawX41??x)||0;
 const tuned440=loadout?.frame440===true;
 const thrustSteer42=!!input.stage42&&loadout?.packId==='penguin'&&(input.boost??s.boostRequest)&&s.boost>0&&!s.braking&&!s.rollDuration&&!s.slideDuration43&&!input.stagger41&&!input.weatherBlocked42&&s.drift41?.mode!=='drift'&&Math.abs(lateral42)>=.38;
 s.vector42=thrustSteer42?Math.sign(lateral42)*Math.min(1,Math.abs(lateral42)) : 0;
 const yawDelta=(x*.98*(s.slideDuration43>0?.76:1)*control*(loadout?.steer??1)*(input.steerFactor32??1)*(thrustSteer42?clamp((tuned440?1.23:1.18)/(loadout.steer??1),1,tuned440?1.23:1.18):1)*(1+(braking38&&s.braking?Math.max(.60*s.brakeAmount,brakeGain38*(.72+s.brakeAmount*.46)):.60*s.brakeAmount))+.13*s.hit*(input.torque40?.76:1))*dt;
 const movement=s.flight41?stepDrift41(s,dt,{x,rawX:input.rawX41??x,base:nominal,kit:loadout,course:input.curve41,blocked:!!input.stagger41,yawDelta}):null;
 const laneEnabled=Number.isFinite(input.courseYaw445);
 if(laneEnabled){
  const drifting=s.drift41?.mode==='drift', carry=drifting||s.drift41?.mode==='recover';
  const gear=(loadout?.steer??1)*(input.steerFactor32??1)*(thrustSteer42?(tuned440?1.18:1.14):1);
  const contact=.13*s.hit*(input.torque40?.76:1)*.32;
  s.lane445=lanePose445(s.lane445,dt,{courseYaw:input.courseYaw445,x:x*(s.slideDuration43>0?.76:1)*(input.stagger41?.30:1),gear,response:loadout?.response,drift:carry,impact:contact,kph:s.kph});
  s.yaw=s.lane445.yaw;
  if(s.drift41){
   s.drift41.velocityYaw=s.lane445.travel;
   if(drifting)s.drift41.slip=Math.atan2(Math.sin(s.yaw-s.lane445.travel),Math.cos(s.yaw-s.lane445.travel));
  }
 }else {s.lane445=null;s.yaw=movement?.yaw??(s.yaw+yawDelta);}
 if(movement?.result)s.justDrift41=movement.result;
 if(s.flight41){
  const pitchEvent=stepPitchGesture41(s,input.rawX41??x,input.rawY41??y,dt,nominal);
  if(pitchEvent){s.pitchEvent41=pitchEvent;s.notice=pitchEvent==='up'?'急上昇':'急降下';s.noticeClock=.65;}
 }
 s.bank=sm(s.bank,(laneEnabled?s.lane445.input*.40:x*.59)*(identity?.bank??1)+.13*s.hit,6.4*(identity?.bankResponse??1),dt);
 if((loadout?.diveAccel??true)&&!s.braking&&s.velocityPitch < -rad(30)){
  s.diveClock+=dt;s.recover=0;
  if(s.diveClock>=.5&&!s.dive){s.dive=true;s.notice='ダイブアクセル：主翼後退';s.noticeClock=1.8;}
 }else{
  s.diveClock=0;s.recover+=dt;
  if(s.recover>=1.5&&s.dive){s.dive=false;s.notice='主翼を再展開';s.noticeClock=1.2;}
 }
 if(typeof input.boost==='boolean')s.boostRequest=s.flight41?(input.boostResolved41?input.boost:resolveBoost41(s,input.boost,s.braking||s.brakeBoostBlocked)):input.boost&&!s.braking&&!s.brakeBoostBlocked;
 const priorBoost42=s.boosting;
 s.boosting=s.boostRequest&&s.boost>0;
 if(s.boosting&&!priorBoost42&&s.reserve42>0){s.reserveSpend42=s.reserve42;s.reserve42=0;}
 const cost42=((input.boostCost32??1)*(input.draftEnergy34??1))*(thrustSteer42?1.15:1)*dt;
 const draw42=s.boosting?Math.min(s.reserveSpend42??0,cost42):0;
 s.reserveSpend42=s.boosting?Math.max(0,(s.reserveSpend42??0)-draw42):0;
 s.boost=clamp(s.boost+(s.boosting?-normalBoostCost437(cost42-draw42,input.chaseDiscount437)/cap:dt/12),0,1);
 if(s.boost<=0){s.boostRequest=false;s.boosting=false;}
 const wantsFire=!!input.fire || (demo&&(s.clock%5.8)<1.7);
 if(race){if(!input.customCombatHeat)stepArcadeHeat(s,dt,wantsFire,input.arcadeHeatLegacy,loadout?.mainKind,loadout?.supportKind==='heatsink'?.88:1);}
 else{
 s.overheat=Math.max(0,s.overheat-dt);
 s.fire=wantsFire&&s.overheat<=0;
 if(s.overheat>0)s.heat=clamp(s.overheat/3,0,1);
 else s.heat=clamp(s.heat+(s.fire?.32:-.35)*dt,0,1);
 if(s.heat>=1&&s.overheat<=0){
  s.overheat=3;s.fire=false;s.notice='オーバーヒート：排熱 3 秒';s.noticeClock=2;
 }
 if(s.fire){
  if(!s.wasFire){s.shotSeq++;s.shot=0;}
  else{s.shot+=dt;while(s.shot+1e-8>=.1){s.shot=Math.max(0,s.shot-.1);s.shotSeq++;}}
 }else s.shot=0;
 }
 s.wasFire=s.fire;
 s.alerts=s.alerts.filter(a=>a.t<1.4);for(const a of s.alerts){
  a.t+=dt;if(!a.done&&a.t>=.55){a.done=true;
   if(a.kind==='hit'){s.hit=1;s.notice='被弾：姿勢を復元中';s.noticeClock=1.5;}
   if(a.kind==='near'&&s.edgeCooldown===0){s.edge=2;s.edgeCooldown=5;s.notice='エッジランナー：2秒加速';s.noticeClock=1.8;}
  }
 }
 s.projectiles=s.projectiles.filter(p=>p.t<.38);
 for(const p of s.projectiles)p.t+=dt;
 const heavyTune=!!(input.heavyTune&&loadout?.steady);
 const steerLoss=(loadout?.craftId==='swallow'||loadout?.craftId==='ostrich')&&!s.braking ? x*x*(heavyTune?.085:.13)*(loadout.tailShift?(tuned440?.30:.5):1):0;
 const atk=race&&!s.braking?clamp(input.attackFactor??1,1,1.06):1;
 const target=Math.min(race?input.ringCap??Infinity:Infinity,nominal*(1-steerLoss)*(1+.02*Math.max(0,-s.velocityPitch)-.25*Math.max(0,s.velocityPitch)*(input.climbFactor32??1))*Math.min(input.draftFactor>1||atk>1?SLIPSTREAM.combinedCap/atk:Infinity,(s.boosting?(loadout?.boostFactor??1.47):1)*(s.dive?1.2:1)*(s.edge>0?1.15:1)*clamp(input.draftFactor??1,1,1.06))*(s.overheat>0?.95:1)*(race?clamp(Number(input.thrustScale)||1,.45,1)*(input.ringMultiplier??1)*atk:1));
 const reducing40=target<s.kph;
 if(tuned440){
  s.frameAccelWeight440=!reducing40&&!s.braking&&target-s.kph>5&&(loadout.packId==='pelican'||loadout.packId==='raven'&&loadout.gearMass>loadout.stockGearMass440);
 }
 const release40=reducing40&&input.cruise40?.62:reducing40&&input.rollEfficiency40&&s.rollDuration>0?.75:1;
 s.kph=s.braking?sm(s.kph,Math.min(s.kph,nominal*brakeFloor38*(race?clamp(Number(input.thrustScale)||1,.45,1):1)),6.0*(identity?.brake??1)*(movement?.loss??1),dt):sm(s.kph,target,(loadout?.accel??1.2)*atk*(tuned440&&!reducing40&&(input.frameForward440??1)>1?Math.max(input.accelFactor32??1,Math.min(1.32,(input.accelFactor32??1)*input.frameForward440)):input.accelFactor32??1)*(input.draftResponse34??1)*release40,dt);
 const speed=s.kph*airDrag43/17.55;
 const h=Math.cos(s.velocityPitch)*speed*dt;
 const previous={x:s.x,y:s.y,z:s.z};
 const travelYaw=s.lane445?.travel??movement?.travelYaw??s.yaw;
 s.x+=Math.sin(travelYaw)*h;s.z-=Math.cos(travelYaw)*h;
 s.y+=Math.sin(s.velocityPitch)*speed*dt;s.travel+=speed*dt;
 if(s.stage43)moveAir43(s,input.airLimit43);
 if(sidestep38){s.x+=Math.cos(s.yaw)*sidestep38;s.z+=Math.sin(s.yaw)*sidestep38;s.y+=lift38;}
 if(race&&s.arcadePush)for(const k of ['x','y','z']){s[k]+=s.arcadePush[k]*dt*(input.torque40&&k!=='y'?.76:1);s.arcadePush[k]*=Math.exp(-7*dt*stability*(identity?.settle??1)*(input.gyro32?1.2:1));}
 if(race&&s.contactPush42){
  const push=s.contactPush42, decay=Math.exp(-(s.contact42?.drag??6)*dt*Math.min(1.20,stability)*(input.gyro32?1.12:1));
  for(const axis of ['x','y','z']){s[axis]+=push[axis]*dt*(input.torque40&&axis!=='y'?.79:1);push[axis]*=decay;}
  if(Math.abs(push.x)+Math.abs(push.y)+Math.abs(push.z)<.03)s.contactPush42=null;
 }
 if(s.y<4.9){s.y=4.9;if(s.velocityPitch<-.09){s.velocityPitch=sm(s.velocityPitch,0,13,dt);s.kph*=Math.exp(-.85*dt);}}
 if(s.y>(race?280:145))s.y=race?280:145;
 if(race){
  if(loadout?.steady){
   s.steadyTime=s.kph+1e-7>=nominal*(tuned440?.78:.8)?Math.min(tuned440?2.4:3,(s.steadyTime??0)+dt):0;
   s.steadyLevel=Math.min(3,Math.floor((s.steadyTime+1e-8)/(tuned440?.8:1)));
  }
  return s;
 }
 stepCourse(s,previous,dt);
 if(s.courseComplete&&s.courseFinishClock<=0&&demo){const fresh=createFlightState();fresh.gateEventSeq=s.gateEventSeq;Object.assign(s,fresh);if(s.flight41){s.boostInput41=false;resetManeuvers41(s);}}
 if(s.x*s.x+(s.z+245)*(s.z+245)>1000*1000){
  s.x=0;s.y=30;s.z=32;s.yaw=0;if(s.flight41)resetManeuvers41(s);clearAir43(s);
  const keep=[s.gateEventSeq,s.gateSuccess,s.gateMiss];courseReset(s);[s.gateEventSeq,s.gateSuccess,s.gateMiss]=keep;
  s.notice='試験空域の入口に戻りました';s.noticeClock=2;
 }
 return s;
}


export function advanceRaceFlight(state,dt,input={}){return advance(state,dt,{...input,fire:!!input.arcadeCombat&&!!input.fire},false,true);}

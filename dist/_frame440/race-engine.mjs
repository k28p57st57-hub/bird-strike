import {syncFrameAbility440} from './frame-ability-440.mjs';
import {fieldWarning42} from './storm-weather-42.mjs';
import {applyChase437} from './chase-437.mjs';
import {airSpec43,clearAir43,stopAir43} from './air-maneuvers-43.mjs';
import {installManeuvers41,resetManeuvers41,interruptDrift41,resolveBoost41,boostReady41,actualYaw41} from './flight-maneuvers-41.mjs';
import {terminal40,markTournamentStalls40} from './race-tournament-40.mjs';
import {newLaunch41,launchPress41,launchCancel41,launchFactor41} from './race-start-41.mjs';
import {startState39,startInput39,launchFactor39} from './race-start-39.mjs';
import {flightIdentity36} from './flight-identity-36.mjs';
import {clearHazards36} from './race-hazards-36.mjs';
import {entrantPlan32,entrantProfile32,newFlightAbility32,clearFlightAbility32,raceCommandAbility32,flightEffects32,collectFlightEvents32} from './flight-abilities-32.mjs';
import {attackBoostFactor,boostProfile,settleAttackBoost31} from './attack-boost-31.mjs';

import {FRAMES441} from './catalog-441.mjs';
import {SHOP_FRAMES42} from './frame-catalog-42.mjs';
import {getLoadout, PILOTS, CRAFT, GEAR_SLOTS, SLOT_KEYS, PERFECT_LINE_RADIUS} from './loadouts-25.mjs';
import {createFlightState, advanceRaceFlight, command} from './flight-core.mjs?v=430';
import {stepSlipstream,newSlipstream,resetSlipstream} from './race-flow-26.mjs';
import {recordWake34,stepWake34,resetWake34} from './wake-34.mjs';
import {contestBoost34,tacticalLine34,competitive34,rivalStyle34} from './race-cpu-34.mjs';
import * as courseDefault from './race-course.mjs';
import * as courseQuarry from './race-course-quarry.mjs';
import * as courseLumina from './race-course-lumina.mjs';
import * as courseStorm from './race-course-storm.mjs';
import * as courseLake441 from './race-course-lake-441.mjs';
import * as courseVerdant from './race-course-verdant.mjs';
import * as courseStorm42 from './race-course-storm-42.mjs';
import {stormResponse39 as stormResponse42,stormCpuLine39 as stormCpuLine42} from './storm-weather-42.mjs';
import {stormResponse39,stormCpuLine39} from './storm-weather-39.mjs';
import {initCombat,combatControls,updateCombat,staggerThrust,updateCombatOvertakes,resetStagger} from './race-combat.mjs';
import {initRaceItems,settleRaceItems,cpuItemIntent,hasRing,cancelRing,RING_MULTIPLIER,ITEM_SPEED_CAP} from './race-items.mjs';

export const RACE_COURSES=Object.freeze({bayfront:courseDefault,quarry:courseQuarry,lumina:courseLumina,storm:courseStorm,verdant:courseVerdant,mirrorLake441:courseLake441});
const DT=1/60, LAPS=2;
export const OUTSIDE_GRACE=.70, OUTSIDE_LIMIT=3;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const mix=(a,b,t)=>a+(b-a)*t;
const wrapAngle=v=>Math.atan2(Math.sin(v),Math.cos(v));
const pos=p=>({x:p.x,y:p.y,z:p.z});
const measure=(p,f,v)=>(p.x-f.x)*v.x+(p.y-f.y)*v.y+(p.z-f.z)*v.z;
const emptyRecovery=(count=0,reason=null)=>({mode:'ok',seconds:0,count,side:null,reason,distance:0,thrust:1,grace:false});
const PROFILES=[
 ['アクセル',27,'pilot','outer',0,0,.58],
 ['ニール',6,'inside','inner',-.34,.02,.56],
 ['エマ',12,'outside','outer',.34,.10,.76],
 ['ライ',33,'dive','inner',-.12,-.17,.80],
 ['ミカ',4,'balanced','outer',.18,.06,.66],
 ['ノア',52,'inside','inner',-.53,.16,.72],
 ['イネス',18,'outside','outer',.47,-.06,.65],
 ['カイ',41,'dive','outer',.05,-.10,.89]
];
export const RACE_PILOTS=Object.freeze(PROFILES.map(([name,number,style,route,lane,height,look],index)=>Object.freeze({id:index,name,number,style,route,lane,height,look})));
const TRIAL_PILOTS=Object.freeze([
 ...RACE_PILOTS,
 {id:8,name:'キリ',number:48,style:'inside',route:'outer',lane:-.31,height:.07,look:.72},
 {id:9,name:'ディア',number:61,style:'outside',route:'inner',lane:.38,height:-.06,look:.70},
 {id:10,name:'レン',number:64,style:'balanced',route:'inner',lane:.09,height:.10,look:.82},
 {id:11,name:'リラ',number:69,style:'dive',route:'outer',lane:-.15,height:-.09,look:.80}
]);
const GRID=[[.27,-12],[-.23,-7],[-.59,-12],[.58,-7],[.13,-7],[-.39,-7],[-.13,-12],[.62,-12]];
function setPose(p,f,lane=0,vertical=0,kph=320) {
 const s=p.flight;
 s.x=f.x+f.right.x*lane+f.up.x*vertical;
 s.y=f.y+f.right.y*lane+f.up.y*vertical;
 s.z=f.z+f.right.z*lane+f.up.z*vertical;
 s.yaw=Math.atan2(f.normal.x,-f.normal.z);
 s.pitch=s.velocityPitch=Math.asin(clamp(f.normal.y,-1,1));
 s.bank=s.roll=0; s.kph=kph; s.quickClock=s.rollClock=s.rollDuration=s.diveClock=s.recover=0;
 s.dive=s.boosting=s.boostRequest=false;s.quickResponsiveness32=0;
 s.steadyTime=s.steadyLevel=0;
 if(s.contact42){s.contact42=null;s.contactPush42=null;}clearAir43(s);p.threat43=null;
 s.braking=false;s.brakeAmount=0;s.brakeBoostBlocked=false;if(s.flight41)resetManeuvers41(s);
 p.x=s.x;p.y=s.y;p.z=s.z;p.yaw=s.yaw;p.pitch=s.pitch;p.roll=0;p.speed=0;p.kph=kph;
}
// This is a data snapshot, not mutable simulation state. Save before Heat 1
// and use it for every heat (including an unfinished heat restarted after reload).
export function makeTournamentRoster40({pilotId='axel',packId='falcon',gear,seed=1,count=8}={}){
 const fieldSize=count===12?12:8;
 return entrantPlan32(pilotId,seed,fieldSize).map((row,index)=>{
  const profile=entrantProfile32(row,index);
  const pick=index?getLoadout(profile.pilotId,profile.packId):getLoadout(profile.pilotId,packId,gear);
  if(!pick.valid)throw new RangeError('積載上限を超えています');
  return {pilotId:pick.pilotId,packId:pick.packId,gear:{...pick.gearChoices}};
 });
}
function validateTournamentRoster40(rows,count){
 if(!Array.isArray(rows)||rows.length!==count||new Set(rows.map(p=>p?.pilotId)).size!==count)throw new RangeError('大会の参加選手が不正です');
 return rows.map((p,i)=>{
  if(!Object.hasOwn(PILOTS,p.pilotId)||!Object.hasOwn(CRAFT,p.packId)||!SLOT_KEYS.every(k=>GEAR_SLOTS[k].includes(p.gear?.[k])))throw new RangeError('大会の構成が不正です');
  // Per-pilot grid style is stable, even when this heat uses a different seed.
  const base=entrantPlan32(p.pilotId,1)[0];
  return entrantProfile32([base[0],p.packId,...base.slice(2)],i);
 });
}
export function createRace({courseId='bayfront',course=Object.hasOwn(RACE_COURSES,courseId)?RACE_COURSES[courseId]:courseDefault,guideAssist=false,assist,cpuPlayer=false,seed=1,config={},layouts,combat=false,obstacles,mount='right',items=false,pilotId='axel',packId='falcon',mixed=false,gear,count=8,roster40,laps=LAPS}={}){
 if(course===courseStorm&&config.stage42)course=courseStorm42;
 if(course===courseLake441&&!obstacles)obstacles=courseLake441.raceObstacle441;
 if(!(course.COURSE_LENGTH>0)||!course.RACE_GATES?.at(-1)?.goal)throw new Error('Invalid race course');
 assist=['standard','strong','light','off'].includes(assist)?assist:(guideAssist===true?'strong':'off');
 const pinned=config.tournament40?(roster40??makeTournamentRoster40({pilotId,packId,gear,seed,count})):null;
 const roster=!pinned&&config.race32?entrantPlan32(pilotId,seed,count===12?12:8):null;
 const fleet=pinned?validateTournamentRoster40(pinned,count===12?12:8):roster?roster.map((row,index)=>{
  const profile=entrantProfile32(row,index);
  if(!config.shopRacers42||config.practice26||index!==2&&index!==5)return profile;
  // Rotate two entries in each free field; frozen four-round GP rosters never change.
  const packId=course===courseLake441?FRAMES441[(Math.abs(Math.trunc(seed))+(index===5?2:0))%FRAMES441.length]:SHOP_FRAMES42[(Math.abs(Math.trunc(seed))%4+(index===5?2:0))%4];
  return {...profile,packId};
 }):count===12?TRIAL_PILOTS:RACE_PILOTS;
 const race={course,obstacles,count:fleet.length,length:course.COURSE_LENGTH,gates:course.RACE_GATES,config,seed,guideAssist:assist==='strong',assist,cpuPlayer,
   pilots:[],phase:'countdown',elapsed:0,countdown:3,events:[],acc:0,boostLatch:false,allFinished:false};
 if(pinned){race.playerDone=false;race.laps=Number.isInteger(laps)&&laps>0&&laps<=20?laps:LAPS;}
 const start=course.sampleRace(0);
 const human=pinned?getLoadout(pinned[0].pilotId,pinned[0].packId,pinned[0].gear,config.balance31):getLoadout(pilotId,packId,gear,config.balance31);
 if(human.valid===false)throw new RangeError('積載上限を超えています');
 const layout25=[null,null,['sena','swallow'],null,['bruno','ostrich'],['sena','swallow'],['bruno','ostrich'],null,['axel','falcon'],['sena','swallow'],['bruno','ostrich'],['axel','falcon']];
 const custom=[
  null,{main:'needle',sub:'missile',engine:'sprinter',support:'tank'},
  null,null,null,{main:'machine',sub:'mine',engine:'feather',support:'tank'},
  {main:'gattling',sub:'pulse',engine:'bison',support:'shield'},
  {main:'machine',sub:'missile',engine:'sprinter',support:'tank'},null,null,null,null
 ];
 race.pilots=fleet.map((profile,index)=>{
  const l=index===0?human:pinned?getLoadout(profile.pilotId,profile.packId,pinned[index].gear,config.balance31):roster?getLoadout(profile.pilotId,profile.packId,undefined,config.balance31):getLoadout(...(mixed?(layout25[index]||['axel','falcon']):['axel','falcon']),config.race26&&mixed?custom[index]??undefined:undefined,config.balance31);
  if(pinned&&!l.valid)throw new RangeError('積載上限を超えています');
  const flight=createFlightState();flight.mode='flight';if(config.maneuver38){flight.maneuver38=true;flight.maneuverKit38=l;}if(config.identity36)flight.identity36=flightIdentity36(l);if(config.race32)flight.quickValve32=l.supportKind==='quickvalve';
  const [lane,gridS]=(layouts||GRID)[index]??[[-.58,-.19,.20,.60][index-8],-18];
  const p={index,id:index,name:index===0||pinned||roster||mixed&&layout25[index]?l.pilot.name:profile.name,number:pinned||roster?profile.number:index===0?(l.pilotId==='sena'?19:l.pilotId==='bruno'?72:27):profile.number,profile,flight,lap:0,loadout:l,perfectGate:null,
   checkpoint:0,progress:gridS,finishTime:null,splits:[],bestLap:null,lastLapTime:0,rank:index+1,
   started:false,route:'shared',routeLock:null,recovery:emptyRecovery(),outsideDebt:0,insideTime:1,pacing:((Math.sin((index+1)*(seed+133)*12.9898)*43758.5453)%1+1)%1};
  if(config.flight41)installManeuvers41(flight,l);
  if(config.stage43){flight.stage43=true;flight.maneuverKit38=l;}
  const gridFrame={...start,x:start.x+start.normal.x*gridS,y:start.y+start.normal.y*gridS,z:start.z+start.normal.z*gridS};
  setPose(p,gridFrame,start.halfW*lane,0,280);
  if(config.race26){
   p.slipstream=newSlipstream();
   p.raceStats={passes:0,bestSpeed:0,abilityUses:0,draftUses:0,draftSeconds:0};
   p.passStamp=new Map();
  }
  if(config.start41)p.start39=newLaunch41(seed,index,!!(index||cpuPlayer),(l.pilot?.technique??3)/5);
  else if(config.start39)p.start39=startState39(seed,index,!!(index||cpuPlayer),(l.pilot?.technique??3)/5);
  if(pinned)p.watch40={progress:gridS,at:0};
  if(pinned||roster)p.abilities32=newFlightAbility32();
  p.safeS=0;p.safeProgress=0;p.qualifiedS=0;p.traceS=0;
  p.projection={...start,s:gridS,lateral:start.halfW*lane,vertical:0,progress:0,route:'shared'};
  return p;
 });
 if(combat)initCombat(race,obstacles,mount);
 if(items)initRaceItems(race,combat?'standard':'flight');
 rank(race);return race;
}
function emit(r,type,p,extra={}){r.events.push({type,pilot:p?.id??null,...extra});}
function rank(r) {
 const order=[...r.pilots].sort((a,b)=>{
   if(a.finishTime!==null&&b.finishTime!==null)return a.finishTime-b.finishTime||a.index-b.index;
   if(a.finishTime!==null)return -1;if(b.finishTime!==null)return 1;
   if(!!a.dnf!==!!b.dnf)return a.dnf?1:-1;
   return b.lap-a.lap||b.checkpoint-a.checkpoint||b.progress-a.progress||a.index-b.index;
 });
 order.forEach((p,i)=>p.rank=i+1);return order;
}
export function raceStandings(r){return [...r.pilots].sort((a,b)=>a.rank-b.rank);}
export function raceResult(r){
 const p=r.pilots[0], rows=raceStandings(r).map(a=>({id:a.id,name:a.name,number:a.number,rank:a.rank,time:a.finishTime,bestLap:a.bestLap,...(r.config.tournament40?{pilotId:a.loadout.pilotId,rank:a.dnf?null:a.rank,status:a.dnf?'dnf':a.finishTime===null?'racing':'finished'}:{})}));
 const reference=r.config.race26?(p.rank===1?rows[1]:rows[p.rank-2]):p.rank===1?rows[1]:rows[0];
 return {rank:p.dnf?null:p.rank,time:p.finishTime,bestLap:p.bestLap,
  ...(r.config.tournament40?{status:p.dnf?'dnf':p.finishTime===null?'racing':'finished',final:r.allFinished}:{}),
  gap:p.finishTime!==null&&reference?.time!=null?p.finishTime-reference.time:null,rows,loadout:p.loadout,raceStats:p.raceStats,field:r.pilots.length};
}
export function toggleRaceBoost(r){
 if(r.phase!=='race'||r.playerDone||r.pilots[0].flight.braking)return false;
 const p=r.pilots[0], f=p.flight;
 if(f.flight41){
  if(p.combat?.ejectUntil||p.combat?.staggerUntil>r.elapsed)return false;
  if(r.boostLatch){r.boostLatch=false;f.boostRequest=false;f.boostInput41=false;return false;}
  if(!boostReady41(f))return false;
  r.boostLatch=true;f.boostInput41=false;return true;
 }
 r.boostLatch=f.boost>.03&&!r.boostLatch;return r.boostLatch;
}
export function requestRaceRecovery(r){
 const p=r.pilots[0];
 if(r.phase!=='race'||r.playerDone||p.recovery.mode!=='outside')return false;
 restore(r,p,'manual');return true;
}
export function commandRace(r,action,inputLead=0, launchAt41=null){
 if(r.playerDone)return false;
 const p=r.pilots[0];
 if(r.config.start41&&p?.start39){
  if(action==='reset-input'||action==='boost-cancel')launchCancel41(p.start39);
  if((action==='boost'||action==='boost-tap')&&(r.phase==='countdown'||r.phase==='race')){
   const t=launchAt41??(r.phase==='countdown'?-r.countdown+r.acc:r.elapsed+r.acc);
   if(launchPress41(p.start39,t)||r.phase==='countdown')return true;
  }
 }else if(p?.start39&&['boost','boost-tap','boost-up','boost-cancel','reset-input'].includes(action)){
  const t=r.phase==='countdown'?Math.min(-.00001,-r.countdown+r.acc):r.elapsed+r.acc+clamp(Number(inputLead)||0,0,.065);
  if(action==='reset-input')startInput39(p.start39,'boost-cancel',t);
  else if((r.phase==='countdown'||r.phase==='race')&&startInput39(p.start39,action,t))return true;
 }
 if(action==='boost'||action==='boost-tap')return toggleRaceBoost(r);
 if(action==='recover')return requestRaceRecovery(r);
 if(action==='reset-input'){r.boostLatch=false;p.flight.boostRequest=false;if(p.flight.flight41){interruptDrift41(p.flight,'reset');p.flight.boostInput41=false;p.flight.braking=false;}return true;}
 if(r.config.stage43&&['roll','roll-left','roll-right','slide-left','slide-right'].includes(action)){
  if(r.phase!=='race'||r.playerDone||p.finishTime!=null||p.dnf||p.combat?.ejectUntil||p.combat?.staggerUntil>r.elapsed)return false;
  if(action==='roll')action=(p.airSteer43??0)<-.13?'roll-left':'roll-right';
  return command(p.flight,action);
 }
 if(p?.flight.flight41&&['up','down','roll','roll-left','roll-right'].includes(action)){
  if(r.phase!=='race'||p.combat?.ejectUntil||p.combat?.staggerUntil>r.elapsed||action==='up'||action==='down')return false;
  const neutral=action==='roll';
  if(neutral){
   const q=p.projection, v=Math.cos(p.flight.yaw)*q.right.x+Math.sin(p.flight.yaw)*q.right.z;
   const inward=Math.abs(q.lateral)>.45?-Math.sign(q.lateral):1;
   action=inward*(v>=0?1:-1)>0?'roll-right':'roll-left';
  }
  const accepted=!!command(p.flight,action);
  if(accepted&&neutral)p.flight.rollReach38*=.72;
  return accepted;
 }
 if(r.phase==='race'&&['up','down','roll-left','roll-right'].includes(action)){const p=r.pilots[0],ready=p.flight.quickClock<=0;command(p.flight,action);if(ready&&p.flight.quickClock>0)raceCommandAbility32(r,p,action);return true;}
 return false;
}
function frameAt(r,d,route){return r.course.sampleRace(d,route);}
function cpuPursuit(r,p,now,aim){
 const qi=p.projection,t=r.elapsed,pref=p.profile;
 if(p.recovery.mode==='outside'||p.recovery.mode==='edge'){p.pursuit=null;return null;}
 let old=p.pursuit;
 if(old&&t<old.until){
  const q=r.pilots[old.id],wall=competitive34(r)&&q?r.obstacles?.(p,q):null;
  if(q&&(wall===false||wall==null)&&!q.combat?.ejectUntil&&!terminal40(q)&&p.lap===q.lap&&(!r.config.race32||!q.combat?.stealth32||q.progress-p.progress<9)&&(!p.routeLock||!q.routeLock||q.routeLock===p.routeLock))return old;
 }
 let leader=null,gap=Infinity, score=Infinity;
 for(const q of r.pilots){
  const d=q.progress-p.progress;
  const relevant=d-(r.config.race32&&p.loadout.pilotId==='rave'&&q.combat?.load/q.loadout.toughness>.65?11:0);
  if(q===p||!q.started||terminal40(q)||p.lap!==q.lap||q.recovery.mode==='outside'||q.combat?.ejectUntil||(competitive34(r)&&(q.x-p.x)*Math.sin(p.yaw)-(q.z-p.z)*Math.cos(p.yaw)<2)||d<=2||d>68||(r.config.race32?relevant>=score||q.combat?.stealth32&&d>9:d>=gap)||
     p.routeLock&&q.routeLock&&q.routeLock!==p.routeLock||Math.abs(q.y-p.y)>16)continue;
  leader=q;gap=d;score=relevant;
 }
 if(!leader){p.pursuit=null;return null;}
 const wall=r.obstacles?.(p,leader);
 if(wall!==false&&wall!=null){p.pursuit=null;return null;}
 const xp=leader.projection.lateral, hp=leader.projection.vertical;
 const flow=p.slipstream?.strength??0, closing=p.kph-leader.kph, sign=p.index%2?1:-1;
 const readyToPass=gap<10&&(!(r.config.race32&&p.loadout.pilotId==='glenn')||p.slipstream?.seconds>=1||gap<3.5)&&(flow>.24||p.flight.boosting||closing>14||gap<4);
 // When a passing lane is obstructed favor the opposite side; alternates by entrant.
 const room=aim.halfW*.60;
 const left=Math.abs(xp-8)<room,right=Math.abs(xp+8)<room;
 const l=left&&right?sign:right?1:-1;
 const mode=readyToPass?'pass':gap>24&&closing<22?'chase':'follow';
 const offset=readyToPass?l*(6.0+p.pacing*3.0):sign*(.85+p.pacing*1.35);
 const lane=clamp(xp+offset,-room,room);
 const high=clamp(hp+sign*(readyToPass?1.3:.65),-aim.halfH*.5,aim.halfH*.5);
 // Blend down near the approach of a checkpoint to stay inside the next turn.
 const drift=clamp((Math.abs(qi.lateral)/qi.halfW-.47)/.32,0,1);
 return p.pursuit={id:leader.id,mode,lane,high,until:t+(readyToPass?.65:.21),weight:(readyToPass?.60:mode==='chase'?.39:.59)*(1-drift)};
}
function trackInput(r,p,isGuide=false){
 const s=p.flight, q=p.projection, profile=p.profile;
 const segment=r.gates[p.checkpoint], prior=p.checkpoint?r.gates[p.checkpoint-1].s:0;
 const now=p.started?q.s:Math.min(0,q.s);
 const heavy=r.config.race26&&(p.loadout.steady||r.config.race32&&p.loadout.craftId==='pelican');
 const look=clamp(s.kph/17.55*(isGuide?.72:profile.look)*(heavy?1.22:1),12,heavy?34:29);
 const quarry=r.course.COURSE_ID==='quarry',verdant=r.course===courseVerdant,fork=r.course.BRIDGE_SPLIT,planned=quarry||r.course.PLANNED_FORK;
 if(planned&&!isGuide&&p.started&&p.branchPlanLap!==p.lap&&now>=fork.start-122&&now<fork.choose){
  p.branchPlanLap=p.lap;
  const lightBuild=(p.loadout.steer??1)>1.045&&!(p.loadout.steady),brakeBuild=p.loadout.craftId==='swallow';
  // Branch choice respects a racer's current kit/energy and learned line.
  // This makes the inner/outer decisions differ without shoving rivals together.
  p.branchPlan=r.course===courseLake441?((p.pacing+p.lap*.37+(s.boost>.7?.19:0))%1 < (profile.route==='inner'?.57:.31)?'inner':'outer'):verdant
    ? ((p.pacing+p.lap*.29)%1 < clamp(.32+(profile.route==='inner'?.23:0)+(heavy?.20:0)+(brakeBuild?.11:0)+(s.boost>.63?.12:-.09),.14,.88)?'inner':'outer')
    : profile.route==='inner'||brakeBuild||lightBuild&&(p.pacing+p.lap*.29)%1<.60?'inner':'outer';
 }
 const advised=planned&&!isGuide&&p.branchPlanLap===p.lap&&now<fork.end?p.branchPlan:null;
 const usualRoute=p.routeLock||(isGuide?(p.route==='inner'?'inner':'outer'):advised||profile.route);
 let intent=null;
 if(!isGuide&&p.recovery.mode!=='outside'&&r.items?.length&&p.started){
  const n=frameAt(r,now,usualRoute), a=frameAt(r,now+look,usualRoute);
  intent=cpuItemIntent(r,p,now,Math.abs(wrapAngle(Math.atan2(a.normal.x,-a.normal.z)-Math.atan2(n.normal.x,-n.normal.z))));
 }
 const route=p.routeLock||(intent?.item.route==='outer'&&!advised?'outer':usualRoute);
 const mode=p.recovery.mode, out=mode==='outside';
 const targetS=Math.min((out?Math.min(now,Math.max(p.qualifiedS,p.traceS)+12):now)+look,out?segment.s-3:segment.s+9);
 const aim=frameAt(r,targetS,route);
 const at=frameAt(r,Math.max(prior,now),route);
 const laneSide=Math.sign(wrapAngle(Math.atan2(aim.normal.x,-aim.normal.z)-Math.atan2(at.normal.x,-at.normal.z)));
 let lane=!isGuide&&!out?profile.lane*aim.halfW:0;
 let high=!isGuide&&!out?profile.height*aim.halfH:0;
 if(!isGuide&&!out){
  if(profile.style==='inside')lane+=laneSide*aim.halfW*.22;
  if(profile.style==='outside')lane-=laneSide*aim.halfW*.24;
  lane+=Math.sin(now*.025+p.index*1.7+p.pacing)*1.15;
  if(!r.config.race26)for(const other of r.pilots){
   if(other===p||terminal40(other)||p.lap!==other.lap)continue;
   const delta=(other.progress-p.progress);
   if(delta>1&&delta<21&&Math.abs(other.y-p.y)<7&&Math.abs(q.lateral-other.projection.lateral)<6.5){
    lane+=(q.lateral>=other.projection.lateral?1:-1)*(21-delta)*.43;break;
   }
  }
  if(r.config.race26&&p.started){
   const choiceZone=planned&&now>=fork.start-11&&now<fork.choose+8;
   const chase=choiceZone?null:cpuPursuit(r,p,now,aim);
   if(choiceZone)p.pursuit=null;
   if(chase){
    lane=mix(lane,chase.lane,chase.weight);
    high=mix(high,chase.high,chase.weight*.78);
    if(chase.weight>.55&&intent&&intent.strength<.8)intent=null;
   }
   if(competitive34(r)&&!choiceZone)({lane,high}=tacticalLine34(r,p,aim,lane,high,chase));
  }
 }
 // Different comfort lines at the pinch and rejoining stretch. No snap to
 // the center: overtaking remains a physical side-by-side decision.
 if(verdant&&!isGuide&&!out&&(aim.sector===2||aim.sector===4)){
  const t=clamp((20-aim.halfW)/7,0,1);
  lane*=1-.22*t;high*=1-.12*t;
 }
 if(r.config.race32&&!isGuide&&!out&&p.loadout.pilotId==='kai'&&aim.sector===5&&(p.abilities32?.skimUntil??0)<=r.elapsed)high=Math.min(high,-.64*aim.halfH);
 if(intent){
  const {item,strength}=intent,d=item.s-now;
  const ramp=clamp((115-d)/42,.32,1)*strength;
  lane=mix(lane,item.lateral,ramp);
  high=mix(high,item.vertical,ramp);
 }
 if(!isGuide&&!out&&r.course.WEATHER_ZONES)({lane,high}=(r.course.STAGE42?stormCpuLine42:stormCpuLine39)(r,p,aim,lane,high));
 const cross=clamp(lane,-aim.halfW*.78,aim.halfW*.78);
 const dx=aim.x+aim.right.x*cross+aim.up.x*high-s.x;
 const dy=aim.y+aim.right.y*cross+aim.up.y*high-s.y;
 const dz=aim.z+aim.right.z*cross+aim.up.z*high-s.z;
 const heading=wrapAngle(Math.atan2(dx,-dz)-actualYaw41(s));
 const px=clamp(heading*1.95/(p.loadout?.steer??1),-1,1);
 const slope=Math.atan2(dy,Math.max(8,Math.hypot(dx,dz)));
 const feed=clamp((Math.asin(clamp(aim.normal.y,-1,1))-Math.asin(clamp(at.normal.y,-1,1)))*.56,-.22,.22);
 const py=clamp((slope+feed+(slope-s.velocityPitch)*.37)/.86,-1,1);
 const curve=Math.abs(wrapAngle(Math.atan2(aim.normal.x,-aim.normal.z)-Math.atan2(at.normal.x,-at.normal.z)));
 const sector=at.sector;
 const boostOn=r.course===courseLake441?[0,2,4,5].includes(sector):verdant?[0,1,5,6].includes(sector):r.course.COURSE_ID==='storm'?[0,2,4,6].includes(sector):r.course.COURSE_ID==='lumina'?[0,2,4,6].includes(sector):quarry?[0,1,2,5,7].includes(sector):(p.loadout?.steady&&sector===5)|| (profile.style==='dive'?(sector===4||sector===5):profile.style==='outside'?(sector===0||sector===6):profile.style==='inside'?(sector===0||sector===5):(sector===5||sector===6));
 const visibleChase=!!(r.config.race26&&!isGuide&&p.pursuit&&p.pursuit.weight>.16&&(!p.combat||p.combat.load<(p.loadout?.toughness??800)*.74));
 const chaseBoost=visibleChase&&curve<.18&&(p.pursuit.mode==='pass'||p.pursuit.mode==='chase');
 const noPaceBurst=!!(r.config.race26&&!isGuide&&p.started&&r.elapsed>13&&p.pursuit?.mode!=='pass'&&
   // Save a reserve if no local racer should be overtaken; no rank input or pace clamp.
   !r.pilots.some(q=>q!==p&&q.started&&!terminal40(q)&&!q.combat?.ejectUntil&&q.lap===p.lap&&q.progress-p.progress>3&&q.progress-p.progress<68)&&p.pacing<.72);
 const boost=((boostOn&&!noPaceBurst)||chaseBoost||(!p.started&&profile.style==='inside'))&&!out&&Math.abs(heading)<.25&&curve<.26&&Math.abs(q.lateral)<at.halfW*.75&&s.boost>(.12+p.pacing*.12);
 return {x:px,y:py,boost:competitive34(r)&&!isGuide?contestBoost34(r,p,{curve,heading},boost):boost};
}
export function raceCPUInput(r,p=r.pilots[0]){return trackInput(r,typeof p==='number'?r.pilots[p]:p);}
function courseManeuver41(r,p){
 const q=p.projection, k=p.flight.kph, route=p.routeLock||p.route||'shared';
 const a=Math.atan2(q.normal.x,-q.normal.z);
 const look=frameAt(r,Math.max(0,q.s)+clamp(k/17.55*.90,11,24),route);
 const out=Math.atan2(look.normal.x,-look.normal.z);
 return {curve:wrapAngle(out-a),exitYaw:out,margin:Math.max(Math.abs(q.lateral)/q.halfW,Math.abs(q.vertical)/q.halfH)};
}
// Keep a burst within the existing gate corridor, with the same scenery sweep
// as neutral flight. Never move the craft in the opposite direction to assist it.
function airLimit43(r,p,at,dx,dz){
 const q=p.projection; if(!q?.right)return 1;
 const side=dx*q.right.x+dz*q.right.z, now=measure(at,q,q.right), limit=q.halfW-.93;
 let allow=Math.abs(side)>1e-7?clamp((limit-now*Math.sign(side))/Math.abs(side),0,1):1;
 if(!r.course.SOLID_SCENERY||!r.obstacles)return allow;
 const wall=r.obstacles(at,{x:at.x+dx*allow,y:at.y,z:at.z+dz*allow});
 if(wall===true)return 0;
 if(Number.isFinite(wall))allow*=clamp(wall-.09,0,1);
 return allow;
}
function chooseAir43(r,p,c){
 const s=p.flight,q=p.projection,t=r.elapsed;
 if(!r.combat||r.config.practice26||!p.started||p.recovery.mode!=='ok'||p.combat.ejectUntil||
    p.combat.staggerUntil>t||c.brake||s.rollClock>1e-8||Math.abs(c.x)>.43)return;
 const {attack,evade}=rivalStyle34(p),half=q.halfW;
 const incoming=[...(p.combat.incoming??[]),...(p.combat.warnings??[])].filter(o=>o.kind!=='mine'&&o.eta>.05&&o.eta<.49).sort((a,b)=>a.eta-b.eta);
 const alert=incoming[0];
 const side=(o)=>(o.x-p.x)*Math.cos(s.yaw)+(o.z-p.z)*Math.sin(s.yaw);
 if(alert){
  const old=p.threat43;
  const memo=p.threat43=old?.source===alert.source&&t-old.last<.22?old:{source:alert.source,seen:t};
  memo.last=t;
  const reaction=.093+.16*(1-evade)+.047*(1-p.pacing)+(r.config.cpu34==='racecraft-lite'?.045:0);
  if(t-memo.seen<reaction||alert.eta<(alert.kind==='main'?.060:.104)||
     (alert.kind==='sub'&&alert.eta>.29)||Math.sin(t*.83+p.id*2.07)<-.40-.37*evade)return;
  const bias=side(alert);let dir=Math.abs(bias)>.42?-Math.sign(bias):Math.abs(q.lateral)>.66?-Math.sign(q.lateral):(p.id%2?1:-1);
  const reach=airSpec43(p.loadout,true).reach,rightDot=Math.cos(s.yaw)*q.right.x+Math.sin(s.yaw)*q.right.z;
  const safe=d=>Math.abs(q.lateral+d*reach*rightDot)<half*.89&&!r.pilots.some(o=>o!==p&&o.started&&o.finishTime==null&&o.lap===p.lap&&Math.abs(o.y-p.y)<1.6&&Math.abs(o.progress-p.progress)<3&&side(o)*d>0&&side(o)*d<reach+.65);
  if(!safe(dir))dir=-dir;
  if(safe(dir))command(s,dir>0?'slide-right':'slide-left');
  return;
 }
 if(attack<.61||Math.abs(q.lateral)>half*.72||Math.sin(t*1.7+p.index*2.7)<.2)return;
 for(const o of r.pilots){
  if(o===p||!o.started||o.finishTime!=null||o.dnf||o.combat.ejectUntil||o.lap!==p.lap||o.recovery.mode!=='ok'||p.routeLock&&o.routeLock&&p.routeLock!==o.routeLock)continue;
  const dx=side(o),dz=(o.x-p.x)*Math.sin(s.yaw)-(o.z-p.z)*Math.cos(s.yaw);
  const wall=r.obstacles?.(p,o);
  if((wall!==false&&wall!=null)||Math.abs(o.y-p.y)>.93||Math.abs(dz+(o.kph-p.kph)*.17/17.55)>1.38||Math.abs(dx)<.85||Math.abs(dx)>2.12)continue;
  if(command(s,dx>0?'roll-right':'roll-left'))break;
 }
}
// Use existing commands, not a direct ability trigger. Attempt only a safe,
 // readable line and leave normal defence, air brake and drafting in control.
function tryFrameManeuver440(r,p,c){
 const k=p.loadout,s=p.flight,q=p.projection,t=r.elapsed,a=p.abilities32??{};
 if(!k.frame440||r.config.practice26||!['peacock','avocet','rosefinch'].includes(k.packId)||
    !p.started||p.recovery.mode!=='ok'||p.combat?.ejectUntil||p.combat?.staggerUntil>t||
    c.brake||c.boost||s.boosting||s.dive||s.rollClock>1e-8||s.rollDuration>0||s.slideDuration43>0||
    s.kph<k.speed*.84||t<(p.frameManeuverAt440??4))return;
 const steer=Math.abs(c.x),margin=Math.abs(q.lateral)/q.halfW;
 if(margin>.51||Math.abs(q.vertical)>.47*q.halfH||Math.abs(c.y)>.34)return;
 const direction=Math.sign(c.x)||1, isRoll=k.packId==='peacock';
 if(isRoll?(a.fanCD40>t||steer<.14||steer>.37):steer<.22||steer>.45||a.frameReady438>t)return;
 if(r.pilots.some(o=>o!==p&&o.started&&o.lap===p.lap&&o.finishTime==null&&Math.abs(o.progress-p.progress)<8&&Math.abs(o.y-p.y)<2&&Math.hypot(o.x-p.x,o.z-p.z)<8))return;
 if(!isRoll){
  const d=airSpec43(k,true).reach,
   rightDot=Math.cos(s.yaw)*q.right.x+Math.sin(s.yaw)*q.right.z;
  if(Math.abs(q.lateral+direction*d*rightDot)>q.halfW*.69||
     airLimit43(r,p,s,Math.cos(s.yaw)*d*direction,Math.sin(s.yaw)*d*direction)<.99)return;
 }
 if(command(s,isRoll?(direction>0?'roll-right':'roll-left'):(direction>0?'slide-right':'slide-left')))p.frameManeuverAt440=t+8.5;
}
function inputDriver(r,p,input){
 if(p.index||r.cpuPlayer){
  const control=trackInput(r,p);
  const s=p.flight,q=p.projection;
  if(s.flight41){
   if(!s.boostRequest&&!boostReady41(s))control.boost=false;
   const active=s.drift41?.mode==='drift';
   const eligible=p.started&&p.recovery.mode==='ok'&&!s.boosting&&!s.dive&&!s.rollDuration;
   const skilled=(p.loadout.pilot?.technique??3)>=4&&p.pacing>.46&&p.loadout.craftId!=='ostrich';
   p.brakePause=Math.max(0,(p.brakePause||0)-DT);
   p.brakePlan=Math.max(0,(p.brakePlan||0)-DT);
   const possible=eligible&&!p.brakePlan&&!p.brakePause&&Math.abs(control.x)>.47&&s.kph>p.loadout.speed*.91;
   const curve41=active||p.brakePlan>0||possible?courseManeuver41(r,p):null;
   if(possible&&curve41.margin<.68&&Math.sign(control.x)===Math.sign(curve41.curve)&&Math.abs(curve41.curve)>(skilled?.22:.38)){
    p.brakePlan=skilled?.57:.26;p.brakePause=3.1;
   }
   if(active&&s.drift41.since>.25&&Math.abs(wrapAngle(curve41.exitYaw-actualYaw41(s)))<.19)p.brakePlan=0;
   control.brake=p.brakePlan>0&&!s.rollDuration;
   if(control.brake){
    control.boost=false;
    if(!skilled)control.x=clamp(control.x,-.38,.38); // A modest stick input chooses ordinary braking.
   }
   control.curve41=curve41;control.rawX41=control.x;control.rawY41=control.y;
  }else if(p.profile.style==='inside'||r.config.race32&&p.loadout.craftId==='hummingbird'){
   p.brakePlan=Math.max(0,(p.brakePlan||0)-DT);
   p.brakePause=Math.max(0,(p.brakePause||0)-DT);
   const window=p.lap*8+q.sector;
   if(!p.brakePause&&p.brakeWindow!==window&&p.started&&!s.boosting&&!s.dive&&s.kph>390&&Math.abs(control.x)>.45&&(q.sector===1||q.sector===6||r.course.COURSE_ID==='quarry'&&q.sector===3)){
    p.brakeWindow=window;
    p.brakePlan=r.config.race32&&p.loadout.craftId==='hummingbird'?.34:.29;p.brakePause=3.4;
   }
   control.brake=p.brakePlan>0;
   if(control.brake)control.boost=false;
  }
  if(r.config.race32&&p.started&&r.elapsed>3&&!p.combat?.ejectUntil&&p.recovery.mode!=='outside'&&s.quickClock<=0&&r.elapsed>=(p.quick32At??0)){
   const tag=p.loadout.pilotId;
   let verb=tag==='kai'&&p.abilities32?.skimUntil>r.elapsed&&q.sector===5&&q.vertical<-.57*q.halfH?'up':
     tag==='mint'&&Math.abs(q.lateral)<q.halfW*.36&&Math.abs(q.vertical)<q.halfH*.33&&q.sector===5?
     (p.abilities32?.quick[0]?.kind==='up'&&r.elapsed-p.abilities32.quick[0].t<2?'down':'up'):null;
   if(s.flight41){
    if(!p.pitchPlan41&&verb){
     p.pitchPlan41={verb,until:r.elapsed+.24};p.quick32At=r.elapsed+(tag==='mint'?.62:2.4);
    }
    if(p.pitchPlan41?.until>r.elapsed){control.y=control.rawY41=p.pitchPlan41.verb==='up'?1:-1;control.rawX41=control.x*=.44;}
    else p.pitchPlan41=null;
   }else if(verb){command(s,verb);raceCommandAbility32(r,p,verb);p.quick32At=r.elapsed+(tag==='mint'?1.56:2.4);}
  }
  if(r.config.stage43){chooseAir43(r,p,control);tryFrameManeuver440(r,p,control);}
  return control;
 }
 let x=clamp(Number(input.x)||0,-1,1),y=clamp(Number(input.y)||0,-1,1);
 const rawX41=x, rawY41=y;
 if(!p.flight.flight41){if(input.climb||input.up)y=1;if(input.dive||input.down)y=-1;}
 if(r.assist==='strong') {
  const guide=trackInput(r,p,true), q=p.projection;
  const margin=Math.max(Math.abs(q.lateral)/q.halfW,Math.abs(q.vertical)/q.halfH);
  const near=clamp((margin-.30)/.58,0,1);
  const turn=clamp(Math.abs(guide.x)*1.35,0,1), grade=clamp(Math.abs(guide.y)*1.2,0,1);
  const blendX=p.started?(.31+.32*turn+.19*near):.30;
  const blendY=p.started?(.44+.30*grade+.18*near):.35;
  // The stick always wins, including an intentionally small counter-steer.
  if(Math.abs(x)<.14)x+=guide.x*blendX*(1-Math.abs(x)/.14);
  if(Math.abs(y)<.14)y+=guide.y*blendY*(1-Math.abs(y)/.14);
 }
 if(r.assist==='standard'&&p.started){
  const q=p.projection, f=p.flight;
  const g=trackInput(r,p,true);
  const side=Math.abs(q.lateral)/q.halfW, vertical=Math.abs(q.vertical)/q.halfH;
  const courseYaw=Math.atan2(q.normal.x,-q.normal.z);
  const drift=wrapAngle(actualYaw41(f)-courseYaw);
  const sideHelp=clamp((side-.36)/.52,0,1);
  const slope=Math.asin(clamp(q.normal.y,-1,1));
  const grade=clamp((Math.max(Math.abs(slope),Math.abs(g.y)*.47)-.14)/.31,0,1);
  const heightHelp=clamp((vertical-.20)/.68,0,1);
  // No cross-track centering in an ordinary straight. Let deliberate stick input
  // override immediately; only idle axes receive boundary / grade assistance.
  const heavy=!!(r.config.race26&&(p.loadout.steady||r.config.race32&&p.loadout.craftId==='pelican'));
  const strengthX=Math.max(sideHelp*(heavy?.76:.62),clamp((Math.abs(drift)-(heavy?.20:.29))/.49,0,1)*(heavy?.49:.34));
  const strengthY=Math.max(grade*.66,heightHelp*.65);
  if(Math.abs(x)<.12)x+=g.x*strengthX*(1-Math.abs(x)/.12);
  if(Math.abs(y)<.12)y+=g.y*strengthY*(1-Math.abs(y)/.12);
 }
 if(r.assist==='light'&&p.started){
  const q=p.projection,s=p.flight;
  const yaw=actualYaw41(s),vel={x:Math.sin(yaw)*Math.cos(s.velocityPitch),y:Math.sin(s.velocityPitch),z:-Math.cos(yaw)*Math.cos(s.velocityPitch)};
  const urgency=(offset,size,basis)=>clamp((Math.abs(offset)/size-.77)/.23,0,1)*clamp((Math.sign(offset)*measure(vel,{x:0,y:0,z:0},basis)-.025)/.24,0,1);
  const cx=urgency(q.lateral,q.halfW,q.right), cy=urgency(q.vertical,q.halfH,q.up);
  if(cx>0||cy>0){
   const g=trackInput(r,p,true);
   if(Math.abs(x)<.20)x+=g.x*.30*cx*(1-Math.abs(x)/.20);
   if(Math.abs(y)<.20)y+=g.y*.32*cy*(1-Math.abs(y)/.20);
  }
 }
 if(r.config.lane445&&p.flight.flight41){
  // An existing assist mode may stop an excursion near the edge, but cannot
  // put back the old integrated steering or recenter an ordinary lane.
  x=rawX41;
  const q=p.projection, edge=r.assist==='strong'?.70:r.assist==='standard'?.84:r.assist==='light'?.92:Infinity;
  const margin=Math.abs(q?.lateral??0)/Math.max(q?.halfW??24,5);
  if(p.started&&margin>edge&&Math.abs(rawX41)<.10){
   const inward=Math.min(.46,Math.max(0,margin-edge)*1.35);
   x-=Math.sign(q.lateral)*inward*(1-Math.abs(rawX41)/.10);
  }
 }
 const brake=!!input.brake;
 if(brake)r.boostLatch=false;
 return {x,y,brake,boost:typeof input.boost==='boolean'?input.boost:r.boostLatch,...(p.flight.flight41?{rawX41,rawY41,curve41:brake||p.flight.drift41?.mode==='drift'?courseManeuver41(r,p):null}:{})};
}
function sync(p){
 const s=p.flight;
 p.x=s.x;p.y=s.y;p.z=s.z;p.yaw=s.yaw;p.pitch=s.pitch;p.roll=s.roll||s.bank;p.bank=s.bank;p.kph=s.kph;p.speed=s.kph;
}
function lockRoute(r,p,point,s){
 const split=r.course.BRIDGE_SPLIT;
 if(!p.started||!split||!Number.isFinite(split.choose)||p.routeLock||s<split.choose||s>=split.end)return;
 if(s>Math.max(p.qualifiedS,p.traceS)+12)return; // Unvalidated arrival cannot choose a fork.
 // Use the full 3D jetpack center at the actual gate-normalized choice area.
 const inner=r.course.projectRace(point,p.checkpoint,'inner');
 const outer=r.course.projectRace(point,p.checkpoint,'outer');
 const nearest=inner.distance<=outer.distance?inner:outer;
 const ratio=Math.max(Math.abs(nearest.lateral)/nearest.halfW,Math.abs(nearest.vertical)/nearest.halfH);
 if(ratio>1.12)return;
 p.routeLock=nearest===inner?'inner':'outer';
 emit(r,'route',p,{route:p.routeLock,lap:p.lap+1,checkpoint:p.checkpoint,time:r.elapsed});
}
function restore(r,p,reason){
 resetSlipstream(p);if(r.config.race34)resetWake34(p);p.pursuit=null;clearFlightAbility32(p,r.elapsed);
 if(r.combat)resetStagger(p);
 if(r.items){cancelRing(p);p.itemIntent=null;p.itemProtectUntil=r.elapsed+.25;}
 const gate=r.gates[p.checkpoint], min=p.checkpoint?r.gates[p.checkpoint-1].s:0;
 if(!p.started){
  const f=frameAt(r,0);
  setPose(p,{...f,x:f.x-f.normal.x*15,y:f.y-f.normal.y*15,z:f.z-f.normal.z*15},0,0,250);sync(p);
  p.progress=-15;
  p.projection={...f,s:-15,lateral:0,vertical:0,progress:0};
  p.recovery=emptyRecovery(p.recovery.count+1,reason);p.outsideDebt=0;p.insideTime=1;p.routeLock=null;
  if(!p.index)r.boostLatch=false;
  emit(r,'recovery',p,{reason,time:r.elapsed,checkpoint:p.checkpoint});
  return;
 }
 const priorSafe=Math.min(p.safeS,gate.s-32);
 const s=clamp(priorSafe,min+1,Math.max(min+1,gate.s-24));
 const split=r.course.BRIDGE_SPLIT;
 if(split&&s<split.choose)p.routeLock=null;
 const route=p.routeLock||(p.route==='inner'||p.route==='outer'?p.route:(p.index?p.profile.route:'outer'));
 const f=frameAt(r,s,route);
 setPose(p,f,0,0,250);sync(p);
 if(!p.index)r.boostLatch=false;
 const count=p.recovery.count+1;
 p.recovery=emptyRecovery(count,reason);p.outsideDebt=0;p.insideTime=1;
 p.projection=r.course.projectRace(pos(p),p.checkpoint,p.routeLock||'auto');
 p.route=p.projection.route;
 p.progress=mix(min,gate.s,clamp(p.projection.progress,0,1));
 p.safeProgress=p.progress;p.safeS=p.projection.s;
 p.qualifiedS=p.traceS=p.safeS;
 emit(r,'recovery',p,{reason,time:r.elapsed,checkpoint:p.checkpoint});
}
function crossGate(r,p,prev,current,t0,t1,finished){
 const g=r.gates[p.started?p.checkpoint:r.gates.length-1];
 const touch=r.course.sweptRaceGate(g,prev,current);
 if(!touch)return true;
 const time=mix(t0,t1,clamp(touch.fraction,0,1));
 if(!p.started){
  if(touch.inside){p.started=true;p.progress=0;p.safeProgress=p.safeS=p.qualifiedS=p.traceS=0;emit(r,'start',p,{time,tolerance:touch.nominal===false});}
  else if(Math.abs(touch.lateral)<g.halfW*2.2&&Math.abs(touch.vertical)<g.halfH*2.2){restore(r,p,'start');return false;}
  return true;
 }
 // An infinite gate plane can cross another part of the bay. A miss only
 // recovers forward to the target gate if this pilot actually reached its approach.
 if(Math.max(p.qualifiedS,p.traceS)<g.s-30)return true;
 const explicitMerge=(r.course.COURSE_ID==='quarry'||r.course.PLANNED_FORK)&&g.s===r.course.BRIDGE_SPLIT.end;
 if(!touch.inside||explicitMerge&&!p.routeLock){emit(r,'miss',p,{checkpoint:p.checkpoint,time});restore(r,p,'miss');return false;}
 if(p.loadout?.perfectLine&&Math.hypot(touch.lateral,touch.vertical)<=PERFECT_LINE_RADIUS+1e-8){
  const stamp=p.lap*r.gates.length+p.checkpoint;
  if(p.perfectGate!==stamp){
   p.perfectGate=stamp;
   const cap=p.loadout.boostSeconds, seconds=Math.min(1,(1-p.flight.boost)*cap);
   p.flight.boost=Math.min(1,p.flight.boost+1/cap);
   p.perfectLineAt=time;p.perfectLineCount=(p.perfectLineCount??0)+1;
   emit(r,'perfect-line',p,{checkpoint:p.checkpoint,lap:p.lap+1,time,seconds});
  }
 }
 if(!g.goal){
  emit(r,'checkpoint',p,{checkpoint:p.checkpoint,time,tolerance:touch.nominal===false});
  if(r.course.BRIDGE_SPLIT&&(explicitMerge||g.s>r.course.BRIDGE_SPLIT.end))p.routeLock=null;
  p.checkpoint++;p.safeS=g.s;p.safeProgress=g.s;p.qualifiedS=p.traceS=g.s;
  return true;
 }
 p.lap++;p.splits.push(time-p.lastLapTime);p.lastLapTime=time;
 p.bestLap=Math.min(...p.splits);
 emit(r,'lap',p,{lap:p.lap,time,lapTime:p.splits.at(-1),tolerance:touch.nominal===false});
 if(p.lap===(r.laps??LAPS)){
  p.finishTime=time;p.progress=r.length;finished.push(p);return false;
 }
 p.checkpoint=0;p.progress=0;p.safeS=p.safeProgress=p.qualifiedS=p.traceS=0;p.routeLock=null;
 return true;
}
function updateProgress(r,p,dt){
 const point=pos(p);
 let q=r.course.projectRace(point,p.checkpoint,p.routeLock||'auto');
 if(!p.routeLock){
  lockRoute(r,p,point,q.s);
  if(p.routeLock)q=r.course.projectRace(point,p.checkpoint,p.routeLock);
 }
 const g=r.gates[p.checkpoint], min=p.checkpoint?r.gates[p.checkpoint-1].s:0;
 const approach=Math.max(p.qualifiedS,p.traceS);
 // At the curved branch, a nearest-point projection can jump to the next
 // bend even though the pilot is still in a valid part of this one. Prefer
 // the physically reachable piece only inside its normal boundary/grace.
 if((r.course.COURSE_ID==='quarry'||r.course.PLANNED_FORK)&&p.routeLock&&g.s===r.course.BRIDGE_SPLIT.end&&q.s>approach+12){
  const local=r.course.projectRace(point,p.checkpoint,p.routeLock,{low:approach-17,high:approach+2.2});
  const normal=measure(point,local,local.normal)/Math.max(local.halfW,16);
  if(Math.max(Math.abs(local.lateral)/local.halfW,Math.abs(local.vertical)/local.halfH,Math.abs(normal))<=1.28)q=local;
 }
 const sx=Math.abs(q.lateral)/q.halfW, sy=Math.abs(q.vertical)/q.halfH;
 // The expected leg constrains projection. If its end is nearest, count the
 // forward error too, so a pilot cannot follow the infinite line past a miss.
 const longitudinal=measure(point,q,q.normal);
 const shortcut=p.started&&q.s>approach+12;
 const ratio=p.started?Math.max(sx,sy,Math.abs(longitudinal)/Math.max(q.halfW,16)):Math.max(sx,sy,Math.max(0,longitudinal)/18,Math.max(0,-longitudinal)/26);
 const start=!p.started?frameAt(r,0):null;
 p.projection=start?{...q,s:measure(point,start,start.normal)}:q;
 p.route=q.route;
 const side=sx>=sy?(q.lateral>=0?'right':'left'):(q.vertical>=0?'up':'down');
 if(ratio>1||shortcut){
  if(p.started){
   p.progress=p.safeProgress;
   // A continuous brush can travel with the track for all of its first 3s.
   // It earns no rank until re-entry, and a deep excursion breaks that trace.
   if(ratio<=1.28&&q.s<=approach+3.2)p.traceS=Math.max(approach,q.s);
  }
  if(p.recovery.mode!=='outside')emit(r,'outside',p,{side});
  p.outsideDebt+=dt;p.insideTime=0;
  const seconds=(p.recovery.mode==='outside'?p.recovery.seconds:0)+dt;
  const distance=Math.max(ratio-1,shortcut?.4:0,0);
  const grace=p.outsideDebt<OUTSIDE_GRACE-1e-8;
  const fade=clamp((p.outsideDebt-OUTSIDE_GRACE)/.75,0,1);
  const thrust=1-fade*(.12+.43*clamp(distance/1.25,0,1));
  Object.assign(p.recovery,{mode:'outside',seconds,side,distance,thrust,grace,reason:null});
  const severe=ratio>2.45&&seconds>=.35;
  const skipped=shortcut&&q.s>approach+45&&seconds>=.42;
  if(seconds>=OUTSIDE_LIMIT-1e-7||severe||skipped){
   restore(r,p,!p.started?'start':skipped?'shortcut':severe?'far':'outside');
  }
 }else{
  const mode=Math.max(sx,sy)>.82?'edge':'ok';
  if(p.recovery.mode==='outside')emit(r,'returned',p,{after:p.recovery.seconds});
  p.insideTime+=dt;
  if(p.insideTime>=.40)p.outsideDebt=0;
  Object.assign(p.recovery,{mode,seconds:0,side:mode==='edge'?side:null,reason:null,distance:0,thrust:1,grace:false});
  if(p.started){
   p.progress=mix(min,g.s,clamp(q.progress,0,.999999));
   p.safeS=q.s;p.safeProgress=p.progress;
   p.qualifiedS=Math.max(p.qualifiedS,p.safeS);
   p.traceS=p.qualifiedS;
  }else p.progress=p.projection.s;
 }
}
function raceTick(r,input){
 const from=r.elapsed,to=from+DT,finished=[],moves=[];
 const tickEventStart=r.events.length, atk=boostProfile(r);
 if(r.config.chase437)applyChase437(r,DT);
 const priorRanks=r.config.race26||r.config.race32||atk?r.pilots.map(p=>({rank:p.rank,progress:p.progress,lap:p.lap,started:p.started,finish:p.finishTime,restore:p.recovery.count,eject:!!p.combat?.ejectUntil})):null;
 if(r.config.race34)recordWake34(r);
 if(r.config.race26)for(const p of r.pilots){
  if(r.config.tournament40&&terminal40(p))continue;
  const was=p.slipstream?.strength??0;
  if(r.config.race34)stepWake34(r,p,DT);else stepSlipstream(r,p,DT);
  if(p.slipstream.strength>.01){
   p.raceStats.draftSeconds+=DT;
   if(was<=.01){p.raceStats.draftUses++;emit(r,'slipstream',p,{source:p.slipstream.leader,time:to});}
  }
 }
 const controls=r.pilots.map(p=>terminal40(p)?null:inputDriver(r,p,input));
 r.elapsed=to;
 const prev=r.pilots.map(p=>pos(p.flight));
 const finishFractions=r.pilots.map(()=>Infinity);
 const frozen=r.pilots.map(p=>!!p.combat?.ejectUntil);
 if(r.combat) for(const p of r.pilots){
  if(controls[p.index]&&!frozen[p.index])combatControls(r,p,controls[p.index],!p.index&&!r.cpuPlayer,input);
 }
 for(const p of r.pilots){
  if(!controls[p.index]||frozen[p.index])continue;
  const before=prev[p.index], c=controls[p.index];
  if(r.config.stage43){
   p.airSteer43=c.rawX41??c.x;
   if(p.flight.rollDuration>0||p.flight.slideDuration43>0)c.airLimit43=(at,dx,dz)=>airLimit43(r,p,at,dx,dz);
   c.blocked43=p.combat?.staggerUntil>from;
  }
  if(p.flight.flight41){
   c.stagger41=!!(p.combat?.staggerUntil>from);c.boostResolved41=true;
   if(r.config.lane445&&!p.index&&!r.cpuPlayer&&p.projection?.normal){
    const q=p.projection;
    c.courseYaw445=Math.atan2(q.normal.x,-q.normal.z);
   }
   if(!p.index&&c.stagger41)r.boostLatch=false;
   if(c.brake&&!c.curve41)c.curve41=courseManeuver41(r,p);
   c.boost=resolveBoost41(p.flight,c.boost,c.brake||c.stagger41);
  }
  if(r.config.race32)Object.assign(c,flightEffects32(r,p,c,DT));
  if(p.start39)c.accelFactor32=(c.accelFactor32??1)*(r.config.start41?launchFactor41:launchFactor39)(p,from,c.brake,e=>emit(r,'start-dash39',p,e));
  c.thrustScale=p.recovery.thrust*staggerThrust(p,from);
  const move=r.items?{p,a:before,b:null,lap:p.lap,qualifies:p.started&&from>=(p.itemProtectUntil??0)-1e-8,recoveries:p.recovery.count,s:p.projection.s}:null;
  if(c.brake&&r.items)cancelRing(p);
  const ring=r.items&&hasRing(p,from);
  advanceRaceFlight(p.flight,DT,{...c,chaseDiscount437:r.config.chase437?p.chase437:0,stage42:!!r.config.stage42,weatherBlocked42:(p.weatherRecovery42?.time??-Infinity)+(p.weatherRecovery42?.duration??0)>from,arcadeCombat:!!r.combat,arcadeHeatLegacy:!!r.config.combatLegacy,loadout:p.loadout,draftFactor:p.draftBlock40>from?1:p.slipstream?.factor??1,draftResponse34:r.config.race34&&!c.brake&&!(p.draftBlock40>from)?p.slipstream?.response34:1,draftEnergy34:r.config.race34&&!c.brake&&!(p.draftBlock40>from)?p.slipstream?.energy34:1,heavyTune:!!r.config.race26,attackFactor:atk?attackBoostFactor(p,from,c.brake,priorRanks[p.id]):1,ringMultiplier:ring?RING_MULTIPLIER:1,ringCap:ring?ITEM_SPEED_CAP:Infinity,gyro32:r.config.race32&&p.loadout.supportKind==='gyro'});
  if(p.flight.flight41){
   if(p.flight.pitchEvent41){raceCommandAbility32(r,p,p.flight.pitchEvent41);p.flight.pitchEvent41=null;}
   if(p.flight.justDrift41){emit(r,'just-drift41',p,{...p.flight.justDrift41,time:to});p.flight.justDrift41=null;}
  }
  if(r.course.WEATHER_ZONES){const w=(r.course.STAGE42?stormResponse42:stormResponse39)(r,p,from,to,DT);if(w){const {type,...details}=w;emit(r,type,p,details);}}sync(p);
  if(p.raceStats)p.raceStats.bestSpeed=Math.max(p.raceStats.bestSpeed,p.kph);
  if(move?.qualifies){move.b=pos(p.flight);moves.push(move);}
  if(!p.index&&p.flight.boost<=0)r.boostLatch=false;
  if(!r.combat){
   const hit=r.course.SOLID_SCENERY?r.obstacles?.(before,p):false;
   if(hit===true||Number.isFinite(hit))restore(r,p,'terrain');
   else if(crossGate(r,p,before,pos(p.flight),from,to,finished))updateProgress(r,p,DT);
  }else if(p.lap===(r.laps??LAPS)-1&&p.started&&r.gates[p.checkpoint]?.goal&&Math.max(p.traceS,p.qualifiedS)>=r.length-30){
   const touch=r.course.sweptRaceGate(r.gates[p.checkpoint],before,pos(p.flight));
   if(touch?.inside)finishFractions[p.index]=touch.fraction;
  }
 }
 if(r.combat){
  updateCombat(r,prev,controls,finishFractions,p=>{
   if(r.items){cancelRing(p);p.itemIntent=null;p.itemProtectUntil=r.elapsed+.25;}
   const gate=r.gates[p.checkpoint], min=p.checkpoint?r.gates[p.checkpoint-1].s:0;
   resetSlipstream(p);if(r.config.race34)resetWake34(p);p.pursuit=null;clearFlightAbility32(p,r.elapsed);
   const src=clamp(p.safeS,min+1,gate.s-8);
   setPose(p,frameAt(r,src,p.routeLock||p.profile.route),0,0,270);sync(p);
   p.projection=r.course.projectRace(pos(p),p.checkpoint,p.routeLock||'auto');
   p.safeS=p.traceS=p.qualifiedS=p.projection.s;
   p.safeProgress=p.progress=p.safeS;
   p.recovery=emptyRecovery(p.recovery.count);p.outsideDebt=0;p.insideTime=1;
  });
  for(const p of r.pilots)if(controls[p.index]&&!frozen[p.index]&&!p.combat.ejectUntil){
   if(r.course.SOLID_SCENERY&&Math.abs((p.combat?.wallAt??0)-(to+1))<1e-8)restore(r,p,'terrain');
   else if(crossGate(r,p,prev[p.index],pos(p.flight),from,to,finished))updateProgress(r,p,DT);
  }
 }
 if(r.config.flight41)for(const p of r.pilots){
  if(p.combat?.ejectUntil){interruptDrift41(p.flight,'eject');stopAir43(p.flight);}
  if(p.combat?.staggerUntil>to)interruptDrift41(p.flight,'impact');
 }
 if(r.items)settleRaceItems(r,moves,from,to);
 if(r.combat){
  updateCombatOvertakes(r);
  if(atk)settleAttackBoost31(r,priorRanks,tickEventStart,controls);
  if(r.events.some(e=>e.type==='overtake'&&e.pilot===0))r.pilots[0].combat.overtakeAt=r.elapsed;
 }
 if(r.config.race32)collectFlightEvents32(r,tickEventStart,priorRanks);
 if(r.config.balance31?.frame440){
  for(const p of r.pilots){
   // This HUD-only query is local and throttled; CPU still uses its own existing observer.
   if(p.index===0&&p.loadout.packId==='kiwi'&&r.course.WEATHER_ZONES&&to>=(p.frameWarningNext440??0)){
    p.frameWarningNext440=to+.12;
    const e=fieldWarning42(r.course,p,to);
    p.frameWarning440=!!(e?.pulse?.echo||e?.shutter?.echo);
   }
   syncFrameAbility440(r,p,controls[p.index]);
  }
 }
 markTournamentStalls40(r);
 if(r.config.flight41)for(const p of r.pilots)if(p.dnf)interruptDrift41(p.flight,'finish');
 rank(r);
 if(priorRanks&&r.config.race26)for(const p of r.pilots){
  const old=priorRanks[p.id];
  if((r.config.tournament40&&terminal40(p))||p.rank>=old.rank||!old.started||old.finish!==null||old.eject||p.combat?.ejectUntil||p.lap!==old.lap||p.recovery.count!==old.restore||p.recovery.mode==='outside')continue;
  for(const q of r.pilots){
   const before=priorRanks[q.id];
   if(q===p||!before.started||before.finish!==null||terminal40(q)||before.eject||q.combat?.ejectUntil||p.lap!==q.lap||q.lap!==before.lap||q.recovery.count!==before.restore||q.recovery.mode==='outside'||
      p.routeLock&&q.routeLock&&p.routeLock!==q.routeLock)continue;
   if(before.rank<old.rank&&p.rank<q.rank&&Math.abs(p.progress-q.progress)<3&&p.progress>old.progress+.03&&q.progress>before.progress+.02&&to-(p.passStamp.get(q.id)??-10)>1.25){
    p.raceStats.passes++;p.passStamp.set(q.id,to);
    if(r.config.race34){
     const side=Math.sign((q.x-p.x)*Math.cos(p.yaw)+(q.z-p.z)*Math.sin(p.yaw))||1;
     const targetSide=Math.sign((p.x-q.x)*Math.cos(q.yaw)+(p.z-q.z)*Math.sin(q.yaw))||-side;
     const info={source:p.id,target:q.id,side,targetSide,time:to,x:q.x,y:q.y,z:q.z};
     q.lastLost34=info;
     if(Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<16)emit(r,'race-pass34',p,info);
    }
   }
  }
 }
 if(priorRanks)for(const e of (r.config.race32?r.events.slice(tickEventStart):r.events)){
  if(!['perfect-line','dodge','heavy-impact','ability32'].includes(e.type))continue;
  const pilot=r.pilots[e.type==='heavy-impact'?e.source:e.pilot];
  if(pilot?.raceStats)pilot.raceStats.abilityUses++;
 }
 for(const p of finished.sort((a,b)=>a.rank-b.rank)){if(p.flight.flight41)interruptDrift41(p.flight,'finish');stopAir43(p.flight);if(r.config.race32){clearFlightAbility32(p,r.elapsed);if(p.attackBoost31)p.attackBoost31.until=0;}emit(r,'finish',p,{rank:p.rank,time:p.finishTime,bestLap:p.bestLap});}
 if(r.config.tournament40){
  if(!r.playerDone&&terminal40(r.pilots[0])){
   const p=r.pilots[0];
   r.playerDone=true;r.boostLatch=false;
   p.flight.fire=p.flight.wasFire=p.flight.boostRequest=p.flight.boosting=false;
   p.flight.reserve42=p.flight.reserveSpend42=p.flight.vector42=0;
   emit(r,'player-settled40',p,{rank:p.dnf?null:p.rank,time:p.finishTime,reason:p.dnfReason??null});
  }
  if(r.pilots.every(terminal40)){
   r.allFinished=true;r.phase='finished';clearHazards36(r);
   emit(r,'race-settled40',null,{time:r.elapsed});
  }
 }else{
  if(r.pilots[0].finishTime!==null){r.phase='finished';clearHazards36(r);}
  if(r.pilots.every(p=>p.finishTime!==null))r.allFinished=true;
 }
}
export function advanceRace(r,dt,input={}){
 r.events=[];
 if(r.combat&&!r.playerDone&&input.sub&&r.phase==='race')r.combat.subQueued=true;
 if(r.combat&&!r.playerDone&&input.fire&&r.phase==='race')r.combat.mainQueued=true;
 r.acc+=clamp(Number(dt)||0,0,.25);
 while(r.acc+1e-9>=DT&&!r.allFinished){
  r.acc-=DT;
  if(r.phase==='countdown'){
   r.countdown=Math.max(0,r.countdown-DT);
   if(r.countdown<1e-8){r.countdown=0;r.phase='race';emit(r,'go',null,{time:0});if(r.config.start41&&input.presentGo41){r.acc=0;break;}}
   continue;
  }
  if(r.combat){
   raceTick(r,{...input,fire:!!input.fire||!!r.combat.mainQueued,sub:!!r.combat.subQueued});
   r.combat.mainQueued=false;
   r.combat.subQueued=false;
  }else raceTick(r,input);
 }
 return r.events;
}


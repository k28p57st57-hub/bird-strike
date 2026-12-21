import {F440,frame440,clearFrame440} from './frame-ability-440.mjs';
// Sport-fiction flight traits; no change to course geometry or control bindings.
import {ROSTER32} from './loadouts-25.mjs';
import {PURSUIT33,offerPursuit33,stepPursuit33,debitPursuit33} from './pursuit-33.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GRID_STYLE32=[
 ['axel','falcon',27,'balanced',0,.02,.66],['sena','swallow',19,'inside',-.23,.08,.78],['bruno','ostrich',72,'balanced',.20,-.05,.84],
 ['rave','vulture',31,'outside',.29,.04,.67],['mint','hummingbird',5,'inside',-.38,.09,.68],['glenn','albatross',46,'balanced',.08,.01,.83],
 ['dorothy','pelican',7,'outside',.26,-.03,.89],['victor','eagle',38,'outside',.37,.23,.80],['kai','kingfisher',41,'dive',-.06,-.33,.73],
 ['luca','swift',10,'balanced',.15,.03,.83],['rocca','woodpecker',61,'inside',-.16,.05,.76],['noel','owl',64,'inside',-.28,-.07,.66]
];
export const ENTRANTS32=Object.freeze(ROSTER32.map((row,i)=>Object.freeze([row.pilot,row.frame,...GRID_STYLE32[i].slice(2)])));
export function entrantPlan32(id,seed,count=8){
 const own=ENTRANTS32.find(x=>x[0]===id)??ENTRANTS32[0], initially=ENTRANTS32.filter(x=>x!==own);
 const start=((Math.trunc(seed)-1)%initially.length+initially.length)%initially.length;
 return [own,...Array.from({length:count-1},(_,j)=>initially[(start+j*3)%initially.length])];
}
export function entrantProfile32(row,index){
 const [pilotId,packId,number,style,lane,height,look]=row;
 return {id:index,pilotId,packId,number,style,lane,height,look,route:index%3===1?'inner':'outer'};
}
export function newFlightAbility32(){return {quick:[],encoreReady:0,encoreUntil:0,glide:0,low:0,skimUntil:0,
 skimBoostUntil:0,brake:0,hoverUntil:0,hoverReady:0,dive:0,fallUntil:0,fallReady:0,straight:0,
 attackAt:0,fireHold:0,nonstop:false,scavenger:false,glideOn:false,hijackReady:0,approachUntil:0,approachTarget:null,approachSpent:0};}
export function clearFlightAbility32(p,now=0){if(p.abilities32){const a=newFlightAbility32();a.attackAt=now;p.abilities32=a;}clearFrame440(p);}
export function noteAbility32(r,p,name,time=r.elapsed){r.events.push({type:'ability32',ability:name,pilot:p.id,time});}
export function raceCommandAbility32(r,p,action){
 const a=p.abilities32;if(!a||!['up','down'].includes(action))return;
 const t=r.elapsed;
 if(p.loadout.pilotId==='mint'){
  const previous=a.quick[0];
  if(previous&&previous.kind!==action&&t-previous.t<=2+1e-8&&t>=a.encoreReady){
   a.encoreUntil=t+1;a.encoreReady=t+5;a.quick=[];noteAbility32(r,p,'encore');
  }else a.quick=[{kind:action,t}];
 }
 if(p.loadout.pilotId==='kai'&&action==='up'&&a.skimUntil>t){
  a.skimUntil=0;a.low=0;a.skimBoostUntil=t+.62;noteAbility32(r,p,'waterskim');
 }
}
const blocked=(r,p,q)=>{const hit=(r.obstacles??r.combat?.obstacles)?.(p,q);return hit!==false&&hit!=null;};
const alive=p=>p&&!p.combat?.ejectUntil&&p.finishTime==null&&!p.dnf;
const forward=(p,q)=>(q.x-p.x)*Math.sin(p.yaw)-(q.z-p.z)*Math.cos(p.yaw)>.05;
const clampBoost=(s,b)=>{s.boost=clamp(s.boost+b,0,1);};
export function flightEffects32(r,p,c,dt){
 const a=p.abilities32;if(!a)return null;
 const t=r.elapsed,l=p.loadout,s=p.flight,q=p.projection,pid=l.pilotId,f=l.packId??l.craftId,e=l.engineKind;
 let accel=1, speed=1, steer=1, boostCost=1, climb=1, forward440=1, pivot440=false, window440=false;
 const v440=frame440(p), can440=(!v440||p.started&&p.recovery.mode!=='outside'&&!(p.combat?.staggerUntil>t)&&!p.combat?.ejectUntil);
 const frameAccel=n=>{if(v440)forward440*=n;else accel*=n;};
 if(c.brake)a.brake+=dt;else{
  if(f==='hummingbird'&&can440&&a.brake>=.3-1e-8&&t>=a.hoverReady){a.hoverUntil=t+(v440?F440.hover[0]:.65);a.hoverReady=t+4;noteAbility32(r,p,'hoverstep');}
  a.brake=0;
 }
 if(a.encoreUntil>t&&Math.abs(c.x)>=.09)steer*=1.15;
 if(a.hoverUntil>t&&!c.brake&&can440)frameAccel(v440?1.22:1.25);
 if(pid==='kai'&&p.started&&p.recovery.mode!=='outside'){
  if(q.vertical<=-.6*q.halfH){a.low+=dt;if(a.low>=1-1e-8)a.skimUntil=t+3;}
  else a.low=0;
 }
 if(a.skimBoostUntil>t)climb=0;
 const healthy=p.started&&p.recovery.mode!=='outside'&&!(p.combat?.staggerUntil>t)&&!c.brake;
 if(f==='albatross'){
  if(healthy&&Math.abs(s.velocityPitch)<.12&&!c.boost&&!s.boosting&&Math.abs(c.y??0)<.25)a.glide+=dt;else a.glide=0;
  if(a.glide>=(v440?F440.glide:2)){
   clampBoost(s,(v440?.27:.20)*dt/l.boostSeconds);
   if(!a.glideOn){a.glideOn=true;noteAbility32(r,p,'glide');}
  }else a.glideOn=false;
 }
 if(f==='swift'){
  if(healthy&&Math.abs(c.x??0)<.18&&Math.abs(s.bank??0)<.15)a.straight=Math.min(6,a.straight+dt);else a.straight=0;
  speed*=1+.01*Math.floor((a.straight+1e-7)/2);
 }
 if(f==='vulture'&&p.combat){
  const q=r.pilots[p.combat.target];
  const valid=alive(q)&&p.combat.target!=null&&q.combat?.load/Math.max(1,q.combat.maxLoad??q.loadout.toughness)>=(v440?.65:.7)&&can440&&forward(p,q)&&!blocked(r,p,q);
  if(valid){speed*=1.06;frameAccel(v440?1.12:1.10);if(!a.scavenger)noteAbility32(r,p,'scavenger');}
  a.scavenger=!!valid;
 }
 if(pid==='luca'){
  const quiet=p.started&&t-Math.max(a.attackAt,p.combat?.hitAt??-Infinity)>=4;
  if(quiet){boostCost*=.90;if(!a.nonstop)noteAbility32(r,p,'nonstop');}
  a.nonstop=quiet;
 }
 const stable=healthy&&Math.abs(c.x??0)<.16&&Math.abs(c.y??0)<.22&&Math.abs(s.velocityPitch)<.15&&s.rollDuration<=0&&!s.slideDuration43&&t-(p.combat?.hitAt??-Infinity)>.25;
 if(f==='crane')a.static40=stable?(a.static40??0)+dt:0;
 if(f==='peacock'){
  if((r.config.stage43||!p.index&&!r.cpuPlayer)&&a.roll40&&s.rollDuration<=0&&t>=(a.fanCD40??0)&&healthy&&(a.rollHit40??-Infinity)===(p.combat?.hitAt??-Infinity)){
   a.fan40=t+(v440?F440.fan[0]:.7);a.fanCD40=t+(v440?F440.fan[1]:4);noteAbility32(r,p,'fan40');
  }
  a.roll40=s.rollDuration>0;if(a.roll40&&!a.rollMarked40)a.rollHit40=p.combat?.hitAt??-Infinity;a.rollMarked40=a.roll40;
  if(healthy&&t<a.fan40)steer*=1.18;
 }
 const boosting=!!c.boost&&!c.brake&&s.boost>0;
 if(f==='frigate'){
  if(!boosting&&a.boostTime40>=1.2&&stable&&t>=(a.cruiseCD40??0)){a.cruise40=t+(v440?F440.cruise[0]:.7);a.cruiseCD40=t+8;noteAbility32(r,p,'cruise40');}
  if(!stable||boosting)a.cruise40=0;
  a.boostTime40=boosting?(a.boostTime40??0)+dt:0;
 }
 if(f==='gyr'){
  const square=healthy&&Math.abs(c.x??0)<.20&&Math.abs(s.velocityPitch)<.055&&s.kph>=l.speed*.85;
  if(square){a.foldClock441=(a.foldClock441??0)+dt;if(a.foldClock441>=.7)a.foldArmed441=true;}
  else a.foldClock441=0;
  if(!healthy||Math.abs(c.x??0)>.30||Math.abs(s.velocityPitch)>.40||s.velocityPitch<-.15){a.foldArmed441=false;a.foldUntil441=0;}
  if(a.foldArmed441&&s.velocityPitch>=.060&&s.velocityPitch<.40){a.foldArmed441=false;a.foldUntil441=t+(v440?F440.fold:1.6);noteAbility32(r,p,'fold441');}
  if(a.foldUntil441>t&&s.velocityPitch>0)climb*=v440?.60:.65;
 }
 if((f==='avocet'||l.subKind==='sidecar')&&s.slideDuration43>0){s.slideWas441=t;s.lastSlide441=s.slideSign43;}
 else if(f==='avocet'&&t-(s.slideWas441??-Infinity)<.35&&Math.sign(c.x)===s.lastSlide441&&Math.abs(c.x)>.16&&a.pivotSpent441!==s.slideWas441){
  a.pivotSpent441=s.slideWas441;a.pivotTurn441=t+(v440?F440.avocet:.55);noteAbility32(r,p,'finturn441');
 }
 if(a.pivotTurn441>t){if(!healthy||Math.sign(c.x)===-s.lastSlide441)a.pivotTurn441=0;else if(Math.abs(c.x)>.10){steer*=1.21;pivot440=true;}}
 if(e==='longtail'){
  if(!boosting&&a.tailCharge441>=.4&&!c.brake&&healthy)a.tailUntil441=t+.65;
  a.tailCharge441=boosting?(a.tailCharge441??0)+dt:0;
  if(boosting||!healthy||Math.abs(c.x)>.26)a.tailUntil441=0;
 }
 if(e==='pivot'){
  if(c.brake)a.brakeFrom441??=s.kph;
  else if(a.brakeFrom441!=null){if(a.brakeFrom441-s.kph>=l.speed*.095&&t>(a.pivotReuse441??0))a.pivotReady441=t+.5;a.brakeFrom441=null;}
  if(boosting&&!a.pivotWas441&&a.pivotReady441>t){a.pivotPulse441=t+.35;a.pivotReady441=0;a.pivotReuse441=t+2;}
  a.pivotWas441=boosting;
  if(boosting&&a.pivotPulse441>t)accel*=1.17;
 }
 if(e==='tugboat'&&s.kph<l.speed*.52)accel*=1+.14*clamp((l.gearMass/l.payload-.60)/.40,0,1);
 if(e==='trim'&&stable)boostCost*=.92;
 if(e==='ramair'){
  if(s.kph<l.speed*.8)accel*=.94;
  if(boosting&&!a.boosting40)a.ram40=s.kph>=l.speed*.8;
  if(boosting&&a.ram40)boostCost*=.9;
  a.boosting40=boosting;
 }
 if(l.supportKind==='sealduct'&&boosting)boostCost*=1.05;
 if(c.brake&&l.supportKind==='turnbrace')steer*=1.10;
 if(p.combat?.anchorUntil40>t)steer*=.88;
 // Expansion effects, isolated to new equipment IDs.
 if(f==='rosefinch'){
  const sliding=s.slideDuration43>0;
  if(a.slide438&&!sliding&&healthy&&t>=(a.frameReady438??0)){a.frameUntil438=t+(v440?F440.slide[0]:.65);a.frameReady438=t+4;}
  a.slide438=sliding;if(healthy&&a.frameUntil438>t&&(!v440||!boosting)){frameAccel(1.12);window440=true;}
 }
 if(f==='archaeopteryx'){
  if(boosting&&!a.preBoost438&&(a.quiet438??0)>=3&&can440)a.frameUntil438=t+(v440?F440.quiet[0]:.8);
  if(v440&&!boosting)a.frameUntil438=0;
  a.quiet438=boosting?0:(a.quiet438??0)+dt;a.preBoost438=boosting;
  if(boosting&&a.frameUntil438>t&&can440)boostCost*=.86;
 }
 if(f==='ribbontail'){
  const turning=Math.abs(c.x??0)>.58&&healthy;
  if(!turning&&Math.abs(c.x??0)<.2&&healthy&&(a.turn438??0)>=.6&&t>=(a.frameReady438??0)){a.frameUntil438=t+(v440?F440.tail[0]:.5);a.frameReady438=t+5;}
  a.turn438=turning?(a.turn438??0)+dt:0;
  if(healthy&&a.frameUntil438>t){frameAccel(1.10);window440=true;}
 }
 if(e==='sapiens'){
  const hit=p.combat?.hitAt??-Infinity;
  if(hit!==a.lastHit438&&Number.isFinite(hit)&&['main','sub','contact','pulse','mine'].includes(p.combat?.impactKind)&&t-hit<.2&&t>=(a.engineReady438??0)){
   a.engineUntil438=t+3;a.engineReady438=t+6;
  }
  a.lastHit438=hit;
  if(!c.brake&&a.engineUntil438>t)accel*=1.20;
 }
 if(e==='arabesque'&&s.kph>=l.speed*.55&&s.kph<l.speed*.80)accel*=1.11;
 if(e==='amber'){
  a.engineBurn438=boosting?(a.engineBurn438??0)+dt:0;
  if(a.engineBurn438>=2)boostCost*=.92;
 }
 if(e==='campus')accel*=boosting?.96:1.04;
 if(l.supportKind==='sylphide'){
  const rolling=s.rollDuration>0;
  if(a.supportRoll438&&!rolling&&healthy)a.supportUntil438=t+1;
  a.supportRoll438=rolling;
 }
 if(l.supportKind==='satin'){
  if(a.supportBoost438&&!boosting&&healthy)a.supportUntil438=t+1;
  if(boosting)a.supportUntil438=0;
  a.supportBoost438=boosting;
 }
 if(e==='grim')accel*=s.kph>=l.speed*.8?1.15:.95;
 if(e==='spark'&&s.kph<l.speed*.6)accel*=1.18;
 if(e==='cruiser'){boostCost*=.88;if(s.kph<l.speed)accel*=.95;}
 if(e==='mammoth')accel*=1+Math.min(f==='pelican'?.12:.15,.15*l.gearMass/40);
 if(e==='atlas')climb*=.70;
 if(e==='fallline'){
  if(!c.brake&&s.velocityPitch<-.52)a.dive+=dt;
  else if(a.dive>.22&&s.velocityPitch>-.25&&t>=a.fallReady){a.fallUntil=t+.8;a.fallReady=t+4;a.dive=0;noteAbility32(r,p,'fallline');}
  else if(c.brake||s.velocityPitch>-.25)a.dive=0;
  if(a.fallUntil>t)accel*=1.15;
 }
 if(e==='ratchet'){a.fireHold=c.fire&&!s.overheat?a.fireHold+dt:0;if(a.fireHold>=1-1e-8&&s.kph<l.speed)accel*=1.08;}
 if(r.config.race34&&r.config.reward34!=='legacy'){
  a.pursuitActive33=false;
 }else if(r.config.race33){
  if(r.config.pursuit33!==false&&stepPursuit33(r,p,c,dt)){accel*=PURSUIT33.accel;speed*=PURSUIT33.speed;}
 }else if(r.config.approach32&&a.approachUntil>t&&!c.brake){
  const target=r.pilots[a.approachTarget];
  if(alive(target)&&forward(p,target)&&!blocked(r,p,target)&&p.progress<target.progress){
   a.approachSpent+=dt;accel*=1.08;
  }else a.approachUntil=0;
 }else if(c.brake)a.approachUntil=0;
 return {...(v440?{frameForward440:Math.min(1.23,forward440),frameCruise440:t<a.cruise40,framePivot440:pivot440,frameWindow440:window440}:{}),accelFactor32:clamp(accel,.65,1.30),speedFactor32:clamp(speed,1,1.075),steerFactor32:steer,boostCost32:clamp(boostCost,.78,1.05),climbFactor32:climb,cruise40:t<a.cruise40||t<a.tailUntil441,rollEfficiency40:e==='iris',vane40:e==='widevane',torque40:e==='torquevane'&&!!c.brake};
}
export function collectFlightEvents32(r,start,previous){
 const t=r.elapsed, events=r.events.slice(start);
 const last=r.staggers32??=(new Map()), killed=new Set(events.filter(e=>e.type==='eject').map(e=>e.target));
 for(const e of events){
  const p=r.pilots[e.pilot],src=r.pilots[e.source], q=r.pilots[e.target];
  if((e.type==='fire'||e.type==='sub-fire'&&!['flashpulse','ramshield','smoketail','ghost'].includes(e.kind))&&src?.abilities32)src.abilities32.attackAt=t;
  if(e.type==='eject'||e.type==='recovery'||e.type==='respawn'){last.delete(e.target??e.pilot);if(p)clearFlightAbility32(p,t);}
  if(e.type==='stagger'&&!killed.has(e.target)&&src?.abilities32){
   last.set(e.target,{source:e.source,time:t,epoch:q.combat?.pursuitEpoch});
   if((!r.config.race34||r.config.reward34==='legacy')&&r.config.race33&&r.config.pursuit33!==false)offerPursuit33(r,src,q,previous);
   if(!r.config.race33&&r.config.approach32&&q&&previous[e.source]?.progress<previous[e.target]?.progress&&!src.attackBoost31?.until){
    const a=src.abilities32;
    if(t>=(a.approachReady??0)){a.approachSpent=0;a.approachUntil=t+1;a.approachReady=t+3;a.approachTarget=e.target;}
   }
  }
  if(e.type==='attack-boost'&&e.reason==='pass'&&r.config.race33&&p)debitPursuit33(r,p,e);
  if(e.type==='attack-boost'&&e.reason==='pass'&&p?.abilities32&&!r.config.race33&&r.config.approach32){
   const a=p.abilities32;if(a.approachTarget===e.target&&a.approachSpent>0&&p.attackBoost31){
    p.attackBoost31.until=t+Math.max(0, .8-.40*a.approachSpent);e.until=p.attackBoost31.until;a.approachUntil=0;
   }
  }
  if(e.type==='item'&&p?.abilities32&&p.loadout.pilotId==='dorothy'&&p.combat?.load>0){
   p.combat.load=Math.max(0,p.combat.load-p.loadout.toughness*.04);noteAbility32(r,p,'mechanic');
  }
 }
 for(const p of r.pilots){
  const a=p.abilities32,b=previous[p.id];if(!a||p.loadout.pilotId!=='rave'||!alive(p)||!b?.started||b.lap!==p.lap||b.restore!==p.recovery.count||p.recovery.mode==='outside'||b.eject||a.hijackReady>t)continue;
  for(const [id,breakage] of last){
   if(t-breakage.time>3||breakage.source===p.id||events.some(e=>e.type==='attack-boost'&&e.pilot===p.id&&e.reason==='pass'&&e.target===id))continue;
   const q=r.pilots[id],old=previous[id];if(!alive(q)||q.id===p.id||!old?.started||old.eject||q.lap!==p.lap||q.lap!==old.lap||q.recovery.count!==old.restore||q.recovery.mode==='outside'||q.combat?.pursuitEpoch!==breakage.epoch)continue;
   if(p.routeLock&&q.routeLock&&p.routeLock!==q.routeLock)continue;
   if(b.progress<=old.progress&&p.progress>q.progress&&p.progress-q.progress<4){
    clampBoost(p.flight,.6/p.loadout.boostSeconds);a.hijackReady=t+5;noteAbility32(r,p,'hyenapass');break;
   }
  }
 }
 for(const [id,br] of last)if(t-br.time>3)last.delete(id);
}

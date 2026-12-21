// Local, symmetric arcade airflow and facility machinery. All motion and
// warning displays resolve from the shared race clock, never player rank.
const C=(x,a,b)=>Math.max(a,Math.min(b,x));
const E=t=>(t=C(t,0,1),t*t*(3-2*t));
const mix=(a,b,t)=>a+(b-a)*t;
function sharedClock(p,t){
 const schedule=(Number.isFinite(t)?t:0)+(p.offset??0),cycle=Math.floor(schedule/p.period),phaseTime=schedule-cycle*p.period;
 const phase=phaseTime<p.warning?'warning':phaseTime<p.warning+p.active?'active':'clear';
 return {phase,cycle,phaseTime,untilChange:phase==='warning'?p.warning-phaseTime:phase==='active'?p.warning+p.active-phaseTime:p.period-phaseTime};
}
const cycleSide=(p,cycle)=>(p.side??1)*(p.alternate42&&Math.abs(cycle%2)===1?-1:1);
function shutterAt(course,p,t){
 const clock=sharedClock(p,t),f=course.sampleRace((p.start+p.end)*.5),side=cycleSide(p,clock.cycle);
 const clear=p.clearance??.55,active=p.active,station=(clock.phaseTime-p.warning),inTime=Math.min(.69,active*.32);
 const extension=clock.phase==='active'?E(station/inTime)*E((active-station)/inTime):0;
 const inner=side*mix(f.halfW+clear,p.inner??f.halfW*.15,extension),width=p.width??(p.halfW??13)*2;
 const a=side>0?inner:inner-width,b=side>0?inner+width:inner;
 return {...p,...clock,center:(a+b)/2,minX:a,maxX:b,floor:p.floor??-f.halfH+.28,ceiling:p.ceiling??3,
  side,extension,positionS:f.s,width,guideHalfW:f.halfW};
}
export function weatherVisual39(course,t){
 const z=course?.WEATHER_ZONES;if(!z)return null;
 return {wind:z.wind,breeze:z.breeze,pulse:z.pulse&&{...z.pulse,...sharedClock(z.pulse,t)},shutter:z.shutter&&shutterAt(course,z.shutter,t)};
}
const inInterval=(z,s)=>z&&s>=z.start&&s<=z.end;
function windAt(zone,s,lateral,vert){
 if(!inInterval(zone,s))return 0;
 const span=zone.end-zone.start,margin=Math.min(19,span*.24),across=E((zone.halfW-Math.abs(lateral-zone.center))/10);
 // A high bypass is a real low-wind option, not just a marker.
 const height=1-(zone.strength>=10?.71:.24)*E((vert-5)/14);
 return zone.strength*zone.dir*E((s-zone.start)/margin)*E((zone.end-s)/margin)*across*height;
}
const capWind=(w,half,x)=>w>=0?Math.min(w,Math.max(0,half*.92-x)):Math.max(w,Math.min(0,-half*.92-x));
const kt=p=>({mass:(p.loadout?.mass??130),balance:(p.loadout?.pilot?.balance??3)});
const projection=(f,q,o)=>(f.x-q.x)*o.x+(f.y-q.y)*o.y+(f.z-q.z)*o.z;
function bump(p,t,kind,sign,impact,load,recovery){
 const f=p.flight;
 const initial=f.kph, loadBefore=p.combat?.load??0;
 f.kph=Math.max(0,initial*(1-impact));
 if(recovery)p.weatherRecovery42={time:t,duration:recovery,loss:impact,initial,kind};
 // Brake induced by a field is distinct from a forced stagger/ejection.
 // Steering and throttle remain playable even while full speed builds back.
 if(p.combat){
  const c=p.combat,limit=c.maxLoad??p.loadout?.toughness??750;
  c.load=Math.max(c.load??0,Math.min(limit-1,(c.load??0)+limit*load));
 }
 // A small actual bank disturbance, after normal steering and before
 // sweep resolution; neither camera nor input is forced.
 const length=recovery??.33;
 p.weatherBank40=sign*(kind==='shutter'?.24:.17);
 p.weatherBankUntil40=t+length;p.weatherBankDuration42=length;
 return {speedLoss:initial-f.kph,loadAdded:(p.combat?.load??0)-loadBefore,kind,where:{x:f.x,y:f.y+.67,z:f.z}};
}
function solveShutterSweep(course,old,current,q,f,oldS,newS){
 if(!current||current.phase!=='active'&&old?.phase!=='active')return false;
 if(newS<current.start||oldS>current.end)return false;
 const travel=Math.max(1e-9,newS-oldS),a=C((current.start-oldS)/travel,0,1),b=C((current.end-oldS)/travel,0,1);
 const K=course.sampleRace(current.positionS),from={
  x:q.x+q.right.x*q.lateral+q.up.x*q.vertical,y:q.y+q.right.y*q.lateral+q.up.y*q.vertical,z:q.z+q.right.z*q.lateral+q.up.z*q.vertical,
 },x0=projection(from,K,K.right),y0=projection(from,K,K.up);
 const x1=projection(f,K,K.right),y1=projection(f,K,K.up);
 // Slab intersection for player center minus moving box center; visual
 // retraction and collision use exactly the same interpolated slab.
 const center0=old?.center??current.center, center1=current.center;
 let lo=a,hi=b;
 for(const [u,w,m,h] of [[x0-center0,x1-center1,-current.width*.5,current.width*.5],[y0,y1,current.floor,current.ceiling]]){
  const d=w-u;
  if(Math.abs(d)<1e-7){if(u<m||u>h)return false;continue;}
  const t0=(m-u)/d,t1=(h-u)/d;
  lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));
  if(lo>hi)return false;
 }
 return lo<=hi;
}
export function stormResponse39(r,p,from,to,dt){
 const z=r.course?.WEATHER_ZONES,q=p.projection,f=p.flight;
 if(!z||!q||!f||!p.started||p.finishTime!==null||p.recovery?.mode==='outside')return null;
 const recovery=p.weatherRecovery42;
 if(recovery){
  const k=C((to-recovery.time)/recovery.duration,0,1);
  if(k===1)p.weatherRecovery42=null;
  else f.kph=Math.min(f.kph,recovery.initial*(1-recovery.loss*(1-E(k))));
 }
 const s=q.s,lat=q.lateral,vert=q.vertical,{mass,balance}=kt(p);
 const strength=windAt(z.wind,s,lat,vert)+windAt(z.breeze,s,lat,vert);
 const target=strength*C(1.10-(mass-100)*.0048-(balance-3)*.053,.55,1.18);
 let drift=p.windVelocity39??0;
 drift+=(target-drift)*(1-Math.exp(-dt*(target?3.1:6.1)));
 if(Math.abs(drift)<.01)drift=0;
 const along=C(projection(f,q,q.normal),0,2.4);
 if(drift){
  const future=r.course.sampleRace(s+along),moving=projection(f,q,q.right),projected=projection(f,future,future.right);
  const amount=capWind(drift*dt,Math.min(q.halfW,future.halfW),drift>0?Math.max(moving,projected):Math.min(moving,projected));
  f.x+=q.right.x*amount;f.z+=q.right.z*amount;
 }
 p.windVelocity39=drift;
 // This is machine body motion, not camera roll or steering.
 const interference=to<(p.weatherBankUntil40??0)?(p.weatherBank40??0)*C((p.weatherBankUntil40-to)/(p.weatherBankDuration42??.33),0,1):0;
 if('bank' in f)f.bank+=C(drift*.010+interference,-.18,.18)*Math.min(1,dt*31);
 let event=null;
 if(z.pulse&&s>=z.pulse.start-2.4&&s<=z.pulse.end){
  const zone=z.pulse,pulse=sharedClock(zone,to),side=lat>=zone.center?1:-1;
  const next=r.course.sampleRace(s+along),x=projection(f,next,next.right),y=projection(f,next,next.up);
  // Fixed-step swept check covers entering just as the field activates,
  // without turning either open side or the high bypass into a false hit.
  const intersects=inInterval(zone,s)&&Math.abs(lat-zone.center)<=zone.halfW&&vert<=(zone.ceiling??3)&&vert>=-q.halfH
    ||inInterval(zone,s+along)&&Math.abs(x-zone.center)<=zone.halfW&&y<=(zone.ceiling??3)&&y>=-next.halfH;
  if(intersects&&pulse.phase==='active'&&p.pulseCycle39!==pulse.cycle){
   p.pulseCycle39=pulse.cycle;
   let feedback={};
   if(z.shutter)feedback=bump(p,to,'pulse',side,zone.loss??.14,zone.load??.048,zone.recovery42);
   else p.pulseUntil39=to+.72;
   event={type:'weather-pulse39',cycle:pulse.cycle,time:to,...feedback};
  }
 }
 if(!z.shutter&&to<(p.pulseUntil39??0))f.kph*=Math.exp(-.092*dt);
 if(z.shutter&&s>=z.shutter.start-3&&s<=z.shutter.end+2.4){
  const now=shutterAt(r.course,z.shutter,to),previous=shutterAt(r.course,z.shutter,from);
  const travel=Math.max(0,along);
  if(solveShutterSweep(r.course,previous,now,q,f,s,s+travel)){
   if(p.shutterCycle40!==now.cycle){
    p.shutterCycle40=now.cycle;
    const feedback=bump(p,to,'shutter',-now.side,z.shutter.loss??.117,z.shutter.load??.041,z.shutter.recovery42);
    event={type:'weather-shutter40',cycle:now.cycle,time:to,...feedback};
   }
   // Remove only this tick's blocked forward segment. Preserve steering
   // and slide along whichever open face is closer instead of teleporting
   // through a plate or forcing a recovery to a distant checkpoint.
   const leading=r.course.sampleRace(now.start),rail=r.course.sampleRace(now.positionS);
   const dx=projection(f,rail,rail.right),dy=projection(f,rail,rail.up);
   const insideDepth=projection(f,leading,leading.normal);
   const blocked=Math.max(0,Math.min(insideDepth+.03,travel));
   f.x-=rail.normal.x*blocked;f.y-=rail.normal.y*blocked;f.z-=rail.normal.z*blocked;
   const insideGap=now.side>0?dx-now.minX:now.maxX-dx,above=now.ceiling-dy;
   const pace=(z.shutter.recovery42?C(17.6+(f.kph??320)*.012,19,23):Math.min(15.5,11.5+(f.kph??320)*.01))*dt;
   if(above<insideGap&&dy<rail.halfH*.80){
    f.x+=rail.up.x*pace;f.y+=rail.up.y*pace;f.z+=rail.up.z*pace;
   }else{
    const shift=capWind(-now.side*pace,rail.halfW,dx);
    f.x+=rail.right.x*shift;f.y+=rail.right.y*shift;f.z+=rail.right.z*shift;
   }
  }
 }
 return event;
}
// Arrival estimate only; no navigation assistance or change to physical clocks.
// Standard warning is never removed from another frame to sell the early read.
export function fieldWarning42(course,p,now){
 const q=p?.projection,z=course?.WEATHER_ZONES;
 if(!q||!z||!Number.isFinite(now))return null;
 const rate=C((p.flight?.kph??p.kph??300)/17.55,12,33);
 const early=p.loadout?.packId==='kiwi'||p.loadout?.craftId==='kiwi';
 const answer={};
 for(const kind of ['pulse','shutter']){
  const field=z[kind];if(!field)continue;
  const gap=field.start-q.s;
  if(gap<-(field.end-field.start+2)||gap>137+(early?rate*(p.loadout?.frame440?1.25:.9):0))continue;
  const eta=Math.max(0,gap)/rate,t=now+eta,here=sharedClock(field,now),later=sharedClock(field,t);
  if(here.phase==='clear'&&(!early||here.untilChange>(p.loadout?.frame440?1.25:.9)))continue;
  answer[kind]={kind,gap,eta,phase:here.phase,cycle:here.cycle,expected:later.phase==='active',
    safeSide:field.side?-cycleSide(field,later.phase==='active'?later.cycle:here.cycle+Number(here.phase==='clear')):0,
    echo:early&&(gap>105||here.phase==='clear')};
 }
 return answer;
}
function observedField(r,p,field,slot,aim,lane,high){
 const q=p.projection,now=r.elapsed,gap=field.start-q.s,phase=sharedClock(field,now),style=(p.pacing??.5);
 const early=p.loadout?.packId==='kiwi'||p.loadout?.craftId==='kiwi';
 const rate=C((p.kph??300)/17.55,12,33),range=137+(early?rate*(p.loadout?.frame440?1.25:.9):0);
 // Observations use the visible event clock and measured speed; no rank,
 // opponent inputs, future exact position, or special collision rules.
 if(gap<-(field.end-field.start+2)||gap>range||phase.phase==='clear'&&(!early||phase.untilChange>(p.loadout?.frame440?1.25:.9))){p[slot]=null;return {lane,high};}
 const eta=Math.max(0,gap)/rate;
 const prediction=sharedClock(field,now+eta),risky=phase.phase==='active'&&gap<rate*1.6||prediction.phase==='active'||prediction.phase==='warning'&&prediction.untilChange<.46;
 const cycle=phase.cycle+(phase.phase==='clear'?1:0);
 if(p[slot]?.cycle!==cycle)p[slot]={cycle,since:now};
 const reaction=.27+style*.68+Math.max(0,4-(p.loadout?.pilot?.technique??3))*.094;
 if(!risky||now-p[slot].since<reaction||style>.89&&gap>rate*.70)return {lane,high};
 // Mischievous pursue/pass profiles hold their fast line unless the
 // moving device is already approaching usable width. This is a choice
 // with a cost, not an artificial random miss or hidden CPU immunity.
 const prefersLine=!!field.side&&style>.72&&p.profile?.style!=='inside';
 if(prefersLine&&gap>rate*.78&&phase.phase!=='active')return {lane,high};
 const comfortable=prefersLine?.65:.69+.29*(1-style),blend=E((range-gap)/(rate*2.7))*comfortable;
 const goHigh=field.side?high>field.ceiling+1||style<.28:style<.49||Math.abs(lane-field.center)<4;
 if(goHigh)high=mix(high,Math.max(high,field.ceiling+6.2),blend);
 else {
  const safe=field.side?-cycleSide(field,phase.cycle+Number(phase.phase==='clear'))*Math.max(11,aim.halfW*.39):field.center+(lane<field.center?-1:1)*(field.halfW+7.4);
  lane=mix(lane,safe,blend);
 }
 return {lane,high};
}
export function stormCpuLine39(r,p,aim,lane,high){
 const z=r.course?.WEATHER_ZONES,q=p.projection;
 if(!z||!q||!p.started)return {lane,high};
 if(z.pulse)({lane,high}=observedField(r,p,z.pulse,'pulseWatch39',aim,lane,high));
 if(z.shutter)({lane,high}=observedField(r,p,z.shutter,'shutterWatch40',aim,lane,high));
 const wind=windAt(z.wind,aim.s,lane,high)+windAt(z.breeze,aim.s,lane,high);
 const {mass}=kt(p),gain=.52+(p.pacing??.5)*.32;
 lane-=wind*C(1.09-(mass-100)*.004,.63,1.14)*gain;
 return {lane,high};
}

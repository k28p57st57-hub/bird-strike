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
function shutterAt(course,p,t){
 const clock=sharedClock(p,t),f=course.sampleRace((p.start+p.end)*.5),side=p.side??1;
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
function bump(p,t,kind,sign,impact,load){
 const f=p.flight;
 f.kph=Math.max(0,f.kph*(1-impact));
 if(p.combat){
  const c=p.combat,limit=c.maxLoad??p.loadout?.toughness??750;
  c.load=Math.max(c.load??0,Math.min(limit-1,(c.load??0)+limit*load));
 }
 // A small actual bank disturbance, after normal steering and before
 // sweep resolution; neither camera nor input is forced.
 p.weatherBank40=sign*(kind==='shutter'?.17:.13);
 p.weatherBankUntil40=t+.33;
}
function solveShutterSweep(course,old,current,q,f,oldS,newS){
 if(!current||current.phase!=='active'&&old?.phase!=='active')return false;
 if(newS<current.start||oldS>current.end)return false;
 const travel=Math.max(1e-9,newS-oldS),a=C((current.start-oldS)/travel,0,1),b=C((current.end-oldS)/travel,0,1);
 const K=course.sampleRace(current.positionS),x0=projection({
  x:q.x+q.right.x*q.lateral+q.up.x*q.vertical,y:q.y+q.right.y*q.lateral+q.up.y*q.vertical,z:q.z+q.right.z*q.lateral+q.up.z*q.vertical,
 },K,K.right),y0=projection({
  x:q.x+q.right.x*q.lateral+q.up.x*q.vertical,y:q.y+q.right.y*q.lateral+q.up.y*q.vertical,z:q.z+q.right.z*q.lateral+q.up.z*q.vertical,
 },K,K.up);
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
 const s=q.s,lat=q.lateral,vert=q.vertical,{mass,balance}=kt(p);
 const strength=windAt(z.wind,s,lat,vert)+windAt(z.breeze,s,lat,vert);
 const target=strength*C(1.10-(mass-100)*.0048-(balance-3)*.053,.55,1.18);
 let drift=p.windVelocity39??0;
 drift+=(target-drift)*(1-Math.exp(-dt*(target?3.1:6.1)));
 if(Math.abs(drift)<.01)drift=0;
 const along=C(projection(f,q,q.normal),0,2.4),future=r.course.sampleRace(s+along);
 if(drift){
  const moving=projection(f,q,q.right),projected=projection(f,future,future.right);
  const amount=capWind(drift*dt,Math.min(q.halfW,future.halfW),drift>0?Math.max(moving,projected):Math.min(moving,projected));
  f.x+=q.right.x*amount;f.z+=q.right.z*amount;
 }
 p.windVelocity39=drift;
 // This is machine body motion, not camera roll or steering.
 const interference=to<(p.weatherBankUntil40??0)?(p.weatherBank40??0)*C((p.weatherBankUntil40-to)/.33,0,1):0;
 if('bank' in f)f.bank+=C(drift*.010+interference,-.18,.18)*Math.min(1,dt*31);
 let event=null;
 if(z.pulse){
  const zone=z.pulse,pulse=sharedClock(zone,to),side=lat>=zone.center?1:-1;
  if(inInterval(zone,s)&&Math.abs(lat-zone.center)<=zone.halfW&&vert<=(zone.ceiling??3)&&pulse.phase==='active'&&p.pulseCycle39!==pulse.cycle){
   p.pulseCycle39=pulse.cycle;
   if(z.shutter){bump(p,to,'pulse',side,zone.loss??.14,zone.load??.048);}
   else p.pulseUntil39=to+.72;
   event={type:'weather-pulse39',cycle:pulse.cycle,time:to};
  }
 }
 if(!z.shutter&&to<(p.pulseUntil39??0))f.kph*=Math.exp(-.092*dt);
 if(z.shutter&&s>=z.shutter.start-3&&s<=z.shutter.end+2.4){
  const now=shutterAt(r.course,z.shutter,to),previous=shutterAt(r.course,z.shutter,from);
  const travel=Math.max(0,along);
  if(solveShutterSweep(r.course,previous,now,q,f,s,s+travel)){
   if(p.shutterCycle40!==now.cycle){
    p.shutterCycle40=now.cycle;
    bump(p,to,'shutter',-now.side,z.shutter.loss??.117,z.shutter.load??.041);
    event={type:'weather-shutter40',cycle:now.cycle,time:to};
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
   const pace=Math.min(15.5,11.5+(f.kph??320)*.01)*dt;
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
function observedField(r,p,field,slot,aim,lane,high){
 const q=p.projection,now=r.elapsed,gap=field.start-q.s,phase=sharedClock(field,now),half=(p.pacing??.5);
 // The same approaching weather schedule is visible to both sides; CPUs
 // must observe it, wait through reaction time and sometimes fail.
 if(gap<-22||gap>137||phase.phase==='clear'){p[slot]=null;return {lane,high};}
 const reaction=.24+half*.52+Math.max(0,3-(p.loadout?.pilot?.technique??3))*.082;
 if(p[slot]?.cycle!==phase.cycle)p[slot]={cycle:phase.cycle,since:now};
 const eta=Math.max(0,gap)/Math.max(12,(p.kph??300)/17.55);
 const prediction=sharedClock(field,now+eta),risky=prediction.phase==='active'||prediction.phase==='warning'&&prediction.untilChange<.78;
 if(!risky||now-p[slot].since<reaction||half>.91)return {lane,high};
 const comfortable=.38+.56*(1-half),blend=E((137-gap)/70)*comfortable;
 if(half<.34||field.side&&high>4)high=mix(high,Math.max(high,field.ceiling+6),blend);
 else{
  const safe=field.side?-field.side*Math.max(10,aim.halfW*.39):field.center+(lane<field.center?-1:1)*(field.halfW+5.5);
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

// Stage 4.3 arcade mechanics; no real vehicle model or real weapon data.
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function airSpec43(kit={},slide=false){
 const agility=clamp(((kit.steer??1)-1)*.72+((kit.pilot?.technique??3)-3)*.065-((kit.mass??103)-103)*.003,-.32,.32);
 return {
  duration:slide?.30-.105*agility:.56-.12*agility,
  reach:slide?(6.3+2.8*agility)*(kit.supportKind==='finstop'?.79:1):.98+1.05*agility,
  cooldown:clamp((2.5-.68*agility)*(kit.engineKind==='widevane'?.91:1),1.9,2.82),
  loss:slide?.038-.024*agility:kit.engineKind==='iris'?.0044:.012
 };
}
export function clearAir43(s){
 if(!s.stage43)return;
 Object.assign(s,{slideDuration43:0,slideSpan43:0,slideSign43:0,airKind43:null,airClock43:0,
  airX43:0,airZ43:0,airDx43:0,airDz43:0,airFrameDx43:0,airFrameDz43:0,airAge43:Infinity,airStrike43:false,airCarry43:0,slideBank43:0});
}
export function beginAir43(s,kind){
 const slide=kind.startsWith('slide'), dir=kind.endsWith('right')?1:-1;
 if(s.mode!=='flight'||s.rollClock>1e-8||s.rollDuration>0||s.slideDuration43>0||s.braking||
    s.drift41?.mode==='drift'||s.dive||s.kph<85)return false;
 const spec=airSpec43(s.maneuverKit38,slide);
 s.rollClock=s.rollCooldown38=spec.cooldown;
 s.airKind43=slide?'slide':'roll';s.airClock43=spec.duration;s.airReach43=spec.reach;s.airAge43=0;
 s.airX43=Math.cos(s.yaw)*dir;s.airZ43=Math.sin(s.yaw)*dir;
 s.airDx43=s.airDz43=s.airFrameDx43=s.airFrameDz43=0;s.airOffset43=0;s.airStrike43=false;
 s.shortSlide441=slide&&s.maneuverKit38?.supportKind==='finstop';s.airLoss43=spec.loss;s.airCarry43=0;
 s.airSerial43=(s.airSerial43??0)+1;
 if(slide){s.slideDuration43=s.slideSpan43=spec.duration;s.slideSign43=dir;}
 else {s.rollDuration=s.rollSpan38=spec.duration;s.rollReach38=spec.reach;s.rollSign=dir;s.rollOffset38=s.rollLift38=0;}
 s.notice=slide?(dir>0?'エアスライド：右':'エアスライド：左'):'エアロール';s.noticeClock=.65;
 return true;
}
export function stopAir43(s){
 if(!s.stage43)return;
 s.rollDuration=s.slideDuration43=s.slideBank43=s.roll=0;
 s.airCarry43=0;s.airStrike43=true;
}
// Absolute displacement integrated from smooth, bounded progress, never teleport.
export function stepAir43(s,dt,{blocked43}={}){
 const uf=s.airKind43, span=uf==='slide'?s.slideSpan43:s.rollSpan38;
 const old=uf==='slide'?s.slideDuration43:s.rollDuration;
 s.airAge43=(s.airAge43??Infinity)+dt;
 s.airFrameDx43=s.airFrameDz43=0;
 if(!uf||!span||!old){s.slideBank43=s.roll=0;return 1;}
 if(blocked43){stopAir43(s);return 1;}
 const rest=Math.max(0,old-dt), p=1-rest/span;
 const roll=uf==='roll', smooth=p*p*(3-2*p);
 const off=s.airReach43*(roll?smooth:1-(1-p)**(s.shortSlide441?3.1:2.45));
 // Compare with the unmodified translational path. The callback only limits
 // the extra shift; it cannot create a reverse shift, or steer for the user.
 const raw=Math.max(0,off-s.airOffset43);
 s.airOffset43=off; s.airCarry43=raw;
 if(roll){
  s.rollDuration=rest;
  s.roll=rest>0?s.rollSign*2*Math.PI*smooth:0;
  s.slideBank43=0;
 }else{
  s.slideDuration43=rest;
  s.roll=0;s.slideBank43=s.slideSign43*Math.sin(Math.PI*p)*.31;
 }
 const shape=roll?Math.sin(Math.PI*p):Math.sin(Math.PI*p)**.55;
 return 1-s.airLoss43*shape;
}
export function moveAir43(s,limit){
 const raw=s.airCarry43||0;
 if(!raw)return;
 const want=clamp(limit?.(s,s.airX43*raw,s.airZ43*raw)??1,0,1);
 const dx=s.airX43*raw*want,dz=s.airZ43*raw*want;
 s.x+=dx;s.z+=dz;s.airDx43+=dx;s.airDz43+=dz;
 s.airFrameDx43=dx;s.airFrameDz43=dz;s.airCarry43=0;
}

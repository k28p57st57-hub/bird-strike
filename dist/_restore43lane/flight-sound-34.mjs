import {engineProfile36} from './flight-identity-36.mjs';
// Local stereo race atmosphere, visual/audio only. No stats or control writes.
const clip=(n,a,b)=>Math.max(a,Math.min(b,n));
export function flightBedMix34({speed=0,accel=0,boost=false,brake=0,low=0,bridge=0,enabled=false}={}){
 const speedNorm=clip((speed-160)/500,0,1), surge=clip(accel/230,0,1),decay=clip(-accel/370,0,1);
 return {wind:enabled?( .033+speedNorm*.082+surge*.011)*(1-.24*brake):0,
  filter:400+speed*1.6+190*(boost?1:0)+227*surge+104*low-290*brake,
  bass:enabled?(.009+.012*speedNorm+.049*(boost?1:0)+.021*surge)*(1-.38*brake):0,
  bassCut:139+70*speedNorm+74*(boost?1:0)-46*brake,
  echo:enabled?bridge*(.015+.022*speedNorm+.010*decay):0};
}
export function makeFlightBed34(context,source){
 const engine=context.createBiquadFilter(),vol=context.createGain();
 engine.type='lowpass';engine.frequency.value=170;vol.gain.value=0;
 source.connect(engine);engine.connect(vol);vol.connect(context.destination);
 const corridor=context.createBiquadFilter(),echo=context.createDelay(.20),wet=context.createGain();
 corridor.type='bandpass';corridor.frequency.value=624;corridor.Q.value=.69;
 echo.delayTime.value=.105;wet.gain.value=0;
 source.connect(corridor);corridor.connect(echo);echo.connect(wet);wet.connect(context.destination);
 let lastSpeed=0,lastNow=0,filtered=0;
 return {update({kph=0,boost=false,brake=0,y=500,projection=null,bridgeSplit=null,enabled=false,waterfall=false,engine:engineId}={}){
  const now=context.currentTime, dt=clip(now-lastNow,.06,.21);
  const acceleration=lastNow&&enabled?clip((kph-lastSpeed)/dt,-420,390):0;
  filtered+=(acceleration-filtered)*(1-Math.exp(-8*dt));lastSpeed=kph;lastNow=now;
  const low=clip((18-y)/15,0,1);
  const along=projection?.s??-1;
  const bridge=bridgeSplit?clip((along-bridgeSplit.start)/19,0,1)*clip((bridgeSplit.end-along)/17,0,1)*clip(1-Math.abs(projection?.lateral??0)/30,0,1)*clip((79-y)/34,0,1):0;
  const out=flightBedMix34({speed:kph,accel:filtered,boost,brake,low,bridge,enabled});
  const timbre=engineProfile36(engineId);
  engine.frequency.setTargetAtTime(out.bassCut*timbre.pitch,now,.14);vol.gain.setTargetAtTime(out.bass*timbre.body,now,.14);
  wet.gain.setTargetAtTime(out.echo,now,.16);
  return out;
 }};
}

// Fixed, in-world maneuver inputs; the same flight-core rules as manual controls.
export const REPLAY_SECONDS=31;
const between=(t,a,b)=>t>=a&&t<b;
const beats=[[0,'離陸'],[1.62,'巡航'],[3.10,'ブースト'],[5.40,'加速解除'],[6.55,'旋回'],[9.65,'上昇'],[13.10,'降下に備える'],[14.70,'急降下'],[17.40,'引き起こし'],[19.05,'水平に復帰'],[22.0,'海面すれすれ']];
export const replayBeats=Object.freeze(beats.map(([time,label])=>Object.freeze({time,label})));
export function replayFrame(t){
 let beat=beats[0][1];
 for(const [start,label] of beats){if(t<start)break;beat=label;}
 return {beat,x:between(t,6.55,7.60)?.58:between(t,9,10)?-.50:0,
  y:between(t,9.65,13.10)?.84:between(t,14.70,17.40)?-1:between(t,17.40,18.35)?.53:between(t,22,23.30)?-.48:0,
  boost:between(t,3.10,5.40),fire:between(t,7,9)||between(t,23,25)};
}

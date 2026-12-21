// Stage 3.7 tuning in fictional game units. Same coefficients for CPU and player on either track.
const row=(speed,accel,boost,seconds)=>Object.freeze({speed,accel,boost,seconds});
const none=row(0,1,0,0);
export const FRAME_TUNING37=Object.freeze({
 falcon:none, swallow:row(0,1,-.045,-.25), ostrich:row(0,.98,-.060,0),
 vulture:row(0,1.02,0,.20),hummingbird:row(0,1.075,.025,.50),
 albatross:none,pelican:row(2,1.02,0,.15),eagle:row(0,1.025,0,.20),
 kingfisher:none,swift:none,woodpecker:row(2,1.04,0,.15),owl:row(1,1.03,0,.20)
});
export const frameTuning37=(balance,id)=>balance?.stage37===true?(balance.frameTuning37??FRAME_TUNING37)[id]??none:none;

// The horizontal pad controls cross-track speed, not accumulated heading.
// Keep chassis smoothing separate from the true course tangent used to move.
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const exp=(hz,dt)=>-Math.expm1(-hz*dt);
const D=Math.PI/180;
export function laneInput434(x){
 const a=Math.abs(lim(x,-1,1)),t=Math.max(0,(a-.10)/.90);
 return Math.sign(x)*t*(.63+.37*t);
}
export function lanePose445(state,dt,{courseYaw,x,gear=1,response=1,drift=false,impact=0,kph=415}){
 const input=laneInput434(x), strength=Math.abs(input);
 const g=lim(gear,.75,1.32), r=lim(response,.78,1.32);
 // Cap lateral speed in metres per second while leaving boost forward speed
 // untouched. A second limit avoids oversteering at low racing speed.
 const speed=Math.max(6,kph/17.55);
 const travelCap=Math.asin(lim((drift?8.8:6.65)*g/speed,0,Math.sin((drift?25:17)*D)));
 const noseCap=(drift?16:9.5)*D;
 const prev=state??{side:0,nose:0,axis:courseYaw};
 const yaw=wrap(courseYaw+lim(wrap(prev.axis-courseYaw)*(1-exp(18,dt)),-5*D,5*D));
 const side=prev.side+(input*travelCap-prev.side)*exp((strength<.025?17:11)*r,dt);
 const nose=prev.nose+(input*noseCap-prev.nose)*exp(16*r,dt);
 return {input,side,nose,axis:yaw,yaw:wrap(yaw+nose+lim(impact,-4*D,4*D)),travel:wrap(courseYaw+side)};
}

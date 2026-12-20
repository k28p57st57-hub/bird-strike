// Normal racing uses course-relative bank-and-shift. Stick deflection is a
// signed lateral speed request, never the rate at which the nose rotates.
// No position target, recentering, or altitude control is introduced.
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const exp=(hz,dt)=>-Math.expm1(-hz*dt);
const D=Math.PI/180;
export function lanePose445(state,dt,{courseYaw,x,gear=1,response=1,drift=false,impact=0}){
 const v=lim(x,-1,1), strength=Math.abs(v);
 const input=v*(.70+.30*strength);
 const g=lim(gear,.75,1.32), r=lim(response,.78,1.32);
 const travelCap=(drift?25:21)*g*D;
 const noseCap=(drift?16:10)*D;
 const prev=state??{side:0,nose:0,axis:courseYaw};
 // Filter tangent changes, but don't let the model point across a hard bend.
 const yaw=wrap(courseYaw+lim(wrap(prev.axis-courseYaw)*(1-exp(17,dt)),-6*D,6*D));
 const side=prev.side+(input*travelCap-prev.side)*exp((strength<.025?15:11)*r,dt);
 const nose=prev.nose+(input*noseCap-prev.nose)*exp(15*r,dt);
 return {side,nose,axis:yaw,yaw:wrap(yaw+nose+lim(impact,-4*D,4*D)),travel:wrap(yaw+side)};
}

// The default optical axis follows the forward course, not the player's nose or
// altitude. Use two points on the same branch so both arc and grade are stable.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
export const angle442=x=>Math.atan2(Math.sin(x),Math.cos(x));
const xyz=q=>Number.isFinite(q?.x)&&Number.isFinite(q?.y)&&Number.isFinite(q?.z);
const courseDirection=(a,b)=>{
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,d=Math.hypot(x,z);
 if(d<1e-4&&Math.abs(y)<1e-4)return null;
 return {yaw:Math.atan2(x,-z),pitch:Math.atan2(y,Math.max(d,.1))};
};
export function courseCamera442(sample,s,kph,corner=false){
 if(typeof sample!=='function'||!Number.isFinite(s))return null;
 const speed=clamp((Number(kph)||0)/17.55,0,75);
 const near=clamp(speed*.23,3,10), far=clamp(speed*1.11,13,45),mid=(near+far)*.5;
 const a=sample(s+near),b=sample(s+mid),c=sample(s+far);
 if(!xyz(a)||!xyz(b)||!xyz(c))return null;
 const arc=courseDirection(a,c),early=courseDirection(a,b),late=courseDirection(b,c);
 if(!arc)return null;
 // Do not cut to the opposite turn far into an S-bend. Only near the
 // reversal, weight the forward portion of the actual path slightly more.
 const bent=early&&late?Math.abs(angle442(late.yaw-early.yaw)):0;
 const base=early?arc.yaw+.22*clamp(bent/.8,0,1)*angle442(early.yaw-arc.yaw):arc.yaw;
 const result={yaw:base,pitch:clamp(arc.pitch,-.91,.91),near,far,corner:0};
 if(!corner)return result;
 // Independent horizontal preview: about 2–2.7 s at racing speed. The
 // vertical axis intentionally keeps its shorter, previously validated lead.
 const nearExit=clamp(speed*1.66,24,68), farExit=clamp(speed*2.62,39,103);
 const d=sample(s+nearExit), e=sample(s+farExit), o=sample(s);
 if(!xyz(o)||!xyz(d)||!xyz(e))return result;
 const first=courseDirection(c,d),last=courseDirection(d,e);
 if(!first||!last||!early)return result;
 const approach=angle442(first.yaw-early.yaw), after=angle442(last.yaw-first.yaw);
 const bend=Math.max(bent,Math.abs(approach),Math.abs(after)*.72);
 const u=clamp((bend-.055)/.245,0,1), weight=u*u*(3-2*u);
 if(weight<.0001)return result;
 // Follow the first turn of an S rather than looking through it at the
 // opposite exit. Reversal blends smoothly to the nearer visible point.
 const reverses=approach*after<0?clamp((Math.abs(approach)-.06)/.22,0,1)*clamp((Math.abs(after)-.06)/.22,0,1):0;
 const reach=1-reverses*.87;
 const target={x:lerp(d.x,e.x,reach),y:lerp(d.y,e.y,reach),z:lerp(d.z,e.z,reach)};
 const sight=courseDirection(o,target);
 if(!sight)return result;
 const inside=angle442(sight.yaw-base);
 const exitTilt=Math.sign(approach)===Math.sign(inside)?clamp(angle442(first.yaw-sight.yaw)*.26,-.16,.16):0;
 result.corner=clamp((inside+exitTilt)*weight,-.63,.63);
 result.yaw=base+result.corner;
 result.horizontalLead=lerp(nearExit,farExit,reach);
 return result;
}

export function cameraCourseState442(){
 let yaw=0,pitch=0,weight=0,ready=false;
 return {reset(){yaw=pitch=weight=0;ready=false;},
   step(dt,target,manual,snap=false){
    const dtSafe=clamp(dt,0,.07);
    const gain=rate=>1-Math.exp(-rate*dtSafe);
    if(!target){weight=lerp(weight,0,gain(13));return {yaw,pitch,weight};}
    const demand=manual?0:1;
    if(!ready||snap){yaw=target.yaw;pitch=target.pitch;weight=demand;ready=true;}
    else{
     yaw+=angle442(target.yaw-yaw)*gain(Math.abs(target.corner??0)>.035?13:10);
     pitch=lerp(pitch,target.pitch,gain(12));
     weight=lerp(weight,demand,gain(manual?19:13));
    }
    return {yaw,pitch,weight};
   }};
}

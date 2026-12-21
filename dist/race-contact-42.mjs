// 4.2: swept, local craft contact for the arcade race. One signed impact at
// the actual pair contact point, no speed/energy rewarded by trading paint.
import {hullParts36,sweptContact36} from './race-contact-36.mjs';
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const len=a=>Math.hypot(a.x,a.y,a.z);
const scale=(a,k)=>({x:a.x*k,y:a.y*k,z:a.z*k});
const heading=p=>({x:Math.sin(p.yaw),y:0,z:-Math.cos(p.yaw)});
const side=p=>({x:Math.cos(p.yaw),y:0,z:Math.sin(p.yaw)});
const type=p=>p.loadout?.craftId??p.loadout?.packId;
const gear=p=>p.loadout??{};
// Neutral visible foil limits from the authored race models. The contact
// ellipse is tucked into each outer chord with a narrow tolerance for bank,
// wings moving under the pilot, and 60 Hz collision sampling.
const WING={
 raven:[.81,.32,.19],rosefinch:[.66,.28,.15],victoria:[.83,.32,.20],archaeopteryx:[.88,.32,.16],sociable:[.68,.31,.18],ribbontail:[.83,.37,.15],
 falcon:[1.025,.34,.28],swallow:[1.027,.42,.24],ostrich:[.69,.34,.21],
 vulture:[.66,.34,.19],hummingbird:[.54,.26,.16],albatross:[1.298,.23,.23],
 pelican:[.71,.33,.18],eagle:[.908,.46,.24],kingfisher:[.53,.31,.17],
 swift:[.65,.51,.18],woodpecker:[.55,.31,.17],owl:[.775,.28,.20],
 peacock:[.65,.30,.18],crane:[1.05,.23,.23],shrike:[.63,.15,.18],hornbill:[.66,.28,.18],frigate:[1.141,.54,.24],
 penguin:[.582,.425,.15],'bee-eater':[.677,.483,.15],magpie:[.699,.480,.16],kiwi:[.482,.418,.14],gyr:[.93,.27,.20],avocet:[.86,.23,.17],gannet:[.59,.44,.19]
};
const wideRail={blaster:.89,gattling:.91,talon:.88,wasp:.91,scissor:.86,bulkhead:.89};
export function hullParts42(p){
 const a=hullParts36(p),center=a[0], [limit,aft,r]=WING[type(p)]??WING.falcon,
  sx=side(p),fwd=heading(p),f=p.flight??{},kit=gear(p),bank=f.stage43?-(f.bank??0)*.45-(f.roll??0)-(f.slideBank43??0)*.78:(f.bank??0)+(f.roll??0),
  pitch=f.velocityPitch??0, brake=clamp(f.brakeAmount??0,0,1),
  hand=p.combat?.mount==='left'?-1:1,
  rail=wideRail[kit.mainKind]??.70;
 // The core represents pilot plus central spine; long but relatively narrow.
 center.r=clamp((kit.mass??103)*.0022+.30,.46,.63);
 center.y=p.y+.55;
 for(let i=1;i<3;i++){
  const part=a[i],direction=i===1?-1:1;
  const wing=limit*(1-.10*brake);
  const span=direction*(wing-r*.64);
  const breadth=r+(direction===hand?.026:0);
  part.r=breadth;
  part.x=p.x+sx.x*span*Math.cos(bank)-fwd.x*aft;
  part.z=p.z+sx.z*span*Math.cos(bank)-fwd.z*aft;
  part.y=p.y+.72+span*Math.sin(bank)-aft*Math.sin(pitch);
  part.yScale=2.05;
 }
 // An extended weapon contact lobe only as needed. It is nearer the pilot
 // than the foil; do not hang a sphere in the gap or move the whole wing.
 if(rail>limit-.03&&p.flight?.fire){
  const span=hand*(rail-.13),flat=f.stage43?Math.cos(bank):1;a.push({x:p.x+sx.x*span*flat,y:p.y+.65+span*Math.sin(bank),z:p.z+sx.z*span*flat,r:.17,yScale:1.7,kind:'wing',side:hand});
 }
 return a;
}
export function sweptContact42(a,b,oldA,oldB,ar=hullParts42(a),br=hullParts42(b)){
 const hit=sweptContact36(a,b,oldA,oldB,ar,br,{localNormal:true});
 return hit;
}
// At most one eligible real foil strike per roll, after a local swept hit.
export function rollingStrike43(p,hit,sign){
 const f=p.flight,part=sign===1?hit.partA:hit.partB;
 if(!f?.stage43||f.airKind43!=='roll'||f.airStrike43||!(f.rollDuration>0)||
    part?.kind!=='wing'||!hit.partRel)return false;
 const phase=1-f.rollDuration/f.rollSpan38,n=scale(hit.normal,sign);
 if(phase<.12||phase>.88||Math.abs(dot(n,heading(p)))>.55)return false;
 const closing=-dot(scale(hit.partRel,sign),n);
 if(closing<2.25)return false;
 f.airStrike43=true;
 return true;
}
export function contactResponse42(p,q,hit,sign){
 const f=p.flight??{},o=q.flight??{},k=gear(p),rk=gear(q),n=scale(hit.normal,sign);
 const rv=scale(hit.rel??{x:0,y:0,z:0},sign);
 const normalSpeed=clamp(-dot(rv,n),0,24);
 const rub=Math.sqrt(Math.max(0,len(rv)**2-normalSpeed**2));
 // Relative closure and contact angle, never absolute speed by itself.
 const demand=normalSpeed+Math.min(1.8,rub*.22);
 const qf=heading(q),pf=heading(p), front=-dot(pf,n), rivalFront=dot(qf,n);
 const charged=(f.boosting&&front>.38)||(o.boosting&&rivalFront>.38);
 const strong=charged?11.2:14.0;
 const grade=demand<3.8?1:demand<strong?2:3;
 const myRam=p.combat?.ramUntil32>hit.time&&front>.42;
 const rivalRam=q.combat?.ramUntil32>hit.time&&rivalFront>.42;
 const momentum=clamp(((rk.mass??103)/(k.mass??103))**.66,.62,1.52);
 const stability=clamp(1+((k.pilot?.balance??3)-3)*.082+(f.steadyLevel??0)*.067,.78,1.24);
 const guard=k.supportKind==='impactguard'?.76:k.supportKind==='resonance'?.87:1;
 const cask=type(p)==='hornbill'&&front>.54?.80:1;
 const kinetic=(rk.pilotId==='bruno'&&o.boosting&&rivalFront>.4?1.22:1)*(type(q)==='kingfisher'&&(o.dive||o.velocityPitch<-.53)&&rivalFront>.38?(rk.frame440?1.19:1.13):1);
 const diveBrace=type(p)==='kingfisher'&&(f.dive||f.velocityPitch<-.53)&&front>.39;
 const brace=(k.pilotId==='bruno'&&f.boosting&&front>.4?.78:1)*(diveBrace?(k.frame440?.79:.83):1);
 const toward=.60+.40*clamp((front+1)*.50,0,1);
 const receive=momentum*clamp(Math.min(cask,myRam?.70:1)*brace*guard,.52,1);
 const drive=kinetic*(rivalRam?1.16:1), response=receive*drive;
 const t=clamp((demand-(grade===1?0:grade===2?3.8:strong))/(grade===1?3.8:grade===2?strong-3.8:8),0,1);
 const push=(grade===1?.63+t*.34:grade===2?1.91+t*1.10:3.18+t*1.04);
 const slow=(grade===1?.003+t*.010:grade===2?.044+t*.023:.090+t*.026);
 const load=(grade===1?2+t*3:grade===2?10+t*16:31+t*31)*(hit.wing?.79:1);
 const strike=sign===1?hit.strikeB43:hit.strikeA43;
 const pressure=clamp(load*response*(strike?1.20:1),1,74);
 const shieldSave=myRam?clamp(load*momentum*clamp(cask*brace*guard,.52,1)*drive*(strike?1.20:1),1,74)-pressure:0;
 return {n,grade,wing:hit.wing,part:sign===1?hit.partA:hit.partB,kick:clamp(push*response/stability*(strike?1.28:1),.40,4.60),
  slow:clamp(slow*response*toward/stability,0,grade===1?.019:grade===2?.077:.13),
  pressure,shieldSave,lean:clamp((grade===1?.036:grade===2?.123:.224)*response/stability,.025,.29),
  severity:grade===1?.18+.17*t:grade===2?.40+.23*t:.74+.26*t,myRam,cask:cask<1,...(k.frame440?{diveBrace440:diveBrace}:{}),
  drag:grade===1?8:grade===2?5.7:4.4,duration:grade===1?.24:grade===2?.43:.55};
}
export function applyContact42(p,res,time,pressureScale=1){
 const f=p.flight;
 if(!f)return;
 const strength=res.grade===1?.72:.93;
 const push=f.contactPush42??=( {x:0,y:0,z:0} );
 // Remove old compression if bumped on the other side. Bound Y especially
 // tightly; even a heavy shove cannot eject the rival vertically off screen.
 if(dot(push,res.n)<0){push.x*=.30;push.y*=.30;push.z*=.30;}
 push.x+=res.n.x*res.kick*pressureScale;
 push.y+=res.n.y*res.kick*.39*pressureScale;
 push.z+=res.n.z*res.kick*pressureScale;
 const cap=Math.max(1,len(push)/4.9);for(const axis of ['x','y','z'])push[axis]/=cap;
 const dir=Math.sign(dot(side(p),res.n))||res.part?.side||0;
 const held=p.loadout?.supportKind==='rudderguard'&&Math.abs(dot(side(p),res.n))>.66&&time>=(f.rudderReady441??0);
 if(held){f.rudderReady441=time+6;f.rudderLit441=time+.23;}
 const lean=res.lean*(held?.38:1);
 f.contact42={time,side:dir,part:res.part?.side??0,grade:res.grade,duration:res.duration,drag:res.drag,lean,along:dot(heading(p),res.n)};
 f.kph*=1-res.slow*pressureScale;p.kph=f.kph;
 f.hit=clamp((f.hit??0)+dir*lean*strength*pressureScale,-.22,.22);
}
export function contactPose42(p,t){
 const c=p.flight?.contact42, age=t-(c?.time??-Infinity);
 if(!c||age<0||age>c.duration)return null;
 const fall=(1-age/c.duration)**2, kick=fall*c.lean*(.72+.28*Math.cos(age*24));
 return {grade:c.grade,lean:kick*c.side,pitch:kick*c.along,wing:(c.part||-c.side),flutter:kick,shake:c.grade===3?Math.sin(age*58)*fall*.13:0};
}
// A pair emits a single nearby metal scrape; the harder direction wins, and
// sources farther than 25 units are silent. Position is always the contact.
export function contactSound42(events,p){
 let best=null;
 const right=side(p);
 for(const e of events??[]){
  if(e.type!=='contact'||!e.grade42||!e.point)continue;
  const x=e.point.x-p.x,z=e.point.z-p.z,d=Math.hypot(x,e.point.y-p.y,z);
  const own=e.target===p.id||e.source===p.id;
  if(!own&&d>24)continue;
  const value=(own?6:0)+e.grade42+(1-Math.min(1,d/24));
  if(!best||value>best.value)
   best={value,sound:own?['','scrape42','bump42','slam42'][e.grade42]:['','scrape-far42','bump-far42','slam-far42'][e.grade42],pan:clamp((x*right.x+z*right.z)/Math.max(1.3,d)*.76,-.76,.76)};
 }
 return best;
}
export const CONTACT_SOUNDS42=Object.freeze({
 scrape42:[810,160,.108,.048,'sawtooth'],bump42:[315,84,.153,.082,'triangle'],slam42:[182,43,.224,.113,'triangle'],
 'scrape-far42':[550,160,.095,.017,'triangle'],'bump-far42':[275,88,.121,.026,'triangle'],'slam-far42':[164,53,.172,.041,'triangle']
});

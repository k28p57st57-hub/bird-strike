// Collision proxies and impulses for the fictional Bayfront race, in scene units.
// A compact core and two thin wing lobes: no invisible oversized sphere.
const shape=(core,wings,sweep,span)=>Object.freeze({core,wings,sweep,span});
export const hull36=Object.freeze({
 peacock:shape(.69,.35,.50,1.18),crane:shape(.63,.33,.32,1.31),shrike:shape(.61,.30,.46,.91),
 hornbill:shape(.93,.44,.39,.96),frigate:shape(.67,.32,.65,1.32),
 falcon:shape(.70,.35,.40,.86),swallow:shape(.65,.33,.56,1.04),ostrich:shape(.94,.43,.34,.94),
 vulture:shape(.78,.42,.43,1.14),hummingbird:shape(.60,.29,.18,.80),albatross:shape(.72,.36,.32,1.28),
 pelican:shape(1.02,.41,.34,1.02),eagle:shape(.85,.45,.43,1.18),kingfisher:shape(.68,.32,.49,.88),
 swift:shape(.61,.30,.55,.94),woodpecker:shape(.76,.37,.32,.91),owl:shape(.69,.36,.29,1.13)
});
const pods={blaster:.11,gattling:.09,talon:.08,wasp:.11,ramshield:.09,scissor:.08,bulkhead:.11};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const pos=p=>({x:p.x,y:p.y,z:p.z});
const v=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const add=(a,b)=>({x:a.x+b.x,y:a.y+b.y,z:a.z+b.z});
const times=(a,k)=>({x:a.x*k,y:a.y*k,z:a.z*k});
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const len=a=>Math.hypot(a.x,a.y,a.z);
const unit=(a,fallback)=>times(len(a)>1e-5?a:fallback,1/(len(a)>1e-5?len(a):Math.max(1e-4,len(fallback))));
const lerp=(a,b,t)=>add(a,times(v(b,a),t));
const fin=x=>Number.isFinite(x)?x:0;
const axes=p=>{
 const f=p.flight??{},y=fin(p.yaw??f.yaw),k=fin(p.pitch??f.pitch),b=fin(f.bank)+fin(f.roll);
 const sy=Math.sin(y),cy=Math.cos(y),sp=Math.sin(k),cp=Math.cos(k),cb=Math.cos(b),sb=Math.sin(b);
 const right={x:cy*cb-sy*sp*sb,y:cp*sb,z:sy*cb+cy*sp*sb}, forward={x:sy*cp,y:sp,z:-cy*cp};
 return {right,forward,horizontal:{x:cy,y:0,z:sy}};
};
export function hullParts36(p){
 const kit=p.loadout??{},h=hull36[kit.craftId??kit.packId]??hull36.falcon,at={...pos(p),y:p.y+.60},{right,forward}=axes(p);
 const shapeMotion=clamp(fin(p.flight?.brakeAmount),0,1);
 const s=h.span*(1-shapeMotion*.12);
 const bound=pods[kit.gearChoices?.main??kit.mainKind]??0, mount=p.combat?.mount==='left'?-1:1;
 return [
  {...add(at,times(forward,-.05)),r:h.core,yScale:1.18,kind:'core'},
  ...[-1,1].map(side=>{
   const extra=side===mount?bound:0;
   return {...add(add(at,times(right,side*(s+extra*.3))),times(forward,-h.sweep)),
    r:h.wings+extra,yScale:1.75,kind:'wing'};
  })
 ];
}
function crossTime(a,b,radius,ys){
 const q={x:a.x,y:a.y*ys,z:a.z}, d={x:b.x-a.x,y:(b.y-a.y)*ys,z:b.z-a.z};
 const c=dot(q,q)-radius*radius;
 if(c<=0)return 0;
 const k=dot(d,d),n=dot(q,d),g=n*n-k*c;
 if(k<1e-9||n>=0||g<0)return Infinity;
 const t=(-n-Math.sqrt(g))/k;return t>=0&&t<=1?t:Infinity;
}
export function sweptContact36(a,b,oldA,oldB,ar=hullParts36(a),br=hullParts36(b),{localNormal=false}={}){
 if(!oldA||!oldB)return null;
 const da=v(a,oldA),db=v(b,oldB),span=4.0+len(da)+len(db);
 if(len(v(a,b))>span||len(da)>3.5||len(db)>3.5)return null;
 const pa=a.combat?.hullPrev36, pb=b.combat?.hullPrev36;
 let best=Infinity,touch=false,point=null,normal=null,wing=false,partA,partB,partRel;
 for(let i=0;i<ar.length;i++)for(let j=0;j<br.length;j++){
  const x=ar[i],y=br[j], x0=pa?.[i]??v(x,da),y0=pb?.[j]??v(y,db);
  // A recovered/teleported actor must not sweep a chord through the course.
  if(len(v(x,x0))>3.7||len(v(y,y0))>3.7)continue;
  const d=v(x,y),ys=Math.max(x.yScale,y.yScale),r=x.r+y.r;
  if(d.x*d.x+d.z*d.z+(d.y*ys)**2<=((r+.12)**2))touch=true;
  const hit=crossTime(v(x0,y0),d,r,ys);
  if(hit>=best)continue;
  const u=lerp(x0,x,hit),w=lerp(y0,y,hit);
  best=hit;point=lerp(u,w,x.r/r);
  const at=localNormal?v(u,w):v(a,b),fallback=localNormal?v(a,b):v(u,w);
  normal=unit(at,unit(fallback,axes(a).horizontal));
  if(localNormal&&dot(normal,v(a,b))<0)normal=times(normal,-1);
  partA={kind:x.kind,side:x.side??(i===1?-1:i===2?1:0)};partB={kind:y.kind,side:y.side??(j===1?-1:j===2?1:0)};
  wing=x.kind==='wing'||y.kind==='wing';
  if(localNormal)partRel=times(v(v(x,x0),v(y,y0)),60);
 }
 if(!Number.isFinite(best))return touch?{hit:Infinity,touch:true}:null;
 return {hit:best,touch,wing,point,normal,partA,partB,partRel,rel:times(v(da,db),60)};
}
export function contactResponse36(p,other,touch,sign){
 const f=p.flight??{}, o=other.flight??{}, kit=p.loadout??{}, rival=other.loadout??{};
 const mass=kit.mass??103, opposing=rival.mass??103, balance=kit.pilot?.balance??3;
 const n=times(touch.normal,sign), rel=touch.rel??{x:0,y:0,z:0}, approach=clamp(-dot(times(rel,sign),n),0,22), lateral=clamp(len(rel)-approach,0,12);
 const energy=clamp((approach+.24*lateral)/13,0,1);
 const center=touch.wing?.74:1, turbo=o.boosting?.18+.55*energy:0;
 const forward=axes(p).forward, oncoming=dot(forward,times(n,-1));
 const massFactor=clamp((opposing/mass)**.48,.62,1.52);
 const resistance=1+(balance-3)*.10+(f.steadyLevel??0)*.095;
 const guard=kit.supportKind==='impactguard'?.70:kit.supportKind==='resonance'?.85:1;
 const shield=p.combat?.ramUntil32>touch.time&&oncoming>.5;
 const rivalRam=other.combat?.ramUntil32>touch.time&&dot(axes(other).forward,n)>.5;
 const bruno=(rival.pilotId==='bruno'&&o.boosting?1.5:1)*(kit.pilotId==='bruno'&&f.boosting?.5:1);
 const kf=(rival.packId==='kingfisher'&&(o.dive||o.velocityPitch<-.53)?1.25:1)*(kit.packId==='kingfisher'&&(f.dive||f.velocityPitch<-.53)?.75:1);
 const pressure=clamp(massFactor*(4+energy*25)*center*(1+turbo)*bruno*kf*(shield?.78:1)*(rivalRam?1.26:1),2,64);
 const kick=clamp((.47+energy*1.65)*(1+turbo*.5)*massFactor/resistance*(shield?.75:1),.24,2.6)*guard;
 return {pressure,kick,n,slow:clamp((.004+energy*.032)*massFactor/resistance*(shield?.75:1),.002,.05),
  lean:clamp((.035+energy*.107)*massFactor/resistance,.023,.17)*guard,severity:energy};
}
export function applyContact36(p,res){
 const f=p.flight;if(!f?.arcadePush)return;
 const old=f.arcadePush,sum=add(old,times({...res.n,y:res.n.y*.45},res.kick));
 const cap=Math.max(1,len(sum)/2.9);for(const k of ['x','y','z'])old[k]=sum[k]/cap;
 const side=Math.sign(dot(axes(p).horizontal,res.n));
 f.hit=clamp(fin(f.hit)+side*res.lean,-.22,.22);f.kph*=1-res.slow;p.kph=f.kph;
}

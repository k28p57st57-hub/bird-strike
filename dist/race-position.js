// Decorative flight-volume position reference. Never influences physics.
import * as T from './vendor/three.module.js';
import {sampleRace,SECTORS} from './race-course.mjs';
const C=(x,a,b)=>Math.max(a,Math.min(b,x)),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const V=(a={x:0,y:0,z:0})=>new T.Vector3(a.x,a.y,a.z);
const add=(p,w,k)=>({x:p.x+w.x*k,y:p.y+w.y*k,z:p.z+w.z*k});
// At sea the flyable floor is the stricter of the route boundary and the game minimum altitude.
const lower=(f,x,e)=>{const v=add(add(f,f.right,x),f.up,-f.halfH+e);if(!f.nonBayfront37&&f.sector===5)v.y=Math.max(4.92+e,v.y);return v;};
export function raceFloorPoint(pilot,course=null){
 const q=pilot?.projection,p=pilot?.flight??pilot;
 if(!q||!p||!Number.isFinite(q.s+p.x+p.y+p.z))return null;
 const f=(course?.sampleRace??sampleRace)(q.s,pilot.routeLock||q.route);
 if(course?.COURSE_ID&&course.COURSE_ID!=='bayfront')f.nonBayfront37=true;
 const delta=sub(p,f),x=dot(delta,f.right),y=dot(delta,f.up),raw=x/f.halfW,lateral=C(raw,-1,1);
 const outside=pilot.recovery?.mode==='outside'||Math.abs(raw)>1||Math.abs(y/f.halfH)>1;
 const floor=lower(f,lateral*f.halfW,.14);
 const altitude=C((y+f.halfH)/(2*f.halfH),0,1);
 return {f,floor,lateral,left:(lateral+1)*.5,right:(1-lateral)*.5,altitude,
  inward:Math.abs(raw)>.98?-Math.sign(raw):0,
  tone:outside?'outside':Math.abs(raw)>.78||Math.abs(y/f.halfH)>.85?'near':'normal'};
}
export function pickFloorItem({items=[],elapsed=0,player,result,current=null}){
 const s=result?.f.s,f=result?.f,p=player?.flight??player;
 if(!f||!f.nonBayfront37&&f.sector!==5||!p)return null;
 const list=[];
 for(const i of items){
  if(!i?.frame||i.readyAt>elapsed||i.s<s+4||i.s>s+86||!f.nonBayfront37&&i.s>=SECTORS[5].end||f.nonBayfront37&&i.route&&i.route!=='shared'&&player.routeLock&&player.routeLock!=='shared'&&i.route!==player.routeLock)continue;
  if(i.type==='energy'&&p.boost>=.995||i.type==='repair'&&player.combat?.load===0||player.itemClaimed?.[i.id]===player.lap&&player.itemClaimed?.[i.id]!=null)continue;
  const lateral=dot(sub(i.frame,f),f.right),height=dot(sub(i.frame,p),i.frame.up);
  const sideGap=lateral-result.lateral*f.halfW,side=Math.abs(sideGap)<5?'center':sideGap>0?'right':'left';
  const direction=Math.abs(height)<(i.halfH||i.radius||2)*.85?'level':height>0?'up':'down';
  const score=(i.s-s)*.42+Math.abs(lateral-result.lateral*f.halfW)*1.25+Math.abs(height)*.8;
  list.push({id:i.id,type:i.type,side,direction,distance:i.s-s,item:i,score});
 }
 list.sort((a,b)=>a.score-b.score);
 const prev=list.find(i=>i.id===current?.id),best=list[0];
 if(prev&&best&&(elapsed<(current.until||0)||prev.score<best.score+7))return {...prev,until:current.until};
 return best?{...best,until:elapsed+.50}:null;
}
export function makeRacePosition({scene}){
 const root=new T.Group(),floor=new T.Group(),guide=new T.Group();root.name='自機直下と進路候補';
 root.add(floor,guide);scene.add(root);root.visible=false;
 let active=false,sticky=null;
 const M=(color,opacity)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
 const white=M(0xffffff,.9),ink=M(0x173d5a,.76),aqua=M(0x9beeff,.75),hintInk=M(0x122e43,.74);
 const ring=(g,r0,r1,m)=>{const o=new T.Mesh(new T.RingGeometry(r0,r1,24,1,.17,5.95),m);o.rotation.z=Math.PI/2;g.add(o);return o;};
 ring(floor,.78,1.11,ink);ring(floor,.87,1.025,white);
 ring(guide,.64,.89,hintInk);ring(guide,.70,.83,aqua);
 const pointer=(g,m)=>{const z=new T.BufferGeometry();z.setAttribute('position',new T.Float32BufferAttribute([-.28,1.17,0,.28,1.17,0,0,1.58,0],3));const o=new T.Mesh(z,m);g.add(o);return o;};
 const nose=pointer(floor,white),back=pointer(floor,white);
 const bar=new T.Mesh(new T.BoxGeometry(.52,.12,.11),aqua);bar.position.y=1.27;guide.add(bar);
 const icon=pointer(guide,aqua);
 const box=new T.BoxGeometry(.08,1,.08),axis=new T.Vector3(0,1,0),basis=new T.Matrix4();
 const dashes=(count,m)=>Array.from({length:count},()=>{const o=new T.Mesh(box,m);root.add(o);return o;});
 const mine=dashes(10,white),itemLine=dashes(7,aqua);
 function put(g,f,p){g.position.copy(V(p));g.quaternion.setFromRotationMatrix(basis.makeBasis(V(f.right),V(f.normal),V(f.up)));}
 function dash(list,a,b,show){
  const d=V(b).sub(V(a)),dist=d.length(),n=Math.min(list.length,Math.floor(dist/1.35));
  if(n&&dist>.1)d.normalize();
  for(let i=0;i<list.length;i++){
   const o=list[i];o.visible=show&&i<n;
   if(o.visible){
    o.position.copy(V(a)).addScaledVector(d,dist*(i+1)/(n+1));
    o.quaternion.setFromUnitVectors(axis,d);o.scale.y=Math.min(.82,dist/(n+1)*.55);
   }
  }
 }
 function tick({pilot,course,items,elapsed=0,camera,viewport,body,quiet=false}={}){
  const result=raceFloorPoint(pilot,course);
  const alive=active&&!!result&&!pilot?.finished&&!pilot?.combat?.ejectUntil&&pilot?.finishTime==null;
  root.visible=alive;
  if(!alive){sticky=null;return null;}
  const {f,altitude,tone}=result;
  floor.visible=!quiet||tone!=='normal';
  const color=tone==='outside'?0xff634b:tone==='near'?0xffdd66:0xffffff;
  const p=pilot.flight??pilot;
  put(floor,f,result.floor);floor.scale.setScalar(2.15-.89*altitude);
  white.color.setHex(color);white.opacity=.94-.13*altitude;
  // The decorative ocean plane may sit above the mathematical lower limit.
  // Keep the marker at that true limit, but don't let opaque water erase it.
  white.depthTest=ink.depthTest=!(!f.nonBayfront37&&f.sector===5&&result.floor.y<-.64);
  nose.visible=tone!=='outside';back.visible=tone==='outside';
  back.rotation.z=result.inward?-result.inward*Math.PI/2:Math.PI;
  dash(mine,add(result.floor,f.up,.28),add(p,f.up,-.34),!quiet&&tone!=='outside'&&altitude>.02);
  sticky=pickFloorItem({items,elapsed,player:pilot,result,current:sticky});
  guide.visible=!!sticky&&!quiet;
  if(sticky){
   const {item,direction}=sticky,frame=(course?.sampleRace??sampleRace)(item.s,f.nonBayfront37?item.frame.route:'shared');
   const x=dot(sub(item.frame,frame),frame.right);
   const point=lower(frame,x,.18);
   put(guide,frame,point);guide.scale.setScalar(1.6);aqua.depthTest=hintInk.depthTest=point.y>=-.64;
   aqua.color.setHex(({energy:0x80d3ff,boost:0xffba64,repair:0x79edaa,cool:0xa5f4ff})[item.type]??0xbbf0ff);
   bar.visible=direction==='level';icon.visible=!bar.visible;
   icon.rotation.z=direction==='down'?Math.PI:0;
   dash(itemLine,point,item.frame,!quiet);
  } else for(const o of itemLine)o.visible=false;
  let visible=true;
  if(camera){
   const point=V(result.floor).project(camera);
   visible=point.z>-1&&point.z<1&&Math.abs(point.x)<.91&&point.y>-.60&&point.y<.84;
   if(visible&&body){
    const b=V(body).project(camera);
    visible=Math.hypot((b.x-point.x)*(viewport?.width||780),(b.y-point.y)*(viewport?.height||390))>66;
   }
  }
  return {visible,fallback:!visible,lateral:result.lateral,left:result.left,right:result.right,tone,altitude,item:sticky&&{id:sticky.id,type:sticky.type,side:sticky.side,direction:sticky.direction,distance:sticky.distance}};
 }
 return {group:root,setActive(flag){active=!!flag;root.visible=active;if(!active)sticky=null;},tick};
}

import {contactSound42} from './race-contact-42.mjs';
import {mainStyle35,subStyle35,sight35,mainSightSvg35,subSightSvg35} from './combat-style-35.mjs';
import {rivalAir34,rivalBearing34,threatStage34,warningSide34,alertTone34} from './race-feedback-34.mjs';
import {MAIN32,SUB32,subCooldown32} from './combat-spec-32.mjs';
// Arcade sports display. Presentation never changes race/aim physics.
const q=id=>document.getElementById(id),set=(el,s)=>{s=String(s);if(el.textContent!==s)el.textContent=s},num=(v,d=0)=>Number.isFinite(v)?v:d;
const phase=(r,p)=>r.phase==='race'&&p.finishTime==null;
function bearing(f,point){
 const dx=num(point?.x)-f.x,dz=num(point?.z)-f.z;
 if(Math.hypot(dx,dz)<.0001)return 0;
 const a=Math.atan2(dx,-dz)-f.yaw;return Math.atan2(Math.sin(a),Math.cos(a));
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const xy=(radius,angle)=>[50+Math.sin(angle)*radius,50-Math.cos(angle)*radius];
const fmt=p=>p.map(x=>x.toFixed(2)).join(' ');
export function thermalReadout(heat,overheat){
 const level=clamp(num(heat),0,1),remaining=Math.max(0,num(overheat));
 return {level,remaining,mode:remaining>0?'cooling':level>=.95?'critical':level>=.8?'hot':level>=.45?'warm':'normal'};
}
export function breakReadout(combat,elapsed){
 const active=num(combat?.staggerUntil)>elapsed;
 const points=active?0:num(combat?.staggerPoints);
 return active?'broken':points>=6?'closing':points>=4?'tracking':'none';
}
function arc(radius,bearing,half){
 return 'M '+fmt(xy(radius,bearing-half))+' A '+radius+' '+radius+' 0 0 1 '+fmt(xy(radius,bearing+half));
}
const stroke=(r0,a0,r1,a1)=>'M '+fmt(xy(r0,a0))+' L '+fmt(xy(r1,a1));
export function sightReadout(quality){
 const q=clamp(num(quality),0,1);
 return {q,size:Math.round(57-26*q),corner:Math.round(13-6*q),opacity:.48+q*.52};
}
export function groupedThreats(combat){
 const warnings=combat?.warnings??[];
 const token=t=>((t?.kind==='missile'?'sub':t?.kind)??'')+'/'+(t?.source??t?.owner??t?.id);
 const covered=new Set(warnings.map(token));
 const all=[...warnings,...(combat?.incoming??[]).filter(t=>!covered.has(token(t)))],group=new Map();
 for(const t of all){
  if(!t||t.lockOnly||!Number.isFinite(t.eta)||t.eta<0)continue;
  const key=t.source??t.owner??t.id;
  if(key===undefined)continue;
  const normalized=t.kind==='missile'?'sub':t.kind;
  if(normalized!=='sub'&&normalized!=='main'&&normalized!=='mine')continue;
  let a=group.get(key);
  if(!a)group.set(key,{...t,kind:normalized,count:t.count??1});
  else {
   const n=a.count+(t.count??1);
   if(t.eta<a.eta)Object.assign(a,t,{kind:normalized});
   a.count=n;
  }
 }
 return [...group.values()].sort((a,b)=>a.eta-b.eta);
}
export function incomingCue(threats,flight,project){
 const valid=(threats??[]).filter(x=>(x.kind==='main'||x.kind==='sub'||x.kind==='missile'||x.kind==='mine')&&Number.isFinite(x.eta)&&x.eta>=0&&!x.lockOnly);
 const z=valid.reduce((a,b)=>!a||b.eta<a.eta?b:a,null);if(!z)return null;
 const a=num(project?.(z),bearing(flight,z)), missile=z.kind!=='main', fraction=clamp(z.eta/(missile?.90:.40),0,1);
 const half=.12+.54*fraction, r=31+12*fraction, gap=Math.min(.070,half*.24);
 let path=arc(r,a-half*.64,half*.36-gap*.25)+' '+arc(r,a,half*.28)+' '+arc(r,a+half*.64,half*.36-gap*.25);
 path+=' '+stroke(r-3.5,a-half,r+1,a-half)+' '+stroke(r-3.5,a+half,r+1,a+half);
 if(missile)path+=' '+arc(r+5,a,half*.85);

 return {path,a,half,missile,z,urgent:z.eta<(missile?.30:.115)};
}
export function damageCue(d,flight){
 const a=bearing(flight,d), kind=d.kind??'main', heavy=kind==='sub'||kind==='missile';
 if(kind==='contact'||kind==='obstacle'){
  const n=kind==='contact'?2:3;let path='';
  for(let i=0;i<n;i++){
    const k=a+(i-(n-1)/2)*.19;path+=stroke(36,k-.043,42,k)+' '+stroke(42,k,37,k+.072)+' ';
  }
  return {a,path,kind,heavy};
 }
 const n=heavy?6:4;let path='';
 for(let i=0;i<n;i++){
   const k=a+(i-(n-1)/2)*.105;
   path+=stroke(45,k-.032,30-(i%2)*5,k)+' '+stroke(30-(i%2)*5,k,40,k+.057)+' ';
 }
 return {a,path,kind,heavy};
}
const icons26={
 machine:'M2 10h10l3-4h12v4H16l-3 4h-4v-3H3zm16 0v4m4-4v4',
 needle:'M2 10h9l4-3h12v2H16l-3 4H8zm7 3v2m13-10h6',
 gatling:'M4 4h8l3 3h13v6H15l-3 2H3V5zm13 6h11m-16-2H8m0 4h4',
 missile:'M6 14l8-8 9-1-1 9-8 3 2-4-4-4-4 2zM5 9l3-3m-6 8 4-4m13-3 1 2',
 pulse:'M4 15a7 7 0 0 1 0-12m22 0a7 7 0 0 1 0 12M8 13a5 5 0 0 1 0-8m14 0a5 5 0 0 1 0 8M12 4h6l3 5-3 5h-6L9 9z',
 mine:'M9 5h12l5 7-5 4H9l-5-4zm6-5v4m-9-2 3 3m15-3-3 3M14 9h2',
};
export function combatResult26(stats={},kind='missile'){
 const m=num(stats.targetedHits??stats.mainHits??((stats.hits??0)-(stats.subHits??0)));
 const d=num(stats.targetedMain??stats.mainFired??stats.main),hits=num(stats.subHits),sub=num(stats.subFired??stats.sub);
 const spec=SUB32[kind];const tactics=spec&&['disrupt','net','ram','smoke','decoy'].includes(spec.behavior);
 const secondary=spec?(spec.name+' '+sub+'回使用'+(!tactics?'・命中 '+hits:'')):kind==='pulse'?'パルス '+sub+'回使用・延べ'+hits+'機に命中':kind==='mine'?'機雷 '+sub+'個設置・'+hits+'機に命中':'ミサイル '+hits+' / '+sub+'発';
 return '捕捉中の主武装 '+m+' / '+d+'発　·　'+secondary+'　·　被撃墜 '+num(stats.ejections);
}
// Arcade HUD: one urgent message wins; geometry and sound carry routine actions.
export function danger30({eject,burst,forecast,offCourse,stagger}={}){
 if(eject)return 'eject';
 if(burst&&(burst.kind==='contact'||burst.kind==='obstacle'))return 'contact';
 if(forecast?.urgent)return 'incoming';
 if(burst)return 'impact';
 if(forecast)return 'incoming';
 if(offCourse)return 'boundary';
 if(stagger)return 'stagger';
 return '';
}
export function attackEdge30(angle){
 const x=Math.sin(angle),front=Math.cos(angle);
 return Math.abs(x)>.43?(x<0?'left':'right'):(front<0?'rear':'front');
}
export function makeCombatHud({sound}){
 const root=q('combatHud'), bar=q('raceLoad'), meter=q('raceLoadMeter'), marker=q('combatTarget'), warn=q('combatThreat'), effect=q('combatFeedback'), f=q('fire'),sub=q('subButton'),stats=q('finishCombat'), effects=q('combatEffects');
 const node=(cls,parent,html='')=>{const e=document.createElement('div');e.className=cls;e.innerHTML=html;e.hidden=true;parent.appendChild(e);return e;};
 const warnSvg='<svg viewBox="0 0 100 100" focusable="false" aria-hidden="true"><path vector-effect="non-scaling-stroke"></path></svg>';
 warn.innerHTML=warnSvg+'<b></b>';
 const subName=sub.querySelector('span'),mainName=f.querySelector('span'), mainIcon=f.querySelector('.actGlyph path'),subIcon=sub.querySelector('.actGlyph path');
 const corners=Array.from({length:3},()=>document.createElement('i'));
 marker.firstElementChild.after(...corners);
 marker.lastElementChild.before(document.createRange().createContextualFragment(mainSightSvg35));
 const focusSight=marker.querySelector('.focusSight35'),lens35=focusSight.querySelector('use');
 const warnPath=warn.querySelector('path'),warnBack=warnPath.cloneNode();warnBack.classList.add('threatOutline23');warnPath.before(warnBack);
 const paintThreat=(path)=>{warnBack.setAttribute('d',path);warnPath.setAttribute('d',path);};
 const delta=node('raceLoadDelta',meter);
 const pass=node('combatPass226',root,warnSvg), passPath=pass.querySelector('path');
 const hud=q('raceHud'), rank=hud.querySelector('.raceRank');
 const edgeCd=node('raceEdgeCooldown',rank,'<i></i><b>エッジ</b>');
 let passUntil=0,passPoint=null,seenDamage=-10;
 const boresight=node('raceBoresight',root,'<i></i>'), subMark=node('raceSubMark',root,'<i></i>'+subSightSvg35+'<b></b>'), hitMark=node('raceHitMark',root), hit35=node('hitCue35',root,'<svg viewBox="0 0 44 44" aria-hidden="true"><path d="m8 8 9 9m19-9-9 9M8 36l9-9m19 9-9-9"/></svg><b></b>'), pickup=node('racePickup',q('raceHud'),'<i></i><b></b>');
 const intercept42=node('interceptCue42',root);intercept42.setAttribute('aria-hidden','true');
 const heatRail=node('raceHeatRail24',f,'<i></i>');heatRail.hidden=false;heatRail.setAttribute('aria-hidden','true');
 const breakTag=node('raceBreakTag24',root);
 const attackEdge=node('attackEdge30',root);attackEdge.hidden=true;attackEdge.setAttribute('aria-hidden','true');
 const place=(el,x,y)=>{el.style.left=(x*100).toFixed(1)+'%';el.style.top=(y*100).toFixed(1)+'%';};
 const pickups={boost:['ブーストリング','加速 1.5秒'],energy:['エナジーセル','BOOST'],repair:['リペアセル','負荷'],cool:['クーリングゲート','排熱完了']};
 let hitTo=null,hitUntil=0,hitVisual35=0,hitSum=0,pickUntil=0,pickId='';
 let note='',end=0,lastSound={},warned=new Set(),lastTarget=null,lastPaint=-99,lastKey='',armedAt=-1;
 let brokenTo=null,breakUntil=0,staggerToastUntil=0,thermalLast='normal',subWasReady32=false,subWasReload35=false;
 const ping=(kind,now,cool=.1,pan=0,group=kind)=>{if(now-(lastSound[group]??-10)>=cool){lastSound[group]=now;sound(kind,pan);}};
 let fireFrom34=null,passed34=null,air34=null,scan34=-10;
 let charge31=0,open31Until=0,open31Target=null,locked35=null;
 const show=(t,now,d=.48)=>{note=t;end=now+d;};
 function reset(active,initialCapacity=800){subWasReady32=subWasReload35=false;
  set(subName,'サブ');set(mainName,'メイン');sub.setAttribute('aria-label','試験ポッド');f.setAttribute('aria-label','メイン武装、長押し');delete sub.dataset.kind;delete sub.dataset.facing35;delete f.dataset.weapon;
  root.hidden=bar.hidden=stats.hidden=!active;
  Object.assign(q('raceHud').dataset,{combat:+active,armed:0,load:0,eject:0,shield:0,heat:'0.00',subready:0,subcool:'0.00',target:'',incoming:0,combatStats:'{}',gameShots:0});
  intercept42.hidden=true;marker.hidden=warn.hidden=effect.hidden=effects.hidden=boresight.hidden=subMark.hidden=hitMark.hidden=hit35.hidden=pickup.hidden=attackEdge.hidden=true;
  hud.dataset.priority30='';hud.dataset.attackBoost='';
  Object.assign(hud.dataset,{alertStage34:'',alertSide34:'',threatSource34:'',passSide34:''});
  charge31=open31Until=0;open31Target=null;fireFrom34=passed34=air34=null;scan34=-10;
  passUntil=0;passPoint=null;seenDamage=-10;pass.hidden=delta.hidden=edgeCd.hidden=true;
  rank.removeAttribute('data-edge-active');
  hitTo=locked35=null;hitUntil=hitVisual35=hitSum=pickUntil=0;pickId='';delete q('raceHud').dataset.pickup;
  brokenTo=null;breakUntil=staggerToastUntil=0;thermalLast='normal';breakTag.hidden=true;
  delete marker.dataset.break;delete hud.dataset.stagger;
  note='';end=0;lastSound={};warned=new Set();lastTarget=null;lastPaint=-99;lastKey='';armedAt=-1;
  set(q('raceLoadLabel'),'0 / '+initialCapacity);meter.setAttribute('aria-valuemax',String(initialCapacity));meter.setAttribute('aria-valuenow','0');meter.firstElementChild.style.transform='scaleX(0)';
  f.style.setProperty('--race-heat','0deg');sub.style.setProperty('--race-charge','360deg');
  heatRail.firstElementChild.style.transform='scaleX(0)';
  sub.dataset.ready='0';f.dataset.thermal='normal';
  for(const el of [warn,effect,bar])el.removeAttribute('data-danger');
 }
 function update(r,view,events,now){
  for(const e of events??[]){
   if(e.type!=='item'||e.pilot!==0||!pickups[e.itemType])continue;
   const [label,value]=pickups[e.itemType];pickId=e.itemType;pickUntil=now+.99;pickup.dataset.kind=pickId;
   set(pickup.lastElementChild,label+'　'+(pickId==='energy'?value+' +'+e.amount.toFixed(1)+'秒':pickId==='repair'?value+' −'+Math.round(e.amount):value));
   q('raceHud').dataset.pickup=pickId;ping('item-'+pickId,now,.12);
  }
  pickup.hidden=now>=pickUntil||r.phase!=='race';
  if(pickup.hidden&&q('raceHud').dataset.pickup)delete q('raceHud').dataset.pickup;
  if(!r.combat)return;
  const p=r.pilots[0], c=p.combat??{}, s=p.flight, active=phase(r,p), eject=num(c.ejectUntil)>r.elapsed, stage34=!!r.config?.race34;
  root.classList.toggle('raceFeedback34',stage34);
  if(stage34&&now-scan34>=.09){air34=rivalAir34(r,p);scan34=now;}
  const stage35=!!r.config?.combat35, stage36=!!r.config?.race36;
  root.classList.toggle('combatStyle35',stage35);
  const collision42=r.config?.stage42?contactSound42(events,p):null;
  if(collision42)ping(collision42.sound,now,.17,collision42.pan,'contact42');
  const shield=num(c.shieldUntil)>r.elapsed, lock=c.subTarget, statsData=c.stats??{}, loading=num(c.load);
  const cooldown=Math.max(0,num(c.subReadyAt)-r.elapsed),kind=c.subKind??'missile',cap=Math.max(1,num(c.maxLoad,800));
 const ready=active&&r.combat.active&&!eject&&cooldown<=.001&&(c.subReady??(lock!=null));
 const weapon=c.mainKind??p.loadout?.mainKind??p.loadout?.main?.id??'machinegun';
 const arms=MAIN32[weapon]?.name??(weapon==='needle'?'ニードル':/gat+t?ling|gattling/.test(weapon)?'ガトリング':'マシンガン');
 const subLabel=SUB32[kind]?.name??(kind==='pulse'?'パルス':kind==='mine'?'機雷':'ミサイル');
  for(const item of events??[]){
   const me=item.pilot===0, mine=item.source===0;
   if(stage34&&item.type==='fire'&&item.source!==0&&item.target===0){
    const t=num(item.time,r.elapsed);
    if(!fireFrom34||fireFrom34.source!==item.source||t-fireFrom34.time>.19)fireFrom34={...item,time:t};
   }
   if(stage34&&item.type==='race-pass34'&&(me||item.target===0)){
    const side=me?item.side:item.targetSide;
    passed34={side:Math.sign(side),type:me?'ahead':'behind',until:now+.50};
    ping(me?'pass-up34':'pass-down34',now,.45,Math.sign(side)*.68,'rival-pass34');
   }
   if(item.type==='attack-boost'&&me){
    if(item.reason==='stagger'){open31Target=item.target;open31Until=now+.25;}
    if(item.reason==='pass')ping('atk-pass',now,.3);
    else if(item.seconds>0){charge31=now+.5;ping('atk-charge',now,.25);}
   }
   else if(item.type==='attack-pursuit'&&me){ping('atk-pursuit',now,.32);}
   else if(item.type==='combat-open'){armedAt=now;ping('armed',now,1);}
   else if(item.type==='fire'&&me&&(item.kind??'main')==='main'){
    ping(stage35?'shot35:'+weapon:weapon==='whisper'?'mark':arms==='ニードル'?'needle':arms==='ガトリング'?'gatling':'raceShot',now,stage35||arms==='ガトリング'?.044:.074);
   }
   else if(item.type==='sub-fire'&&(me||mine)){ping(stage35?'sub35:'+kind:kind==='pulse'?'pulse':kind==='mine'?'mine':'sub',now,.35);}
   else if(item.type==='shield-hit42'&&(me||mine)){
    ping(item.style==='ram'?'shield-ram42':'shield-hit42',now,.19);
   }else if(item.type==='intercept42'&&me){
    ping('intercept42',now,.28);show('迎撃成功',now,.62);
   }
   else if(item.type==='hit'){
    const from=item.fromPosition;
    if((me||item.target===0)&&!mine&&Number.isFinite(from?.x)&&Number.isFinite(from?.z)){
     const a=bearing(s,from),power=item.kind==='sub'||item.kind==='mine'||item.kind==='pulse';
     const special=stage36&&['heavy-tap','needle-hit','scatter-hit','pierce-hit'].includes(item.accent);
     ping(special?item.accent+'36':power?'impactHeavy':'impactLight',now,power?.22:.115,Math.sin(a)*.73);
     seenDamage=Math.max(seenDamage,num(item.time,-10));
    }
    if(mine&&item.target!==0){hitSum=hitTo===item.target&&now<hitUntil?hitSum+1:1;hitTo=item.target;hitUntil=now+.39;hitVisual35=now+(stage36&&['strike','heavy-tap'].includes(item.accent)?.19:.15);ping(stage36&&item.accent?item.accent+'36':stage34&&hitSum>=3?'mark-train34':'mark',now,.095,0,'confirmed-hit');}
   }
   else if(item.type==='eject'){
    if(me||item.target===0){ping('overload',now,1);show('オーバーフロー：緊急射出',now,2.9);}
    else if(mine){ping('knockout',now,.5);show('撃墜 #'+String(r.pilots[item.target??item.pilot]?.number??'').padStart(2,'0'),now,1.07);}
   }else if(item.type==='cover-hit'&&mine){
    ping('impactLight',now,.16);
   }else if(item.type==='perfect-line'&&me){
    ping('gate',now,.18);show('パーフェクトライン　BOOST +'+num(item.seconds).toFixed(1)+'秒',now,.78);
   }else if(item.type==='heavy-impact'&&(me||mine)){
    ping('impactHeavy',now,.24);
   }else if(item.type==='deflect'&&(me||item.target===0)){
    ping('item-cool',now,.28);
   }else if(item.type==='stagger'){
    if(mine&&item.target!==0){brokenTo=item.target;breakUntil=now+.90;ping('break',now,.28);}
    else if(me||item.target===0){staggerToastUntil=now+.70;ping('break',now,.28);}
   }else if(item.type==='overtake'&&(me||mine)){
    breakUntil=0;ping('combat-pass',now,.30);if(!stage34)show('OVERTAKE！',now,1.10);
   }else if(item.type==='near-pass'&&me){
    passPoint=item;passUntil=now+.24;ping(stage35?'glance35':'whiff',now,.25,Math.sin(bearing(s,item))*.5);
   }else if(item.type==='respawn'&&me){ping('recoverRace',now,.6);show('予備機 接続',now,.80);}
   else if((item.type==='dodge'&&item.maneuver!=='slide'||item.type==='edge')&&me){ping('near',now,.25);}
  }
  if(lastTarget!==lock&&lock!=null&&ready&&!stage35)ping('lock',now,.45);
  const lock35=c.lock35, lockId=lock35?.phase==='locked'?lock35.id:null;
  if(stage35&&active&&!eject&&lockId!=null&&locked35!==lockId)ping('lock35',now,.53,0);
  locked35=lockId;
  lastTarget=lock;
  const main=view?.combatTarget, pod=view?.combatSubTarget, aim=view?.combatBoresight;
  const permitted=active&&r.combat.active&&!eject&&p.recovery?.mode!=='outside';
 const sight=sightReadout(c.aimQuality??.60);
 const face35=c.subFacing35??'none';
 const display35=sight35(lock35,main?.distance);
  marker.hidden=!permitted||!main;
  if(!marker.hidden){
   place(marker,main.x,main.y);marker.dataset.lock='true';marker.dataset.impact=String(hitTo===main.id&&now<hitUntil-.22);
   const target=r.pilots.find(q=>q.id===main.id);
   marker.dataset.break=breakReadout(target?.combat,r.elapsed);
   marker.dataset.attackOpen=String(main.id===open31Target&&now<open31Until);
   marker.dataset.breakFlash=String(main.id===brokenTo&&now<breakUntil-.46);
   const targetLoad=num(main.load,num(target?.combat?.load)),targetCap=Math.max(1,num(target?.combat?.maxLoad,800));
   marker.style.setProperty('--rival-load',Math.round(Math.min(1,targetLoad/targetCap)*100)+'%');
   if(stage35){
    marker.dataset.stage35=display35.phase;
    marker.style.setProperty('--focus35-size',display35.size+'px');
    marker.style.setProperty('--focus35-claw',Math.round(4+display35.closure*11)+'px');
    const shape='#sight35-'+mainStyle35(weapon).shape;
    if(lens35.getAttribute('href')!==shape)lens35.setAttribute('href',shape);
    marker.dataset.confirm35=String(hitTo===main.id&&now<hitVisual35);
   }
   marker.style.setProperty('--size25',sight.size+'px');marker.style.setProperty('--corner25',sight.corner+'px');
   marker.style.setProperty('--opacity25',sight.opacity.toFixed(2));
   set(marker.lastElementChild,'#'+String(main.number??main.id).padStart(2,'0')+' ・ '+Math.round(targetLoad));
  }
  boresight.hidden=!active||eject||!aim||stage35&&!!main&&Math.hypot(aim.x-main.x,aim.y-main.y)<.045;
  if(!boresight.hidden)place(boresight,aim.x,aim.y);
  const distinct=!!main&&!!pod&&main.id!==pod.id;
  const separated35=!distinct||Math.hypot((main.x-pod.x)*2,(main.y-pod.y))>.145;
  subMark.hidden=!permitted||!ready||!pod||(stage35?(face35!=='front'&&face35!=='rear')||!separated35:kind!=='missile'||!!main);
  if(!subMark.hidden){
   place(subMark,pod.x,pod.y);subMark.dataset.over=String(main?.id===pod.id);subMark.dataset.low=String(pod.y<.20);
   subMark.dataset.facing35=face35;subMark.dataset.distinct35=String(distinct);
   set(subMark.lastElementChild,(stage35&&face35==='rear'?'後方 ':'')+'#'+String(pod.number??pod.id).padStart(2,'0'));
  }
  intercept42.hidden=!active||eject||!view?.intercept42;
  if(!intercept42.hidden)place(intercept42,view.intercept42.x,view.intercept42.y);
  breakTag.hidden=true;
  const hit=view?.combatProjections?.[hitTo];
  hit35.hidden=!stage35||!active||eject||now>=hitVisual35||!hit||main?.id===hitTo;
  if(!hit35.hidden){place(hit35,hit.x,hit.y);set(hit35.lastElementChild,hitSum>1?'×'+hitSum:'');}
  hitMark.hidden=stage35||!active||eject||now>=hitUntil||!hit||hitTo===brokenTo&&now<breakUntil;
  if(!hitMark.hidden){place(hitMark,hit.x,hit.y);hitMark.dataset.side=hit.x>.76||hit.y<.21&&hit.x<=.50?'left':'right';hitMark.dataset.top=String(hit.y<.20);hitMark.dataset.count=String(hitSum);set(hitMark,stage34?(hitSum>1?'×'+hitSum:''):(hitSum>1?'HIT ×'+hitSum:'HIT'));}

  const tends=active&&!eject&&!shield?groupedThreats(c):[];
  const project=view?.rearHeld?null:view?.combatBearing;
  const forecast=incomingCue(tends,s,project), lockThreat=active&&!eject&&!shield&&!forecast&&c.lockThreat;
  const d=c.damage;
  const burst=active&&!eject&&d&&num(d.until)>r.elapsed&&num(d.time,-10)>r.elapsed-.73?d:null;
  const anchor=(view?.pilotScreen??view?.combatPlayer)??view?.playerPosition??view?.playerHudAnchor;
  const posX=clamp(num(anchor?.x,.50),.23,.77),posY=clamp(num(anchor?.y,.63),.48,.73);
  place(warn,posX,posY);place(pass,posX,posY);
  warn.hidden=true;
  warn.dataset.directions=tends.length>1?'multiple':'one';warn.dataset.groupCount=tends.length>1?'+'+(tends.length-1):'';
  if(forecast){
   const {z,a,urgent,missile,path}=forecast;
   warn.dataset.danger=urgent?'urgent':'flight';warn.dataset.kind=missile?'missile':'main';
   paintThreat(path);set(warn.lastElementChild,'');
   const grouped=(missile?'sub-':'main-')+(z.source??z.owner??z.id);
   if(!stage34&&!warned.has(grouped)&&missile){warned.add(grouped);ping('approach',now,.53,Math.sin(a)*.66);}
   if(warned.size>64)warned=new Set([...warned].slice(-26));
   if(!stage34&&missile)ping('incoming',now,urgent?.21:z.eta<.56?.35:.55,Math.sin(a)*.63);
  }else if(lockThreat){
   warn.dataset.danger='lock';warn.dataset.kind='lock';
   const a=num(project?.(lockThreat),bearing(s,lockThreat));paintThreat(arc(43,a,.47));set(warn.lastElementChild,'');
  }
  hud.dataset.attackBoost=p.attackBoost31?.until>r.elapsed?'pass':now<charge31?'charge':'';
  const readout=stage34&&active&&!eject?threatStage34({flight:tends,aim:shield?null:c.aimThreat34,
   subLock:shield?null:c.lockThreat,fire:shield?null:fireFrom34,impact:burst,elapsed:r.elapsed}):null;
  const priority=danger30({eject,burst,forecast,offCourse:p.recovery?.mode==='outside',stagger:now<staggerToastUntil});
  hud.dataset.priority30=priority?'danger':'';
  hud.dataset.dangerKind30=priority;
  if(stage34){
   // One compact perimeter marker. Traffic cues never compete with a
   // committed aim, a shot already fired, or predicted contact.
   const pass34=active&&!eject&&passed34?.until>now?passed34:null;
   const space34=active&&!eject&&air34?.distance<13&&(Math.abs(air34.along)<6||air34.closing>1.35)?air34:null;
   const threat=readout?.threat,name=readout?.stage,missile=threat?.kind==='sub'||threat?.kind==='missile';
   attackEdge.hidden=!(name||pass34||space34);
   if(!attackEdge.hidden){
    const a=threat?rivalBearing34(p,threat):null;
    const side=threat?warningSide34(a):pass34?.side<0||!pass34&&space34?.pan<-.07?'left':pass34?.side>0||!pass34&&space34?.pan>.07?'right':'rear';
    const word=name==='flight'?(stage36&&threat?.hazardKind?(threat.hazardKind==='net'?'電磁ネット':'機雷'):missile?'ミサイル':'飛来'):name==='fire'?'発砲':name==='aim'?'照準':name==='impact'?(burst?.kind==='contact'?'接触':'被弾'):
      pass34?(pass34.type==='ahead'?'抜いた':'抜かれた'):Math.abs(space34?.along)<5?'並走':'接近';
    attackEdge.dataset.edge=side;attackEdge.dataset.alert=name??(pass34?'pass':'traffic');
    const muzzle=name==='flight'&&fireFrom34&&threat.source===fireFrom34.source&&r.elapsed-fireFrom34.time<.09;
    attackEdge.dataset.muzzle34=String(!!muzzle);

    set(attackEdge,(side==='left'?'◀ ':side==='right'?'▶ ':side==='rear'?'▼ ':'▲ ')+word);
    const tone=name==='fire'?'enemy-fire34':name==='aim'?'enemy-aim34':name==='flight'&&missile?'incoming':null;
    if(tone)ping(tone,now,alertTone34(name,missile,threat.eta),Math.sin(a)*.71,'primary-threat34');
    if(muzzle&&!missile)ping('enemy-fire34',now,.48,Math.sin(a)*.71,'primary-threat34');

   }
   Object.assign(hud.dataset,{alertStage34:name??'',alertSide34:attackEdge.hidden?'':attackEdge.dataset.edge,
    threatSource34:threat?.source??'',passSide34:pass34?.side??''});
  }else{
   attackEdge.hidden=!['contact','impact','incoming'].includes(priority);
   if(!attackEdge.hidden){
    const incoming=priority==='incoming';
    const a=incoming?forecast.a:num(project?.(burst),bearing(s,burst));
    const side=attackEdge30(a),rear=Math.cos(a)<-.25;
    attackEdge.dataset.edge=side;attackEdge.dataset.alert=priority;
    set(attackEdge,(side==='left'?'◀ ':side==='right'?'▶ ':side==='rear'?'▼ ':'▲ ')+(incoming?(rear?'後方 ':'')+(forecast.missile?'ミサイル':'攻撃'):priority==='contact'?'接触':'被弾'));
   }
  }
  delta.hidden=!burst;
  if(burst){
   delta.style.left=(100*burst.from/cap).toFixed(2)+'%';
   delta.style.width=Math.max(0,100*(burst.to-burst.from)/cap).toFixed(2)+'%';
   delta.style.opacity=String(clamp((burst.until-r.elapsed)/.28,0,1));
   if(burst.time>seenDamage&&(!r.config.stage42||burst.kind!=='contact')){
    const a=bearing(s,burst);seenDamage=burst.time;
    ping(['sub','mine','pulse'].includes(burst.kind)?'impactHeavy':burst.kind==='contact'&&stage36?(burst.amount>18?'bump36':'brush36'):burst.kind==='contact'||burst.kind==='obstacle'?'break':'impactLight',now,.23,Math.sin(a)*.62);
   }
  }
  pass.hidden=!passPoint||now>=passUntil||!active||eject;
  if(!pass.hidden){
   const a=num(project?.(passPoint.point??passPoint),bearing(s,passPoint));
   passPath.setAttribute('d',stroke(42,a-.24,60,a+.18)+' '+stroke(41,a-.15,53,a+.16));
   pass.style.opacity=String(clamp((passUntil-now)/.16,0,1));
  }
  const edgeLeft=clamp(num(s.edgeCooldown),0,5);
  edgeCd.hidden=!active||eject||edgeLeft<=0;
  rank.dataset.edgeActive=String(+(!eject&&s.edge>0&&active));
  if(!edgeCd.hidden)edgeCd.style.setProperty('--edge-left',(edgeLeft*72).toFixed(1)+'deg');
  if(now-lastPaint<.055)return;
  Object.assign(hud.dataset,{warningKind:forecast?(forecast.missile?'missile':'main'):lockThreat?'lock':'',warningEta:forecast?forecast.z.eta.toFixed(3):'',damageKind:burst?.kind??'',edgeActive:+(s.edge>0),nearPass:+!pass.hidden});
  lastPaint=now;
  const toast=eject?'緊急射出　'+Math.max(0,num(c.ejectUntil)-r.elapsed).toFixed(1)+'秒':!stage34&&now<staggerToastUntil?'体勢崩れ・操作可能':(priority?'':now<end?note:'');
  effect.hidden=!toast||!active;set(effect,toast);
  effect.dataset.danger=eject?'urgent':toast.includes('被弾')?'flight':'info';
  effect.dataset.type=toast==='OVERTAKE！'?'pass':toast.startsWith('体勢')?'stagger':toast.startsWith('パーフェクトライン')||toast.startsWith('リアクティブ')||toast.startsWith('ヘビーインパクト')?'ability':toast.startsWith('遮蔽')?'wall':'';
  const steady=s.steadyLevel??s.unstoppableLevel??0;
  const tr=['エッジ', steady?'耐性 '+steady+'/3':'ダイブ', 'ブースト', c.deflectUntil>r.elapsed?'防護膜':'保護'];
  const flag=[s.edge>0,s.dive||steady>0,s.boosting,shield||c.deflectUntil>r.elapsed];
  for(let i=0;i<flag.length;i++){const el=effects.children[i];el.hidden=!flag[i];set(el,tr[i]);}
  effects.hidden=true;
  const loadKey=String(Math.round(loading))+' / '+cap;
  if(loadKey!==lastKey){lastKey=loadKey;set(q('raceLoadLabel'),loadKey);meter.setAttribute('aria-valuemax',cap);meter.setAttribute('aria-valuenow',String(Math.round(loading)));meter.firstElementChild.style.transform='scaleX('+Math.min(1,loading/cap).toFixed(3)+')';}
  bar.dataset.danger=loading>=cap*.8?'urgent':loading>=cap*.6?'flight':'ok';
  const thermal=thermalReadout(s.heat,s.overheat);
  f.style.setProperty('--race-heat',(360*(thermal.mode==='cooling'?0:1-thermal.level)).toFixed(1)+'deg');
  heatRail.firstElementChild.style.transform='scaleX('+thermal.level.toFixed(3)+')';
  sub.style.setProperty('--race-charge',(360*(1-Math.min(1,cooldown/subCooldown32(kind,p.loadout?.supportKind,r.config?.stage42)))).toFixed(1)+'deg');
  f.dataset.thermal=thermal.mode;
  if(thermal.mode==='cooling'&&thermalLast!=='cooling'&&active&&!eject)ping(stage35?'vent35':'heat',now,.30);
  else if(stage35&&thermalLast==='cooling'&&thermal.mode!=='cooling'&&active&&!eject)ping('vent-done35',now,.45);
  thermalLast=thermal.mode;
  const lesson=stage36&&active?(weapon==='hyena'&&!s.fire&&(r.elapsed-(c.lastRelease32??-Infinity)>=1.5)&&thermal.level<.70?'強弾準備':
   weapon==='jackhammer'&&c.weaponStage36>.55?'高速連射':s.fire&&c.target==null?({range:'射程外',angle:'機首を合わせる',cover:'遮蔽',none:'前方を狙う'})[c.aimBlock36]:null):null;
  set(q('heatNote'),eject?'射出中':thermal.remaining>0?'冷却 '+thermal.remaining.toFixed(1)+'秒':thermal.mode==='critical'?'HOT':thermal.mode==='hot'?'発熱注意':(c.interceptCue42!=null?'迎撃可':lesson??'射撃残量'));
  hud.dataset.stagger=breakReadout(c,r.elapsed);
  if(stage35&&active&&!eject&&subWasReload35&&cooldown<=.05)ping('sub-reload35',now,.50);
  else if(r.config?.combat32&&ready&&!subWasReady32)ping('armed',now,1.2);
  subWasReload35=cooldown>.05;subWasReady32=ready;
  const guardLeft=Math.max(0,(kind==='deflector'?c.plateUntil40??0:kind==='ramshield'?c.ramUntil32??0:0)-r.elapsed);
  const autoLeft=Math.max(0,(c.deflectUntil??0)-r.elapsed),autoCooldown=Math.max(0,(c.deflectReady??0)-r.elapsed);
  sub.dataset.guard42=guardLeft>0?kind:kind==='deflector'||kind==='ramshield'?cooldown>0?'reloading':'ready':'';
  bar.dataset.auto42=r.config?.stage42&&p.loadout?.supportKind==='shield'?autoLeft>0?'active':autoCooldown>0?'waiting':'ready':'';
  bar.title=bar.dataset.auto42==='active'?'自動シールド展開中':bar.dataset.auto42==='ready'?'自動シールド準備完了':bar.dataset.auto42==='waiting'?'自動シールド再準備中':'';
  f.dataset.intercept42=c.interceptCue42!=null?'1':'0';
  sub.dataset.ready=String(+ready);sub.dataset.kind=kind;f.dataset.weapon=weapon;
  if(subName.textContent!==subLabel){set(subName,subLabel);sub.setAttribute('aria-label',SUB32[kind]?.name??(kind==='pulse'?'パルスジェネレーター':kind==='mine'?'マインディスペンサー':'ミサイルポッド'));}
  if(mainName.textContent!==arms){set(mainName,arms);f.setAttribute('aria-label',arms+'、長押し');}
  sub.setAttribute('aria-disabled',String(!ready));
  const mIcon=icons26[stage35?mainStyle35(weapon).glyph:weapon==='needle'?'needle':arms==='ガトリング'?'gatling':'machine'];
  const sIcon=icons26[stage35?subStyle35(kind).glyph:kind]??icons26.missile;
  if(mainIcon?.getAttribute('d')!==mIcon)mainIcon?.setAttribute('d',mIcon);
  if(subIcon?.getAttribute('d')!==sIcon)subIcon?.setAttribute('d',sIcon);
  const behind=kind==='mine'?r.pilots.filter(o=>{
   if(o===p||o.finishTime!=null||o.combat?.ejectUntil>r.elapsed)return false;
   const g=o.flight??o,dx=g.x-s.x,dz=g.z-s.z;
   return Math.hypot(dx,dz,g.y-s.y)<16&&dx*Math.sin(s.yaw)-dz*Math.cos(s.yaw)<-2;
  }).length:0;
  const directed35=face35==='front'?'↑ 前方':face35==='rear'?'↓ 後方':face35==='deploy'?'後方設置':'使用可';
  if(stage35){
   sub.dataset.facing35=cooldown>.05?'reload':ready?face35:'none';
   set(q('subNote'),guardLeft>0?'展開中 '+Math.max(.1,guardLeft).toFixed(1)+'秒':cooldown>.05?'再装填 '+cooldown.toFixed(1)+'秒':eject?'接続待ち':!r.combat.active?'待機':ready?directed35:'対象なし');
   const label=subLabel+'、'+q('subNote').textContent;
   if(sub.getAttribute('aria-label')!==label)sub.setAttribute('aria-label',label);
  }else set(q('subNote'),ready?(kind==='pulse'?'範囲内 '+num(c.subNearby)+'機':kind==='mine'?(behind?'後方 '+behind+'機':'設置可能'):SUB32[kind]&&c.subTarget==null?'使用可':'捕捉'):cooldown>.05?cooldown.toFixed(1)+'秒':eject?'接続待ち':r.combat.active?(kind==='pulse'?'範囲外':kind==='mine'?'設置中':'対象なし'):'待機');
  if(r.phase==='finished')set(stats,combatResult26(statsData,kind));
  Object.assign(q('raceHud').dataset,{combat:+!!r.combat.enabled,armed:+!!r.combat.active,load:Math.round(loading),eject:+eject,shield:+shield,heat:num(s.heat).toFixed(2),subready:+ready,subcool:cooldown.toFixed(2),target:c.target??'',subtarget:c.subTarget??'',aimQuality:sight.q.toFixed(3),maxLoad:cap,subKind:kind,mainClaws:+!marker.hidden,subMark:+!subMark.hidden,incoming:tends.length,combatStats:JSON.stringify(statsData),gameShots:r.combat.shots?.length??0});
 }
 return {reset,update,hide:()=>reset(false)};
}

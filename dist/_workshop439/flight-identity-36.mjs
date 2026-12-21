// Arcade motion profiles. Each row modifies a transient response, never a speed cap.
const frame=(bank,lean,wing,brake,settle)=>Object.freeze({bank,lean,wing,brake,settle});
const engine=(pitch,body,pulse,power)=>Object.freeze({pitch,body,pulse,power});
const zero=frame(1,0,1,1,1);
export const FRAMES36=Object.freeze({
 raven:frame(.97,.9,.96,1.02,1.04),rosefinch:frame(1.18,1.25,1.22,.92,1.13),victoria:frame(.87,.62,.94,1.05,1.01),
 archaeopteryx:frame(.91,-.65,1.05,1.02,.97),sociable:frame(1.04,.48,1.11,.98,1.07),ribbontail:frame(1.10,1.65,1.18,.98,1.10),
 gyr:frame(.94,.8,.91,1.03,.99),avocet:frame(1.15,1.12,1.26,.93,1.17),gannet:frame(.81,-1.33,.78,1.11,.93),
 peacock:frame(1.09,1.26,1.31,.98,1.08),crane:frame(.86,1.45,.87,.96,1.17),shrike:frame(1.20,.78,1.16,.93,1.13),
 hornbill:frame(.74,-1.92,.78,1.16,.94),frigate:frame(.88,2.25,.96,1.02,.97),
 falcon:frame(1,0,1,1,1),swallow:frame(1.12,1.4,1.21,.91,1.16),ostrich:frame(.77,-1.5,.79,1.13,.88),
 vulture:frame(.94,1,.93,1.09,.99),hummingbird:frame(1.18,-.4,1.29,.94,1.25),albatross:frame(.84,.9,.81,.86,.89),
 pelican:frame(.76,-1.8,.84,1.16,.85),eagle:frame(.90,-.8,1.08,1.08,.95),kingfisher:frame(1.06,2.2,1.13,.96,1.07),
 swift:frame(.91,2.8,.92,.94,1.01),woodpecker:frame(.96,.4,1,1.09,.99),owl:frame(.91,-.2,.86,.89,1.10)
});
export const ENGINES36=Object.freeze({
 sapiens:engine(.94,1.09,.95,1.12),nectar:engine(1.08,.79,.80,.92),arabesque:engine(1.01,.94,1.06,1.05),
 amber:engine(.90,1.03,.72,.98),campus:engine(1.03,.91,.99,.95),velvet:engine(.89,.87,.93,1.13),
 longtail:engine(.95,.93,.81,1.07),pivot:engine(1.19,.83,1.28,1.01),tugboat:engine(.85,1.12,.92,1.14),
 iris:engine(1.04,.86,1.15,.96),trim:engine(.87,.85,.77,.96),widevane:engine(1.13,.96,1.02,.98),
 torquevane:engine(.9,1.19,.94,1.05),ramair:engine(.96,1.12,1.15,1.03),
 sprinter:engine(1,1,1,1),feather:engine(1.15,.81,1.14,1.02),bison:engine(.84,1.16,.85,1.04),
 grim:engine(.92,1.08,1.05,1.08),spark:engine(1.17,.86,1.22,1.08),cruiser:engine(.912,.94,.86,1.04),
 mammoth:engine(.79,1.17,.76,1.09),atlas:engine(.88,1.11,.94,1.06),fallline:engine(1.08,.93,.89,1.08),
 redline:engine(1.18,1.04,1.16,1.04),ratchet:engine(.97,1.06,1.10,1.09),shade:engine(.83,.59,.66,.81)
});
export function engineProfile36(id){return ENGINES36[id]??ENGINES36.sprinter;}
export function flightIdentity36(loadout){
 const kit=loadout??{},p=kit.pilot??{},f=FRAMES36[kit.craftId]??zero;
 const tech=(p.technique??3)-3,bal=(p.balance??3)-3;
 return {bank:f.bank,lean:f.lean,wing:f.wing,brake:f.brake,
   settle:f.settle*(1+.032*bal),bankResponse:f.settle*(1+.07*tech),pitchResponse:1+.024*tech,
   pilotLean:.58*tech-.55*bal,jet:engineProfile36(kit.engineKind)};
}

const labels=Object.freeze({
 fan40:'ファンスタビライズ',cruise40:'クルーズ・オフ',
 encore:'アンコール',hoverstep:'ホバーステップ',waterskim:'ウォータースキム',fallline:'フォールライン',
 hyenapass:'ハイエナパス',mechanic:'フィールドメカニック',glide:'グライド',scavenger:'スカベンジャー',
 nonstop:'ノンストップ', highground:'ハイグラウンド',piercedive:'ピアシングダイブ', 'perfect-line':'パーフェクトライン',dodge:'エッジランナー','heavy-impact':'ヘビーインパクト'
});
const token=(key,name,mode)=>({key,name,mode});
const mode=(key,name,a,b)=>a?token(key,name,'active'):b?token(key,name,'ready'):null;
const active=(key,name,state)=>mode(key,name,state,false);
const local=(r,p)=>r.pilots.filter(q=>q!==p&&q.finishTime==null&&!(q.combat?.ejectUntil>r.elapsed)&&!(q.combat?.shieldUntil>r.elapsed));
const block=(r,a,b)=>{const x=(r.obstacles??r.combat?.obstacles)?.(a,b);return x!==false&&x!=null;};
const victorReady=(r,p,targets)=>{
 const range=p.combat?.mainRange??0,face=Math.cos(p.pitch||0),fx=Math.sin(p.yaw||0)*face,fy=Math.sin(p.pitch||0),fz=-Math.cos(p.yaw||0)*face;
 if(range<=3)return false;
 return targets.filter(q=>{
  const x=q.x-p.x,y=q.y-p.y,z=q.z-p.z,d=Math.hypot(x,y,z);
  return d>3&&d<=range&&(x*fx+y*fy+z*fz)/d>=.72&&!(p.routeLock&&q.routeLock&&p.routeLock!==q.routeLock)&&!block(r,p,q);
 }).length>=2;
};
export function cueStates36(r,p){
 const f=p.flight,a=p.abilities32??{},s=p.combat??{},l=p.loadout,t=r.elapsed,activeKeys=[];
 const add=x=>{if(x)activeKeys.push(x);};
 const pilot=l.pilotId,frame=l.craftId,support=l.supportKind,eng=l.engineKind;
 const targets=pilot==='victor'||support==='jammer'?local(r,p):[];
 if(pilot==='axel')add(mode('edge','エッジランナー',f.edge>0,f.edgeCooldown===0));
 if(pilot==='sena')add(mode('line','パーフェクトライン',t-(p.perfectLineAt??-Infinity)<.45,false));
 if(pilot==='bruno')add(mode('heavy','ヘビーインパクト',false,f.boosting));
 if(pilot==='rave')add(mode('hyena','ハイエナパス',false,a.hijackReady<=t&&Array.from(r.staggers32??[]).some(([,x])=>x.source!==p.id&&t-x.time<=3)));
 if(pilot==='mint')add(mode('encore','アンコール',a.encoreUntil>t,a.quick?.[0]?.t>=t-2&&a.encoreReady<=t));
 if(pilot==='glenn')add(mode('veteran','ベテラン',p.slipstream?.veteran34>0,p.slipstream?.seconds>.6));
 if(pilot==='dorothy')add(mode('mechanic','フィールドメカニック',false,s.load>0&&p.itemIntent?.item!=null));
 if(pilot==='victor'){const can=victorReady(r,p,targets);add(mode('air','エアスペリオリティ',can&&!f.fire&&f.heat>0,can));}
 if(pilot==='kai')add(mode('skim','ウォータースキム',a.skimBoostUntil>t,a.skimUntil>t));
 if(pilot==='luca')add(mode('quiet','ノンストップ',a.nonstop&&f.boosting,a.nonstop));
 if(pilot==='rocca')add(mode('trigger','トリガーハッピー',t-(s.ventAt32??-Infinity)+5<.4&&s.ventAt32>t,s.streak32>=6&&!(s.ventAt32>t)));
 if(pilot==='noel')add(mode('blind','ブラインドスポット',t-(s.sneakAgain32??-Infinity)+5<.4&&s.sneakAgain32>t,s.sneak32?.ready>t));

 if(frame==='raven')add(active('adapt438','アダプティブフレーム',l.gearMass>32));
 if(frame==='rosefinch'||frame==='archaeopteryx'||frame==='ribbontail')add(active('frame438',l.craft.system,a.frameUntil438>t&&!f.braking));
 if(frame==='victoria')add(active('guard438','グレイスガード',!f.boosting&&s.damage?.until>t&&s.damage?.kind==='sub'));
 if(frame==='sociable')add(active('colony438','コロニーリンク',!f.fire&&f.heat>0&&r.pilots.filter(q=>q!==p&&!q.combat?.ejectUntil&&q.finishTime==null&&Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<15).length>=2));
 if(eng==='sapiens')add(active('engine438','リカバリードライブ',a.engineUntil438>t&&!f.braking));
 if(eng==='arabesque')add(active('mid438','アラベスク',f.kph>=l.speed*.55&&f.kph<l.speed*.8));
 if(eng==='amber')add(active('burn438','アンバー',f.boosting&&a.engineBurn438>=2));
 if(support==='sylphide'||support==='satin')add(active('cool438',support==='sylphide'?'シルフィード':'サテン',a.supportUntil438>t&&!f.fire&&f.heat>0));
 if(support==='vertebra')add(active('vert438','ヴァーテブラ',Math.abs(f.velocityPitch??0)>.35&&!f.fire&&f.heat>0));
 if(frame==='gyr')add(mode('wing441','整流翼',a.foldUntil441>t,a.foldArmed441));
 if(frame==='avocet')add(active('yaw441','片翼旋回',a.pivotTurn441>t));
 if(frame==='gannet')add(mode('wake441','ウェイクダクト',(p.slipstream?.release441??-Infinity)+.8>t,p.slipstream?.seconds>.8));
 if(frame==='peacock')add(active('fan40','ファンスタビライズ',a.fan40>t));
 if(frame==='crane')add(active('lock40','スタティックロック',a.static40>=1.2));
 if(frame==='frigate')add(active('cruise40','クルーズ・オフ',a.cruise40>t));
 if(s.plateUntil40>t)add(active('plate40','正面防護板',true));
 if(s.anchorUntil40>t)add(active('anchor40','旋回応答低下',true));
 if(p.draftBlock40>t)add(active('wake40','後流が乱された',true));
 if(frame==='falcon')add(mode('dive','ダイブアクセル',f.dive,f.diveClock>.25));
 if(frame==='swallow')add(active('tail','テイルシフト',Math.abs(f.bank)>.18&&!f.braking));
 if(frame==='ostrich')add(mode('hold','アンストッパブル',f.steadyLevel>0,f.steadyTime>.45));
 if(frame==='vulture')add(active('hunt','スカベンジャー',a.scavenger));
 if(frame==='hummingbird')add(mode('hover','ホバーステップ',a.hoverUntil>t,a.brake>=.3&&a.hoverReady<=t));
 if(frame==='albatross')add(mode('glide','グライド',a.glideOn,a.glide>1.3));
 if(frame==='pelican')add(active('cargo','カーゴベイ',f.boosting&&l.gearMass>37));
 if(frame==='eagle')add(mode('high','ハイグラウンド',false,s.target!=null&&p.projection?.vertical-(r.pilots[s.target]?.projection?.vertical??Infinity)>3));
 if(frame==='kingfisher')add(mode('pierce','ピアシングダイブ',false,f.dive||f.velocityPitch<-.53));
 if(frame==='swift')add(mode('sonic','ソニックライン',a.straight>=2,a.straight>=1.25));
 if(frame==='woodpecker')add(active('drum','ドラミング',s.drumming32?.n>1&&s.drumming32.at+1>=t));
 if(frame==='owl')add(active('silent','サイレントフライト',s.stealth32));

 if(eng==='fallline')add(mode('fall','フォールライン',a.fallUntil>t,a.dive>.22&&a.fallReady<=t));
 // What is signalled here is a condition in the live rules, never an extra perk.
 if(support==='aimcradle')add(active('cradle441','捕捉履歴',s.lock35?.phase==='lost'&&t-s.lock35.last<=.45));
 if(support==='finstop')add(active('fin441','横流れ収束',f.slideDuration43>0));
 if(support==='rudderguard')add(active('rudder441','ラダーガード',f.rudderLit441>t));
 if(support==='turnbrace')add(active('turnbrace','ターンブレース',f.braking));
 if(support==='resonance')add(active('damp40','レゾナンスダンパー',s.damage?.until>t&&(s.hitTrain36?.count>1||s.damage.kind==='contact')));
 if(support==='lamella')add(active('lamella','爆風軽減',s.lamella40>t));
 if(support==='targetrelay')add(active('relay40','捕捉維持',s.relayActive40));
 if(support==='sealduct')add(active('duct40','ブースト冷却',f.boosting&&f.fire));
 if(support==='tank')add(active('tank','タンク 残りわずか',f.boosting&&f.boost*l.boostSeconds<2));
 if(support==='shield')add(active('shield','防御膜',s.deflectUntil>t));
 if(support==='gyro')add(active('gyro','ジャイロ姿勢復帰',Math.abs(f.hit)>.035||Math.hypot(f.arcadePush?.x??0,f.arcadePush?.z??0)>.12));
 if(support==='quickvalve')add(active('valve','クイックバルブ',f.quickResponsiveness32>0));
 if(support==='airintake')add(active('intake','リング延長',p.ringUntil>t&&p.ringUntil-t<.42));
 if(support==='submagazine')add(active('mag','再装填短縮',s.subReadyAt>t));
 if(support==='altimeter')add(active('alt','高所冷却',!f.fire&&f.heat>0&&p.projection?.vertical>=p.projection?.halfH/3));
 if(support==='impactguard')add(active('guard','インパクトガード',s.damage?.kind==='contact'&&s.damage?.until>t));
 if(support==='quickcooler')add(active('cool','過熱復帰短縮',f.overheat>0));
 if(support==='heatsink')add(active('sink','ヒートシンク',f.fire&&f.heat>.02));
 if(support==='jammer')add(active('jam','誘導捕捉妨害',targets.some(q=>{
  const g=q.combat,base=(g?.subKind==='jackal'?s.load/Math.max(1,s.maxLoad??l.toughness)>=.7?.4:.8:0)+(s.stealth32?.22:0);
  return g?.subTarget===p.id&&!g.lockReady32&&t-g.buildSince32+1e-6>=base;
 })));
 return activeKeys;
}
export function newIdentityCue36(){return {previous:new Map(), until:0, text:'', phase:'',color:''};}
export function updateIdentityCue36(old,r,p,events,now){
 const states=cueStates36(r,p), prev=old.previous,next=new Map(states.map(a=>[a.key,a])), fresh=[];
 for(const v of states)if(prev.get(v.key)?.mode!==v.mode)fresh.push(v);
 for(const [k,v] of prev)if(v.mode==='active'&&!next.has(k))fresh.push({...v,mode:'ended'});
 old.previous=next;
 const exact=events.find(e=>e.pilot===p.id&&labels[e.type==='ability32'?e.ability:e.type]);
 const reaper=p.loadout.supportKind==='reaper'&&events.some(e=>e.type==='eject'&&e.source===p.id&&e.target!==p.id);
 const v=exact?token(exact.type,labels[exact.type==='ability32'?exact.ability:exact.type],'active'):
  reaper?token('reaper','リーパー修復','active'):fresh.find(x=>x.mode==='active')??fresh.find(x=>x.mode==='ready')??fresh[0];
 if(v&&(now>=old.until-.66||exact||reaper)){
  old.text=v.name;old.phase=v.mode;old.until=now+(v.mode==='active'?1.15:v.mode==='ready'?.72:.65);
 }
 return old;
}

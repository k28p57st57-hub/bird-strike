import {boostMin41} from './flight-maneuvers-41.mjs';
import {mainSpec39} from './balance-39.mjs';
import {GEAR, getLoadout, PRODUCTION_BALANCE440 as PRODUCTION_BALANCE40} from './loadouts-25.mjs';
import {SUB32, subCooldown32} from './combat-spec-32.mjs';
import {HAZARD36} from './race-hazards-36.mjs';
import {ARCADE_HEAT} from './flight-core.mjs';

// Only presentation copy is authored here. Values that decide a race are read
// from the same loadout, heat and ability specifications as the race engine.
export const fit33=(kit,balance=PRODUCTION_BALANCE40)=>getLoadout(kit.pilotId,kit.packId,kit.gear,balance);
const f=(label,value,unit='',sense=0,note='')=>({label,value,unit,sense,note});
const legacyMain={
 machine:{range:34,damage:12,shots:1,interval:ARCADE_HEAT.shotGap,hold:ARCADE_HEAT.hold},
 needle:{range:38,damage:14,shots:3,interval:.40,hold:ARCADE_HEAT.hold},
 gattling:{range:23,damage:12,shots:1,interval:.05,hold:3.25,spool:.32}
};
const legacySub={
 missile:{damage:80,shots:3}, pulse:{range:12.5,damage:60},mine:{range:0,damage:HAZARD36.mine.load}
};
const percent=x=>Math.round(x*10000)/100;
export const format33=x=>String(Math.round(x*100)/100);
export function fittedStats33(h){
 return [f('通常最高速',h.speed,'km/h',1),f('推力',h.thrust,'N',1),f('旋回指標',h.mobility,'',1),f('耐久上限',h.toughness,'',1),
 f('積載上限',h.payload,'kg',1),f('装備の重量',h.gearMass,'kg',-1),f('総重量',h.mass,'kg',-1),f('ブースト容量',h.boostSeconds,'秒',1),f('点火に必要な残量',Math.round(boostMin41(h.packId)*100),'%',-1),
 f('加速応答',percent(h.accel),'%',1,'基準応答を100とした係数。飛行中の条件効果は別。'),
 f('旋回応答',percent(h.response),'%',1,'入力への反応。旋回指標とは別に体重、技量、装備が影響。'),
 f('姿勢復帰',percent(h.stability)*(h.gearChoices.support==='gyro'?1.2:1),'%',1,'装備の常時補正を含む。基準応答を100とした係数。')];
}
export function frameBaseStats33(h){
 const c=h.craft;
 return [f('通常最高速',h.baseSpeed??c.speed,'km/h'),f('推力',h.baseThrust440??c.thrust,'N'),f('旋回指標',c.mobility),f('耐久上限',h.toughness),
  f('積載上限',c.payload,'kg'),f('ブースト容量',h.baseBoostSeconds??c.boost,'秒'),f('点火に必要な残量',Math.round(boostMin41(h.packId)*100),'%')];
}
const subConditions={
 sidejet:'左右の近い相手を捕捉。コース内へ戻れる範囲で横へ押す。',
 anchor:'前方をロック。誘導弾の命中時だけ、相手の旋回を一時弱める。',
 crossbolt:'前方をロック。発射後は捕捉方向へ直進し、追尾しない。',
 deflector:'ロック不要。正面からメイン弾が来る直前に使う。',
 wakecutter:'ロック不要。後方に短時間の回避可能な乱流を置く。',
 missile:'前方の相手を捕捉し、ロック完了。',pulse:'周囲に効果が届く相手がいる。',mine:'後方に設置。接触・置き直し・レース終了まで残り、自機にも有効。',
 jackal:'前方のロック完了。高負荷の相手を優先。',flashpulse:'ロック不要。近くで自機を捕捉中の相手に有効。',
 skynet:'前方に設置。置き直し・レース終了まで残り、自機も減速。',wasp:'前方のロック完了。最大3機に分配し、1機に集中しない。',
 thunderfall:'前方のロック完了。予告地点の外へ回避できる。',ramshield:'ロック不要。正面で接触する直前が有効。',
 smoketail:'ロック不要。自機の後方に展開。',bunker:'前方のロック完了。命中した機体に付着。',ghost:'ロック不要。追尾を受けてから展開する。'
};
const PILOT_INFO={
 axel:['敵弾を自分の操縦で寸前回避する','2秒間加速。再発動まで5秒。','警告が出たら、進路から横に切り返してかわす。'],
 sena:['ゲート中央の金色の環を機体中心で通過する','ブーストを最大1秒補給。各ゲート・各周1回。','曲がり終えたら次のゲートの中心に機首を合わせる。'],
 bruno:['自分が通常ブースト中に相手と接触する','相手への接触負荷＋50％、自分への接触負荷−50％。','横に並んだ相手に、加速して進路を譲らず競り合う。'],
 rave:['他の選手が崩した機体を3秒以内に抜く','ブーストを0.6秒補給。再使用5秒。','前の2機が撃ち合っていたら、崩れた側を抜ける進路へ。'],
 mint:['2秒以内に急上昇と急降下を連続入力する','1秒間、横操縦時の旋回応答＋15％。再使用5秒。','起伏区間で上下を切り返し、その直後に曲がる。'],
 glenn:['前走機の後流に1秒以上入る','後流を外れても0.8秒効果を維持。','後流を拾ってから横へ出て、その勢いで並ぶ。'],
 dorothy:['コースアイテムを取得する','機体負荷を最大耐久の4％分回復。','被弾したら、近いアイテムへ走行ラインをずらす。'],
 victor:['前方の射程と視界に2機以上を捉え、射撃を止める','冷却＋25％。他効果との合計は＋35％まで。','混戦で熱が上がったら、前の集団を捉えたまま一息置く。'],
 kai:['飛行空域の下側20％を1秒飛び、3秒以内に急上昇する','上昇に伴う速度低下を一度、約0.62秒間無効化。','低いルートを取ってから、合流手前で急上昇する。'],
 luca:['4秒間、攻撃せず被弾もしない','ブーストの消費−10％。','逃げ切りたい長い直線では撃たずに加速へ集中する。'],
 rocca:['独立した8回の発射を連続で命中させる','熱を15ポイント放出。再使用5秒。','複数機に散らさず、一機の背後から安定して撃つ。'],
 noel:['同じ機体のすぐ背後を1.2秒間追う','次の初弾のスタッガー蓄積＋2。再使用5秒。','旋回が終わるまで背後につき、正面に捉えてから撃つ。']
};
export const abilityHelp33=id=>PILOT_INFO[id]??[];
export const partCondition33=id=>subConditions[id]??'';
export function candidateStats33(h,slot){
 const id=h.gearChoices[slot],item=GEAR[id];
 switch(slot){
 case 'pilot': {
  const p=h.pilot,prior=p.number<=3&&!h.craft.boostFactor;
  return [f('体重',p.mass,'kg',-1,'軽いほど加速・旋回応答に有利。'),
   f('テクニック',p.technique,'/5',1,prior?'基本3選手 × 基本3機では補正なし。':'旋回と操縦応答に影響。'),
   f('バランス',p.balance,'/5',1,prior?'基本3選手 × 基本3機では補正なし。':'被弾後の姿勢復帰に影響。')];
 }
 case 'frame':{const stats=fittedStats33(h);return [...stats.slice(0,5),...stats.filter(x=>x.label==='点火に必要な残量')];}
 case 'main':{
  const m=mainSpec39(id,h.weapon39)??legacyMain[id], heat=h.gearChoices.support==='heatsink'?.88:1;
  const per=m.spread?m.damage/m.shots:m.damage;
  const steps=[f('射程',m.range,'m',1),f(m.shots>1?'組の間隔':'発射間隔',m.interval,'秒',-1,id==='needle'?'3発の間隔は0.08秒。':id==='metronome'?'3発の間隔は0.17秒。':id==='scissor'?'左右から同時に2発。中距離で収束。':m.spool?'空転 '+format33(m.spool)+' 秒。':m.floor?'連射時の最短 '+format33(m.floor)+' 秒。':''),
   m.heatPerShot==null?f('過熱まで',m.hold/heat,'秒',1,'冷えた状態から押し続けた場合の目安。')
    :f('発熱',percent(m.heatPerShot*heat),'%/操作',-1,'1回の発射操作ごと。'),
   f('1発の負荷',per,'',1,m.shots>1?m.shots+'発。すべて当たれば '+format33(per*m.shots)+'。':''),
   f('過熱後の復帰',(m.cooldown??ARCADE_HEAT.overheat)*(h.gearChoices.support==='quickcooler'?.8:1),'秒',-1),f('重量',item.mass,'kg',-1)];
  if(m.chargedDamage)steps.splice(4,0,f('充填時の負荷',m.chargedDamage,'',1,'撃つのを '+m.chargePause+' 秒止めて充填。'+(h.weapon39?'充填弾は命中した機体を一瞬だけ減速させる。':'')));
  if(h.weapon39&&id==='longbow')steps[0]={...steps[0],note:'遠くまで届く高速弾。補正は弾を出す瞬間だけ。'};
  if(h.weapon39&&id==='blaster')steps[3]={...steps[3],note:'近いほど散弾1発の負荷が増す。離れると散り、1発の効きも弱くなる。'};
  if(h.weapon39&&id==='harpoon')steps[3]={...steps[3],note:'先に当たった機体をわずかに減速。貫通先の2機目は半分の負荷。'};
  return steps;
 }
 case 'sub':{
  const q=SUB32[id]??legacySub[id], d=q.damage+(q.delayedDamage??0);
  return [f('再使用',subCooldown32(id,h.gearChoices.support),'秒',-1),
   ...(d?[f('最大負荷／機',id==='missile'?d*q.shots:d,'',1,id==='missile'?q.shots+'発がすべて命中した場合。':'')]:[]),
   ...(q.range&&!['net'].includes(q.behavior??id)?[f('射程',q.range,'m',1)]:[]),
   ...(q.effect?[f(q.behavior==='splash'?'着弾まで':q.behavior==='attach'?'追撃まで':q.behavior==='net'?'通過時の減速':'効果時間',q.behavior==='net'?Math.round(100*HAZARD36.net.slow):q.effect,q.behavior==='net'?'%':'秒')]:[]),
   f('重量',item.mass,'kg',-1)];
 }
 case 'engine':return [f('推力',h.thrust,'N',1),f('通常最高速',h.speed,'km/h',1),f('旋回指標',h.mobility,'',1),
  f('重量',item.mass,'kg',-1)];
 case 'support':return [f('重量',item.mass,'kg',-1),f('ブースト容量',h.boostSeconds,'秒',1),f('点火に必要な残量',Math.round(boostMin41(h.packId)*100),'%',-1),f('サブ再使用',subCooldown32(h.gearChoices.sub,id),'秒',-1)];
 default:return [];
 }
}
export function contextualTrade33(h,slot){
 const id=h.gearChoices[slot];
 return id==='bison'?'推力＋'+format33((GEAR.bison.thrust-1)*100)+'％ ／ 通常最高速−'+format33((1-PRODUCTION_BALANCE40.bisonSpeed)*100)+'％'
  :id==='feather'?'旋回性能＋'+format33((GEAR.feather.mobile-1)*100)+'％ ／ 推力−'+format33((1-GEAR.feather.thrust)*100)+'％'
  :id==='redline'?'通常最高速＋'+format33((GEAR.redline.speed-1)*100)+'％ ／ 加速−'+format33((1-GEAR.redline.accel)*100)+'％'
  :GEAR[id]?.action;
}
export function comparison33(before,after){
 return after.flatMap(row=>{
  const old=before.find(x=>x.label===row.label&&x.unit===row.unit);
  if(!old)return [];
  const diff=Math.round((row.value-old.value)*100)/100;
  return [{...row,from:old.value,to:row.value,diff,judgment:diff===0?'同じ':!row.sense?'条件次第':diff*row.sense>0?'有利':'不利'}];
 });
}

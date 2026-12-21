// Versioned tuning for aircraft only. The frame tag is carried with each loadout;
// older fixtures and saved configurations never silently opt into new physics.
const rows={
 falcon:[0,0,0,0,'30°を超える急降下を0.5秒続けると加速。緩い姿勢に戻して1.5秒経つと解除。'],
 swallow:[0,0,0,0,'旋回による失速を70％抑える。エアブレーキ中は対象外。'],
 ostrich:[0,0,35,0,'通常最高速の78％以上を0.8・1.6・2.4秒維持すると、衝撃耐性が段階的に上がる。'],
 vulture:[0,0,0,0,'前方の高負荷機（耐久上限の65％以上）を捕捉中、最高速＋6％、加速＋12％。遮蔽で解除。'],
 hummingbird:[0,0,0,0,'0.3秒以上のエアブレーキを解除すると1.8秒、再加速＋22％。再使用4秒。'],
 albatross:[0,0,0,0,'ブーストせず水平飛行を1.7秒保つと、通常回復に加えて毎秒0.27秒分のブーストを回復。'],
 pelican:[0,0,0,0,'加速計算でメイン・サブの重量を65％軽減。積載や旋回の重量は変わらない。'],
 eagle:[0,0,0,.15,'自機より2.6m以上低い機体への命中で、スタッガー蓄積＋25％。'],
 kingfisher:[0,0,0,0,'急降下で正面から接触すると押し返しが強まり、自機への反動を抑える。'],
 swift:[0,0,0,0,'直線で2秒ごとに最高速＋1％（最大3％）。大旋回・制動・姿勢崩れで解除。'],
 woodpecker:[0,0,0,0,'同じ相手に1.18秒以内で別の発射を続けて命中させると、スタッガー蓄積が最大25％増加。'],
 owl:[0,0,0,0,'無攻撃・無被弾を2.65秒続けるとソナーから消える。至近距離、攻撃、被弾で解除。'],
 peacock:[0,0,0,0,'無被弾のロールを完了すると1.8秒間、旋回応答＋18％。再使用4.5秒。'],
 crane:[0,0,0,.15,'入力を抑えた安定飛行を1秒続けると、一度捕捉した相手の捕捉猶予＋0.6秒。'],
 shrike:[0,0,0,0,'射程内の捕捉が20％速い。相手が見えない場所では新規捕捉しない。'],
 hornbill:[0,0,0,0,'正面の主武装による負荷を14％軽減し、正面接触の反動も20％抑える。'],
 frigate:[0,0,0,0,'1.2秒以上ブーストして安定姿勢で解除。2.25秒のあいだ自然な減速を緩和。再使用8秒。'],
 penguin:[0,0,0,0,'通常ブースト中の強い横舵で旋回応答を強化。旋回中は消費＋15％。制動・回避と同時には発動しない。'],
 'bee-eater':[0,0,0,0,'前方の迎撃可能な誘導弾をメイン射撃で落とす。成功後の再使用待ちは5秒。'],
 magpie:[0,0,0,0,'セル回復の余剰を半分、最大1.35秒分蓄える。次の点火で消費し、解除で残りは失う。'],
 kiwi:[0,0,0,0,'設置物や周期妨害を他機より早く察知し、到達時の危険を予測する。防御や自動回避は行わない。'],
 gyr:[0,0,0,0,'高速水平飛行から上昇に入ると2秒間、上昇による失速を40％抑える。大きく姿勢を崩すと解除。'],
 avocet:[0,0,0,0,'スライド後、同方向の横舵を入れると最大1.5秒、旋回応答＋21％。逆舵・制動で解除。'],
 gannet:[0,125,0,.28,'後流の中を0.8秒飛ぶと、離脱後も効果が最大1.9秒かけて消える。'],
 raven:[0,0,0,0,'純正より重い装備の加速・旋回ペナルティを軽減する。積載上限は変わらない。'],
 rosefinch:[0,0,0,0,'エアスライド終了後1.65秒、通常の再加速＋12％。再使用4秒。制動中や姿勢崩れ中は無効。'],
 victoria:[0,0,0,0,'ブーストしていない間、サブの直撃負荷を12％軽減。範囲攻撃と主武装は対象外。'],
 archaeopteryx:[0,0,0,0,'通常ブーストを3秒休んだ後の点火から1.55秒、消費−14％。解除すると終了。'],
 sociable:[0,0,0,0,'周囲に2機以上いる間、射撃を止めると冷却＋19％。他の冷却と合計＋35％まで。'],
 ribbontail:[0,0,0,0,'強い横舵を0.6秒続け、舵を戻すと1.45秒間、再加速＋10％。再使用5秒。']
};
export const FRAME_440=Object.freeze(Object.fromEntries(Object.entries(rows).map(([id,row])=>[id,Object.freeze(row)])));
export const F440=Object.freeze({hover:[1.8,4],fan:[1.8,4.5],cruise:[2.25,8],glide:1.7,fold:2,avocet:1.5,wake:1.9,slide:[1.65,4],quiet:[1.55,3],tail:[1.45,5],intercept:5,crane:1,owl:2.65});
const cap=v=>Math.min(1,Math.max(0,Number.isFinite(v)?v:0));
export const frame440=p=>p?.loadout?.frame440===true;
export function pulseFrame440(p,time,hold=.63){
 if(!frame440(p)||!p.started||p.finishTime!=null||p.dnf||p.combat?.ejectUntil)return;
 p.frameFlash440=Math.max(p.frameFlash440??0,time+hold);
}
export function clearFrame440(p){
 if(!frame440(p))return;
 p.frameAbility440=null;p.frameFlash440=0;p.frameWarning440=false;
}
// Describe the effects already applied by their owners. No alternate eligibility
// path: this state is presentation only, never used for a shot, physics, or AI.
export function syncFrameAbility440(r,p,c){
 if(!frame440(p))return;
 if(!p.started||p.finishTime!=null||p.dnf||p.combat?.ejectUntil||p.recovery?.mode==='outside'){
  clearFrame440(p);return;
 }
 const f=p.flight,l=p.loadout,b=p.combat,a=p.abilities32??{},t=r.elapsed,old=p.frameAbility440;
 let mode='ready',progress=0,remaining=0;
 const active=(v=1)=>{mode='active';progress=v;};
 const charge=v=>{mode='charging';progress=v;};
 const passive=()=>{mode='passive';progress=0;};
 const timed=(end,ready,span,cd,valid=true)=>{
  if(end>t&&valid){active((end-t)/span);remaining=end-t;}
  else if(ready>t){mode='cooldown';remaining=ready-t;progress=1-remaining/(cd||span);}
 };
 switch(l.packId){
 case 'falcon': if(f.dive)active(1);else if(f.diveClock>0)charge(f.diveClock/.5);break;
 case 'swallow': if(!f.braking&&Math.abs(c?.x??0)>.065)active(Math.abs(c.x));break;
 case 'ostrich': if(f.steadyLevel>0)active(f.steadyLevel/3);else if(f.steadyTime>0)charge(f.steadyTime/2.4);break;
 case 'vulture': if(a.scavenger)active();break;
 case 'hummingbird': timed(a.hoverUntil,a.hoverReady,...F440.hover,!f.braking&&!(b?.staggerUntil>t));if(mode==='ready'&&a.brake>0)charge(a.brake/.3);break;
 case 'albatross': if(a.glideOn&&f.boost<.999&& !f.boosting)active();else if(a.glide>0&&a.glide<F440.glide)charge(a.glide/F440.glide);break;
 case 'pelican': passive();if(f.frameAccelWeight440)active();break;
 case 'eagle': break;
 case 'kingfisher': if(f.dive||f.velocityPitch<-.53)charge(1);break;
 case 'swift': if(a.straight>=2)active(Math.floor(a.straight/2)/3);else if(a.straight>0)charge(a.straight/2);break;
 case 'woodpecker': if(b?.drumming32?.at+1.18>=t&&b.drumming32.n>=2)active((b.drumming32.n-1)/5);else if(b?.drumming32?.at+1.18>=t)charge(.16);break;
 case 'owl': if(b?.stealth32)active();else if(b)charge((t-Math.max(b.lastAttack32,b.hitAt,b.resumedAt32??0,0))/F440.owl);break;
 case 'peacock': timed(a.fan40,a.fanCD40,...F440.fan,!f.braking&&!(b?.staggerUntil>t));if(mode==='ready'&&f.rollDuration>0)charge(.55);break;
 case 'crane': if(b?.static40&&b.lock35)active(b.lock35.progress??1);else if(a.static40>0)charge(a.static40/F440.crane);break;
 case 'shrike': if(b?.snap40&&b.lock35&&b.lock35.phase!=='locked'&&b.lock35.phase!=='lost')active(b.lock35.progress);break;
 case 'hornbill': passive();break;
 case 'frigate': timed(a.cruise40,a.cruiseCD40,...F440.cruise,!!c?.frameCruise440);if(mode==='ready'&&a.boostTime40>0)charge(a.boostTime40/1.2);break;
 case 'penguin': if(f.vector42&&f.boosting)active(Math.abs(f.vector42));break;
 case 'bee-eater': timed(0,b?.interceptReady42,0,F440.intercept);if(mode==='ready'&&b?.interceptCue42!=null)charge(1);break;
 case 'magpie': if(f.reserveSpend42>0)active(f.reserveSpend42/1.35);else if(f.reserve42>0)charge(f.reserve42/1.35);else passive();break;
 case 'kiwi': if(b?.echoTrap42||p.frameWarning440)active();break;
 case 'gyr': timed(a.foldUntil441,0,F440.fold,F440.fold,f.velocityPitch>0);if(mode==='ready'&&(a.foldClock441>0||a.foldArmed441))charge(a.foldArmed441?1:a.foldClock441/.7);break;
 case 'avocet': timed(a.pivotTurn441,0,F440.avocet,F440.avocet,!!c?.framePivot440);if(mode==='ready'&&f.slideDuration43>0)charge(.7);break;
 case 'gannet':
  if(p.slipstream?.keep441>0)active(p.slipstream.keep441);else if(p.slipstream?.seconds>0)charge(p.slipstream.seconds/.8);break;
 case 'raven': passive();if(f.frameAccelWeight440)active();break;
 case 'rosefinch': timed(a.frameUntil438,a.frameReady438,...F440.slide,!!c?.frameWindow440);if(mode==='ready'&&f.slideDuration43>0)charge(.75);break;
 case 'victoria': if(!f.boosting)passive();break;
 case 'archaeopteryx': timed(a.frameUntil438,0,F440.quiet[0],F440.quiet[1],f.boosting);if(mode==='ready'&&!f.boosting)charge(a.quiet438/F440.quiet[1]);break;
 case 'sociable': if(t-(b?.colonyAt440??-Infinity)<.034&&f.heat>0)active();break;
 case 'ribbontail': timed(a.frameUntil438,a.frameReady438,...F440.tail,!!c?.frameWindow440);if(mode==='ready'&&a.turn438>0)charge(a.turn438/.6);break;
 }
 if(p.frameFlash440>t){mode='active';progress=Math.max(progress,.14);remaining=0;}
 const pulse=(old?.pulse??0)+Number(mode==='active'&&old?.mode!=='active');
 const dst=p.frameAbility440??={};
 Object.assign(dst,{mode,progress:cap(progress),pulse,remaining,side:Math.sign(c?.x??0),label:l.craft.system});
}

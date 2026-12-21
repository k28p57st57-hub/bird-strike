import {FRAME_440} from './frame-ability-440.mjs';
import {CRAFT438,GEAR438,IDS438} from './catalog-438.mjs';
import {CRAFT441, GEAR441, IDS441} from './catalog-441.mjs';
import {CRAFT42} from './frame-catalog-42.mjs';
import {CRAFT40,GEAR40,IDS40} from './garage-catalog-40.mjs';
import {FRAME_TUNING39} from './balance-39.mjs';
import {FRAME_TUNING37,frameTuning37} from './balance-37.mjs';
// Immutable, separable pilot, frame and standard equipment catalogue.
const records=o=>Object.freeze(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,Object.freeze({id:k,...v})])));
export const PILOTS=records({
 axel:{number:1,familyFrame:'falcon',callSign:'AXEL',color:'#b25746',role:'飛び込みと回避から抜く',name:'アクセル',mass:66,technique:3,balance:3,ability:'エッジランナー',action:'寸前の手動回避で2秒加速（再使用5秒）', tagline:'古い双発機で、今日も海へ。'},
 sena:{number:2,familyFrame:'swallow',callSign:'SENA',color:'#6079ae',role:'ゲート中央を縫って加速',name:'セナ',mass:49,age:18,technique:5,balance:2,ability:'パーフェクトライン',action:'ゲート中央を通過するとブーストを1秒補給（各ゲート・各周1回）',tagline:'AILE専属テストパイロット。妥協のない一筆で抜く。'},
 bruno:{number:3,familyFrame:'ostrich',callSign:'BRUNO',color:'#bd984e',role:'接触戦で前に出る',name:'ブルーノ',mass:112,age:32,technique:2,balance:5,ability:'ヘビーインパクト',action:'ブースト中の機体接触で与える負荷＋50％、受ける負荷−50％',tagline:'元貨物輸送士。穏やかな大男の、譲らない直線。'},
 rave:{number:4,familyFrame:'vulture',callSign:'RAVE',color:'#8359a8',name:'レイヴ',age:24,mass:71,technique:4,balance:3,ability:'ハイエナパス',action:'他の選手が崩した機体を3秒以内に抜くと0.6秒補給。再使用5秒。',role:'混戦に割り込む追撃屋',tagline:'元ストリートレーサー。大混戦を笑ってすり抜ける。'},
 mint:{number:5,familyFrame:'hummingbird',callSign:'MINT',color:'#48ad98',name:'ミント',age:20,mass:45,technique:5,balance:1,ability:'アンコール',action:'2秒以内に急上昇と急降下を組み合わせると旋回応答が一時上昇。再使用5秒。',role:'止まってかわし、飛び出す',tagline:'明るい配信者。観客への手振りも、急旋回も忘れない。'},
 glenn:{number:6,familyFrame:'albatross',callSign:'GLENN',color:'#737d89',name:'グレン',age:47,mass:82,technique:4,balance:4,ability:'ベテラン',action:'後流に1秒以上入ったあと、離脱しても0.8秒効果を維持。',role:'滑空で次の直線に備える',tagline:'元年間王者。古い革の手袋を引き、風が変わるのを待つ。'},
 dorothy:{number:7,familyFrame:'pelican',callSign:'DOROTHY',color:'#bf693c',name:'ドロシー',age:29,mass:88,technique:2,balance:5,ability:'フィールドメカニック',action:'コースアイテム取得時に最大耐久の4％を修復。',role:'積載量を火力に換える',tagline:'出走前の最後の点検まで自分の仕事。油染みは勲章。'},
 victor:{number:8,familyFrame:'eagle',callSign:'VICTOR',color:'#b39555',name:'ヴィクター',age:35,mass:91,technique:3,balance:5,ability:'エアスペリオリティ',action:'前方の射程・視界に2機以上いる間、射撃停止中の冷却を25％速める。',role:'高低差を火力に換える',tagline:'静かに敬礼する教官。高所で旋回を終えたときが勝負。'},
 kai:{number:9,familyFrame:'kingfisher',callSign:'KAI',color:'#308a8b',name:'カイ',age:21,mass:64,technique:4,balance:3,ability:'ウォータースキム',action:'空域下側20％を1秒飛ぶと、3秒以内の急上昇で一度だけ速度低下を無効化。',role:'急降下から一撃離脱',tagline:'元飛び込み選手。熟考よりも、水を切る瞬間で答える。'},
 luca:{number:10,familyFrame:'swift',callSign:'LUCA',color:'#df5747',name:'ルカ',age:22,mass:52,technique:3,balance:2,ability:'ノンストップ',action:'4秒間攻撃も被弾もしないとブースト消費を10％軽減。',role:'直線にすべてを賭ける',tagline:'ゴーグルを下ろすと無口になる速度記録挑戦者。'},
 rocca:{number:11,familyFrame:'woodpecker',callSign:'ROCCA',color:'#b73751',name:'ロッカ',age:26,mass:68,technique:2,balance:4,ability:'トリガーハッピー',action:'独立した8回の発射が連続命中すると熱を15％放出。再使用5秒。',role:'一機を追い続ける連射屋',tagline:'元兵装試験員。銃身を確かめながら、楽しそうに笑う。'},
 noel:{number:12,familyFrame:'owl',callSign:'NOEL',color:'#6c5a8b',name:'ノエル',mass:50,technique:4,balance:2,ability:'ブラインドスポット',action:'同じ機体の背後を1.2秒追うと次の初弾の蓄積＋2。再使用5秒。',role:'背後に忍び寄る奇襲機',tagline:'眠そうな金色の目。旗が落ちる頃には音もなく後ろにいる。'}
});
const parts=(...ids)=>Object.freeze(ids);
export const GEAR=records({
 machine:{name:'マシンガン',mass:8}, missile:{name:'ミサイルポッド',mass:5},
 sprinter:{name:'スプリンター',mass:3}, tank:{name:'ブーストタンク',mass:3,boost:2}, 
 needle:{name:'ニードル',mass:7}, pulse:{name:'パルスジェネレーター',mass:8}, feather:{name:'フェザー',mass:5,mobile:1.15,thrust:.95},
 gattling:{name:'ガトリング',mass:12}, mine:{name:'マインディスペンサー',mass:5,tag:'後ろに残るコース障害',action:'後方に1基設置。誰かに当たるか、置き直すまで残る。自機にも当たる。',weakness:'前方への攻撃はできない。上下・左右から回避可能。'}, bison:{name:'バイソン',mass:12,thrust:1.25,speed:.95},
 shield:{name:'リアクティブシールド',mass:6,tag:'自動全周防御',action:'射撃または罠の被弾で自動展開。2秒間、対象の負荷を30％軽減（再発動まで15秒）。',weakness:'接触・コース障害は対象外。ボタン操作不要。'},
 hyena:{name:"ハイエナ",mass:10,tag:"休射で次弾充填",action:"休射1.5秒で次弾を強化。",weakness:"連射を続けると充填されない。"},
 jackal:{name:"ジャッカル",mass:8,tag:"消耗した機体を追う",action:"負荷の大きい相手を優先。",weakness:"遮蔽と動きで振り切られる。"},
 grim:{name:"グリム",mass:9,tag:"高速域向けエンジン",action:"最高速80％以上で加速＋15％、低速は−5％。",weakness:"発進や復帰後に弱い。"},
 reaper:{name:"リーパー",mass:5,tag:"撃墜で修復",action:"自分の撃墜で最大耐久の15％分を修復。",weakness:"撃墜できなければ発動しない。"},
 twinbee:{name:"ツインビー",mass:5,tag:"軽量二連、近距離向け",action:"短い間隔で左右の銃口から交互に発射。",weakness:"離れた相手に届きにくい。"},
 flashpulse:{name:"フラッシュパルス",mass:6,tag:"周囲のロック解除",action:"周囲の敵による捕捉を短時間止める。",weakness:"すでに飛来中の弾は止めない。"},
 spark:{name:"スパーク",mass:4,tag:"発進を助ける",action:"最高速60％未満で加速＋18％。",weakness:"高速域では効果がない。"},
 quickvalve:{name:"クイックバルブ",mass:3,tag:"急上下をすばやく",action:"急上昇・急降下の姿勢応答を15％改善。",weakness:"通常旋回は変わらない。"},
 longbow:{name:"ロングボウ",mass:11,tag:"遠距離単発",action:"長射程の速い一発。",weakness:"発射間隔が長い。"},
 skynet:{name:"スカイネット",mass:8,tag:"電磁網で進路妨害",action:"前方に残る電磁網を1基設置。自機を含め、進入した機体を16％減速。",weakness:"上下・左右から回避可能。置き直すと旧ネットを撤去。"},
 cruiser:{name:"クルーザー",mass:7,tag:"ブーストを節約",action:"ブースト消費−12％、初速の伸び−5％。",weakness:"出足は鈍くなる。"},
 airintake:{name:"エアインテーク",mass:4,tag:"リング延長",action:"加速リングの効果を0.4秒延長。",weakness:"エアブレーキで解除される。"},
 blaster:{name:"ブラスター",mass:15,tag:"近距離の散弾",action:"数本の弾を扇状に放つ。",weakness:"離れるほど一機に集まりにくい。"},
 wasp:{name:"ワスプ",mass:15,tag:"複数機へ分配",action:"前方の最大3機に1発ずつ。",weakness:"一機には集中しない。"},
 mammoth:{name:"マンモス",mass:14,tag:"重装備の加速補助",action:"装備40kgで最大加速＋15％。",weakness:"軽装時の伸びは小さい。"},
 submagazine:{name:"サブマガジン",mass:7,tag:"再使用短縮",action:"サブ再使用時間−12％。",weakness:"連続使用はできない。"},
 talon:{name:"タロン",mass:13,tag:"二発一組",action:"上下の砲身が交互に反動。",weakness:"続けると熱くなる。"},
 thunderfall:{name:"サンダーフォール",mass:12,tag:"下方の範囲妨害",action:"前下方の予告地点に一度だけ爆発。",weakness:"円の外や上へ避けられる。"},
 atlas:{name:"アトラス",mass:10,tag:"上昇時の落速を抑える",action:"上昇による速度低下を30％軽減。",weakness:"水平の最高速は上がらない。"},
 altimeter:{name:"アルティメーター",mass:4,tag:"高所で冷却",action:"飛行空域の上側3分の1で冷却＋15％。",weakness:"ほかの冷却効果との合計に上限がある。"},
 harpoon:{name:"ハープーン",mass:10,tag:"二機まで貫通",action:"二機目へのダメージは半分。",weakness:"遮蔽物には止められる。"},
 ramshield:{name:"ラムシールド",mass:9,tag:"接触用の盾",action:"1.35秒、前方での接触負荷と反動を30％軽減。接触の押し返しが強くなる。",weakness:"射撃では無敵にならない。"},
 fallline:{name:"フォールライン",mass:6,tag:"降下の出口で加速",action:"急降下から水平へ戻すと短時間の推力上昇。",weakness:"直線巡航だけでは発動しない。"},
 impactguard:{name:"インパクトガード",mass:4,tag:"接触後の姿勢を維持",action:"機体接触時の姿勢の乱れを30％軽減。",weakness:"射撃の負荷は減らない。"},
 vector:{name:"ベクター",mass:6,tag:"速い軽量弾",action:"弾速が速く位置を合わせて撃ちやすい。",weakness:"単発の負荷は低い。"},
 smoketail:{name:"スモークテイル",mass:5,tag:"後方の誘導妨害",action:"短い煙で通過した誘導を弱める。",weakness:"通常弾は止めない。"},
 redline:{name:"レッドライン",mass:5,tag:"最高速に特化",action:"最高速＋2％、加速−12％。",weakness:"旋回や減速後に速度を戻しにくい。",speed:1.02,accel:.88},
 quickcooler:{name:"クイッククーラー",mass:3,tag:"過熱から復帰",action:"オーバーヒートからの復帰−20％。",weakness:"通常の連射時間は伸ばさない。"},
 jackhammer:{name:"ジャックハンマー",mass:12,tag:"連射で回転が上がる",action:"撃ち続けるほど発射間隔が短くなる。",weakness:"最大連射は熱がたまりやすい。"},
 bunker:{name:"バンカー",mass:9,tag:"吸着して時間差で爆発",action:"初回命中後、短い予告を出して追加爆発。",weakness:"射出後の予備機には引き継がない。"},
 ratchet:{name:"ラチェット",mass:8,tag:"連射中の加速",action:"メインを1秒以上継続し最高速未満なら加速＋8％。",weakness:"最高速そのものは上がらない。"},
 heatsink:{name:"ヒートシンク",mass:5,tag:"発熱を抑える",action:"メイン発熱−12％。",weakness:"長く撃ち続ければ過熱する。"},
 whisper:{name:"ウィスパー",mass:7,tag:"控えめな発射光",action:"奇襲向けの中距離銃。",weakness:"発射すれば隠密は終わる。"},
 ghost:{name:"ゴースト",mass:7,tag:"誘導をそらすデコイ",action:"誘導を引く偽機を短時間展開。",weakness:"得点と接触判定はない。"},
 shade:{name:"シェイド",mass:6,tag:"推進光と音を抑える",action:"噴射と周囲に漏れる音を抑える。",weakness:"速度・加速は向上しない。"},
 jammer:{name:"ジャマー",mass:4,tag:"誘導捕捉を遅らせる",action:"自機への誘導ロック完了に＋0.2秒。",weakness:"メインへの万能防御ではない。"},
 gyro:{name:"ジャイロスタビライザー",mass:4,tag:"被弾後の姿勢復帰",action:"被弾と接触からの姿勢復帰を20％速める。",weakness:"スタッガー時間や機体負荷は減らない。"},
 ...GEAR40,
 ...GEAR441,...GEAR438
});
export const CRAFT=records({
 falcon:{typeCode:'AR-01',maker:'AERON',role:'急降下から加速',name:'ファルコン',mass:18,payload:30,speed:418,thrust:4300,mobility:70,toughness:800,boost:5,gear:parts('machine','missile','sprinter','tank'),system:'ダイブアクセル',action:'30°を超える急降下を0.5秒続けると加速'},
 swallow:{typeCode:'AR-07',maker:'AERON',role:'切り返しで速度を残す',name:'スワロー',mass:21,payload:28,catalogSpeed:345,speed:394,thrust:3400,mobility:92,toughness:650,boost:6,gear:parts('needle','pulse','feather','gyro'),system:'テイルシフト',action:'旋回による速度損失を半減。エアブレーキは対象外'},
 ostrich:{typeCode:'BW-08',maker:'BULWARK',role:'被弾の中で速度を維持',name:'オーストリッチ',mass:55,payload:55,catalogSpeed:360,speed:410,thrust:7200,mobility:38,toughness:1300,boost:4,gear:parts('gattling','mine','bison','shield'),system:'アンストッパブル',action:'通常最高速の80％以上を1・2・3秒維持して衝撃への耐性が上昇'},
 vulture:{name:"ヴァルチャー",typeCode:"NX-02",maker:"NOX",role:"弱った前機に食らいつく",mass:32,speed:402,thrust:4800,mobility:64,toughness:900,payload:36,boost:5,boostFactor:1.58,gear:parts("hyena","jackal","grim","reaper"),system:"スカベンジャー",action:"高負荷の前方機を捕捉中は最高速＋6％、加速＋10％。"},
 hummingbird:{name:"ハミングバード",typeCode:"VX-03",maker:"VEXEL",role:"低速から急に切り返す",mass:15,speed:379,thrust:3700,mobility:98,toughness:580,payload:22,boost:5,boostFactor:1.6,gear:parts("twinbee","flashpulse","spark","quickvalve"),system:"ホバーステップ",action:"0.3秒以上の制動を解除すると0.65秒、加速＋25％。"},
 albatross:{name:"アルバトロス",typeCode:"AR-12",maker:"AERON",role:"水平滑空で次の加速を準備",mass:31,speed:403,thrust:4500,mobility:55,toughness:860,payload:35,boost:6,boostFactor:1.53,gear:parts("longbow","skynet","cruiser","airintake"),system:"グライド",action:"水平飛行を2秒続けると少しずつブーストを補給。"},
 pelican:{name:"ペリカン",typeCode:"BW-14",maker:"BULWARK",role:"重装備を運ぶ大容量機",mass:62,speed:383,thrust:7300,mobility:34,toughness:1450,payload:62,boost:4,boostFactor:1.66,gear:parts("blaster","wasp","mammoth","submagazine"),system:"カーゴベイ",action:"加速計算に限りメインとサブの重量を半分にする。"},
 eagle:{name:"イーグル",typeCode:"BW-21",maker:"BULWARK",role:"高い位置から崩しを狙う",mass:46,speed:400,thrust:6800,mobility:55,toughness:1130,payload:47,boost:5,boostFactor:1.61,gear:parts("talon","thunderfall","atlas","altimeter"),system:"ハイグラウンド",action:"空域内で自機より明確に低い相手へのスタッガー蓄積＋20％。"},
 kingfisher:{name:"キングフィッシャー",typeCode:"VX-05",maker:"VEXEL",role:"降下中の接触を利用",mass:24,speed:405,thrust:5000,mobility:73,toughness:830,payload:33,boost:5,boostFactor:1.54,gear:parts("harpoon","ramshield","fallline","impactguard"),system:"ピアシングダイブ",action:"急降下中の接触負荷は相手＋25％、自機−25％。"},
 swift:{name:"スイフト",typeCode:"VX-09",maker:"VEXEL",role:"長い直線で差をつける",mass:17,speed:424,thrust:3100,mobility:52,toughness:590,payload:21,boost:4,boostFactor:1.48,gear:parts("vector","smoketail","redline","quickcooler"),system:"ソニックライン",action:"直線で2秒ごとに最高速＋1％（最大3％）。大旋回・制動・崩れで終了。"},
 woodpecker:{name:"ウッドペッカー",typeCode:"NX-06",maker:"NOX",role:"狙う一機を決めて崩す",mass:36,speed:392,thrust:5100,mobility:64,toughness:1000,payload:40,boost:5,boostFactor:1.56,gear:parts("jackhammer","bunker","ratchet","heatsink"),system:"ドラミング",action:"同じ相手への連続命中で蓄積補正が最大20％。中断か対象変更で終了。"},
 owl:{name:"アウル",typeCode:"NX-11",maker:"NOX",role:"目視だけで追う背後の奇襲機",mass:23,speed:398,thrust:3900,mobility:81,toughness:670,payload:29,boost:5,boostFactor:1.57,gear:parts("whisper","ghost","shade","jammer"),system:"サイレントフライト",action:"無攻撃3秒後は敵のソナーから消える。至近距離、攻撃、被弾で解除。"},
 ...CRAFT40,
 ...CRAFT42,
 ...CRAFT441,...CRAFT438
});
export const PACKS=CRAFT;
export const ROSTER32=Object.freeze(Object.values(PILOTS).map(p=>Object.freeze({pilot:p.id,frame:p.familyFrame,number:p.number})));
export const GEAR_SLOTS=Object.freeze({
 main:parts('machine','needle','gattling',"hyena","twinbee","longbow","blaster","talon","harpoon","vector","jackhammer","whisper",...IDS40.main,...IDS441.main,...IDS438.main),sub:parts('missile','pulse','mine',"jackal","flashpulse","skynet","wasp","thunderfall","ramshield","smoketail","bunker","ghost",...IDS40.sub,...IDS441.sub,...IDS438.sub),
 engine:parts('sprinter','feather','bison',"grim","spark","cruiser","mammoth","atlas","fallline","redline","ratchet","shade",...IDS40.engine,...IDS441.engine,...IDS438.engine),support:parts('tank','shield',"gyro","reaper","quickvalve","airintake","submagazine","altimeter","impactguard","quickcooler","heatsink","jammer",...IDS40.support,...IDS441.support,...IDS438.support)
});
export const SLOT_KEYS=parts(...Object.keys(GEAR_SLOTS));
const frameFor=id=>Object.hasOwn(CRAFT,id)?CRAFT[id]:CRAFT.falcon;
export const defaultGear=packId=>Object.freeze(Object.fromEntries(SLOT_KEYS.map((key,i)=>[key,frameFor(packId).gear[i]])));
export function normalizeGear(gear,packId){
 const base=defaultGear(packId);
 return Object.freeze(Object.fromEntries(SLOT_KEYS.map(key=>{
  const v=gear?.[key];
  return [key,GEAR_SLOTS[key].includes(v)?v:base[key]];
 })));
}
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export const PRODUCTION_BALANCE31=Object.freeze({bisonSpeed:0.97});
export const PRODUCTION_BALANCE33=Object.freeze({bisonSpeed:.97,stage33:true,loadLimit33:.04,ostrichSpeed33:412,
 frameOffsets33:Object.freeze({falcon:-5,hummingbird:12,pelican:6,woodpecker:5,owl:3})});
export const PRODUCTION_BALANCE37=Object.freeze({...PRODUCTION_BALANCE33,stage37:true,frameTuning37:FRAME_TUNING37});
export const PRODUCTION_BALANCE39=Object.freeze({...PRODUCTION_BALANCE37,stage39:true,frameTuning37:FRAME_TUNING39});
export const PRODUCTION_BALANCE40=Object.freeze({...PRODUCTION_BALANCE39,stage40:true});
export const PRODUCTION_BALANCE440=Object.freeze({...PRODUCTION_BALANCE40,frame440:true});
export const frameAction440=(id)=>FRAME_440[id]?.[4]??CRAFT[id]?.action;
export const PERFECT_LINE_RADIUS=1.9; // 15 m nominal, enlarged to ~18.5 m diameter to reward reachable precision at Bayfront scale.
const cache=new Map();
export function getLoadout(pilotId='axel',craftId='falcon',selection, balance){
 const pilot=Object.hasOwn(PILOTS,pilotId)?PILOTS[pilotId]:PILOTS.axel, craft=frameFor(craftId);
 const frame440=balance?.frame440===true, [deltaSpeed,deltaThrust,deltaTough,deltaBoost]=frame440?(FRAME_440[craft.id]??[0,0,0,0]):[0,0,0,0];
 const gearChoices=normalizeGear(selection,craft.id), ids=SLOT_KEYS.map(key=>gearChoices[key]);
 const standard=ids.every((key,i)=>key===craft.gear[i]);
 const id=pilot.id+':'+craft.id+(standard?'':':'+ids.join(':'));
 const bison=gearChoices.engine==='bison'&&Number.isFinite(balance?.bisonSpeed)?clamp(balance.bisonSpeed,.93,1):GEAR.bison.speed;
 const highPayloadPenalty=Number.isFinite(balance?.highPayloadPenalty)?clamp(balance.highPayloadPenalty,0,.2):0;
 const t33=balance?.stage33===true, lift33=t33&&Number.isFinite(balance?.ostrichSpeed33)?clamp(balance.ostrichSpeed33,410,417):410;
 const loadLimit33=t33&&Number.isFinite(balance?.loadLimit33)?clamp(balance.loadLimit33,0,.08):0;
 const nominal33=t33&&Number.isFinite(balance.frameOffsets33?.[craft.id])?clamp(balance.frameOffsets33[craft.id],-12,15):0;
 const tune=frameTuning37(balance,craft.id);
 const cacheId=id+(frame440?'@440':'')+(t33?'@33:'+lift33+':'+loadLimit33+':'+nominal33:'')+
  (balance?.stage37?'@37:'+tune.speed+':'+tune.accel+':'+tune.boost+':'+tune.seconds:'')+(balance?.stage39?'@39':'')+(bison!==GEAR.bison.speed||highPayloadPenalty?'@'+bison+':'+highPayloadPenalty:'');
 if(cache.has(cacheId))return cache.get(cacheId);
 const gear=Object.freeze(ids.map(k=>GEAR[k])), gearMass=gear.reduce((v,g)=>v+g.mass,0);
 const mod=key=>gear.reduce((v,g)=>v*(g[key]??1),1), baseSpeed=(craft.id==='ostrich'?lift33:craft.speed)+nominal33+tune.speed+deltaSpeed, speed=Math.round(baseSpeed*(gearChoices.engine==='bison'?bison:mod('speed'))*100)/100;
 const mass=gearMass+pilot.mass+craft.mass, thrust=Math.round((craft.thrust+deltaThrust)*mod('thrust')), mobility=Math.round(craft.mobility*mod('mobile')*100)/100;
 // Translated to bounded gameplay coefficients; exact Falcon × Axel handling is kept.
 const stockGearMass=(craft.id==='swallow'?parts('needle','pulse','feather','tank'):craft.gear).reduce((m,id)=>m+GEAR[id].mass,0);
 const stockEngine=GEAR[craft.gear[2]], payload=craft.payload, sparePayload=payload-gearMass;
 const loadFactor=clamp((1+(stockGearMass-gearMass)*(craft.id==='raven'&&gearMass>stockGearMass?(frame440?.65:.8):1)/145)*(mod('mobile')/(stockEngine.mobile??1)),.78,1.23);
 const massFactor=clamp(1+(.66-pilot.mass/100)*.19,.87,1.09)*loadFactor;
 const newFrame=!!craft.boostFactor, newPilot=pilot.number>3;
 const technique=newPilot||newFrame?1+(pilot.technique-3)*.041:1;
 const stability=newPilot||newFrame?1+(pilot.balance-3)*.05:1;
 const mobilityScale=clamp(.62+mobility/170,.80,1.255);
 const steer=(newFrame?mobilityScale:craft.id==='swallow'?1.24:craft.id==='ostrich'?.84:1)*massFactor*technique;
 const response=(newFrame?clamp(.54+mobility/150,.78,1.24):craft.id==='swallow'?1.19:craft.id==='ostrich'?.89:1)*massFactor*technique;
 const accelMass=craft.id==='pelican'?mass-(frame440?.65:.5)*(gear[0].mass+gear[1].mass):mass;
 const effectiveMass=craft.id==='raven'&&gearMass>stockGearMass?accelMass-(gearMass-stockGearMass)*.2:accelMass;
 const baseAccel=craft.id==='falcon'?1.2*clamp(1+(.66-pilot.mass/100)*.19,.87,1.09)*mod('thrust')*(pilot.mass+craft.mass+stockGearMass)/mass:Math.max(.9,Math.min(1.6,1.2*(thrust/effectiveMass)/(4300/103)));
 const payloadAccelScale=1-highPayloadPenalty*clamp((gearMass/payload-.8)/.2,0,1);
 const speedLoadFactor=1-loadLimit33*clamp((gearMass/payload-.72)/.28,0,1)*clamp((baseSpeed-400)/18,0,1);
 const accel=baseAccel*payloadAccelScale*speedLoadFactor*mod('accel')*tune.accel;
 const baseBoostSeconds=craft.boost+tune.seconds+deltaBoost, boostSeconds=baseBoostSeconds+gear.reduce((v,g)=>v+(g.boost??0),0)+(gearChoices.support==='modular'&&gearMass/payload<=.7?.55:0);
 const result=Object.freeze({id,pilot,craft,gear,pilotId:pilot.id,craftId:craft.id,packId:craft.id,gearMass,mass,payload,sparePayload,gearChoices,standard,valid:sparePayload>=0,legal:sparePayload>=0,over:Math.max(0,-sparePayload),weightClass:mass<100?'軽量':mass<155?'中量':'重量',
  speed,baseSpeed,maxSpeed:speed,thrust,mobility,toughness:craft.toughness+deltaTough,boostSeconds,baseBoostSeconds,mainKind:gearChoices.main,subKind:gearChoices.sub,engineKind:gearChoices.engine,supportKind:gearChoices.support,
  ...(frame440?{frame440,stockGearMass440:stockGearMass,baseThrust440:craft.thrust+deltaThrust}:{}),weapon39:!!balance?.stage39,perfectLine:pilot.id==='sena',edgeRunner:pilot.id==='axel',heavyImpact:pilot.id==='bruno',tailShift:craft.id==='swallow',diveAccel:craft.id==='falcon',steady:craft.id==='ostrich',shield:gearChoices.support==='shield',
  steer,response,stability,accel,payloadAccelScale,speedLoadFactor,boostFactor:(craft.boostFactor??(craft.id==='swallow'?1.77:craft.id==='ostrich'?1.78:1.47))+tune.boost});
 if(cache.size>=8192)cache.delete(cache.keys().next().value);
 cache.set(cacheId,result);return result;
}

import {PLATE42} from './shield-42.mjs';
// Bayfront fictional competitive paint-and-load scoring. Distances use game units.
const m=(name,range,damage,interval,heatPerShot,stagger,speed,arc,more={})=>Object.freeze({name,range,damage,interval,heatPerShot,stagger,speed,arc,shots:1,cooldown:2.5,...more});
export const MAIN32=Object.freeze({
 corvus:m('コルヴス',39,15,.19,.048,1.05,91,.39),
 blossom:m('ブロッサム',31,10,.135,.041,.72,82,.43),
 diadem:m('ディアデム',35,57,.58,.158,3.4,85,.38,{shots:3,spread:.075}),
 stratum:m('ストラタム',37,36,.44,.105,2.0,89,.38),
 weaver:m('ウィーバー',36,12,.68,.126,.84,88,.4,{shots:4,delays:[0,.08,.16,.24]}),
 silk:m('シルク',48,25,.66,.168,1.45,113,.35,{shots:2,delays:[0,.065]}),
 doublet:m('ダブレット',42,23,.63,.095,1.45,103,.386,{shots:2,delays:[0,.09],paired441:true}),
 stitch:m('ステッチ',28,10,.121,.024,.65,82,.44,{alternating:true,cross441:12}),
 breaker:m('ブレーカー',17,51,.72,.143,4.2,65,.48,{cooldown:2.6,radiusX:1.8}),
 scissor:m('シザー',43,26,.5,.104,1.45,88,.38,{shots:2,converge:23,hitRadius:1.08}),
 metronome:m('メトロノーム',39,20,.72,.137,1.4,95,.43,{shots:3,delays:[0,.17,.34]}),
 thorn:m('ソーン',30,26,.60,.113,3.05,103,.43),
 bulkhead:m('バルクヘッド',20,79,.67,.196,3.4,70,.47,{radiusX:3.5}),
 squall:m('スクオール',42,9,.12,.018,.48,86,.41),
 hyena:m('ハイエナ',42,45,.55,.126,2,76,.36,{chargePause:1.5,chargedDamage:120,chargedStagger:6}),
 twinbee:m('ツインビー',22,8,.075,.024,.58,76,.50,{alternating:true}),
 longbow:m('ロングボウ',52,77,.82,.218,3.7,102,.33),
 blaster:m('ブラスター',18,75,.66,.20,3.6,66,.49,{shots:5,spread:.14}),
 talon:m('タロン',31,34,.52,.19,1.8,76,.42,{shots:2,delays:[0,.095]}),
 harpoon:m('ハープーン',39,45,.52,.139,2.2,84,.36,{pierce:2}),
 vector:m('ベクター',42,18,.22,.061,1.15,106,.38),
 jackhammer:m('ジャックハンマー',28,12,.17,.038,.74,76,.46,{ramp:.49,floor:.083}),
 whisper:m('ウィスパー',34,22,.26,.074,1.4,78,.40,{quiet:true})
});
const s=(name,range,damage,cool,behavior,more={})=>Object.freeze({name,range,damage,cool,behavior,stagger:0,shots:1,...more});
export const SUB32=Object.freeze({
 omen:s('オーメン',43,96,12.2,'hunter',{stagger:2.4,follow:.70}),
 petalshot:s('ペタルショット',24,49,7,'hunter',{stagger:1.1,follow:.59}),
 courtier:s('クルティエ',35,37,11.5,'courtier438',{stagger:1.35,shots:2}),
 fossil:s('フォッシル',27,88,11.2,'hunter',{stagger:2.3,follow:.88,duration:1.45}),
 shuttle:s('シャトル',28,52,7.8,'bolt',{stagger:1.4}),
 pearl:s('パール',40,72,13,'hunter',{stagger:2,follow:.95}),
 crownpod:s('クラウン',40,70,11.5,'crown441',{stagger:2.1}),
 sidecar:s('サイドカー',31,76,9.8,'sidecar441',{stagger:1.6}),
 keel:s('キール',0,0,11,'keel441',{effect:1.45}),
 sidejet:s('サイドジェット',8.5,19,11,'side',{effect:.25}),
 anchor:s('アンカー',38,50,12,'anchor',{effect:.6,stagger:1.35}),
 crossbolt:s('クロスボルト',36,84,9.5,'bolt',{effect:.45,stagger:2.4}),
 deflector:s('ディフレクター',0,0,14,'plate',{effect:.8}),
 wakecutter:s('ウェイクカッター',0,0,12,'wake',{effect:2.5}),
 jackal:s('ジャッカル',55,180,10,'hunter',{stagger:4}),
 flashpulse:s('フラッシュパルス',14,0,12,'disrupt',{effect:.65}),
 skynet:s('スカイネット',27,0,13,'net',{effect:.72}),
 wasp:s('ワスプ',49,100,14,'swarm',{shots:3,stagger:2.4}),
 thunderfall:s('サンダーフォール',35,128,12,'splash',{stagger:3.4,effect:.65}),
 ramshield:s('ラムシールド',0,0,10,'ram',{effect:1}),
 smoketail:s('スモークテイル',0,0,12,'smoke',{effect:2.3}),
 bunker:s('バンカー',43,78,11,'attach',{stagger:1.8,delayedDamage:77,effect:1}),
 ghost:s('ゴースト',0,0,14,'decoy',{effect:2.25})
});
export const legacySubCooldown=Object.freeze({missile:8,pulse:12,mine:6});
export function subCooldown32(key,support,stage42=false){return (stage42&&key==='deflector'?PLATE42.cooldown:SUB32[key]?.cool??legacySubCooldown[key]??8)*(support==='submagazine'?.88:1);}

const rec=(name,mass,price,tag,action,weakness,extra={})=>Object.freeze({name,mass,price,tag,action,weakness,stage40:true,...extra});
export const GEAR40=Object.freeze({
 scissor:rec('シザー',9,0,'二条収束','離れた銃口から同時に2発。中距離で狙いが重なる。','近距離と収束点より先では散りやすい。'),
 sidejet:rec('サイドジェット',8,0,'側方への噴流','側方の近い相手を片側へ軽く押し出す。','遠方・正面には届かず、コース外まで押さない。'),
 iris:rec('アイリス',7,0,'ロールで速度維持','ロール時の前進の速度損失を約63％軽減。スライドには適用されない。','通常最高速−1.5％。',{speed:.985}),
 turnbrace:rec('ターンブレース',4,0,'制動時の応答','エアブレーキ中の旋回応答を10％向上。','通常時には効果なし。'),
 metronome:rec('メトロノーム',9,450,'三拍点射','0.17秒刻みで3発を点射。','続けて撃つまで間があり接近戦は苦手。'),
 anchor:rec('アンカー',7,400,'低負荷の誘導妨害','命中時0.6秒間、相手の旋回応答−12％。','負荷は低く、効果は重複しない。'),
 trim:rec('トリム',6,320,'水平姿勢で省電力','水平かつ小舵でのブースト消費−8％。','常時推力−4％。',{thrust:.96}),
 resonance:rec('レゾナンスダンパー',4,230,'衝撃振動を抑える','連続被弾・接触による短い姿勢振動を15％軽減。','機体負荷やスタッガー時間は変わらない。'),
 thorn:rec('ソーン',8,410,'軽量衝撃弾','負荷は小さいが単発のスタッガー蓄積が高い。','再発射に時間がかかる。'),
 crossbolt:rec('クロスボルト',8,420,'高速非誘導','正面の捕捉方向へ高速で直進する。','発射後の追尾なし。旋回されると弱い。'),
 widevane:rec('ワイドベーン',5,300,'エア機動 再使用短縮','ロールとスライドの共通待ち時間を9％短縮する。','通常推力−4％。',{thrust:.96}),
 targetrelay:rec('ターゲットリレー',3,210,'サブ捕捉維持','捕捉済みで視界内の目標の猶予＋0.15秒。','距離や遮蔽の制約は維持。'),
 bulkhead:rec('バルクヘッド',14,500,'近距離の幅広単発','近距離へ幅のある単発。爆風ではなく一機に命中。','射程端で負荷が低下し、熱がこもりやすい。'),
 deflector:rec('ディフレクター',10,470,'正面の防護板','1.5秒、正面メイン弾の負荷を42％、正面の飛翔弾を30％まで軽減。吸収上限は最大負荷の8.5％。','横・後ろやコース障害には無効。再使用9秒（補助で短縮可）。'),
 torquevane:rec('トルクベーン',10,380,'制動姿勢を安定','制動中の横への姿勢の乱れと慣性を抑える。','通常最高速−1％。',{speed:.99}),
 lamella:rec('ラメラ',8,250,'爆風用の層状装甲','間接的な爆風・範囲攻撃の負荷−15％。','直撃・障害・接触には効かない。'),
 squall:rec('スクオール',7,370,'持続する軽量連射','低発熱で長く撃てる軽量弾。','一発の負荷・蓄積が低く、遠距離で減衰。'),
 wakecutter:rec('ウェイクカッター',8,430,'追走を崩す乱流','後方に2.5秒の乱流。追走機の姿勢を乱し後流効果を中断。','負荷なし。脇や上下へ避けられる。'),
 ramair:rec('ラムエア',7,360,'高速の入りを節約','最高速80％以上で開始したブーストだけ消費−10％。','低速推力−6％。'),
 sealduct:rec('シールダクト',4,230,'ブースト中に冷却','ブースト中のメイン発熱−15％。','同条件のブースト消費＋5％。')
});
const frame=(name,typeCode,maker,role,mass,payload,speed,thrust,mobility,toughness,boost,boostFactor,gear,system,action,price)=>Object.freeze({name,typeCode,maker,role,mass,payload,speed,thrust,mobility,toughness,boost,boostFactor,gear:Object.freeze(gear.split(' ')),system,action,price,stage40:true});
export const CRAFT40=Object.freeze({
 peacock:frame('ピーコック','AR-31','AERON','回転直後の切り返し',28,37,396,4800,80,850,5.2,1.52,'scissor sidejet iris turnbrace','ファンスタビライズ','手動ロール終了後0.7秒、旋回応答＋18％。再使用4秒。',0),
 crane:frame('クレイン','AR-25','AERON','姿勢を整えて中距離精射',26,34,401,4400,60,780,6,1.48,'metronome anchor trim resonance','スタティックロック','水平小舵で1.2秒飛ぶと、視界・射程内のメイン捕捉猶予＋0.25秒。',1300),
 shrike:frame('シュライク','VX-14','VEXEL','短い隙を狙う軽量機',19,28,402,4200,83,650,5,1.55,'thorn crossbolt widevane targetrelay','スナップサイト','メイン捕捉の立ち上がり時間を約15％短縮。',1200),
 hornbill:frame('ホーンビル','BW-27','BULWARK','正面から詰める装甲機',49,53,383,6400,45,1180,5.6,1.62,'bulkhead deflector torquevane lamella','フロントカスク','正面から受けるメイン弾の負荷−10％。機首で押し込むときの接触反動を軽減。',1400),
 frigate:frame('フリゲート','NX-18','NOX','伸びた速度を水平で保つ',24,32,407,4200,59,730,5.8,1.49,'squall wakecutter ramair sealduct','クルーズ・オフ','1.2秒以上のブーストを解除すると水平小舵で0.7秒、減速緩和。再使用8秒。',1350)
});
const kits=Object.values(CRAFT40).map(c=>c.gear);
export const IDS40=Object.freeze(Object.fromEntries(['main','sub','engine','support'].map((k,i)=>[k,Object.freeze(kits.map(g=>g[i]))])));
export const REWARD_FRAME40='peacock';
export const SHOP_FRAMES40=Object.freeze(['crane','shrike','hornbill','frigate']);

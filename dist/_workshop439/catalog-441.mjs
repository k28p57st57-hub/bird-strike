const f=(name,typeCode,maker,mass,payload,speed,thrust,mobility,toughness,boost,boostFactor,gear,system,action,role,weakness,price,tagline)=>Object.freeze({name,typeCode,maker,mass,payload,speed,thrust,mobility,toughness,boost,boostFactor,boostMin:.35,gear:Object.freeze(gear.split(' ')),system,action,role,weakness,price,tagline,stage441:true});
export const CRAFT441=Object.freeze({
 gyr:f('ファルコン・ジア','AR-26','AERON',26,32,414,4500,63,860,5,1.50,'doublet crownpod longtail aimcradle','整流翼','最高速85％以上で0.7秒の水平直進後、最初の緩い上昇で最大1.6秒、速度損失を35％緩和。','直線から登りの出口で抜く','急旋回、制動で解除。平地と降下に追加加速なし。',1600,'初代と同じ工具で開く、翼の下の古い点検口。'),
 avocet:f('アボセット','VX-17','VEXEL',16,23,392,3660,86,585,4.45,1.56,'stitch sidecar pivot finstop','片翼旋回','エアスライド終盤から0.35秒以内に同方向へ操舵すると、最大0.55秒、旋回応答が上がる。','片翼で狭い出口を取る','逆舵で解除し、無敵や速度維持は付かない。',1200,'狭い空路から生まれた。曲がる側だけ翼を畳めばいい。'),
 gannet:f('ガネット','BW-33','BULWARK',30,36,386,4700,55,940,5,1.57,'breaker keel tugboat rudderguard','ウェイクダクト','後流に0.8秒とどまってから横へ外れると、ドラフトが最大0.8秒で緩やかに消える。','集団の二番手から前に出る','単独先頭では発動せず、選手の後流持続とは重複しない。',1350,'先頭に立つまでは、正面の塗装がいちばん減る。')
});
const p=(name,mass,tag,action,weakness,extra={})=>Object.freeze({name,mass,tag,action,weakness,price:0,stage441:true,...extra});
export const GEAR441=Object.freeze({
 doublet:p('ダブレット',8,'中距離の二拍','一度の射撃で左右から0.09秒差の二連射。','二連射の後は次の射撃まで間が空く。'),
 crownpod:p('クラウン',6,'上下からの時差攻撃','異なる高度から時差で収束する一対。','横が空く。合計負荷に上限。'),
 longtail:p('ロングテール',5,'ブースト解除後の余韻','0.4秒以上点火してからの解除で最大0.65秒、巡航速度へ戻るのを緩める。','出足の加速が低く、再点火で解除。',{accel:.97}),
 aimcradle:p('照準架',3,'同じ目標の捕捉履歴','短い視点変更で捕捉履歴を保持。','新規捕捉は遅く、遮蔽中に補正なし。'),
 stitch:p('ステッチ',5,'近距離の交差弾','左右の銃口から交互に発射。中近距離で交差。','交点から離れると当たりづらい。'),
 sidecar:p('サイドカー',4,'スライド側の射線','直近のスライド側に少し離れてから前へ。','スライド履歴がなければ通常の前方射撃。'),
 pivot:p('ピボット',4,'制動後の点火','十分減速した後0.5秒内の点火で初動が鋭い。','ブースト総量は少なめ。',{boost:-.45}),
 finstop:p('フィンストップ',3,'スライドの横流れを抑制','スライド後半の横流れを早く収束。','横移動量も短くなる。'),
 breaker:p('ブレーカー',9,'至近距離の圧力弾','至近距離で相手の姿勢を崩しやすい。','射程端で急激に弱まる。発射間隔が長い。'),
 keel:p('キール',6,'背後に一時的な細い乱流','機体後方に一帯のみ。横切った機体の横流れが一度増す。','強制反転・直接負荷なし。すぐ消える。'),
 tugboat:p('タグボート',6,'重装の発進補助','積載率が高いほど低速域の加速を助ける。','中速以上では効果なし。最高速−1.5％。',{speed:.985}),
 rudderguard:p('ラダーガード',4,'側面接触に備える','横からの接触時に一度だけ機首のぶれを抑制。再使用6秒。','負荷と押し出し量は変えない。')
});
export const FRAMES441=Object.freeze(Object.keys(CRAFT441));
export const IDS441=Object.freeze(Object.fromEntries(['main','sub','engine','support'].map((k,i)=>[k,Object.freeze(FRAMES441.map(id=>CRAFT441[id].gear[i]))])));

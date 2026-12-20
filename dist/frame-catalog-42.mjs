// Stage 4.2: four permanent shop frames, using existing legal equipment IDs.
const frame=(name,typeCode,maker,role,mass,payload,speed,thrust,mobility,toughness,boost,boostFactor,boostMin,gear,system,action,weakness,price)=>Object.freeze({
 name,typeCode,maker,role,mass,payload,speed,thrust,mobility,toughness,boost,boostFactor,boostMin,
 gear:Object.freeze(gear.split(' ')),system,action,weakness,price,stage42:true
});
export const CRAFT42=Object.freeze({
 penguin:frame('ペンギン','BW-32','BULWARK','加速中に進路を切り返す',35,38,389,5200,68,970,5.2,1.52,.35,'blaster ramshield feather impactguard','ハイドロベクター','通常ブースト中に強い横舵を入れると旋回応答が上がる。','強い横舵の間はブースト消費＋15％。制動・ロール・妨害被弾中は無効。',1450),
 'bee-eater':frame('ハチクイ','VX-22','VEXEL','機首を向けて誘導弾を迎撃する',21,29,398,4350,78,700,5,1.54,.30,'vector missile shade quickcooler','インターセプト','正面で迎撃可能な誘導弾をメイン射撃で落とす。再使用6秒。','弾・発熱は通常通り。側面・後方・至近距離や非誘導弾は対象外。',1400),
 magpie:frame('マグパイ','NX-24','NOX','拾った余剰エネルギーを使い切る',27,33,403,4550,64,800,5.2,1.50,.35,'needle anchor cruiser shield','キャパシタ・リザーブ','セル取得時に溢れた回復の半分を最大0.65秒分保管し、次の通常ブーストで使う。','セル取得が条件。残量不足での点火はできず、射出で消失する。',1300),
 kiwi:frame('キーウィ','AR-36','AERON','進路の危険を早めに読み取る',30,36,395,4850,74,890,5.5,1.53,.30,'machine flashpulse torquevane gyro','ルートエコー','設置物と周期妨害を先行表示し、現在速度で接近した時の状態を予告。','妨害の判定や機体性能は変えない。速度・進路が変われば予報は更新。',1250)
});
export const SHOP_FRAMES42=Object.freeze(Object.keys(CRAFT42));

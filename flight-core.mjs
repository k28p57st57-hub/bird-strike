// BIRD STRIKE — deterministic controls & game-fiction flight, independent of rendering.
const PI=Math.PI,rad=d=>d*PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,f)=>a+(b-a)*f,sm=(a,b,lambda,dt)=>lerp(a,b,1-Math.exp(-lambda*dt));
const gates=[
 ['水平チェック',0,28,-93],['緩旋回',26,37,-195],['降下入口',53,64,-296],['海面へ',66,15,-383],['引き起こし',66,18,-464],['帰投の目印',116,37,-534]
].map(([name,x,y,z])=>({name,x,y,z}));
export {gates};
export function createFlightState(){
 return {x:0,y:9,z:12,yaw:0,pitch:0,velocityPitch:0,bank:0,roll:0,travel:0,clock:0,kph:0,boost:1,boostRequest:false,boosting:false,heat:0,overheat:0,fire:false,shot:0,shotSeq:0,wasFire:false,sub:0,folded:false,edge:0,edgeCooldown:0,hit:0,dive:false,diveClock:0,recover:0,quickClock:0,quickPitch:0,rollClock:0,rollDuration:0,rollSign:1,mode:'takeoff',gate:0,notice:'離陸：ノズルを下へ',noticeClock:1.35,projectiles:[],alerts:[],pendingAlert:null};
}
export function command(s,kind){
 const flash=(text,t=1.5)=>{s.notice=text;s.noticeClock=t;};
 if(kind==='boost'){s.boostRequest=s.boost>0.03&&!s.boostRequest;return;}
 if(kind==='hit'||kind==='near'){
  if(s.mode!=='flight'){s.pendingAlert=kind;flash('離陸後に模擬試験を開始',2);return;}
  s.alerts.push({kind,x:s.x,y:s.y,z:s.z,yaw:s.yaw,pitch:s.velocityPitch,t:0,done:false});flash(kind==='near'?'模擬弾：すれすれを通過':'模擬弾：衝撃試験');return;
 }
 if(kind==='heat'){if(s.overheat<=0){s.heat=.92;flash('排熱試験：メインを押して限界へ');}return;}
 if(kind==='sub'){s.sub=.75;flash('肩ユニット：作動灯の点検');return;}
 if(kind==='fold'){s.folded=!s.folded;flash(s.folded?'主翼を収納':'主翼を再展開');return;}
 if((kind==='up'||kind==='down')&&s.mode==='flight'&&s.quickClock<=0){
  s.quickClock=1.5;s.quickPitch=kind==='up' ? .74:-.79;flash(kind==='up'?'急上昇':'急降下');return;
 }
 if((kind==='roll-right'||kind==='roll-left')&&s.mode==='flight'&&s.rollClock<=0){
  s.rollClock=2;s.rollDuration=.62;s.rollSign=kind==='roll-right'?1:-1;flash('バレルロール',.95);
 }
}
export function advance(s, dt, input={}, demo=false) {
 dt=clamp(dt,0,.05);s.clock+=dt;s.sub=Math.max(0,s.sub-dt);s.noticeClock=Math.max(0,s.noticeClock-dt);
 if(s.mode==='takeoff'){
  const k=clamp(s.clock/1.62,0,1),e=k*k*(3-2*k);
  s.y=9+18*e;s.z=12-18*e;s.kph=274*e;
  if(k>=1){s.mode='flight';s.notice='手動操縦：次の枠に向かう';s.noticeClock=2.8;if(s.pendingAlert){command(s,s.pendingAlert);s.pendingAlert=null;}}
  return s;
 }
 s.quickClock=Math.max(0,s.quickClock-dt);
 s.rollClock=Math.max(0,s.rollClock-dt);
 s.edgeCooldown=Math.max(0,s.edgeCooldown-dt);
 s.edge=Math.max(0,s.edge-dt);
 s.hit=sm(s.hit,0,3.3,dt);
 if(s.rollDuration>0){
  s.rollDuration=Math.max(0,s.rollDuration-dt);
  const p=1-s.rollDuration/.62;
  s.roll=s.rollSign*2*PI*(p*p*(3-2*p));
 } else s.roll=0;
 let x=clamp(Number(input.x)||0,-1,1),y=clamp(Number(input.y)||0,-1,1);
 if(demo){
  const g=gates[s.gate];const dx=g.x-s.x,dz=g.z-s.z,dy=g.y-s.y;
  const a=Math.atan2(dx,-dz),da=Math.atan2(Math.sin(a-s.yaw),Math.cos(a-s.yaw));
  x=clamp(da*2.6,-1,1);y=clamp(Math.atan2(dy,Math.max(17,Math.hypot(dx,dz)))*1.37,-1,1);
  if(s.gate===3&&s.y>g.y+12&&Math.hypot(dx,dz)<90)y=Math.min(y,-.95);
  s.boostRequest=s.gate===0||s.gate===4;
 }
 const pitch=s.quickClock>0.99?s.quickPitch:y*.86;
 const control=(s.dive?.8:1)*(s.overheat>0?.9:1);
 s.pitch=sm(s.pitch,pitch+.15*s.hit,6.1*control,dt);
 s.velocityPitch=sm(s.velocityPitch,s.pitch,3.6*control,dt);
 s.yaw+=(x*.98*control+.13*s.hit)*dt;
 s.bank=sm(s.bank,x*.59+.13*s.hit,6.4,dt);
 if(s.velocityPitch < -rad(30)){
  s.diveClock+=dt;s.recover=0;
  if(s.diveClock>=.5&&!s.dive){s.dive=true;s.notice='ダイブアクセル：主翼後退';s.noticeClock=1.8;}
 }else{
  s.diveClock=0;s.recover+=dt;
  if(s.recover>=1.5&&s.dive){s.dive=false;s.notice='主翼を再展開';s.noticeClock=1.2;}
 }
 if(typeof input.boost==='boolean')s.boostRequest=input.boost;
 s.boosting=s.boostRequest&&s.boost>0;
 s.boost=clamp(s.boost+(s.boosting?-1/7:1/12)*dt,0,1);
 if(s.boost<=0){s.boostRequest=false;s.boosting=false;}
 s.overheat=Math.max(0,s.overheat-dt);
 const wantsFire=!!input.fire || (demo&&(s.clock%5.8)<1.7);
 s.fire=wantsFire&&s.overheat<=0;
 if(s.overheat>0)s.heat=clamp(s.overheat/3,0,1);
 else s.heat=clamp(s.heat+(s.fire?.32:-.35)*dt,0,1);
 if(s.heat>=1&&s.overheat<=0){
  s.overheat=3;s.fire=false;s.notice='オーバーヒート：排熱 3 秒';s.noticeClock=2;
 }
 if(s.fire){
  if(!s.wasFire){s.shotSeq++;s.shot=0;}
  else{s.shot+=dt;while(s.shot+1e-8>=.1){s.shot=Math.max(0,s.shot-.1);s.shotSeq++;}}
 }else s.shot=0;
 s.wasFire=s.fire;
 s.alerts=s.alerts.filter(a=>a.t<1.4);for(const a of s.alerts){
  a.t+=dt;if(!a.done&&a.t>=.55){a.done=true;
   if(a.kind==='hit'){s.hit=1;s.notice='被弾：姿勢を復元中';s.noticeClock=1.5;}
   if(a.kind==='near'&&s.edgeCooldown===0){s.edge=2;s.edgeCooldown=5;s.notice='エッジランナー：2秒加速';s.noticeClock=1.8;}
  }
 }
 s.projectiles=s.projectiles.filter(p=>p.t<.38);
 for(const p of s.projectiles)p.t+=dt;
 const target=418*(1+.02*Math.max(0,-s.velocityPitch)-.25*Math.max(0,s.velocityPitch))*(s.boosting?1.47:1)*(s.dive?1.2:1)*(s.edge>0?1.15:1)*(s.overheat>0?.95:1);
 s.kph=sm(s.kph,target,1.2,dt);
 const speed=s.kph/17.55;
 const h=Math.cos(s.velocityPitch)*speed*dt;
 s.x+=Math.sin(s.yaw)*h;s.z-=Math.cos(s.yaw)*h;
 s.y+=Math.sin(s.velocityPitch)*speed*dt;s.travel+=speed*dt;
 if(s.y<4.9){s.y=4.9;if(s.velocityPitch<-.09){s.velocityPitch=sm(s.velocityPitch,0,13,dt);s.kph*=Math.exp(-.85*dt);}}
 if(s.y>145)s.y=145;
 const g=gates[s.gate];
 if(Math.hypot(g.x-s.x,(g.y-s.y)*1.18,g.z-s.z)<25){
  s.gate=(s.gate+1)%gates.length;s.notice='通過：'+g.name;s.noticeClock=1.55;
  if(!s.gate&&demo){const fresh=createFlightState();Object.assign(s,fresh);}
 }
 if(s.x*s.x+(s.z+245)*(s.z+245)>1000*1000){s.x=0;s.y=30;s.z=32;s.yaw=0;s.gate=0;s.notice='試験空域の入口に戻りました';s.noticeClock=2;}
 return s;
}


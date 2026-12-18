import * as T from './vendor/three.module.js';
import {makeRig,makeGhost} from './rig.js?v=16';
import {makeFlight} from './flight.js?v=16';
import {makeGarage} from './garage.js';
import {Canvas3D} from './soft3d.js';
const $=id=>document.getElementById(id),app=$('app'),vp=$('viewport'),fly=document.querySelector('.fly'),garage=document.querySelector('.garage');
const safeNum=(x,f=0)=>Number.isFinite(x)?x:f, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let cfg={mirror:false,side:'right',sound:true,quality:'auto'};
try{cfg={...cfg,...JSON.parse(localStorage.getItem('bird-strike-options-1')||'{}')}}catch{}
const save=()=>{try{localStorage.setItem('bird-strike-options-1',JSON.stringify(cfg))}catch{}};
let renderer;
try{const c=document.createElement('canvas'),opts={antialias:false,powerPreference:'high-performance',alpha:false};const context=c.getContext('webgl2',opts);renderer=context?new T.WebGLRenderer({...opts,canvas:c,context}):new Canvas3D();}catch(e){console.warn(e);try{renderer=new Canvas3D()}catch{$('fatal').hidden=false}}
$('reload').onclick=()=>location.reload();
if(renderer)init(renderer);
function init(r){
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(43,1,.07,4500);
 r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.21;r.setClearColor(0x9bcfdd);
 vp.appendChild(r.domElement);r.domElement.tabIndex=-1;app.dataset.renderer=r.isSoft?'Canvas 3D':'WebGL 2';
 const paint=new T.HemisphereLight(0xe6f5ff,0x92a8a9,2.07);scene.add(paint);
 const sun=new T.DirectionalLight(0xffe1b4,2.63);sun.position.set(-4,8,-8);scene.add(sun);
 const fill=new T.DirectionalLight(0xb9edff,.85);fill.position.set(4,3,5);scene.add(fill);
 const garageGroup=makeGarage();scene.add(garageGroup);
 const rig=makeRig();scene.add(rig.root);
 let display='combined',folded=false,inFlight=false,demoOn=false,sideReplay=false,clean=false,practice=true,diag=false,nGhosts=0,dialogKind=null, dialogFrom=null,benchmark=null,benchResult=[];
 let yaw=-.34, elev=.16, distance=5.3, goalYaw=-.34,goalElev=.16,goalDist=5.3, clock=0;
 let presses=0, accepted=0, firePulse=false, lastSeq=0, lastHits=0;
 let controls={x:0,y:0,fire:false},keys=new Set(),padId=null,padQuick=false,padStart=null,fireId=null,ct=0;
 const pointers=new Map();
 let noticeId='',noticeTime=0, status={};
 const pos=new T.Vector3(), center=new T.Vector3(), garageFog=new T.Fog(0xadd7e5,15,74);
 scene.background=new T.Color(0xa9d5e4);scene.fog=garageFog;
 const flight=makeFlight({scene,camera,rig,ghostFactory:i=>makeGhost([0xab534a,0x4e83ab,0x7c953c,0xbb823d,0x9a6cbe,0x3d928b,0xd34d3b][i]),onStatus:reflect});
 const sideSync=()=>{$('mount').querySelector('b').textContent=cfg.side==='left'?'左':'右';$('mount').setAttribute('aria-pressed',String(cfg.side==='left'));rig.setSide(cfg.side)};
 const mirrorSync=()=>{fly.classList.toggle('mirror',cfg.mirror);$('flightHint').textContent=cfg.mirror?'右で操縦　左で射撃とブースト':'左で操縦　右で射撃とブースト'};
 const soundSync=()=>{$('sound').textContent=cfg.sound?'音 ON':'音 OFF';$('sound').setAttribute('aria-pressed',String(cfg.sound))};
 sideSync();mirrorSync();soundSync();
 let audio=null, wind=null;
 function unlock(){if(!cfg.sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});if(!wind){const len=audio.sampleRate,buf=audio.createBuffer(1,len,audio.sampleRate),a=buf.getChannelData(0);let x=0;for(let i=0;i<len;i++){x=.91*x+(Math.random()*2-1)*.12;a[i]=x} const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();src.buffer=buf;src.loop=true;filter.type='lowpass';filter.frequency.value=620;gain.gain.value=0;src.connect(filter);filter.connect(gain);gain.connect(audio.destination);src.start();wind={filter,gain}}}catch{}}
 function sound(kind){
  if(!cfg.sound)return;unlock();if(!audio)return;
  const a=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime;
  const [first,last,len,vol,type]=({tap:[420,519,.09,.055,'sine'],go:[95,275,.48,.16,'triangle'],boost:[155,474,.33,.12,'triangle'],shot:[213,75,.105,.095,'square'],mark:[560,835,.12,.079,'triangle'],dry:[182,118,.09,.028,'sine'],sub:[235,636,.23,.08,'triangle'],hit:[95,43,.26,.13,'sawtooth'],near:[517,864,.26,.09,'triangle'],heat:[440,286,.20,.09,'triangle'],fold:[205,99,.17,.063,'triangle']})[kind]??[393,605,.13,.055,'sine'];
  a.type=type;a.frequency.setValueAtTime(first,n);a.frequency.exponentialRampToValueAtTime(last,n+len);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.011);g.gain.exponentialRampToValueAtTime(.0001,n+len);a.connect(g);g.connect(audio.destination);a.start(n);a.stop(n+len+.03);
 }
 function toScene(go){
  if(inFlight===go)return;
  release();pointers.clear();closeSheet();inFlight=go;
  garage.hidden=go;fly.hidden=!go;app.dataset.mode=go?'flight':'garage';
  garageGroup.visible=!go;
  if(go){presses=accepted=0;lastSeq=lastHits=0;rig.pilot.visible=rig.pack.visible=true;scene.fog=null;camera.clearViewOffset();sound('go');flight.enter();flight.setPractice?.(practice);flight.setGhosts(nGhosts);flight.setDemo(demoOn)}
  else{setReplay(false);flight.exit();demo(false);rig.root.position.set(0,0,0);rig.root.quaternion.identity();scene.background=new T.Color(0xa9d5e4);scene.fog=garageFog;syncDisplay();camera.near=.07;camera.far=4500;camera.fov=43;camera.updateProjectionMatrix();setAngle('reset',true);notice('');if(benchmark){benchmark=null;benchResult=[]}}
  resize();
 }
 $('launch').onclick=()=>toScene(true);$('back').onclick=()=>toScene(false);
 $('mount').onclick=()=>{cfg.side=cfg.side==='right'?'left':'right';sideSync();save();sound('tap')};
 $('wing').onclick=()=>{folded=!folded;$('wing').textContent=folded?'翼展開':'翼収納';$('wing').setAttribute('aria-pressed',String(folded));sound('fold')};
 $('sound').onclick=()=>{cfg.sound=!cfg.sound;soundSync();save();if(cfg.sound)sound('tap')};
 let W=0,H=0,dpr=0,portrait=false,modeH=false;
 function baseDist(){return portrait?5.95:H<315?5.05:4.76}
 function resize(){const w=innerWidth,h=innerHeight;if(!w||!h)return;const aspect=w/h,pr=w<h,newMode=h<315;if(benchmark&&W&&(W!==w||H!==h)){benchmark=null;flight.setGhosts(nGhosts);demo(false);notice('画面サイズが変わったため計測を中止')}const f=cfg.quality==='light'?(r.isSoft?.65:1): Math.min(devicePixelRatio||1,inFlight?1.22:1.55,Math.sqrt(1390000/(w*h)));if(w!==W||h!==H||f!==dpr){W=w;H=h;dpr=f;r.setPixelRatio(f);r.setSize(w,h,false)}camera.aspect=aspect;camera.updateProjectionMatrix();if(portrait!==pr||modeH!==newMode){portrait=pr;modeH=newMode;goalDist=baseDist()}if(!inFlight)camera.setViewOffset(w,h,portrait?0:-w*.104,portrait?h*.135:-(h*.016),w,h)}
 addEventListener('resize',resize,{passive:true});
 function setAngle(kind,immediate=false){goalYaw=({front:0,side:-Math.PI/2,rear:Math.PI,reset:-.34})[kind]??-.34;goalElev=kind==='reset'?.14:.105;goalDist=baseDist();if(immediate){yaw=goalYaw;elev=goalElev;distance=goalDist}}
 function syncDisplay(){rig.pilot.visible=display!=='pack';rig.pack.visible=display!=='pilot';for(const b of document.querySelectorAll('[data-show]'))b.setAttribute('aria-pressed',String(b.dataset.show===display));$('viewHint').textContent=display==='pilot'?'アクセル  #27　／　ドラッグ・ピンチ':display==='pack'?'ファルコン　／　ドラッグ・ピンチ':'ドラッグで回転・ピンチで拡大'}
 for(const b of document.querySelectorAll('[data-show]'))b.onclick=()=>{display=b.dataset.show;syncDisplay();setAngle(display==='pack'?'rear':'reset');sound('tap')};
 for(const b of document.querySelectorAll('[data-angle]'))b.onclick=()=>{setAngle(b.dataset.angle);sound('tap')};
 vp.addEventListener('pointerdown',e=>{if(inFlight||e.button!==0&&e.pointerType==='mouse')return;vp.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])});
 const span=()=>{let a=[...pointers.values()];return a.length===2?Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]):0};
 vp.addEventListener('pointermove',e=>{if(inFlight||!pointers.has(e.pointerId))return;const before=span(),[x,y]=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);const after=span();if(before>8&&after>8)goalDist=clamp(goalDist*before/after,2.9,8.9);else if(pointers.size===1){goalYaw-= (e.clientX-x)*.012;goalElev=clamp(goalElev+(e.clientY-y)*.009,-.22,1.18)}});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])vp.addEventListener(ev,e=>pointers.delete(e.pointerId));
 vp.addEventListener('wheel',e=>{if(inFlight)return;e.preventDefault();goalDist=clamp(goalDist+e.deltaY*.008,2.9,8.9)},{passive:false});
 function release(){padId=fireId=null;padQuick=false;controls.x=controls.y=0;controls.fire=false;firePulse=false;keys.clear();$('nub').style.transform='';$('fire').classList.remove('held')}
 function dragPad(e,follow){
  const br=$('pad').getBoundingClientRect(),rx=(e.clientX-br.left-br.width/2)/(br.width*.42),ry=(br.top+br.height/2-e.clientY)/(br.height*.42),r=Math.hypot(rx,ry),scale=1/Math.max(1,r),dead=.1;
  if(follow&&!padQuick&&r>1.24){for(const kind of ['up','down']){const b=fly.querySelector('[data-trigger="'+kind+'"]').getBoundingClientRect();if(e.clientX>=b.left+4&&e.clientX<=b.right-4&&e.clientY>=b.top+4&&e.clientY<=b.bottom-4){cmd(kind);padQuick=true;break}}}
  controls.x=r<dead?0:rx*scale;controls.y=r<dead?0:ry*scale;$('nub').style.transform='translate('+Math.round(controls.x*br.width*.27)+'px,'+Math.round(-controls.y*br.height*.27)+'px)';
 }
 $('pad').addEventListener('pointerdown',e=>{if(!inFlight||demoOn||sideReplay||padId!==null)return;e.preventDefault();padId=e.pointerId;padQuick=false;padStart={x:e.clientX,y:e.clientY,t:performance.now()};$('pad').setPointerCapture(e.pointerId);dragPad(e,false)});
 $('pad').addEventListener('pointermove',e=>{if(e.pointerId===padId)dragPad(e,true)});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('pad').addEventListener(ev,e=>{if(e.pointerId!==padId)return;if(ev==='pointerup'&&!padQuick){const x=e.clientX-padStart.x,y=e.clientY-padStart.y,d=performance.now()-padStart.t;if(d>35&&d<205&&Math.abs(x)>52&&Math.abs(y)<Math.abs(x)*.38)cmd(x>0?'roll-right':'roll-left')}padId=null;controls.x=controls.y=0;$('nub').style.transform=''});
 $('fire').addEventListener('pointerdown',e=>{if(!inFlight||demoOn||sideReplay||fireId!==null)return;e.preventDefault();fireId=e.pointerId;$('fire').setPointerCapture(e.pointerId);controls.fire=true;presses++;if(status.mode==='flight'&&!status.overheat){firePulse=true;accepted++;}$('fire').classList.add('held');unlock()});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('fire').addEventListener(ev,e=>{if(e.pointerId!==fireId)return;fireId=null;controls.fire=false;$('fire').classList.remove('held')});
 addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
 const drive=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','Space'];
 addEventListener('keydown',e=>{if(e.code==='Escape'){if(dialogKind)closeSheet();else if(inFlight)toScene(false);return}if(!inFlight||dialogKind||demoOn||sideReplay)return;if(drive.includes(e.code)){e.preventDefault();keys.add(e.code);if(e.code==='Space'&&!e.repeat){presses++;if(status.mode==='flight'&&!status.overheat){firePulse=true;accepted++;}unlock()}}if(!e.repeat){let action={ShiftLeft:'boost',ShiftRight:'boost',KeyQ:'roll-left',KeyE:'roll-right',KeyR:'up',KeyF:'down',KeyX:'sub'}[e.code];if(action){e.preventDefault();cmd(action)}}});
 addEventListener('keyup',e=>keys.delete(e.code));
 function notice(t){$('notice').textContent=t;$('notice').hidden=!t;noticeTime=t?clock+2.15:0}
 function reflect(s){
  status=s;const v=Math.round(safeNum(s.speed)),a=Math.round(safeNum(s.altitude));
  const rpm=s.dive?'ダイブアクセル':s.edge?'エッジランナー':s.boosting?'ブースト':'';
  $('speed').textContent=v;$('alt').textContent='高度 '+a+' m';$('boostBar').style.width=100*clamp(safeNum(s.boost),0,1)+'%';$('heatBar').style.width=100*clamp(safeNum(s.heat),0,1)+'%';$('heatNote').textContent=sideReplay||demoOn?'再生中':s.mode==='takeoff'?'離陸中':s.overheat?'冷却 '+Math.ceil(s.overheat)+'秒':s.heat>=.8?'発熱警告':s.fireActive?'連射中':'タップ／長押し';
  const ret=$('reticle'), mark=$('hitStamp'), lock=$('targetLock');
  const cool=safeNum(s.subCooldown), blocked=s.mode!=='flight'||demoOn||sideReplay;
  $('subNote').textContent=blocked?(s.mode==='takeoff'?'離陸中':'再生中'):cool>0?Math.ceil(cool)+'秒':!practice?'練習OFF':s.locked?'捕捉':'対象なし';
  $('subButton').classList.toggle('locked',!blocked&&s.locked&&cool<=0);
  const at=s.targetScreen;lock.hidden=!practice||!at?.visible||!!benchmark;
  if(!lock.hidden){lock.style.left=at.x+'%';lock.style.top=at.y+'%';}
  lock.classList.toggle('isLocked',!!s.locked);ret.classList.toggle('isHit',!!s.hitPulse);ret.classList.toggle('isMiss',!s.hitPulse&&!!s.missPulse);
  mark.textContent=s.hitPulse?'命中':s.missPulse&&practice?'外れ':'';
  $('shootDiag').hidden=!diag||!!benchmark;
  if(diag&&!benchmark)$('shootDiag').textContent='入力 '+presses+'（受理 '+accepted+'）　発射 '+safeNum(s.shotCount)+'　弾 '+safeNum(s.bullets)+'　命中 '+safeNum(s.hits)+'　外れ '+safeNum(s.misses)+'　銃架 '+safeNum(s.gunAngle).toFixed(0)+'°　展開 '+Math.round(safeNum(s.gunExtend)*100)+'%　ポッド '+safeNum(s.subShots)+' / '+safeNum(s.subHits)+'　操舵 '+safeNum(s.steer).toFixed(1)+' / '+safeNum(s.lift).toFixed(1);
  if(!benchmark&&!demoOn&&!sideReplay){
   const seq=safeNum(s.shotCount),hits=safeNum(s.hits)+safeNum(s.subHits);
   if(seq>lastSeq)sound('shot');if(hits>lastHits)sound('mark');lastSeq=seq;lastHits=hits;
  }
$('modeBadge').textContent=rpm;$('modeBadge').hidden=!rpm;$('flightHint').hidden=s.mode!=='takeoff'||demoOn||sideReplay||!!benchmark;$('beat').textContent=s.beat||'';if(!benchmark)$('gate').textContent=sideReplay?s.beat||'動作を再生中':s.mode==='takeoff'?'離陸中':(s.nextGate||'海上試験空域')+(s.turnCue?' ・'+s.turnCue:'');$('boostButton').setAttribute('aria-pressed',String(!!s.boosting));if(!sideReplay&&s.notice&&s.notice!==noticeId)notice(s.notice);noticeId=s.notice||'';
 }
 function cmd(kind){if(!inFlight||sideReplay||demoOn&&['boost','up','down','sub','roll-left','roll-right'].includes(kind))return;const result=flight.trigger(kind);if(kind==='sub'&&result===false){sound('dry');return}sound(({up:'tap',down:'tap',boost:'boost',hit:'hit',near:'near',heat:'heat',fold:'fold',sub:'sub'})[kind]??'tap')}
 for(const b of fly.querySelectorAll('[data-trigger]'))b.onclick=()=>cmd(b.dataset.trigger);
 const demo=on=>{if(sideReplay)setReplay(false);demoOn=on;release();flight.setDemo(on);fly.classList.toggle('demo',on);$('demo').textContent=on?'手動に戻す':'自動デモ';$('demo').setAttribute('aria-pressed',String(on));if(inFlight)notice(on?'自動デモ：操作は一時無効':'手動飛行：操縦できます')};
 function setReplay(on){
  const next=!!on;if(sideReplay===next)return;
  if(next&&demoOn)demo(false);
  sideReplay=next;release();fly.dataset.mode=''+(on?'replay':'manual');$('replayLabel').hidden=!on;fly.classList.toggle('side',on);flight.setCamera?.(on?'side':'chase');flight.setReplay?.(on);
  $('demo').textContent=on?'手動に戻す':'自動デモ';$('demo').setAttribute('aria-pressed',String(on));notice('');
 }
 $('demo').onclick=()=>{if(sideReplay){setReplay(false);return}if(benchmark){benchmark=null;benchResult=[];flight.setGhosts(nGhosts);demo(false);notice('計測を中止');return}demo(!demoOn)};
 const makeButton=(a,n,extra='')=>'<button data-lab="'+a+'" '+extra+'>'+n+'</button>';
 function openSheet(mode){
  if(benchmark)return;
  if(!dialogKind)dialogFrom=document.activeElement;dialogKind=mode;release();$('sheet').hidden=false;garage.inert=true;fly.inert=true;$('sheetTitle').textContent=mode==='help'?'27番ピット 操作ガイド':'試験項目';
  $('sheetBody').innerHTML=mode==='help'?'<p class="readable">アクセルと、十余年ものの双発機ファルコン。赤い機体線と「27」が目印。</p><p><b>整備庫</b>　ドラッグで回転。ピンチ／マウスホイールで拡大・縮小。「武装」で装着を左右に切り替えます。</p><p><b>試験飛行</b>　自動で前へ進みます。パッドの左右で旋回、上下で昇降。急降下したら海面手前で上へ入力。射撃はメイン長押し、ブーストはタップで切替。</p><p><b>キーボード</b>　矢印／WASD、Space射撃、Shiftブースト、R/F急昇降、Q/Eロール、Xサブ。</p>':'<div class="sectionTitle">射撃練習</div><div class="controlRows">'+makeButton('practice',practice?'射撃練習：ON':'射撃練習：OFF','aria-pressed="'+practice+'"')+makeButton('diag',diag?'射撃診断：ON':'射撃診断：OFF','aria-pressed="'+diag+'"')+'</div><p>橙白の標的に照準を合わせてメインを撃つ。枠が閉じたらサブも試せます。</p><div class="sectionTitle">飛行姿勢を見比べる</div><div class="controlRows">'+makeButton('replay',sideReplay?'側面リプレイを終了':'側面リプレイ','aria-pressed="'+sideReplay+'"')+makeButton('clean',clean?'HUDを表示する':'HUDを隠す','aria-pressed="'+clean+'"')+'</div><p>側面では離陸から引き起こしまでを自動で再生します。</p><div class="sectionTitle">模擬動作（再現テスト）</div><div class="controlRows">'+makeButton('hit','被弾')+makeButton('near','ニアミス')+makeButton('heat','発熱・冷却')+makeButton('fold','翼の収納／展開')+makeButton('retry','離陸からやり直す')+'</div><div class="sectionTitle">操作・描画設定</div><div class="controlRows">'+makeButton('mirror','操縦を'+(cfg.mirror?'左':'右')+'に', 'aria-pressed="'+cfg.mirror+'"')+makeButton('ghost',nGhosts?'表示を1機に':'表示を8機に','aria-pressed="'+!!nGhosts+'"')+makeButton('quality',cfg.quality==='auto'?'省描画にする':'標準描画に戻す')+makeButton('sound',cfg.sound?'音を切る':'音を出す')+'</div><div class="sectionTitle">同条件で描画を比較</div><p>同じ自動飛行・射撃を1機／8機で各30秒以上。計測中は画面を表示したままにしてください。</p>'+makeButton('bench','1機・8機を計測')+'<pre class="bench" id="benchResults"></pre>';
  if(mode==='lab'&&benchResult.length)$('benchResults').textContent=benchResult.map(v=>v.label).join('\n');$('sheet').querySelector('button').focus({preventScroll:true});
 }
 function closeSheet(){if(!dialogKind)return;dialogKind=null;$('sheet').hidden=true;garage.inert=false;fly.inert=false;dialogFrom?.focus?.({preventScroll:true});dialogFrom=null}
 for(const b of document.querySelectorAll('[data-dialog]'))b.onclick=()=>openSheet(b.dataset.dialog);
 document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeSheet);
 $('sheetBody').onclick=e=>{
  const k=e.target.closest('[data-lab]')?.dataset.lab;if(!k)return;
  if(['hit','near','heat','fold'].includes(k)){closeSheet();demo(false);cmd(k)}
  if(k==='retry'){closeSheet();demo(false);flight.reset();sound('go')}
  if(k==='practice'){practice=!practice;flight.setPractice?.(practice);closeSheet();notice(practice?'射撃練習：橙白の標的':'自由飛行：標的なし');}
  if(k==='diag'){diag=!diag;$('shootDiag').hidden=!diag;closeSheet()}
  if(k==='replay'){closeSheet();setReplay(!sideReplay)}
  if(k==='clean'){clean=!clean;fly.classList.toggle('clean',clean);closeSheet()}
  if(k==='mirror'){cfg.mirror=!cfg.mirror;mirrorSync();save();openSheet('lab')}
  if(k==='ghost'){nGhosts=nGhosts?0:7;flight.setGhosts(nGhosts);openSheet('lab')}
  if(k==='quality'){cfg.quality=cfg.quality==='auto'?'light':'auto';save();resize();openSheet('lab')}
  if(k==='sound'){cfg.sound=!cfg.sound;soundSync();save();openSheet('lab')}
  if(k==='bench'){closeSheet();beginBench()}
 };
 function beginBench(){if(sideReplay)setReplay(false);benchResult=[];benchmark={modes:{}, index:0,elapsed:0,frames:0,slow:0,lowest:1000,window:0,windowN:0,maxDraw:0,maxTris:0,acquire:0,ts:performance.now(),oldGhosts:nGhosts};flight.reset();flight.setGhosts(0);demo(true);$('demo').textContent='計測中止';$('gate').textContent='1機　計測を準備中';notice('1機を計測中：約30秒');}
 function runBench(ms){
  if(!benchmark)return;
  const b=benchmark;if(document.hidden||ms>1000){benchmark=null;demo(false);flight.setGhosts(nGhosts);notice('画面を切り替えたため計測を中止');return}
  b.acquire+=ms;
  if(b.acquire<2000)return;
  b.elapsed+=ms;b.frames++;b.slow+=ms>33.4?1:0;const label=status.mode==='takeoff'?'離陸':status.dive?'降下':status.boosting?'加速':'巡航';const seen=b.modes[label]??=( [0,0] );seen[0]++;if(ms>33.4)seen[1]++;b.window+=ms;b.windowN++;b.maxDraw=Math.max(b.maxDraw,r.info.render.calls);b.maxTris=Math.max(b.maxTris,r.info.render.triangles);if(b.window>=1000){b.lowest=Math.min(b.lowest,b.windowN*1000/b.window);b.window=0;b.windowN=0;$('gate').textContent=(b.index?'8機':'1機')+'　計測 '+Math.min(31,Math.floor(b.elapsed/1000))+' / 31秒';}
  if(b.elapsed>=31000){
   const f=b.frames*1000/b.elapsed,slow=b.slow;benchResult.push({label:(b.index?'8機':'1機')+'：'+f.toFixed(1)+' FPS／最低1秒 '+b.lowest.toFixed(1)+'／33ms超 '+slow+'／最大 '+b.maxDraw+' draw calls・'+b.maxTris+' 三角形\n表示 '+W+'×'+H+'／'+app.dataset.renderer+' '+r.domElement.width+'×'+r.domElement.height+'\n33ms超：'+Object.entries(b.modes).map(([k,[n,a]])=>k+' '+a+'/'+n).join('、'),frames:b.frames,elapsed:b.elapsed});
   if(!b.index){Object.assign(b,{modes:{},index:1,elapsed:0,frames:0,slow:0,lowest:1000,window:0,windowN:0,maxDraw:0,maxTris:0,acquire:0});flight.reset();flight.setDemo(true);flight.setGhosts(7);notice('次に8機を計測します');}
   else{benchmark=null;flight.setGhosts(nGhosts);demo(false);openSheet('lab');}
  }
 }
 let prev=performance.now(),stop=false;
 r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stop=true;release();$('fatal').hidden=false});
 r.domElement.addEventListener('webglcontextrestored',()=>{try{location.reload()}catch{}});
 function animate(now){
  requestAnimationFrame(animate);if(stop)return;const ms=now-prev;prev=now;const dt=Math.min(.05,Math.max(0,ms/1000));clock+=dt;
  if(inFlight){
   if(!dialogKind){const k=(a,b)=>keys.has(a)||keys.has(b),x=padId!==null?controls.x:(+k('ArrowRight','KeyD')-k('ArrowLeft','KeyA')),y=padId!==null?controls.y:(+k('ArrowUp','KeyW')-k('ArrowDown','KeyS')),fire=controls.fire||keys.has('Space')||firePulse;firePulse=false;flight.tick(dt,{x,y,fire})}
   if(noticeTime&&clock>noticeTime)notice('');
  }else{
   const da=Math.atan2(Math.sin(goalYaw-yaw),Math.cos(goalYaw-yaw));const e=1-Math.exp(-dt*12);yaw+=e*da;elev+=(goalElev-elev)*e;distance+=(goalDist-distance)*e;
   center.set(0,display==='pack'?1.27:1.01,display==='pack'?.23:0);
   pos.set(Math.sin(yaw)*Math.cos(elev)*distance,Math.sin(elev)*distance,-Math.cos(yaw)*Math.cos(elev)*distance).add(center);camera.position.copy(pos);camera.lookAt(center);
   rig.tick(dt,{mode:'idle',speed:0,pitch:0,bank:0,boost:false,dive:false,fire:false,heat:0,hit:0,folded,time:clock});
  }
  if(wind&&audio?.state==='running'&&clock-ct>.09){ct=clock;wind.gain.gain.setTargetAtTime(inFlight&&cfg.sound&&!dialogKind?.026+safeNum(status.speed)*.000105:0,audio.currentTime,.11);wind.filter.frequency.setTargetAtTime(370+safeNum(status.speed)*1.3,audio.currentTime,.13)}
  r.render(scene,camera);runBench(ms);
 }
 resize();setAngle('reset',true);$('launch').disabled=false;requestAnimationFrame(animate);
}

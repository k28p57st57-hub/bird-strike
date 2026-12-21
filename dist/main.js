import {makeFrameAbilityFx,makeFrameAbilityHud} from './frame-ability-fx-440.js';
import {airGesture43} from './air-gesture-43.mjs';
import {CONTACT_SOUNDS42} from './race-contact-42.mjs';
import {makeLuminaScenery} from './lumina-scenery.js?v=390';
import {makeStormScenery} from './storm-scenery.js?v=420';
import {makeLakeScenery441} from './lake-scenery-441.js';
import {makeVerdantScenery} from './verdant-scenery.js?v=420';
import {weatherVisual39} from './storm-weather-39.mjs';
import {fieldWarning42,weatherVisual39 as weatherVisual42} from './storm-weather-42.mjs';
import {launchTime41} from './race-start-41.mjs';
import {boostMin41} from './flight-maneuvers-41.mjs';
import {courseId37,courseInfo37,coursePicker37} from './course-picker-37.mjs?v=420';
import {makeQuarryScenery} from './quarry-scenery.js?v=390';
import {weaponSounds36} from './weapon-feel-36.mjs?v=390';
import {soundCue35} from './combat-style-35.mjs';
import {makeRaceRenderBudget34} from './race-render-budget-34.mjs';
import {rivalAir34} from './race-feedback-34.mjs?v=340';
import {flightPointers33,subAttempt33} from './flight-input-33.mjs?v=340';
import {makeFlightBed34} from './flight-sound-34.mjs';
import {rearHold31} from './rear-look-31.mjs?v=340';
import {normalizeKitSave,makeKit} from './kit-save-26.mjs?v=340';
import {getLoadout,PRODUCTION_BALANCE33,PRODUCTION_BALANCE440} from './loadouts-25.mjs?v=430';
import * as garageUI32 from './garage-25.js?v=430';
const {PILOT_LOOKS,FRAME_LOOKS,mountKitEditor34}=garageUI32;
import {ASSIST_LABELS,GESTURE,normalizeAssist,nextAssist} from './flight-controls.mjs?v=340';
import {CAMERA_PRESETS,CAMERA_RANGES,normalizeCamera,cameraPresetName,cameraPointers,loadCameraDeck} from './camera-settings.mjs';
import {CAMERA_LOOPS,previewFrame} from './camera-preview.mjs';
import * as T from './vendor/three.module.js';
import {makeRig,makeGhost} from './rig.js?v=430';
import {makeFlight} from './flight.js?v=430';
import {makeGarage,garageFocus30} from './garage.js?v=340';
import {Canvas3D} from './soft3d.js?v=430';
import {createRace,advanceRace,commandRace,raceResult,makeTournamentRoster40} from './race-engine.mjs?v=430';
import {careerUI40} from './career-ui-40.js?v=430';
import {GP40,first40,profileStore40,usable40,begin40,reserve40,freePrize40,settle40,nextLeg40,buy40} from './championship-40.mjs';
const kitBalance40=PRODUCTION_BALANCE440;
import {makeCombatHud} from './combat-hud.js?v=430';
import {makeRaceHud} from './race-hud.js?v=430';
import {makeRaceView} from './race-view.js?v=430';
import {makeRacePosition} from './race-position.js?v=390';
import {makeRaceScenery} from './race-scenery.js?v=390';

const $=id=>document.getElementById(id),app=$('app'),vp=$('viewport'),fly=document.querySelector('.fly'),garage=document.querySelector('.garage');
const safeNum=(x,f=0)=>Number.isFinite(x)?x:f, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let stored={};
try{stored=JSON.parse(localStorage.getItem('bird-strike-options-1')||'{}')??{}}catch{}
let cfg={mirror:false,side:'right',sound:true,quality:'auto',...stored,assistMode:normalizeAssist(stored)};
cfg.kitSave=normalizeKitSave(stored);
({pilotId:cfg.pilotId,packId:cfg.packId,gear:cfg.gear}=cfg.kitSave.active);
const ALLOW_EXHIBITION=false; // Final performance checks decide whether to expose it in Settings.
delete cfg.raceAssist;
const deck=loadCameraDeck(stored);
cfg.cameraSlots=deck.slots;cfg.cameraSlot=deck.active;cfg.cameraBase={...deck.slots[deck.active]};cfg.cameraLive=deck.live;
const save=()=>{try{localStorage.setItem('bird-strike-options-1',JSON.stringify(cfg))}catch{}};
let renderer;
try{const c=document.createElement('canvas'),opts={antialias:false,powerPreference:'high-performance',alpha:false};const context=c.getContext('webgl2',opts);renderer=context?new T.WebGLRenderer({...opts,canvas:c,context}):new Canvas3D();}catch(e){console.warn(e);try{renderer=new Canvas3D()}catch{$('fatal').hidden=false}}
$('reload').onclick=()=>location.reload();
if(renderer)init(renderer);
function init(r){
 const budget34=makeRaceRenderBudget34();
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(43,1,.07,4500);
 r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.21;r.setClearColor(0x9bcfdd);
 vp.appendChild(r.domElement);r.domElement.tabIndex=-1;app.dataset.renderer=r.isSoft?'Canvas 3D':'WebGL 2';
 const paint=new T.HemisphereLight(0xe6f5ff,0x92a8a9,2.07);scene.add(paint);
 const sun=new T.DirectionalLight(0xffe1b4,2.63);sun.position.set(-4,8,-8);scene.add(sun);
 const fill=new T.DirectionalLight(0xb9edff,.85);fill.position.set(4,3,5);scene.add(fill);
 const garageGroup=makeGarage();scene.add(garageGroup);
 const rig=makeRig({pilotId:cfg.pilotId,frameId:cfg.packId,gear:cfg.gear});scene.add(rig.root);
 let courseDraft=courseId37(cfg.course37),courseCombat=true,raceScenes=new Map();
 let activeMode={combat:true,count:8,practice:false,courseId:'bayfront'},returnMode=null,draftKit=null,editorDestroy=null,finishClock=0,
  racing=false,combatMode=false,race=null,raceView=null,raceScenery=null,raceSeed=0,raceResultEntered=false;let display='combined',folded=false,inFlight=false,demoOn=false,sideReplay=false,clean=false,practice=true,diag=false,nGhosts=0,dialogKind=null, dialogFrom=null,benchmark=null,benchResult=[];
 let garagePane34='overview',focusSlot=null, focusCenter30=null, yaw=-.34, elev=.16, distance=5.3, goalYaw=-.34,goalElev=.16,goalDist=5.3, clock=0;
 let presses=0, accepted=0, firePulse=false, lastSeq=0, lastHits=0;
 let prevLock=false, tickHitAudio=-2, impactClock=0, impactKind='', meterTime=-1, gateSeen=0, gateFlashUntil=0, gateFlash='';
 const controlsHud={fire:$('fire'),sub:$('subButton'),lock:$('targetLock'),ret:$('reticle'),cue:$('routeCue'),diag:$('shootDiag')};
 const writeText=(el,value)=>{if(el.textContent!==value)el.textContent=value};
 const setVisible=(el,on)=>{if(el.hidden===on)el.hidden=!on};
 const effectBadges=[$('edgeFlag'),$('diveFlag'),$('boostFlag')];
 let controls={x:0,y:0,fire:false},keys=new Set(),padId=null,brakeId=null,keyboardBrake=false,ct=0,subPulse=false,subPending=false,subFeedbackUntil=0;
 const boostBtn=$('boostButton'),rollBtn=$('rollButton41'),brakeBtn=$('brakeButton'), viewToast=$('viewToast'), viewGesture=cameraPointers(),rearBtn=$('rear31Btn');
 const rearHold=rearHold31(on=>{fly.dataset.rear=String(on);rearBtn.setAttribute('aria-pressed',String(on));$('rear31Label').hidden=!on;});
 let cameraLive={...cfg.cameraLive},cameraDraft=null,garageBefore=null,cameraEdit=cfg.cameraSlot,previewMode=0,previewT=0,orbit=null,peek=0,peekUntil=0,viewToastUntil=0;
 const canControl=()=>inFlight&&!dialogKind&&!demoOn&&!sideReplay&&!(racing&&(raceResultEntered||race?.pilots[0]?.combat?.ejectUntil>race.elapsed));
 const readyFlight41=()=>!racing||race?.phase==='race'&&!race?.playerDone;
 const ignitionMarks41=document.querySelectorAll('.ignition41');let ignitionLine41=null;
 let go41=null,cue41=null,boostFlash41=-1,boostReady41=null;
 const trace41=new URLSearchParams(location.search).has('trace41')?(window.birdLaunch41=[]):null;
 function record41(kind,e,extra={}){
  if(!trace41)return;
  trace41.push({kind,wall:performance.now(),event:e?.timeStamp??null,sim:race?.elapsed??null,
    countdown:race?.countdown??null,go:go41,phase:race?.phase,input:race?.pilots[0]?.start39?.result??null,...extra});
  if(trace41.length>120)trace41.shift();
  document.documentElement.dataset.trace41=JSON.stringify(trace41.slice(-18));
 }
 const brakeHeld=()=>brakeId!==null||keyboardBrake;
 const flightPointers=flightPointers33(window,canControl);
 let airReady43=false, airDenied43=-1, rollEffectUntil43=-1;
 const air43=airGesture43({dispatch:cmd,preview:direction=>{
   if(direction)rollBtn.dataset.gesture43=direction;else delete rollBtn.dataset.gesture43;
 }});
 flightPointers.bind(rollBtn,'air43',{
  down(e){unlock();air43.down(e,rollBtn.clientWidth);},
  move:air43.move,end:air43.end,
  click:()=>cmd('roll')
 });
 const subFeedback=document.createElement('small');
 subFeedback.className='subAck33';subFeedback.setAttribute('role','status');subFeedback.hidden=true;
 controlsHud.sub.append(subFeedback);
 function showSubAck({kind,text},duration=.52){
  subFeedbackUntil=clock+duration;controlsHud.sub.dataset.ack33=kind;
  writeText(subFeedback,text);subFeedback.hidden=false;
 }
 function clearSubAck(){
  subFeedbackUntil=0;delete controlsHud.sub.dataset.ack33;
  subFeedback.hidden=true;writeText(subFeedback,'');
 }
 const pointers=new Map();
 let noticeId='',noticeTime=0, status={};
 const pos=new T.Vector3(), center=new T.Vector3(0,1.01,0), desiredCenter=new T.Vector3(), garageFog=new T.Fog(0xadd7e5,15,74);
 scene.background=new T.Color(0xa9d5e4);scene.fog=garageFog;
 const flight=makeFlight({scene,camera,rig,getKit:()=>getLoadout(cfg.pilotId,cfg.packId,cfg.gear),ghostFactory:i=>makeGhost([0xab534a,0x4e83ab,0x7c953c,0xbb823d,0x9a6cbe,0x3d928b,0xd34d3b][i]),onStatus:reflect});
 const frameFx440=makeFrameAbilityFx(T,scene), frameHud440=makeFrameAbilityHud($('frameAbility440'),{soundEnabled:()=>cfg.sound,getAudio:()=>audio});
 const raceHud=makeRaceHud({sound,renderInfo:()=>r.info.render,onFinish:()=>{release();raceResultEntered=true;finishClock=clock;rig.setExpression?.(race?.pilots[0]?.rank===1?'win':'loss');}});
 const combatHud=makeCombatHud({sound});
 raceHud.setRankPinned?.(cfg.rankPinned===true);
 let racePosition=null;
 const store40=profileStore40();
 let profile40=first40(), profileReady40=false, profileFailed40=false, ticket40=null,
     settlement40=null, payout40=null, roundUI40=-1;
 const ui40=careerUI40({host:$('career40'),getState:()=>profile40,getKit:()=>makeKit(cfg.kitSave.active),
  doAction:perform40,close:()=>dismiss40(),sound});
 function paintCredit40(){
  writeText($('credits40'),profileReady40?profile40.cr.toLocaleString('ja-JP')+' CR':'— CR');
  $('gp40').disabled=$('shop40').disabled=!profileReady40;
  if(profileFailed40){$('credits40').title='進行データを保存できません。ブラウザの保存設定を確認してください。';$('credits40').textContent='保存不可';}
 }
 async function changeProfile40(reducer){
  try{const ans=await store40.update(reducer);profile40=ans.state;profileReady40=true;profileFailed40=false;paintCredit40();return ans;}
  catch{profileFailed40=true;paintCredit40();return {error:'進行データを保存できません。再読み込みしてお試しください。'};}
 }
 void changeProfile40();
 function showCareer40(which){
  if(!profileReady40)return;
  garage.inert=true;fly.inert=true;release();ui40.show(which);
 }
 function dismiss40(){
  if(racing&&ticket40?.gp){park40();return;}
  ui40.close();garage.inert=false;fly.inert=false;
 }
 function park40(){ui40.close();if(racing)toScene(false);garage.inert=false;fly.inert=false;}
 function startGp40(){
  const g=profile40.gp;if(!g||g.final||g.results[g.stage]||!usable40(profile40,g.kit))return {error:'現在のラウンドを開始できません。'};
  const token={gp:g.id,stage:g.stage,roster:g.roster,kit:g.kit,seed:g.seed+g.stage*37};
  ui40.close();garage.inert=false;fly.inert=false;
  startRace(true,GP40.count,false,GP40.courses[g.stage],token);
  const total=g.results.reduce((score,leg)=>score+(GP40.points[(leg.find(row=>row.id===0)?.rank??0)-1]??0),0);
  writeText($('raceGrid37'),'ROUND '+(g.stage+1)+' / '+GP40.courses.length+' · '+courseInfo37(GP40.courses[g.stage]).cup+' · GRID '+(race.pilots[0].rank)+' / '+total+' PT');
  return {};
 }
 async function perform40(action,{catalog,focusId}={}){
  if(action==='buy')return changeProfile40(s=>buy40(s,catalog,focusId));
  if(action==='park'){park40();return {};}
  if(action==='garage'){park40();openSheet('loadout',$('garageKit'));return {};}
  if(action==='begin'){
   const kit=makeKit(cfg.kitSave.active),seed=1+((Date.now()>>>4)%101);
   if(!usable40(profile40,kit))return {error:'所持済みで積載内の編成を選んでください。'};
   const roster=makeTournamentRoster40({...kit,count:GP40.count,seed});const ans=await changeProfile40(s=>begin40(s,kit,roster,seed));
   return ans.error?ans:startGp40();
  }
  if(action==='resume')return startGp40();
  if(action==='next'){
   const g=profile40.gp;
   if(!g)return {error:'大会が見つかりません。'};
   const ans=await changeProfile40(s=>nextLeg40(s,g.id,g.stage));
   return ans.error?ans:startGp40();
  }
  if(action==='abandonYes')return changeProfile40(s=>{if(!s.gp?.final)s.gp=null;return {};});
  if(action==='doneAward')return changeProfile40(s=>{if(s.gp?.final)s.gp.celebrationSeen=true;return {};});
  return {};
 }
 $('gp40').onclick=()=>{if(profileReady40)showCareer40('gp')};
 $('shop40').onclick=()=>{if(profileReady40)showCareer40('shop')};
 paintCredit40();
 function finishCareer40(p){
  if(!ticket40)return;
  if(ticket40.gp!=null&&race.playerDone){
   if(!raceResultEntered){
    release();raceResultEntered=true;finishClock=clock;fly.dataset.gpdone='true';fly.inert=true;
    rig.setExpression?.(p.rank===1?'win':'loss');sound('finish');
   }
   const q=raceResult(race);
   if(race.elapsed>=roundUI40||ui40.page===''){
    roundUI40=race.elapsed+.22;ui40.live(q.rows);
   }
   if(race.phase==='finished'&&!settlement40){
    const token=ticket40;
    settlement40=changeProfile40(s=>settle40(s,token.gp,token.stage,q.rows)).then(ans=>{
     if(ticket40===token&&ui40.page==='round'){
      ui40.live(q.rows);
      if(ans.error)$('career40').querySelector('.careerNote40').textContent=ans.error;
     }
    });
   }
  }else if(ticket40.free&&race.phase==='finished'&&!settlement40&&p.finishTime!=null){
   const token=ticket40;
   settlement40=payout40.then(ans=>ans.error?ans:changeProfile40(s=>freePrize40(s,ans.id,p.rank))).then(ans=>{
    if(ticket40!==token)return;
    const box=$('freePrize40');box.hidden=false;
    box.textContent=ans.error??(ans.cr?'賞金 +'+ans.cr+' CR':'');
   });
  }
 }
 function startRace(standard=true,count=8,training=false,courseId=courseId37(cfg.course37),gp=null){
  const k=gp?.kit??cfg.kitSave.active;
  if(!getLoadout(k.pilotId,k.packId,k.gear,kitBalance40).valid||!usable40(profile40,k))return;
  ticket40=gp??(!training&&count===8&&profileReady40?{free:true}:null);
  payout40=ticket40?.free?changeProfile40(s=>reserve40(s,'free')):null;
  settlement40=null;roundUI40=-1;delete fly.dataset.gpdone;fly.inert=false;
  $('freePrize40').hidden=true;
  courseId=training?'bayfront':courseId37(courseId);
  if(racing)raceScenery?.exit();
  budget34.reset();
  activeMode={combat:standard,count,practice:training,courseId};returnMode=null;$('raceResume').hidden=true;
  $('back').textContent='ポーズ';$('back').setAttribute('aria-label','ポーズ');
  release();closeSheet();pointers.clear();
  if(inFlight&&!racing){setReplay(false);flight.exit();demo(false)}
  racing=inFlight=true;combatMode=standard;raceResultEntered=false;rig.setExpression?.('idle');garage.hidden=true;garageGroup.visible=false;fly.hidden=false;fly.classList.add('racing');fly.classList.toggle('combat',combatMode);
  app.dataset.mode='race';fly.setAttribute('aria-label',training?'試験飛行':courseInfo37(courseId).name+'のレース');notice('');camera.clearViewOffset();camera.near=['lumina','storm','verdant','mirrorLake441'].includes(courseId)?.36:.07;camera.far=1550;camera.updateProjectionMatrix();rig.pilot.visible=rig.pack.visible=true;
  raceView??=makeRaceView({scene,camera,rig,ghostFactory:makeGhost,cameraObstacle:(...args)=>raceScenery?.obstacle?.(...args)});
  applyKit(false,k);
  race=createRace({courseId,seed:gp?.seed??1+(raceSeed++%11),pilotId:k.pilotId,packId:k.packId,gear:k.gear,roster40:gp?.roster,laps:gp?GP40.laps:2,count,mixed:true,config:{stage43:true,stage42:true,aim432:standard&&!training,lane445:!training,chase437:!training,shopRacers42:!gp&&!training,tournament40:!!gp,combat25:true,combat32:true,race26:true,race32:true,race33:standard&&!training,race34:!training,combat35:!training,race36:!training,combat36:!training,identity36:!training,maneuver38:true,flight41:true,start41:!training,start39:!training,cpu34:'racecraft',wake34:1.5,practice26:training,attackBoost31:standard&&!training?'tuned':'off',balance31:training?PRODUCTION_BALANCE33:kitBalance40},assist:cfg.assistMode,combat:combatMode,items:true,obstacles:(...args)=>raceScenery?.obstacle?.(...args),mount:cfg.side});raceScenery=raceScenes.get(courseId);if(!raceScenery){raceScenery=courseId==='quarry'?makeQuarryScenery({scene,course:race.course}):courseId==='lumina'?makeLuminaScenery({scene,course:race.course}):courseId==='storm'?makeStormScenery({scene,course:race.course}):courseId==='mirrorLake441'?makeLakeScenery441({scene,course:race.course}):courseId==='verdant'?makeVerdantScenery({scene,course:race.course}):makeRaceScenery({scene});raceScenes.set(courseId,raceScenery);}
  frameFx440.reset();frameHud440.reset();
  go41=cue41=null;boostReady41=null;boostFlash41=-1;
  if(training){race.pilots.length=4;race.practice=true;}fly.dataset.field=String(race.pilots.length);raceWasBoosting=false;raceScenery.enter();raceView.enter();racePosition??=makeRacePosition({scene});racePosition.setActive(true);raceHud.reset(cfg.assistMode,combatMode,race.course,courseId);combatHud.reset(combatMode,race.pilots[0].combat?.maxLoad);resetView();
  $('boostButton').setAttribute('aria-pressed','false');setVisible($('modeBadge'),false);unlock();resize();
 }
 const chooseCourse=(combat,source)=>{courseDraft=courseId37(cfg.course37);courseCombat=combat;openSheet('course37',source);};
 $('raceLaunch').onclick=e=>chooseCourse(true,e.currentTarget);
 $('flightOnlyLaunch').onclick=e=>chooseCourse(false,e.currentTarget);$('raceRetry').onclick=()=>startRace(activeMode.combat,activeMode.count,activeMode.practice,activeMode.courseId);
 $('raceGarage').onclick=()=>toScene(false);
 $('raceCustomize').onclick=()=>{returnMode={...activeMode};toScene(false);$('raceResume').hidden=false;openSheet('loadout');};
 $('raceResume').onclick=()=>{if(returnMode)startRace(returnMode.combat,returnMode.count,returnMode.practice,returnMode.courseId);};
 $('trial12').hidden=!ALLOW_EXHIBITION;$('trial12').onclick=()=>{if(ALLOW_EXHIBITION)startRace(true,12)};
 function syncAssist(){const a=$('garageAssist'),txt='補助：'+ASSIST_LABELS[cfg.assistMode];writeText(a,txt);a.dataset.mode=cfg.assistMode;a.setAttribute('aria-label','操縦'+txt);raceHud.syncAssist(cfg.assistMode);}
 function changeAssist(){cfg.assistMode=nextAssist(cfg.assistMode);if(race){race.assist=cfg.assistMode;race.guideAssist=cfg.assistMode==='strong';}syncAssist();save();sound('tap');}
 $('garageAssist').onclick=changeAssist;$('raceAssist').onclick=changeAssist;syncAssist();
 function rigKit(pilot,frame,gear){
  if(rig.setConfiguration)rig.setConfiguration(pilot,frame);
  else {rig.setPilot?.(pilot);rig.setFrame?.(frame);}
  rig.setGear?.(gear);
  rig.setSide(cfg.side);
 }
 const sideSync=()=>{$('mount').querySelector('b').textContent=cfg.side==='left'?'左':'右';$('mount').setAttribute('aria-pressed',String(cfg.side==='left'));rig.setSide(cfg.side)};
 const current=()=>getLoadout(cfg.pilotId,cfg.packId,cfg.gear,kitBalance40);
 function applyKit(practiceOnly=false,chosen=null){
  const k=chosen??cfg.kitSave.active,kit=getLoadout(k.pilotId,k.packId,k.gear,kitBalance40), pilot=practiceOnly?'axel':k.pilotId, frame=practiceOnly?'falcon':k.packId;
  rigKit(pilot,frame,practiceOnly?undefined:k.gear);
  rig.setHighlight?.(null);app.dataset.pilot=pilot;app.dataset.frame=frame;
  app.dataset.gear=practiceOnly?'legacy':Object.values(kit.gearChoices).join(',');
  writeText($('kitPilot'),kit.pilot.name);writeText($('kitFrame'),kit.craft.name);writeText($('kitMass'),kit.mass+' kg');writeText($('kitSpeed'),kit.speed+' km/h');writeText($('kitPayload'),kit.gearMass+' / '+kit.payload+' kg');
  $('garageKit').setAttribute('aria-label','出走編成：'+kit.pilot.name+' × '+kit.craft.name);
  garageUI32.syncHome32?.(kit);
  const subLabel=practiceOnly?'試験ポッド':kit.gear[1].name,fireLabel=practiceOnly?'マシンガン':kit.gear[0].name;
  $('subButton').setAttribute('aria-label',subLabel);$('fire').setAttribute('aria-label',fireLabel+'、長押し');
 }
 const mirrorSync=()=>{fly.classList.toggle('mirror',cfg.mirror);$('garageMirror').setAttribute('aria-pressed',String(cfg.mirror));$('flightHint').textContent=cfg.mirror?'右で操縦　左で射撃とブースト':'左で操縦　右で射撃とブースト'};
 const soundSync=()=>{$('sound').textContent=cfg.sound?'音 ON':'音 OFF';$('sound').setAttribute('aria-pressed',String(cfg.sound))};
 applyKit();sideSync();mirrorSync();soundSync();$('garageMirror').onclick=()=>{cfg.mirror=!cfg.mirror;mirrorSync();save();sound('tap')};
 let audio=null, wind=null;
 function unlock(){if(!cfg.sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});if(!wind){const len=audio.sampleRate,buf=audio.createBuffer(1,len,audio.sampleRate),a=buf.getChannelData(0);let x=0;for(let i=0;i<len;i++){x=.91*x+(Math.random()*2-1)*.12;a[i]=x} const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();src.buffer=buf;src.loop=true;filter.type='lowpass';filter.frequency.value=620;gain.gain.value=0;src.connect(filter);filter.connect(gain);gain.connect(audio.destination);
 const flank=audio.createBiquadFilter(), flGain=audio.createGain(), stereo=audio.createStereoPanner?.();
 flank.type='bandpass';flank.frequency.value=275;flank.Q.value=1.6;flGain.gain.value=0;
 src.connect(flank);flank.connect(flGain);if(stereo){flGain.connect(stereo);stereo.connect(audio.destination)}else flGain.connect(audio.destination);
 const bed34=makeFlightBed34(audio,src);src.start();wind={filter,gain,flank,flGain,stereo,bed34}}}catch{}}
 function sound(kind,pan=0){
  if(!cfg.sound)return;unlock();if(!audio)return;
  const a=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime;
  const [first,last,len,vol,type]=CONTACT_SOUNDS42[kind]??weaponSounds36[kind]??soundCue35(kind)??({'slide43':[204,670,.19,.063,'triangle'],'air-ready43':[560,710,.075,.026,'sine'],'rolling-attack43':[540,92,.23,.100,'triangle'],'slide-dodge43':[540,1250,.16,.061,'sine',],roll38:[170,315,.25,.058,'triangle'],'dash39':[310,680,.25,.065,'triangle'],'shield-hit42':[730,245,.18,.067,'triangle'],'shield-ram42':[432,98,.17,.070,'triangle'],'intercept42':[235,480,.21,.068,'triangle'],'field-warning39':[495,390,.23,.048,'sine'],'field-shutter40':[261,185,.31,.067,'triangle'],'field-bump40':[163,51,.21,.083,'square'],'field-impact39':[168,97,.18,.05,'triangle'],tap:[420,519,.09,.055,'sine'],go:[95,275,.48,.16,'triangle'],boost:[155,474,.33,.12,'triangle'],'atk-pass':[137,620,.30,.11,'triangle'],'atk-charge':[420,853,.10,.062,'triangle'],'atk-pursuit':[118,312,.18,.072,'triangle'],'enemy-aim34':[355,385,.105,.036,'sine'],'enemy-fire34':[254,121,.080,.060,'square'],'pass-up34':[253,465,.22,.053,'triangle'],'pass-down34':[425,176,.24,.063,'triangle'],'mark-train34':[740,1500,.078,.070,'triangle'],shot:[213,75,.105,.095,'square'],mark:[670,1090,.082,.069,'triangle'],lock:[730,1240,.105,.061,'sine'],break:[315,92,.215,.099,'triangle'],'combat-pass':[540,1180,.28,.11,'triangle'],'drift41':[310,540,.16,.05,'sine'],'boost-ready41':[420,580,.085,.032,'sine'],count:[430,430,.10,.057,'sine'],overtake:[580,875,.15,.051,'triangle'],finish:[330,990,.49,.12,'triangle'],gate:[510,960,.175,.064,'sine'],gateMiss:[315,230,.20,.040,'triangle'],dry:[182,118,.09,.028,'sine'],sub:[235,636,.23,.08,'triangle'],hit:[95,43,.26,.13,'sawtooth'],needle:[680,193,.062,.041,'triangle'],gatling:[185,62,.078,.055,'square'],pulse:[300,984,.30,.082,'sine'],mine:[480,105,.29,.08,'triangle'],'perfect-line':[480,1250,.23,.079,'sine'],near:[517,864,.26,.09,'triangle'],whiff:[440,250,.095,.033,'triangle'],heat:[440,286,.20,.09,'triangle'],fold:[205,99,.17,.063,'triangle'],raceShot:[350,118,.071,.032,'triangle'],armed:[330,710,.23,.082,'sine'],impactLight:[675,145,.065,.055,'square'],impactHeavy:[126,51,.245,.11,'triangle'],approach:[450,645,.215,.062,'sine'],incoming:[680,425,.16,.080,'sine'],overload:[206,68,.62,.103,'triangle'],knockout:[255,823,.31,.09,'triangle'],recoverRace:[360,699,.29,.068,'sine'],'item-boost':[270,960,.22,.074,'triangle'],'item-energy':[640,1120,.21,.075,'sine'],'item-repair':[380,620,.24,.070,'triangle'],'item-cool':[820,312,.25,.069,'sine']})[kind]??[393,605,.13,.055,'sine'];
  a.type=type;a.frequency.setValueAtTime(first,n);a.frequency.exponentialRampToValueAtTime(last,n+len);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.011);g.gain.exponentialRampToValueAtTime(.0001,n+len);a.connect(g);if(pan&&audio.createStereoPanner){const stereo=audio.createStereoPanner();stereo.pan.value=clamp(pan,-.85,.85);g.connect(stereo);stereo.connect(audio.destination)}else g.connect(audio.destination);a.start(n);a.stop(n+len+.03);
 }
 function toScene(go){
  if(inFlight===go)return;
  if(racing){frameFx440.reset();frameHud440.reset();delete $('pad').dataset.roll38;$('pad').setAttribute('aria-label','操縦パッド');delete brakeBtn.dataset.brake38;raceScenery.exit();raceView.exit();racePosition?.setActive(false);raceHud.hide();fly.classList.remove('racing','combat');combatHud.hide();racing=combatMode=false;race=null;ticket40=null;delete fly.dataset.gpdone;fly.inert=false;}
  release();pointers.clear();closeSheet();inFlight=go;
  garage.hidden=go;fly.hidden=!go;app.dataset.mode=go?'flight':'garage';
  garageGroup.visible=!go;resetView();
  if(go){fly.setAttribute('aria-label','海上試験飛行');$('back').textContent='整備庫';$('back').setAttribute('aria-label','整備庫');rig.setExpression?.('idle');applyKit(true);presses=accepted=0;lastSeq=lastHits=0;prevLock=false;impactClock=0;meterTime=-1;gateSeen=gateFlashUntil=0;gateFlash='';rig.pilot.visible=rig.pack.visible=true;scene.fog=null;camera.clearViewOffset();sound('go');flight.enter();flight.setPractice?.(practice);flight.setGhosts(nGhosts);flight.setDemo(demoOn);sendView()}
  else{applyKit();setReplay(false);flight.exit();demo(false);rig.root.position.set(0,0,0);rig.root.quaternion.identity();scene.background=new T.Color(0xa9d5e4);scene.fog=garageFog;syncDisplay();camera.near=.07;camera.far=4500;camera.fov=43;camera.updateProjectionMatrix();setAngle('home',true);notice('');if(benchmark){benchmark=null;benchResult=[]}}
  resize();
 }
 $('launch').onclick=()=>startRace(true,8,true);$('back').onclick=()=>racing?openSheet('pause'):toScene(false);
 $('mount').onclick=()=>{cfg.side=cfg.side==='right'?'left':'right';sideSync();if(focusSlot)focusKit30(focusSlot);save();sound('tap')};
 $('wing').onclick=()=>{folded=!folded;$('wing').textContent=folded?'翼展開':'翼収納';$('wing').setAttribute('aria-pressed',String(folded));sound('fold')};
 $('sound').onclick=()=>{cfg.sound=!cfg.sound;soundSync();save();if(cfg.sound)sound('tap')};
 let W=0,H=0,dpr=0,portrait=false,modeH=false;
 function baseDist(){return (portrait?5.95:H<315?5.05:4.76)+(['albatross','pelican','vulture'].includes(draftKit?.packId??cfg.packId)?.52:0)+((draftKit?.pilotId??cfg.pilotId)==='bruno'?.48:0)+((draftKit?.packId??cfg.packId)==='ostrich'?.45:(draftKit?.packId??cfg.packId)==='swallow'?.27:0)+(dialogKind==='loadout'?.36:0)}
 function resize(){const w=innerWidth,h=innerHeight;if(!w||!h)return;const aspect=w/h,pr=w<h,newMode=h<315;if(W&&portrait!==pr&&inFlight)release();if(benchmark&&W&&(W!==w||H!==h)){benchmark=null;flight.setGhosts(nGhosts);demo(false);notice('画面サイズが変わったため計測を中止')}const lean34=racing&&(cfg.quality==='light'||budget34.active);const f=cfg.quality==='light'?(r.isSoft?(racing?.46:.65):1): Math.min(devicePixelRatio||1,racing&&activeMode.count===12?(r.isSoft?.54:1):racing&&r.isSoft?(lean34?.46:cfg.packId==='ostrich'?.55:.58):lean34?1:inFlight?1.22:1.55,Math.sqrt(1390000/(w*h)));if(w!==W||h!==H||f!==dpr){W=w;H=h;dpr=f;r.setPixelRatio(f);r.setSize(w,h,false)}camera.aspect=aspect;camera.updateProjectionMatrix();if(portrait!==pr||modeH!==newMode){portrait=pr;modeH=newMode;goalDist=baseDist()}if(!inFlight&&dialogKind!=='camera')camera.setViewOffset(w,h,dialogKind==='loadout'&&!portrait?(garagePane34==='pick'?-w*.278:0):portrait||$('gallery32')?.checked?0:-w*.15,dialogKind==='loadout'&&portrait?h*(garagePane34==='pick'?.25:.20):portrait?h*.135:-(h*.016),w,h)}
 addEventListener('resize',resize,{passive:true});
 $('gallery32')?.addEventListener('change',resize);
 window.visualViewport?.addEventListener('resize',resize,{passive:true});
 const resetOrientation=()=>{if(inFlight)release()};
 addEventListener('orientationchange',resetOrientation,{passive:true});
 screen.orientation?.addEventListener('change',resetOrientation);
 function setAngle(kind,immediate=false){focusCenter30=focusSlot=null;goalYaw=({front:0,side:-Math.PI/2,rear:Math.PI,reset:-.34,home:-.53})[kind]??-.34;goalElev=kind==='home'?.135:kind==='reset'?.14:.105;goalDist=baseDist();if(immediate){yaw=goalYaw;elev=goalElev;distance=goalDist}}
 function focusKit30(slot){
  const view=garageFocus30(slot,{side:cfg.side,pilotId:draftKit?.pilotId,packId:draftKit?.packId});
  if(!view){setAngle('reset');return;}
  focusSlot=slot;focusCenter30=view.center;goalYaw=view.yaw;goalElev=view.elev;goalDist=view.distance*(portrait?1.06:1);
 }
 function syncDisplay(){rig.pilot.visible=display!=='pack';rig.pack.visible=display!=='pilot';for(const b of document.querySelectorAll('[data-show]'))b.setAttribute('aria-pressed',String(b.dataset.show===display));$('viewHint').textContent=display==='pilot'?(PILOT_LOOKS[cfg.pilotId]?.name??current().pilot.name)+'　／　ドラッグ・ピンチ':display==='pack'?(FRAME_LOOKS[cfg.packId]?.name??current().craft.name)+'　／　ドラッグ・ピンチ':'ドラッグで回転・ピンチで拡大'}
 for(const b of document.querySelectorAll('[data-show]'))b.onclick=()=>{display=b.dataset.show;syncDisplay();setAngle(display==='pack'?'rear':'reset');sound('tap')};
 for(const b of document.querySelectorAll('[data-angle]'))b.onclick=()=>{setAngle(b.dataset.angle);sound('tap')};
 function sendView(){
  const quick=$('cameraQuick');if(quick){quick.dataset.slot=String(cfg.cameraSlot+1);quick.setAttribute('aria-label','視点'+(cfg.cameraSlot+1)+'。タップで切替');}
  const name=cameraPresetName(cameraLive),idx=CAMERA_PRESETS.findIndex(a=>a.name===name);
  (racing?raceView:flight)?.setView?.({...cameraLive,distance:idx<0?null:idx,peek,orbit});
  fly.dataset.view=name;
  fly.dataset.peek=String(peek||Math.sign(orbit??0));
 }
 function persistLive(){cfg.cameraLive={...cameraLive};save();}
 function viewMessage(t,turn=false){
  viewToastUntil=performance.now()+940;viewToast.dataset.peek=String(turn);writeText(viewToast,t);viewToast.hidden=false;
 }
 function clearCameraInput(persist=true){
  viewGesture.clear();orbit=null;peek=peekUntil=viewToastUntil=0;viewToast.hidden=true;
  if(persist)persistLive();sendView();
 }
 function resetView(){cameraLive={...cfg.cameraLive};clearCameraInput(false);}
 function changeView(action){
  if(!action||!canControl())return;
  orbit=null;
  if(action==='slot'){
   peek=peekUntil=0;cfg.cameraSlot=1-cfg.cameraSlot;cfg.cameraBase={...cfg.cameraSlots[cfg.cameraSlot]};cameraLive={...cfg.cameraBase};
   persistLive();viewMessage('視点 '+(cfg.cameraSlot+1)+'：'+cameraPresetName(cameraLive));sendView();return;
  }
  if(action==='left'||action==='right'){
   peek=action==='left'?-1:1;peekUntil=performance.now()+GESTURE.peekMs;
   viewMessage(peek<0?'左後方を確認':'右後方を確認',true);
  }else{
   peek=peekUntil=0;
   if(action==='reset')cameraLive={...cfg.cameraBase};
   else {
    const idx=CAMERA_PRESETS.findIndex(s=>s.name===cameraPresetName(cameraLive));
    cameraLive=normalizeCamera(CAMERA_PRESETS[(Math.max(0,idx)+1)%CAMERA_PRESETS.length]);
   }
   persistLive();viewMessage('視点：'+cameraPresetName(cameraLive));
  }
  sendView();
 }
 function useGesture(action){
  if(!action)return;
  if(action.kind==='release'){
   orbit=null;if(action.save)persistLive();sendView();return;
  }
  if(!canControl())return;
  if(action.kind==='base'){changeView('reset');return;}
  if(action.kind==='peek'){changeView(action.sign<0?'left':'right');return;}
  peek=peekUntil=0;
  if(action.kind==='drag'){
   cameraLive=normalizeCamera({...cameraLive,height:cameraLive.height-action.dy*.012});
   if(Math.abs(action.dx)>.25)orbit=clamp((orbit??0)+action.dx*.012,-2.35,2.35);
   viewMessage(orbit!==null?'見回し　離すと正面へ':'視点の高さを調整',orbit!==null);
  }
  if(action.kind==='pinch'){
   orbit=null;cameraLive=normalizeCamera({...cameraLive,radius:cameraLive.radius*action.factor});viewMessage('視点の距離を調整');
  }
  sendView();
 }
 $('cameraQuick').onclick=()=>changeView('slot');
 vp.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.pointerType==='mouse')return;
  if(inFlight){
   if(canControl()&&!flightPointers.has(e.pointerId)&&viewGesture.start(e.pointerId,e.clientX,e.clientY,performance.now(),true,e.pointerType==='mouse')){e.preventDefault();try{vp.setPointerCapture(e.pointerId)}catch{}}
   return;
  }
  if(dialogKind&&dialogKind!=='loadout')return;
  try{vp.setPointerCapture(e.pointerId)}catch{}pointers.set(e.pointerId,[e.clientX,e.clientY]);
 });
 const span=()=>{let a=[...pointers.values()];return a.length===2?Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]):0};
 vp.addEventListener('pointermove',e=>{
  if(inFlight){if(viewGesture.has(e.pointerId))useGesture(viewGesture.move(e.pointerId,e.clientX,e.clientY,performance.now()));return;}
  if(!pointers.has(e.pointerId)||(dialogKind&&dialogKind!=='loadout'))return;
  const before=span(),[x,y]=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);const after=span();
  if(before>8&&after>8)goalDist=clamp(goalDist*before/after,focusSlot?1.25:2.9,8.9);else if(pointers.size===1){goalYaw-= (e.clientX-x)*.012;goalElev=clamp(goalElev+(e.clientY-y)*.009,-.22,1.18)}
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])vp.addEventListener(ev,e=>{
  pointers.delete(e.pointerId);
  if(ev==='pointerup')useGesture(viewGesture.end(e.pointerId,e.clientX,e.clientY,performance.now()));
  else if(viewGesture.cancel(e.pointerId)){orbit=null;persistLive();sendView();}
 });
 vp.addEventListener('wheel',e=>{if(inFlight||(dialogKind&&dialogKind!=='loadout'))return;e.preventDefault();goalDist=clamp(goalDist+e.deltaY*.008,focusSlot?1.25:2.9,8.9)},{passive:false});
 function release(){
  flightPointers.clear();air43.clear();airReady43=false;airDenied43=-1;rearHold.clear();if(race)commandRace(race,'reset-input');else if(inFlight)flight.release41?.();
  padId=brakeId=null;keyboardBrake=false;brakeBtn.setAttribute('aria-pressed','false');
  if(racing)go41=cue41=null;
  clearCameraInput();controls.x=controls.y=0;controls.fire=false;firePulse=subPulse=subPending=false;
  if(race?.combat){race.combat.subQueued=false;race.combat.mainQueued=false;}
  keys.clear();$('nub').style.transform='';$('fire').classList.remove('held');clearSubAck();
 }
 function dragPad(e){
  const br=$('pad').getBoundingClientRect(),rx=(e.clientX-br.left-br.width/2)/(br.width*.42),ry=(br.top+br.height/2-e.clientY)/(br.height*.42),r=Math.hypot(rx,ry),scale=1/Math.max(1,r),dead=.1;
  controls.x=r<dead?0:rx*scale;controls.y=r<dead?0:ry*scale;$('nub').style.transform='translate('+Math.round(controls.x*br.width*.27)+'px,'+Math.round(-controls.y*br.height*.27)+'px)';
 }
 flightPointers.bind($('pad'),'pad',{
  available:readyFlight41,
  down(e){padId=e.pointerId;dragPad(e)},
  move:dragPad,
  end(){padId=null;controls.x=controls.y=0;$('nub').style.transform='';}
 });
 flightPointers.bind($('fire'),'main',{
  available:()=>readyFlight41()&&(!racing||combatMode),
  down(){
   controls.fire=true;
   if(combatMode)firePulse=true;
   else{presses++;if(status.mode==='flight'&&!status.overheat){firePulse=true;accepted++;}}
   $('fire').classList.add('held');unlock();
  },
  end(){controls.fire=false;$('fire').classList.remove('held')}
 });
 flightPointers.bind(brakeBtn,'brake',{
  available:readyFlight41,
  down(e){brakeId=e.pointerId;brakeBtn.setAttribute('aria-pressed','true');unlock();},
  end(){brakeId=null;brakeBtn.setAttribute('aria-pressed',String(brakeHeld()));}
 });
 brakeBtn.addEventListener('keydown',e=>{if((e.code==='Space'||e.code==='Enter')&&canControl()&&readyFlight41()){e.stopPropagation();e.preventDefault();keyboardBrake=true;brakeBtn.setAttribute('aria-pressed','true');}});
 brakeBtn.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();keyboardBrake=false;brakeBtn.setAttribute('aria-pressed',String(brakeHeld()));}});
 function rearReady(){return racing&&race?.phase==='race'&&canControl();}
 flightPointers.bind(rearBtn,'rear',{
  available:rearReady,
  down(e){rearHold.begin(e.pointerId)},
  end(e){rearHold.end(e.pointerId)}
 });
 for(const [ev,phase] of [['keydown','down'],['keyup','up']]){
  rearBtn.addEventListener(ev,e=>{
   if(!['Space','Enter'].includes(e.code))return;e.stopPropagation();e.preventDefault();
   if(phase==='up')rearHold.end('button-key');else if(rearReady()&&!e.repeat)rearHold.begin('button-key');
  });
 }
 rearBtn.addEventListener('blur',()=>rearHold.end('button-key'));
 addEventListener('pagehide',release);
 const stopSelection=e=>{if(inFlight&&!e.target.closest?.('#sheet,#raceResults'))e.preventDefault()};
 for(const e of ['selectstart','contextmenu','dragstart'])app.addEventListener(e,stopSelection,{capture:true});
 addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
 const drive=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','Space'];
 addEventListener('keydown',e=>{if(e.code==='Escape'){if(ui40.page)return;if(dialogKind)closeSheet();else if(peek||orbit!==null)changeView('reset');else if(racing)openSheet('pause');else if(inFlight)toScene(false);return}if(!canControl())return;if(!readyFlight41()){if(!e.repeat&&(['ShiftLeft','ShiftRight'].includes(e.code)||!combatMode&&e.code==='Space')){e.preventDefault();cmd('boost',e);}return;}if(e.code==='KeyZ'&&rearReady()){e.preventDefault();if(!e.repeat)rearHold.begin('KeyZ');return;}if(e.code==='KeyB'){e.preventDefault();keyboardBrake=true;brakeBtn.setAttribute('aria-pressed','true');return;}const viewKey={KeyV:'slot',KeyC:'reset',BracketLeft:'left',BracketRight:'right'}[e.code];if(viewKey){e.preventDefault();if(!e.repeat)changeView(viewKey);return;}if(racing&&e.code==='Space'){e.preventDefault();if(combatMode){keys.add('Space');if(!e.repeat)firePulse=true;unlock();}else if(!e.repeat)cmd('boost',e);return;}if(drive.includes(e.code)){e.preventDefault();keys.add(e.code);if(e.code==='Space'&&!e.repeat){presses++;if(status.mode==='flight'&&!status.overheat){firePulse=true;accepted++;}unlock()}}if(!e.repeat){let action={ShiftLeft:'boost',ShiftRight:'boost',KeyQ:'roll-left',KeyE:'roll-right',KeyR:'roll',KeyJ:'slide-left',KeyL:'slide-right',KeyX:'sub'}[e.code];if(action){e.preventDefault();cmd(action,e)}}});
 addEventListener('keyup',e=>{keys.delete(e.code);if(racing&&(e.code==='ShiftLeft'||e.code==='ShiftRight'||e.code==='Space'&&!combatMode))record41('keyboard-up',e);if(e.code==='KeyZ')rearHold.end('KeyZ');if(e.code==='KeyB'){keyboardBrake=false;brakeBtn.setAttribute('aria-pressed',String(brakeHeld()));}});
 function notice(t,duration=2.15){$('notice').textContent=t;$('notice').hidden=!t;noticeTime=t?clock+duration:0}
 function reflect(s){
  status=s;
  const ray=s.reticleScreen;
  controlsHud.ret.hidden=!(ray?.visible);
  if(ray?.visible){controlsHud.ret.style.left=ray.x.toFixed(3)+'%';controlsHud.ret.style.top=ray.y.toFixed(3)+'%';}
  const {fire,sub,lock,ret,cue,diag:diagEl}=controlsHud, cool=safeNum(s.subCooldown);
  const v=Math.round(safeNum(s.speed)),a=Math.round(safeNum(s.altitude)),blocked=s.mode!=='flight'||demoOn||sideReplay;
  const lockMode=s.subLockState??(s.locked?'direct':'none'), ready=!blocked&&practice&&!!(s.subReady??(s.locked&&cool<=0));
  const acceptedLock=lockMode!=='none', mainHelp=!!s.mainAssist&&practice;
  const seq=safeNum(s.shotCount),hits=safeNum(s.hits)+safeNum(s.subHits);
  const broke=s.lastImpact==='break';
  if(hits>lastHits){impactClock=clock+(broke?.29:.18);impactKind=broke?'break':'hit';}
  if(clock>=impactClock)impactKind='';
  if(!benchmark&&!demoOn&&!sideReplay){
   if(seq>lastSeq)sound('shot');
   if(hits>lastHits&&(broke||clock-tickHitAudio>.11)){sound(broke?'break':'mark');tickHitAudio=clock;}
   if(acceptedLock&&!prevLock)sound('lock');
  }
  prevLock=acceptedLock;lastSeq=seq;lastHits=hits;
  writeText($('speed'),String(v));writeText($('alt'),'高度 '+a+' m');
  ret.classList.toggle('hasAssist',mainHelp);ret.style.setProperty('--assist',Math.min(1,Math.max(0,safeNum(s.mainAssistStrength)/.9)).toFixed(2));ret.classList.toggle('isHit',!!impactKind);ret.classList.toggle('isBreak',impactKind==='break');
  writeText($('hitStamp'),impactKind==='break'?'破壊':impactKind==='hit'?'命中':'');
  const at=s.targetScreen;
  setVisible(lock,practice&&!!at?.visible&&acceptedLock&&!benchmark);
  if(!lock.hidden){lock.style.left=at.x.toFixed(2)+'%';lock.style.top=at.y.toFixed(2)+'%';}
  lock.classList.toggle('isLocked',acceptedLock);lock.classList.toggle('isGrace',lockMode==='grace');
  if(lockMode==='grace')lock.style.setProperty('--grace',(100*clamp(safeNum(s.subGrace)/1.5,0,1)).toFixed(1));
  writeText($('lockLabel'),lockMode==='grace'?'サブ・追尾':'サブ・捕捉');
  const arrow=s.gateArrow;
  setVisible(cue,!!arrow&&!sideReplay&&!benchmark&&!s.viewPeek&&s.mode==='flight');
  if(!cue.hidden){cue.style.left=arrow.x.toFixed(2)+'%';cue.style.top=arrow.y.toFixed(2)+'%';cue.style.setProperty('--bearing',arrow.angle+'rad');}
  sub.classList.toggle('locked',ready);
  sub.setAttribute('aria-disabled',String(!ready));
  if(ready!== (sub.dataset.ready==='1'))sub.dataset.ready=ready?'1':'0';
  writeText($('subNote'),blocked?(s.mode==='takeoff'?'離陸中':'再生中'):!practice?'練習OFF':cool>0?cool.toFixed(1)+'秒':!ready?'対象なし':lockMode==='grace'?'追尾・発射':'発射可');
  writeText($('heatNote'),sideReplay||demoOn?'再生中':s.mode==='takeoff'?'離陸中':s.overheat?'冷却 '+Math.ceil(s.overheat)+'秒':s.heat>=.8?'発熱警告':s.fireActive?'連射中':'タップ／長押し');
  if(clock-meterTime>=.067||clock<meterTime){
   meterTime=clock;
   $('boostBar').style.width=(100*clamp(safeNum(s.boost),0,1)).toFixed(1)+'%';
   const heat=(100*clamp(safeNum(s.heat),0,1)).toFixed(1)+'%';
   $('heatBar').style.width=heat;fire.style.setProperty('--dial',heat);
   fire.dataset.thermal=s.overheat?'cooling':s.heat>=.8?'hot':'normal';
   sub.style.setProperty('--dial',(100*clamp(1-cool/8,0,1)).toFixed(1)+'%');
   const effects=[[!!s.edge,s.edge],[!!s.dive,s.diveRemaining],[!!s.boosting,s.boostRemaining]];
   setVisible($('modeBadge'),effects.some(([on])=>on));
   for(let i=0;i<3;i++){const el=effectBadges[i],[on,sec]=effects[i];setVisible(el,on);if(on)writeText(el.lastElementChild,sec==null?'降下':Math.max(0,sec).toFixed(1));}
  }
  setVisible(diagEl,diag&&!benchmark);
  if(diag&&!benchmark){
   writeText(diagEl,'入力 '+presses+'（受理 '+accepted+'）／発射 '+seq+'／命中 '+safeNum(s.hits)+'／外れ '+safeNum(s.misses)+'／ポッド '+safeNum(s.subShots)+' / '+safeNum(s.subHits)+'／照準補助 '+(mainHelp?'有':'無')+'／'+lockMode+' '+safeNum(s.subGrace).toFixed(2)+'／発射 '+(ready?'可':'不可'));
   Object.assign(diagEl.dataset,{shots:seq,hits:safeNum(s.hits),misses:safeNum(s.misses),subShots:safeNum(s.subShots),subHits:safeNum(s.subHits),lock:lockMode,ready:+ready,subCooldown:cool,assist:+mainHelp,impact:impactKind,target:s.targetName??'',breaks:safeNum(s.breaks),guide:s.phaseGuide??'',gateId:s.nextGate??'',gatePass:safeNum(s.gateCounts?.success),gateMiss:safeNum(s.gateCounts?.miss),gateSeq:safeNum(s.gateEventSeq),assistStrength:safeNum(s.mainAssistStrength).toFixed(3),mode:s.mode,boost:+!!s.boosting,dive:+!!s.dive,edge:safeNum(s.edge),steer:safeNum(s.steer),lift:safeNum(s.lift),viewDistance:s.viewDistance??1,viewPeek:+!!s.viewPeek,brake:safeNum(s.brakeAmount)});
  }
  setVisible($('flightHint'),s.mode==='takeoff'&&!demoOn&&!sideReplay&&!benchmark);writeText($('beat'),s.beat||'');
  const seqGate=safeNum(s.gateEventSeq);
  if(seqGate>gateSeen&&!sideReplay&&s.gateResult){
   gateFlash=s.gateResult;gateFlashUntil=clock+(gateFlash==='miss'?1.38:.98);
   if(!benchmark)sound(gateFlash==='success'?'gate':'gateMiss');
  }
  gateSeen=seqGate;
  if(clock>=gateFlashUntil)gateFlash='';
  const nav=$('courseNav'), guide=s.phaseGuide||s.nextGate||'水平飛行';
  if(!benchmark){
   writeText($('gate'),sideReplay?s.beat||'動作を再生中':s.mode==='takeoff'?'離陸中':guide);
   writeText($('gateContext'),s.mode==='takeoff'?'ベイフロント試験空域':gateFlash==='success'?'通過成功':gateFlash==='miss'?'通過失敗':s.nextGate&&s.nextGate!==guide?'次：'+s.nextGate:'ベイフロント試験空域');
  }
  const navDir=guide.includes('復帰')?'level':guide.includes('右')?'right':guide.includes('左')?'left':guide.includes('降下')?'down':guide.includes('上昇')?'up':'level';
  if(nav.dataset.dir!==navDir)nav.dataset.dir=navDir;
  if(nav.dataset.event!==gateFlash)nav.dataset.event=gateFlash;
  if(cue.dataset.recovery!==String(guide==='進路復帰'))cue.dataset.recovery=String(guide==='進路復帰');
  $('boostButton').setAttribute('aria-pressed',String(!!s.boosting));
  controls41(s,cfg.packId);
  if(!sideReplay&&s.notice&&s.notice!==noticeId&&!/^通過(?:失敗)?[：:]/.test(s.notice))notice(s.notice);
  noticeId=s.notice||'';
 }
 function boostEnd41(e,cancel=false){
  record41(cancel?'cancel':'up',e);
  if(cancel&&racing&&race?.config.start41)commandRace(race,'boost-cancel');
 }
 function controls41(f,packId,launch=null){
  const min=boostMin41(packId),b=clamp(safeNum(f.boost),0,1),wait=!f.boosting&&b+1e-6<min;
  const phase=racing?race?.phase:'solo',start=phase==='countdown',edge=phase==='race'&&go41!=null&&performance.now()-go41<255&&!launch?.resolved;
  const state=start||edge?(launch?.result==='queued'?'queued':'grid'):f.boosting?'active':wait?'fill':'ready';
  boostBtn.dataset.boost41=state;
  boostBtn.dataset.ack41=clock<boostFlash41?'1':'0';
  writeText($('boostNote41'),state==='grid'?(start?'GOで押す':'今！'):state==='queued'?'受付':state==='active'?(Math.abs(f.vector42??0)>.01?'偏向噴射':f.reserveSpend42>0?'予備充填放出':'作動中'):wait?'充填 '+Math.floor(b*100)+'%':f.reserve42>0?'予備 +'+f.reserve42.toFixed(2)+'秒':'点火可');
  if(ignitionLine41!==min){ignitionLine41=min;for(const bar of ignitionMarks41)bar.style.left=(min*100)+'%';}
  if(!start&&boostReady41===false&&!wait&&!f.boosting)sound('boost-ready41');
  boostReady41=!wait;
  const airPhase=canControl()&&readyFlight41()&&(racing||f.mode==='flight'), slide=f.slideDuration43>0, rolling=f.rollDuration>0, waitAir=f.rollClock>.001;
  const airKind=!airPhase?'off':slide?(f.slideSign43<0?'left':'right'):rolling?'roll':waitAir?'wait':'ready';
  const nextAir=airKind==='ready';
  if(nextAir&&!airReady43&&waitAir===false&&rollBtn.dataset.roll41==='wait')sound('air-ready43');
  airReady43=nextAir;
  rollBtn.dataset.roll41=airKind;
  rollBtn.dataset.deny43=clock<airDenied43?'1':'0';
  if(rollBtn.getAttribute('aria-disabled')!==String(!nextAir))rollBtn.setAttribute('aria-disabled',String(!nextAir));
  rollBtn.style.setProperty('--roll41',(360*clamp(1-safeNum(f.rollClock)/(f.rollCooldown38??2.5),0,1)).toFixed(1)+'deg');
  writeText($('rollNote41'),!airPhase?'発進待ち':slide?(f.slideSign43<0?'‹ 左スライド':'右スライド ›'):rolling?'回転中':waitAir?(Math.ceil(f.rollClock*10)/10).toFixed(1)+'秒':'‹ ロール ›');
  const drift=f.drift41?.mode??'normal';
  brakeBtn.dataset.drift41=drift;
  writeText(brakeBtn.querySelector('small'),drift==='drift'?'DRIFT':drift==='recover'?'姿勢復帰':'長押し');
 }
 function cmd(kind,event){
  if(!canControl()||kind==='boost'&&brakeHeld()&&readyFlight41())return;
  if(kind==='roll'){const x=padId!==null?controls.x:(+(keys.has('ArrowRight')||keys.has('KeyD'))-+(keys.has('ArrowLeft')||keys.has('KeyA')));if(Math.abs(x)>=.25)kind=x>0?'roll-right':'roll-left';}
  if(racing){
   if(!race)return;
   if(kind==='sub'&&combatMode){
    if(subPending)return;
    const result=subAttempt33(race,race.pilots[0]);
    showSubAck(result);
    if(result.kind==='queued'){subPending=subPulse=true;unlock();}
    else sound('dry');
    return;
   }
   if(kind==='boost'){
    if(race.phase!=='countdown'&&race.phase!=='race')return;
    const now=performance.now(),t=race.config.start41?(race.phase==='race'&&go41==null?race.elapsed:launchTime41(event,go41,cue41??now+1000*Math.max(0,race.countdown-race.acc),now)):null;
    const before=race.boostLatch,accepted=commandRace(race,'boost',0,t);
    boostFlash41=clock+.19;
    record41('down',event,{t,accepted,latch:race.boostLatch});
    if(!accepted&&!before)sound('dry');else if(t!==null&&t>=-1&&t<=.25)sound('tap');
    unlock();return;
   }
   if(!/^(roll(?:-left|-right)?|slide-(?:left|right))$/.test(kind))return;
   const before=race.pilots[0].flight.rollClock??0;
   if(readyFlight41())commandRace(race,kind);
   const issued=(race.pilots[0].flight.rollClock??0)>before+.001;
   if(!issued)airDenied43=clock+.25;
   sound(issued?(kind.startsWith('slide')?'slide43':'roll38'):'dry',kind==='slide-left'?-.35:kind==='slide-right'?.35:0);return;
  }
  const denied=kind==='sub'?subAttempt33(null,null,status):null;
  const beforeBoost41=status.boosting;
  const result=flight.trigger(kind);
  if(kind.startsWith('roll')||kind.startsWith('slide')){if(result===false)airDenied43=clock+.25;sound(result===false?'dry':kind.startsWith('slide')?'slide43':'roll38');return;}
  if(kind==='sub'){
   showSubAck(result===false?(denied.kind==='queued'?{kind:'lock',text:'捕捉不足'}:denied):{kind:'fired',text:'発射'});
   if(result===false){sound('dry');return;}
  }
  if(kind==='boost'&&result===false&&!beforeBoost41){sound('dry');return;}
  sound(({up:'tap',down:'tap',boost:'boost',hit:'hit',near:'near',heat:'heat',fold:'fold',sub:'sub'})[kind]??'tap');
 }
 for(const b of fly.querySelectorAll('[data-trigger]')){
  const action=b.dataset.trigger;if(b===rollBtn)continue;
  flightPointers.bind(b,action,{down:e=>cmd(action,e),click:()=>cmd(action),end:action==='boost'?boostEnd41:undefined,available:action==='boost'?()=>!racing||!race?.playerDone&&(race?.phase==='race'||race?.config.start41):readyFlight41});
 }
 const demo=on=>{if(sideReplay)setReplay(false);demoOn=on;release();flight.setDemo(on);fly.classList.toggle('demo',on);$('demo').textContent=on?'手動に戻す':'自動デモ';$('demo').setAttribute('aria-pressed',String(on));if(inFlight)notice(on?'自動デモ：操作は一時無効':'手動飛行：操縦できます')};
 function setReplay(on){
  const next=!!on;if(sideReplay===next)return;
  if(next&&demoOn)demo(false);
  sideReplay=next;release();fly.dataset.mode=''+(on?'replay':'manual');$('replayLabel').hidden=!on;fly.classList.toggle('side',on);flight.setCamera?.(on?'side':'chase');flight.setReplay?.(on);
  $('demo').textContent=on?'手動に戻す':'自動デモ';$('demo').setAttribute('aria-pressed',String(on));notice('');
 }
 $('demo').onclick=()=>{if(sideReplay){setReplay(false);return}if(benchmark){benchmark=null;benchResult=[];flight.setGhosts(nGhosts);demo(false);notice('計測を中止');return}demo(!demoOn)};
 const makeButton=(a,n,extra='')=>'<button data-lab="'+a+'" '+extra+'>'+n+'</button>';
 const cameraNames={radius:'距離',height:'高さ',tilt:'俯角',fov:'画角',smooth:'追従',screenX:'機体の左右',screenY:'機体の上下',bank:'画面の傾き'};
 const displayCamera=(k,n)=>k==='radius'?n.toFixed(2)+'倍':k==='fov'||k==='tilt'?n.toFixed(0)+'°':k==='height'?(n>=0?'+':'')+n.toFixed(1):k==='screenX'||k==='screenY'||k==='bank'?Math.round(n*100)+'%':n.toFixed(0);
 const cameraHTML=(paused=false)=>(paused?'<p>次に戻ったときに反映します。視点1・2を保存できます。</p>':'<p>ベイフロント実走プレビュー。視点1・2を保存します。</p>')+'<div class="cameraPresets" aria-label="保存視点">'+[0,1].map(i=>'<button type="button" data-camera-slot="'+i+'">視点 '+(i+1)+'</button>').join('')+'</div>'+(paused?'':'<div class="cameraPresets cameraLoops" aria-label="試走の場面">'+CAMERA_LOOPS.map((p,i)=>'<button type="button" data-camera-loop="'+i+'">'+p.name+'</button>').join('')+'</div>')+'<div class="cameraPresets" aria-label="プリセット">'+CAMERA_PRESETS.map((p,i)=>'<button type="button" data-camera-preset="'+i+'">'+p.name+'</button>').join('')+'</div><div class="cameraSliders">'+Object.entries(CAMERA_RANGES).map(([key,[min,max]])=>'<label><span>'+cameraNames[key]+'</span><input aria-label="'+cameraNames[key]+'" type="range" data-camera-field="'+key+'" min="'+min+'" max="'+max+'" step="'+(['radius','screenX','screenY','bank'].includes(key)?'.01':key==='height'?'.1':'1')+'"><output data-camera-readout="'+key+'"></output></label>').join('')+'</div><div class="cameraActions"><button type="button" data-camera-reset>新標準へ</button><button type="button" class="primary" data-camera-save>この視点を保存</button></div>';
 function syncCameraSheet(){
  for(const input of $('sheetBody').querySelectorAll('[data-camera-field]')){
   const k=input.dataset.cameraField;input.value=cameraDraft[k];$('sheetBody').querySelector('[data-camera-readout="'+k+'"]').textContent=displayCamera(k,cameraDraft[k]);
  }
  for(const b of $('sheetBody').querySelectorAll('[data-camera-preset]'))b.setAttribute('aria-pressed',String(cameraPresetName(cameraDraft)===CAMERA_PRESETS[+b.dataset.cameraPreset].name));
  for(const b of $('sheetBody').querySelectorAll('[data-camera-slot]'))b.setAttribute('aria-pressed',String(+b.dataset.cameraSlot===cameraEdit));
  for(const b of $('sheetBody').querySelectorAll('[data-camera-loop]'))b.setAttribute('aria-pressed',String(+b.dataset.cameraLoop===previewMode));
 }
 function openCameraPreview(){
  raceScenery=raceScenes.get('bayfront')??makeRaceScenery({scene});raceScenes.set('bayfront',raceScenery);raceView??=makeRaceView({scene,camera,rig,ghostFactory:makeGhost,cameraObstacle:(...args)=>raceScenery?.obstacle?.(...args)});
  garageGroup.visible=false;rig.pilot.visible=rig.pack.visible=true;raceScenery.enter();raceView.enter();previewT=0;
  camera.clearViewOffset();camera.near=.07;camera.far=1550;camera.updateProjectionMatrix();
 }
 function closeCameraPreview(){
  raceView?.exit();raceScenery?.exit();garageGroup.visible=true;camera.far=4500;camera.updateProjectionMatrix();rig.root.position.set(0,0,0);rig.root.rotation.set(0,0,0);syncDisplay();resize();
 }
 $('sheetBody').addEventListener('input',e=>{
  const key=e.target.dataset.cameraField;
  if(!['camera','pauseCamera'].includes(dialogKind)||!Object.hasOwn(CAMERA_RANGES,key))return;
  cameraDraft=normalizeCamera({...cameraDraft,[key]:Number(e.target.value)});syncCameraSheet();
 });
 $('sheetBody').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(!['camera','pauseCamera'].includes(dialogKind))return;
  if(b.hasAttribute('data-camera-slot')){cameraEdit=Number(b.dataset.cameraSlot);cameraDraft={...cfg.cameraSlots[cameraEdit]};syncCameraSheet();}
  if(b.hasAttribute('data-camera-loop')){previewMode=Number(b.dataset.cameraLoop);previewT=0;raceView.reset();syncCameraSheet();}
  if(b.hasAttribute('data-camera-preset')||b.hasAttribute('data-camera-reset')){cameraDraft=normalizeCamera(CAMERA_PRESETS[Number(b.dataset.cameraPreset??1)]);syncCameraSheet();}
  if(b.hasAttribute('data-camera-save')){
   cfg.cameraSlots[cameraEdit]={...cameraDraft};cfg.cameraSlot=cameraEdit;cfg.cameraBase={...cameraDraft};cameraLive={...cameraDraft};persistLive();sound('tap');if(dialogKind==='pauseCamera'){cameraDraft=null;sendView();openSheet('pause');}else closeSheet();
  }
 });

 function attachKitEditor(){
  const saved={...cfg.kitSave,active:makeKit(cfg.kitSave.active)};
  draftKit=saved.active;rig.pilot.visible=rig.pack.visible=true;
  setAngle('front');resize();
  editorDestroy=mountKitEditor34({body:$('sheetBody'),active:saved.active,presets:saved.presets,initialSlot:dialogFrom?.dataset.kitEntry33,inventory:()=>profile40,
   onMode(mode){garagePane34=mode;resize()},
   onPreview(draft,{slot,orientation}={}){
    draftKit=draft;rigKit(draft.pilotId,draft.packId,draft.gear);rig.setHighlight?.(slot);
    if(orientation)focusKit30(slot);
   },
   onConfirm(kit,presets){
    const stats=getLoadout(kit.pilotId,kit.packId,kit.gear,kitBalance40);if(!stats.valid||!usable40(profile40,kit))return;
    cfg.kitSave=normalizeKitSave({active:kit,presets});
    ({pilotId:cfg.pilotId,packId:cfg.packId,gear:cfg.gear}=cfg.kitSave.active);
    save();closeSheet();sound('tap');
   },
   onCancel:()=>closeSheet()
  });
 }
 const optionsHTML=(mode)=>`<p class="pitEyebrow">${mode==='pause'?courseInfo37(activeMode.courseId).cup:'BIRD STRIKE'} ・ ${mode==='pause'?'PAUSE':'OPTIONS'}</p>
  <div class="raceOptions26">
  ${mode==='pause'?'<button class="primary" data-option="resume">レースに戻る</button><button data-option="retry">もう一度</button><button data-option="return">整備庫に戻る</button><button data-option="pauseCamera">視点設定</button>':'<button data-option="camera">視点設定</button><button data-option="oldPractice">従来の飛行練習</button>'}
  <button data-option="mirror">操作：${cfg.mirror?'反転':'通常'}</button><button data-option="assist">補助：${ASSIST_LABELS[cfg.assistMode]}</button>
  <button data-option="rank" aria-pressed="${cfg.rankPinned===true}">順位表：${cfg.rankPinned?'常時表示':'タップで表示'}</button>
  <button data-option="sound">音：${cfg.sound?'ON':'OFF'}</button><button data-option="quality">描画：${cfg.quality==='light'?'軽量':'標準'}</button>${ALLOW_EXHIBITION&&mode==='settings'?'<button data-option="twelve">12機エキシビション（試験）</button>':''}</div>`;
 $('sheetBody').addEventListener('click',e=>{
  const action=e.target.closest('[data-option]')?.dataset.option;
  if(!action||!['settings','pause'].includes(dialogKind))return;
  const mode=dialogKind;
  if(action==='resume')return closeSheet();
  if(action==='retry')return ticket40?.gp?startGp40():startRace(activeMode.combat,activeMode.count,activeMode.practice,activeMode.courseId);
  if(action==='return'){closeSheet();return toScene(false);}
  if(action==='camera'){closeSheet();return openSheet('camera');}
  if(action==='pauseCamera')return openSheet('pauseCamera');
  if(action==='rank'){cfg.rankPinned=!cfg.rankPinned;raceHud.setRankPinned?.(cfg.rankPinned);}
  if(action==='oldPractice'){closeSheet();return toScene(true);}
  if(action==='twelve')return startRace(true,12);
  if(action==='mirror'){cfg.mirror=!cfg.mirror;mirrorSync();}
  if(action==='assist')changeAssist();
  if(action==='quality'){cfg.quality=cfg.quality==='light'?'auto':'light';resize();}
  if(action==='sound'){cfg.sound=!cfg.sound;soundSync();}
  save();$('sheetBody').innerHTML=optionsHTML(mode);
  $('sheetBody').querySelector('[data-option="'+action+'"]')?.focus({preventScroll:true});
 });
 function syncCoursePicker(selector){
  $('sheetBody').innerHTML=coursePicker37(courseDraft,courseCombat,current().valid);
  if(selector)$('sheetBody').querySelector(selector)?.focus({preventScroll:true});
 }
 $('sheetBody').addEventListener('click',e=>{
  if(dialogKind!=='course37')return;
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.course37){courseDraft=courseId37(b.dataset.course37);syncCoursePicker('[data-course37="'+courseDraft+'"]');sound('tap');}
  else if(b.dataset.mode37){courseCombat=b.dataset.mode37==='combat';syncCoursePicker('[data-mode37="'+b.dataset.mode37+'"]');sound('tap');}
  else if(b.hasAttribute('data-launch37')&&current().valid){cfg.course37=courseDraft;save();startRace(courseCombat,8,false,courseDraft);}
 });
 function openSheet(mode,source=null){
  if(benchmark)return;
  if(!dialogKind)dialogFrom=source??document.activeElement;
  if(mode==='pauseCamera'){cameraEdit=cfg.cameraSlot;cameraDraft={...cfg.cameraSlots[cameraEdit]};}
  $('wrapViews26').hidden=mode!=='loadout';
  if(mode==='camera'){garageBefore={goalYaw,goalElev,goalDist};cameraEdit=cfg.cameraSlot;cameraDraft={...cfg.cameraSlots[cameraEdit]};openCameraPreview();}
  $('sheet').classList.toggle('course37Sheet',mode==='course37');$('sheet').classList.toggle('loadoutSheet',mode==='loadout');$('sheet').classList.toggle('cameraSheet',mode==='camera');dialogKind=mode;release();$('sheet').hidden=false;garage.inert=true;fly.inert=true;$('sheetTitle').textContent=mode==='course37'?'出走するコース':mode==='loadout'?'カスタム':mode==='pause'?'ポーズ':mode==='settings'?'設定':(mode==='camera'||mode==='pauseCamera')?'飛行カメラ':mode==='help'?'27番ピット 操作ガイド':'試験項目';
  $('sheetBody').innerHTML=mode==='course37'||mode==='loadout'?'':mode==='settings'||mode==='pause'?optionsHTML(mode):(mode==='camera'||mode==='pauseCamera')?cameraHTML(mode==='pauseCamera'):mode==='help'?'<p class="readable">選手と機体が集うベイフロント。第27ピットで出走票を開き、愛機と装備を組み替えよう。</p><p><b>整備庫</b>　ドラッグで回転。ピンチ／マウスホイールで拡大・縮小。「武装」で装着を左右に切り替えます。</p><p><b>レース</b>　8機・2周の着順勝負。GOに合わせてブーストを1回押すとスタートダッシュ。スタンダードはGOから2秒後に戦闘解禁。メインは長押し。外周リングは残り連射量。水色から黄、HOTの順に過熱へ近づき、冷却が終われば再開できます。照準枠が締まるように飛ぶ。サブはボタンが点灯すると発動可。索敵を妨害する装備、近距離の攻撃、後方に残す装備などはカスタムの詳細で確認できます。 機雷と電磁ネットは次の周まで残ります。自分の設置物にも効果があるので、範囲の外を通過してください。置き直すと前の1基は撤去されます。連続ヒットで相手の体勢が崩れたら、その隙に自分で進路を選び、抜き返そう。後方ボタンは押している間だけ後ろを表示します。飛来表示が出たらスライドで射線から外れるか、旋回や昇降でかわそう。機体負荷が満ちたら緊急射出し、予備機で戻る。武器なしで走るには「飛行レース」。白い通過枠をくぐり、海面直線でブースト。橋は手前で高度を上げて上段へ。低空のままなら下段へ。少し外れても自力で戻れます。補助の「弱」は端から外へ流れたときだけ支えます。「標準」は端や急勾配で支え、ライン取りは自分で。レース中はパッドの左右で横位置を調整し、離すと横移動が収まります。上下の高度操作は従来通りです。「強」は進路を案内し、「切」は自動操舵なし。<br><b>エアブレーキ</b>はカーブ手前で短く長押し。速度を残したまま横に舵を切るとエアードリフト。出口へ進行方向が合ったら離します。ブーストは制動で切れ、再点火には機体ごとの点火ラインまで充填が必要です。直線で押すと減速。背後の相手を抜かせたら反撃する間ができます。<br><b>エア機動</b>　「エア機動」をタップすると翼を使うロール。並走中、回転した翼が相手に当たると強い反動が出ます。左・右への短いフリックはその方向へのスライド。射線を横にずらせますが無敵ではなく、早いと追尾され、遅いと当たります。再使用ゲージは共通です。まずは「飛行のみ」で、直線を飛びながらタップと左右フリックを一度ずつ試してください。</p><div class="gestureGuide" aria-label="空き領域の視点操作"><span><kbd>上下</kbd> ドラッグで高さ</span><span><kbd>左右</kbd> ドラッグで見回し</span><span><kbd>← →</kbd> 短いフリックで後方</span><span>ピンチで距離・2回タップで保存視点へ</span></div><p><b>試験飛行</b>　自動で前へ進みます。パッドの左右で旋回、上下で昇降。急降下したら海面手前で上へ入力。射撃はメイン長押し、ブーストはタップで切替。</p><p><b>キーボード</b>　矢印／WASD、Space：射撃（飛行だけのレースではブースト）、Shift：ブースト、B長押し：エアブレーキ、V視点、C視点リセット、Z長押し：真後ろ、[/]見回し、Rロール（Q/Eで左右指定）、J/L：左／右スライド、Xサブ。</p>':'<div class="sectionTitle">射撃練習</div><div class="controlRows">'+makeButton('practice',practice?'射撃練習：ON':'射撃練習：OFF','aria-pressed="'+practice+'"')+makeButton('diag',diag?'射撃診断：ON':'射撃診断：OFF','aria-pressed="'+diag+'"')+'</div><p>橙白の標的に照準を合わせてメインを撃つ。サブは枠が閉じた後、破線の追尾中も発射できます。道の左右に見える線と山形がコース。画面上部の指示に沿って枠をくぐってください。外した場合は前方から復帰できます。</p><div class="sectionTitle">飛行姿勢を見比べる</div><div class="controlRows">'+makeButton('replay',sideReplay?'側面リプレイを終了':'側面リプレイ','aria-pressed="'+sideReplay+'"')+makeButton('clean',clean?'HUDを表示する':'HUDを隠す','aria-pressed="'+clean+'"')+'</div><p>側面では離陸から引き起こしまでを自動で再生します。</p><div class="sectionTitle">模擬動作（再現テスト）</div><div class="controlRows">'+makeButton('hit','被弾')+makeButton('near','ニアミス')+makeButton('heat','発熱・冷却')+makeButton('fold','翼の収納／展開')+makeButton('retry','離陸からやり直す')+'</div><div class="sectionTitle">操作・描画設定</div><div class="controlRows">'+makeButton('mirror','操縦を'+(cfg.mirror?'左':'右')+'に', 'aria-pressed="'+cfg.mirror+'"')+makeButton('ghost',nGhosts?'表示を1機に':'表示を8機に','aria-pressed="'+!!nGhosts+'"')+makeButton('quality',cfg.quality==='auto'?'省描画にする':'標準描画に戻す')+makeButton('sound',cfg.sound?'音を切る':'音を出す')+'</div><div class="sectionTitle">同条件で描画を比較</div><p>同じ自動飛行・射撃を1機／8機で各30秒以上。計測中は画面を表示したままにしてください。</p>'+makeButton('bench','1機・8機を計測')+'<pre class="bench" id="benchResults"></pre>';
  if(mode==='help')$('sheetBody').insertAdjacentHTML('beforeend',`<p><b>周辺ソナー</b>　順位の隣。上が機首方向。右上はコース全体図。▲は上、●は同高度、▼は下。縁の二重印は飛来中のサブ。照準・発砲・飛来を方向つきで区別。ミサイルが近いほど警告音の間隔が短い。被弾では装甲から火花が流れ、負荷計に増加分が残ります。コース外縁へ寄った場合は、内側へ戻す方向が表示されます。</p><div class="sectionTitle">コース設備　／　通過だけで取得</div><div class="itemGuide">
 <article><i data-kind="boost" aria-hidden="true">»</i><div><b>ブーストリング</b><small>1.5秒間だけ速度上限アップ。ブレーキで解除。</small></div></article>
 <article><i data-kind="energy" aria-hidden="true">ϟ</i><div><b>エナジーセル</b><small>ブーストを最大2秒補充。セルは先着。</small></div></article>
 <article><i data-kind="repair" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 19 9-9m-4-3 3 5 5-3m-8-2 2-3" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></i><div><b>リペアセル</b><small>機体負荷を最大200軽減。船の外側が目印。</small></div></article>
 <article><i data-kind="cool" aria-hidden="true">✳</i><div><b>クーリングゲート</b><small>熱とオーバーヒートを即時解除。</small></div></article></div>
 <p><b>レース画面：</b>順位をタップすると全員の順位と機体負荷。ミラーは押している間だけ後方表示（キーボードはZ）。薄い白筋は前走機の航跡。線に入ると加速しやすくなり、ブーストが長持ちする。照準・発砲・飛来の印は危険の方向。相手が崩れたら、航跡や手持ちのブーストを使って抜こう。操作部は、射撃・サブ・ブースト・エアブレーキ。視点の設定と順位表の常時表示はポーズから。</p><p>海上直線では、上が補給、中央が冷却、低空が加速。機体負荷が高ければ貨物船の外側へ。白い四隅の枠は必須、色付きの設備は任意です。メインは爪が閉じたら射撃、青い小さなマークはサブ専用。</p>`);
  if(mode==='camera'||mode==='pauseCamera')syncCameraSheet();
  if(mode==='loadout')attachKitEditor();
  if(mode==='course37')syncCoursePicker();
  if(mode==='lab'&&benchResult.length)$('benchResults').textContent=benchResult.map(v=>v.label).join('\n');$('sheet').querySelector('button').focus({preventScroll:true});
 }
 function closeSheet(){if(!dialogKind)return;
  if(dialogKind==='pauseCamera'){cameraDraft=null;openSheet('pause');return;}
  const wasKit=dialogKind==='loadout';
  if(wasKit){if(typeof editorDestroy==='function')editorDestroy();else editorDestroy?.destroy?.();editorDestroy=null;draftKit=null;$('wrapViews26').hidden=true;$('sheet').classList.remove('loadoutSheet');}
  if(dialogKind==='camera'){if(garageBefore)({goalYaw,goalElev,goalDist}=garageBefore);garageBefore=cameraDraft=null;$('sheet').classList.remove('cameraSheet');dialogKind=null;closeCameraPreview();}
  dialogKind=null;$('sheet').classList.remove('course37Sheet');$('sheet').hidden=true;garage.inert=false;fly.inert=false;if(wasKit){applyKit();syncDisplay();setAngle('home');resize();}dialogFrom?.focus?.({preventScroll:true});dialogFrom=null}
 for(const b of document.querySelectorAll('[data-dialog]'))b.onclick=()=>openSheet(b.dataset.dialog,b);
 document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeSheet);
 $('sheetBody').onclick=e=>{
  const k=e.target.closest('[data-lab]')?.dataset.lab;if(!k)return;
  if(['hit','near','heat','fold'].includes(k)){closeSheet();demo(false);cmd(k)}
  if(k==='retry'){closeSheet();demo(false);presses=accepted=0;lastSeq=lastHits=0;prevLock=false;impactClock=0;gateSeen=gateFlashUntil=0;gateFlash='';flight.reset();sound('go')}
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
 let prev=performance.now(),stop=false,raceWasBoosting=false;
 const renderTrace41=[];
 r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stop=true;release();$('fatal').hidden=false});
 r.domElement.addEventListener('webglcontextrestored',()=>{try{location.reload()}catch{}});
 function animate(now){
  let presentGo41=false;
  requestAnimationFrame(animate);if(stop)return;
  if(peek&&now>=peekUntil){peek=peekUntil=viewToastUntil=0;viewToast.hidden=true;sendView();}
  if(viewToastUntil&&now>=viewToastUntil){viewToast.hidden=true;viewToastUntil=0;}
  const ms=now-prev;prev=now;const dt=Math.min(.05,Math.max(0,ms/1000));clock+=dt;
  if(subFeedbackUntil&&clock>=subFeedbackUntil)clearSubAck();
  if(rollEffectUntil43>=0&&clock>=rollEffectUntil43){rollEffectUntil43=-1;delete rollBtn.dataset.impact43;}
  if(racing&&!dialogKind&&cfg.quality!=='light'&&!document.hidden&&budget34.push(ms))resize();
  if(inFlight){
   if(!dialogKind&&!document.hidden){const k=(a,b)=>keys.has(a)||keys.has(b),x=padId!==null?controls.x:(+k('ArrowRight','KeyD')-k('ArrowLeft','KeyA')),y=padId!==null?controls.y:(+k('ArrowUp','KeyW')-k('ArrowDown','KeyS')),fire=controls.fire||keys.has('Space')||firePulse,brake=brakeHeld();
    if(racing){
     const beforeRaceTime=race.elapsed;
     const ev=advanceRace(race,Math.min(.20,Math.max(0,ms/1000)),{x,y,brake,presentGo41:true,fire:combatMode&&fire,sub:combatMode&&subPulse}),pilot=race.pilots[0],projection=pilot.projection;
     finishCareer40(pilot);
     subPulse=false;
     if(beforeRaceTime!==race.elapsed||race.phase!=='race'){
      firePulse=false;
      if(subPending){
       subPending=false;
       if(ev.some(e=>e.type==='sub-fire'&&(e.pilot===0||e.source===0)))showSubAck({kind:'fired',text:'発射'});
       else{
        const reason=subAttempt33(race,pilot);
        showSubAck(reason.kind==='queued'?{kind:'lock',text:'捕捉再確認'}:reason);sound('dry');
       }
      }
     }
     const rollImpact43=ev.find(e=>e.type==='rolling-attack'&&(e.source===0||e.pilot===0||e.target===0));
     if(rollImpact43){rollBtn.dataset.impact43=rollImpact43.source===0?'out':'in';rollEffectUntil43=clock+.28;sound('rolling-attack43',clamp(rollImpact43.side??0,-1,1));}
     const dodge43=ev.find(e=>e.type==='dodge'&&e.pilot===0&&e.maneuver==='slide');
     if(dodge43){rollBtn.dataset.impact43='dodge';rollEffectUntil43=clock+.30;sound('slide-dodge43');}
     if(ev.some(e=>e.type==='go'))presentGo41=true;
     if(ev.some(e=>e.type==='start-dash39'&&e.pilot===0))record41('dash',null,{energy:pilot.flight.boost});
     controls41(pilot.flight,pilot.loadout.packId,pilot.start39);
     const resetOnEject=ev.some(e=>e.type==='eject'&&e.pilot===0);
     if(resetOnEject)release();
     if(rearHold.active&&!rearReady())rearHold.clear();
     race.resultVisual=raceResultEntered?{age:Math.max(0,clock-finishClock),right:!portrait}:null;
     const render34=budget34.active?'light':cfg.quality;
     const v=raceView.tick(dt,race,ev,{quality:render34,soft:r.isSoft,rearHeld:rearHold.active});
     const abilityPilot440=race.phase==='race'&&!race.playerDone&&pilot.started&&pilot.finishTime==null&&!pilot.combat?.ejectUntil?pilot:null;
     frameFx440.tick(dt,abilityPilot440,rig,{quality:r.isSoft?'light':render34,hidden:rearHold.active});
     frameHud440.tick(abilityPilot440,dt,{quiet:ev.some(e=>(e.pilot===0||e.target===0)&&['eject','stagger','weather-pulse39','weather-shutter40'].includes(e.type))});
     raceScenery.tick({pilot,s:projection?.s??0,edge:pilot.recovery.mode==='edge'||pilot.recovery.mode==='outside',boundarySide:pilot.recovery.side,gateIndex:pilot.checkpoint,route:pilot.route,routeLock:pilot.routeLock,recovery:pilot.recovery,lap:pilot.lap,items:race.items,phase:race.phase,elapsed:race.elapsed,camera,body:rig.root.position,clock,quality:render34,soft:r.isSoft,events:ev});
     const boosted=!!pilot.flight.boosting;
     if(ev.some(e=>e.pilot===0&&e.type==='start-dash39'))sound('dash39');
     if(ev.some(e=>e.pilot===0&&e.type==='just-drift41')){notice('JUST DRIFT',.87);sound('drift41');}
     if(race.course.WEATHER_ZONES&&race.phase==='race'&&pilot.started){
      const weather=(race.course.STAGE42?weatherVisual42:weatherVisual39)(race.course,race.elapsed),warning=weather?.pulse,gap=(warning?.start??0)-(projection?.s??0);
      if(warning?.phase==='warning'&&gap>=-3&&gap<105&&race.lastWarning39!==warning.cycle){race.lastWarning39=warning.cycle;sound('field-warning39');}
      if(ev.some(e=>e.pilot===0&&e.type==='weather-pulse39')){sound('field-impact39');if(race.course.STAGE42)notice('放電に接触・推力低下',1.0);}
      const sh=weather?.shutter, ds=(sh?.start??0)-(projection?.s??0);
      if(sh?.phase==='warning'&&ds>=-3&&ds<105&&race.lastShutter40!==sh.cycle){race.lastShutter40=sh.cycle;sound('field-shutter40');}
      if(ev.some(e=>e.pilot===0&&e.type==='weather-shutter40')){sound('field-bump40');if(race.course.STAGE42)notice('隔壁に接触・開口部へ',1.12);}
      if(race.course.STAGE42){
       const estimate=fieldWarning42(race.course,pilot,race.elapsed);
       for(const key of ['pulse','shutter']){
        const f=estimate?.[key],signature=f?f.cycle+':'+Number(f.expected)+':'+f.safeSide:'';
        if(!f?.echo||f.gap<18||race.lastEcho42?.[key]===signature||noticeTime)continue;
        (race.lastEcho42??={})[key]=signature;
        notice('ルートエコー：'+(f.expected?(key==='pulse'?'放電の見込み・上へ':'隔壁の見込み・'+(f.safeSide<0?'左':'右')+'へ'):'今の速度なら開放中に通過'),1.26);
       }
      }
     }
     if(boosted&&!raceWasBoosting)sound('boost');
     raceWasBoosting=boosted;
     if(ev.some(e=>e.pilot===0&&e.type==='perfect-line'))sound('perfect-line');else if(ev.some(e=>e.pilot===0&&e.type==='checkpoint'))sound(race.course.COURSE_ID==='mirrorLake441'&&ev.some(e=>e.pilot===0&&e.type==='checkpoint'&&e.checkpoint===2)?'lake-echo441':'gate');
     else if(ev.some(e=>e.pilot===0&&e.type==='ability32'&&(['encore','waterskim','fallline','hyenapass'].includes(e.ability)||e.ability==='hoverstep'&&!pilot.frameAbility440)))sound('tap');
     const space=rearHold.active||pilot.combat?.ejectUntil>race.elapsed||race.phase!=='race'?null:racePosition.tick({pilot,course:race.course,items:race.items,elapsed:race.elapsed,camera,viewport:{width:W,height:H},body:rig.root.position,quiet:true});
     if(!space)racePosition.tick();
     if(!ticket40?.gp||!race.playerDone){raceHud.draw(race,v,clock,ms,space,ev);combatHud.update(race,v,ev,clock);}
    }else{firePulse=false;flight.tick(dt,{x,y,fire,brake});}
   }
   if(noticeTime&&clock>noticeTime)notice('');
  }else if(dialogKind==='camera'){
   previewT+=dt;
   const sceneFrame=previewFrame(previewMode,previewT);sceneFrame.previewInset=portrait?0:.44;sceneFrame.previewBottom=portrait?.42:0;
   raceView.setView({...cameraDraft,orbit:null,peek:0});raceView.tick(dt,sceneFrame,undefined,{quality:cfg.quality,soft:r.isSoft});
   raceScenery.tick({s:sceneFrame.projection.s,clock,quality:cfg.quality,soft:r.isSoft,camera,body:rig.root.position});
  }else{
   const da=Math.atan2(Math.sin(goalYaw-yaw),Math.cos(goalYaw-yaw));const tune=dialogKind==='camera'?cameraDraft:null;
   const e=1-Math.exp(-dt*(tune?.smooth??12));yaw+=e*da;
   elev+=((tune?clamp(.28+tune.height*.17,.06,.88):goalElev)-elev)*e;
   distance+=((tune?baseDist()*tune.radius:goalDist)-distance)*e;
   const fov=43+(tune?tune.fov-48:0);
   if(Math.abs(camera.fov-fov)>.025){camera.fov+=(fov-camera.fov)*e;camera.updateProjectionMatrix();}
   desiredCenter.set(0,(display==='pack'?1.27:1.01)+((draftKit?.pilotId??cfg.pilotId)==='bruno'?.10:0),display==='pack'?.23:0);
   if(focusCenter30)desiredCenter.fromArray(focusCenter30);center.lerp(desiredCenter,e);
   pos.set(Math.sin(yaw)*Math.cos(elev)*distance,Math.sin(elev)*distance,-Math.cos(yaw)*Math.cos(elev)*distance).add(center);camera.position.copy(pos);camera.lookAt(center);
   garageGroup.userData.tick?.(clock);
   rig.tick(dt,{mode:'idle',speed:0,pitch:0,bank:0,boost:false,dive:false,fire:false,heat:0,hit:0,folded,showcase:!dialogKind&&display==='combined',showcaseLook:!dialogKind&&display==='combined'?clamp(Math.atan2(Math.sin(yaw),Math.cos(yaw))*.49,-1.06,1.06):0,time:clock});
  }
  if(wind&&audio?.state==='running'&&clock-ct>.09){ct=clock;
   const runner=racing?race?.pilots[0]:null,kph=safeNum(runner?.flight.kph??status.speed);
   const enabled=inFlight&&cfg.sound&&!dialogKind&&!document.hidden&&!race?.playerDone, film=runner&&race.config?.race34;
   const brake=safeNum(runner?.flight.brakeAmount??status.brakeAmount);
   const grid=!!(runner&&race?.config.start39&&race.phase==='countdown'&&enabled),prime=grid?clamp(1-race.countdown/3,0,1):0;
   const atmosphere=wind.bed34.update({engine:race?.config?.identity36?runner?.loadout.engineKind:null,kph:grid?80+prime*85:kph,boost:!!runner?.flight.boosting,brake,y:runner?.flight.y,
    projection:runner?.projection,bridgeSplit:race?.course?.BRIDGE_SPLIT,enabled:!!film&&(race.phase==='race'||grid)&&enabled});
   wind.gain.gain.setTargetAtTime(film?atmosphere.wind*(grid?.32+prime*.16:1):enabled?.026+kph*.000105:0,audio.currentTime,.11);
   wind.filter.frequency.setTargetAtTime(film?atmosphere.filter:370+kph*1.3+(racing&&raceWasBoosting?215:0)-290*brake,audio.currentTime,.13);
   const adjacent=racing&&cfg.sound&&!dialogKind?rivalAir34(race):null;
   const field=enabled&&!grid&&race?.course?.STAGE42?clamp(safeNum(runner?.windVelocity39)/16,-1,1):0;
   const gust=Math.abs(field)*.61,jet=adjacent?.weight??0;
   // Existing noise bus doubles as filtered airflow, at the side the
   // actual gust comes from. Rival jet cues retain priority when close.
   const side=((adjacent?.pan??0)*jet-field*gust*.82)/Math.max(.01,jet+gust),rate=jet>.35||!gust?(adjacent?.pitch??275):275+115*gust;
   wind.flank.frequency.setTargetAtTime(rate,audio.currentTime,.11);wind.flGain.gain.setTargetAtTime(Math.min(1,jet+gust)*.13,audio.currentTime,.13);
   if(wind.stereo)wind.stereo.pan.setTargetAtTime(side,audio.currentTime,.10);
  }
  if(!['shop','review','trophy','reward'].includes(ui40.page))r.render(scene,camera);
  const readyPaint41=(trace41||presentGo41||racing&&race?.phase==='countdown')?performance.now():0;
  if(presentGo41){go41=readyPaint41;record41('present-go',null);}
  if(racing&&race?.phase==='countdown')cue41=readyPaint41+1000*Math.max(0,race.countdown-race.acc);
  if(trace41&&racing&&race?.phase==='race'&&!dialogKind&&ms>0&&renderTrace41.length<320){
   renderTrace41.push({ms,tris:r.info.render.triangles,calls:r.info.render.calls,renderAt:readyPaint41-now});
   if(renderTrace41.length%40===0){
    const ordered=renderTrace41.map(x=>x.ms).sort((a,b)=>a-b),nn=ordered.length;
    document.documentElement.dataset.perf41=JSON.stringify({frames:nn,p50:ordered[Math.floor(nn*.5)],p95:ordered[Math.floor(nn*.95)],slow:ordered.filter(x=>x>33.4).length,maxDraw:Math.max(...renderTrace41.map(x=>x.calls||0)),maxTris:Math.max(...renderTrace41.map(x=>x.tris||0))});
   }
  }
  runBench(ms);
 }
 resize();setAngle('home',true);$('launch').disabled=$('raceLaunch').disabled=$('flightOnlyLaunch').disabled=false;requestAnimationFrame(animate);
}

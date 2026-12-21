import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/vendor/three.module.js';
import {CRAFT} from './dist/loadouts-25.mjs';
import {FRAME_ABILITY_ART_440,makeFrameAbilityFx,makeFrameAbilityHud,playFrameCue440} from './dist/frame-ability-fx-440.js';
const tuples=Object.entries(CRAFT);
const frame=(key,mode='active',pulse=1,remaining=0,progress=.7)=>({loadout:{packId:key,craft:CRAFT[key]},frameAbility440:{mode,pulse,remaining,progress}});
test('local effect has an individual shape and sound recipe for every machine',()=>{
 assert.deepEqual(Object.keys(FRAME_ABILITY_ART_440).sort(),tuples.map(([k])=>k).sort());
 const geometry=new Set(),audio=new Set(),scene=new T.Scene(),pack=new T.Group();scene.add(pack);
 const fx=makeFrameAbilityFx(T,scene);
 for(const [key] of tuples){
  fx.reset();fx.tick(.016,frame(key),{pack});
  assert(fx.mesh.visible);
  assert.equal(fx.mesh.parent,pack);
  const n=fx.mesh.geometry.drawRange.count, values=Array.from(fx.mesh.geometry.attributes.position.array).slice(0,n*3);
  assert(n>0&&n%3===0&&n/3<=96);
  assert(values.every(Number.isFinite));
  geometry.add(String(n)+';'+values.map(x=>x.toFixed(3)).join(','));
  const d=FRAME_ABILITY_ART_440[key];audio.add(d[2]+';'+d[3].join(','));
  fx.tick(.016,frame(key),{pack},{quality:'light'});
  assert(fx.mesh.geometry.drawRange.count/3<=32);
  fx.tick(.016,frame(key),{pack},{hidden:true});
  assert(!fx.mesh.visible);
  fx.tick(.016,frame(key,'ready',1),{pack});
  assert(!fx.mesh.visible);
 }
 assert.equal(geometry.size,tuples.length);assert.equal(audio.size,tuples.length);
 fx.tick(.016,{loadout:{packId:'falcon'}},{pack});assert(!fx.mesh.visible);
 fx.tick(.016,{...frame('falcon'),combat:{ejectUntil:1}},{pack});assert(!fx.mesh.visible);
 fx.tick(.016,{...frame('falcon'),finishTime:2},{pack});assert(!fx.mesh.visible);
});
function fakeNode(){
 return {hidden:false,textContent:'',dataset:{},setAttribute(){},attributes:new Map(),
  style:{values:new Map(),setProperty(k,v){this.values.set(k,v);}},
  ownerDocument:{createElement:()=>fakeNode()},replaceChildren(...e){this.nodes=e;}};
}
function fakeAudio(){
 const param=()=>({calls:[],setValueAtTime(a,b){this.calls.push([a,b]);},exponentialRampToValueAtTime(a,b){this.calls.push([a,b]);}});
 return {state:'running',currentTime:1,destination:{},played:[],createOscillator(){
  return {frequency:param(),connect(){},disconnect(){},start:()=>this.played.push(1),stop(){}};
 },createGain(){return {gain:param(),connect(){},disconnect(){}};}};
}
test('HUD follows condition, timing, passive and finished states; sound has a single rate-limited local voice',()=>{
 const node=fakeNode(),audio=fakeAudio();
 const h=makeFrameAbilityHud(node,{getAudio:()=>audio,soundEnabled:()=>true});
 h.tick(frame('falcon','charging',0),.02);
 assert.equal(node.dataset.mode,'charging');assert.match(node.nodes[2].textContent,/%/);assert.equal(audio.played.length,0);
 h.tick(frame('falcon','active',1,1.7),.02);
 assert.equal(node.dataset.mode,'active');assert.match(node.nodes[2].textContent,/1\.7秒/);assert.equal(node.nodes[3].hidden,false);assert.equal(audio.played.length,1);
 for(let j=0;j<4;j++)h.tick(frame('falcon','active',2+j),.03);
 assert.equal(audio.played.length,1);
 h.tick(frame('falcon','cooldown',5,2.5),1.2,{quiet:true});
 assert.match(node.nodes[2].textContent,/再使用待ち 2\.5秒/);assert.equal(audio.played.length,1);
 h.tick(frame('falcon','ready',5),.04);assert.equal(audio.played.length,2);
 h.tick(frame('pelican','passive',0),.01);assert.equal(node.nodes[3].hidden,true);
 h.tick({...frame('pelican'),finishTime:6},.01);assert.equal(node.hidden,true);
 h.tick(null);assert.equal(node.hidden,true);
 assert.equal(playFrameCue440(null,'falcon'),false);
 assert.equal(playFrameCue440(fakeAudio(),'not-a-frame'),false);
 const snd=fakeAudio();for(const [key] of tuples)assert(playFrameCue440(snd,key));
 assert.equal(snd.played.length,tuples.length);
 const short=fakeAudio(), repeat=makeFrameAbilityHud(fakeNode(),{getAudio:()=>short,soundEnabled:()=>true});
 repeat.tick(frame('swallow','active',1),.01);
 repeat.tick(frame('swallow','ready',1),.8);
 repeat.tick(frame('swallow','active',2),.5);
 assert.equal(short.played.length,1);
 repeat.tick(frame('swallow','ready',2),1.8);
 repeat.tick(frame('swallow','active',3),.4);
 assert.equal(short.played.length,2);
});

test('all active motifs produce visible pixels in a fixed smartphone-landscape chase frame',async()=>{
 const {Canvas3D}=await import('./dist/soft3d.js');
 const {makeRig}=await import('./dist/rig.js');
 const {defaultGear}=await import('./dist/loadouts-25.mjs');
 const {makeRaceView}=await import('./dist/race-view.js');
 const {createRace,advanceRace}=await import('./dist/race-engine.mjs');
 const prev=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({fillText(){},getImageData(){return {data:new Uint8Array(4)};},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillRect(){},drawImage(){}})})};
 try{
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,844/390,.36,1550),rig=makeRig();
  scene.add(rig.root);
  const v=makeRaceView({scene,camera:cam,rig,ghostFactory:()=>new T.Group(),streaks:false});
  const r=createRace({cpuPlayer:true,seed:2});v.enter();
  for(let i=0;i<600;i++)advanceRace(r,1/60);
  const p=r.pilots[0],renderer=new Canvas3D(), fx=makeFrameAbilityFx(T,scene);
  renderer.setPixelRatio(.58);renderer.setSize(844,390);renderer.setClearColor(0x81b7c5);
  const limits=[];
  for(const [key] of tuples){
   rig.setFrame(key);rig.setGear(defaultGear(key));
   v.tick(1/60,r,[],{quality:'light',soft:true});
   fx.reset();renderer.render(scene,cam);
   const raw=renderer.pix.slice(),baseline=renderer.info.render.calls;
   fx.tick(.016,frame(key),rig,{quality:'light'});
   renderer.render(scene,cam);
   assert(renderer.info.render.calls<=baseline+1,key);
   let k=0;
   for(let i=0;i<raw.length;i++)if(raw[i]!==renderer.pix[i])k++;
   if(k<3||k>=renderer.w*renderer.h*.02)limits.push([key,k]);
  }
  assert.deepEqual(limits,[]);
 }finally{globalThis.document=prev;}
});

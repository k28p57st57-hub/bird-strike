import {boostMin41} from './flight-maneuvers-41.mjs';
import {CRAFT,GEAR,PILOTS,SLOT_KEYS,getLoadout,frameAction440,PRODUCTION_BALANCE440 as PRODUCTION_BALANCE40} from './loadouts-25.mjs';
import {GP40,STORE40,PRIZES40,offer40,owned40,ownedDefaults40,ladder40} from './championship-40.mjs';
import {courseInfo37} from './course-picker-37.mjs';
import * as T from './vendor/three.module.js';
import {Canvas3D} from './soft3d.js';
import {makeShowcase40} from './rig.js?v=430';
import {makeTrophy40} from './trophy-40.js?v=430';

const nfmt=new Intl.NumberFormat('ja-JP'), n=x=>nfmt.format(x), keyNames={frame:'機体',main:'メイン',sub:'サブ',engine:'エンジン',support:'補助'};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(action,txt,style='',disabled=false)=>`<button type="button" data-career40="${action}" class="${style}"${disabled?' disabled':''}>${txt}</button>`;
const clock=t=>Number.isFinite(t)?`${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,'0')}`:'—';
const thumbnails40=new Map();
function thumb40(id){
 if(thumbnails40.has(id))return thumbnails40.get(id);
 try{
 const r=new Canvas3D(), scene=new T.Scene(), camera=new T.PerspectiveCamera(33,2.4,.02,40);
 scene.background=new T.Color(0x294c58);
 scene.add(new T.HemisphereLight(0xf6f4e5,0xa59473,2.4));
 const sun=new T.DirectionalLight(0xffead1,2.1);sun.position.set(-3,4,-3);scene.add(sun);
 const m=makeShowcase40({frameId:id});scene.add(m.root);
 const distance=Math.max(1.8,m.radius*3.8);
 camera.position.set(distance*.48,distance*.58,-distance*.66);camera.lookAt(0,0,0);
 r.setPixelRatio(1);r.setSize(150,63);r.render(scene,camera);
 const data=r.domElement.toDataURL('image/png');thumbnails40.set(id,data);return data;
 }catch{return '';}
}
const phaseName={finished:'確定',racing:'走行中',dnf:'DNF'};
function studio40(host,make,{victory=false}={}){
 if(!host)return ()=>{};
 const r=new Canvas3D(), scene=new T.Scene(), cam=new T.PerspectiveCamera(35,1,.05,50);
 scene.background=new T.Color(victory?0x274057:0x274452);
 scene.add(new T.HemisphereLight(0xe2f6ff,0xb79168,2.6));
 for(const [color,intensity,x,y,z] of [[0xffddb2,2.5,3,7,-5],[0x90d2ff,2.2,-4,3,3]]){
  const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);
 }
 const plinth=new T.Mesh(new T.CylinderGeometry(1.35,1.48,.12,40),new T.MeshStandardMaterial({color:0x314b53,metalness:.35,roughness:.58}));
 plinth.position.y=victory?-.09:-.86;if(!victory)scene.add(plinth);
 const m=make(); if(!m?.root)return ()=>{};
 const box=new T.Box3();
 m.root.updateMatrixWorld(true);
 m.root.traverseVisible(o=>{if(o.isMesh){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(o.geometry.boundingBox)box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});
 const size=box.getSize(new T.Vector3()), center=m.focus?new T.Vector3(...m.focus):box.getCenter(new T.Vector3());
 scene.add(m.root);host.replaceChildren(r.domElement);
 r.domElement.className='studioCanvas40';r.domElement.setAttribute('aria-hidden','true');
 let yaw=victory?.19:.48,elev=.21,zoom=1,prev=performance.now(),start=prev,active=true,req,frame=0,pointer=null,wOld=0,hOld=0,last=0;
 const dur=m.duration??6.4;
 function draw(now){
  if(!active)return;
  req=requestAnimationFrame(draw);
  if(!host.clientWidth||!host.clientHeight||now-last<33)return;
  last=now;
  const w=host.clientWidth,h=host.clientHeight,t=(now-start)*.001,dt=Math.min(.05,(now-prev)*.001);prev=now;
  if(w!==wOld||h!==hOld){r.setPixelRatio(Math.min(.86,Math.sqrt(190000/(w*h))));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();wOld=w;hOld=h;}
  const dist=Math.max(victory?3.6:1.6,(Math.max(size.x,size.z)*.65+size.y*.28)/(Math.min(1,w/h)*Math.tan(35*Math.PI/360)))*zoom;
  const angle=victory?yaw-Math.min(t,dur)*.064:yaw+(pointer?.dragged?0:Math.sin(t*.38)*.17);
  cam.position.set(center.x+Math.sin(angle)*dist*Math.cos(elev),center.y+Math.sin(elev)*dist,center.z-Math.cos(angle)*dist*Math.cos(elev));cam.lookAt(center);
  if(victory)m.tick(Math.min(t,dur));else m.tick?.(dt,{mode:'idle',time:t,folded:false});
  r.render(scene,cam);frame++;
 }
 const by=(dy)=>zoom=Math.max(.66,Math.min(1.55,zoom*Math.exp(dy)));
 host.onwheel=e=>{e.preventDefault();by(e.deltaY*.001);};
 const pointers=new Map();
 host.onpointerdown=e=>{pointers.set(e.pointerId,[e.clientX,e.clientY]);host.setPointerCapture?.(e.pointerId);pointer={dragged:true};};
 host.onpointermove=e=>{const a=pointers.get(e.pointerId);if(!a)return;
  const b=[e.clientX,e.clientY], partner=[...pointers.entries()].find(([id])=>id!==e.pointerId)?.[1];pointers.set(e.pointerId,b);
  if(partner){const len=p=>Math.hypot(p[0]-partner[0],p[1]-partner[1]);by((len(a)-len(b))*.008);}
  else{yaw+=(b[0]-a[0])*.013;elev=Math.max(-.47,Math.min(.87,elev+(b[1]-a[1])*.009));}
 };
 host.onpointerup=host.onpointercancel=e=>{pointers.delete(e.pointerId);};
 host.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){yaw+=(e.key==='ArrowRight'?.25:-.25);e.preventDefault()}else if(e.key==='+'||e.key==='-'){by(e.key==='+'?-.12:.12);e.preventDefault()}};
 req=requestAnimationFrame(draw);
 // The renderer has no GPU resources. Factory geometries/materials may be shared with flight rigs.
 return ()=>{active=false;cancelAnimationFrame(req);r.domElement.remove();};
}

export function careerUI40({host,getState,getKit,doAction,close,sound}){
 let page='',catalog=null,slot='frame',focusId=null,note='',lastLive=null,lastKey='',stop=null,busy=false,trophyToken=0,rewardStep=-1,shopX42=0;
 const focus=()=>host.querySelector('[data-career40]:not([disabled])')?.focus({preventScroll:true});
 const safeDraw=(selector,make,opts)=>{try{stop=studio40(host.querySelector(selector),make,opts)}catch(e){console.warn('3D exhibit',e)}};
 const heading=(sub,title,desc='',locked=false)=>`<header class="careerHero40"><div><small>${sub}</small><h2 id="careerTitle40">${title}</h2>${desc?'<p>'+desc+'</p>':''}</div><aside><b>${n(getState().cr)} <small>CR</small></b>${btn('close','閉じる','ghost40',locked)}</aside></header>`;
 const noteHtml=()=>`<p class="careerNote40" role="status">${esc(note)}</p>`;
 const courseName=i=>courseInfo37(GP40.courses[i]).name;
 const entrant=(row,id)=>esc(row?.name??PILOTS[row?.pilotId]?.name??(id===0?'あなた':'選手 '+String(id+1)));
 const your=(id)=>id===0?' class="you40"':'';
 function entry(s){
  const active=s.gp&&!s.gp.final,k=active?s.gp.kit:getKit(), fit=getLoadout(k.pilotId,k.packId,k.gear,PRODUCTION_BALANCE40);
  const old=s.gp?.results?.length?s.gp.results.at(-1).find(r=>r.id===0):null;
  const total=s.gp?.results?.length?ladder40(s.gp.results).find(r=>r.id===0):null;
  return heading('CHAMPIONSHIP / 01','グランプリ',active?'<strong>大会を再開できます</strong>':'4コース・8機・各2周。戦闘ありの通算ポイント戦。')
   +`<div class="careerBody40 gpEntry40"><ol class="roundCards40">${GP40.courses.map((c,i)=>`<li data-now="${(active?s.gp.stage:0)===i}"><small>ROUND 0${i+1}</small><b>${esc(courseName(i))}</b>${active&&s.gp.results[i]?'<span>確定済</span>':''}</li>`).join('')}</ol>
   <div class="gpInfo40"><div><b>出走編成</b><p>${esc(fit.pilot.name)} × ${esc(fit.craft.name)}<br>${fit.gearMass} / ${fit.payload} kg・大会中は編成固定${active&&total?'・総合 '+total.rank+'位 / '+total.score+' pt':''}</p></div>
   <div><b>着順ポイント</b><p>${GP40.points.join(' / ')} pt（1位→8位）／DNF 0 pt。同点は1位の回数、次いで2位以下の回数、それも同じなら最終戦の順位。</p></div>
   <div><b>初優勝報酬</b><p>${s.trophy?'獲得済み ・ 優勝 '+s.wins+'回':'🔒 シークレット ・ 初優勝で解放'}</p></div></div></div>
   <footer class="careerFoot40">${noteHtml()}${active?btn('abandon','大会を中止','ghost40')+(old&&s.gp.results[s.gp.stage]?btn('round','前戦の結果','primary'):btn('resume','大会を再開','primary')):btn('garage','カスタム','ghost40')+(s.gp?.final?btn('final','前回の総合結果','ghost40'):'')+btn('begin','大会に出走','primary',!fit.valid)}</footer>`;
 }
 function liveTable(s,rows){
  const g=s.gp, i=g.stage, leg=g.results[i], final=!!leg;
  const base=ladder40(g.results.slice(0,i)), valid=(leg??rows).filter(x=>x.status!=='racing');
  const now=ladder40([...g.results.slice(0,i),valid]), you=(leg??rows).find(r=>r.id===0);
  const list=leg??rows;
  const time=clock(you?.time);
  return heading('GRAND PRIX / ROUND 0'+(i+1),esc(courseName(i)),(you?.rank?you.rank+'位　'+time:you?.status==='dnf'?'DNF':'')+(final?'　・　獲得 '+n(g.awards[i]??0)+' CR':'　・　残り '+list.filter(r=>r.status==='racing').length+' 機が走行中'),!final)
   +`<div class="careerBody40 scoreBody40"><table class="scoreTable40"><thead><tr><th scope="col">着順</th><th scope="col">選手</th><th scope="col">記録</th><th scope="col">今回</th><th scope="col">前戦まで</th><th scope="col">${final?'総合':'暫定総合'}</th></tr></thead><tbody>${list.map(r=>{const b=base.find(x=>x.id===r.id),a=now.find(x=>x.id===r.id), c=r.status==='finished'?(GP40.points[r.rank-1]??0):r.status==='dnf'?0:null;
    return `<tr${your(r.id)}><td>${r.rank==null?'—':(r.status==='racing'?'仮 ':'')+r.rank}</td><th scope="row">${entrant(r,r.id)}</th><td><small>${phaseName[r.status]??''}</small> ${r.status==='finished'?clock(r.time):''}</td><td>${c??'—'}</td><td>${b.score}</td><td><b>${a.rank}位</b> · ${a.score}</td></tr>`;
   }).join('')}</tbody></table></div><footer class="careerFoot40">${noteHtml()}${final?btn('park','整備庫へ','ghost40'):''}${btn(i===GP40.courses.length-1?'final':'next',i===GP40.courses.length-1?'総合リザルトへ':'次のコースへ','primary',!final)}</footer>`;
 }
 function finalTable(s){
  const g=s.gp, ladder=ladder40(g.results), last=g.results.at(-1);
  return heading('GRAND PRIX / FINAL','総合リザルト',`あなたは <strong>${g.final.rank}位</strong>　総合賞金 +${n(g.final.bonus)} CR`)
   +`<div class="careerBody40 scoreBody40"><table class="scoreTable40 grandTable40"><thead><tr><th scope="col">総合</th><th scope="col">選手</th>${GP40.courses.map((_,i)=>'<th scope="col">第'+(i+1)+'戦</th>').join('')}<th scope="col">合計</th></tr></thead><tbody>${ladder.map(row=>`<tr${your(row.id)}><td>${row.rank}位</td><th scope="row">${entrant(last?.find(r=>r.id===row.id),row.id)}</th>${row.each.map(v=>'<td>'+v+'</td>').join('')}<td><b>${row.score} pt</b></td></tr>`).join('')}</tbody></table></div>
   <footer class="careerFoot40">${noteHtml()}${btn('garage','カスタムへ','ghost40')}${btn('park','整備庫へ','ghost40')}${g.final.rank===1?btn('trophy','表彰式を見る','ghost40'):''}${btn('gp','もう一度挑戦','primary')}</footer>`;
 }
 function shop(s){
  const f=CRAFT[catalog], slotIndex=SLOT_KEYS.indexOf(slot), part=GEAR[f?.gear[slotIndex]], set=offer40(s,catalog,'set'), line=offer40(s,catalog,slot);
  if(!f||!set||!line)return heading('HANGAR MARKET','ショップ')+'<p>展示を準備できませんでした。</p>';
  const selected=part??f, current=getKit(), was=getLoadout(current.pilotId,current.packId,current.gear,PRODUCTION_BALANCE40);
  const now=getLoadout(current.pilotId,part?current.packId:catalog,part?{...current.gear,[slot]:part.id}:f.stage441?undefined:ownedDefaults40(s,catalog),PRODUCTION_BALANCE40);
  return heading('HANGAR MARKET / 27','ショップ')
  +`<div class="careerBody40 shop40"><nav class="shopFrames40" aria-label="展示機体">${Object.keys(STORE40).filter(id=>CRAFT[id]).map(id=>btn('frame:'+id,`<small>${esc(CRAFT[id].maker)}</small><img src="${thumb40(id)}" alt="" width="120" height="50"><b>${esc(CRAFT[id].name)}${(CRAFT[id].stage42||CRAFT[id].stage441)&&!owned40(s,id)?' <em class="shopNew42">NEW</em>':''}</b>${owned40(s,id)?'<span>✓</span>':''}`,id===catalog?'current40':'')).join('')}</nav>
    <div class="shopGrid40"><div class="shopExhibit40"><div class="studio40" tabindex="0" aria-label="商品3D展示、ドラッグで回転、ピンチで拡大"></div><span>LIVE 3D · 回転 / ピンチ</span></div>
    <div class="shopRead40"><nav aria-label="装備部位">${Object.keys(keyNames).map(k=>btn('slot:'+k,keyNames[k],k===slot?'current40':'')).join('')}</nav>
    <div class="shopCopy40"><small>${esc(f.maker)} / ${keyNames[slot]} ${owned40(s,selected.id)?'・ 所持済み':''}</small><h3>${esc(selected.name)} <span>${selected.mass??''} kg</span></h3><p>${esc(part?.action??frameAction440(catalog)??selected.role)}</p>${!part&&f.tagline?`<p>${esc(f.tagline)}</p>`:''}${(part?.weakness??(!part?f.weakness:null))?`<p><b>注意</b> ${esc(part?.weakness??f.weakness)}</p>`:''}<p class="stats40">現行編成比　積載差 ${now.gearMass-was.gearMass>=0?'+':''}${now.gearMass-was.gearMass} kg　最高速差 ${now.speed-was.speed>=0?'+':''}${now.speed-was.speed} km/h ${now.valid?'':' ・ 積載超過'}</p>${!part?`<p><b>ブースト点火</b> ${Math.round(boostMin41(catalog)*100)}% 以上　<b>空き積載</b> ${now.sparePayload} kg</p>`:''}${!part&&!f.gear.every(id=>owned40(s,id))?'<p>'+(f.stage441?'価格に純正パーツ4点が含まれます。':'機体だけ買った場合、所持済みのパーツで編成できます。')+'</p>':''}</div></div></div></div>
   <footer class="careerFoot40">${noteHtml()}${btn('review:' + slot,line.cost?(f.stage441&&slot==='frame'?'純正4点込み ':'単品 ')+n(line.cost)+' CR':f.stage441&&!owned40(s,selected.id)?'機体とセット':'所持済み','ghost40',!line.cost)}${btn('review:set',set.cost?(f.stage441?'純正4点込み ':'セット ')+n(set.cost)+' CR':'セット所持済み','primary',!set.cost)}</footer>`;
 }
 function review(s){
  const info=offer40(s,catalog,focusId);
  return heading('HANGAR MARKET / CHECKOUT','購入内容を確認')
   +`<div class="careerBody40 purchase40"><ul>${info.rows.map(row=>`<li><b>${esc((row.frame?CRAFT:GEAR)[row.id]?.name)}</b><span>${row.owned?'所持済み ・ 0 CR':n(row.price)+' CR'}</span></li>`).join('')}</ul><p>合計 <b>${n(info.cost)} CR</b>　${info.affordable?'購入後 '+n(s.cr-info.cost)+' CR':info.cost?'残高が不足しています。':'所持済みです。'}</p></div>
    <footer class="careerFoot40">${noteHtml()}${btn('shop','戻る','ghost40')}${btn('buy','購入を確定','primary',!info.affordable)}</footer>`;
 }
 function trophy(s){
  const g=s.gp,k=g.kit, winner=PILOTS[k.pilotId]?.name;
  return heading('WINNER / PODIUM','総合優勝',esc(winner)+'　・　優勝 '+s.wins+'回')
   +'<div class="careerBody40 awardStage40"><div class="studio40" aria-label="表彰台の3D演出"></div></div>'
   +`<footer class="careerFoot40">${btn('afterTrophy','スキップ','ghost40')}${btn('afterTrophy',g.final.first?'続ける':'結果へ','primary')}</footer>`;
 }
 function reward(s){
  const ids=[GP40.reward,...CRAFT[GP40.reward].gear],id=ids[rewardStep],part=GEAR[id];
  return heading('FIRST VICTORY / UNLOCK','初優勝報酬','獲得 '+(rewardStep+1)+' / '+ids.length)
   +`<div class="careerBody40 awardStage40 rewardStage40"><div class="studio40" tabindex="0" aria-label="獲得した報酬の3D展示"></div><div class="rewardName40"><small>${part?keyNames[SLOT_KEYS[rewardStep-1]]:'新機体'}</small><h3>${esc(part?.name??CRAFT[id].name)}</h3><p>${esc(part?.action??CRAFT[id].role)}</p></div></div>
   <footer class="careerFoot40">${btn('doneAward','一覧へ','ghost40')}${btn(rewardStep<ids.length-1?'rewardNext':'doneAward',rewardStep<ids.length-1?'次の報酬':'受け取り完了','primary')}</footer>`;
 }
 function draw(){
  const priorNav=host.querySelector('.shopFrames40');
  if(priorNav)shopX42=priorNav.scrollLeft;
  stop?.();stop=null;
  const s=getState(),g=s.gp;
  if(!page){host.hidden=true;host.innerHTML='';return;}
  if(page==='round'&&(!g||!(g.results[g.stage]??lastLive)))page='gp';
  if(['final','trophy','reward'].includes(page)&&!g?.final)page='gp';
  host.hidden=false;host.dataset.page=page;
  host.innerHTML=`<section class="careerPanel40" role="dialog" aria-labelledby="careerTitle40" aria-modal="true">${page==='gp'?entry(s):page==='round'?liveTable(s,lastLive??[]):page==='final'?finalTable(s):page==='shop'?shop(s):page==='review'?review(s):page==='confirm'?heading('GRAND PRIX','大会を中止しますか？','確定済みの賞金は残ります。この大会の続きには戻れません。')+`<footer class="careerFoot40">${btn('gp','続ける','ghost40')}${btn('abandonYes','大会を中止','primary')}</footer>`:page==='trophy'?trophy(s):reward(s)}</section>`;
  if(page==='shop'){
   const nav=host.querySelector('.shopFrames40');if(nav){nav.scrollLeft=shopX42;const active=nav.querySelector('.current40');
    if(active){const a=active.getBoundingClientRect(),b=nav.getBoundingClientRect();if(a.right>b.right)nav.scrollLeft+=a.right-b.right+4;else if(a.left<b.left)nav.scrollLeft-=b.left-a.left+4;}
   }
   const gear=CRAFT[catalog]?.gear;if(gear){const choices=Object.fromEntries(SLOT_KEYS.map((k,i)=>[k,gear[i]]));safeDraw('.studio40',()=>makeShowcase40({frameId:catalog,gear:choices,slot:slot==='frame'?null:slot}));}
  }
  if(page==='trophy'){
   sound('finish');const k=g.kit;
   safeDraw('.studio40',()=>makeTrophy40({pilotId:k.pilotId,frameId:k.packId,gear:k.gear}),{victory:true});
   const token=++trophyToken;setTimeout(()=>{if(page==='trophy'&&token===trophyToken)afterTrophy()},7200);
  }
  if(page==='reward'){const gear=Object.fromEntries(SLOT_KEYS.map((k,i)=>[k,CRAFT[GP40.reward].gear[i]]));safeDraw('.studio40',()=>makeShowcase40({frameId:GP40.reward,gear,slot:SLOT_KEYS[rewardStep-1]}));}
 }
 function show(which,{keep=false}={}){
  if(!keep)note='';page=which;
  if(which==='shop'&&!catalog){catalog=Object.keys(STORE40)[0];slot='frame';}
  draw();focus();
 }
 function afterTrophy(){
  const g=getState().gp;
  if(g?.final?.first&&!g.celebrationSeen){rewardStep=0;show('reward');sound('boost');}else void act('doneAward');
 }
 async function act(action){
  if(busy)return;
  if(action==='close'){
   if(page==='round'&&!getState().gp?.results[getState().gp.stage])return;
   if(page==='trophy')return afterTrophy();
   if(page==='reward')return act('doneAward');
   return close();
  }
  if(action==='shop'||action==='gp'||action==='round'||action==='trophy')return show(action);
  if(action==='abandon')return show('confirm');
  if(action==='afterTrophy')return afterTrophy();
  if(action==='final'){
   const g=getState().gp;return show(g?.final?.rank===1&&!g?.celebrationSeen?'trophy':'final');
  }
  if(action.startsWith('frame:')){catalog=action.slice(6);slot='frame';show('shop');host.querySelector('.shopFrames40 .current40')?.focus({preventScroll:true});return;}
  if(action.startsWith('slot:')){slot=action.slice(5);return show('shop');}
  if(action.startsWith('review:')){focusId=action.slice(7);return show('review');}
  if(action==='rewardNext'){rewardStep++;return show('reward');}
  busy=true;
  try{
   const ans=await doAction(action,{catalog,focusId});
   if(ans?.error){note=ans.error;draw();focus();}
   else if(action==='buy'){note='購入しました。カスタム画面で選べます。';show('shop',{keep:true});sound('mark');}
   else if(action==='abandonYes')show('gp');
   else if(action==='doneAward')show('final');
  }finally{busy=false;}
 }
 host.addEventListener('click',e=>{const b=e.target.closest('button[data-career40]');if(b&&!b.disabled)void act(b.dataset.career40)});
 host.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();void act('close');}
  if(e.key==='Tab'){const xs=[...host.querySelectorAll('button:not([disabled]),[tabindex="0"]')];if(!xs.length){e.preventDefault();return;}
   const at=xs.indexOf(document.activeElement);
   if(at<0||(!e.shiftKey&&at===xs.length-1)||(e.shiftKey&&at===0)){e.preventDefault();xs[e.shiftKey?xs.length-1:0].focus();}
  }
 });
 return {show,close:()=>{page='';lastKey='';lastLive=null;trophyToken++;draw();},refresh:draw,
  get page(){return page},
  live(rows){
   lastLive=rows;
   const k=JSON.stringify([getState().gp?.results.length,rows.map(r=>[r.id,r.rank,r.status,r.time])]);
   if(page!=='round'){show('round');lastKey=k;}
   else if(lastKey!==k){
    // Patch only the dynamic cells; keep focus and scrolling stable.
    lastKey=k;const area=host.querySelector('.careerBody40'), y=area?.scrollTop??0, active=document.activeElement?.dataset?.career40;
    draw();if(area&&host.querySelector('.careerBody40'))host.querySelector('.careerBody40').scrollTop=y;
    if(active)host.querySelector('[data-career40="'+active+'"]')?.focus({preventScroll:true});
   }
  }};
}

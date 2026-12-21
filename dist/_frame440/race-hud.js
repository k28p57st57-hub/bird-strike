import {PILOT_PORTRAITS32} from "./pilot-portraits-32.js?v=430";
import {GO_WINDOW39} from './race-start-39.mjs';
import {courseInfo37} from './course-picker-37.mjs?v=420';
import {newIdentityCue36,updateIdentityCue36} from './flight-identity-36.mjs';
import {installRadar} from './race-radar.mjs?v=420';
import {ASSIST_LABELS} from './flight-controls.mjs?v=240';
import {COURSE_LENGTH, SECTORS, BRIDGE_SPLIT, COURSE_CUES, sampleRace} from './race-course.mjs?v=21';
import {raceResult} from './race-engine.mjs?v=430';
import {raceRivalLooks} from './race-view.js?v=430';
const $=id=>document.getElementById(id);
const ns='http://www.w3.org/2000/svg';
const node=(kind,attr)=>{const e=document.createElementNS(ns,kind);for(const [k,v] of Object.entries(attr))e.setAttribute(k,String(v));return e};
const put=(id,value)=>{const e=$(id);value=String(value);if(e.textContent!==value)e.textContent=value};
const pct=(v)=>Math.max(0,Math.min(1,v));
export function frameMsPercentile(hist,p){
 const n=hist.reduce((sum,count)=>sum+count,0);if(!n)return null;
 let threshold=Math.max(1,Math.ceil(n*p));
 for(let i=0;i<hist.length;i++)if((threshold-=hist[i])<=0)return i;
 return null;
}
const sec=(t,d=2)=>{if(!Number.isFinite(t))return '—';const base=10**d,n=Math.round(t*base),minutes=Math.floor(n/(60*base));return minutes+':'+((n-minutes*60*base)/base).toFixed(d).padStart(d+3,'0')};
const speed=p=>p.speedKph??p.flight?.kph??p.speed??0;
const legacyCourse37={COURSE_LENGTH,SECTORS,BRIDGE_SPLIT,COURSE_CUES,sampleRace};
export function mapPaths37(course=legacyCourse37,newCourse=false){
 const L=course.COURSE_LENGTH, split=course.BRIDGE_SPLIT;
 const sample=(a,b,count,route)=>Array.from({length:count+1},(_,i)=>course.sampleRace(a+(b-a)*i/count,route));
 const shared=newCourse&&split?[sample(0,split.start,75,'shared'),sample(split.end,L,43,'shared')]:[sample(0,L,100,'shared')];
 const branches=(!split?[]:['outer','inner']).map(route=>sample(split.start,split.end,32,route));
 const all=[...shared.flat(),...branches.flat()], span=(key)=>[Math.min(...all.map(p=>p[key])),Math.max(...all.map(p=>p[key]))];
 const [minX,maxX]=span('x'),[minZ,maxZ]=span('z'),[minY,maxY]=span('y');
 const m=Math.min(91/Math.max(1,maxX-minX),49/Math.max(1,maxZ-minZ));
 const xy=p=>[56+(p.x-(minX+maxX)/2)*m,34+(p.z-(minZ+maxZ)/2)*m];
 return {shared,branches,xy,minY,maxY};
}
function layoutMap(course,newCourse=false){
 const el=$('raceMap');el.replaceChildren();
 const {shared,branches,xy,minY,maxY}=mapPaths37(course,newCourse);
 const path=p=>p.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ');
 const outline=(line,width=5)=>el.append(node('path',{d:path(line),fill:'none',stroke:'#0f2433','stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'}));
 const ink=(line,color,extra={})=>el.append(node('path',{d:path(line),fill:'none',stroke:color,'stroke-width':1.9,'stroke-linejoin':'round','stroke-linecap':'round',...extra}));
 for(const segment of shared){
  const line=segment.map(xy);outline(line);
  if(newCourse){
   for(let i=1;i<line.length;i++){const t=pct((segment[i].y-minY)/Math.max(1,maxY-minY)),c=t<.33?'#68c6e7':t<.67?'#b4e0d3':'#ffe6a9';ink([line[i-1],line[i]],c);}
  }else ink(line,'#e8e5c2');
 }
 branches.forEach((segment,i)=>{
  const offset=newCourse?0:i===0?-2.6:2.6, mark=newCourse?(i===0?'B':'A'):(i===0?'上':'下'),color=i===0?'#fff3ae':'#90e8fc';
  const line=segment.map((p,j)=>{const [x,y]=xy(p);return [x,y+offset*Math.sin(j/(segment.length-1)*Math.PI)];});
  outline(line,4.2);ink(line,color,i===1?{'stroke-dasharray':'2.6 2'}:{});
  const [x,y]=line[i===0?12:18],label=node('text',{x,y:y+(newCourse?(i===0?-5:9):offset*2.6),'text-anchor':'middle',fill:color,'font-size':8,'font-weight':900,stroke:'#142b36','stroke-width':2.15,'paint-order':'stroke'});label.textContent=mark;el.append(label);
 });
 if(newCourse&&branches.length){
  const [x,y]=xy(shared[0].at(-1));el.append(node('circle',{cx:x,cy:y,r:1.7,fill:'#fff',stroke:'#233746','stroke-width':.6}));
 }
 const start=course.sampleRace(0,'shared'),[x,y]=xy(start),post=node('g',{class:'lap-pin39',transform:'translate('+x.toFixed(2)+' '+y.toFixed(2)+')'});
 post.append(node('rect',{x:-3.15,y:-4.35,width:6.3,height:5.0,rx:.7}),
  ...[[-2.95,-4.1],[.22,-2.1]].map(([x,y])=>node('rect',{x,y,fill:'#283b4a',stroke:'none',width:2.7,height:2})),
  node('path',{d:'M -3.15 -4.3 L -3.15 3.3',stroke:'#fff7e0','stroke-width':1.15}));
 el.append(post);
 const dots=Array.from({length:12},(_,i)=>node('circle',{r:i===0?3.55:2.55,fill:i===0?'#ff6753':'#'+(raceRivalLooks[i-1]?.wing??0xc3a4f4).toString(16).padStart(6,'0'),stroke:'#102d39','stroke-width':.9}));
 el.append(...dots.slice(1),dots[0]);return {dots,xy,post};
}
export function rivalLoadRows(r){
 if(!r?.combat)return [];
 const player=r.pilots[0],t=r.elapsed;
 return r.pilots.slice(1).map((p,i)=>{
  const c=p.combat??{},cap=c.maxLoad??p.loadout?.toughness??800;
  const load=Math.round(c.load||0),ratio=pct(load/Math.max(1,cap));
  const state=c.ejectUntil>t?'eject':c.staggerUntil>t?'broken':p.finishTime!=null?'finish':'ok';
  return {id:p.id??i+1,rank:p.rank??i+2,number:p.number??p.profile?.number??i+1,
   load,maxLoad:cap,ratio,state,target:p.id===player.combat?.target,
   tone:ratio>=.8?'critical':ratio>=.6?'effort':'safe'};
 }).sort((a,b)=>a.rank-b.rank||a.id-b.id);
}

// Keep the leader, nearest race positions, and current sighted rival in a bounded set.
export function focusRivals(rows, rank, max=7){
 if(rows.length<=max)return rows;
 const selected=new Set([rows[0]?.id,...rows.filter(o=>o.target).map(o=>o.id)]);
 const near=[...rows].sort((a,b)=>Math.abs(a.rank-rank)-Math.abs(b.rank-rank)||a.rank-b.rank);
 for(const o of near){if(selected.size>=max)break;selected.add(o.id);}
 return rows.filter(o=>selected.has(o.id));
}
export function hudLanes26({width,height,padTop,actionTop,top=8,rows=7}){
 const ownTop=Number.isFinite(padTop)?padTop:height;
 const lowerTop=Math.min(ownTop,Number.isFinite(actionTop)?actionTop:height);
 const thumbMargin=16; // Includes painted knob / touch slop and an extra eight CSS pixels.
 const boardY=top+54, room=Math.max(0,lowerTop-boardY-thumbMargin);
 const row=18, head=22;
 const columns=rows>5&&(head+rows*row>room||width<730)?2:1;
 const maxRows=Math.max(2,Math.floor((room-head)/row))*columns;
 const radarY=columns===2&&lowerTop-boardY>=130?boardY+53:boardY+7;
 return {boardY,radarY,columns,maxRows:Math.min(7,maxRows),gap:thumbMargin,controlY:lowerTop};
}
export function standings30(r){
 const me=r?.pilots?.[0];if(!me)return [];
 return r.pilots.map((p,i)=>{
  const c=p.combat??{},cap=c.maxLoad??p.loadout?.toughness??800,load=Math.round(c.load||0),ratio=pct(load/Math.max(1,cap));
  return {id:p.id??i,rank:p.rank??i+1,number:p.number??i+1,pilotId:p.loadout?.pilotId??p.profile?.pilotId,load,ratio,
   state:c.ejectUntil>r.elapsed?'eject':c.staggerUntil>r.elapsed?'broken':p.finishTime!=null?'finish':'ok',
   target:p.id===me.combat?.target,tone:ratio>=.8?'critical':ratio>=.6?'effort':'safe'};
 }).sort((a,b)=>a.rank-b.rank||a.id-b.id);
}
export function rankingGeometry30({top=8,controlsY,field=12}){
 const y=top+50,budget=Math.max(0,Math.floor(controlsY-y-16)),row=15,header=17;
 return {y,budget,columns:field*row+header<=budget?1:2,row,header};
}
export function worldTags30(tags=[],targetId,aim){
 const options=tags.filter(t=>!t.far&&t.id!==targetId&&Number.isFinite(t.x)&&Number.isFinite(t.y));
 if(options.length>1&&options.some((a,i)=>options.some((b,j)=>i!==j&&Math.hypot(a.x-b.x,(a.y-b.y)*.6)<.12)))return [];
 return options.filter(t=>!aim||Math.hypot(t.x-aim.x,(t.y-aim.y)*.6)>.12).slice(0,1);
}
function installRivalLoads(hud){
 const button=document.createElement('button');button.className='rankToggle30';button.id='rankToggle30';button.type='button';
 const rankLine=hud.querySelector('.raceRankLine'),clock=$('raceClock');
 rankLine.before(button);button.append(rankLine);hud.querySelector('.raceRank').append(clock);
 button.setAttribute('aria-controls','rivalLoads');button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','順位表を開く');
 const board=document.createElement('aside');board.className='rankboard30';board.id='rivalLoads';board.hidden=true;
 board.setAttribute('aria-label','全選手の順位と機体負荷');
 board.innerHTML='<header><b>順位</b><span>機体負荷</span></header><div class="rankRows30" role="list" tabindex="0"></div>';
 const list=board.lastElementChild;hud.append(board);
 const rows=Array.from({length:12},(_,i)=>{
  const e=document.createElement('div');e.className='rankRow30';e.setAttribute('role','listitem');
  e.style.setProperty('--team','#'+(i===0?0xffa17d:raceRivalLooks[i-1]?.wing??0xd2f4eb).toString(16).padStart(6,'0'));
  e.innerHTML='<strong></strong><b><img alt="" hidden><small></small></b><span class="rankMeter30" aria-hidden="true"><i></i></span><span aria-hidden="true"></span>';return e;
 });
 let pinned=false,expanded=false,model=null,stamp='',field=12;
 try{pinned=localStorage.getItem('bs-rank-pinned-30')==='1';}catch{}
 function layout(){
  if(hud.hidden)return;
  const own=hud.getBoundingClientRect(), anchor=button.getBoundingClientRect(), pad=$('pad').getBoundingClientRect();
  const lower=[...document.querySelectorAll('#actions button,#steer button')].map(e=>e.getBoundingClientRect()).filter(q=>q.height>0&&q.width>0).map(q=>q.top);
  const {y,budget,columns}=rankingGeometry30({top:anchor.top-own.top,controlsY:Math.min(own.bottom,pad.height?pad.top:own.bottom,...lower)-own.top,field});
  hud.style.setProperty('--ranking-y',y+'px');hud.style.setProperty('--ranking-budget',budget+'px');
  board.dataset.columns=String(columns);
 }
 function draw(r){
  model=r;if(!r||!expanded)return;
  const all=standings30(r);
  if(field!==all.length){field=all.length;layout();}
  const sig=all.map(a=>[a.id,a.rank,a.number,a.pilotId,a.load,a.state,a.target].join(':')).join(',');
  if(stamp===sig)return;stamp=sig;
  const order=all.map((a,i)=>{
   const e=rows[a.id]??rows[i],number='#'+String(a.number).padStart(2,'0');
   e.children[0].textContent=a.rank;
   const [portrait,num]=e.children[1].children, src=PILOT_PORTRAITS32[a.pilotId];
   if(src&&e.dataset.portrait!==a.pilotId){portrait.src=src;e.dataset.portrait=a.pilotId;}
   portrait.hidden=!src;num.textContent=(src?number.slice(1):number)+(a.id===0?' 自':'');
   e.children[3].textContent={eject:'↗',broken:'ϟ',finish:'✓',ok:''}[a.state];e.dataset.load=a.tone;e.dataset.target=String(a.target);e.dataset.self=String(a.id===0);
   e.style.setProperty('--load',a.ratio.toFixed(3));e.setAttribute('aria-label',a.rank+'位 '+number+' 機体負荷 '+Math.round(a.ratio*100)+'%');return e;
  });
  order.forEach((e,i)=>{if(list.children[i]!==e)list.insertBefore(e,list.children[i]??null);});
  while(list.children.length>order.length)list.lastElementChild.remove();
  hud.dataset.rivalLoads=sig;
 }
 function open(next){
  expanded=!!next;board.hidden=!expanded;button.setAttribute('aria-expanded',String(expanded));
  button.setAttribute('aria-label',expanded?'順位表を閉じる':'順位表を開く');if(!expanded)hud.dataset.rivalLoads='';
  else {stamp='';layout();draw(model);}
 }
 button.addEventListener('click',()=>open(!expanded));
 if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(layout);for(const n of [hud,$('pad'),$('actions'),$('steer')])observer.observe(n);}
 globalThis.visualViewport?.addEventListener('resize',layout,{passive:true});globalThis.addEventListener?.('resize',layout,{passive:true});
 return {draw,layout,reset(){stamp='';model=null;list.replaceChildren();open(pinned);},
  setPinned(v){pinned=!!v;try{localStorage.setItem('bs-rank-pinned-30',pinned?'1':'0');}catch{}open(pinned);},
  getPinned(){return pinned;}};
}
export function makeRaceHud({sound,renderInfo,onFinish=()=>{}}){
 const labels=[...$('raceTags').children];let last='',lastRank=Infinity,lastLap=1,resultShown=false,lastPaint=-10,telemetry=null,lastPass=-10,finalLapUntil=-1,personalBest=false,nextPerf=-1;
 const rankCap=$('racePosition').nextElementSibling;
 const draft=document.createElement('span');draft.className='raceDraft26';draft.textContent='SLIPSTREAM';draft.hidden=true;$('raceHud').querySelector('.raceReadout').append(draft);
 const resultBody=$('finishRows').parentElement;
 const resultData=document.createElement('div');resultData.className='finishData26';resultData.innerHTML='<p id="finishKit26"></p><dl id="finishTelem26"></dl><div class="podium26" id="finishPodium26" aria-label="表彰台"></div>';resultBody.insertBefore(resultData,$('finishRows'));
 if(!$('raceCustomize')){$('raceGarage').insertAdjacentHTML('beforebegin','<button id="raceCustomize" type="button">装備を変える</button>');}
 put('raceRetry','もう一度');
 const aperture=$('raceAperture');
 const route435=document.createElement('div');route435.className='route435';route435.hidden=true;
 route435.setAttribute('aria-hidden','true');aperture.before(route435);
 const pins435=Array.from({length:4},(_,i)=>{
  const e=document.createElement('span');e.className='routePin435 routePin435-'+i;e.hidden=true;
  const icon=node('svg',{viewBox:'0 0 36 26'}),path=node('path',{d:i===3?'M12 4H4V11 M24 4H32V11 M4 15V22H12 M32 15V22H24':'M7 17L18 8L29 17'});
  icon.append(path);const label=document.createElement('b');e.append(icon,label);route435.append(e);return {e,label};
 });
 function paintRoute435(guide,aim){
  route435.hidden=!guide;if(!guide)return;
  const points=[guide.marker,guide.route[0],guide.route[1],guide.gate];
  pins435.forEach(({e,label},i)=>{
   const q=points[i];e.hidden=!q;if(!q)return;
   e.style.transform='translate3d('+q.x.toFixed(4)*100+'cqw,'+q.y.toFixed(4)*100+'cqh,0) translate(-50%,-50%)';
   e.style.setProperty('--bearing435',q.angle.toFixed(1)+'deg');
   e.dataset.edge=String(q.edge);e.dataset.warn=String(!!q.warning);
   const near=aim&&Math.hypot((q.x-aim.x)*1.8,q.y-aim.y)<.093;
   e.dataset.aim=String(!!near);
   const rise=q.height==='上昇'?'↑ 上昇':q.height==='下降'?'↓ 下降':'';
   const text=i===3?(q.goal?'周回ゲート':'ゲート')+(rise?'　'+rise:''):i===0?rise:'';
   if(label.textContent!==text)label.textContent=text;
  });
 }
 const sum=document.createElement('p');sum.id='finishItems';$('finishCombat').after(sum);
 const identityChip36=document.createElement('span');identityChip36.className='identityChip36';identityChip36.hidden=true;identityChip36.setAttribute('aria-hidden','true');$('raceHud').append(identityChip36);
 let identityCue36=newIdentityCue36();
 const rivalLoads=installRivalLoads($('raceHud'));
 const radar=installRadar($('raceHud'),Array.from({length:11},(_,i)=>'#'+(raceRivalLooks[i]?.wing??[0xdd9df2,0x79d5de,0xceb270,0xffa37e][i-7]??0xd9f6ee).toString(16).padStart(6,'0')));
 const locator=document.createElement('div');locator.className='raceLane226';locator.innerHTML='<i aria-hidden="true"></i><b></b><span></span><em aria-hidden="true"><small></small></em>';locator.hidden=true;$('raceHud').append(locator);
 const next=document.createElement('div');next.className='raceItem226';next.hidden=true;$('raceHud').append(next);
 const labelsItem={energy:'補給',cool:'冷却',boost:'加速',repair:'修理'};

 let map=null,course=legacyCourse37,curCourseId='bayfront';

 const syncAssist=mode=>{const t='補助：'+(ASSIST_LABELS[mode]??'弱');$('raceAssist').dataset.mode=mode;$('raceAssist').setAttribute('aria-label','操縦'+t);put('raceAssist',t)};
 function reset(assist,battle=false,model=null,courseId='bayfront'){
  if(!map||curCourseId!==courseId){course=model??legacyCourse37;curCourseId=courseId;map=layoutMap(course,curCourseId!=='bayfront');}
  const {cup}=courseInfo37(curCourseId);put('raceGrid37','FLIGHT GRID · '+cup);$('raceStartHint39').hidden=true;map.post.classList.remove('is-final');put('resultCircuit',cup+(battle?' · STANDARD':' · FLIGHT'));aperture.dataset.combat=String(battle);
  radar.reset();rivalLoads.reset(battle);locator.hidden=next.hidden=true;last='';lastRank=Infinity;lastLap=1;resultShown=false;personalBest=false;draft.hidden=true;lastPaint=-10;lastPass=-10;finalLapUntil=-1;nextPerf=-1;telemetry={frames:0,elapsed:0,over:0,windows:{},pass:0,visible:0,hist:new Uint32Array(121)};
  identityCue36=newIdentityCue36();identityChip36.hidden=true;syncAssist(assist);$('raceHud').hidden=false;$('raceResults').hidden=true;rivalLoads.layout();
 }
 function hide(){$('raceHud').hidden=true;$('raceResults').hidden=true;}
 function result(r){
  const q=raceResult(r);if(!q||!Number.isFinite(q.time))return;
  put('resultCircuit',courseInfo37(curCourseId).cup+' · '+(r.practice||r.config?.practice26?'TRAINING':r.pilots.length>8?'TRIAL 12':r.combat?'STANDARD':'FLIGHT'));
  if(!resultShown){resultShown=true;onFinish();
   let old=NaN;const key='bird-strike-26-pb-'+(r.combat?'combat':'flight')+'-'+r.pilots.length+(curCourseId==='bayfront'?'':'-'+curCourseId)+(r.course?.RECORD_REVISION?'-'+r.course.RECORD_REVISION:'');
   if(!r.practice&&!r.config?.practice26)try{old=Number(localStorage.getItem(key)??(curCourseId==='bayfront'&&!r.combat&&r.pilots.length===8?localStorage.getItem('bird-strike-race-pb-215'):null))||NaN;
    if(!Number.isFinite(old)||q.time<old){personalBest=true;localStorage.setItem(key,String(q.time));}}
   catch{}
   $('raceResults').hidden=false;$('raceRetry').focus({preventScroll:true});sound('finish');
  }
  const k=r.pilots[0]?.itemStats;sum.hidden=!k;if(k)put('finishItems','取得　加速 '+k.boost+' ・ 補給 '+k.energy+(r.combat?' ・ 修理 '+k.repair+' ・ 冷却 '+k.cool:''));
  put('finishRank',q.rank+'位');put('finishTime',sec(q.time));put('finishLap',sec(q.bestLap));
  const ahead=q.rows.find(x=>x.rank===q.rank-1),behind=q.rows.find(x=>x.rank===q.rank+1), gap=q.rank===1?(behind?.time??behind?.finishTime)-q.time:q.time-(ahead?.time??ahead?.finishTime);
  put('finishGap',(personalBest?'自己ベスト更新 · ':'')+(Number.isFinite(gap)?(q.rank===1?'2位との差 ':'直前との差 ')+Math.max(0,gap).toFixed(2)+'秒':'差：確定待ち'));
  const p=r.pilots[0],c=p.combat?.stats??{},data=p.raceStats??{},kit=p.loadout??{};
  put('finishKit26',[('#'+String(p.number??27).padStart(2,'0')),kit.pilot?.name??p.name,kit.craft?.name,...(kit.gear??[]).map(i=>i.name)].filter(Boolean).join('  /  '));
  const stats=[['追い抜き',data.passes??c.overtakes??0],['撃墜',c.knockouts??0],['回避',c.dodges??0],['最高速',Math.round(data.bestSpeed??speed(p))+' km/h'],['固有能力',data.abilityUses??0]];
  const stampStats=JSON.stringify(stats);
  if($('finishTelem26').dataset.key!==stampStats){
   $('finishTelem26').dataset.key=stampStats;$('finishTelem26').replaceChildren(...stats.map(([label,value])=>{const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;div.append(dt,dd);return div;}));
  }
  const podium=q.rows.slice(0,3).map((row,i)=>{const a=r.pilots.find(o=>o.id===row.id),t=row.time??row.finishTime;return [i+1,Number.isFinite(t)?a?.number??row.number:null,Number.isFinite(t)?row.name:'未確定'];});
  const stampPodium=JSON.stringify(podium);
  if($('finishPodium26').dataset.key!==stampPodium){
   $('finishPodium26').dataset.key=stampPodium;$('finishPodium26').replaceChildren(...podium.map(([rank,number,name])=>{const div=document.createElement('div'),tag=document.createElement('b'),label=document.createElement('span');tag.textContent=rank+'位';label.textContent=number==null?name:'#'+String(number).padStart(2,'0')+' '+name;div.append(tag,label);return div;}));
  }
  const parts=q.rows.map((row,i)=>{const time=row.time??row.finishTime;return [row.rank??i+1,(Number.isFinite(row.number)?'#'+String(row.number).padStart(2,'0')+' ':'')+(row.name??row.id??'選手'),time,row.id===0||row.index===0||row.player||row.rank===q.rank&&time===q.time]});
  const stamp=JSON.stringify(parts);
  if($('finishRows').dataset.key!==stamp){
   $('finishRows').dataset.key=stamp;
   $('finishRows').replaceChildren(...parts.map(([rank,name,t,ours])=>{const li=document.createElement('li'),i=document.createElement('i'),b=document.createElement('b'),s=document.createElement('span');i.textContent=Number.isFinite(t)?String(rank):'·';b.textContent=name;s.textContent=Number.isFinite(t)?sec(t):'走行中';if(ours)li.className='ours';li.append(i,b,s);return li}));
  }
 }
 function hudDraft(active,stream){const h=$('raceHud');h.dataset.drafting=active?'yes':'no';draft.style.setProperty('--draft26',Math.min(1,stream.strength??1));}
 function draw(r,view,now,ms,space,events=[]){
  const runner36=r.pilots?.[0];
  if(r.config?.identity36&&r.phase==='race'&&runner36&&!view?.rearHeld&&!(runner36.combat?.ejectUntil>r.elapsed)){
   updateIdentityCue36(identityCue36,r,runner36,events,now);
   identityChip36.hidden=now>=identityCue36.until;
   if(!identityChip36.hidden){
    const mode=identityCue36.phase;
    const label=(mode==='ready'?'◇ ':mode==='ended'?'— ':'◆ ')+identityCue36.text+(mode==='ready'?' 準備':mode==='ended'?' 終了':'');
    if(identityChip36.textContent!==label)identityChip36.textContent=label;
    identityChip36.dataset.phase=mode;
    identityChip36.style.setProperty('--pilot-cue36',runner36.loadout.pilot?.color??'#68bedb');
   }
  }else identityChip36.hidden=true;
  if(!r?.pilots?.length||!telemetry)return;
  const fl=r.pilots[0], f=fl.flight??fl, warned=Boolean(fl.recovering??(fl.recovery?.mode==='outside'||fl.offCourse));
  if(ms>0&&ms<800&&r.phase!=='finished'){
   const key=r.phase==='countdown'?'grid':r.pilots.some(x=>x.combat?.ejectUntil>r.elapsed)?'eject':r.combat?.shots?.filter(z=>z.kind==='sub').length>=3?'salvo':fl.projection?.sector===6?'bridge':f.dive||fl.projection?.sector===4?'dive':'course',m=telemetry.windows[key]??={n:0,ms:0,slow:0,maxDraw:0};
   m.n++;m.ms+=ms;m.slow+=+(ms>33.4);m.maxDraw=Math.max(m.maxDraw,renderInfo()?.calls||0);
   telemetry.frames++;telemetry.elapsed+=ms;telemetry.over+=+(ms>33.4);
   if(r.phase==='race')telemetry.hist[Math.min(120,Math.round(ms))]++;
  }
  const target=fl.combat?.target,aim=view?.combatTarget;
  const tags=worldTags30(view?.tags??[],target??view?.combatSubTarget?.id,aim??view?.combatSubTarget);
  for(let i=0;i<labels.length;i++){const e=labels[i],tag=tags[i];e.hidden=!tag||r.phase!=='race';
   if(tag&&!e.hidden){e.style.left=(tag.x*100).toFixed(1)+'%';e.style.top=(tag.y*100).toFixed(1)+'%';e.style.setProperty('--rival',tag.color);e.classList.toggle('far',tag.far);e.textContent=tag.far?'':tag.rank??tag.number;}
  }
  const cue=view?.cue;
  aperture.dataset.nearSight=String(!!(cue&&aim&&Math.hypot(cue.x-aim.x,(cue.y-aim.y)*.6)<.05));
  const routeGuide435=r.elapsed>.9&&!view?.rearHeld?view?.routeGuide:null;
  paintRoute435(routeGuide435,aim??view?.combatSubTarget);
  aperture.hidden=!cue||!!routeGuide435;
  if(cue){aperture.style.left=(cue.x*100).toFixed(1)+'%';aperture.style.top=(cue.y*100).toFixed(1)+'%';aperture.dataset.warn=String(cue.warn);aperture.dataset.edge=String(cue.edge);aperture.style.setProperty('--back-cue',(cue.recoverAngle??0)+'deg');}
  radar.draw(r,view,now);
  const activePosition=r.phase==='race'&&!(fl.combat?.ejectUntil>r.elapsed)&&!!space;
  locator.hidden=!activePosition||space.tone==='normal';
  if(!locator.hidden){
   const tone=space.tone??'normal',loc=Number(space.lateral)||0;
   locator.dataset.tone=tone;locator.dataset.side=loc>0?'right':'left';locator.style.setProperty('--lane-x',(50+Math.max(-1,Math.min(1,loc))*48).toFixed(1)+'%');
   const state=Math.abs(loc)>.72?(loc>0?'← 内側':'内側 →'):(space.altitude??.5)>.5?'↓ 高度を下げる':'↑ 高度を上げる';
   const text=locator.children[2];if(text.textContent!==state)text.textContent=state;locator.style.setProperty('--height-x',((1-(space.altitude??.5))*100).toFixed(1)+'%');
  }
  const item=space?.item;next.hidden=!activePosition||!item||space.tone==='outside';
  if(!next.hidden){
   const label=(item.side==='left'?(item.direction==='up'?'↖':item.direction==='down'?'↙':'←'):item.side==='right'?(item.direction==='up'?'↗':item.direction==='down'?'↘':'→'):item.direction==='up'?'↑':item.direction==='down'?'↓':'―')+' '+(labelsItem[item.type]??'アイテム');
   next.dataset.item=item.type;if(next.textContent!==label)next.textContent=label;
  }
  $('raceHud').dataset.floor=activePosition?(space.visible?'visible':'fallback'):'';
  $('raceHud').dataset.lateral=activePosition?String(Math.round((space.lateral??0)*100)):'';
  // This is the actual player timing cue. Paint it before the general HUD
  // throttle so its visible GO shares the same tick as the launch window.
  const phase=r.phase,countdown=phase==='countdown';
  const countLabel=countdown?String(Math.max(1,Math.ceil(r.countdown??0))):phase==='race'&&r.elapsed<(r.config?.start39 ? .87 : .72)?'GO':'';
  const gridEl=$('raceCount'),launch=fl.start39?.result==='perfect';
  gridEl.hidden=!countLabel;put('raceCountValue39',countLabel);
  const hint39=r.config?.start41?(launch?'START DASH':fl.start39?.result==='queued'?'入力受付':fl.start39?.result==='early'?'早押し：通常スタート':countdown?'GOでブースト':fl.start39?.resolved?'通常スタート':'ブーストを1回') :launch?'ジャストスタート':countdown?'GOに合わせてブースト':
    fl.start39?.invalid||fl.start39?.resolved?'通常スタート':r.elapsed<=GO_WINDOW39?'ブーストを短く1回':'';
  $('raceStartHint39').hidden=!countLabel||!r.config?.start39||!hint39;
  if(hint39&&countLabel&&r.config?.start39)put('raceStartHint39',hint39);
  gridEl.dataset.launch=launch&&!countdown?'perfect':countLabel==='GO'?'go':'';
  if(countLabel&&countLabel!==last)sound(countLabel==='GO'?'go':'count');
  last=countLabel;
  if(now-lastPaint<.085)return;
  lastPaint=now;
  rivalLoads.draw(r);

  const rk=fl.rank??fl.place??5,lap=Math.min(2,Math.max(1,fl.lapDisplay??(Number(fl.lap)||0)+1));
  if(!r.config?.race34&&phase==='race'&&Number.isFinite(lastRank)&&rk<lastRank&&now-lastPass>.48&&r.elapsed-(fl.combat?.overtakeAt??-Infinity)>.25){sound('overtake',view?.passPan??0);lastPass=now;}lastRank=rk;
  if(phase==='race'&&lap>lastLap){finalLapUntil=now+1.65;sound('gate');}lastLap=lap;
  map.post.classList.toggle('is-final',lap===2);
  if(rankCap&&rankCap.textContent!==' / '+r.pilots.length)rankCap.textContent=' / '+r.pilots.length;
  put('racePosition',rk);put('raceLap',lap+' / 2 周');put('raceClock',sec(phase==='finished'?fl.finishTime:r.elapsed,1));
  const {COURSE_LENGTH,SECTORS,BRIDGE_SPLIT,COURSE_CUES,sampleRace}=course,isLegacy=curCourseId==='bayfront';
  const s=fl.started===false?0:((fl.s??fl.courseS??fl.projection?.s??fl.progress??0)%COURSE_LENGTH+COURSE_LENGTH)%COURSE_LENGTH;
  const sector=SECTORS.find(v=>s>=v.start&&s<v.end)??SECTORS[0];
  const branchPending=!!BRIDGE_SPLIT&&s>=BRIDGE_SPLIT.start-59&&s<BRIDGE_SPLIT.end;
  const lock=fl.routeLock;
  let hint=fl.guide??sector.guide;
  if(isLegacy){
  if(s>=COURSE_CUES.sExit-6&&s<COURSE_CUES.climb-13)hint='機体を水平に';
  if(s>=COURSE_CUES.climb-13&&s<COURSE_CUES.climb+32)hint='クレーン先で上昇';
  if(s>=COURSE_CUES.diveLook-14&&s<COURSE_CUES.dive-4)hint='海側の出口へ';
  if(s>=COURSE_CUES.dive-4&&s<COURSE_CUES.pullUp-25)hint='海へ降下';
  if(s>=COURSE_CUES.pullUp-25&&s<COURSE_CUES.pullUp+19)hint='機首を戻す';
  if(s>=BRIDGE_SPLIT.end&&sector.index===6)hint='共通ゲートを通過';
  if(branchPending)hint=lock==='inner'?'下段・内回り':lock==='outer'?'上段・外回り':'上昇で上段・低空で下段';
  }else if(branchPending){
   hint=course.PLANNED_FORK
     ?(lock==='inner'?'A '+BRIDGE_SPLIT.innerLabel:lock==='outer'?'B '+BRIDGE_SPLIT.outerLabel:'A 内周 ／ B 外周')
     :(lock==='inner'?'A 短距離・旋回':lock==='outer'?'B 外周・加速':'A 短距離 ／ B 外周');
  }
  const guide=phase==='finished'?'フィニッシュ':warned?'コース内に戻る':countdown?'発進待機':lap===2&&s>COURSE_LENGTH-95?'ゴールへ':hint;
  put('raceSector',sector.name);put('raceAction',guide);
  $('raceGuide').dataset.warn=String(warned&&phase!=='finished');
  let angle=0;
  if(guide.includes('右'))angle=90;else if(guide.includes('左'))angle=-90;else if(guide.includes('降下'))angle=180;
  const lane=lock??(branchPending?(isLegacy?'shared':fl.route??'shared'):fl.route??'outer'), ahead=sampleRace(s+(warned?21:32),lane);
  const dx=ahead.x-f.x,dz=ahead.z-f.z,theta=Math.atan2(dx,-dz)-(f.yaw??0);
  const direction=Math.atan2(Math.sin(theta),Math.cos(theta));
  if(!countdown&&phase==='race'){
   if(warned){const high=Math.atan2(ahead.y-f.y,Math.max(10,Math.hypot(dx,dz)));angle=Math.atan2(Math.sin(direction),.26+high*2.4)*180/Math.PI;}
   else if((!isLegacy||sector.index===1||sector.index===3||sector.index===6)&&!guide.includes('上昇')&&!guide.includes('降下')){angle=Math.abs(direction)>.09?Math.sign(direction)*65:0;}
  }
  $('raceGuideGlyph').style.setProperty('--turn',angle.toFixed(1)+'deg');
  const danger=$('raceHud').dataset.priority30==='danger';
  const toast=phase==='race'&&!danger&&now<finalLapUntil?'FINAL LAP':'';
  $('raceSignals').hidden=!toast;put('raceSignals',toast);
  $('raceHud').dataset.altitudeFocus=String(phase==='race'&&((curCourseId!=='lumina'&&(sector.index===4||sector.index===6))||hint.includes('上昇')||hint.includes('降下')||warned));
  put('raceSpeed',countdown||fl.combat?.ejectUntil>r.elapsed?0:Math.round(speed(fl)));put('raceAlt',Math.round(f.y??fl.y??0)+' m');
  const stream=fl.slipstream??{};const wake=stream.factor>1.002||stream.strength>.045;
  draft.hidden=!wake;hudDraft(wake,stream);
  const charge=pct(f.boost??fl.boost??0),power=$('racePower');
  power.firstElementChild.style.transform='scaleX('+charge.toFixed(3)+')';power.setAttribute('aria-valuenow',String(Math.round(charge*100)));
  $('boostButton').setAttribute('aria-pressed',String(!!(f.boosting??fl.boosting)));
  for(let i=0;i<r.pilots.length;i++){const p=r.pilots[i],q=p.flight??p,m=map.dots[i], [x,y]=map.xy(q);if(!m)continue;m.style.display='';m.dataset.number=String(p.number??i);m.setAttribute('cx',Math.max(4,Math.min(108,x)).toFixed(1));m.setAttribute('cy',Math.max(4,Math.min(65,y)).toFixed(1));}
  for(let i=r.pilots.length;i<map.dots.length;i++)map.dots[i].style.display='none';
  const h=$('raceHud');
  $('raceMap').setAttribute('aria-label',courseInfo37(curCourseId).name+'のコースと'+r.pilots.length+'機の位置'+(isLegacy?'':'。青は低所、金は高所'));
  Object.assign(h.dataset,{phase,lap,rank:rk,launch39:fl.start39?.result??'',seconds:r.elapsed?.toFixed(2)??'',fps:telemetry.elapsed?(telemetry.frames*1000/telemetry.elapsed).toFixed(1):'',perf:JSON.stringify(telemetry.windows),section:sector.index,guide,warned:+warned,rivals:r.pilots.length-1,completed:r.pilots.filter(p=>Number.isFinite(p.finishTime)).length,checkpoint:fl.checkpoint??0,progress:s.toFixed?.(2)??s,brake:(f.brakeAmount??0).toFixed(3),braking:+!!f.braking,assist:r.assist??'',finish:fl.finishTime??'',route:lock??'',recoveries:fl.recovery?.count??0,items:JSON.stringify(fl.itemStats??{}),reason:fl.recovery?.reason??'',pos:[f.x??0,f.y??0,f.z??0].map(x=>x.toFixed(2)).join(',')});
  if(now>=nextPerf||phase==='finished'&&nextPerf-now<.1){
   nextPerf=now+.5;
   h.dataset.frameMedian=frameMsPercentile(telemetry.hist,.5)??'';
   h.dataset.frameP95=frameMsPercentile(telemetry.hist,.95)??'';
   h.dataset.slowFrames=String(telemetry.over);
  }
  if(phase==='finished')result(r);
 }
 return {reset,hide,draw,syncAssist,layout:rivalLoads.layout,setRankPinned:rivalLoads.setPinned,getRankPinned:rivalLoads.getPinned};
}

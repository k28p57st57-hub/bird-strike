import {frameAction440} from './loadouts-25.mjs';
import {owned40,usable40,ownedDefaults40} from './championship-40.mjs';
import {GEAR, GEAR_SLOTS, PILOTS, CRAFT, defaultGear} from "./loadouts-25.mjs";
import {makeKit, saveKitPreset, restoreDefaultGear} from "./kit-save-26.mjs";
import {abilityHelp33,candidateStats33,comparison33,contextualTrade33,fit33,fittedStats33,format33,frameBaseStats33,partCondition33} from "./garage-details-33.mjs?v=410";
import {PILOT_PORTRAITS32} from "./pilot-portraits-32.js?v=430";
import {ROSTER_BADGES32} from "./roster-badges-32.mjs";
// Presentation copy only; race stats come from the shared loadout catalog.
const PILOT_LOOKS31=Object.freeze({
 axel:{name:'アクセル',role:'27番ピットのレーサー',tag:'27 · INDEPENDENT',story:'整備も出走も自分の手で。競り合いで光る、海沿いの独立選手。',skill:'エッジランナー',skillText:'自分で射線を外れ、実際に敵弾を寸前でかわすと2秒加速。スライドでも発動。再使用まで5秒。',color:'#bf5139'},
 sena:{name:'セナ',role:'AILE専属テストパイロット',tag:'AILE · TEST CREW',story:'18歳、49kg。妥協しない軌道が信条。テクニック5／バランス2。',skill:'パーフェクトライン',skillText:'ゲート中央の金色の環を機体中心で通過するとブーストを最大1秒回復。各ゲートにつき1周1回。',color:'#394c80'},
 bruno:{name:'ブルーノ',role:'元大型貨物パイロット',tag:'FREIGHT · VETERAN',story:'32歳、112kg。口調は穏やかだが進路は譲らない。テクニック2／バランス5。',skill:'ヘビーインパクト',skillText:'自分の通常ブースト中の機体接触で、相手への接触負荷＋50%、自分への接触負荷−50%。',color:'#846534'}
});
const FRAME_LOOKS31=Object.freeze({
 falcon:{name:'ファルコン',tag:'汎用／急降下',skill:'ダイブアクセル',skillText:'急降下を維持すると翼を後退させて加速。',gear:['マシンガン','ミサイルポッド','スプリンター','ブーストタンク'],weapon:'メインは連射。サブは前方の捕捉目標に3連射。',color:'#a84233'},
 swallow:{name:'スワロー',tag:'精密／旋回',skill:'テイルシフト',skillText:'左右の尾翼で旋回による速度損失を半減。エアブレーキによる失速は軽減しない。',gear:['ニードル 7kg','パルスジェネレーター 8kg','フェザー 5kg','ブーストタンク 3kg'],weapon:'メインは高精度の三点射。サブは周囲にパルス。後ろにも効くが、遮蔽物越しには届かない。',color:'#35568e'},
 ostrich:{name:'オーストリッチ',tag:'重装／速度維持',skill:'アンストッパブル',skillText:'通常最高速の80%以上を維持すると1・2・3秒で3段階まで被弾時の減速・吹き飛ばしに強くなる。',gear:['ガトリング 12kg','マインディスペンサー 5kg','バイソン 12kg','リアクティブシールド 6kg'],weapon:'メインは空転後に近距離連射。サブは後方に回避可能な競技用トラップを1基置く。',color:'#786139'}
});
export const PILOT_LOOKS=Object.freeze(Object.fromEntries(Object.entries(PILOTS).map(([id,p],i)=>[id,{
 ...(PILOT_LOOKS31[id]??{name:p.name,role:p.role??'',tag:p.callSign??id.toUpperCase(),story:p.tagline??'',skill:p.ability,skillText:p.action,color:p.color??'#426579'}),
 number:p.number??i+1,familyFrame:p.familyFrame??['falcon','swallow','ostrich'][i]
}])));
const MAKER_COLORS={AERON:'#41688d',BULWARK:'#89632f',VEXEL:'#a4443c',NOX:'#623e77',CORVIDAE:'#4c4674','PLUMÉRIA':'#a44a75',PALEOWING:'#8d754d','大学共同工房':'#55766c',AVELUCE:'#94835c'};
const makers=['AERON','AERON','BULWARK'];
const codes=['AR-01','AR-07','BW-08'];
export const FRAME_LOOKS=Object.freeze(Object.fromEntries(Object.entries(CRAFT).map(([id,f],i)=>[id,{
 ...(FRAME_LOOKS31[id]??{name:f.name,tag:f.role,skill:f.system,weapon:''}),
 skillText:frameAction440(id),gear:f.gear.map(k=>GEAR[k]?.name??k),maker:f.maker??makers[i]??'BAYFRONT',number:i+1,
 typeCode:f.typeCode??codes[i]??id.toUpperCase(),color:MAKER_COLORS[f.maker??makers[i]]??'#426579'
}])));
export function syncHome32(kit,doc=globalThis.document){
 const f=FRAME_LOOKS[kit?.craft?.id??kit?.packId],p=PILOT_LOOKS[kit?.pilot?.id??kit?.pilotId];if(!p||!f)return;
 const set=(id,v)=>{const n=doc?.getElementById(id);if(n&&n.textContent!==v)n.textContent=v;};
 set('kitType32',f.typeCode);set('kitMaker32',f.maker);set('kitRole32',kit?.craft?.role??f.tag??p.role??'');
 doc?.getElementById('kitMaker32')?.parentElement?.style?.setProperty('--maker32',f.color);
}

const options=(type,list,id)=>Object.entries(list).map(([key,a])=>`<button data-kit-${type}="${key}" style="--kit:${a.color}" aria-pressed="${id===key}"><small>${a.tag}</small><b>${a.name}</b></button>`).join('');
const stat=(k,v)=>v==null?'':`<span><small>${k}</small><b>${v}</b></span>`;
export function loadoutMarkup(pId,fId,load={}){
 const p=PILOT_LOOKS[pId],f=FRAME_LOOKS[fId];
 const {mass,toughness,boostSeconds,mobility,thrust,payload,spare,speedKph,speed,spareKg,thrustN,maxKph,maxSpeed,sparePayload}=load;
 return `<p class="kitOverline">BAYFRONT ／ ENTRY SPEC</p>
 <div class="kitGroup" role="group" aria-label="選手を選ぶ"><h3>選手</h3><div>${options('pilot',PILOT_LOOKS,pId)}</div></div>
 <div class="kitGroup" role="group" aria-label="機体を選ぶ"><h3>機体</h3><div>${options('frame',FRAME_LOOKS,fId)}</div></div>
 <div class="kitSpecs" aria-label="性能">${stat('総重量',mass!=null?mass+' kg':null)}${stat('通常最高速',(maxKph??speedKph??maxSpeed??speed)!=null?(maxKph??speedKph??maxSpeed??speed)+' km/h':null)}${stat('耐久上限',toughness)}${stat('ブースト',boostSeconds!=null?boostSeconds+' 秒':null)}${stat('積載余裕',(spareKg??sparePayload??spare)!=null?(spareKg??sparePayload??spare)+' kg':null)}${stat('旋回性能',mobility)}${stat('推力',(thrustN??thrust)!=null?(thrustN??thrust)+' N':null)}</div>
 <article class="kitBrief"><small>${p.role}</small><h3>${p.skill}</h3><p>${p.skillText}</p><small>${p.story}</small></article>
 <article class="kitBrief"><small>機体固有システム</small><h3>${f.skill}</h3><p>${f.skillText}</p></article>
 <div class="kitGear"><b>標準装備</b><p>${f.gear.map(x=>'<span>'+x+'</span>').join('')}</p><small>${f.weapon}</small></div>`;
}

const LOC=Object.freeze({
 pilot:['選手','front'],frame:['機体','rear'],main:['メイン','side'],sub:['サブ','rear'],engine:['エンジン','rear'],support:['サポート','rear']
});
const LABELS={
 machine:['中距離を安定して追撃','10発/秒・1発12。約5.5秒で過熱。射程34。','連射を続けるほど放熱のタイミングが重要。','M5 12h12l3-4h12v4h6v4H21l-4 5H8l2-5H5z M25 12h10'],
 needle:['離れた相手を三点射','1発14。0.08秒刻みの3発。初弾間隔0.4秒。射程38、約5.5秒で過熱。','射線を切られると次の弾は届かない。','M4 13h9l7-5h16v3h7v3H22l-5 4h-8l2-4H4z M23 10h11'],
 gattling:['近距離の高密度射撃','空転約0.32秒、毎秒20発・1発12。射程23、約3.25秒で過熱。','射程と空転があるため先に間合いを詰める。','M4 12h8l4-4h22l2 4v4l-2 4H16l-4-4H4z M20 8v12M25 11h12m-12 3h12m-12 3h12'],
 missile:['前方を捕捉して追撃','3発・各負荷80。再装填8秒。','捕捉と射線が必要。旋回や遮蔽で避けられる。','M7 8h24l6 5v5l-6 5H7z M14 12h5v7h-5zm9 0h5v7h-5zm9 0h3v7h-3z'],
 pulse:['近くの複数機を押し返す','周囲に負荷60と押し出し。再使用12秒。','広がる前に密集へ寄る。壁の向こうには届かない。','M9 9l13-6 13 6v12l-13 6-13-6z M15 11l7-4 7 4v8l-7 4-7-4z M22 12v6'],
 mine:['後ろを取られた時に','負荷200。再使用6秒・持続約5秒・同時1基。','設置後もライバルは上下左右に避けられる。','M6 7h32v15H6z M11 12h22l-3 6H14z M18 22v4m8-4v4'],
 sprinter:['基準になる軽量ノズル','加速や通常最高速に追加補正なし。','軽量なので他の部位へ積載を振り分けられる。','M9 7h26l-3 8-6 4v5h-8v-5l-6-4z M16 12h12'],
 feather:['旋回を鋭くする','旋回性能＋15%、推力−5%。','加速より狭い旋回と切り返しを優先。','M4 19l9-9 27-5-8 7-13 5-5 5z M16 16l16-6m-11 9 7-3'],
 bison:['推力で立ち上がる','推力＋25%、通常最高速−3%。','重量12kg。軽い機体では残り積載に注意。','M5 7h34l-3 13-6 4H14l-6-4z M11 10h9v7h-9zm13 0h9v7h-9z'],
 tank:['加速の時間を伸ばす','ブースト容量＋2秒。','耐久に不安があるならシールドと比較。','M7 11q1-4 5-4h5q4 0 5 4v9q-1 4-5 4h-5q-4 0-5-4zm16 0q1-4 5-4h4q4 0 5 4v9q-1 4-5 4h-4q-4 0-5-4z'],
 shield:['被弾の最初を軽くする','発動弾を含め2秒間、攻撃負荷−30%。再発動15秒。','タンクを外すと加速できる時間は短くなる。','M22 3l13 6v10l-13 7-13-7V9z M22 9l6 4v4l-6 4-6-4v-4z']
};
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KIT_ICON={
 axel:'M13 17V9l3-5h12l5 5v8l-5 8H17z M15 12h14l-2 5H16z',sena:'M15 16V8l6-5 10 3 3 11-8 9h-7z M14 10l-6 12 6 3m18-14 7 11-6 3 M24 12h7v4h-7z',
 bruno:'M10 17l3-10 6-3h11l5 7-1 12-8 4-10-2z M16 13h4m5 0h5m-11 7h9',
 falcon:'M22 4l3 9 14 8-2 4-13-5-2 5-3-5-13 5-2-4 15-8z',
 swallow:'M22 3l2 12 16-9-4 10-13 4 6 8-7-2-7 2 5-8-13-4L4 6l16 9z',
 ostrich:'M21 4h4l4 6h8l-1 6-4 2v10h-6l-1-14h-5l-1 14h-6V18l-5-2V9h9z'
};
const categoryGlyph32={main:LABELS.machine[3],sub:LABELS.missile[3],engine:LABELS.sprinter[3],support:LABELS.shield[3]};
const icon=(id)=>`<svg viewBox="0 0 44 30" aria-hidden="true"><path d="${LABELS[id]?.[3]??KIT_ICON[id]??ROSTER_BADGES32[id]??categoryGlyph32[Object.keys(GEAR_SLOTS).find(k=>GEAR_SLOTS[k].includes(id))]??''}"/></svg>`;
const getter=(s,k)=> k==='pilot'?s.pilotId:k==='frame'?s.packId:s.gear[k];

const names30={...Object.fromEntries(Object.entries(LOC).map(([k,[n]])=>[k,n])),main:'メインウェポン',sub:'サブウェポン'};
const title30=id=>PILOT_LOOKS[id]?.name??FRAME_LOOKS[id]?.name??GEAR[id]?.name;
const patch30=(kit,slot,id)=>makeKit({...kit,...(slot==='pilot'?{pilotId:id}:slot==='frame'?{packId:id}:{gear:{...kit.gear,[slot]:id}})});
const same=(a,b)=>a.pilotId===b.pilotId&&a.packId===b.packId&&Object.keys(GEAR_SLOTS).every(k=>a.gear[k]===b.gear[k]);
const signs=v=>v>0?'+'+format33(v):v<0?'−'+format33(-v):'±0';
const unit33=(n,u)=>format33(n)+(u.startsWith('/')?u:u?' '+u:'');
const choiceTitle=(name,id)=>html(name??id);
const describe=(id)=>{
 const a=PILOT_LOOKS[id],f=FRAME_LOOKS[id];
 if(a)return [PILOTS[id].role,a.skillText,a.story];
 if(f)return [CRAFT[id].role,frameAction440(id),f.tag];
 return LABELS[id]?.slice(0,3)??[GEAR[id]?.tag??GEAR[id]?.name??'',GEAR[id]?.action??'',GEAR[id]?.weakness??''];
};
function metric33(row,note=false){
 return `<span class="kitMetric33"><small>${html(row.label)}</small><strong>${html(unit33(row.value,row.unit))}</strong>${note&&row.note?`<small class="note33">${html(row.note)}</small>`:''}</span>`;
}
function compare33(before,after,{compact=false,includeUnchanged=false}={}){
 const rows=comparison33(before,after).filter(r=>includeUnchanged||r.diff);
 if(!rows.length)return '<p class="kitNoDiff33">数値の差分なし。能力と発動条件は下に表示。</p>';
 return `<dl class="kitCompareTable33${compact?' brief33':''}">${(compact?rows.slice(0,2):rows).map(r=>`<div data-judgment="${r.judgment}"><dt>${html(r.label)}</dt><dd><strong>${html(unit33(r.from,r.unit))} → ${html(unit33(r.to,r.unit))}</strong><span>${signs(r.diff)}${r.unit?' '+html(r.unit):''} · ${r.judgment}</span></dd></div>`).join('')}</dl>`;
}

export function mountKitEditor26({body,active,presets,initialSlot,onPreview=()=>{},onConfirm=()=>{},onCancel=()=>{}}){
 const savedKit=makeKit(active), state={kit:savedKit,base:savedKit,presets:Array.from({length:3},(_,i)=>presets?.[i]??null),slot:null,mode:'overview',roster:false,page:0,wide:false,notice:''};
 const header=body.closest?.('section')?.querySelector('header'), section=body.closest?.('section');
 const headerNodes=header?Array.from(header.childNodes):[];
 const rows=()=>state.slot==='pilot'?Object.keys(PILOT_LOOKS):state.slot==='frame'?Object.keys(FRAME_LOOKS):GEAR_SLOTS[state.slot];
 const show=(orientation=null)=>onPreview(state.kit,{slot:state.slot??'overview',orientation});
 const totalStats=(k)=>fittedStats33(fit33(k));
 const baselineChanges=()=>Object.keys(LOC).flatMap(k=>{
  const before=getter(savedKit,k),after=getter(state.kit,k);
  if(before===after)return [];
  return [{k,before:title30(before)??before,after:title30(after)??after}];
 });
 const savedDifference=()=>{
  const changes=baselineChanges();
  return (changes.length?`<dl class="kitChanged33">${changes.map(({k,before,after})=>`<div><dt>${names30[k]}</dt><dd>${html(before)} → ${html(after)}</dd></div>`).join('')}</dl>`:'')+
   compare33(totalStats(savedKit),totalStats(state.kit));
 };
 const metrics=(xs,notes=false)=>xs.map(row=>metric33(row,notes)).join('');
 const overview=()=> {
  const h=fit33(state.kit);
  return `<div class="kitOverview30" aria-label="現在の編成">${Object.keys(LOC).map((s,i)=>{const id=getter(state.kit,s);return `<button type="button" data-kit-slot="${s}">${icon(id)}<span><small>${String(i+1).padStart(2,'0')} · ${names30[s]}</small><b>${choiceTitle(title30(id),id)}</b></span><i aria-hidden="true">›</i></button>`;}).join('')}</div>
  <div class="kitActions30"><button type="button" data-kit-mode="presets">保存枠</button><button type="button" data-kit-reset>標準装備に戻す</button></div>
  <h3>編成後の性能</h3><div class="kitMetrics33">${metrics(fittedStats33(h))}</div>
  <h3>保存済み編成との差分</h3>${savedDifference()}`;
 };
 const fieldset=(rows,hex)=>`<dl class="kitFacts33"${hex?` style="--selected33:${hex}"`:''}>${rows.filter(([,v])=>!!v).map(([k,v])=>`<div><dt>${html(k)}</dt><dd>${html(v)}</dd></div>`).join('')}</dl>`;
 const candidateInfo=(h,slot,id,summary)=> {
  const p=PILOTS[id],a=PILOT_LOOKS[id], c=CRAFT[id],g=GEAR[id],[tag,desc,remark]=summary;
  if(slot==='pilot'){
   const [trigger,effect,moment]=abilityHelp33(id);
   return `<h3>${html(a.skill)}</h3>${fieldset([['発動条件',trigger],['発動効果',effect],['狙いどころ',moment]],p.color)}
   <h3>選手の経歴</h3><p>${html(a.story)}${p.age&&!a.story.includes(p.age+'歳')?' ／ '+p.age+'歳':''}</p>`;
  }
  if(slot==='frame')return `<h3>${html(c.system)}</h3>${fieldset([['固有能力',desc],['向いている走り',tag],['標準装備',c.gear.map(k=>GEAR[k].name).join(' ／ ')]],FRAME_LOOKS[id].color)}
  <h3>機体単体の基礎値</h3><div class="kitMetrics33">${metrics(frameBaseStats33(h))}</div>`;
  const notes=slot==='main'?'射程・連射・発熱':slot==='sub'?'発射条件・効果': '恩恵と代償';
  return `<h3>${notes}</h3>${fieldset([[slot==='sub'?'発射条件':'得意な使い方',slot==='sub'?partCondition33(id):tag],
   ['効果',contextualTrade33(h,slot)??desc],['注意点',remark]])}`;
 };
 const edit=()=> {
  const slot=state.slot, id=getter(state.kit,slot), opts=rows(), summary=describe(id), [tag]=summary, part=GEAR[id],
   h=fit33(state.kit),old=fit33(state.base), oldRows=candidateStats33(old,slot), choices=candidateStats33(h,slot), i=opts.indexOf(id), perPage=6,pages=Math.ceil(opts.length/perPage);
  const candidateDifferences=comparison33(oldRows,choices).filter(r=>r.diff);
  const buildDifferences=comparison33(fittedStats33(old),fittedStats33(h)).filter(r=>r.diff);
  // Slot differences come first, followed by actual assembly effects that the
  // slot's primary fields don't surface (for example an engine's steering trade).
  const prior=candidateDifferences.length?candidateDifferences:buildDifferences;
  const details=(!same(state.base,state.kit)&&!prior.length)?'<p class="kitNoDiff33">数値は同じ。特徴と能力が変わります。</p>':
   prior.length?compare33(prior.map(({label,from,unit,sense})=>({label,value:from,unit,sense})),prior.map(({label,to,unit,sense})=>({label,value:to,unit,sense})),{compact:true}):
   '<p class="kitNoDiff33">比較基準と同じ</p>';
  const menu=state.roster?`<div class="kitTray33"><div class="kitPage32" aria-label="選択ページ"><button type="button" data-kit-page="-1" aria-label="前のページ" ${pages===1?'disabled':''}>‹</button><span>${state.page+1} / ${pages} ページ</span><button type="button" data-kit-page="1" aria-label="次のページ" ${pages===1?'disabled':''}>›</button></div>
  <div class="kitRoster32" aria-label="${names30[slot]}一覧">${opts.slice(state.page*perPage,(state.page+1)*perPage).map(v=>{
   const a=PILOT_LOOKS[v]??FRAME_LOOKS[v];return `<button type="button" data-kit-choice="${v}" style="--roster32:${a?.color??'#6b959c'}" aria-pressed="${id===v}">${slot==='pilot'&&PILOT_PORTRAITS32[v]?`<img alt="" width="27" height="35" src="${PILOT_PORTRAITS32[v]}">`:icon(v)}<span><b>${choiceTitle(title30(v),v)}</b></span></button>`;
  }).join('')}</div></div>`:'';
  return {head:`<div class="kitSelectRow33" aria-label="候補切替"><button type="button" data-kit-step="-1" aria-label="前の候補">‹</button>
   <button class="kitCandidate33" type="button" data-kit-roster-info aria-expanded="${state.roster}" aria-label="${choiceTitle(title30(id),id)}、候補一覧を${state.roster?'閉じる':'開く'}"><strong>${choiceTitle(title30(id),id)}</strong><small>${i+1} / ${opts.length}　候補一覧 ${state.roster?'⌃':'⌄'}</small></button>
   <button type="button" data-kit-step="1" aria-label="次の候補">›</button></div>
   <div class="kitFocus33"><b>${html(tag)}</b>${part?`<span>${part.mass} kg</span>`:''}</div>
   ${details}`,content:`${menu}
   <h3>${slot==='frame'?'編成後の主な性能':'主な性能'}</h3><div class="kitMetrics33">${metrics(choices,true)}</div>
   ${candidateInfo(h,slot,id,summary)}
   ${slot==='pilot'&&PILOT_LOOKS[id]?.familyFrame?'<button type="button" class="love32" data-kit-love>愛機と標準装備を試す</button>':''}
   <h3>今回の候補との比較</h3><p>基準：${choiceTitle(title30(getter(state.base,slot)),getter(state.base,slot))} ／ 他の部位は編成を引き継ぎ</p>
   ${compare33(oldRows,choices,{includeUnchanged:true})}
   <h3>保存済み編成との差分</h3>${savedDifference()}
   <h3>編成後の実数値</h3><div class="kitMetrics33">${metrics(fittedStats33(h),true)}</div>`};
 };
 const saved=()=>`<div class="presets26"><p>「編成を確定」で保存枠にも反映します。${fit33(state.kit).valid?'':' 超過中は上書きできません。'}</p>${state.presets.map((kit,i)=>`<article><label for="kitName${i}">SLOT 0${i+1} ／ ${kit?html(kit.name):'空き'}</label><div><input maxlength="20" id="kitName${i}" data-kit-name="${i}" aria-label="保存枠 ${i+1} の名前" placeholder="編成名" value="${html(kit?.name??'')}"><button type="button" data-kit-save="${i}"${fit33(state.kit).valid?'':' disabled'}>${kit?'上書き':'保存'}</button><button type="button" data-kit-load="${i}"${kit?'':' disabled'}>呼出</button></div></article>`).join('')}</div>`;
 function paint(focus,keepScroll=false){
  const h=fit33(state.kit), editing=state.mode==='edit', prevScroll=keepScroll?body.querySelector('.kitPanel30')?.scrollTop:0;
  const data=editing?edit():null;
  body.classList.add('kitEditor30','kitEditor33');
  section?.classList?.toggle('kitWide33',state.wide);
  if(header){
   header.classList.toggle('kitHeader30',editing||state.mode==='presets');
   if(editing||state.mode==='presets')header.innerHTML=`<button class="kitBack33" type="button" data-kit-adopt aria-label="試着を保持して編成へ">‹ 編成</button><h2 id="sheetTitle">${editing?'部位':'保存枠'}</h2>${editing?`<select data-kit-jump aria-label="編集部位">${Object.keys(LOC).map(k=>`<option value="${k}" ${state.slot===k?'selected':''}>${names30[k]}</option>`).join('')}</select>`:''}
    <button class="kitWideToggle33" type="button" data-kit-width aria-pressed="${state.wide}">${state.wide?'縮める':'広げる'}</button>`;
   else header.replaceChildren(...headerNodes);
  }
  body.innerHTML=(editing?`<div class="kitFixed33">${data.head}</div>`:'')+
   `<div class="kitPanel30" data-mode="${state.mode}" tabindex="0" aria-label="${editing?'性能と詳細':'編成情報'}">${editing?data.content:state.mode==='presets'?saved():overview()}</div>
   <footer class="kitFoot30"><div class="kitLoad26" aria-live="polite" data-over="${!h.valid}"><div><small>積載</small> <strong>${h.gearMass} / ${h.payload} kg</strong></div><span>${h.valid?(h.sparePayload?'残り '+h.sparePayload+' kg':'上限ちょうど'):(h.over+' kg 超過')}</span></div>
   ${state.notice?`<span class="kitNote26" role="status">${html(state.notice)}</span>`:''}
   <div class="kitCommit26">${editing?`<button type="button" data-kit-revert>試着を戻す</button><button class="primary" type="button" data-kit-confirm${h.valid?'':' disabled'}>${h.valid?'編成を確定':'超過中・確定不可'}</button>`:state.mode==='presets'?'<button type="button" data-kit-adopt>編成一覧へ</button>':`<button type="button" data-kit-cancel>キャンセル</button><button class="primary" type="button" data-kit-confirm${h.valid?'':' disabled'}>${h.valid?'編成を確定':'超過中・確定不可'}</button>`}</div></footer>`;
  const panel=body.querySelector('.kitPanel30');
  if(panel&&Number.isFinite(prevScroll))panel.scrollTop=prevScroll;
  if(focus)(body.querySelector(focus)??header?.querySelector(focus))?.focus({preventScroll:true});
 }
 function open(slot,focus='[data-kit-roster-info]'){
  if(!Object.hasOwn(LOC,slot))return;
  state.slot=slot;state.base=makeKit(state.kit);state.mode='edit';state.roster=false;
  state.page=Math.floor(Math.max(0,rows().indexOf(getter(state.kit,slot)))/6);
  show(LOC[slot][1]);paint(focus);
 }
 function overviewMode(keep){
  const prev=state.slot;
  if(!keep&&prev)state.kit=state.base;
  state.slot=null;state.base=makeKit(state.kit);state.mode='overview';state.roster=false;state.wide=false;
  show('front');paint(prev?`[data-kit-slot="${prev}"]`:undefined);
 }
 function choose(id,focus){if(!state.slot||!rows().includes(id))return;state.kit=patch30(state.base,state.slot,id);state.page=Math.floor(rows().indexOf(id)/6);state.roster=false;show();paint(focus);}
 const click=e=>{
  const b=e.target.closest('button');if(!b||b.disabled||(!body.contains(b)&&!header?.contains(b)))return;
  const {kitSlot,kitMode,kitStep,kitSave,kitLoad,kitChoice,kitPage}=b.dataset;
  state.notice='';
  if(kitSlot){open(kitSlot);return;}
  if(kitPage&&state.slot){const n=Math.ceil(rows().length/6);state.page=(state.page+n+Number(kitPage))%n;paint(`[data-kit-page="${kitPage}"]`,true);return;}
  if(b.hasAttribute('data-kit-roster-info')){state.roster=!state.roster;paint('[data-kit-roster-info]');return;}
  if(kitChoice){choose(kitChoice,'[data-kit-roster-info]');return;}
  if(b.hasAttribute('data-kit-love')){
   const p=getter(state.kit,'pilot'), frame=PILOT_LOOKS[p]?.familyFrame;if(!frame)return;
   state.kit=makeKit({pilotId:p,packId:frame,gear:defaultGear(frame)});state.notice=FRAME_LOOKS[frame].name+' の標準装備を試着中';
   onPreview(state.kit,{slot:'frame',orientation:'rear'});paint('[data-kit-love]',true);return;
  }
  if(kitStep&&state.slot){const opts=rows(),i=opts.indexOf(getter(state.kit,state.slot)),v=(i+opts.length+Number(kitStep))%opts.length;choose(opts[v],`[data-kit-step="${kitStep}"]`);return;}
  if(b.hasAttribute('data-kit-width')){state.wide=!state.wide;paint('[data-kit-width]',true);return;}
  if(b.hasAttribute('data-kit-adopt')){overviewMode(true);return;}
  if(b.hasAttribute('data-kit-revert')){overviewMode(false);return;}
  if(kitMode){state.mode=kitMode;paint();return;}
  if(b.hasAttribute('data-kit-reset')){state.kit=restoreDefaultGear(state.kit);show();paint('[data-kit-reset]');return;}
  if(kitSave!==undefined&&fit33(state.kit).valid){
   const i=Number(kitSave),name=body.querySelector(`[data-kit-name="${i}"]`)?.value.trim()||'編成 '+(i+1);
   const next=saveKitPreset(state.presets,i,name,state.kit);if(!next)return;
   state.presets=next;state.notice='枠 '+(i+1)+' に仮保存しました。';paint(`[data-kit-save="${i}"]`);return;
  }
  if(kitLoad!==undefined&&state.presets[Number(kitLoad)]){
   const candidate=makeKit(state.presets[Number(kitLoad)]);if(!fit33(candidate).valid)return;
   state.kit=candidate;overviewMode(true);return;
  }
  if(b.hasAttribute('data-kit-cancel')){onCancel();return;}
  if(b.hasAttribute('data-kit-confirm')&&fit33(state.kit).valid)onConfirm(state.kit,state.presets);
 };
 const change=e=>{if(e.target?.hasAttribute?.('data-kit-jump'))open(e.target.value,'[data-kit-jump]');};
 body.addEventListener('click',click);header?.addEventListener('click',click);header?.addEventListener('change',change);
 if(initialSlot&&Object.hasOwn(LOC,initialSlot))open(initialSlot);else {show('front');paint();}
 const destroy=()=>{
  body.removeEventListener('click',click);body.classList.remove('kitEditor30','kitEditor33');section?.classList?.remove('kitWide33');
  if(header){header.removeEventListener('click',click);header.removeEventListener('change',change);header.classList.remove('kitHeader30');header.replaceChildren(...headerNodes);}
 };
 return Object.assign(destroy,{destroy,getDraft:()=>state.kit});
}

// Actual 3.4 garage. The fitted kit is a transaction: changing a candidate or
// navigating a reader never mutates active or saved loadouts until commit.
const SLOT34=['pilot','frame','main','sub','engine','support'];
const NAV34={...names30,main:'メイン',sub:'サブ',support:'補助'};
const RAIL34=[['pilot','main','engine'],['frame','sub','support']];
const idRows34=slot=>slot==='pilot'?Object.keys(PILOT_LOOKS):slot==='frame'?Object.keys(FRAME_LOOKS):GEAR_SLOTS[slot]??[];
const label34=id=>choiceTitle(title30(id),id);
const diff34=(a,b)=>comparison33(a,b).filter(x=>x.diff!==0);
const EQUIP_PICTURES34={
 hyena:'M4 18v-8h18l3-3h9v6h6v4H18l-4 5H8z M23 10h10M25 14h11',
 twinbee:'M3 12h13l5-5h17v4H26v2h14v4H26l-4 3H12l-4 4H6z',
 longbow:'M3 16h12l4-8 9 1 4 4 9-1v3h-9l-6 4H11l-4 4H3z M24 7h15M24 10h14',
 blaster:'M4 12h10l5-5h14l7 4v7l-7 4H18l-4 4H7l4-8H4z M34 11v7m3-7v7',
 talon:'M3 13h13l4-6h9v3h9v3H28v3h9v3H27l-9 4h-8l2-5H3z',
 harpoon:'M3 14h17l4-5 8 1 3 4 7 2-7 2-3 3h-9l-5-3-5 5H7l2-5H3z M25 9l6-5v6',
 vector:'M3 13h10l5-5h14l4 4h6v4h-6l-6 4H17l-6 4H7l2-6H3z M20 9h10m-9 2h12',
 jackhammer:'M3 13h10l5-7h17l5 6v7l-5 3H17l-4 4H7l2-7H3z M23 7v14m4-14v14m4-14v14',
 whisper:'M4 13h11l5-5h17l5 4v5l-5 3H17l-4 4H8l2-6H4z M23 10v8m3-8v8m3-8v8m3-8v8m3-8v8',
 jackal:'M6 13l6-6h17l7 5 2 6-6 5H12l-6-6z M25 9l7 5-4 7h-8l-4-6 4-5z M24 14h3v3h-3z',
 flashpulse:'M7 17l4-10h18l7 6v8l-6 4H13z M14 12h3v3h-3zm13 0h3v3h-3zm-6 1h4v6h-4zm-6 5h3v2h-3zm12 0h3v2h-3z',
 skynet:'M5 11l9 3h15l9-3-3 7-6 4H14l-6-4z M6 7v8m4-6v7m4-5v6m25-10v8m-4-6v7m-4-5v6',
 wasp:'M4 12l8-6h20l8 6v8l-8 4H12l-8-5z M10 13h5v6h-5zm9 0h6v6h-6zm10 0h5v6h-5z',
 thunderfall:'M7 9h30v6l-6 9H13l-6-9z M13 6h6v12h-6zm13 0h6v12h-6z M17 22h11',
 ramshield:'M4 6l10 3 8 5 8-5 10-3-4 12-9 6-5-3-5 3-9-6z M9 11l9 6m17-6-9 6',
 smoketail:'M5 15l8-8 6 4h6l6-4 8 8-7 8h-7l-3-4-3 4h-7z M12 14h5v5h-5zm15 0h5v5h-5z',
 bunker:'M6 11l11-6h10l11 6 2 6-7 8H11l-7-8z M13 17l3-6h12l3 6-5 4h-8z M20 13h4v5h-4z',
 ghost:'M6 16l4-7 9-4h7l9 4 4 7-5 6-9 3h-7l-8-3z M11 15l8-3h6l8 3-7 4h-8z M20 14h4v3h-4z',
 grim:'M5 6h34l-4 4-2 11-5 4H16l-5-5-2-10z M11 10h22l-3 10H14z M17 7v5m10-5v5',
 spark:'M11 16l5-9h12l5 9-5 7H16z M18 13h8l2 4-4 3h-4l-4-3z',
 cruiser:'M5 8h34l-6 8-1 6H12l-1-6z M10 11h24l-5 6H15z',
 mammoth:'M3 7h38v11l-8 6H11l-8-6z M8 10h7v10H8zm10 0h8v10h-8zm11 0h7v10h-7z',
 atlas:'M5 4h34l-3 6-1 11-6 7H15l-6-6-1-12z M13 8h18l-2 14H15z M19 9v9m6-9v9',
 fallline:'M4 8h36l-9 5-5 11h-8l-5-11z M13 10h18l-7 5h-4z',
 redline:'M10 3h24l3 7-8 5-1 11H16l-1-11-8-5z M17 9h10l-3 14h-4z',
 ratchet:'M5 8h34l-3 14-5 3H13l-5-3z M11 8v12m5-12v16m6-16v16m6-16v16m5-16v12',
 shade:'M4 10l8-3h20l8 3-5 10H9z M12 13h20l-4 4H16z',
 reaper:'M7 10l14-5 13 3 3 10-7 5H11z M12 13l16-4 4 4-12 7h-8z',
 quickvalve:'M6 13h8V8h16v5h8v7h-8v4H14v-4H6z M18 10h8v12h-8z',
 airintake:'M4 10h36l-6 12H10z M11 13h22l-2 6H13z M17 14v4m5-4v4m5-4v4',
 submagazine:'M9 6h26v17H9z M13 10h6v10h-6zm12 0h6v10h-6z M16 6V3m12 3V3',
 altimeter:'M8 10l14-6 14 6v10l-14 5-14-5z M16 13h12v5H16z M22 8v4m0 6v4',
 impactguard:'M6 10l16-5 16 5v9l-16 6-16-6z M10 13l12 6 12-6 M10 16l12 6 12-6',
 quickcooler:'M6 8h32v14H6z M10 6v18m6-18v18m6-18v18m6-18v18m6-18v18',
 heatsink:'M8 8h28v15H8z M11 7h22v2H11zm0 5h22v2H11zm0 5h22v2H11z',
 jammer:'M8 14h28v7H8z M13 13V8m9 5V4m9 9V8 M15 18h14',
 gyro:'M11 8l11-4 11 4v13l-11 5-11-5z M16 12l6-3 6 3v6l-6 3-6-3z'
};
function picture34(id,slot){
 if(slot==='pilot'&&PILOT_PORTRAITS32[id])return `<img alt="" width="35" height="44" src="${PILOT_PORTRAITS32[id]}">`;
 const pic=EQUIP_PICTURES34[id];
 return pic?`<svg viewBox="0 0 44 30" aria-hidden="true"><path d="${pic}"/></svg>`:icon(id);
}
function detailFacts34(list){
 return `<dl class="specFacts34">${list.filter(([,v])=>!!v).map(([k,v])=>`<div><dt>${html(k)}</dt><dd>${html(v)}</dd></div>`).join('')}</dl>`;
}
const identify34=(kit,slot)=>getter(kit,slot);
export function mountKitEditor34({body,active,presets,initialSlot,inventory=null,onPreview=()=>{},onMode=()=>{},onConfirm=()=>{},onCancel=()=>{}}){
 const saved=makeKit(active);
 const state={kit:saved,activeSlot:null,mode:'overview',scope:'swap',notice:'',
  presets:Array.from({length:3},(_,i)=>presets?.[i]??null), basis:{}, positions:new Map()};
 const section=body.closest?.('section'),header=section?.querySelector('header'), headerNodes=header?Array.from(header.childNodes):[];
 const viewKey=()=>[state.mode,state.activeSlot,state.mode==='compare'?state.scope:''].join(':');
 const panel=()=>body.querySelector('.kitScroll34');
 const remember=()=>{const n=panel();if(n)state.positions.set(viewKey(),n.scrollTop);};
 const transition=(mode,focus)=>{remember();state.mode=mode;onMode(mode);paint(focus);};
 const preview=(orientation=null)=>onPreview(state.kit,{slot:state.mode==='overview'?'overview':state.activeSlot??'overview',orientation});
 const status34=slot=> identify34(saved,slot)!==identify34(state.kit,slot);
 const changes=()=>SLOT34.filter(status34);
 const fit=()=>fit33(state.kit);
 const inv=()=>inventory?.()??null;
 const canOwn=(kit=state.kit)=>!inv()||usable40(inv(),kit);
 const rows40=slot=>idRows34(slot).filter(id=>slot==='pilot'||!inv()||owned40(inv(),id));
 const canConfirm=()=>fit().valid&&canOwn();
 const currentBasis=()=>{
  const slot=state.activeSlot;
  return slot&&state.basis[slot]?patch30(state.kit,slot,state.basis[slot]):state.kit;
 };
 const activeName=()=>state.activeSlot?label34(identify34(state.kit,state.activeSlot)):'';
 const nav=()=>`<nav class="slotNav34" aria-label="カスタム部位">${SLOT34.map(slot=>`<button type="button" data-kit-slot34="${slot}" aria-pressed="${state.activeSlot===slot}">${NAV34[slot]}${status34(slot)?'<span aria-label="試着中"></span>':''}</button>`).join('')}</nav>`;
 const rail=slots=>`<div class="pitRail34">${slots.map(slot=>{const id=identify34(state.kit,slot),a=PILOT_LOOKS[id]??FRAME_LOOKS[id];return `<button type="button" data-kit-slot34="${slot}" style="--kitTone:${a?.color??'#b4dcbf'}">${picture34(id,slot)}<span><small>${NAV34[slot]}${status34(slot)?' · 試着中':''}</small><strong>${label34(id)}</strong></span></button>`;}).join('')}</div>`;
 const overview=()=>`<div class="pitBoard34">${rail(RAIL34[0])}<div class="pitStage34" aria-label="3D展示エリア"><span>27番ピット · ドラッグで回転</span></div>${rail(RAIL34[1])}</div>`;
 const cards=()=>{
  const s=state.activeSlot, a=identify34(saved,s), b=identify34(state.kit,s);
  return rows40(s).map(id=>{
   const look=PILOT_LOOKS[id]??FRAME_LOOKS[id], tag=id===a&&id===b?'装備中':id===b?'試着中':id===a?'保存済み':'';
   return `<button type="button" data-kit-choice34="${id}" style="--kitTone:${look?.color??'#568e85'}" aria-pressed="${id===b}">${picture34(id,s)}<span><strong>${label34(id)}</strong>${tag?`<small>${tag}</small>`:''}</span></button>`;
  }).join('');
 };
 const summary=()=>{
  const slot=state.activeSlot, id=identify34(state.kit,slot), now=fit(), was=fit33(currentBasis());
  const diffs=diff34(candidateStats33(was,slot),candidateStats33(now,slot))
   .concat(diff34(fittedStats33(was),fittedStats33(now))).filter((r,i,arr)=>arr.findIndex(x=>x.label===r.label)===i&&
    !['重量','装備の重量','総重量','積載上限'].includes(r.label));
  const role=describe(id)[0];
  return `<div class="pickSummary34"><div class="pickTitle34"><strong>${label34(id)}</strong><span>${html(role)}</span></div>
    ${diffs.length?`<div class="pickDelta34">${diffs.slice(0,2).map(r=>`<span class="${r.judgment==='不利'?'down34':''}">${html(r.label)} <b>${signs(r.diff)}${html(r.unit==='%'?'pt':r.unit)}</b></span>`).join('')}</div>`:''}
   </div>`;
 };
 const selection=()=>nav()+`<div class="pickWork34"><div class="pickPane34">${summary()}<div class="kitScroll34 pickCards34" aria-label="${names30[state.activeSlot]}の候補">${cards()}</div></div><div class="pickModel34" aria-label="選択中の3Dモデル"></div></div>`;
 const metrics34=(xs)=>`<div class="kitMetrics33">${xs.map(row=>metric33(row,true)).join('')}</div>`;
 const detail=()=>{
  const slot=state.activeSlot,id=identify34(state.kit,slot),h=fit(),p=PILOTS[id],c=CRAFT[id],a=PILOT_LOOKS[id], [role,action,weak]=describe(id);
  let bodyMarkup='';
  if(slot==='pilot'){
   const [trigger,effect,moment]=abilityHelp33(id);
   bodyMarkup=`<div><h3>${html(a.skill)}</h3>${detailFacts34([['発動条件',trigger],['効果',effect],['狙いどころ',moment]])}</div><div><h3>選手の性能</h3>${metrics34(candidateStats33(h,slot))}<h3>経歴</h3><p>${html(a.story)}${p.age&&!a.story.includes(p.age+'歳')?' ／ '+p.age+'歳':''}</p><button type="button" data-kit-love34>愛機で試す</button></div>`;
  }else if(slot==='frame'){
   bodyMarkup=`<div><h3>${html(c.system)}</h3>${detailFacts34([['固有能力',action],['走り方',role],['標準装備',c.gear.map(k=>GEAR[k].name).join(' ／ ')]])}<h3>機体単体の基礎値</h3>${metrics34(frameBaseStats33(h))}</div><div><h3>編成後の実数値</h3>${metrics34(fittedStats33(h))}</div>`;
  }else{
   bodyMarkup=`<div><h3>${slot==='main'?'射程・連射・発熱':slot==='sub'?'発射条件・効果':'装着時の性能'}</h3>${metrics34(candidateStats33(h,slot))}</div><div><h3>使い方と注意</h3>${detailFacts34([[slot==='sub'?'発射条件':'得意な場面',slot==='sub'?partCondition33(id):role],['効果',contextualTrade33(h,slot)??action],['注意点',weak]])}</div>`;
  }
  return `<div class="kitScroll34 reader34" tabindex="0" aria-label="詳細の本文"><h3 class="readerTitle34">${picture34(id,slot)}<span>${label34(id)}</span></h3><div class="readerGrid34">${bodyMarkup}</div>${identify34(currentBasis(),slot)!==id?'<button type="button" data-kit-revert34>この部位を交換前に戻す</button>':''}</div>`;
 };
 const comparison=()=>{
  const slot=state.activeSlot,h=fit(),base=state.scope==='all'?saved:currentBasis(),b=fit33(base);
  const a=state.scope==='all'?fittedStats33(b):candidateStats33(b,slot);
  const q=state.scope==='all'?fittedStats33(h):candidateStats33(h,slot);
  const stats=comparison33(a,q);
  for(const row of [...a,...q]){
   if(stats.some(x=>x.label===row.label&&x.unit===row.unit))continue;
   const l=a.find(x=>x.label===row.label&&x.unit===row.unit),r=q.find(x=>x.label===row.label&&x.unit===row.unit);
   stats.push({...row,from:l?.value,to:r?.value,judgment:'仕様差'});
  }
  const fitStats=state.scope==='swap'?diff34(fittedStats33(b),fittedStats33(h)).filter(row=>!stats.some(x=>x.label===row.label)):[];
  const table=(rows,label,left,right)=>`<table class="compareTable34"><caption>${html(label)}</caption><thead><tr><th scope="col">項目</th><th scope="col">${left}</th><th scope="col">${right}</th><th scope="col">差分</th></tr></thead><tbody>${rows.map(r=>`<tr data-judgment="${r.judgment}"><th scope="row">${html(r.label)}</th><td>${r.from==null?'—':html(unit33(r.from,r.unit))}</td><td>${r.to==null?'—':html(unit33(r.to,r.unit))}</td><td>${r.diff==null?'—':html(signs(r.diff)+(r.unit==='%'?'pt':r.unit?' '+r.unit:''))}<small>${r.judgment}</small></td></tr>`).join('')}</tbody></table>`;
  return `<div class="compareScopes34" aria-label="比較基準"><button type="button" data-kit-scope34="swap" aria-pressed="${state.scope==='swap'}">この部位の交換</button><button type="button" data-kit-scope34="all" aria-pressed="${state.scope==='all'}">保存済みからの総差分</button></div>
  <div class="kitScroll34 reader34" tabindex="0" aria-label="比較の本文">${state.scope==='all'&&changes().length?`<div class="compareChanged34">${changes().map(k=>`<span>${NAV34[k]}：${label34(getter(saved,k))} → ${label34(getter(state.kit,k))}</span>`).join('')}</div>`:''}
  ${table(stats,state.scope==='all'?'編成後の性能':'この部位を交換した場合',state.scope==='all'?'保存済み':label34(identify34(base,slot)),state.scope==='all'?'試着中':activeName())}
  ${fitStats.length?table(fitStats,'編成全体への影響','交換前','交換後'):''}</div>`;
 };
 const presetMarkup=()=>`<div class="kitScroll34 reader34" tabindex="0" aria-label="保存枠の一覧"><div class="presets26 presets34"><p>枠への保存は仮保存です。「編成を確定」で出走編成と一緒に反映します。</p>${state.presets.map((kit,i)=>`<article><label for="kitName34_${i}">SLOT 0${i+1} ／ ${kit?html(kit.name):'空き'}</label><div><input maxlength="20" id="kitName34_${i}" data-kit-name34="${i}" aria-label="保存枠 ${i+1} の名前" placeholder="編成名" value="${html(kit?.name??'')}"><button type="button" data-kit-save34="${i}"${canConfirm()?'':' disabled'}>${kit?'上書き':'保存'}</button><button type="button" data-kit-load34="${i}"${kit?'':' disabled'}>呼出</button></div></article>`).join('')}</div></div>`;
 function paint(focus){
  const h=fit(), mode=state.mode, reading=mode==='detail'||mode==='compare'||mode==='presets';
  const panelMarkup=mode==='pick'?selection():mode==='detail'?detail():mode==='compare'?comparison():mode==='presets'?presetMarkup():overview();
  body.classList.add('kitEditor34');
  if(section?.dataset)section.dataset.garagePane34=mode;
  if(header)header.innerHTML=`<h2 id="sheetTitle"><small>27 PIT / CUSTOM</small><strong>${mode==='overview'?'編成':mode==='pick'?names30[state.activeSlot]:mode==='detail'?'詳細':mode==='compare'?'性能比較':'保存枠'}</strong></h2>${reading||mode==='pick'?'<button type="button" data-kit-back34>戻る</button>':`<div class="kitTopActions34"><button type="button" data-kit-mode34="presets">保存枠</button><button type="button" data-kit-reset34>標準装備</button></div>`}`;
  body.innerHTML=panelMarkup+`<footer class="kitFoot34"><div class="load34" aria-live="polite" data-over="${!h.valid}"><span>積載 <strong>${h.gearMass} / ${h.payload} kg</strong></span>${h.valid?'':`<span><b>${h.over} kg</b> 超過</span>`}</div>
   <div class="pitActions34">${mode==='pick'?'<button type="button" data-kit-mode34="detail">詳細</button><button type="button" data-kit-mode34="compare">比較</button>':mode==='overview'?'<button type="button" data-kit-cancel34>キャンセル</button>':''}
   <button type="button" class="primary" data-kit-confirm34${canConfirm()?'':' disabled'}>${canConfirm()?'編成を確定':'確定不可'}</button></div></footer>`+(state.notice?`<p class="presetNote34" role="status">${html(state.notice)}</p>`:'');
  const n=panel();if(n)n.scrollTop=state.positions.get(viewKey())??0;
  if(focus)(body.querySelector(focus)??header?.querySelector(focus))?.focus?.({preventScroll:true});
 }
 function chooseSlot(slot){
  if(!SLOT34.includes(slot))return;
  remember();state.scope='swap';state.activeSlot=slot;state.mode='pick';
  state.basis[slot]??=identify34(state.kit,slot);
  onMode('pick');preview(LOC[slot][1]);paint(`[data-kit-choice34="${identify34(state.kit,slot)}"]`);
  const n=panel();if(n&&!state.positions.has(viewKey())){const x=body.querySelector(`[data-kit-choice34="${identify34(state.kit,slot)}"]`);if(x?.offsetTop>n.clientHeight-44)n.scrollTop=x.offsetTop;}
 }
 function goBack(){
  if(state.mode==='detail'||state.mode==='compare'){const old=state.mode;transition('pick',`[data-kit-mode34="${old}"]`);return;}
  if(state.mode==='presets'){transition('overview','[data-kit-mode34="presets"]');return;}
  if(state.mode==='pick'){
   const old=state.activeSlot;
   transition('overview',`[data-kit-slot34="${old}"]`);preview('front');
  }
 }
 const handler=e=>{
  const b=e.target.closest('button');if(!b||b.disabled||(!body.contains(b)&&!header?.contains(b)))return;
  const a=b.dataset;state.notice='';
  if(a.kitSlot34)return chooseSlot(a.kitSlot34);
  if(a.kitChoice34&&rows40(state.activeSlot).includes(a.kitChoice34)){
   remember();state.kit=patch30(state.kit,state.activeSlot,a.kitChoice34);
   if(state.activeSlot==='frame'&&inv()&&CRAFT[a.kitChoice34]?.stage40)state.kit={...state.kit,gear:ownedDefaults40(inv(),a.kitChoice34)};preview();paint(`[data-kit-choice34="${a.kitChoice34}"]`);return;
  }
  if(a.kitMode34)return transition(a.kitMode34,a.kitMode34==='compare'?`[data-kit-scope34="${state.scope}"]`:'.kitScroll34');
  if(a.kitScope34){remember();state.scope=a.kitScope34;paint(`[data-kit-scope34="${state.scope}"]`);return;}
  if(a.kitSave34!==undefined&&canConfirm()){
   const i=Number(a.kitSave34), name=body.querySelector(`[data-kit-name34="${i}"]`)?.value.trim()||'編成 '+(i+1);
   const next=saveKitPreset(state.presets,i,name,state.kit);
   if(next){remember();state.presets=next;state.notice='枠 '+(i+1)+' に仮保存しました。';paint(`[data-kit-save34="${i}"]`);}
   return;
  }
  if(a.kitLoad34!==undefined&&state.presets[+a.kitLoad34]){
   const candidate=makeKit(state.presets[+a.kitLoad34]);if(!fit33(candidate).valid||!canOwn(candidate))return;
   state.kit=candidate;state.basis={};transition('overview');preview('front');return;
  }
  if(b.hasAttribute('data-kit-love34')){
   const pilot=state.kit.pilotId,frame=PILOT_LOOKS[pilot]?.familyFrame;if(!frame)return;
   state.kit=makeKit({pilotId:pilot,packId:frame,gear:defaultGear(frame)});state.basis={};chooseSlot('frame');return;
  }
  if(b.hasAttribute('data-kit-revert34')){state.kit=currentBasis();transition('pick');preview();return;}
  if(b.hasAttribute('data-kit-reset34')){state.kit=restoreDefaultGear(state.kit);if(inv()&&!canOwn())state.kit={...state.kit,gear:ownedDefaults40(inv(),state.kit.packId)};state.basis={};preview();paint('[data-kit-reset34]');return;}
  if(b.hasAttribute('data-kit-back34'))return goBack();
  if(b.hasAttribute('data-kit-cancel34'))return onCancel();
  if(b.hasAttribute('data-kit-confirm34')&&canConfirm())return onConfirm(state.kit,state.presets);
 };
 body.addEventListener('click',handler);header?.addEventListener('click',handler);
 if(SLOT34.includes(initialSlot))chooseSlot(initialSlot);else{onMode('overview');preview('front');paint();}
 const destroy=()=>{body.removeEventListener('click',handler);header?.removeEventListener('click',handler);body.classList.remove('kitEditor34');if(section?.dataset)delete section.dataset.garagePane34;if(header)header.replaceChildren(...headerNodes);};
 return Object.assign(destroy,{destroy,getDraft:()=>state.kit,getMode:()=>state.mode});
}

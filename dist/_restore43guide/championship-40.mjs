import {CRAFT,GEAR,PILOTS,SLOT_KEYS,GEAR_SLOTS,getLoadout,defaultGear} from './loadouts-25.mjs';
export const GP40=Object.freeze({id:'skyline-01',name:'BIRD STRIKE グランプリ',courses:Object.freeze(['bayfront','quarry','lumina','storm']),count:8,laps:2,points:Object.freeze([12,9,7,5,4,3,2,1]),reward:'peacock'});
export const PRIZES40=Object.freeze([400,340,290,240,200,160,130,100]);
const ORIGINAL_STORE40=Object.freeze({
 crane:[1300,450,400,320,230],shrike:[1200,410,420,300,210],hornbill:[1400,500,470,380,250],frigate:[1350,370,430,360,230]
});
const priceOfPart42=id=>GEAR[id]?.price??0;
export const STORE40=Object.freeze({...ORIGINAL_STORE40,...Object.fromEntries(Object.entries(CRAFT).filter(([,f])=>f.stage42||f.stage441).map(([id,f])=>[id,[f.price,...f.gear.map(priceOfPart42)]]))});
const EXTRA=new Set([...Object.keys(STORE40),GP40.reward]);
const OLD_FRAMES=()=>Object.keys(CRAFT).filter(id=>!EXTRA.has(id));
const OLD_PARTS=()=>[...new Set(OLD_FRAMES().flatMap(id=>CRAFT[id].gear))];
export const owned40=(s,id)=>s.frames.includes(id)||s.parts.includes(id);
export const first40=()=>({v:1,cr:600,frames:OLD_FRAMES(),parts:OLD_PARTS(),wins:0,trophy:false,serial:0,gp:null,free:{}});
const cp=x=>JSON.parse(JSON.stringify(x));
export const usable40=(s,k)=>!!(k&&PILOTS[k.pilotId]&&CRAFT[k.packId]&&s.frames.includes(k.packId)
 &&SLOT_KEYS.every(slot=>GEAR_SLOTS[slot].includes(k.gear?.[slot])&&s.parts.includes(k.gear[slot]))&&getLoadout(k.pilotId,k.packId,k.gear).valid);
export function ownedDefaults40(s,frame){
 const defaults=defaultGear(frame), owned=slot=>s.parts.filter(id=>GEAR_SLOTS[slot].includes(id)).sort((a,b)=>GEAR[a].mass-GEAR[b].mass);
 const g=Object.fromEntries(SLOT_KEYS.map(slot=>[slot,s.parts.includes(defaults[slot])?defaults[slot]:[...GEAR_SLOTS[slot]].find(id=>s.parts.includes(id)&&!GEAR[id].price)??owned(slot)[0]]));
 if(!getLoadout('axel',frame,g).valid)return Object.fromEntries(SLOT_KEYS.map(slot=>[slot,owned(slot)[0]]));
 return g;
}
export function offer40(s,frame,slot='frame'){
 const f=CRAFT[frame],p=STORE40[frame];if(!f||!p)return null;
 const ids=[frame,...f.gear], ix=1+SLOT_KEYS.indexOf(slot);
 if(slot!=='frame'&&slot!=='set'&&ix===0)return null;
 const rows=(slot==='set'||(f.stage441&&slot==='frame')?[0,1,2,3,4]:[ix]).map(i=>({id:ids[i],frame:i===0,price:p[i],owned:owned40(s,ids[i])})).filter(row=>(f.stage441&&(slot==='frame'||slot==='set'))||row.owned||row.price>0);
 const cost=rows.reduce((n,r)=>n+(r.owned?0:r.price),0);
 return {rows,cost,affordable:cost>0&&s.cr>=cost};
}
export function buy40(s,frame,slot){
 const q=offer40(s,frame,slot);if(!q)return {error:'商品が見つかりません。'};
 if(!q.cost)return {error:'すでに所持しています。'};
 if(!q.affordable)return {error:'CRが不足しています。'};
 for(const row of q.rows)if(!row.owned)s[row.frame?'frames':'parts'].push(row.id);
 s.cr-=q.cost;
 return {cost:q.cost,items:q.rows.filter(r=>!r.owned).map(r=>r.id)};
}
export function ladder40(results,ids=Array.from({length:8},(_,i)=>i)){
 const rows=ids.map(id=>{
  const legs=results.map(leg=>leg.find(r=>r.id===id)), finishes=legs.map(x=>x?.rank??null);
  const each=finishes.map(r=>GP40.points[r-1]??0),score=each.reduce((a,b)=>a+b,0);
  const places=GP40.points.map((_,i)=>finishes.filter(r=>r===i+1).length);
  return {id,each,score,places,last:finishes.at(-1)??GP40.count+1};
 });
 return rows.sort((a,b)=>b.score-a.score||a.places.reduce((n,v,i)=>n||b.places[i]-v,0)||a.last-b.last||a.id-b.id).map((row,i)=>({...row,rank:i+1}));
}
export function reserve40(s,kind){
 if(kind!=='free')return {error:'無効なレースです。'};
 const id=++s.serial, time=Date.now();s.free??={};
 for(const [old,at] of Object.entries(s.free))if(Number.isFinite(at)&&time-at>86400000)delete s.free[old];
 s.free[id]=time;
 return {id};
}
export function freePrize40(s,id,rank){
 if(!s.free?.[id])return {duplicate:true};
 delete s.free[id];const cr=PRIZES40[rank-1]??0;s.cr+=cr;return {cr};
}
export function begin40(s,kit,roster,seed){
 if(s.gp&&!s.gp.final)return {error:'進行中の大会があります。'};
 if(!usable40(s,kit)||!Array.isArray(roster)||roster.length!==GP40.count)return {error:'編成を確認してください。'};
 const id=++s.serial;
 s.gp={id,series:GP40.id,kit:cp(kit),roster:cp(roster),seed,results:[],awards:[],stage:0,final:null,celebrationSeen:false};
 return {id};
}
export function settle40(s,id,leg,rows){
 const gp=s.gp;
 if(!gp||gp.id!==id||gp.results.length!==leg||gp.stage!==leg||leg>=GP40.courses.length||gp.final)return {duplicate:true};
 if(rows.length!==GP40.count||new Set(rows.map(r=>r.id)).size!==GP40.count||
 rows.some(r=>!Number.isInteger(r.id)||r.id<0||r.id>=GP40.count||!['finished','dnf'].includes(r.status)))return {error:'まだ全選手の結果が確定していません。'};
 const finishes=rows.filter(r=>r.status==='finished'),places=finishes.map(r=>r.rank).sort((a,b)=>a-b);
 if(finishes.some(r=>!Number.isFinite(r.time)||r.time<=0)||places.some((v,i)=>v!==i+1))return {error:'着順が不正です。'};
 gp.results.push(rows.map(({id,rank,time,status,pilotId,name,number})=>({id,rank:status==='finished'?rank:null,time:status==='finished'?time:null,status,pilotId,name,number})));
 const player=gp.results.at(-1).find(r=>r.id===0), cr=PRIZES40[player.rank-1]??0;s.cr+=cr;gp.awards.push(cr);
 if(gp.results.length===GP40.courses.length){
  const rank=ladder40(gp.results).find(x=>x.id===0).rank,bonus=[1200,800,550][rank-1]??250, first=rank===1&&!s.trophy;
  if(rank===1){
   s.trophy=true;s.wins++;
   if(first){
    if(!s.frames.includes(GP40.reward))s.frames.push(GP40.reward);
    for(const part of CRAFT[GP40.reward].gear)if(!s.parts.includes(part))s.parts.push(part);
   }
  }
  s.cr+=bonus;gp.final={rank,bonus,first};
 }
 return {cr,final:gp.final};
}
export function nextLeg40(s,id,stage){
 const gp=s.gp;
 if(!gp||gp.id!==id||gp.stage!==stage||gp.final||gp.results.length!==stage+1)return {error:'次戦にはまだ進めません。'};
 gp.stage++;return {stage:gp.stage};
}
// One IndexedDB read/write transaction per purchase or result; concurrent tabs serialize on the same store.
export function profileStore40(idb=globalThis.indexedDB){
 let db;
 const connect=()=>db??=new Promise((resolve,reject)=>{
  if(!idb)return reject(new Error('ストレージが利用できません。'));
  const request=idb.open('bird-strike-career-40',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('game');
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>{db=null;reject(request.error)};
 });
 async function update(reducer=()=>({})){
  const conn=await connect();
  return new Promise((resolve,reject)=>{
   const tx=conn.transaction('game','readwrite'), bucket=tx.objectStore('game'), query=bucket.get('career');let out;
   tx.oncomplete=()=>resolve(out);
   tx.onabort=()=>reject(tx.error??new Error('保存できませんでした。'));
   query.onsuccess=()=>{
    try{
     const s=query.result??first40(), data=reducer(s)??{};
     if(!data.error)bucket.put(s,'career');
     out={state:s,...data};
    }catch{tx.abort();}
   };
  });
 }
 return {update};
}

import {normalizeGear, defaultGear,getLoadout} from './loadouts-25.mjs';

export const KIT_PRESET_COUNT=3;
const kitName=(name,fallback)=>Array.from(String(typeof name==='string'?name.trim():'').replace(/[\u0000-\u001f\u007f]/g,'')).slice(0,24).join('')||fallback;

export function makeKit(raw={}){
 const load=getLoadout(raw?.pilotId,raw?.packId??raw?.craftId);
 return {pilotId:load.pilotId,packId:load.packId,gear:{...normalizeGear(raw?.gear??raw?.gearChoices,load.packId)}};
}
export function restoreDefaultGear(kit){
 const base=makeKit(kit);
 return {...base,gear:{...defaultGear(base.packId)}};
}
export function changeKit(kit,patch){
 const base=makeKit(kit);
 return makeKit({...base,...patch,gear:{...base.gear,...patch?.gear}});
}
export const kitLoadout=kit=>getLoadout(kit?.pilotId,kit?.packId??kit?.craftId,kit?.gear??kit?.gearChoices);
export function normalizeKitSave(raw={}){
 const data=raw?.kitSave??raw;
 let active=makeKit(data?.active??data);
 if(!kitLoadout(active).valid)active=restoreDefaultGear(active);
 const presets=Array.from({length:KIT_PRESET_COUNT},(_,i)=>{
  const entry=data?.presets?.[i];
  if(!entry||typeof entry!=='object')return null;
  const kit=makeKit(entry.kit??entry);
  return kitLoadout(kit).valid?{...kit,name:kitName(entry.name,'セット '+(i+1))}:null;
 });
 return {active,presets};
}
// Returns a replacement array only; never mutates the draft or saved rows.
export function saveKitPreset(presets,index,name,kit){
 if(!Number.isInteger(index)||index<0||index>=KIT_PRESET_COUNT||!kitLoadout(kit).valid)return null;
 const next=normalizeKitSave({presets}).presets;
 next[index]={...makeKit(kit),name:kitName(name,'セット '+(index+1))};
 return next;
}
export function commitKitDraft(saved,draft){
 if(!kitLoadout(draft).valid)return null;
 const base=normalizeKitSave(saved);
 return {...base,active:makeKit(draft)};
}

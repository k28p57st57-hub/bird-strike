// Flight controls claim an individual pointer on down, never on synthetic click.
// Key/assistive clicks are separate and intentionally do not depend on focus
// or a PointerEvent constructor (older Safari exposes native clicks as MouseEvent).
export function flightPointers33(target, enabled){
 const active=new Map(), roles=new Set();
 function remove(e,cancel=false){
  const p=active.get(e.pointerId);if(!p)return;
  active.delete(e.pointerId);roles.delete(p.role);
  p.end?.(e,cancel);
 }
 const options={capture:true};
 target.addEventListener('pointermove',e=>active.get(e.pointerId)?.move?.(e),options);
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
  target.addEventListener(type,e=>remove(e,type!=='pointerup'),options);
 }
 return {
  has:id=>active.has(id),
  bind(el,role,{down,move,end,available=()=>true,click}={}){
   el.addEventListener('pointerdown',e=>{
    if(!enabled()||!available()||el.disabled||e.button!==0||active.has(e.pointerId)||roles.has(role))return;
    e.preventDefault();active.set(e.pointerId,{role,el,move,end});roles.add(role);
    try{el.setPointerCapture(e.pointerId)}catch{}
    down?.(e);
   });
   // Confirm this was a keyboard or accessibility activation and not the
   // delayed mouse-style click some browsers send after a touch.
   if(click){
    // A focused action must receive native Space/Enter rather than the
    // global Space shortcut for the main weapon.
    el.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter')e.stopPropagation();});
    el.addEventListener('click',e=>{
     if(e.detail===0&&!e.pointerType&&enabled()&&available()&&!el.disabled){
      e.preventDefault();click();
     }
    });
   }
  },
  clear(){
   for(const [id,p] of active){
    active.delete(id);roles.delete(p.role);
    p.end?.({pointerId:id},true);
    try{if(p.el.hasPointerCapture?.(id))p.el.releasePointerCapture(id)}catch{}
   }
  }
 };
}

// These messages describe real gates rather than introducing a new heat lock.
// Main weapon heat is independent of sub cooldown; it must not prevent a ready sub.
export function subAttempt33(r,p,solo){
 if(solo){
  if(solo.mode!=='flight')return {kind:'wait',text:'離陸待ち'};
  if(solo.subCooldown>.001)return cooldown(solo.subCooldown);
  const ready=solo.subReady??solo.locked;
  return ready?accepted:{kind:'lock',text:'捕捉不足'};
 }
 if(r?.phase!=='race'||!r.combat?.active||!p?.combat)return {kind:'wait',text:'開始待ち'};
 if(p.finishTime!=null||p.combat.ejectUntil>r.elapsed)return {kind:'wait',text:'再接続待ち'};
 const c=p.combat, remaining=(c.subReadyAt??0)-r.elapsed;
 if(remaining>.001)return cooldown(remaining);
 if(c.subReady??(c.subTarget!=null))return accepted;
 return {kind:'lock',text:c.subKind==='pulse'?'範囲外':c.subKind==='mine'?'設置不可':c.subTarget==null?'捕捉不足':'捕捉中'};
}
const accepted={kind:'queued',text:'入力受付'};
const cooldown=t=>({kind:'cooldown',text:'装填 '+(Math.ceil(t*10)/10).toFixed(1)+'秒'});

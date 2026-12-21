// View preferences and input roles only. This module does not know the race simulator.
const c=(n,a,b)=>Math.max(a,Math.min(b,n));
export const CAMERA_RANGES=Object.freeze({radius:[.62,1.75],height:[-.8,3],tilt:[6,30],fov:[39,65],smooth:[5,22],screenX:[.38,.62],screenY:[.53,.69],bank:[0,.16]});
export const CAMERA_PRESETS=Object.freeze([
 Object.freeze({name:'近距離',radius:.80,height:-.12,tilt:14,fov:49,smooth:12.1,screenX:.50,screenY:.60,bank:.08}),
 Object.freeze({name:'標準',radius:1,height:.34,tilt:16,fov:50,smooth:12.1,screenX:.50,screenY:.62,bank:.05}),
 Object.freeze({name:'遠距離',radius:1.35,height:.82,tilt:16,fov:51,smooth:12.1,screenX:.50,screenY:.63,bank:.05}),
 Object.freeze({name:'俯瞰',radius:1.42,height:2.20,tilt:24,fov:53,smooth:10.5,screenX:.50,screenY:.64,bank:.035}),
]);
export function normalizeCamera(src={},fallback=CAMERA_PRESETS[1]){
 const out={};
 for(const k of Object.keys(CAMERA_RANGES)){
  const safe=Number.isFinite(src?.[k])?src[k]:Number.isFinite(fallback?.[k])?fallback[k]:CAMERA_PRESETS[1][k];
  out[k]=c(safe,...CAMERA_RANGES[k]);
 }
 return out;
}
export function cameraPresetName(k){
 const idx=CAMERA_PRESETS.findIndex(s=>Object.keys(CAMERA_RANGES).every(p=>Math.abs(k[p]-s[p])<.0001));
 return idx<0?'カスタム':CAMERA_PRESETS[idx].name;
}
export function loadCameraDeck(saved={}){
 const base=normalizeCamera(saved.cameraBase);
 const slots=[normalizeCamera(saved.cameraSlots?.[0]??base),normalizeCamera(saved.cameraSlots?.[1]??CAMERA_PRESETS[3])];
 const active=saved.cameraSlot===1?1:0;
 const live=normalizeCamera(saved.cameraLive,slots[active]);
 return {slots,active,live};
}
export function cameraPointers(){
 const fingers=new Map();let priorTap=null,prevSpan=null;
 const span=()=>{if(fingers.size!==2)return null;const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
 function move(id,x,y,t){
  const a=fingers.get(id);if(!a)return null;
  const dx=x-a.x,dy=y-a.y,ox=x-a.ax,oy=y-a.ay,old=prevSpan;
  a.x=x;a.y=y;
  if(fingers.size===2){
   prevSpan=span();
   if(old>8&&prevSpan>8)return {kind:'pinch',factor:c(old/prevSpan,.7,1.4)};
   return null;
  }
  if(a.skip)return null;
  if(!a.drag){
   const dist=Math.hypot(ox,oy),strongVertical=Math.abs(oy)>Math.abs(ox)*1.15;
   if(dist<8||(!strongVertical&&dist<112&&t-a.time<165&&!a.mouse))return null;
   a.drag=true;priorTap=null;return {kind:'drag',dx:ox,dy:oy};
  }
  return {kind:'drag',dx,dy};
 }
 return {
  start(id,x,y,time,allowed=true,mouse=false){
   if(!allowed||fingers.size>=2||fingers.has(id))return false;
   fingers.set(id,{x,y,ax:x,ay:y,time,drag:false,skip:false,mouse});
   if(fingers.size===2){prevSpan=span();for(const a of fingers.values())a.skip=true;priorTap=null;}
   return true;
  },
  move,
  end(id,x,y,t){
   const a=fingers.get(id);if(!a)return null;
   fingers.delete(id);prevSpan=null;
   if(a.skip||a.drag){priorTap=null;return {kind:'release',save:true};}
   const dx=x-a.ax,dy=y-a.ay,ms=t-a.time;
   if(Math.abs(dx)>=40&&Math.abs(dx)>1.2*Math.abs(dy)&&ms<=300&&!a.mouse){priorTap=null;return {kind:'peek',sign:Math.sign(dx)};}
   if(Math.hypot(dx,dy)<=12&&ms<=290){
    if(priorTap&&t-priorTap.t<=290&&Math.hypot(x-priorTap.x,y-priorTap.y)<=34){priorTap=null;return {kind:'base'};}
    priorTap={x,y,t};
   }else priorTap=null;
   return {kind:'release',save:false};
  },
  cancel(id){const ok=fingers.delete(id);if(ok){prevSpan=null;priorTap=null;}return ok;},
  clear(){fingers.clear();prevSpan=priorTap=null;},
  has:id=>fingers.has(id),size:()=>fingers.size
 };
}

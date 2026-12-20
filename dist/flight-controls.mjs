// Presentation controls; no fly-by-wire or state/physics here.
export const VIEW_LABELS=Object.freeze(['近距離','標準','遠距離']);
export const ASSIST_LABELS=Object.freeze({standard:'標準',strong:'強',light:'弱',off:'切'});
export const ASSIST_ORDER=Object.freeze(['standard','strong','light','off']);
export const GESTURE=Object.freeze({distance:40,within:300,axis:1.22,tapDistance:12,doubleTapWithin:290,doubleTapGap:34,peekMs:700});
export function normalizeAssist(saved={}){
 if(Object.hasOwn(ASSIST_LABELS,saved?.assistMode))return saved.assistMode;
 if(typeof saved?.raceAssist==='boolean')return saved.raceAssist?'strong':'off';
 // Keep previous choices; new pilots start with a boundary and grade safety net.
 return 'standard';
}
export function nextAssist(mode){return ASSIST_ORDER[(ASSIST_ORDER.indexOf(mode)+1)%ASSIST_ORDER.length];}
export function gestureFinish(start,end){
 const ms=end.t-start.t,dx=end.x-start.x,dy=end.y-start.y,ax=Math.abs(dx),ay=Math.abs(dy);
 if(ms<0||ms>GESTURE.within)return null;
 if(ay>=GESTURE.distance&&ay>ax*GESTURE.axis)return dy<0?'farther':'nearer';
 if(ax>=GESTURE.distance&&ax>ay*GESTURE.axis)return dx<0?'left':'right';
 if(Math.hypot(dx,dy)<=GESTURE.tapDistance)return 'tap';
 return null;
}
export const inViewArea=(x,y,w,h)=>x>=w*.16&&x<=w*.84&&y>=Math.max(54,h*.16)&&y<=h*.86;
export function makeViewGesture(){
 let held=null,firstTap=null;
 return {
  start(id,x,y,t,ok){if(!ok||held)return false;held={id,x,y,t};return true;},
  cancel(id){if(held?.id===id)held=null;},
  clear(){held=firstTap=null;},
  end(id,x,y,t){
   if(held?.id!==id)return null;
   const action=gestureFinish(held,{x,y,t});held=null;
   if(action==='tap'){
    if(firstTap&&t-firstTap.t<=GESTURE.doubleTapWithin&&Math.hypot(x-firstTap.x,y-firstTap.y)<=GESTURE.doubleTapGap){firstTap=null;return 'reset';}
    firstTap={x,y,t};return null;
   }
   firstTap=null;return action;
  }
 };
}

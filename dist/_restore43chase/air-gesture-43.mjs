// A pointer owns one request, including a rejected request. Neither release
// nor a synthetic click can turn an already classified flick into a roll.
export function airGesture43({dispatch,preview=()=>{},now=()=>performance.now()}){
 let active;
 const clear=()=>{active=null;preview('');};
 function point(e){
  const a=active;if(!a||e.pointerId!==a.id||!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return null;
  const dx=e.clientX-a.x,dy=e.clientY-a.y;
  a.travel=Math.max(a.travel,Math.hypot(dx,dy));
  return {dx,dy,t:Math.max(0,now()-a.start)};
 }
 function move(e){
  const p=point(e),a=active;if(!p||a.used)return;
  const {dx,dy,t}=p;
  const horizontal=Math.abs(dx)>Math.abs(dy)*1.33;
  if(Math.abs(dy)>=a.min&&!horizontal)a.vertical=true;
  preview(!a.vertical&&horizontal&&Math.abs(dx)>9&&t<=300?(dx<0?'left':'right'):'');
  if(a.vertical||t>300||!horizontal||Math.abs(dx)<a.min)return;
  a.used=true;dispatch(dx<0?'slide-left':'slide-right',e);
 }
 return {
  down(e,width=61){active={id:e.pointerId,x:e.clientX,y:e.clientY,start:now(),travel:0,min:Math.max(18,Math.min(25,width*.32)),used:false,vertical:false};preview('held');},
  move,
  end(e,cancel=false){
   const a=active;if(!a||e.pointerId!==a.id)return;
   if(!cancel){move(e);if(!a.used&&!a.vertical&&a.travel<=10&&now()-a.start<=255)dispatch('roll',e);}
   clear();
  },
  clear
 };
}

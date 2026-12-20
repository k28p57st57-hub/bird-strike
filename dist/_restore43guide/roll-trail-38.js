import * as T from './vendor/three.module.js';

// A short history of actual rendered wing motion, never a collision proxy.
export function buildRollTrail38(parent){
 const cap=9,points=new Float32Array(cap*6),vertices=new Float32Array((cap-1)*12);
 const geo=new T.BufferGeometry(),mat=new T.LineBasicMaterial({color:0xe2fcff,transparent:true,opacity:.64,depthWrite:false});
 geo.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage));
 const line=new T.LineSegments(geo,mat);line.frustumCulled=false;line.visible=false;parent.add(line);
 let n=0,clock=0,inMotion=false,next=0,fade=0;
 function reset(){n=0;clock=0;inMotion=false;next=0;fade=0;line.visible=false;}
 function draw(dt,p,on,{light=false,clear=false,span=1}={}){
  if(clear){reset();return;}
  clock+=dt;
  if(on&&(!inMotion||clock>=next)){
   if(!inMotion)n=0;
   if(n===cap){points.copyWithin(0,6);n--;}
   const roll=p.roll??0,rx=Math.cos(p.yaw),rz=Math.sin(p.yaw),h=Math.cos(roll)*span,v=Math.sin(roll)*span,onWing=.95,bx=p.x-.48*Math.sin(p.yaw),bz=p.z+.48*Math.cos(p.yaw);
   const i=n++*6;points.set([bx-rx*h,p.y+onWing+v,bz-rz*h,bx+rx*h,p.y+onWing-v,bz+rz*h],i);
   next=clock+(light?.070:.044);fade=.23;
  }else if(!on)fade-=dt;
  inMotion=on;
  const visible=n>1&&fade>0;line.visible=visible;
  if(!visible)return;
  let out=0;
  for(let j=Math.max(1,n-(light?5:8));j<n;j++)for(let hand=0;hand<2;hand++){
   const a=(j-1)*6+hand*3,b=a+6;
   for(let k=0;k<3;k++){vertices[out+k]=points[a+k];vertices[out+3+k]=points[b+k];}
   out+=6;
  }
  geo.setDrawRange(0,out/3);geo.attributes.position.needsUpdate=true;mat.opacity=.65*Math.min(1,fade/.23);
 }
 return {draw,reset,line};
}

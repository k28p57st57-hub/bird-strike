import * as T from './vendor/three.module.js';

// Small reusable ribbons in world space, centered on the currently
// rendered pack and vented opposite to the actual horizontal motion.
export function airEffects43(group){
 const buf=new Float32Array(48),geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(buf,3).setUsage(T.DynamicDrawUsage));
 const mat=new T.LineBasicMaterial({color:0x9cffe7,transparent:true,opacity:0,depthWrite:false});
 const lines=new T.LineSegments(geo,mat);lines.visible=false;lines.frustumCulled=false;group.add(lines);
 function clear(){lines.visible=false;}
 function draw(p,s,{light=false,clear:blank=false,mass=100}={}){
  const q=s.slideDuration43??0;
  if(blank||q<=0){clear();return;}
  const time=Math.max(0,Math.min(1,1-q/(s.slideSpan43||.30)));
  const d=s.slideSign43??1, yaw=p.yaw, ux=s.airX43??Math.cos(yaw)*d,uz=s.airZ43??Math.sin(yaw)*d,fx=Math.sin(yaw),fz=-Math.cos(yaw);
  const pulse=Math.sin(Math.PI*Math.min(1,(time+.10)*.91))*(1-.64*time), scale=Math.max(.65,Math.min(1.25,mass/105));
  const count=light?3:8; lines.visible=true;mat.opacity=.90*pulse;
  for(let i=0;i<count;i++){
   const tier=i%4,t=Math.floor(i/4), aft=.27+t*.46+.07*tier, start=.34+.10*tier, len=(1.35+.41*tier)*pulse*scale;
   const x=p.x-ux*start-fx*aft,y=p.y+.81+.07*tier,z=p.z-uz*start-fz*aft;
   buf.set([x,y,z,x-ux*len-fx*.42,y-.048*(tier+1),z-uz*len-fz*.42],i*6);
  }
  geo.setDrawRange(0,count*2);geo.attributes.position.needsUpdate=true;
 }
 return {draw,clear};
}

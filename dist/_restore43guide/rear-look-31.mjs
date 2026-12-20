// One pointer owns the rear glance. Gesture state never reads or mutates flight inputs.
export function rearHold31(onChange=()=>{}){
 let owner=null;
 return {
  get active(){return owner!==null;},
  begin(id){if(id==null||owner!==null)return false;owner=id;onChange(true);return true;},
  end(id){if(owner!==id||owner===null)return false;owner=null;onChange(false);return true;},
  clear(){if(owner===null)return false;owner=null;onChange(false);return true;}
 };
}
export function rearPose31(p){
 const yaw=Number.isFinite(p.yaw)?p.yaw:0;
 const pitch=Math.max(-1.48,Math.min(1.48,Number.isFinite(p.velocityPitch)?p.velocityPitch:0));
 const forward=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];
 const eye=[p.x-forward[0]*1.4,p.y+1.8-forward[1]*1.4,p.z-forward[2]*1.4];
 return {eye,look:eye.map((v,i)=>v-20*forward[i])};
}

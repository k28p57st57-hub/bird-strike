// Track sustained frame pressure; a transient shot, camera swap or resize
// must never flip detail every frame. This cannot change game/input timing.
export function makeRaceRenderBudget34(){
 let active=false, sum=0,frames=0,late=0,low=0,high=0;
 return {get active(){return active;},reset(){
  const changed=active;active=false;sum=frames=late=low=high=0;return changed;
 }, push(ms){
  if(!Number.isFinite(ms)||ms<=0||ms>180)return false;
  sum+=ms;frames++;late+=+(ms>34);
  if(sum<560)return false;
  const strain=late/frames;
  if(strain>=.25){low++;high=0;}else if(strain<.105&&sum/frames<26){high++;low=0;}else{low=0;high=0;}
  sum=frames=late=0;
  if(!active&&low>=2){active=true;high=0;return true;}
  if(active&&high>=7){active=false;low=0;return true;}
  return false;
 }};
}

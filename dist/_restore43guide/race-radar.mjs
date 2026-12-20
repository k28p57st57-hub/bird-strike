// Read-only presentation for the arcade race. All distances are game units.
export const RADAR_RANGE=30;
const clip=(v,min,max)=>Math.max(min,Math.min(max,v)),real=(v,d=0)=>Number.isFinite(v)?v:d;
const pose=p=>p.flight??p,x=p=>real(p.x),y=p=>real(p.y),z=p=>real(p.z);
const radians=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const at=(a,r)=>[Math.sin(a)*r,-Math.cos(a)*r];
export function radarTracker(){
 const previous=new Map(),bands=new Map();let previousTime=-1;
 function reset(){previous.clear();bands.clear();previousTime=-1;}
 function update(r,view={}){
  const own=r?.pilots?.[0], t=r?.elapsed??0,live=r?.phase==='race'&&!(own?.combat?.ejectUntil>t);
  if(!own||!live){reset();return {pips:[],warning:null,fan:null};}
  if(t<previousTime)reset();
  const s=pose(own),heading=real(s.yaw),sn=Math.sin(heading),cs=Math.cos(heading),dt=t-previousTime;
  const shift=(point)=>{const dx=x(point)-x(s),dz=z(point)-z(s);return {right:dx*cs+dz*sn,ahead:dx*sn-dz*cs,height:y(point)-y(s),dx,dz};};
  const out=[];
  for(const o of r.pilots.slice(1)){
   const id=o.id??o.index; if(o.finishTime!=null||o.combat?.ejectUntil>t){bands.delete(id);previous.delete(id);continue;}
   const m=shift(pose(o)),d=Math.hypot(m.right,m.ahead),old=previous.get(id);
   let altitude=bands.get(id)??0;
   if(m.height>3.4)altitude=1;else if(m.height< -3.4)altitude=-1;else if(Math.abs(m.height)<2.15)altitude=0;
   bands.set(id,altitude);
   let closing=false;
   if(old&&dt>.015&&dt<.28&&d>2&&d<16){
    const vx=(m.dx-old.dx)/dt,vz=(m.dz-old.dz)/dt,vy=(m.height-old.height)/dt,a=vx*vx+vz*vz+vy*vy;
    if(a>3&&a<8500){const until=-(vx*m.dx+vz*m.dz+vy*m.height)/a;closing=until>.04&&until<.82&&Math.hypot(m.dx+vx*until,m.dz+vz*until,m.height+vy*until)<4.2;}
   }
   if(dt>.014||!old)previous.set(id,m);
   if(d>RADAR_RANGE||o.combat?.stealth32&&d>7){if(o.combat?.stealth32){previous.delete(id);bands.delete(id);}continue;}
   let u=m.right/RADAR_RANGE*42,v=-m.ahead/RADAR_RANGE*42;
   if(Math.hypot(u,v)<8.4){
    if(d>.2){const k=8.5/Math.max(.1,Math.hypot(u,v));u*=k;v*=k;}
    else{const a=id*2.39996;u=8.5*Math.cos(a);v=8.5*Math.sin(a);}
   }
   out.push({id,number:o.number??id,altitude,closing,d,x:u,y:v,height:m.height,side:m.right< -1?'左':m.right>1?'右':'',front:m.ahead< -1?'後方':m.ahead>1?'前方':'横'});
  }
  // Preserve every mark. Spread overlaps in stable pilot order and constrain to the same radar circle.
  for(let k=0;k<7;k++){
   for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++){
    let a=out[i],b=out[j],dx=b.x-a.x,dy=b.y-a.y,gap=Math.hypot(dx,dy);
    if(gap>=7.8)continue;
    if(gap<.001){const angle=(i+j)*2.39996;dx=Math.cos(angle);dy=Math.sin(angle);gap=1;}
    const push=(7.8-gap)*.52/gap;a.x-=dx*push;a.y-=dy*push;b.x+=dx*push;b.y+=dy*push;
   }
   for(const a of out){const d=Math.hypot(a.x,a.y);if(d>42||d<7.9){const scale=(d>42?42:8.1)/Math.max(.001,d);a.x*=scale;a.y*=scale;}}
  }
  if(dt>.014)previousTime=t;
  const projectile=(own.combat?.warnings??own.combat?.incoming??[]).filter(w=>w.kind==='sub'&&Number.isFinite(w.eta)&&w.eta>0&&w.eta<1.2&&!w.lockOnly).reduce((best,w)=>!best||w.eta<best.eta?w:best,null);
  let warning=null;if(projectile){const q=shift(projectile);warning={angle:Math.atan2(q.right,q.ahead),eta:projectile.eta};}
  const bearing=Number.isFinite(view.cameraHeading)?view.cameraHeading:heading+real(view.cameraYaw);
  const yaw=radians(bearing,heading), aperture=clip(real(view.cameraFov,1.1),.52,2.36);
  const fan={left:at(yaw-aperture*.5,42),center:at(yaw,42),right:at(yaw+aperture*.5,42)};
  let echo=null;
  if(r.config?.stage42&&own.loadout?.packId==='kiwi'){
   const h=own.combat?.echoTrap42;
   const ahead=!(r.combat?.enabled)?r.items?.filter(i=>i.s>(own.projection?.s??0)+9&&i.s<(own.projection?.s??0)+54&&i.readyAt<=t).sort((a,b)=>a.s-b.s)[0]:null;
   const point=h??ahead?.frame??ahead;
   if(point&&Number.isFinite(point.x)){
    const q=shift(point),d=Math.max(RADAR_RANGE,Math.hypot(q.right,q.ahead));echo={x:q.right/d*42,y:-q.ahead/d*42,active:!!h};
   }
  }
  return echo?{pips:out,warning,fan,echo}:{pips:out,warning,fan};
 }
 return {reset,update};
}
const ns='http://www.w3.org/2000/svg',svg=(t,a={})=>{const e=document.createElementNS(ns,t);for(const [key,val] of Object.entries(a))e.setAttribute(key,String(val));return e;};
const set=(e,k,v)=>e.setAttribute(k,String(v));
const symbols=['M -3.7 -2.8 L 3.7 -2.8 L 0 4 Z','M 0 -3.35 A 3.35 3.35 0 1 1 0 3.35 A 3.35 3.35 0 1 1 0 -3.35 Z','M -3.7 2.8 L 3.7 2.8 L 0 -4 Z'];
export function installRadar(root,colors=[]){
 const host=document.createElement('div');host.className='raceRadar';const plot=svg('svg',{viewBox:'-49 -49 98 98','aria-hidden':true});
 const title=document.createElement('b');title.className='radarTitle';title.textContent='ソナー';host.append(title,plot);
 const body=svg('path',{class:'radarFan'});plot.append(svg('circle',{r:'42',class:'radarBackground'}),body,
  ...[14,28,42].map(r=>svg('circle',{r,class:'radarScale'})),svg('path',{d:'M -42 0 H 42 M 0 -42 V 42',class:'radarScale radarAxis'}),
  svg('path',{d:'M -3.7 3 L 0 -5.4 L 3.7 3 L 0 1.8 Z',class:'radarSelf'}));
 const pips=Array.from({length:11},(_,i)=>{const g=svg('g',{class:'radarPilot'}),halo=svg('circle',{r:'5.65',class:'radarApproach'}),m=svg('path',{fill:colors[i]??'#d9f6ee',class:'radarMark'});g.append(halo,m);plot.append(g);return {g,m};});
 const echoMark=svg('path',{d:'M 0 -4 L 4 0 L 0 4 L -4 0 Z',class:'radarEcho42',display:'none'});plot.append(echoMark);
 const warning=svg('path',{d:'M -6 -45 L 0 -49 L 6 -45 M -4 -41 L 0 -44 L 4 -41',class:'radarIncoming'});plot.append(warning);
 const alt=document.createElement('div');alt.className='radarKey';alt.setAttribute('aria-hidden','true');alt.textContent='▲ 上　● 同　▼ 下';host.append(alt);
 root.append(host);

 const tr=radarTracker();let at=-1;
 function reset(){tr.reset();at=-1;for(const p of pips)set(p.g,'display','none');set(warning,'display','none');set(echoMark,'display','none');}
 function draw(r,v,now){
  if(now-at<.055)return;at=now;
  const {pips:active,warning:alert,fan,echo}=tr.update(r,v);
  set(echoMark,'display',echo?'inline':'none');if(echo){set(echoMark,'transform',`translate(${echo.x} ${echo.y})`);set(echoMark,'data-threat',echo.active?'1':'0');}
  set(body,'d',fan?`M 0 0 L ${fan.left.join(' ')} Q ${fan.center.join(' ')} ${fan.right.join(' ')} Z`:'');
  for(let i=0;i<pips.length;i++){
   const p=pips[i],a=active[i];set(p.g,'display',a?'inline':'none');
   if(a){set(p.g,'transform',`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`);p.g.dataset.closing=String(a.closing);p.g.dataset.number=String(a.number);set(p.m,'fill',colors[a.id-1]??'#d9f6ee');set(p.m,'d',symbols[a.altitude+1]);}
  }
  set(warning,'display',alert?'inline':'none');if(alert)set(warning,'transform',`rotate(${alert.angle*180/Math.PI})`);
  root.dataset.radarNumbers=active.map(a=>a.number).join(',');
  root.dataset.radar=active.map(a=>[a.id,a.side+a.front,a.altitude,+a.closing].join(':')).join(',');
  title.textContent=active.length?'ソナー '+active.length:'ソナー';
 }
 return {draw,reset};
}

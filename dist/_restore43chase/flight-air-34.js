import * as T from './vendor/three.module.js';
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
const hash=(n)=>{const a=Math.sin(n*82.5421+72.359)*43833.195;return a-Math.floor(a);};
const PI=Math.PI,TAU=PI*2;
const airSlots=6, billowFaces=12;
function field(parent, name, segments, type, color, opacity){
 const geometry=new T.BufferGeometry(), vertices=new Float32Array(segments*(type==='line'?6:9));
 geometry.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage));
 geometry.setDrawRange(0,0);
 const material=type==='line'?new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}):
  new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
 const mesh=type==='line'?new T.LineSegments(geometry,material):new T.Mesh(geometry,material);
 mesh.name=name;mesh.frustumCulled=false;mesh.visible=false;parent.add(mesh);
 return {geometry,vertices,mesh, material,set(count,opacity){
  mesh.visible=count>0;geometry.setDrawRange(0,count*(type==='line'?2:3));
  if(count){material.opacity=opacity;geometry.attributes.position.needsUpdate=true;}
 }};
}
function spot(a,i,x,y,z){a[i]=x;a[i+1]=y;a[i+2]=z;}
export function makeFlightAir34(parent){
 const cloud=field(parent,'AIR34 | boundary cloud wisps',airSlots*billowFaces,'mesh',0xf6fcfe,.24);
 const water=field(parent,'AIR34 | sea surface wake V',40,'line',0xe6faff,.47);
 const waterWeak=field(parent,'AIR34 | sea glints',18,'line',0xc1eef7,.22);
 const spray=field(parent,'AIR34 | sea spray',16,'mesh',0xebffff,.67);
 const tips=field(parent,'AIR34 | brief condensation',12,'line',0xe5f7fd,.42);
 function reset(){for(const f of [cloud,water,waterWeak,spray,tips])f.set(0,0);}
 function tick(p,projection,readPath,t,options={}){
  if(!projection||!Number.isFinite(p.x+p.y+p.z+p.speed)){reset();return;}
  const {light=false,soft=false,boost=false,braking=false}=options;
  const speed=clip((p.speed-260)/350,0,1);
  // Stationary scene wisps near high-altitude racing space, not a layer stuck
  // to the screen. Centre airspace stays empty even when looking sideways.
  let c=0;const center=Math.floor(projection.s/38);
  if(p.y>32&&projection.y>31)for(let slot=-1;slot<(light?3:5);slot++){
   const i=center+slot,s=i*38+12*hash(i),q=readPath(s);
   if(q.y<38)continue;
   const h=i%2===0?-1:1,offset=h*(q.halfW+2.5+6*hash(i+14));
   const x=q.x+q.right.x*offset, y=q.y+q.halfH*.48+3*hash(i+50), z=q.z+q.right.z*offset;
   // Feathered thin wedges in several overlapping world-space layers.
   for(let j=0;j<(soft||light?7:billowFaces);j++){
    const seed=i*13+j, u=(hash(seed+12)-.54)*18, v=(hash(seed+.11)-.48)*5.5, w=3.2+hash(seed+44)*10;
    const a=x+q.normal.x*u, b=z+q.normal.z*u, zz=q.normal.z*w,xx=q.normal.x*w;
    const sy=y+v;
    spot(cloud.vertices,c*9,a-xx,sy-.43,b-zz);
    spot(cloud.vertices,c*9+3,a+xx*.77+q.right.x*2.15,sy+.68,b+zz*.77+q.right.z*2.15);
    spot(cloud.vertices,c++*9+6,a+xx,sy-.31,b+zz);
   }
  }
  cloud.set(c,.35);
  const yaw=p.yaw,fx=Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=Math.sin(yaw);
  const low=clip((18-p.y)/12,0,1)*clip((p.speed-255)/130,0,1);
  const waterline=-.62;
  if(low>.015){
   let at=0, atW=0,atS=0;
   for(let k=0;k<(light?5:soft?8:10);k++){
    const a=(t*(.95+.71*speed)+k*.101)%1,spread=.34+a*(3.0+low*2.5),back=1.5+p.y*.20+a*(10+speed*7.5);
    for(const sign of [-1,1]){
     const x=p.x-fx*back+rx*spread*sign, z=p.z-fz*back+rz*spread*sign;
     spot(water.vertices,at*6,x,waterline,z);
     spot(water.vertices,at++*6+3,x-fx*(1.5+a*2.0)+rx*sign*(.26+a*.53),waterline+.006,z-fz*(1.5+a*2.0)+rz*sign*(.26+a*.53));
     if(k<(light?3:soft?5:7)){
      spot(waterWeak.vertices,atW*6,x+rx*.62,waterline-.015,z+rz*.62);
      spot(waterWeak.vertices,atW++*6+3,x-fx*(.97+2.4*a)-rx*.76,waterline-.012,z-fz*(.97+2.4*a)-rz*.76);
     }
     if(k<(light?2:soft?4:7)){
      const rise=Math.sin(a*PI)*(.30+low*.68+(boost?.28:0)),fizz=.13+low*.15;
      spot(spray.vertices,atS*9,x,waterline+rise,z);
      spot(spray.vertices,atS*9+3,x-fx*(.26+a*.32)+sign*rx*fizz,waterline+rise+.17,z-fz*(.26+a*.32)+sign*rz*fizz);
      spot(spray.vertices,atS++*9+6,x-fx*(.52+a*.23),waterline+rise-.09,z-fz*(.52+a*.23));
     }
    }
   }
   water.set(at,low*(.37+.26*speed));waterWeak.set(atW,low*.31);spray.set(atS,low*(.52+.23*speed));
  }else{water.set(0,0);waterWeak.set(0,0);spray.set(0,0);}
  // Local wings only; no constant screen-wide streaks.
  const turn=clip((Math.abs(p.bank)-.22)/.31,0,1)*speed*(braking?.4:1);
  if(turn>.075){
   let count=0;
   for(const sign of [-1,1])for(let j=0;j<(light?3:soft?4:6);j++){
    const a=j*.75+(t*12%.75),x=p.x+rx*sign*(.98+a*.09)-fx*(.52+a),
      z=p.z+rz*sign*(.98+a*.09)-fz*(.52+a),y=p.y+.91+sign*p.bank*.63-Math.sin(p.velocityPitch)*a*.60;
    spot(tips.vertices,count*6,x,y,z);
    spot(tips.vertices,count++*6+3,x-fx*.61+rx*sign*.08,y-.024-Math.sin(p.velocityPitch)*.45,z-fz*.61+rz*sign*.08);
   }
   tips.set(count,.25+turn*.46);
  }else tips.set(0,0);
 }
 return {tick,reset};
}

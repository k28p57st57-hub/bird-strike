// Software fallback for browsers without WebGL 2. It projects the same live scene geometry.
import * as T from './vendor/three.module.js';
const bufCache=new WeakMap(), texCache=new WeakMap();
const threshold=.11, NORMAL_REPEAT=[1,1], NORMAL_OFFSET=[0,0], DARK=[0,0,0];
const ncol=(c)=>[c?.r??.8,c?.g??.8,c?.b??.8].map(x=>x<.00314?Math.round(x*3294):Math.round((1.055*Math.pow(x,1/2.4)-.055)*255));
const color=(c)=>c?.isColor?ncol(c):[173,209,223];
const vertex=(x,y,z,w,u,v)=>[x,y,z,w,u,v];
export class Canvas3D{
 constructor(){this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d',{alpha:false});if(!this.ctx)throw Error('Canvas unavailable');this.info={render:{calls:0,triangles:0}};this.isSoft=true;this.px=1;this.vp=new T.Matrix4();this.tmp=new T.Matrix4();this.frustum=new T.Frustum();this.originSphere=new T.Sphere();this.matCache=new WeakMap();this.instanceCache=new WeakMap();}
 setClearColor(c){this.clear=new T.Color(c)}
 setPixelRatio(p){this.px=p}
 setSize(w,h){const cs=Math.min(this.px,.81,Math.sqrt(375000/(w*h)));this.domElement.width=Math.round(w*cs);this.domElement.height=Math.round(h*cs);this.w=this.domElement.width;this.h=this.domElement.height;this.image=this.ctx.createImageData(this.w,this.h);this.pix=new Uint32Array(this.image.data.buffer);this.z=new Float32Array(this.w*this.h)}
 cache(g){
  const p=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal,i=g.index?.array;
  let k=bufCache.get(g);
  if(!k||k.len!==p.count){k={x:new Float32Array(p.count),y:new Float32Array(p.count),w:new Float32Array(p.count),len:p.count};bufCache.set(g,k)}
  k.p=p.array;k.n=n?.array;k.uv=uv?.array;k.i=i;return k;
 }
 tex(m){
  const map=m.map, img=map?.image;if(!img||!img.width||!img.height)return null;
  if(!texCache.has(img)){
   try{let w=Math.min(256,img.width),h=Math.min(256,img.height),s=document.createElement('canvas');s.width=w;s.height=h;let c=s.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0,w,h);texCache.set(img,{w,h,bytes:c.getImageData(0,0,w,h).data});}catch{texCache.set(img,null)}
  }
  return texCache.get(img)
 }
 fill(x0,y0,z0,u0,v0,x1,y1,z1,u1,v1,x2,y2,z2,u2,v2,rr,gg,bb,op,tex,rpt,off,tone=null){
  const W=this.w,H=this.h,pix=this.pix,zbuf=this.z;
  const xA=x1-x0,yA=y1-y0,xB=x2-x0,yB=y2-y0,det=xA*yB-xB*yA;
  if(Math.abs(det)<.30)return;
  const loX=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),hiX=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)-.5)),loY=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),hiY=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)-.5));
  if(hiX<loX||hiY<loY)return;
  const c1=yB/det,c2=-xB/det,d1=-yA/det,d2=xA/det,dp1=loX+.5-x0,dp2=loY+.5-y0,zz1=z1-z0,zz2=z2-z0,du1=u1-u0,du2=u2-u0,dv1=v1-v0,dv2=v2-v0;
  const rr8=Math.min(255,Math.max(0,rr|0)),gg8=Math.min(255,Math.max(0,gg|0)),bb8=Math.min(255,Math.max(0,bb|0)),full=0xff000000|bb8<<16|gg8<<8|rr8,opaque=op>=.985;
  const tx=tex?.w??0,ty=tex?.h??0,zx=tex?.bytes,repeat=rpt[0]!==1||rpt[1]!==1||off[0]||off[1];
  for(let y=loY;y<=hiY;y++){
   const dy=dp2+y-loY;let a=dp1*c1+dy*c2,b=dp1*d1+dy*d2;
   for(let x=loX,k=y*W+x;x<=hiX;x++,k++,a+=c1,b+=d1){
    if(a<-.00003||b<-.00003||a+b>1.00003)continue;
    const z=z0+a*zz1+b*zz2;
    if(z<=zbuf[k]-.00002)continue;
    if(tone&&opaque){
     const f=a*tone[0]+b*tone[1];
     const R=Math.min(255,Math.max(0,(rr+tone[2]*f)|0)),G=Math.min(255,Math.max(0,(gg+tone[3]*f)|0)),B=Math.min(255,Math.max(0,(bb+tone[4]*f)|0));
     pix[k]=0xff000000|B<<16|G<<8|R;zbuf[k]=z;continue;
    }
    if(!tex&&opaque){pix[k]=full;zbuf[k]=z;continue}
    let R=rr8,G=gg8,B=bb8,alpha=op;
    if(tex){
     let u=(u0+a*du1+b*du2)*rpt[0]+off[0],v=(v0+a*dv1+b*dv2)*rpt[1]+off[1];if(repeat){u-=Math.floor(u);v-=Math.floor(v)}else{u=Math.max(0,Math.min(.999,u));v=Math.max(.001,Math.min(1,v))}
     const t=4*((Math.min(ty-1,Math.max(0,((1-v)*ty)|0)))*tx+Math.min(tx-1,Math.max(0,(u*tx)|0)));
     alpha*=zx[t+3]*.003922;if(alpha<.06)continue;
     R=(R*zx[t]*.003922)|0;G=(G*zx[t+1]*.003922)|0;B=(B*zx[t+2]*.003922)|0;
    }
    if(alpha>=.98){pix[k]=0xff000000|B<<16|G<<8|R;zbuf[k]=z;}
    else{const dest=pix[k],va=1-alpha;pix[k]=0xff000000|((B*alpha+(dest>>>16&255)*va)|0)<<16|((G*alpha+(dest>>>8&255)*va)|0)<<8|((R*alpha+(dest&255)*va)|0)}
   }
  }
 }
 // Harbor batches are immutable after construction. Reuse their world-space
 // records instead of rebuilding ~500 matrices and tints on every CPU frame.
 staticInstances(a){
  let m=this.instanceCache.get(a);
  const w=a.matrixWorld.elements;
  if(m&&m.geometry===a.geometry&&m.material===a.material&&m.rows.length===a.count&&m.world.every((x,i)=>x===w[i])&&m.mver===a.instanceMatrix.version&&m.cver===a.instanceColor?.version)return m.rows;
  const pm=new T.Matrix4(),tmp=new T.Color(),tint=new T.Color(),rows=[];
  for(let i=0;i<a.count;i++){
   a.getMatrixAt(i,pm);
   if(a.instanceColor){a.getColorAt(i,tmp);tint.copy(tmp).multiply(a.material.color);}
   rows.push({geometry:a.geometry,material:a.material,matrixWorld:new T.Matrix4().multiplyMatrices(a.matrixWorld,pm),fixedRgb:color(a.instanceColor?tint:a.material.color)});
  }
  this.instanceCache.set(a,{rows,geometry:a.geometry,material:a.material,world:w.slice(),mver:a.instanceMatrix.version,cver:a.instanceColor?.version});
  return rows;
 }
 render(scene, cam){
  if(!this.image)return;
  const W=this.w,H=this.h,halfW=W/2,halfH=H/2,pix=this.pix,zbuf=this.z;
  const bg=color(scene.background??this.clear);const col=0xff000000|bg[2]<<16|bg[1]<<8|bg[0];
  scene.updateMatrixWorld();cam.updateMatrixWorld();
  const sky=scene.userData.softSky;
  if(sky instanceof Uint32Array&&sky.length>=2){
   // World elevation over each scanline, rather than an expensive sky
   // mesh. The gradient stays quiet as the pilot looks around.
   const M=cam.matrixWorld.elements, span=Math.tan(cam.fov*Math.PI/360);
   for(let y=0;y<H;y++){
    const k=(1-(y+.5)*2/H)*span,e=(k*M[5]-M[9])/Math.sqrt(1+k*k);
    const i=Math.round(Math.max(0,Math.min(1,.18+.86*e))*(sky.length-1));
    pix.fill(sky[i],y*W,(y+1)*W);
   }
  }else pix.fill(col);
  zbuf.fill(-Infinity);
  this.vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);this.frustum.setFromProjectionMatrix(this.vp);
  let opq=[],alpha=[],lines=[];
  scene.traverseVisible(a=>{if(!a.geometry||!a.material||a.material.isShaderMaterial)return;const dst=a.isLine?lines:!a.isMesh?null:a.material.transparent?alpha:opq;if(!dst)return;if(!a.isInstancedMesh){dst.push(a);return}if(a.userData.staticInstances){for(const row of this.staticInstances(a))dst.push(row);return}const pm=new T.Matrix4(),tmp=new T.Color();for(let at=0;at<a.count;at++){a.getMatrixAt(at,pm);const world=new T.Matrix4().multiplyMatrices(a.matrixWorld,pm);let tint=null;if(a.instanceColor){a.getColorAt(at,tmp);tint=tmp.clone();}dst.push({geometry:a.geometry,material:a.material,matrixWorld:world,tint});}});
  let calls=0,tris=0;
  for(const obj of [...opq,...alpha]){
   const g=obj.geometry, m=Array.isArray(obj.material)?obj.material[0]:obj.material;
   if(!g.attributes.position||m.visible===false||m.opacity<.03)continue;
   // Skip surfaces entirely outside the camera before transforming their vertices.
   // Animated effects may explicitly opt out of frustum culling.
   if(obj.frustumCulled!==false){
    if(!g.boundingSphere)g.computeBoundingSphere();
    if(g.boundingSphere&&!this.frustum.intersectsSphere(this.originSphere.copy(g.boundingSphere).applyMatrix4(obj.matrixWorld)))continue;
   }
   this.tmp.multiplyMatrices(this.vp,obj.matrixWorld);
   const t=this.tmp.elements,world=obj.matrixWorld.elements,k=this.cache(g),{x,y,w,p,n,uv,i,len}=k;
   const start=Math.max(0,g.drawRange?.start??0),limit=Math.min(i?.length??len,start+(g.drawRange?.count??Infinity));
   if(limit-start<3)continue;
   const firstVertex=i?0:start,vertexLimit=i?len:limit;
   for(let j=firstVertex,q=j*3;j<vertexLimit;j++,q+=3){
    const xx=p[q],yy=p[q+1],zz=p[q+2];
    x[j]=t[0]*xx+t[4]*yy+t[8]*zz+t[12];
    y[j]=t[1]*xx+t[5]*yy+t[9]*zz+t[13];
    w[j]=t[3]*xx+t[7]*yy+t[11]*zz+t[15];
   }
   const rgb=obj.fixedRgb??color(obj.tint?obj.tint.clone().multiply(m.color??new T.Color(0xffffff)):m.color), opacity=m.opacity??1, tex=this.tex(m), rpt=m.map?.repeat?.toArray?.()??NORMAL_REPEAT, off=m.map?.offset?.toArray?.()??NORMAL_OFFSET;
   const emitting=m.emissiveIntensity>0&&m.emissive?.getHex()!==0?color(m.emissive).map(c=>c*Math.min(1,m.emissiveIntensity)*.49):DARK;
   const fill=m.userData?.pilotFaceFill??0,light=fill>0&&n? i=>{
    const x=n[i*3],y=n[i*3+1],z=n[i*3+2];
    const ny=world[1]*x+world[5]*y+world[9]*z;
    const d=-.26*(world[0]*x+world[4]*y+world[8]*z)+.48*ny-.38*(world[2]*x+world[6]*y+world[10]*z);
    return Math.min(1.04,.91+Math.max(-.40,d)*.23*(1-fill*.38));
   }:null;
   calls++;
   for(let j=start;j+2<limit;j+=3){
    const a=i?i[j]:j,b=i?i[j+1]:j+1,c=i?i[j+2]:j+2;
    const wa=w[a],wb=w[b],wc=w[c];
    if(wa<threshold&&wb<threshold&&wc<threshold)continue;
    if(wa>threshold&&wb>threshold&&wc>threshold&&(x[a]<-wa&&x[b]<-wb&&x[c]<-wc||x[a]>wa&&x[b]>wb&&x[c]>wc||y[a]<-wa&&y[b]<-wb&&y[c]<-wc||y[a]>wa&&y[b]>wb&&y[c]>wc))continue;
    const uncut=wa>=threshold&&wb>=threshold&&wc>=threshold;
    let ax,ay,bx,by,cx,cy,area=0;
    if(uncut){
     ax=(1+x[a]/wa)*halfW;ay=(1-y[a]/wa)*halfH;bx=(1+x[b]/wb)*halfW;by=(1-y[b]/wb)*halfH;cx=(1+x[c]/wc)*halfW;cy=(1-y[c]/wc)*halfH;
     const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);area=Math.abs(det);
     // Subpixel triangles cannot contribute in this rasterizer. Back-face cull
     // before lighting/fog so extra detail does not shade vertices it never draws.
     if(Math.abs(det)<.30||m.side!==T.DoubleSide&&(m.side===T.FrontSide?det>0:det<0))continue;
    }
    const nx=n?.[a*3]??0,ny=n?.[a*3+1]??1,nz=n?.[a*3+2]??0;
    const l=(world[0]*nx+world[4]*ny+world[8]*nz)*-.34+(world[1]*nx+world[5]*ny+world[9]*nz)*.60+(world[2]*nx+world[6]*ny+world[10]*nz)*-.36;
    const f=light?light(a):m.isMeshBasicMaterial?1:Math.min(1.11,.81+.32*Math.max(-.6,l)+.045*ny);
    const far=(wa+wb+wc)*.333, fog=m.fog===false?0:scene.fog?.isFog?Math.min(.89,Math.max(0,(far-scene.fog.near)/(scene.fog.far-scene.fog.near))):0;
    const r=rgb[0]*f*(1-fog)+bg[0]*fog+emitting[0],gg=rgb[1]*f*(1-fog)+bg[1]*fog+emitting[1],bb=rgb[2]*f*(1-fog)+bg[2]*fog+emitting[2];
    if(uncut){
     const tone=light&&area>7?[light(b)-f,light(c)-f,rgb[0]*(1-fog),rgb[1]*(1-fog),rgb[2]*(1-fog)]:null;
     this.fill(ax,ay,1/wa,uv?.[a*2]??0,uv?.[a*2+1]??0,bx,by,1/wb,uv?.[b*2]??0,uv?.[b*2+1]??0,cx,cy,1/wc,uv?.[c*2]??0,uv?.[c*2+1]??0,r,gg,bb,opacity,tex,rpt,off,tone);tris++;
    }else{
     const poly=[a,b,c].map(k=>vertex(x[k],y[k],0,w[k],uv?.[k*2]??0,uv?.[k*2+1]??0)),cut=[];
     for(let q=0;q<3;q++){const l=poly[q],j=poly[(q+1)%3];if(l[3]>=threshold)cut.push(l);if((l[3]>=threshold)!==(j[3]>=threshold)){const c=(threshold-l[3])/(j[3]-l[3]);cut.push(l.map((v,i)=>v+(j[i]-v)*c));}}
     if(cut.length<3)continue;
     for(let q=1;q+1<cut.length;q++){
      const ds=[cut[0],cut[q],cut[q+1]].flatMap(p=>[(1+p[0]/p[3])*halfW,(1-p[1]/p[3])*halfH,1/p[3],p[4],p[5]]);
      if(m.side!==T.DoubleSide){const sign=(ds[5]-ds[0])*(ds[11]-ds[1])-(ds[6]-ds[1])*(ds[10]-ds[0]);if(m.side===T.FrontSide?sign>0:sign<0)continue}
      this.fill(...ds,r,gg,bb,opacity,tex,rpt,off);tris++;
     }
    }
   }
  }
  this.ctx.putImageData(this.image,0,0);
  const v=new T.Vector3();for(const o of lines){let p=o.geometry.attributes.position; if(!p)continue;const c=this.ctx;c.save();c.strokeStyle='rgb('+color(o.material.color).join(',')+')';c.globalAlpha=o.material.opacity??1;c.beginPath();const start=Math.max(0,o.geometry.drawRange?.start??0),end=Math.min(p.count,start+(o.geometry.drawRange?.count??Infinity));for(let n=start;n+1<end;n+=2){v.fromBufferAttribute(p,n).applyMatrix4(o.matrixWorld).project(cam);if(v.z<-1||v.z>1)continue;const x=(1+v.x)*halfW,y=(1-v.y)*halfH;v.fromBufferAttribute(p,n+1).applyMatrix4(o.matrixWorld).project(cam);if(v.z<-1||v.z>1)continue;c.moveTo(x,y);c.lineTo((1+v.x)*halfW,(1-v.y)*halfH)}c.stroke();c.restore()}
  this.info.render={calls,triangles:tris};
 }
}

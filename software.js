import * as T from 'three';
export class Canvas3D {
 constructor(){this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d',{alpha:false});this.scale=1;this.bg=0xe1ece8;this.last='';this.cache=null;this.width=0;this.height=0;}
 setPixelRatio(s){this.scale=Math.min(1.4,s)}
 setSize(w,h){this.width=w;this.height=h;this.domElement.width=Math.round(w*this.scale);this.domElement.height=Math.round(h*this.scale);this.last='';}
 setClearColor(c){this.bg=c;}
 setBackdrop(image,enabled){this.backdrop=image;this.backdropEnabled=enabled;this.last='';}
 setAnimationLoop(fn){let prev=0;const step=t=>{requestAnimationFrame(step);if(t-prev>30){prev=t;fn(t)}};requestAnimationFrame(step)}
 compile(scene){
  scene.updateMatrixWorld(true);const objects=[],u=new T.Vector3(),v=new T.Vector3(),p=new T.Vector3();
  scene.traverse(o=>{
   if(!o.isMesh&&!o.isLine)return;const g=o.geometry, f=g.attributes.position,n=f.count;let w=new Float32Array(n*3);
   for(let j=0;j<n;j++){p.fromBufferAttribute(f,j).applyMatrix4(o.matrixWorld);w.set([p.x,p.y,p.z],3*j);}
   const ids=g.index?.array, k=ids?.length||n, pieces=[];const isLine=o.isLine;
   g.computeBoundingSphere();const localSphere=g.boundingSphere;const bs=localSphere.clone().applyMatrix4(o.matrixWorld);
   function ind(j){return (ids?ids[j]:j)*3}
   for(let j=0;j+(isLine?1:2)<k;j+=(isLine?(o.isLineSegments?2:1):3)){
    const a=ind(j),b=ind(j+1),c=isLine?-1:ind(j+2);
    let f=1;if(c>=0){u.set(w[b]-w[a],w[b+1]-w[a+1],w[b+2]-w[a+2]);v.set(w[c]-w[a],w[c+1]-w[a+1],w[c+2]-w[a+2]);u.cross(v).normalize();f=.71+.27*Math.abs(-.24*u.x+.89*u.y+.37*u.z);}
    pieces.push([a,b,c,f]);
   }
   // The ground-level Canvas painter sorts per face. Split the broad walls near the
   // market so one giant triangle cannot paint over the shop window just in front.
   const stationFloor=!!o.material.userData.platformLit&&!o.parent?.userData.dynamic&&bs.center.y>14.9&&bs.center.y<15.5;
   if(o.isMesh&&!o.material.userData.cpuSign&&(stationFloor||((g.type==='ExtrudeGeometry'||g.type==='BoxGeometry')&&bs.center.x>-79&&bs.center.x<64&&bs.center.z>-229&&bs.center.z<-121&&bs.center.y<10&&bs.radius>2.4&&bs.radius<34))){
    const raw=Array.from(w), refined=[];
    function split(a,b,c,shade,level){
      const D=(i,j)=>(raw[i]-raw[j])**2+(raw[i+1]-raw[j+1])**2+(raw[i+2]-raw[j+2])**2;
      const d1=D(a,b),d2=D(b,c),d3=D(c,a),size=Math.max(d1,d2,d3);
      if(size<(stationFloor?.90:9)||level>=(stationFloor?7:5)||(!stationFloor&&Math.max(raw[a+1],raw[b+1],raw[c+1])-Math.min(raw[a+1],raw[b+1],raw[c+1])<.42)){refined.push([a,b,c,shade]);return;}
      if(d2===size)[a,b,c]=[b,c,a];else if(d3===size)[a,b,c]=[c,a,b];
      const d=raw.length;raw.push((raw[a]+raw[b])*.5,(raw[a+1]+raw[b+1])*.5,(raw[a+2]+raw[b+2])*.5);
      split(a,d,c,shade,level+1);split(d,b,c,shade,level+1);
    }
    // Only static architecture has a long-radius surface in this pass.
    let parent=o,stationary=true;while(parent){if(parent.userData.dynamic){stationary=false;break}parent=parent.parent;}
    if(stationary){for(const [a,b,c,shade] of pieces)split(a,b,c,shade,0);w=new Float32Array(raw);pieces.splice(0,pieces.length,...refined);}
   }
   const color=o.material.color.getHex(T.SRGBColorSpace);let left=o,dynamic=false,market=false,staff=null,platform=!!o.material.userData.platformLit;while(left){dynamic||=!!left.userData.dynamic;market||=!!left.userData.marketLight;platform||=!!left.userData.platformLit;if(left.userData.cpuConductor)staff=left;left=left.parent;}const flat=w.every((h,i)=>i%3!==1||(h>=-.029&&h<=.194));const flatHeight=flat?w.reduce((m,h,i)=>i%3===1?Math.max(m,h):m,-Infinity):0;objects.push({flat,flatHeight,o,w,pieces,color,cabin:o.userData.cabinWindow,sport:o.material.userData.sportSurface,opacity:o.material.opacity,dynamic,market,staff,platform,f,localSphere,bs,sign:o.material.userData.cpuSign,signNight:o.material.userData.cpuSignNight,signSeal:o.material.userData.cpuSignSeal??0,uv:g.attributes.uv,emissive:o.material.emissive?.getHex(T.SRGBColorSpace)||0});
  });
  return objects;
 }
 render(scene,camera){
   if(!this.width||!this.height)return;
   camera.updateMatrixWorld(true);
   const objs=this.cache??(this.cache=this.compile(scene));
   const view=camera.matrixWorldInverse.elements,proj=camera.projectionMatrix.elements;
   const visible=o=>{while(o){if(!o.visible)return false;o=o.parent}return true};
   const key=[...view.slice(0,15).map(x=>x.toFixed(4)),this.bg,this.motionFrame||0,objs.map(q=>visible(q.o)?'1':'0').join('')].join(',');
   if(key===this.last)return;this.last=key;
   const near=camera.position.y<2.4?.49:1.15,hw=this.width/2,hh=this.height/2,fx=proj[0]*hw,fy=proj[5]*hh;
   const c=this.ctx;c.setTransform(this.scale,0,0,this.scale,0,0);c.fillStyle='#'+this.bg.toString(16).padStart(6,'0');c.fillRect(0,0,this.width,this.height);
   const list=[];
   if(this.backdropEnabled&&this.backdrop?.complete&&this.backdrop.naturalWidth)this.drawBackdrop(c,view,near,hw,hh,fx,fy);
   scene.updateMatrixWorld(true);const dp=new T.Vector3();const fov=1/proj[5],fovW=1/proj[0];
   for(const {flat,flatHeight,o,w,pieces,color:original,cabin,sport,opacity,dynamic,market,staff,platform,f,emissive:baseGlow,sign:daySign,signNight,signSeal,uv,bs,localSphere} of objs){if(!visible(o))continue;
    if(dynamic)bs.copy(localSphere).applyMatrix4(o.matrixWorld);
    const center=dp.copy(bs.center).applyMatrix4(camera.matrixWorldInverse),rad=bs.radius*1.5,depth=-center.z;if(depth+rad<near||Math.abs(center.x)>Math.max(0,depth)*fovW+rad||Math.abs(center.y)>Math.max(0,depth)*fov+rad)continue;
    if(dynamic){for(let j=0;j<f.count;j++){dp.fromBufferAttribute(f,j).applyMatrix4(o.matrixWorld);w[3*j]=dp.x;w[3*j+1]=dp.y;w[3*j+2]=dp.z;}}
    const v=new Float32Array(w.length);
    for(let i=0;i<w.length;i+=3){const x=w[i],y=w[i+1],z=w[i+2];v[i]=view[0]*x+view[4]*y+view[8]*z+view[12];v[i+1]=view[1]*x+view[5]*y+view[9]*z+view[13];v[i+2]=-(view[2]*x+view[6]*y+view[10]*z+view[14]);}
    const sign=(this.bg===0x122539&&signNight)||daySign;
    const color=cabin?o.material.color.getHex(T.SRGBColorSpace):original,emissive=cabin?o.material.emissive.getHex(T.SRGBColorSpace):baseGlow;
    const r=color>>16,g=(color>>8)&255,b=color&255,light=this.bg===0x122539?(emissive?1.16:platform?1.08:sport?1.37:market?.83:.68):1;
    // The approximation only corrects floor/figure face order once she is on
    // the open platform. Inside the carriage the body must still occlude her.
    const out=staff?.userData.cpuOutward;
    const foregroundStaff=staff?.userData.cpuOnPlatform&&depth<12&&camera.position.y>staff.position.y+.25&&
      out&&(camera.position.x-staff.position.x)*out[0]+(camera.position.z-staff.position.z)*out[1]>.13;
    for(const [ia,ib,ic,f] of pieces){
     let ids=ic<0?[ia,ib]:[ia,ib,ic];if(ids.every(i=>v[i+2]<near))continue;
     const tex=sign&&uv&&ic>=0;let pp=ids.map(i=>tex?[v[i],v[i+1],v[i+2],uv.getX(i/3)*sign.width,(1-uv.getY(i/3))*sign.height]:[v[i],v[i+1],v[i+2]]);
     if(pp.some(x=>x[2]<near)){
      const cut=[];for(let i=0;i<pp.length;i++){const a=pp[i],b=pp[(i+1)%pp.length];const A=a[2]>=near,B=b[2]>=near;
       if(A)cut.push(a);if(A!==B){const t=(near-a[2])/(b[2]-a[2]);cut.push(a.map((k,j)=>j===2?near:k+(b[j]-k)*t));}}
      pp=cut;if(pp.length<2)continue;
     }
     const pr=pp.map(([x,y,z])=>[hw+fx*x/z,hh-fy*y/z]);
     if(pr.every(q=>q[0]<-3)||pr.every(q=>q[0]>this.width+3)||pr.every(q=>q[1]<-3)||pr.every(q=>q[1]>this.height+3))continue;
     const ff=f*light,col='rgb('+Math.round(r*ff)+','+Math.round(g*ff)+','+Math.round(b*ff)+')';
     const layer=foregroundStaff?-1:o.geometry.type==='BoxGeometry'&&o.position.y<0?2:flat&&camera.position.y<2.4?1:0;
     if(tex){
      const d=pp.reduce((s,q)=>s+q[2],0)/pp.length;
      for(let j=1;j+1<pp.length;j++){const tri=[0,j,j+1];list.push([d,tri.map(k=>pr[k]),col,opacity,false,layer,sign,tri.map(k=>pp[k].slice(3)),flatHeight,signSeal]);}
     } else list.push([pp.reduce((s,q)=>s+q[2],0)/pp.length,pr,col,opacity,ic<0,layer,null,null,flatHeight]);
    }
   }
   list.sort((a,b)=>Number(b[5])-Number(a[5])||(a[5]===1?a[8]-b[8]:0)||b[0]-a[0]);c.lineJoin='round';
   for(const [,pr,col,opacity,line,,sign,src,,seal] of list){
    const cut=sign&&seal?pr.map(([x,y])=>{
      const dx=x-(pr[0][0]+pr[1][0]+pr[2][0])/3,dy=y-(pr[0][1]+pr[1][1]+pr[2][1])/3,d=Math.hypot(dx,dy)||1;
      return [x+dx*seal/d,y+dy*seal/d];
    }):pr;
    c.globalAlpha=opacity;c.beginPath();c.moveTo(cut[0][0],cut[0][1]);for(let i=1;i<cut.length;i++)c.lineTo(cut[i][0],cut[i][1]);
    if(src&&sign){c.closePath();this.mapSign(c,src,pr,sign);continue;}
    if(line){c.strokeStyle=col;c.lineWidth=.75;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill();if(opacity>.9){c.strokeStyle=col;c.lineWidth=.38;c.stroke();}}
   }
   c.globalAlpha=1;
 }
 mapSign(c,src,dst,img){
  const [[u,v],[u2,v2],[u3,v3]]=src, [[x,y],[x2,y2],[x3,y3]]=dst;
  const U=u2-u,V=v2-v,R=u3-u,Q=v3-v,k=U*Q-R*V;if(Math.abs(k)<1e-6)return;
  const A=((x2-x)*Q-(x3-x)*V)/k,B=((y2-y)*Q-(y3-y)*V)/k,D=((x3-x)*U-(x2-x)*R)/k,E=((y3-y)*U-(y2-y)*R)/k,S=this.scale;
  c.save();c.clip();c.setTransform(S*A,S*B,S*D,S*E,S*(x-A*u-D*v),S*(y-B*u-E*v));c.drawImage(img,0,0);c.restore();
 }
 drawBackdrop(c,e,near,hw,hh,fx,fy){
  const raw=this.backdrop,W=raw.naturalWidth,H=raw.naturalHeight,m=11;
  let image=raw;
  if(this.bg===0x122539){
   if(!this.darker){const off=document.createElement('canvas');off.width=W;off.height=H;const cx=off.getContext('2d');cx.filter='brightness(.61) saturate(.82)';cx.drawImage(raw,0,0);this.darker=off;}
   image=this.darker;
  }
  const grid=Array.from({length:(m+1)*(m+1)},(_,i)=>{const U=(i%(m+1))/m,V=Math.floor(i/(m+1))/m,x=-380+740*U,z=-332+640*V;
    return [e[0]*x+e[8]*z+e[12],e[1]*x+e[9]*z+e[13],-(e[2]*x+e[10]*z+e[14]),W*U,H*V];});
  const S=this.scale;
  const paint=poly=>{
    if(poly.every(v=>v[2]<near))return;
    if(poly.some(v=>v[2]<near)){
     const b=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],P=p[2]>=near,Q=q[2]>=near;
      if(P)b.push(p);if(P!==Q){const f=(near-p[2])/(q[2]-p[2]);b.push(p.map((d,j)=>d+(q[j]-d)*f));}}poly=b;
    }
    for(let i=1;i+1<poly.length;i++){
      const C=[poly[0],poly[i],poly[i+1]],src=C.map(p=>[p[3],p[4]]),dst=C.map(p=>[hw+fx*p[0]/p[2],hh-fy*p[1]/p[2]]);
      if(dst.every(p=>p[0]<0)||dst.every(p=>p[0]>2*hw)||dst.every(p=>p[1]<0)||dst.every(p=>p[1]>2*hh))continue;
      const [[u,v],[u2,v2],[u3,v3]]=src, [[x,y],[x2,y2],[x3,y3]]=dst;
      const U=u2-u,V=v2-v,R=u3-u,Q=v3-v,k=U*Q-R*V;if(Math.abs(k)<1e-6)continue;
      const A=((x2-x)*Q-(x3-x)*V)/k,B=((y2-y)*Q-(y3-y)*V)/k,D=((x3-x)*U-(x2-x)*R)/k,E=((y3-y)*U-(y2-y)*R)/k;
      c.save();const X=(x+x2+x3)/3,Y=(y+y2+y3)/3;c.beginPath();
      dst.forEach(([xx,yy],j)=>{const z=Math.hypot(xx-X,yy-Y)||1;const a=xx+.65*(xx-X)/z,b=yy+.65*(yy-Y)/z;j?c.lineTo(a,b):c.moveTo(a,b);});
      c.closePath();c.clip();c.setTransform(S*A,S*B,S*D,S*E,S*(x-A*u-D*v),S*(y-B*u-E*v));
      const minX=Math.max(0,Math.min(u,u2,u3)-2),minY=Math.max(0,Math.min(v,v2,v3)-2),maxX=Math.min(W,Math.max(u,u2,u3)+2),maxY=Math.min(H,Math.max(v,v2,v3)+2);
      if(maxX>minX&&maxY>minY)c.drawImage(image,minX,minY,maxX-minX,maxY-minY,minX,minY,maxX-minX,maxY-minY);c.restore();
    }
  };
  for(let j=0;j<m;j++)for(let i=0;i<m;i++){const a=j*(m+1)+i,b=a+1,c=a+m+1,d=c+1;paint([grid[a],grid[b],grid[c]]);paint([grid[b],grid[d],grid[c]]);}
 }

}

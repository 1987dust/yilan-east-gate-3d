// EMU3000 cab study from the supplied daylight front and front-three-quarter photographs.
// Half-width envelope by height; the leading nose is low, several model metres ahead of its brow.
export const EMU3000_LIVERY={body:0xf0f1ee,mask:0x26292b,glass:0x30383b,chin:0xdadbd7};
export const EMU3000_BLEND=5.08;
export const noseSetback=(x,y)=>.81*(x/1.44)**2+
  (y>=1.66?3.36*((y-1.66)/1.79)**1.33:.58*((1.66-y)/1.04)**1.82);
const halfWidths=[[.61,.50],[.68,.80],[.83,1.06],[1.10,1.24],[1.39,1.367],
 [1.71,1.396],[2.08,1.385],[2.41,1.310],[2.72,1.198],[2.99,1.070],[3.22,.884],[3.37,.68],[3.45,.41]];
const heightA=halfWidths[0][0],heightB=halfWidths.at(-1)[0];
function widthAt(y){
 let i=halfWidths.findIndex(([h])=>h>=y);
 if(i<1)return i===0?halfWidths[0][1]:halfWidths.at(-1)[1];
 const [a,A]=halfWidths[i-1],[b,B]=halfWidths[i],t=(y-a)/(b-a);
 return A+(B-A)*t;
}
const topMask=[
 [-.416,3.46],[.416,3.46],[.678,3.374],[.889,3.219],[1.078,2.99],[1.199,2.72],[1.249,2.52],
 [1.229,2.31],[1.139,2.10],[1.045,1.91],[.91,1.72],[.71,1.55],[.47,1.430],[.22,1.368],
 [0,1.352],[-.22,1.368],[-.47,1.430],[-.71,1.55],[-.91,1.72],[-1.045,1.91],
 [-1.139,2.10],[-1.229,2.31],[-1.249,2.52],[-1.199,2.72],[-1.078,2.99],[-.889,3.219],[-.678,3.374]
];
const glazing=[
 [-.903,3.044],[-.665,3.177],[-.353,3.255],[0,3.276],[.35,3.253],[.668,3.176],[.903,3.044],
 [.818,2.935],[.702,2.773],[.589,2.608],[.39,2.564],[0,2.547],[-.394,2.564],[-.591,2.608],[-.702,2.773],[-.818,2.935]
];
const lampHouse=[[.639,2.247],[.726,2.397],[.848,2.487],[.978,2.46],[1.04,2.355],[1.012,2.205],[.865,2.16],[.732,2.179]];
const rings=20;
const rgb=x=>'#'+x.toString(16).padStart(6,'0');

export function drawCab({T,dir,h,shoulderZ,section,link,triangle,quad,colors,leading,faceMesh}){
 const {body,black,steel,lamp,tail}=colors;
 const nose=[...halfWidths.map(([y,x])=>[-x,y]),...halfWidths.slice().reverse().map(([y,x])=>[x,y])];
 const pos=(x,y,shift=0)=>[x,y,dir*(h-noseSetback(x,y)+shift)];
 const resample=(poly,n)=>{
   const pts=[...poly,poly[0]],ds=[0];
   for(let i=1;i<pts.length;i++)ds.push(ds[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
   return Array.from({length:n},(_,i)=>{const d=ds.at(-1)*i/n,k=ds.findIndex(x=>x>d),t=(d-ds[k-1])/(ds[k]-ds[k-1]);
     return pts[k-1].map((v,j)=>v+(pts[k][j]-v)*t);});
 };
 const N=104,rear=resample(section(shoulderZ).map(([x,y])=>[x,y]),N),edge=resample(nose,N);
 const blend=(t,i)=>{
   const [ax,ay]=rear[i],[bx,by]=edge[i];const u=t*t*(3-2*t);
   // Very gradual horizontal taper and a distinct rake above the coupler cover.
   return [ax+(bx-ax)*u,ay+(by-ay)*u,shoulderZ*(1-t)+pos(bx,by)[2]*t];
 };
 const frontUV=([x,y])=>[.5+x/2.84,(y-.60)/2.88];
 const ready=typeof document!=='undefined';
 const textured=(name,triangles,draw,w=896,k=896)=>{
   const c=document.createElement('canvas'),dark=document.createElement('canvas');
   for(const [can,atNight] of [[c,false],[dark,true]]){
     can.width=w;can.height=k;draw(can);
     if(atNight){const ctx=can.getContext('2d');ctx.fillStyle='rgba(4,11,19,.29)';ctx.fillRect(0,0,w,k);}
   }
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   const m=new T.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.40,metalness:.05,side:T.DoubleSide});
   m.userData.cpuSign=c;m.userData.cpuSignNight=dark;m.userData.cpuSignSeal=.43;
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(triangles.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(triangles.u,2));g.computeVertexNormals();
   const mesh=new T.Mesh(g,m);mesh.name=name;faceMesh(mesh);
 };
 const shape=(ctx,c,uv,poly,fill,stroke=0)=>{
   ctx.beginPath();
   for(const [i,p] of poly.entries()){const [u,v]=uv(p);ctx[i?'lineTo':'moveTo'](u*c.width,(1-v)*c.height);}
   if(stroke){ctx.strokeStyle=fill;ctx.lineWidth=stroke;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();}
   else{ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
 };
 const surfaceData={p:[],u:[]};
 const append=(dest,...v)=>{for(const [p,u] of v){dest.p.push(...p);dest.u.push(...u);}};
 for(let j=0;j<rings;j++)for(let i=0;i<N;i++){
   const a=j/rings,b=(j+1)/rings,k=(i+1)%N,v=(t,i,uu)=>[blend(t,i),[t,uu/N]];
   const A=v(a,i,i),B=v(a,k,i+1),C=v(b,k,i+1),D=v(b,i,i);
   if(ready)append(surfaceData,A,B,C,A,C,D);else quad(body,A[0],B[0],C[0],D[0]);
 }
 if(ready)textured('EMU3000 車鼻至車側包板',surfaceData,canvas=>{
   const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,im=c.createImageData(w,h);
   for(let j=0;j<h;j++){
    const i=Math.min(N-1,Math.floor((1-j/(h-1))*N));
    const [x,y]=edge[i], [ax,ay]=rear[i];
    for(let ix=0;ix<w;ix++){
     const t=ix/(w-1),v=t*t*(3-2*t),X=ax+(x-ax)*v,Y=ay+(y-ay)*v;
     // This region tapers back over the brow, never forming a thick black passenger-window stripe.
     const ratio=Math.abs(X)/1.44,blackZone=Y>2.98+.46*(1-t)+.43*Math.max(0,ratio-.60) ||
        (t>.83 && y>2.36+Math.max(0,Math.abs(x)-.90)*1.06 + .54*(1-t));
     const window=Y>2.67 && Y<3.17 && ratio>.76 && t>.26 && t<.64 &&
        (Y-2.67)/.50 > .12+Math.abs(t-.52)*1.0 && Y<3.17-(t-.47)**2*2.4;
     const shift=Y>1.06?0:8;
     const idx=(j*w+ix)*4, data=blackZone?[43,45,46]:window?[44,55,58]:[238-shift,240-shift,237-shift];
     im.data.set([...data,255],idx);
    }
   }
   c.putImageData(im,0,0);
 },448,336);
 const cap={p:[],u:[]},ny=33,nx=36;
 const pt=(row,i)=>{const y=heightA+(heightB-heightA)*row/ny,x=widthAt(y)*(2*i/nx-1);return [x,y]};
 for(let row=0;row<ny;row++)for(let i=0;i<nx;i++){
   const A=pt(row,i),B=pt(row,i+1),C=pt(row+1,i+1),D=pt(row+1,i);
   const vert=([x,y])=>[pos(x,y,.009),frontUV([x,y])];
   if(ready)append(cap,vert(A),vert(B),vert(C),vert(A),vert(C),vert(D));
   else quad(body,vert(A)[0],vert(B)[0],vert(C)[0],vert(D)[0]);
 }
 if(ready)textured('EMU3000 炭黑面罩、大燈與鼻端檢修蓋',cap,canvas=>{
   const c=canvas.getContext('2d');
   const draw=(p,s,w=0)=>shape(c,canvas,frontUV,p,s,w);
   const gradient=(x,y)=>c.createLinearGradient(0,(1-frontUV([0,x])[1])*canvas.height,0,(1-frontUV([0,y])[1])*canvas.height);
   const c0=gradient(3.47,.61);c0.addColorStop(0,'#f7f8f5');c0.addColorStop(.71,'#f0f1ee');c0.addColorStop(1,'#d4d6d3');c.fillStyle=c0;c.fillRect(0,0,canvas.width,canvas.height);
   const mask=gradient(3.46,1.30);mask.addColorStop(0,'#494c4c');mask.addColorStop(.45,'#2c3031');mask.addColorStop(1,'#25292a');
   draw(topMask,mask);
   draw(glazing,'#1b1e20',9);
   const glass=gradient(3.28,2.52);glass.addColorStop(0,'#686f71');glass.addColorStop(.42,'#535e62');glass.addColorStop(.78,'#3d464a');glass.addColorStop(1,'#292e31');
   draw(glazing,glass);
   draw([[-.80,3.055],[-.55,3.155],[-.20,3.221],[.23,3.228],[.62,3.153],[.82,3.048],[.73,3.039],[.41,3.117],[-.34,3.146]],'rgba(196,207,207,.23)');
   draw([[-.37,3.388],[-.35,3.421],[.35,3.421],[.37,3.388],[.34,3.308],[-.34,3.308]],'rgba(147,155,155,.28)');
   // Long low nose access panel: the seam runs under the light housings and wraps down the outer cheeks.
   const join=[[-.985,1.83],[-.767,1.945],[-.48,2.012],[-.18,2.038],[.14,2.038],[.46,2.012],[.766,1.945],[.985,1.83]];
   draw(join,'#1d1f20',4);
   for(const s of [-1,1]){
     const f=p=>p.map(([x,y])=>[x*s,y]);
     draw(f([[.992,1.831],[1.03,1.65],[1.02,1.36],[.962,1.10],[.853,.877],[.66,.708],[.39,.642],[.14,.636]]),'#626765',2.5);
     const housingGrad=gradient(2.49,2.17);housingGrad.addColorStop(0,'#43494c');housingGrad.addColorStop(1,'#282d2f');
     draw(f(lampHouse),housingGrad);draw(f([...lampHouse,lampHouse[0]]),'#24282a',3);
     const disk=(x,y,r,fill)=>draw(Array.from({length:28},(_,i)=>[x*s+r*Math.cos(i*Math.PI/14),y+r*Math.sin(i*Math.PI/14)]),fill);
     disk(.900,2.36,.078,'#555e62');disk(.900,2.36,.057,leading?'#bdbdb4':'#983e44');disk(.900,2.379,.023,'#d0d4ce');
     disk(.759,2.245,.048,'#686e6c');disk(.759,2.245,.025,leading?'#9eaaa8':'#743637');
   }
   draw([[-.40,2.60],[-.20,2.611],[.26,2.742],[.57,2.951]],'#14191a',6);
   draw([[-.21,2.59],[.10,2.621],[.40,2.741],[.67,2.929]],'#15191a',5.8);
   draw([[.32,2.782],[.64,3.005]],'#131718',7);
   draw([[.38,2.772],[.71,2.984]],'#131718',6);
   draw([[-.115,2.288],[-.02,2.288],[.124,2.342],[.216,2.342],[.117,2.29],[.051,2.254],[.109,2.205],[-.017,2.205],[-.110,2.249]],'#414747');
   c.fillStyle='#e0e3dd';c.font='600 19px sans-serif';c.textAlign='center';c.textBaseline='middle';
   const [u,v]=frontUV([-.55,3.135]);c.fillText(leading?'ED3011':'ED3012',u*canvas.width,(1-v)*canvas.height);
 });
 const light=(x,y,r,m)=>{
   const C=pos(x,y,.05);
   for(let i=0;i<20;i++){
      const at=j=>pos(x+r*Math.cos(j*Math.PI/10),y+1.02*r*Math.sin(j*Math.PI/10),.054);
      triangle(m,C,at(i),at(i+1));
   }
 };
 for(const s of [-1,1])light(s*.90,2.36,.043,leading?lamp:tail);
 return [h+.11,2.36];
}

// Reference: TRA's R201 fleet photo + Stadler Valencia design portfolio.
// Skin graphics are original vectors; dimensions are appearance-study proportions.
export const R200_LIVERY={white:0xf0f0ec,navy:0x283a55,frame:0x262b2e,glass:0x304553};
export function r200Cab({T,g,h,lights}){
 const faceLength=h-.25, W=1.425;
 const profile=[[-1.14,.68],[-1.31,.86],[-W,1.25],[-1.36,2.50],[-1.28,3.03],[-1.09,3.47],[-.81,3.76],[.81,3.76],[1.09,3.47],[1.28,3.03],[1.36,2.50],[W,1.25],[1.31,.86],[1.14,.68]];
 const skin=(x,y)=>faceLength-.13*(Math.abs(x)/W)**4-.43*Math.max(0,y-2.25)-.17*Math.max(0,y-3.13)-.13*Math.max(0,1.11-y);
 const point=(s,x,y,bias=0)=>new T.Vector3(x,y,s*(skin(x,y)+bias));
 const mat=(color,opt={})=>new T.MeshStandardMaterial({color,roughness:.58,side:T.DoubleSide,...opt});
 const white=mat(R200_LIVERY.white),blue=mat(R200_LIVERY.navy),mold=mat(0x252b31),gray=mat(0x6c7476),iron=mat(0x343a40),rubber=mat(0x161b1c),hoseG=mat(0x5e7d89),hoseR=mat(0xa74537),hoseY=mat(0xb39b48);
 const circle=(x,y,r,n=24)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*Math.PI*2/n),y+r*Math.sin(i*Math.PI*2/n)]);
 function panelShape(s,outline,centre,bias,material,uv,sub=4,rings=5){
   const pos=[],uvs=[];
   const edges=outline.flatMap((a,i)=>{const b=outline[(i+1)%outline.length];return Array.from({length:sub},(_,k)=>a.map((x,j)=>x+(b[j]-x)*k/sub))});
   const pull=(p,t)=>[centre[0]+(p[0]-centre[0])*t,centre[1]+(p[1]-centre[1])*t];
   const triangle=(a,b,c)=>{for(const p of [a,b,c]){pos.push(...point(s,...p,bias).toArray());if(uv)uvs.push(...uv(p));}};
   for(let i=0;i<edges.length;i++)for(let j=0;j<rings;j++){
     const a=edges[i],b=edges[(i+1)%edges.length],f=j/rings,t=(j+1)/rings;
     triangle(pull(a,f),pull(a,t),pull(b,t));if(j)triangle(pull(a,f),pull(b,t),pull(b,f));
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.computeVertexNormals();
   g.add(new T.Mesh(geo,material));
 }
 const bx=(m,w,h,l,x,y,z)=>{
   const v=new T.Mesh(new T.BoxGeometry(w,h,l),m);v.position.set(x,y,z);g.add(v);return v;
 };
 const connect=(a,b,r,m)=>{
   const d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),8),m);
   o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(o);
 };
 const span=h-1.48;
 const section=z=>profile.map(([x,y])=>new T.Vector3(y>2.97?Math.sign(x)*Math.min(1.414,Math.abs(x)*1.12):Math.sign(x)*Math.min(W,Math.abs(x)*1.055),y,z));
 const hull=[];
 let left=section(-span);
 for(let j=1;j<=55;j++){
   const right=section(-span+2*span*j/55);
   for(let k=0;k<profile.length;k++){
     const n=(k+1)%profile.length;
     for(const v of [left[k],left[n],right[n],left[k],right[n],right[k]])hull.push(...v.toArray());
   }
   left=right;
 }
 const hullGeo=new T.BufferGeometry();hullGeo.setAttribute('position',new T.Float32BufferAttribute(hull,3));hullGeo.computeVertexNormals();
 g.add(new T.Mesh(hullGeo,white));
 for(const s of [1,-1]){
   // Cab side and front are one continuous shell, with sloping cheeks under the roof.
   const aft=section(s*span);
   const len=profile.length,verts=[];
   for(let j=0;j<len;j++){
      const k=(j+1)%len,a=point(s,...profile[j]),b=point(s,...profile[k]),c=aft[k],d=aft[j];
      for(const v of [a,b,c,a,c,d])verts.push(...v.toArray());
   }
   const bevel=new T.BufferGeometry();bevel.setAttribute('position',new T.Float32BufferAttribute(verts,3));bevel.computeVertexNormals();g.add(new T.Mesh(bevel,white));
   const uv=([x,y])=>[x/(2*W)+.5,(y-.60)/3.22];
   if(typeof document!=='undefined'){
     const canvas=document.createElement('canvas');canvas.width=768;canvas.height=864;
     const night=document.createElement('canvas');night.width=canvas.width;night.height=canvas.height;
     const pm=(c,p)=>{const [u,v]=uv(p);return [u*c.width,(1-v)*c.height]};
     function paint(c,n){
       const k=c.getContext('2d');
       function poly(points,fill,lineWidth=0){
         k.beginPath();for(let i=0;i<points.length;i++)k[i?'lineTo':'moveTo'](...pm(c,points[i]));
         if(lineWidth){k.lineCap='round';k.lineJoin='round';k.lineWidth=lineWidth;k.strokeStyle=fill;k.stroke();}
         else{k.closePath();k.fillStyle=fill;k.fill();}
       }
       const oval=(x,y,w,h,col)=>poly(circle(x,y,1).map(([a,b])=>[x+(a-x)*w,y+(b-y)*h]),col);
       const txt=(text,x,y,h,col,weight='bold')=>{
         k.font=weight+' '+h+'px system-ui,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillStyle=col;
         k.fillText(text,...pm(c,[x,y]));
       };
       const shade=k.createLinearGradient(0,0,c.width,c.height);shade.addColorStop(0,'#f7f7f2');shade.addColorStop(.50,'#edeeed');shade.addColorStop(1,'#c7cbc9');
       k.fillStyle=shade;k.fillRect(0,0,c.width,c.height);
       poly([[-1.43,1.21],[-1.19,.73],[1.19,.73],[1.43,1.21],[1.35,1.41],[-1.35,1.41]],'#41494d');
       poly([[-1.29,2.48],[-1.255,2.83],[-1.09,3.21],[-.84,3.40],[.84,3.40],[1.09,3.21],[1.255,2.83],[1.29,2.48],[.98,2.34],[-.98,2.34]],'#222a32');
       for(const sign of [-1,1]){
         const f=p=>p.map(([x,y])=>[x*sign,y]);
         const win=k.createLinearGradient(0,pm(c,[0,3.2])[1],0,pm(c,[0,2.4])[1]);win.addColorStop(0,'#697b87');win.addColorStop(.54,'#415869');win.addColorStop(1,'#213342');
         poly(f([[.027,2.41],[1.01,2.43],[1.205,2.53],[1.176,2.83],[1.025,3.158],[.81,3.32],[.027,3.32]]),win);
         poly(f([[.083,3.18],[1.032,2.97],[.98,3.115],[.82,3.251],[.082,3.27]]),'rgba(193,209,216,.18)');
         poly(f([[.30,2.42],[.47,2.65],[.79,2.96]]),'#20262a',5);
         poly(f([[.54,2.716],[.86,3.021]]),'#181e22',7);
         oval(sign*.30,2.42,.042,.044,'#172024');
         const x=sign*1.075;
         poly(f([[.83,1.61],[1.28,1.66],[1.252,1.96],[.91,1.94]]),'#242c34');
         oval(x,1.80,.101,.098,'#879095');oval(x,1.80,.074,.073,'#ddded9');
         oval(sign*.912,1.795,.060,.060,'#733738');
         poly(f([[1.235,2.116],[1.177,2.148],[1.155,2.084],[1.206,2.065]]),'#6c7a7a');
       }
       oval(-.154,3.556,.072,.066,'#394651');oval(.154,3.556,.072,.066,'#394651');
       oval(-.154,3.556,.052,.050,'#dadfd9');oval(.154,3.556,.052,.050,'#dadfd9');
       txt('R201',.67,3.515,45,'#233340','800');
       txt('TR',-.02,1.865,105,'#2a3540','900');
       txt('臺灣鐵路',0,1.535,26,'#37434b','600');
       if(n){k.fillStyle='rgba(0,0,0,.31)';k.fillRect(0,0,c.width,c.height);}
     }
     paint(canvas,false);paint(night,true);
     const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
     const material=mat(0xffffff,{map:tex});
     material.userData.cpuSign=canvas;material.userData.cpuSignNight=night;
     panelShape(s,profile,[0,2.17],.015,material,uv,5,6);
   }else panelShape(s,profile,[0,2.17],.015,white,null,1,1);
   // Put three-dimensional hardware on top of (not behind) the face.
   const coupler=skin(0,1.06);
   bx(iron,.71,.36,.46,0,.98,s*(coupler+.10));
   bx(rubber,.41,.22,.28,0,1.02,s*(coupler+.435));
   bx(gray,.27,.118,.095,.065,1.025,s*(coupler+.57));
   bx(iron,2.40,.173,.465,0,.665,s*(faceLength-.30));
   bx(gray,1.99,.094,.32,0,.535,s*(faceLength-.03));
   for(const side of [-1,1]){
      const x=side*1.10;
      for(const j of [0,1,2])bx(gray,.27,.053,.27,side*1.19,.68+j*.168,s*(h-.641));
      connect(point(s,x,1.32,.060),point(s,x-.042*side,1.03,.13),.025,gray);
      for(const [j,m] of [hoseR,hoseY,hoseG].entries()){
        const x=side*(.53+j*.199),a=point(s,x,1.28-(j%2)*.086,.10),b=point(s,x+side*.066,1.085-(j%2)*.08,.25),c=point(s,x+side*.025,.885-(j%2)*.05,.29),d=point(s,x-side*.133,.918,.39);
        connect(a,b,.041,m);connect(b,c,.033,rubber);connect(c,d,.030,rubber);
        bx(m,.085,.074,.142,d.x,d.y,d.z);
      }
      if(s>0){
        for(const [x,y,r] of [[side*1.075,1.80,.055],[side*.154,3.556,.040]])panelShape(s,circle(x,y,r,14),[x,y],.084,lights,null,1,1);
      }
      const xx=side*1.424,z=s*(h-1.86);
      bx(mold,.028,1.923,.57,xx,2.25,z);
      bx(white,.034,1.83,.496,xx+side*.013,2.259,z);
      bx(blue,.031,.62,.391,xx+side*.035,2.845,z);
      const H=side*1.465;
      connect(new T.Vector3(H,2.25,z+s*.335),new T.Vector3(H,1.64,z+s*.335),.024,gray);
   }
 }
}

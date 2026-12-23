// P.31 visual features, not a load path or a railway attachment detail.
export function drawGallery({T,cat,ribbon,project,box,material,landing}){
 cat=cat.slice(0,-1); // Rendering stops flush at the cut, while navigation overlaps the landing.
 const rim=material(0x526564),soffit=material(0x7f8880),deck=material(0x838783);
 const joint=material(0x676e6b),edgeSteel=material(0x647074);
 const warm=material(0xa47d53),glow=material(0xfcdfa2);
 const screen=new T.MeshStandardMaterial({color:0x99bdc9,transparent:true,opacity:.21,depthWrite:false,roughness:.33,side:T.DoubleSide});
 glow.emissive.setHex(0xffc76c);glow.emissiveIntensity=.42;
 ribbon(cat,4.38,deck,project);
 ribbon(cat.map(([x,z,y])=>[x,z,y-.26]),4.38,soffit,project);
 const g=new T.Group();g.name='露天站外廊道｜欄杆與步道照明';project.add(g);
 const normal=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l];};
 function edge(i,w){
   const b=cat[i],a=i===0?normal(b,cat[1]):normal(cat[i-1],b),c=i===cat.length-1?a:normal(b,cat[i+1]);
   const d=1+a[0]*c[0]+a[1]*c[1];return [b[0]+(a[0]+c[0])*w/d,b[1]+(a[1]+c[1])*w/d,b[2]];
 }
 // Miter the two rail lines through the bend so neither barricades the path.
 for(const side of [-1,1])for(let i=1;i<cat.length;i++){
   const a=edge(i-1,side*2.12),b=edge(i,side*2.12),dx=b[0]-a[0],dz=b[1]-a[1],h=b[2]-a[2],len=Math.hypot(dx,dz);
   const p=new T.Group();p.position.set(a[0],a[2],a[1]);p.rotation.y=Math.atan2(-dz,dx);g.add(p);
   for(const [y,m,w] of [[-.17,edgeSteel,.245],[1.06,warm,.105]]){
     const o=box(len*.5,h*.5+y,0,Math.hypot(len,h)+.035,w,w,m,p);o.rotation.z=Math.atan2(h,len);
   }
   const n=Math.max(1,Math.ceil(len/2.05)),step=len/n;
   for(let j=0;j<n;j++){
     const x=(j+.5)*step,y=h*x/len;
     box(j*step,h*j/n+.6,0,.074,1.19,.081,rim,p);
     for(let k=1;k<=5;k++)box(j*step+step*k/6,h*(j+k/6)/n+.52,0,.023,.91,.024,rim,p);
     if(side===1&&i<cat.length-3){
       const pane=box(x,y+.64,-.031,step-.055,1.08,.039,screen,p);pane.rotation.z=Math.atan2(h,len);
     }
     if(j%2===0)box(x,y+.19,-side*.115,.33,.065,.075,glow,p);
   }
 }
 for(let i=1;i<cat.length;i++){
   const a=cat[i-1],b=cat[i],dx=b[0]-a[0],dz=b[1]-a[1],h=b[2]-a[2],l=Math.hypot(dx,dz),n=Math.ceil(l/4.5);
   const p=new T.Group();p.position.set(a[0],a[2],a[1]);p.rotation.y=Math.atan2(-dz,dx);g.add(p);
   for(let j=0;j<n;j++){const t=(j+.5)/n;box(l*t,h*t+.012,0,.035,.01,4.05,joint,p);}
 }
 const [lx,lz,y]=landing;
 // Public landing is outside the station envelope, not a paid platform.
 const gate=new T.Group();gate.position.set(lx,y,lz);g.add(gate);
 const sign=(word,sub)=>{
   const c=document.createElement('canvas');c.width=512;c.height=144;const g=c.getContext('2d');
   g.fillStyle='#263d3b';g.fillRect(0,0,512,144);g.fillStyle='#edba77';g.fillRect(0,0,8,144);
   g.fillStyle='#fff2d8';g.font='700 49px system-ui';g.fillText(word,30,66);
   g.fillStyle='#d4ded4';g.font='29px system-ui';g.fillText(sub,33,113);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
   const m=new T.MeshBasicMaterial({map,side:T.DoubleSide});m.userData.cpuSign=c;
   return m;
 };
 const back=box(1.83,1.13,.45,2.04,.59,.14,rim,gate);back.rotation.y=-.70;
 const facade=new T.Mesh(new T.PlaneGeometry(2.02,.58),sign('高架宜蘭站','站外公共層｜設計示意'));facade.position.set(1.87,1.13,.388);facade.rotation.y=Math.PI-.70;gate.add(facade);
 box(1.83,.58,.45,.11,1.12,.11,rim,gate);
 return {setNight(on){glow.emissiveIntensity=on?2.2:.42;}};
}

// p.23 south parapet strip and curved lamps; p.26 low rail washers;
// p.30 sheltered lookout, amber edge lights. Positions are illustrative.
export function illuminateBridge({T,project,onDeck,ribbon,box,material,webgl}){
 const staticG=new T.Group(), emit=new T.Group();staticG.name='照明燈具｜1209';emit.name='橋面夜景｜低位暖光';project.add(staticG,emit);
 const frame=material(0x595c56),al=material(0x9e9d88),timber=material(0x8d6948);
 const amber=new T.MeshStandardMaterial({color:0xffd48d,emissive:0xffb368,emissiveIntensity:2.0,roughness:.4,side:T.DoubleSide});
 const pool=new T.MeshBasicMaterial({color:0xeba75b,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide});
 const pool2=new T.MeshBasicMaterial({color:0xffc17b,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
 const pnts=[];
 function strip(from,to,off,y,w,m,g=emit){const n=Math.ceil((to-from)/1.4);ribbon(Array.from({length:n+1},(_,i)=>onDeck(from+i/n*(to-from),off,y)),w,m,g);}
 for(const [a,b] of [[17,49],[50,102],[103,126],[140,188],[190,210],[216,229],[236,252],[258,267]])
   for(let s=a;s<b-.85;s+=4.4)strip(s,Math.min(b,s+3.75),6.09,.49,.068,amber);
 function at(s,o,h,W,H,L,m,g=staticG){
  const [x,z,y]=onDeck(s,o,h), q=onDeck(s+.22,o),p=onDeck(s,o),mesh=box(x,y,z,W,H,L,m,g);mesh.rotation.y=Math.atan2(p[1]-q[1],q[0]-p[0]);
  return [x,z,y];
 }
 function wash(s,o,r=1,fade=.65){
   const [x,z,y]=onDeck(s,o,.15), [, ,later]=onDeck(s+1,o,.15),q=onDeck(s+1,o),L=Math.hypot(q[0]-x,q[1]-z);
   for(const [mul,m] of [[1,pool],[.59,pool2]]){
     const m0=new T.Mesh(new T.CircleGeometry(r*mul,12),m);m0.position.set(x,y+mul*.003,z);m0.rotation.set(-Math.PI/2,Math.atan2(later-y,L),0);m0.scale.set(1.30,fade,1);emit.add(m0);
   }
 }
 function tube(points,r,mat){
   const curve=new T.CatmullRomCurve3(points.map(([x,z,y])=>new T.Vector3(x,y,z)));
   const obj=new T.Mesh(new T.TubeGeometry(curve,13,r,6),mat);staticG.add(obj);
 }
 for(const s of [27,48,70,93,128,150,177,203,225]){
   tube([[6.13,0],[6.13,3.3],[6.11,3.94],[5.97,4.26],[5.40,4.34],[4.80,4.34]].map(([o,e])=>onDeck(s,o,e)),.068,frame);
   at(s,4.74,4.32,.19,.125,.49,al);pnts.push(at(s,4.74,4.247,.13,.043,.43,amber,emit));wash(s,4.31,1.9);
 }
 for(const [s,o] of [[107,5.15],[113.8,5.65],[115,-5.54],[121,-5.65],[145,5.73],[153,5.69],[161,-5.71],[168,-5.73],[178,5.74],[187,-5.72],[239,-5.57],[248,-5.61],[253,5.93],[262,-5.92]]){
   at(s,o,.26,.17,.42,.16,frame);
   pnts.push(at(s,o,.308,.153,.129,.163,amber,emit));wash(s,o-(o>0?.61:-.61),.83,.8);
 }
 // Open-sided viewing shelter in p.30 is distinct from the roofless corridor.
 for(const s of [240.5,254.5])for(const o of [-5.74,-3.20])at(s,o,1.48,.13,2.96,.13,frame);
 strip(240.0,255.0,-4.46,3.02,2.95,timber,staticG);
 strip(240.0,255.0,-4.46,3.09,3.02,frame,staticG);
 for(const s of [242,246,250,254]){pnts.push(at(s,-4.53,2.98,.25,.078,.28,amber,emit));wash(s,-4.01,1.01);}
 // Separate task lights for skating, so the adjacent warm path lights stay as designed.
 const sportMat=new T.MeshStandardMaterial({color:0xfff6e2,emissive:0xffedd2,emissiveIntensity:3.1,side:T.DoubleSide});
 const sport=[];
 for(const [s,side,aim] of [[56,-5.64,55],[64,-5.64,66],[73,1.48,72],[81,-5.64,83],[91,1.48,90],[99,-5.64,99]]){
   at(s,side,.11,.44,.22,.40,frame);
   at(s,side,2.51,.138,5.02,.138,frame);
   const inward=side<0?1:-1;
   tube([[side,4.94],[side+inward*.24,5.02],[side+inward*.49,5.07]].map(([o,y])=>onDeck(s,o,y)),.066,frame);
   const [x,z,y]=onDeck(s,side+inward*.58,5.05);
   const [xx,zz,yy]=onDeck(aim,-1.55,.38);
   const from=new T.Vector3(x,y,z),to=new T.Vector3(xx,yy,zz),d=to.clone().sub(from).normalize();
   const shell=box(x,y,z,.63,.36,.22,frame,staticG);
   const face=box(x+d.x*.124,y+d.y*.124,z+d.z*.124,.51,.255,.042,sportMat,emit);
   for(const m of [shell,face])m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d);
   if(webgl){
     const spot=new T.SpotLight(0xfff1da,315,21,.70,.72,1.62);
     spot.position.copy(from).addScaledVector(d,.16);spot.target.position.copy(to);
     emit.add(spot,spot.target);sport.push(spot);
   }
 }
 const under=[];
 if(webgl)for(let i=0;i<3;i++){
   const L=new T.PointLight(0xffc688,13,12,2);emit.add(L);under.push(L);
 }
 function setNight(on){emit.visible=on;}
 function follow(camera,night){
   if(!night)return;
   for(const s of sport)s.visible=s.position.distanceToSquared(camera.position)<24500;
   if(!under.length)return;
   const [x,y,z]=[camera.position.x,camera.position.y,camera.position.z];
   const near=pnts.map(p=>[p,(p[0]-x)**2+(p[1]-z)**2+(p[2]-y)**2]).sort((a,b)=>a[1]-b[1]);
   under.forEach((L,i)=>{const p=near[i];L.visible=p[1]<750;if(L.visible)L.position.set(p[0],p[2]-.10,p[1]);});
 }
 return {setNight,follow};
}

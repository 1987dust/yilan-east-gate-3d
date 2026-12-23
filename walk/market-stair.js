// Design model of the street stair, not a construction or dimensioned drawing.
export function drawMarketStair({T,S,project,box,ribbon,material,webgl}){
 const group=new T.Group(),lamps=new T.Group();group.name='宜興路東側橋側轉入中軸｜兩墩之間下樓';project.add(group);group.add(lamps);
 const slab=material(0x8f8f86),iron=material(0x343a3a),edge=material(0xd3ccc0),grip=material(0xac8850);
 const bronze=material(0x9b8871);
 const glow=new T.MeshStandardMaterial({color:0xffe7b0,emissive:0xffb95d,emissiveIntensity:2.6});
 const {landings,flights}=S;
 const mid=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
 for(const [a,b] of landings){
   box((a[0]+b[0])/2,a[2]-.15,(a[1]+b[1])/2,b[0]-a[0],.30,b[1]-a[1],slab,group);
 }
 box(S.top[0],S.top[2]+.009,S.top[1]-.68,1.99,.024,.43,grip,group);
 for(let x=-.91;x<.99;x+=.14)for(const z of [-.83,-.695,-.56])
   box(S.top[0]+x,S.top[2]+.026,S.top[1]+z,.043,.017,.043,edge,group);
 for(const {a,b,width} of flights){
   const length=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.ceil((a[2]-b[2])/.167),angle=Math.atan2(b[0]-a[0],b[1]-a[1]),left=[Math.cos(angle),-Math.sin(angle)];
   function piece(p,off,h,w,t,l,mat,g=group){const r=box(p[0]+off*left[0],p[2]+h,p[1]+off*left[1],w,t,l,mat,g);r.rotation.y=angle;return r;}
   for(let i=0;i<n;i++){
     const p=mid(a,b,(i+.5)/n),j=mid(a,b,(i+.94)/n);
     piece(p,0,-.155,width,.36,length/n+.013,slab);
     piece(j,0,-.155+(i+1)/n*.05+.183,width-.07,.014,.034,edge).position.y=p[2]+.029;
   }
   for(const sign of [-1,1]){
    const from=new T.Vector3(a[0]+sign*left[0]*(width/2-.18),a[2]-.30,a[1]+sign*left[1]*(width/2-.18));
    const to=new T.Vector3(b[0]+sign*left[0]*(width/2-.18),b[2]-.30,b[1]+sign*left[1]*(width/2-.18));
    const d=to.clone().sub(from),p=from.clone().lerp(to,.5);
    box(p.x,p.y,p.z,d.length(),.27,.135,iron,group).quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize());
    for(const [offset,y,w,mat] of [[width/2,1.01,.075,iron],[width/2-.055,.84,.062,bronze]]){
     ribbon([a,b].map(([x,z,h])=>[x+sign*left[0]*offset,z+sign*left[1]*offset,h+y]),w,mat,group);
     if(y<.9) ribbon([a,b].map(([x,z,h])=>[x+sign*left[0]*(offset-.019),z+sign*left[1]*(offset-.019),h+y-.026]),.045,glow,lamps);
    }
    for(let d=0;d<=length+.02;d+=.146){
     const p=mid(a,b,Math.min(1,d/length));
     piece(p,sign*width/2,.50,d%1.45<.146?.056:.022,.98,.041,iron);
     if(d%1.46<.146)piece(p,sign*(width/2-.06),.32,.044,.084,.132,glow,lamps);
    }
   }
 }
 const [a,b]=landings[1];
 for(const z of [a[1]+.075,b[1]-.075]){
   const xStop=z>0.5*(a[1]+b[1])?b[0]-1.46:b[0];
   box((a[0]+xStop)/2,a[2]+1,z,xStop-a[0],.063,.069,iron,group);
   for(let x=a[0]+.06;x<xStop;x+=.156)box(x,a[2]+.51,z,.034,1.02,.036,iron,group);
 }
 // Two concrete columns bracket the central flight, with longitudinal girders above.
 const [bx,bz]=S.bent, concrete=material(0x66625a),recess=material(0x484540),tile=material(0xb5a995);
 const wood=material(0x806046),grid=material(0xc4a14b);
 for(const side of [-1,1]){
   const z=bz+side*3.55;
   box(bx,3.67,z,2.37,7.34,1.44,concrete,group);
   box(bx+.01,3.10,z+side*.14,2.4,6.20,.48,material(0x69655c),group);
   box(bx+.1,6.3,z-side*.74,.34,.32,.31,iron,group);
   box(bx+.1,6.12,z-side*.75,.23,.03,.23,glow,lamps);
   for(let j=0;j<8;j++){
     const off=(j-3.5)*.163, h=3.2+(j%4)*.55;
     box(bx-1.187,h,z+off,.014,h*1.78,.014,j%2===0?recess:concrete,group);
   }
   if(webgl){
    const l=new T.PointLight(0xffc077,38,11,1.65);
    l.position.set(bx+.1,5.96,z-side*.98);lamps.add(l);
   }
 }
 box(bx,7.78,bz,2.47,1.14,9.03,concrete,group);
 const at=(s,o)=>S.axis(s,o);
 for(let o=-5.95;o<=6;o+=1.36){
   const A=at(208,o),B=at(268,o),dx=B[0]-A[0],dz=B[1]-A[1],p=box((A[0]+B[0])/2,7.88,(A[1]+B[1])/2,Math.hypot(dx,dz),.72,.52,o>0?concrete:recess,group);
   p.rotation.y=Math.atan2(-dz,dx);
 }
 const [u,v]=landings[2];
 for(let x=u[0]+.31;x<v[0]-.12;x+=.49)box(x,.172,(u[1]+v[1])/2,.015,.007,v[1]-u[1]-.04,tile,group);
 for(let z=u[1]+.31;z<v[1]-.12;z+=.49)box((u[0]+v[0])/2,.172,z,v[0]-u[0]-.04,.007,.015,tile,group);
 const [px,pz]=S.planter;
 box(px,.36,pz,1.10,.52,.85,iron,group);box(px+.75,.60,pz,1.05,.13,.64,wood,group);
 for(let j=0;j<18;j++){
   const blade=box(px+(Math.sin(j*31)*.45),.76+(j%3)*.115,pz+Math.cos(j*39)*.29,.036,.60+(j%5)*.09,.07,material([0x616e34,0x829048,0x9ba15a][j%3]),group);
   blade.rotation.set(Math.cos(j*19)*.47,0,Math.sin(j*13)*.47);
 }
 for(const k of [-1,1]){
   const z=S.exit[1]+k*1.92,x=S.exit[0]-.17;
   box(x,.58,z,.14,.90,.14,iron,group);box(x,1.028,z,.126,.028,.126,glow,lamps);
 }
 // Yellow keep-clear box and curb-side white markings are drawn as in the study,
 // rather than showing a continuous zebra through the middle of the junction.
 const [shore,portal]=S.crossing;
 const L=Math.hypot(portal[0]-shore[0],portal[1]-shore[1]),yaw=Math.atan2(portal[0]-shore[0],portal[1]-shore[1]);
 const p=(x,z)=>[shore[0]+Math.cos(yaw)*x+Math.sin(yaw)*z,shore[1]-Math.sin(yaw)*x+Math.cos(yaw)*z];
 const paint=(a,b,w,m)=>{
   const A=p(...a),B=p(...b),obj=box((A[0]+B[0])/2,.139,(A[1]+B[1])/2,w,.011,Math.hypot(A[0]-B[0],A[1]-B[1]),m,group);
   obj.rotation.y=Math.atan2(B[0]-A[0],B[1]-A[1]);
 };
 const lo=3.8,hi=L-2.3,w=7.8;
 ribbon([[0,.67],[0,L-.30]].map(([x,z])=>[...p(x,z),.115]),18.0,material(0x666e6b),group);
 // Curb-side hoops frame the platform and keep the middle open.
 for(const sign of [-1,1]){
   const inner=sign*1.26,outer=sign*2.07,z=-.14;
   for(const x of [inner,outer]){
     const [a,b]=p(x,z);box(a,.55,b,.045,.88,.045,bronze,group);
   }
   const [a,b]=p((inner+outer)/2,z);
   box(a,.985,b,.81,.045,.045,bronze,group).rotation.y=yaw;
 }
 for(const k of [-1,1]){
   paint([k*w,lo],[k*w,hi],.12,grid);
   paint([-w,k<0?lo:hi],[w,k<0?lo:hi],.12,grid);
   for(let c=lo-w;c<hi+w;c+=2.6){
     const a=Math.max(-w,lo-c),b=Math.min(w,hi-c);
     if(b-a>.08)paint([k*a,c+a],[k*b,c+b],.073,grid);
   }
 }
 for(const s of [1.55,L-1.0])for(let i=-6;i<=6;i++)paint([i*1.02,s-.70],[i*1.02,s+.70],.42,edge);
 return {setNight(on){lamps.visible=on;}};
}

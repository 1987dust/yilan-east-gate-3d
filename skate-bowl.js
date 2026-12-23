// Plan stationing from the user's 1209 drawings p. 22; model depths are study volumes, not a survey.
export const skateWidth=4.8, skateOff=-1.55, half=skateWidth/2;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const ss=(a,b,x)=>{const s=clamp((x-a)/(b-a),0,1);return s*s*(3-2*s)};
export function bowlBack(x){return 62+half*(1-Math.sqrt(Math.max(0,1-(x/half)**2)))}
export function skateHeight(s,w=0){
 const x=clamp(w,-half,half),back=bowlBack(x);
 const backWall=(1-clamp((s-back)/2.36,0,1))**2.25;
 const sideWall=(1-clamp((half-Math.abs(x))/1.47,0,1))**2.27 * (1-ss(68.1,70.2,s));
 const corner=1-(1-backWall)*(1-sideWall);
 const waves=s>=78&&s<=96?.30*(1-Math.cos((s-78)*Math.PI/4.5))*ss(78,80,s)*(1-ss(94,96,s)):0;
 const rollout=s>=96?.40*ss(96,101.5,s):0;
 return .14+.98*corner+waves+rollout;
}
export function addSkateBowl({T,group,onDeck,surface,concrete,metal,dayTexture=true}){
 const playing=surface.clone(),buffer=concrete.clone();
 playing.userData.sportSurface=true;buffer.userData.sportSurface=true;
 const vv=(s,x,y=0)=>{const p=onDeck(s,skateOff+x,y);return new T.Vector3(p[0],p[2],p[1])};
 const t=(s,x)=>vv(s,x,skateHeight(s,x));
 const paint=new T.MeshStandardMaterial({color:0xe9dfc4,roughness:.96,side:T.DoubleSide});
 const dark=new T.MeshStandardMaterial({color:0x343c3e,roughness:.67,metalness:.27,side:T.DoubleSide});
 const ribs=new T.MeshStandardMaterial({color:0x79785f,roughness:.86,side:T.DoubleSide});
 const mass=new T.MeshStandardMaterial({color:0x909082,roughness:.99,side:T.DoubleSide});
 function geo(rows,cols,fn,mat){const v=[],uv=[],ids=[];
   for(let a=0;a<=rows;a++)for(let b=0;b<=cols;b++){const p=fn(a/rows,b/cols);v.push(p.x,p.y,p.z);uv.push(p.x*.34,p.z*.34);
     if(a>0&&b>0){let j=a*(cols+1)+b;ids.push(j-cols-2,j-cols-1,j,j-cols-2,j,j-1)}}
   const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(v,3));f.setAttribute('uv',new T.Float32BufferAttribute(uv,2));f.setIndex(ids);f.computeVertexNormals();const o=new T.Mesh(f,mat);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;
 }
 // 50–62 differs from the bowl: flat buffer on the same native deck gradient.
 geo(12,12,(u,q)=>vv(50+12*u,(q-.5)*skateWidth,.15),buffer);
 // Keep the mouth open toward the east, close the west wall by using a half-ellipse in plan.
 geo(42,28,(u,q)=>{let x=(q-.5)*skateWidth, s=bowlBack(x)+(70.2-bowlBack(x))*u;return t(s,x)},playing);
 geo(43,12,(u,q)=>t(70.2+(102-70.2)*u,(q-.5)*skateWidth),playing);
 const edge=[];
 for(let j=28;j>=0;j--)edge.push([70.08-(70.08-64.4)*(28-j)/28,-half]);
 for(let j=1;j<=40;j++){let a=-Math.PI/2+Math.PI*j/40; edge.push([62+half*(1-Math.cos(a)),half*Math.sin(a)]);}
 for(let j=1;j<=28;j++)edge.push([64.4+(70.08-64.4)*j/28,half]);
 const N=edge.length;
 let v=[],idx=[],uv=[];
 for(let j=0;j<N;j++){
   const [s,x]=edge[j],p=t(s,x),q=vv(s,x,.152);
   v.push(p.x,p.y,p.z,q.x,q.y,q.z);uv.push(j/8,1,j/8,0);
   if(j){const n=j*2;idx.push(n-2,n,n-1,n,n+1,n-1)}
 }
 const fa=new T.BufferGeometry();fa.setAttribute('position',new T.Float32BufferAttribute(v,3));fa.setAttribute('uv',new T.Float32BufferAttribute(uv,2));fa.setIndex(idx);fa.computeVertexNormals();
 const fascia=new T.Mesh(fa,mass);fascia.castShadow=true;group.add(fascia);
 const yaxis=new T.Vector3(0,1,0), bx=new T.BoxGeometry(1,1,1), tube=new T.CylinderGeometry(1,1,1,6);
 function pipe(a,b,r,mat,cyl=true){const d=b.clone().sub(a),g=new T.Mesh(cyl?tube:bx,mat);
  g.position.copy(a).lerp(b,.5);g.quaternion.setFromUnitVectors(yaxis,d.clone().normalize());g.scale.set(r,d.length(),r);g.castShadow=true;group.add(g);return g;}
 let last;
 for(let j=0;j<N;j+=2){
  const [s,x]=edge[j],a=t(s,x),bottom=vv(s,x,.17);
  if(last)pipe(last,a,.042,metal??dark);
  if(j%4===0&&a.y-bottom.y>.09)pipe(bottom,a,.065,ribs,false);
  last=a;
 }
 const meshOutline=edge.filter((_,i)=>i%5===0);
 const cageCanvas=document.createElement('canvas');cageCanvas.width=cageCanvas.height=64;const c=cageCanvas.getContext('2d');
 c.strokeStyle='rgba(62,73,72,.72)';c.lineWidth=1.55;for(let x=-64;x<128;x+=12){c.beginPath();c.moveTo(x,0);c.lineTo(x+64,64);c.moveTo(x,0);c.lineTo(x-64,64);c.stroke()}
 const texture=new T.CanvasTexture(cageCanvas);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(2,2);texture.colorSpace=T.SRGBColorSpace;
 const cageMat=new T.MeshStandardMaterial({map:texture,transparent:true,alphaTest:.055,depthWrite:false,side:T.DoubleSide,color:0x616866,opacity:.64});
 const meshPlain=new T.MeshStandardMaterial({transparent:true,opacity:.135,side:T.DoubleSide,color:0xa7b0aa,depthWrite:false});
 let before;
 for(const [s,x] of meshOutline){
   const p=t(s,x).add(new T.Vector3(0,.03,0));const q=p.clone().add(new T.Vector3(0,.94,0));
   pipe(p,q,.028,dark);
   if(before){
     pipe(q,before[1],.023,dark);const [A,B]=before;
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute([A.x,A.y,A.z,p.x,p.y,p.z,q.x,q.y,q.z,B.x,B.y,B.z],3));
     geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
     group.add(new T.Mesh(geo,dayTexture?cageMat:meshPlain));
   }
   before=[p,q];
 }
 // The buffer closes toward 舊城東路; the through-walkway is not part of these rails.
 const stop=50.45;
 for(let i=0;i<3;i++){const x=-half+i*half;const p=vv(stop,x,.15);pipe(p,p.clone().add(new T.Vector3(0,1.15,0)),.043,dark);}
 for(const y of [.23,1.14])pipe(vv(stop,-half,y),vv(stop,half,y),.056,dark,false);
 for(const x of [-half,half])geo(18,1,(u,q)=>vv(50+12*u,x+(q-.5)*.064,.165),paint);
 return {backWest:62,mouth:70.2,width:4.8};
}

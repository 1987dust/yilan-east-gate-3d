import {sampleRail,westFascia} from './rail.js';
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function gallerySuspensionSpecs(cat,track){
 const len=track.getLength();
 function nearest(A){
  let best=0,dist=Infinity;
  function look(s){
    const P=sampleRail(track,s,westFascia(track,s),13.47);
    const d=(P[0]-A[0])**2+(P[1]-A[1])**2;
    if(d<dist){best=s;dist=d;}
  }
  for(let s=0;s<=len;s+=3)look(s);
  const prev=best;
  for(let s=Math.max(0,prev-3);s<=Math.min(len,prev+3);s+=.14)look(s);
  return sampleRail(track,best,westFascia(track,best),13.47);
 }
 const rows=[];let travel=0,next=6.1;
 for(let i=1;i<cat.length-1;i++){
   const a=cat[i-1],b=cat[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),d=[-dz/l,dx/l];
   if(l<.001)continue;
   while(next<travel+l){
    const centre=mix(a,b,(next-travel)/l);
    next+=8.7;
    if(centre[1]<-147||centre[1]>115)continue; // station and cut-face landings are distinct
    const lower=[centre[0]+d[0]*2.21,centre[1]+d[1]*2.21,centre[2]-.19];
    const upper=nearest(lower),gap=Math.hypot(upper[0]-lower[0],upper[1]-lower[1]);
    if(gap<1.3||gap>6.55)continue;
    const railOut=[Math.cos(upper[3]),-Math.sin(upper[3])];
    if(railOut[0]*(lower[0]-upper[0])+railOut[1]*(lower[1]-upper[1])<1.1)continue;
    const outer=[centre[0]-d[0]*2.18,centre[1]-d[1]*2.18,centre[2]-.29];
    rows.push({centre,lower,upper,outer,gap,railOut});
   }
   travel+=l;
 }
 return rows;
}
export function drawSuspension({T,trackCurve,cat,project,box,material}){
 const rows=gallerySuspensionSpecs(cat,trackCurve),G=new T.Group();
 G.name='1209 p30–31｜梁側錨板、斜吊桿與廊道鋼梁（示意）';project.add(G);
 const raw=material(0x9f9c90),gun=material(0x535f62),bolt=material(0xc9c8b9),deckSteel=material(0x657073);
 raw.metalness=.45;raw.roughness=.49;
 const V=([x,z,y])=>new T.Vector3(x,y,z),axis=new T.Vector3(0,1,0);
 function tube(P,Q,r,m,sides=9){
  const A=V(P),B=V(Q),D=B.clone().sub(A);
  const o=new T.Mesh(new T.CylinderGeometry(r,r,D.length(),sides),m);
  o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(axis,D.normalize());G.add(o);
 }
 function rect(P,Q,w,h,m){
   const A=V(P),B=V(Q),D=B.clone().sub(A),C=A.add(B).multiplyScalar(.5);
   const o=box(C.x,C.y,C.z,D.length()+.045,h,w,m,G);
   o.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),D.normalize());
 }
 for(const {centre,lower,upper,outer,railOut} of rows){
   const [x,z,y,angle]=upper,[nx,nz]=railOut,face=new T.Group();
   face.position.set(x,y,z);face.rotation.y=angle;G.add(face);
   box(.015,0,0,.142,.57,.45,gun,face);
   for(const y of [-.204,.204])for(const z of [-.152,.152])box(.117,y,z,.065,.066,.069,bolt,face);
   box(.19,0,0,.26,.17,.17,raw,face);
   const A=[x+nx*.29,z+nz*.29,y-.033], B=[lower[0],lower[1],lower[2]+.15];
   tube(A,B,.048,raw);
   tube(mix(A,B,.07),mix(A,B,.22),.079,bolt);
   tube(mix(A,B,.79),mix(A,B,.91),.065,raw);
   box(B[0],B[2]-.085,B[1],.26,.23,.33,gun,G);
   const inside=[lower[0],lower[1],centre[2]-.29];
   rect(inside,outer,.25,.20,deckSteel);
 }
 return rows;
}

import {HEMU_CLEAR_START,HEMU_SOUTH_CORNER,MARKET_PORTAL,HEMU_CANOPY_MIN,HEMU_CANOPY_MAX} from './market-route.js';
// A layered walkable surface: no rail tracks or skate basin are candidates.
const bounds=(lo,hi,count,fn)=>Array.from({length:count+1},(_,i)=>fn(lo+(hi-lo)*i/count,i));
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const finite=a=>a.every(Number.isFinite);
function makeNav(){
 const index=new Map(),blocks=[],size=6;
 const key=(x,z)=>Math.floor(x/size)+':'+Math.floor(z/size);
 function add(A,B,C,zone){
   const ax=A[0],az=A[1],bx=B[0]-ax,bz=B[1]-az,cx=C[0]-ax,cz=C[1]-az,det=bx*cz-bz*cx;
   if(Math.abs(det)<1e-6)return;
   const tri={A,B,C,bx,bz,cx,cz,det,zone};
   for(let i=Math.floor(Math.min(A[0],B[0],C[0])/size);i<=Math.floor(Math.max(A[0],B[0],C[0])/size);i++)
    for(let j=Math.floor(Math.min(A[1],B[1],C[1])/size);j<=Math.floor(Math.max(A[1],B[1],C[1])/size);j++){
      const k=i+':'+j; if(!index.has(k))index.set(k,[]);index.get(k).push(tri);
    }
 }
 function quads(rows,zone){
   for(let i=1;i<rows.length;i++){
     const [a,b]=rows[i-1],[c,d]=rows[i];add(a,b,c,zone);add(b,d,c,zone);
   }
 }
 const stripe=(rows,w,zone)=>{
   quads(rows.map((p,i)=>{
      const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)];
      const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,k=typeof w==='function'?w(p,i):w;
      return [-k,k].map(o=>[p[0]-dz/l*o,p[1]+dx/l*o,p[2]]);
   }),zone);
 };
 function surface(x,z,prev,epsilon=.39){
   let best=null,dy=Infinity;
   for(const {A,B,C,bx,bz,cx,cz,det,zone} of index.get(key(x,z))??[]){
     const dx=x-A[0],dz=z-A[1],u=(dx*cz-dz*cx)/det,v=(dz*bx-dx*bz)/det;
     if(u<-.0001||v<-.0001||u+v>1.0001)continue;
     const y=A[2]+u*(B[2]-A[2])+v*(C[2]-A[2]),diff=Math.abs(y-prev);
     if(diff<=epsilon&&diff<dy&&!blocks.some(b=>Math.abs(y-b.p[2])<.45&&dist([x,z],b.p)<b.r)){
       dy=diff;best=[x,z,y,zone];
     }
   }
   return best;
 }
 function advance(pos,dx,dz){
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.24));let p=pos;
   for(let i=0;i<n;i++){
    const [x,z,y]=p,a=dx/n,b=dz/n;
    p=surface(x+a,z+b,y)??(Math.abs(a)>.001?surface(x+a,z,y):null)??(Math.abs(b)>.001?surface(x,z+b,y):null)??p;
   }
   return p;
 }
 return {quads,stripe,surface,advance,block:(p,r)=>blocks.push({p,r})};
}
export function createFreeNavigation(onDeck,high,low,stairs){
 const n=makeNav(),band=(s,e,a,b,label)=>n.quads(bounds(s,e,Math.ceil((e-s)*1.25),(u)=>[onDeck(u,a,.092),onDeck(u,b,.092)]),label);
 band(0,52,-5.84,5.85,'全聯橋頭・橋面緩衝');
 band(49,105,2.01,5.86,'滑行區南側步道');
 band(102,125,-5.83,5.83,'夜市景觀座');
 band(125,140,-5.85,5.85,'開放集散區');
 band(140,190,-5.85,5.85,'橋面休憩步道');
 band(190,235,-5.86,5.94,'宜興路上方');
 band(235,268,-5.91,5.91,'看火車觀景台');
 n.stripe(high.approachPoints,1.01,'舊城東路口・全聯');
 n.stripe(high.cat.slice(0,3),1.92,'宜蘭站外公共層');
 n.stripe(high.cat.slice(2),1.92,'露天站外連廊');
 if(high.stationAccess)n.stripe(high.stationAccess,1.43,'站房下層公共出入口');
 for(const [s,o,r] of [[109.5,5.05,.85],[112.5,5.05,.85],[115.5,-4.98,.85],[119,-4.98,.85],[146,4.6,.84],[151,4.6,.84],[160,-4.65,.84],[166,-4.65,.84],[179,4.6,.84],[185,-4.65,.84],[243,-4.7,.84],[247,-4.7,.84]])
  n.block(onDeck(s,o),r);
 if(stairs){
   for(const flight of stairs.flights)n.stripe([flight.a,flight.b],flight.width/2-.10,flight.width>3?'兩根橋墩間的直落梯段':'宜興路橋側樓梯');
   for(const [p,q] of stairs.landings)n.quads([[p,[q[0],p[1],p[2]]],[[p[0],q[1],p[2]],q]],'樓梯平台');
   n.stripe(stairs.ground,1.65,'樓梯落點・夜市在對側');
   n.block(stairs.planter,.56);
   n.stripe(stairs.crossing,1.2,'穿越宜興路往東門夜市');
 }
 const G=low.hm;
 n.quads(bounds(124,MARKET_PORTAL+0.5,119,s=>[low.under(s,-2.49),low.under(s,2.53)]),'東港陸橋下・宜興路入口');
 n.stripe(low.route.rows.slice(89,100).map(q=>q.p),1.05,'和睦路口');
 n.quads(bounds(-185,HEMU_SOUTH_CORNER,85,z=>[G(z,-3.54),G(z,-1.93)]),'和睦路中段・西側');
 n.quads(bounds(-185,HEMU_SOUTH_CORNER,85,z=>[G(z,1.93),G(z,3.51)]),'和睦路中段・東側');
 for(const [a,b] of [[-189,-178],[HEMU_CLEAR_START,HEMU_SOUTH_CORNER+1.1]])
   n.quads(bounds(a,b,12,z=>[G(z,-3.45),G(z,3.45)]),'和睦路・換側通行');
 for(const [a,b] of [[-260,HEMU_CANOPY_MIN],[HEMU_CANOPY_MAX,-184]])n.quads(bounds(a,b,48,z=>[G(z,-3.25),G(z,3.25)]),'和睦路北段');
 n.quads(bounds(HEMU_CANOPY_MIN-.45,HEMU_CANOPY_MAX+.45,41,z=>[G(z,-1.18),G(z,1.68)]),'北段中央通路・雙坡雨棚');
 for(const s of [132,171,207])for(const off of [-2.15,2.15])n.block(low.under(s,off),.79);
 return n;
}
export const STAIR_CHAIN=255;
export function stairSpecification(onDeck){
 const chain=STAIR_CHAIN,A=onDeck(chain,5.05,.092);
 const top=[A[0]-.63,A[1]+5.1,A[2]];
 const P=[top[0]-5.25,top[1],5.88],Q=[P[0]-1.17,P[1]-.72,5.88];
 const axis=(s,h)=>onDeck(s,0,h-8.5);
 const B=axis(246,3.48),C=axis(244,3.48),D=axis(238.6,.187);
 const exit=axis(235.2,.149),gate=axis(MARKET_PORTAL,.062);
 const ground=[D,exit],crossing=[exit,gate,axis(MARKET_PORTAL-3,.062)];
 const flights=[{a:top,b:P,width:2.45},{a:Q,b:B,width:2.45},{a:C,b:D,width:3.35}];
 const landings=[
  [[top[0]-.035,A[1]-.54,A[2]],[A[0]+1.29,top[1]+1.22,A[2]]],
  [[C[0]-.035,C[1]-1.79,B[2]],[B[0]+1.24,B[1]+1.69,B[2]]],
  [[exit[0]-.09,Math.min(exit[1],D[1])-2.55,.166],[D[0]+.47,Math.max(exit[1],D[1])+2.55,.166]]
 ];
 const turn=[[Q[0]-.11,Q[1]-.22,P[2]],[P[0]+.10,P[1]+1.24,P[2]]];
 landings.push(turn);
 const bent=axis(239.7,0);
 const planter=[D[0]-1.33,D[1]-1.90,.19]; // on the right when looking west, away from the center path
 return {chain,A,top,P,Q,B,C,D,exit,gate,flights,landings,ground,crossing,bent,planter,axis:(s,o)=>onDeck(s,o)};
}
export function fitSpawn(nav,p){
 const h=nav.surface(p[0],p[1],p[2],.68);if(h)return h;
 for(const d of [.25,.5,.8,1.2,1.7,2.4])for(let i=0;i<12;i++){
    const n=nav.surface(p[0]+Math.sin(i*Math.PI/6)*d,p[1]+Math.cos(i*Math.PI/6)*d,p[2],.64);if(n&&finite(n.slice(0,3)))return n;
 }
 return [...p,'人行區']; 
}

// Keep separately traced building massing out of the public market corridor.
// South of the bridge (opposite the performance space), preserve both lanes
// and the central stall strip on the modeled road even where roofs overlap in aerial imagery.
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function inside(p,ring){
 let hit=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [x,z]=ring[i],[u,w]=ring[j];
   if((z>p[1])!==(w>p[1])&&p[0]<(u-x)*(p[1]-z)/(w-z)+x)hit=!hit;
 }
 return hit;
}
function segments(a,b,c,d){
 const eps=1e-8;
 if(Math.max(a[0],b[0])+eps<Math.min(c[0],d[0])||Math.max(c[0],d[0])+eps<Math.min(a[0],b[0])||
    Math.max(a[1],b[1])+eps<Math.min(c[1],d[1])||Math.max(c[1],d[1])+eps<Math.min(a[1],b[1]))return false;
 return cross(a,b,c)*cross(a,b,d)<=eps&&cross(c,d,a)*cross(c,d,b)<=eps;
}
const edges=ring=>ring.map((p,i)=>[p,ring[(i+1)%ring.length]]);
export function protectSouthHemu(M){
 const Z=Array.from({length:72},(_,i)=>-187+i);
 const width=z=>M.width(z).map(w=>Math.max(3.68,w-.38));
 const ring=[...Z.map(z=>M.hm(z,-width(z)[0])),...Z.slice().reverse().map(z=>M.hm(z,width(z)[1]))];
 const checks=edges(ring);
 return (shape)=>shape.some(p=>inside(p,ring))||ring.some(p=>inside(p,shape))||edges(shape).some(([a,b])=>checks.some(([c,d])=>segments(a,b,c,d)));
}
export const traceRing=coords=>Array.from({length:coords.length/2},(_,i)=>[-189+coords[i*2]/4,-264+coords[i*2+1]/4]);

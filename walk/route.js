import * as T from '../vendor/three.module.min.js';
import {railCurve,railOffsetAtZ,westFascia} from './rail.js';
// A sampled walkable corridor. Distances after the turn are model distances,
// independent of the bridge chainage printed in the 1209 deck.
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
export function buildRoute(graph){
 if(graph.length<2)throw Error('Need two or more route samples');
 const rows=graph.map((n,i)=>({...n,d:i?Math.hypot(n.p[0]-graph[i-1].p[0],n.p[1]-graph[i-1].p[1]):0}));
 let distance=0;for(const q of rows){q.d=distance+=q.d;}
 const at=(raw,off=0)=>{
   const s=clamp(raw,0,distance);let lo=0,hi=rows.length-1;
   while(hi-lo>1){const mid=(hi+lo)>>1;if(rows[mid].d<=s)lo=mid;else hi=mid;}
   const A=rows[lo],B=rows[hi],t=(s-A.d)/Math.max(.00001,B.d-A.d);
   const [ax,az,ay]=A.p,[bx,bz,by]=B.p,dx=(bx-ax)/Math.max(.00001,B.d-A.d),dz=(bz-az)/Math.max(.00001,B.d-A.d);
   return {p:[lerp(ax,bx,t)-dz*off,lerp(az,bz,t)+dx*off,lerp(ay,by,t)],width:lerp(A.w,B.w,t),section:A.section,chain:A.chain==null?null:lerp(A.chain,B.chain??A.chain,t),lab:A.lab,dx,dz};
 };
 const metric=(section,chain=0)=>rows.find(a=>a.section===section&&(a.chain===null||a.chain>=chain))?.d??distance;
 function heading(s,step=1.4){
   const A=at(s-step).p,B=at(s+step).p;
   return Math.atan2(B[0]-A[0],A[1]-B[1]);
 }
 return {rows,length:distance,at,metric,heading,bound(s,o){s=clamp(s,0,distance);const {width}=at(s);return [s,clamp(o,-width,width)];}};
}

const smoothstep=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export const bridgeSurface=x=>Math.max(.18,Math.min(8.5,(x+162)*.047,(354-x)*.063));
export function deckCoordinates(bpts){
 const height=bridgeSurface,bp=bpts.map(([x,z])=>[x,z,height(x)]);
const cutX=105, points=bp.filter(p=>p[0]<cutX), next=bp.find(p=>p[0]>=cutX), prev=points.at(-1);
const t=(cutX-prev[0])/(next[0]-prev[0]);points.push([cutX,lerp(prev[1],next[1],t),height(cutX)]);
const lens=[0];for(let i=1;i<points.length;i++)lens.push(lens.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
function onDeck(s,off=0,dy=0){const len=clamp(s,0,268)/268*lens.at(-1);let j=lens.findIndex((q,i)=>i>0&&q>=len-.0001);if(j<1)j=points.length-1;
 const a=points[j-1],b=points[j], f=clamp((len-lens[j-1])/(lens[j]-lens[j-1]),0,1);
 const dx=b[0]-a[0],dz=b[1]-a[1],D=Math.hypot(dx,dz);
 return [lerp(a[0],b[0],f)-dz/D*off,lerp(a[1],b[1],f)+dx/D*off,lerp(a[2],b[2],f)+dy];
}
return onDeck;
}
export const pathway=s=>s<=102?3.4:s<230?lerp(3.4,0,clamp((s-102)/34,0,1)):3*smoothstep(s,239,263);
export function createProjectRoute(onDeck,track=railCurve(T)){
// P.29/P.30: the approach runs beside the railway, then turns west into the cut face.
const footAt=onDeck(268,3.25,.092), inner=onDeck(265,3.25,.092);
const beyond=(d)=>[footAt[0]+(footAt[0]-inner[0])*d/3,footAt[1]+(footAt[1]-inner[1])*d/3,footAt[2]];
const bend=beyond(5.4);
const stationLanding=[-18.3,160.6,11.29];
const envelope=[[117,10.80],[101,10.65],[83,10.40],[56,10.15],[29,9.90],[1,9.65],[-27,9.40],[-56,9.18],[-85,8.95],[-113,8.73],[-130,8.62],[-140,8.59]];
const suspended=envelope.map(([z,y])=>[railOffsetAtZ(track,z,s=>westFascia(track,s)+4.87),z,y]);
const cat=[stationLanding,[-14,156,11.24],[-10,149,11.18],[suspended[0][0]-7.67,135,11],...suspended,[bend[0]+.12,bend[1]+5,8.59],bend,beyond(2.4),footAt,inner];
const approach=s=>{
 const a=onDeck(0,3.4,.08),b=onDeck(1,3.4,.08);
 return [a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s,Math.max(.058,a[2]+.015*s)];
};
const approachPoints=Array.from({length:9},(_,i)=>approach(-16+i*2));
const zones=[[50,'橋頭緩衝與分流'],[62,'攔截緩衝'],[70,'回升半碗'],[78,'平順轉接'],[96,'波浪滑道'],[102,'側向起滑'],[108,'換鞋區'],[125,'南北錯位景觀座'],[140,'開放集散區'],[190,'橋上慢行休憩'],[235,'跨越宜興路'],[269,'看火車觀景台']];
const graph=approachPoints.slice(0,-1).map(p=>({p,w:.9,chain:null,section:'entry',lab:'舊城東路口・全聯'}));
for(let s=0;s<=265;s++)graph.push({p:onDeck(s,s>=263?lerp(3,3.25,(s-263)/2):pathway(s),s>=263?.092:.079),w:.91,section:'bridge',chain:s,lab:zones.find(q=>s<q[0])[1]});
const bridgeTurn=graph.at(-1);bridgeTurn.w=.65;
for(let j=cat.length-2;j>=0;j--)graph.push({p:cat[j],w:j>=cat.length-3?.8:1.57,section:j<=1?'station':'gallery',chain:null,lab:j<=1?'高架宜蘭站・站外公共層':j>=cat.length-3?'看火車平台・由斷橋端面銜接':'沿鐵路西側的站外連廊'});
const route=buildRoute(graph);
const stopAt=(m)=>route.metric('bridge',m);
const checkpoints={
 head:{s:0},
 bowl:{s:stopAt(61),o:.23,target:onDeck(65,-1.3)},
 market:{s:stopAt(111),o:.5,target:onDeck(111,5.7,-1)},
 plaza:{s:stopAt(132)},
 crossing:{s:stopAt(210)},
 view:{s:stopAt(253),target:[126,-174,14.5]},
 gallery:{s:route.metric('gallery')+4.2,target:onDeck(262,3.25,1.22)},
 mid:{s:route.metric('gallery')+143,reverse:true},
 station:{s:route.length-1,reverse:true}
};
return {stationLanding,cat,approachPoints,route,checkpoints};
}

import {buildRoute} from './route.js';
// First side-street junction south of the market, shared centerline node with 和睦路103巷.
export const HEMU_SOUTH_CORNER=-119.34;
export const HEMU_STAGE=-204.0; // center moved toward 東港陸橋; illustrative map coordinates
export const HEMU_CANOPY_MIN=HEMU_STAGE-8.5,HEMU_CANOPY_MAX=HEMU_STAGE+8.5;
export function northHemuFrontage(points,x,z){
 if(z> -191||z< -267)return false;
 const i=points.findIndex((q,j)=>j>0&&points[j-1][1]>=z&&q[1]<=z);
 if(i<1)return false;
 const a=points[i-1],b=points[i],t=(z-a[1])/(b[1]-a[1]);
 return Math.abs(x-(a[0]+(b[0]-a[0])*t))<25;
}
export const HEMU_CLEAR_START=-121.85;
export const midStalls=[-173,-168,-162,-155,-149,-142,-136,-130.5,-124.65];
export const MARKET_PORTAL=209; // model entrance on the west side of both mapped carriageways
export const underStalls=[128,136,141,147,154,162,168,176,182,189,195,201,207];
export const profiles=[
 // Anchored to PHOTO2 frontage shape and OSM centerline, not measured curbs.
 // z, west half-width, east half-width
 [-266,4.0,4.6],[-248,4.3,4.4],[-224,4.7,4.25],[-203,6.0,5.9],
 [-180,5.4,5.0],[-169,4.65,4.24],[-157,4.45,4.28],[-145,4.15,4.0],
 [-131,4.4,3.95],[-118,5.25,4.45]
];
const mix=(a,b,t)=>a+(b-a)*t;
export function marketGeometry(points,onDeck){
 function hm(z,off=0,h=.07){
  const j=points.findIndex((q,i)=>i>0&&q[1]<=z&&points[i-1][1]>=z);
  if(j<1)throw new RangeError('Market path outside centerline');
  const a=points[j-1],b=points[j],t=(z-a[1])/(b[1]-a[1]),dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
  return [mix(a[0],b[0],t)-dz*off/L,z+dx*off/L,h];
 }
 function width(z){
   const j=profiles.findIndex((q,i)=>i>0&&q[0]>=z);if(j<=0)return profiles.at(-1).slice(1);
   const a=profiles[j-1],b=profiles[j],t=(z-a[0])/(b[0]-a[0]);
   return [mix(a[1],b[1],t),mix(a[2],b[2],t)];
 }
 const under=(s,o=0,h=.062)=>{const [x,z]=onDeck(s,o);return [x,z,h];};
 const underW=s=>s>205?mix(4.6,6.15,Math.min(1,(s-205)/10)):s<137?5.8:5.9;
 const streetRows=[];
 function add(p,w,lab,section){streetRows.push({p,w,chain:null,lab,section});}
 for(let s=MARKET_PORTAL;s>=126;s-=1)add(under(s),1.04,s>205?'宜興路入口':'東港陸橋下・雙排攤位',s>205?'portal':'under');
 const stages=[
   [[-44.8,-183.0,.065],.68,'和睦路口','cross'],
   [hm(-179,-2.2),.54,'和睦路口','cross'],
   ...[-176,-169,-162,-155,-148,-141,-134,-130,-125,-122.1].map(z=>[hm(z,-2.62),.57,'和睦路中段・西側','west']),
   [hm(-121.3,-2.15),.56,'和睦路103巷口・路口留空','turn'],[hm(-120.7),.61,'和睦路103巷口・路口留空','turn'],
   [hm(-121.3,2.15),.56,'和睦路103巷口・路口留空','turn'],
   ...[-122.1,-125,-130,-134,-141,-148,-155,-162,-169,-176].map(z=>[hm(z,2.58),.57,'和睦路中段・東側','east']),
   [hm(-180,2.4),.64,'和睦路口','northcross'],
   [hm(-184,2.0),.64,'和睦路口','northcross'],
   [hm(-189,1.6),.68,'和睦路口','northcross'],
   [hm(-194,.8),.68,'和睦路口','northcross'],
   [hm(-198,.25),.76,'和睦路北段','northapproach'],
   ...[HEMU_CANOPY_MAX,HEMU_STAGE,HEMU_CANOPY_MIN,-223,-234,-245,-252,-260].map(z=>{const canopy=z<=HEMU_CANOPY_MAX&&z>=HEMU_CANOPY_MIN;return [hm(z),.86,canopy?'北段雨棚・舞台和弧形座席':'和睦路北段',canopy?'marketstage':'northapproach'];})
 ];
 for(const a of stages)add(...a);
 const route=buildRoute(streetRows);
 const midpoint=(section,z)=>route.rows.filter(r=>r.section===section).reduce((a,r)=>Math.abs(r.p[1]-z)<Math.abs(a.p[1]-z)?r:a);
 const checkpoints={
   portal:{s:1},
   under:{s:route.metric('under')+22},
   junction:{s:route.metric('cross')},
   west:{s:midpoint('west',-146).d,target:hm(-159,-.95,1.67)},
   east:{s:midpoint('east',-150).d,target:hm(-170,1.35,1.52)},
   south:{s:route.metric('turn')+1.4,target:hm(-138,0,1.68)},
   stage:{s:midpoint('marketstage',HEMU_STAGE).d-4,target:hm(HEMU_STAGE,-2.3,1.55)},
 };
 return {route,checkpoints,hm,width,under,underW,centerline:points};
}

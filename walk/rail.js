// Railhead datum plus the separate design alignments for the two station throats.
export const TRACK_TOP=14.21;
export const SAMPLE_TRACKS={northbound:0,southbound:-3.66};
export const RAIL_WEST_FACE=2.48;
export const EXISTING_PLATFORM_IDS=new Set(['256120201','256120205']);
export const RAIL_ALIGNMENT=[[-29,294],[-4,220],[33,106],[72,-2],[111,-115],[128,-174],[165,-273]];
// Keep the two main lines on one common tangent outside both turnouts.
export const STRAIGHT={near:332,far:-49,anchorZ:294,anchorX:-29,slope:-.342};
const unit=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{t=unit(t);return t*t*t*(10+t*(-15+6*t));};
export const straightMainX=z=>STRAIGHT.anchorX+(z-STRAIGHT.anchorZ)*STRAIGHT.slope;
export function railCurve(T){
 const original=new T.CatmullRomCurve3(RAIL_ALIGNMENT.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
 original.arcLengthDivisions=1200;
 class ThroughAlignment extends T.Curve{
  getPoint(t,target=new T.Vector3()){
    const z=STRAIGHT.near+(RAIL_ALIGNMENT.at(-1)[1]-STRAIGHT.near)*t;
    const main=straightMainX(z);
    if(z>=STRAIGHT.far)return target.set(main,0,z);
    let lo=0,hi=1;
    for(let i=0;i<26;i++){const s=(lo+hi)/2;if(original.getPoint(s).z>z)lo=s;else hi=s;}
    const e=original.getPoint((lo+hi)/2);
    return target.set(main+(e.x-main)*smooth((STRAIGHT.far-z)/72),0,z);
  }
 }
 const curve=new ThroughAlignment();
 curve.arcLengthDivisions=1600;
 return curve;
}
export function sampleRail(curve,s,off=0,y=0){
 const t=Math.min(1,Math.max(0,s/curve.getLength())),p=curve.getPointAt(t),d=curve.getTangentAt(t);
 return [p.x+d.z*off,p.z-d.x*off,y,Math.atan2(d.x,d.z)];
}
export function railDistanceAtZ(curve,z,off=0){
 let lo=0,hi=curve.getLength();
 for(let i=0;i<23;i++){const s=(lo+hi)/2;if(sampleRail(curve,s,typeof off==='function'?off(s):off)[1]>z)lo=s;else hi=s;}
 return (lo+hi)/2;
}
export const railOffsetAtZ=(curve,z,off)=>{const s=railDistanceAtZ(curve,z,off);return sampleRail(curve,s,typeof off==='function'?off(s):off)[0];};
const stationCache=new WeakMap();
export function stationRange(curve){
 if(!stationCache.has(curve)){
  const [turnSouth,platformSouth,platformNorth,turnNorth]=[316,260,14,-39].map(z=>railDistanceAtZ(curve,z));
  stationCache.set(curve,{turnSouth,platformSouth,platformNorth,turnNorth,middle:railDistanceAtZ(curve,142)});
 }
 return stationCache.get(curve);
}
export function fanWidth(curve,s){
 const {turnSouth,platformSouth,platformNorth,turnNorth}=stationRange(curve);
 return smooth((s-turnSouth)/(platformSouth-turnSouth))*smooth((turnNorth-s)/(turnNorth-platformNorth));
}
export const BAY_SPREAD=6.7;
export const STATION_AXIS=(SAMPLE_TRACKS.northbound+SAMPLE_TRACKS.southbound)/2;
export const ISLANDS=[{center:SAMPLE_TRACKS.northbound+BAY_SPREAD/2,label:'第 1 月台'},{
 center:SAMPLE_TRACKS.southbound-BAY_SPREAD/2,label:'第 2 月台'}];
export const STATION_TRACKS=['westBay','westMain','eastMain','eastBay'];
export const westFascia=(curve,s)=>RAIL_WEST_FACE+BAY_SPREAD*fanWidth(curve,s);
export function trackOffset(curve,s,id){
 const flank=BAY_SPREAD*fanWidth(curve,s);
 if(id==='westBay')return SAMPLE_TRACKS.northbound+flank;
 if(id==='eastBay')return SAMPLE_TRACKS.southbound-flank;
 return id==='westMain'?SAMPLE_TRACKS.northbound:SAMPLE_TRACKS.southbound;
}
export function mainTrackPose(curve,s,track,y=TRACK_TOP){
 return sampleRail(curve,s,track,y);
}
export function drawViaduct({T,project,box,ribbon,material,curve}){
 const g=new T.Group();g.name='高架鐵路｜雙線及站區四股道';project.add(g);
 const concrete=material(0xb1a89a),web=material(0x999487),joint=material(0x74776e),
 ballast=material(0x5b6368),steel=material(0xb1b7b6),sleeper=material(0x9e9e92),deckTop=material(0x616767);
 const screen=new T.MeshStandardMaterial({color:0x839eac,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide});
 const len=curve.getLength(),args=(s,off,y)=>sampleRail(curve,s,off,y),fly=s=>fanWidth(curve,s);
 const range=stationRange(curve),mid=()=>STATION_AXIS,width=s=>8.62+2*BAY_SPREAD*fly(s);
 const trackIds=STATION_TRACKS;
 const span=(a,b,step,fn)=>Array.from({length:Math.ceil((b-a)/step)+1},(_,i)=>fn(a+(b-a)*i/Math.ceil((b-a)/step)));
 const meshbox=(s,o,y,w,h,l,m)=>{const [x,z,alt,rz]=args(s,o,y);const q=box(x,alt,z,w,h,l,m,g);q.rotation.y=rz;return q;};
 function girder(a,b,off,y,w,h,m){
   const p=args(a,off(a),y),q=args(b,off(b),y),D=new T.Vector3(q[0]-p[0],0,q[1]-p[1]);
   const B=box((p[0]+q[0])/2,y,(p[1]+q[1])/2,w,h,D.length()+.11,m,g);B.rotation.y=Math.atan2(D.x,D.z);
 }
 const gap=[range.middle-3,range.middle+8.5];
 const cuts=[0,gap[0],gap[1],len];
 for(const [i,[a,b]] of cuts.slice(0,-1).map((s,i)=>[s,cuts[i+1]]).entries()){
   const [left,right]=ISLANDS.map(o=>o.center);
   const lanes=i===1?[[mid()+width(a)/2,left+.69],[left-.69,right+.69],[right-.69,mid()-width(a)/2]]:null;
   if(lanes)for(const [w,e] of lanes)ribbon(span(a,b,1.4,s=>args(s,(w+e)/2,13.88)),w-e,deckTop,g);
   else{
     const count=Math.ceil((b-a)/2.2);
     ribbon(span(a,b,2.2,s=>args(s,mid(s),13.88)),(_,i)=>width(a+(b-a)*i/count),deckTop,g);
   }
   for(let s=a;s<b;s+=4.3){
      const e=Math.min(s+4.3,b),m=(s+e)/2;
      if(lanes)for(const [w,h] of lanes)girder(s,e,()=>(w+h)/2,13.65,w-h,.41,concrete);
      else girder(s,e,mid,13.65,width(m),.41,concrete);
      if(fly(m)>.99){
       for(const lane of STATION_TRACKS)girder(s,e,v=>trackOffset(curve,v,lane),12.73,2.02,1.37,web);
      }else{
       girder(s,e,mid,12.64,5.6,1.62,web);
       if(fly(m)>.3)for(const dir of [-1,1])girder(s,e,v=>STATION_AXIS+dir*6.1*fly(v),12.83,3.35,1.12,web);
      }
      girder(s,e,v=>westFascia(curve,v)-.12,13.04,.25,1.85,concrete); // walkway suspenders follow the widening west edge
      girder(s,e,v=>mid()-width(v)/2,13.95,.20,.37,concrete);
   }
 }
 for(let s=15;s<len-5;s+=29){
   const station=s>range.platformSouth+29&&s<range.platformNorth-24;
   if(station)continue; // station hall and edge bents provide these supports
   for(const shift of fly(s)>.49?[-6.1*fly(s),6.1*fly(s)]:[0]){
     meshbox(s,-1.85+shift,.24,4.25,.48,3.45,joint);
     meshbox(s,-1.85+shift,5.72,2.25,11.18,2.68,concrete);
     meshbox(s,-1.85+shift,11.30,5.92,1.18,2.95,web);
   }
 }
 for(const id of [...trackIds].sort((a,b)=>Number(b.endsWith('Bay'))-Number(a.endsWith('Bay')))){
   const branch=id.endsWith('Bay'),a=branch?range.turnSouth:0,b=branch?range.turnNorth:len;
   const off=s=>trackOffset(curve,s,id),bed=branch?material(0x72695e):ballast;
   ribbon(span(a,b,1.75,s=>args(s,off(s),branch?13.981:13.99)),2.73,bed,g);
   for(const shift of [-.56,.56])ribbon(span(a,b,1.27,s=>args(s,off(s)+shift,TRACK_TOP)),.084,steel,g);
   for(let s=a;s<b;s+=2.10){
      if(branch&&BAY_SPREAD*fly(s)<2.12)continue;
      const mesh=meshbox(s,off(s),14.064,1.89,.14,.218,sleeper);
      const p=args(s-.25,off(s-.25),14.064),q=args(s+.25,off(s+.25),14.064);
      mesh.rotation.y=Math.atan2(q[0]-p[0],q[1]-p[1]);
   }
 }
 // Keep sound screens on the open line, not across the station openings.
 for(let s=3.2;s<len-5.1;s+=4.5){
   if(s+4.5>=range.platformSouth-2&&s<=range.platformNorth+2)continue;
   for(const off of [v=>westFascia(curve,v)-.19,v=>mid()-width(v)/2+.14]){
     girder(s,s+4.5,off,15.18,.044,2.09,screen);
     meshbox(s,off(s),15.18,.085,2.18,.11,steel);
   }
 }
 return {g,args,range};
}

import {HEMU_STAGE} from './walk/market-route.js';
/**
 * Plan interpretation of 1209 sheets 25/27/29/32–34.
 * Schematic construction details; chainages come from the plan captions.
 * Keep this group under design visibility, not the surveyed base layer.
 */
export function addPlanDetails({T,scene,project,onDeck,ribbon,market}){
 const group=new T.Group();group.name='1209｜座位、看台與夜市地面配置';project.add(group);
 const material=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.83,side:T.DoubleSide,...extra});
 const ash=material(0xd9b579),timber=material(0xb48251),foot=material(0x454c49),steel=material(0x67756e),
       hue=material(0xafc3a6),paper=material(0xf1dca2),cut=material(0xc68f65),concrete=material(0xbcac98),
       roof=material(0xa57956),edge=material(0x55493d),gold=material(0xf6d691,{emissive:0xffbb64,emissiveIntensity:1.2});
 const B=new T.BoxGeometry(1,1,1);
 function box(p,w,h,l,m,g=group){
   const [x,y,z]=p,o=new T.Mesh(B,m);o.position.set(x,y,z);o.scale.set(w,h,l);g.add(o);return o;
 }
 function bench(s,off,angle=0,length=2.02){
   const [x,z,y]=onDeck(s,off,.065),[a,b]=onDeck(s+.3,off),g=new T.Group();g.position.set(x,y,z);
   g.rotation.y=Math.atan2(z-b,a-x)+angle;group.add(g);
   box([0,.43,0],length,.11,.57,timber,g);
   for(const k of [-1,1])box([k*.36*length,.21,0],.12,.41,.48,foot,g);
   for(const q of [-.17,.17])box([0,.482,q],length-.08,.008,.012,ash,g);
 }
 function onPaint(a,b,m,w=.065){return ribbon([a,b],w,m,group)}
 function deckHatch(a,b,off,w,m){
   const n=Math.ceil((b-a)/1.4); const pp=Array.from({length:n+1},(_,i)=>onDeck(a+(b-a)*i/n,off,.084));
   ribbon(pp,w,m,group);
 }
 // Sheet 25: asymmetrical pair, with orientations corresponding to opposite
 // sides of the skewed intersection. No seat obstructs the center path.
 for(const s of [109.5,112.5])bench(s,5.05,-.19);
 for(const s of [115.5,119])bench(s,-4.98,-.19);
 for(const [s,off,pn] of [[111,5.05,1],[117,-4.98,-1]]){
   // Short embedded arrows indicate sightline intent without inventing visibility.
   const a=onDeck(s+.9,off+pn*.37,.09), b=onDeck(s+.40,off+pn*.89,.09);
   onPaint(a,b,paper,.11);
   onPaint(onDeck(s+.92,off+pn*.83,.09),b,paper,.085);
   onPaint(onDeck(s+.51,off+pn*.55,.09),b,paper,.085);
 }
 // Sheet 27: intentionally no furniture or vertical structure at 125–140 m.
 // Short rests are discontinuous on each edge from 140–190 m.
 for(const [s,off] of [[146,4.6],[151,4.60],[160,-4.65],[166,-4.65],[179,4.6],[185,-4.65]])bench(s,off,0,2.0);
 for(const off of [-5.91,5.91]) for(let s=142;s<188;s+=4.1)deckHatch(s,s+2.3,off,.055,steel);
 // Sheet 29: platform stays within its inherited outline (13 m trial).
 // Mark the south connection reservation without filling it with a tower or lift.
 for(const s of [243,247])bench(s,-4.70,Math.PI*.11);
 for(const off of [-5.83,5.83])deckHatch(236,265,off,.06,foot);
 for(let s=257;s<264.4;s+=1.03)
   onPaint(onDeck(s,4.2,.09),onDeck(s-.64,5.75,.09),paper,.081);
 for(const off of [-5.9,-4.16,-2.44,-.68,1.04,2.78,4.51,5.94]){
   const [x,z,y]=onDeck(267.68,off,.06);
   box([x,y+.545,z],.087,1.09,.087,cut);
 }
 onPaint(onDeck(267.68,-5.94,1.10),onDeck(267.68,5.94,1.10),foot,.11);
 // Coordinate only a schematic treatment to a short section of 和睦路;
 // the measured survey, daylight controls, and which facade can host a seat
 // remain separate. Positive across is east when looking north.
 function hemu(z){
   const i=market?.findIndex((b,i)=>i>0&&b[1]<=z&&market[i-1][1]>=z)??-1;
   const a=i>0?market[i-1]:[-38,-193],b=i>0?market[i]:[19,-283];
   const f=(z-a[1])/(b[1]-a[1]);return [T.MathUtils.lerp(a[0],b[0],f),z,Math.atan2(a[0]-b[0],a[1]-b[1])];
 }
 const north=new T.Group();north.name='和睦路北段｜無柱中央通路';group.add(north);
 const [cx,cz,ang]=hemu(HEMU_STAGE);north.position.set(cx,.13,cz);north.rotation.y=ang;
 box([0,.018,0],7.5,.025,17.6,concrete,north);
 for(const x of [-3.24,3.24])box([x,.05,0],.075,.015,17.55,cut,north);
 // Opposing performance edge and backless curved seats. Keep x≈0 free.
 function slab(polygon,height,m,g=north){
   const sh=new T.Shape(polygon.map(([x,z])=>new T.Vector2(x,-z)));
   const geo=new T.ExtrudeGeometry(sh,{depth:height,bevelEnabled:false,curveSegments:2});
   geo.rotateX(-Math.PI/2);const o=new T.Mesh(geo,m);o.position.y=.035;g.add(o);return o;
 }
 slab([[-3.55,-3.8],[-1.95,-3.8],[-1.48,-2.94],[-1.36,-.45],[-1.54,1.20],[-2.04,2.2],[-3.55,2.2]],.30,timber);
 box([-2.61,.64,-2.75],.32,.56,.29,edge,north); // schematic speaker/stand
 const arcZ=[-3,-2,-1,0,1,2.1,3.1];
 const arcX=z=>2.37+.065*z*z;
 slab([...arcZ.map(z=>[arcX(z)-.34,z]),...arcZ.slice().reverse().map(z=>[arcX(z)+.29,z])],.43,timber);
 // A single cant (no center columns), supported only along outer sides.
 for(const x of [-3.74,3.74]) for(const z of [-7.5,7.5]) {
   box([x,1.89,z],.15,3.79,.16,steel,north);
   box([x,.087,z],.28,.16,.28,edge,north);
 }
 // The 1209 section shows a shallow ridge, not a flat or single-sloped canopy.
 for(const side of [-1,1]){
   const r=box([side*1.935,3.91,0],3.92,.12,15.55,roof,north);r.rotation.z=-side*.076;
   box([side*3.79,3.80,0],.135,.17,15.6,steel,north);
   for(const z of [-7.55,-3.8,0,3.8,7.55]){
     const rib=box([side*1.9,3.84,z],3.82,.12,.11,steel,north);rib.rotation.z=-side*.076;
   }
   for(let i=1;i<12;i++){
     const x=side*.306*i;box([x,4.00-Math.abs(x)*.076,0],.037,.016,15.5,ash,north);
   }
   for(const z of [-5.6,-.4,4.6])box([side*2.35,3.765,z],.36,.033,.115,gold,north);
 }
 box([0,4.065,0],.15,.10,15.6,steel,north);
 // One middle-segment trial location, not a measured recessed storefront.
 const middle=new T.Group();middle.name='和睦路中段｜一處貼店座椅示意';group.add(middle);
 const [mx,mz,ma]=hemu(-148);middle.position.set(mx,.12,mz);middle.rotation.y=ma;
 box([-4.65,.40,-.15],.51,.12,1.65,timber,middle);
 for(const z of [-.69,.41])box([-4.65,.18,z],.41,.36,.10,steel,middle);
 return {group,north,northCamera:{target:[cx,1.6,cz]},middleCamera:{target:[mx,1.2,mz]}};
}

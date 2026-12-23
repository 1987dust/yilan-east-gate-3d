import {northHemuFrontage} from './walk/market-route.js';
import {protectSouthHemu,traceRing} from './walk/street-clearance.js';
import {PHOTO2_BRIDGE_ROWS} from './walk/shopfronts.js';
import {drawMarket} from './walk/market-scene.js';
import {addSkateBowl} from './skate-bowl.js';
// Close-up scene assets for concept visualization. Footprint and appearance are tracked separately.
export function buildDetail({T,scene,project,bridge,onDeck,ribbon,px,osmBuildings,isGPU,marketGeometry}){
 const group=new T.Group(),design=new T.Group(),nightOnly=new T.Group();scene.add(group);project.add(design);design.add(nightOnly);
 let rand=432879;const R=()=>((rand=(Math.imul(1664525,rand)+1013904223)>>>0)/4294967296);
 function surface(base,kind){
   const c=new T.Color(base);
   const real={concrete:'concrete',paver:'concrete',asphalt:'asphalt',brick:'brick',wall:'wall'}[kind];
   if(isGPU&&real){const load=new T.TextureLoader(),map=load.load('./walk/tex/'+real+'-color.jpg'),normalMap=load.load('./walk/tex/'+real+'-normal.jpg');map.colorSpace=T.SRGBColorSpace;
    for(const t of [map,normalMap]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;}
    return new T.MeshStandardMaterial({color:c.clone().lerp(new T.Color(0xffffff),.42),map,normalMap,normalScale:new T.Vector2(.61,.61),side:T.DoubleSide,roughness:.87});
   }
   if(!isGPU)return new T.MeshStandardMaterial({color:c,roughness:.82,side:T.DoubleSide});
   const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');
   g.fillStyle='#969696';g.fillRect(0,0,128,128);
   for(let j=0;j<2700;j++){const a=Math.floor(117+R()*55);g.fillStyle='rgb('+a+','+a+','+a+')';g.globalAlpha=.40;g.fillRect(R()*128,R()*128,R()*4+.3,R()*3+.3)}
   g.globalAlpha=1;if(kind==='paver'){g.fillStyle='#5e5e5e';for(let y=0;y<128;y+=32){g.fillRect(0,y,128,1.8);for(let x=0;x<128;x+=32)g.fillRect((x+(y%64?16:0))%128,y,1.4,32);}}
   if(kind==='wood'){for(let y=0;y<128;y+=10){g.fillStyle=y%30?'#818181':'#565656';g.fillRect(0,y,128,y%30?1:2);}}
   if(kind==='metal'){g.fillStyle='#6c6c6c';for(let y=0;y<128;y+=8)g.fillRect(0,y,128,1);}
   const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
   return new T.MeshStandardMaterial({color:c,map,roughness:.83,side:T.DoubleSide});
 }
 const mk=(c,props={})=>new T.MeshStandardMaterial({color:c,roughness:.85,side:T.DoubleSide,...props});
 const cv=surface(0xb1ada0,'concrete'),dirt=surface(0x9d998c,'concrete'), darkcv=surface(0x727a7b,'concrete'),pave=surface(0xbdb6a6,'paver'),park=surface(0xaca99a,'concrete'),timber=surface(0xaa7950,'wood'),foodSteel=surface(0xc4c8c8,'metal');
 const dark=mk(0x3d4244),silver=mk(0x8c9998,{metalness:.45,roughness:.48}),glass=mk(0x264752,{metalness:.26,roughness:.33}),porch=mk(0x9ba1a1),blue=mk(0x274d82),warm=mk(0xf6d091,{emissive:0xf9a442,emissiveIntensity:1.3}),white=mk(0xf1eddf),red=mk(0xa74438),orange=mk(0xe68e48),green=mk(0x516845),grass=mk(0x718753);
 const cube=new T.BoxGeometry(1,1,1),pot=new T.CylinderGeometry(.49,.38,1,8),leaf=new T.IcosahedronGeometry(1,0),sphere=new T.SphereGeometry(1,7,5),rim=new T.CylinderGeometry(.5,.5,1,8),roofCone=new T.ConeGeometry(1,1,4);
 function obj(parent,geo,mat,x,y,z,w=1,h=1,l=1){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,l);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 function b(g,x,y,z,w,h,l,mat){return obj(g,cube,mat,x,y,z,w,h,l)}
 function g(parent,x,y,z,r=0){const t=new T.Group();t.position.set(x,y,z);t.rotation.y=r;parent.add(t);return t;}
 const v=(p)=>new T.Vector3(p[0],p[2],p[1]);
 function beam(parent,a,bp,w,l,mat){const A=v(a),B=v(bp),d=B.clone().sub(A),center=A.clone().lerp(B,.5);
  const o=b(parent,center.x,center.y,center.z,d.length(),w,l,mat);o.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize());return o;}
 function board(parent,text,w,h,fill,fg,x,y,z,angle=0){
   const ca=document.createElement('canvas');ca.width=512;ca.height=128;const c=ca.getContext('2d');c.fillStyle=fill;c.fillRect(0,0,512,128);c.fillStyle=fg;
   c.font='bold 55px "Noto Sans CJK TC",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';if(Array.isArray(fg)){for(const [i,ch] of [...text].entries()){c.fillStyle=fg[i%fg.length];c.fillText(ch,(i+.5)*512/[...text].length,64,512/[...text].length);}}else c.fillText(text,256,64,488);
   const mt=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,alphaTest:fill==='transparent'?.15:0});const t=new T.CanvasTexture(ca);t.colorSpace=T.SRGBColorSpace;mt.map=t;mt.userData.cpuSign=ca;
   const o=new T.Mesh(new T.PlaneGeometry(w,h),mt);o.position.set(x,y,z);o.rotation.y=angle;parent.add(o);
 }
 // PX Mart roof corners hand traced on PHOTO2; the exposed side and low fascia reference 1209 p.24.
 const footprint=[[-146,-258],[-117,-250],[-122,-224],[-149,-232]];
 const pshape=new T.Shape(footprint.map(([x,z])=>new T.Vector2(x,-z)));
 const pxB=new T.ExtrudeGeometry(pshape,{depth:4.85,bevelEnabled:false});pxB.rotateX(-Math.PI/2);
 const pxObj=new T.Mesh(pxB,porch);pxObj.receiveShadow=true;group.add(pxObj);
 const pxRoof=new T.ShapeGeometry(pshape);pxRoof.rotateX(-Math.PI/2);const slab=new T.Mesh(pxRoof,cv);slab.position.y=4.93;group.add(slab);
 const pxf=g(group,-135.5,0,-227.7,-.29);
 b(pxf,0,4.07,.37,28.4,1.05,.55,blue);b(pxf,0,3.43,.76,28.5,.17,1.8,silver);
 b(pxf,0,.17,.89,27.7,.32,2.0,darkcv);
 for(let i=0;i<7;i++){const x=(i-3)*3.7;b(pxf,x,1.91,.505,3.35,2.66,.18,glass);b(pxf,x+1.75,1.95,.60,.12,2.73,.16,silver);}
 for(let i=0;i<6;i++){const x=(i-2.5)*3.7;b(pxf,x,1.3,.62,1.15,.19,.13,white);}
 b(pxf,0,.54,1.06,2.1,.15,.75,cv);
 board(pxf,'全聯福利中心',13,.74,'#264d86','#ffffff',-2.6,4.1,.69);
 board(pxf,'PX MART',5,.71,'#264d86','#ffffff',8.0,4.1,.69);
 for(let i=0;i<4;i++)b(pxf,-9+i*4.9,4.88,-11.3,.91,.34,.96,dirt);
 // Densify only the photo-visible rows around the western bridge approach; footprint
 // picks below are roof masses at 4 pixels/m in the georeferenced inset, not cadastral data.
 const traced=[
  [[293,153,325,186,308,223,275,208],8.6,0],[[328,165,369,182,351,231,312,221],9.7,1],
  [[360,172,390,187,377,233,354,231],10.1,0],[[391,183,418,192,409,235,388,230],10.4,2],
  [[421,175,449,184,450,242,426,237],8.2,3],[[449,169,474,175,477,247,452,239],8.2,2],
  [[484,172,512,195,498,253,480,247],9.1,1],[[512,185,532,192,519,258,502,253],10.0,0],
  [[534,194,551,196,541,260,523,257],9.7,0],[[554,190,577,194,564,264,546,260],8.0,3],
  // A previous roof trace over the southern Hemu passage was a spurious building.
  [[608,350,632,352,623,424,596,420],8.4,0],
  [[641,358,672,362,660,429,628,424],9.0,1],[[673,367,715,374,701,442,667,436],11.7,3],
  [[722,377,752,382,743,451,708,442],8.0,0],[[764,382,808,385,799,463,755,455],9.7,1],
  [[153,285,191,288,183,362,148,376],15.0,2],[[204,288,242,293,223,394,184,409],10.0,3],
  [[248,296,285,307,267,419,228,409],9.0,1],[[287,305,324,314,302,435,267,430],8.8,0],
  [[328,315,364,317,341,440,307,433],9.0,3],[[370,324,395,327,373,444,344,439],12,0],
  [[400,329,421,335,396,443,379,441],9.3,2],[[422,333,444,340,428,447,403,444],11.4,0],
  [[450,339,478,341,455,448,431,447],7.6,1],[[479,343,512,351,497,453,459,451],9.9,3]
 ];
 const blocksStreet=protectSouthHemu(marketGeometry);
 const photoRows=PHOTO2_BRIDGE_ROWS.filter(p=>!blocksStreet(p));
 const traceRows=traced.filter(([c])=>!blocksStreet(traceRing(c)));
 const streetFrontage=[...photoRows,...osmBuildings.map(([ring])=>ring).filter(p=>!blocksStreet(p)),...traceRows.map(([c])=>traceRing(c))];
 const wallsBy=[surface(0xc5b8a2,'wall'),surface(0xcbbba1,'wall'),surface(0xc4c3b8,'brick'),surface(0xa9aa9e,'wall')];
 const roofBy=[surface(0x82786f,'metal'),surface(0xa37054,'metal'),surface(0x7a8284,'metal'),surface(0xaca08a,'metal')];
 function inside(x,z,p){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes;
 }return yes;}
 for(const [coords,h,style] of traceRows){
  const p=traceRing(coords);
  const du=p.reduce((k,v)=>k+v[0],0)/4,dv=p.reduce((k,v)=>k+v[1],0)/4;
  const ht=northHemuFrontage(marketGeometry.centerline,du,dv)?3.35:h;
  if(osmBuildings.some(([p2])=>inside(du,dv,p2)))continue;
  const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)));
  const body=new T.ExtrudeGeometry(shape,{depth:ht,bevelEnabled:false});body.rotateX(-Math.PI/2);group.add(new T.Mesh(body,wallsBy[style]));
  const roof=new T.ShapeGeometry(shape);roof.rotateX(-Math.PI/2);const roo=new T.Mesh(roof,roofBy[style]);roo.position.y=ht+.04;group.add(roo);
  const roadZ=-205+(du+140)*.15;const edges=p.map((q,i)=>[q,p[(i+1)%4]]).sort((a,b)=>Math.abs((a[0][1]+a[1][1])/2-roadZ)-Math.abs((b[0][1]+b[1][1])/2-roadZ));
  const [a,bp]=edges[0];const dx=bp[0]-a[0],dz=bp[1]-a[1],len=Math.hypot(dx,dz);
  const u=(a[0]+bp[0])/2,z=(a[1]+bp[1])/2,t=g(group,u,0,z,Math.atan2(-dz,dx));let nz=(((dv-z)*dx-(du-u)*dz)>0)?-1:1;
  const win=mk(style%2?0x334744:0x405b61);
  b(t,0,.14,nz*.48,len,.24,.89,darkcv);b(t,0,2.93,nz*.79,len,.18,1.56,roofBy[style]);
  for(let f=0;f<Math.min(4,Math.floor(ht/3));f++){
   const n=Math.floor(len/2.5)+1;
   for(let k=0;k<n;k++){
    const a=(k+.5)*len/n-len/2;
    b(t,a,1.64+3*f,nz*.085,Math.min(1.52,len/n*.72),f?1.09:2.18,.10,win);
    if(f){b(t,a,1.02+3*f,nz*.16,Math.min(1.85,len/n*.78),.08,.22,cv);}
   }
   if(f&&style===2)b(t,0,1.12+3*f,nz*.47,len*.83,.175,.91,cv);
  }
  for(const base of [-.46,.46])b(t,base*len,1.43,nz*.45,.22,2.82,.40,wallsBy[style]);
 }
 // Ground-level asphalt and a crossing band at the western bridge approach. Lane lines
 // follow the visible PHOTO2 approach; widths are deliberately not asserted as surveyed.
 const bitumen=surface(0x8c8c85,'asphalt'),linePaint=mk(0xe4e1d1);
 ribbon([[-185,-202,.045],[-171,-205,.045],[-160,-206.8,.045]],21.8,bitumen,group);
 for(let i=-6;i<=6;i++){const x=-173+(i<0?-.2:.12);const q=g(group,x,.068,-205+1.43*i,.115);b(q,0,0,0,3.3,.022,.43,linePaint);}
 // Proposed bridge deck with concrete fascia, visible longitudinal girders and crossheads.
 const spans=[3,30,60,89,119,152,185,217,245,268],beamOffset=[-5.75,-3.80,-1.90,0,1.90,3.80,5.75];
 for(let j=1;j<spans.length;j++){
  const S=spans[j-1],E=spans[j];if(S<30)continue;
  const steps=S<105?Math.ceil((E-S)/3.0):1;
  for(let i=0;i<steps;i++)for(const o of beamOffset)beam(design,onDeck(S+(E-S)*i/steps,o,-.43),onDeck(S+(E-S)*(i+1)/steps,o,-.43),.70,.31,darkcv);
  for(const o of [-6.25,6.25])beam(design,onDeck(S,o,-.19),onDeck(E,o,-.19),.53,.42,cv);
 }
 for(const s of [60,98,132,171,200]){
  const [x,z,y]=onDeck(s,0,-.75);if(y<1.95)continue;
  const ab=onDeck(s+1);const r=Math.atan2(-(ab[1]-z),ab[0]-x),G=g(design,x,0,z,r);
  b(G,0,y-.28,0,1.16,.55,10.95,cv);
  for(const off of [-2.17,2.17]){b(G,0,(y-.55)/2,off,1.13,y-.55,1.56,darkcv);b(G,0,.095,off,1.65,.18,1.96,dirt);}
 }
 // Street-level geometry of the retained proposal: sample joints, gutters and a separated footway.
 for(const [s,e,o,w,material] of [[42,105,3.4,2.4,pave],[105,268,0,2.55,pave],[18,108,-6.03,.28,dirt],[24,264,6.03,.28,dirt]]){
   const qs=[];for(let x=s;x<e;x+=2)qs.push(onDeck(x,o,.095));qs.push(onDeck(e,o,.095));
   ribbon(qs,w,material,design);
 }
 // Western bowl is a 3D concave end, not a ribbon with only vertical slope.
 const bowl=addSkateBowl({T,group:design,onDeck,surface:park,concrete:cv,metal:silver,dayTexture:isGPU});
 for(let s=45;s<105;s+=2.4){
  const [x,z,y]=onDeck(s,1.56,.67);
  b(design,x,y,z,.057,1.20,.057,dark);
  if(s<102){const [x2,z2,y2]=onDeck(s+1.12,1.56,.68);b(design,x2,y2,z2,.033,1.11,.033,dark);}
 }
 for(const o of [-6.18,6.18])for(const s of [25,48,71,94,118,142,166,191,215,238,260]){
  const [x,z,y]=onDeck(s,o,.106),J=g(design,x,y,z,-.15);
  b(J,0,0,0,.56,.027,.29,dark);for(let j=-2;j<=2;j++)b(J,j*.085,.018,0,.019,.014,.245,silver);
 }
 for(const s of [26,42,59,77,97,119,145,172,198,224,249]){
  const p=onDeck(s,-6.10,.113),q=onDeck(s,6.10,.113);ribbon([p,q],.042,dirt,design);
 }
 function planted(parent,x,y,z,size=1){
  const P=g(parent,x,y,z);
  b(P,0,.21,0,1.95*size,.45,.72*size,dirt);
  b(P,0,.449,0,1.80*size,.10,.58*size,green);
  for(const o of [-.61,-.20,.23,.60])obj(P,leaf,grass,o*size,.64,.03,.27*size,.27,.23);
 }
 for(const s of [30,47,112,125,158,193,216,244,261]){
   const [x,z,y]=onDeck(s,5.63);planted(design,x,y,z);
 }
 // Small lighting pools and a lamp cantilever retained as present-day visual reference only.
 for(const [x,z,r] of [[-157,-222,-.24],[-42,-181,-.28],[62,-164,.26]]){
   const P=g(group,x,0,z,r);b(P,0,3.62,0,.13,7.24,.13,dark);b(P,1.05,7.12,0,2.1,.095,.091,dark);
   const K=g(nightOnly,x,0,z,r);b(K,1.98,7.07,0,.27,.14,.35,warm);
 }
 const marketScene=drawMarket({T,project,ribbon,M:marketGeometry,webgl:isGPU,streetFrontage,photoRows,kit:{g,b,obj,board,mk,surface,beam,rim,roofCone,sphere,onDeck}});
 // Demonstrate the photographed intersection's yellow box without implying final paint plan.
 const stripes=mk(0xbfa454);
 const K=g(design,-40,.11,-192,-.11);
 for(let s=-4;s<=4;s+=2){const q=b(K,0,0,s,9.55,.019,.05,stripes);q.rotation.y=.36;const r=b(K,s,0,0,10,.019,.05,stripes);r.rotation.y=1.93;}
 // Preserve separate labels and distance uncertainty in the main experience.
 return {setNight(on){nightOnly.visible=on;marketScene.setNight(on)},follow:marketScene.follow, px, group,design,bowl};
}

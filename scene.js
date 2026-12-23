import {drawSuspension} from './walk/gallery-suspension.js';
import * as T from 'three';
import {TRA_CONSISTS,consistSample,carCenters} from './walk/tra-trains.js';
import {createMotion} from './motion.js';
import {addStageJuggler} from './walk/stage-juggler.js';
import {addPlanDetails} from './plan1209.js';
import {drawYilanStation} from './walk/yilan-station.js';
import {railCurve,drawViaduct,sampleRail,EXISTING_PLATFORM_IDS} from './walk/rail.js';
import {createFreeNavigation,stairSpecification,STAIR_CHAIN} from './walk/free-nav.js';
import {illuminateBridge} from './walk/bridge-lights.js';
import {freeBrowse} from './walk/browse.js';
import {interactiveWalk} from './walk/play.js';
import {deckCoordinates,pathway,createProjectRoute,bridgeSurface} from './walk/route.js';
import {marketGeometry,northHemuFrontage,HEMU_STAGE} from './walk/market-route.js';
import {drawMarketStair} from './walk/market-stair.js';
import {drawGallery} from './walk/gallery.js';
import {buildDetail} from './detail-world.js';
import {Canvas3D} from './software.js';
import {OrbitControls} from './vendor/OrbitControls.js';
const $=s=>document.getElementById(s),v=(x,y,z)=>new T.Vector3(x,y,z);
const locations=[
 ['高架宜蘭站',[-1,15,142],[-74,46,203],'起點｜既有宜蘭站北側','依設計者修正，把高架宜蘭站在既有站址北側。中央兩股主正線直通站外雙線；兩側各岔出一股副正線供待避，兩座島式月台各夾在一股主正線與一股副正線之間；站房在軌道下方，月台上方為透明弧頂。站址和軌道配置是期末提案，不是核定圖。'],
 ['站外空中連廊',[37,11,28],[-47,58,109],'銜接｜1209 第 29、31 頁','沿鐵路西側往橋端緩降，全段露天；從東側斷橋截面接入看火車平台，不從橋側進入。依 1209 第 30、31 頁，以鐵路高架梁側錨板與斜吊桿掛住廊道邊梁。是設計示意，不是核定接點或結構計算。'],
 ['看火車觀景台',[91,10,-178],[35,39,-114],'橋端｜235–約 268 m','在既有鐵路西側收尾，不向橋側外擴。東半橋在方案中移除；露天廊道從斷橋端面入橋。西側保留段需另做結構及淨距檢核。'],
 ['高段慢行',[33,8,-188],[-24,32,-112],'橋上｜125–235 m','從開放集散區接上慢行與高段步道，跨越宜興路；中間保留通路，短停空間在兩側。上段從橋側斜下，轉入橋下中軸，再從兩根橋墩之間直下到宜興路東側的路緣平台。下樓後須過街才會到東門夜市。'],
 ['夜市景觀座',[-48,7,-196],[-83,27,-112],'橋上｜102–140 m','依 1209 將南側與北側座位錯開。調整座位角度讓人向下看夜市和街口，通行不需要穿進座位區。'],
 ['斜坡滑行區',[-89,5,-200],[-31,25,-142],'西半橋｜1209 第 22、23 頁','從東向西經起滑、波浪和平順段進入 62–70 m 回升半碗。弧背朝舊城東路，東側開口，碗前 50–62 m 是攔截緩衝。南側 2.4 m 步道與運動場分開。試排尺寸，非施工規格。'],
 ['全聯與西側橋頭',[-143,6,-219],[-210,34,-264],'西端｜0–50 m','全聯在西橋端北側，門市點、屋頂輪廓及店面朝向分別對照地圖、航照與 1209 第 24 頁。雨棚和店面高度只是示意；路口事實不以模型中的尺寸代替。'],
 ['橋下夜市・和睦路',[-38,3,-161],[-104,18,-105],'地面｜1209 第 32–34 頁','夜間由橋下雙排攤位、橋兩側店面與和睦路沿街店面共同照亮；和睦路中段沿用中央攤格，向南延伸至和睦路103巷口前，路口留空，狹長兩側留行人，座椅只貼少數退縮店面。北段保留一層樓街屋，表演台與座位移近陸橋，中央保留穿行。']
];
function detail(i){
 const l=locations[i];
 $('eyebrow').textContent=l[3];$('sceneTitle').textContent=l[0];$('sceneNote').textContent=l[4];
 document.querySelectorAll('[data-i]').forEach(b=>b.classList.toggle('sel',+b.dataset.i===i));
}
locations.forEach(([name],i)=>{const b=document.createElement('button');b.type='button';b.dataset.i=i;b.textContent=name;b.onclick=()=>go(i);$('stops').append(b)});
let go=i=>detail(i);
try{
const d=await fetch('./osm.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
const frame=$('frame'), scene=new T.Scene(), camera=new T.PerspectiveCamera(48,1,.8,3500);
let render;try{render=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});document.documentElement.dataset.render='webgl';}catch{render=new Canvas3D();document.documentElement.dataset.render='canvas';}render.setPixelRatio(Math.min(devicePixelRatio||1,1.8)); if(render instanceof T.WebGLRenderer){render.outputColorSpace=T.SRGBColorSpace;render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.06;}render.setClearColor(0xe1ece8);frame.prepend(render.domElement);
const control=new OrbitControls(camera,render.domElement);control.enableDamping=true;control.dampingFactor=.16;control.minDistance=10;control.maxDistance=1200;control.maxPolarAngle=Math.PI*.487;
const a=new T.HemisphereLight(0xe5f2ff,0x989084,1.55), sun=new T.DirectionalLight(0xffead8,2.5);sun.position.set(-190,420,240);scene.add(a,sun);const bridge=new T.Group(),project=new T.Group();scene.add(bridge,project);bridge.visible=false;
const m=(c)=>new T.MeshStandardMaterial({color:c,roughness:.87,side:T.DoubleSide});
const mats={land:m(0xc2ccc1),edge:m(0x939e93),road:m(0x71817f),small:m(0x8d9a93),mass:m(0xe0dfd3),rail:m(0x3f5874),bridge:m(0xb96835),bridgeEdge:m(0x815d45),green:m(0x168579)};
function box(x,y,z,w,h,l,mat,group=scene){
 const o=new T.Mesh(new T.BoxGeometry(w,h,l),mat);o.position.set(x,y,z);group.add(o);return o;
}
const land=box(-10,-2,-12,740,4,640,mats.land);
const roadGroup=new T.Group();scene.add(roadGroup);
const photoGround=new T.Mesh(new T.PlaneGeometry(740,640),new T.MeshBasicMaterial({color:0xffffff}));
photoGround.rotation.x=-Math.PI/2;photoGround.position.set(-10,.016,-12);photoGround.visible=false;
if(render instanceof T.WebGLRenderer)scene.add(photoGround);
const orthoPhoto=new Image();let aerial=false,suppressOrthoDefault=new URLSearchParams(location.search).get('view')==='suspension';
function aerialView(on){
 if(on&&(!orthoPhoto.complete||!orthoPhoto.naturalWidth))return;
 aerial=on;land.visible=!on;roadGroup.visible=!on;$('orthocredit').hidden=!on;$('ortho').setAttribute('aria-pressed',String(on));
 if(render instanceof Canvas3D){render.setBackdrop(orthoPhoto,on);}
 else {if(!photoGround.material.map&&on){const map=new T.Texture(orthoPhoto);map.colorSpace=T.SRGBColorSpace;map.anisotropy=render.capabilities.getMaxAnisotropy();map.needsUpdate=true;photoGround.material.map=map;photoGround.material.needsUpdate=true}photoGround.visible=on;}
}
$('ortho').disabled=true;orthoPhoto.onload=()=>{$('ortho').disabled=false;if(!suppressOrthoDefault&&!document.body.classList.contains('game-mode'))aerialView(true)};
orthoPhoto.onerror=()=>{$('ortho').textContent='航照暫不可用'};
orthoPhoto.src='./sitephotos/nlsc-photo2-yilan.jpg';
$('ortho').onclick=()=>aerialView(!aerial);

function ribbon(p,width,mat,group=scene,endHeight=.04,depth=0){
 const verts=[],idx=[];
 p.forEach((q,i)=>{
  const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,k=typeof width==='function'?width(q,i)/2:width/2;
  verts.push(q[0]-dz/l*k,q[2]??endHeight,q[1]+dx/l*k,q[0]+dz/l*k,q[2]??endHeight,q[1]-dx/l*k);
  if(i){const n=i*2;idx.push(n-2,n-1,n,n-1,n+1,n)}
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);const uv=[];for(let j=0;j<verts.length;j+=3)uv.push(verts[j]*.49,verts[j+2]*.49);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();group.add(new T.Mesh(g,mat));
 if(depth)ribbon(p.map(q=>[q[0],q[1],(q[2]??endHeight)-depth]),width,mats.bridgeEdge,group);
}
function line(p,c,group=scene){const geo=new T.BufferGeometry().setFromPoints(p.map(q=>v(q[0],q[2]??.09,q[1])));const o=new T.Line(geo,new T.LineBasicMaterial({color:c}));group.add(o);return o}
const bounds=p=>Math.abs(p[0]+10)<335&&Math.abs(p[1]+10)<295;
const roadWidth={primary:15,secondary:12,tertiary:9,residential:7,unclassified:4,service:3.5,footway:2,pedestrian:5,living_street:5};
for(const [kind,name,p,w,lanes] of d.roads){if(p.filter(bounds).length===0)continue;const width=parseFloat(w)||((name==='和睦路')?8:roadWidth[kind]||4);ribbon(p.map(([x,z])=>[T.MathUtils.clamp(x,-367,348),T.MathUtils.clamp(z,-326,300)]),width,['service','footway','pedestrian'].includes(kind)?mats.small:mats.road,roadGroup);}
const masonry=[0xd1c2aa,0xbead9d,0xa79d90,0xc9cbba,0xa5a9a3,0xd2cabd,0xc7b8a2,0xaa9b8c].map(m);
const roofs=[0x625b55,0x888980,0x8b705e,0x6d7873,0x9a8e82].map(m);
const glass=m(0x526d72),metal=m(0x898f87),door=m(0x615c51),lightTile=m(0xba9e7a);
const existingRails=new T.Group();scene.add(existingRails);
for(const [p,h,name,id] of d.buildings){
 const sh=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)));const x=p.reduce((v,a)=>v+a[0],0)/p.length,z=p.reduce((v,a)=>v+a[1],0)/p.length;
 // OSM's existing platform polygons are not buildings and do not belong to the elevated proposal.
 if(EXISTING_PLATFORM_IDS.has(String(id))){
   const geo=new T.ShapeGeometry(sh);geo.rotateX(-Math.PI/2);
   const o=new T.Mesh(geo,lightTile);o.name=name;o.position.y=.17;existingRails.add(o);continue;
 }
 const hash=[...id].reduce((a,i)=>(a*31+Number(i))>>>0,0);
 const nearby=(z>-259&&z<-129&&x>-153&&x<109) || (z>129&&z<247&&x>-71&&x<33) || (z<-75&&z>-192&&x>-102&&x<-44);
 const oneStorey=northHemuFrontage(d.market,x,z);
 const ht=oneStorey?3.18+(hash%4)*.18:h||(nearby?6.5+(hash%5)*2.5:7);
 const g=new T.ExtrudeGeometry(sh,{depth:ht,bevelEnabled:false});g.rotateX(-Math.PI/2);
 const o=new T.Mesh(g,name?.includes('宜蘭火車站')?mats.green:masonry[hash%8]);scene.add(o);
 const roofGeo=new T.ShapeGeometry(sh);roofGeo.rotateX(-Math.PI/2);const cap=new T.Mesh(roofGeo,roofs[hash%5]);cap.position.y=ht+.024;scene.add(cap);
 if(!nearby)continue;
 if(!oneStorey&&hash%3===0)box(x,ht+.58,z,2.2,1.15,1.6,metal);
 for(let k=0;k<p.length;k++){
  const a=p[k],b=p[(k+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<5||len>35)continue;
  const segCount=Math.max(2,Math.min(5,Math.floor(len/3.7))),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  const A=Math.atan2(-dz,dx),vnew=new T.Group();vnew.position.set(mx,0,mz);vnew.rotation.y=A;scene.add(vnew);
  for(let floor=0;floor<Math.min(6,Math.floor(ht/3));floor++)for(let j=0;j<segCount;j++){
   const U=((j+.5)/segCount-.5)*len;
   for(const side of [-1,1])box(U,1.55+floor*3,side*.17,Math.min(1.65,len/segCount*.66),floor?1.2:1.92,.11,floor?glass:door,vnew);
  }
  if((hash%2===0||z<-150)&&len<15){
   const n=z<-205?-1:1;box(0,2.93,n*.58,len*.85,.20,1.34,roofMaterial(hash),vnew);
  }
 }
}
function roofMaterial(i){return (i%4===0)?lightTile:roofs[i%5]}
for(const p of d.rails){ribbon(p,3,mats.rail,existingRails,.17);line(p.map(q=>[...q,.21]),0xf2dbc1,existingRails);}
const western=d.bridge['27397398'], mid=d.bridge['636850197'],eastern=d.bridge['636850362'];
const bpts=[western[0],...mid,...eastern.slice(1)];
const height=bridgeSurface;
const bp=bpts.map(([x,z])=>[x,z,height(x)]);
ribbon(bp,14,mats.bridge,bridge,.1,.42);
for(const offset of [-6.9,6.9])line(bp.map(([x,z,h])=>[x,z+offset,h+.18]),0xf0bf7a,bridge);
for(let i=0;i<bp.length-1;i++){
 const p=bp[i],q=bp[i+1],len=Math.hypot(q[0]-p[0],q[1]-p[1]),ang=Math.atan2(q[1]-p[1],q[0]-p[0]);
 const y=(p[2]+q[2])/2;
 for(const edge of [-6.7,6.7]){const beam=box((p[0]+q[0])/2-Math.sin(ang)*edge,y-.44,(p[1]+q[1])/2+Math.cos(ang)*edge,len,.9,.40,mats.bridgeEdge,bridge);
 beam.quaternion.setFromUnitVectors(v(1,0,0),v(q[0]-p[0],q[2]-p[2],q[1]-p[1]).normalize());}
 if(y>3&&i%2===1)box((p[0]+q[0])/2,y/2-.23,(p[1]+q[1])/2,1.65,y-.46,2.0,mats.bridgeEdge,bridge);
}
// 1209: calibrate 0–268 conceptual chainage to OSM corridor length, retaining the taper and bends.
const onDeck=deckCoordinates(bpts);
function strip(s,e,offset,w,mat,raise=()=>0){const n=Math.ceil((e-s)/2);return ribbon(Array.from({length:n+1},(_,i)=>{const t=T.MathUtils.lerp(s,e,i/n);return onDeck(t,typeof offset==='function'?offset(t):offset,.06+raise(t));}),w,mat,project)}
const pathMat=m(0xf6e2ad),yellow=m(0xe6b75b),sport=m(0xdd875f),aqua=m(0x79c4ae),mint=m(0xa4bd92),slate=m(0x9d9bbf),wood=m(0x996246);
const barrier=m(0x523a35),walls=m(0x738a91),roof=m(0x847b67),awn=m(0xcd9b59),cut=m(0xed8c9d);
for(const edge of [-6.42,6.42])strip(0,268,edge,.19,mats.bridgeEdge,()=>-.09);

const changes=[[0,50,m(0x929391)],[50,102,m(0xa9a69f)],[102,125,m(0xbcb3a3)],[125,140,m(0x9faaaa)],[140,190,m(0xa8a89a)],[190,235,m(0x8e999a)],[235,268,m(0xb9ac92)]];
for(const [s,e,c] of changes){
 if(s===50){strip(s,e,-5.15,2.40,c);strip(s,e,3.60,5.50,c);} // expose the shaped riding surface without a hidden floor masking it
 else strip(s,e,0,12.7,c);
}

strip(0,263,pathway,2.4,pathMat,()=>.018);strip(53,101,1.5,.8,barrier,()=>.045);
const contour=s=>s>=62&&s<=70?.64*Math.pow((70-s)/8,2):s>=78&&s<=96?.32*(1-Math.cos((s-78)*Math.PI/4.5)):s>=96&&s<=102?.45*(s-96)/6:0;

for(let s=51;s<103;s+=3.2){const [x,z,y]=onDeck(s,1.48);box(x,y+.6,z,.07,1.18,.07,barrier,project);}
strip(50,103,1.46,.075,barrier,()=>1.08);
const stopA=onDeck(51,-4.05,.81),stopB=onDeck(51,1.02,.81);ribbon([stopA,stopB],.18,barrier,project);
for(const side of [-6.35,6.35]){
 // Keep the south segment open only at the illustrated landing.
 const sections=side>0?[[19,STAIR_CHAIN-1.45],[STAIR_CHAIN+1.4,268]]:[[19,268]];
 for(const [a,b] of sections){
   strip(a,b,side,.12,wood,()=>.78);
   for(let s=a;s<b;s+=6.5){const [x,z,y]=onDeck(s,side);box(x,y+.4,z,.14,.85,.14,wood,project);}
 }

}
const cutAnchor=onDeck(268),cutVec=onDeck(268,1);
const cutAngle=Math.atan2(cutAnchor[1]-cutVec[1],cutVec[0]-cutAnchor[0]);
const cutPart=(lo,hi,dy,h,mat)=>{const [x,z,y]=onDeck(268,(lo+hi)/2,dy);const p=box(x,y,z,hi-lo,h,.14,mat,project);p.rotation.y=cutAngle;return p};
cutPart(-6.32,6.32,-.37,.78,m(0xa7a092)); // exposed concrete end fascia
let cutFrame;
for(const [a,b] of [[-6.3,1.03],[5.46,6.3]]){
 cutPart(a,b,.99,.095,trimMaterial());cutPart(a,b,.18,.12,m(0x7d7769));
 for(let o=a+.04;o<=b;o+=.18)cutPart(o,o+.035,.56,.81,trimMaterial());
}
function trimMaterial(){return cutFrame??=m(0x4d514e)}

const trackCurve=railCurve(T);
const {stationLanding,cat,approachPoints,route,checkpoints}=createProjectRoute(onDeck,trackCurve);
const gallery=drawGallery({T,cat,project,ribbon,box,material:m,landing:stationLanding});
// The footway cut and exterior landing stay inside this design layer.
ribbon(approachPoints,2.42,pathMat,project);
drawViaduct({T,project,box,ribbon,material:m,curve:trackCurve});
const suspension=drawSuspension({T,trackCurve,cat,project,box,material:m});
const mountView=suspension.reduce((a,b)=>Math.abs(a.centre[1]+114)<Math.abs(b.centre[1]+114)?a:b);
const modelStation=drawYilanStation({T,project,curve:trackCurve,box,ribbon,material:m,webgl:render instanceof T.WebGLRenderer});
const stationAccess=modelStation.connect(stationLanding);
const stairs=stairSpecification(onDeck), lights=illuminateBridge({T,project,onDeck,ribbon,box,material:m,webgl:render instanceof T.WebGLRenderer});
const stair=drawMarketStair({T,S:stairs,project,box,ribbon,material:m,webgl:render instanceof T.WebGLRenderer});
const walkCoords=route.rows.map(x=>x.p).reverse();
const low=marketGeometry(d.market,onDeck),nav=createFreeNavigation(onDeck,{cat,approachPoints,stationAccess},low,stairs);
checkpoints.stairs={s:route.metric('bridge',stairs.chain),o:4.95,target:stairs.B};
low.checkpoints.exit={s:0,p:stairs.exit,target:low.under(202,0,1.70)};
const motion=createMotion({T,scene,cat,onDeck,contour,market:d.market,marketGeometry:low,trackCurve,webgl:render instanceof T.WebGLRenderer});
const walkCurve=new T.CatmullRomCurve3(walkCoords.map(([x,z,y])=>v(x,y+1.6,z)),false,'centripetal');

function pin(x,z,color,y=.15){const g=new T.RingGeometry(2,3,32);g.rotateX(-Math.PI/2);const o=new T.Mesh(g,m(color));o.position.set(x,y,z);scene.add(o);}
// The PX site is labeled without a floating map glyph in the street view.
const detailWorld=buildDetail({T,scene,project,bridge,onDeck,ribbon,px:d.px,osmBuildings:d.buildings,marketGeometry:low,isGPU:render instanceof T.WebGLRenderer});
detailWorld.setNight(false);
const planDetails=addPlanDetails({T,scene,project,onDeck,ribbon,market:d.market});
const stageAct=addStageJuggler({T,parent:planDetails.north});
let stageTime=0;
const markers=locations.map((l,i)=>{const b=document.createElement('button');b.dataset.i=i;b.textContent=['高架宜蘭站','空中連廊','看火車平台','高段步道','夜市景觀座','滑行坡面','全聯・西側橋頭','橋下夜市'][i];b.onclick=()=>go(i);$('labels').append(b);return [b,v(...l[1])]});
const oldTag=document.createElement('button');oldTag.textContent='既有宜蘭站';oldTag.onclick=()=>{stopTour();endWalk();setView(v(-77,41,281),v(-22,5,224));textView('既有宜蘭站','既有站址供對照；北側另標的是北移後的高架站示意。')};$('labels').append(oldTag);markers.push([oldTag,v(-26,8,221)]);
let target=null,last=0,touring=false,ti=0,timer=0,showTags=true,walking=false,detailPlaying=false,detailYaw=0,detailPitch=0,detailBase=null,detailDrag=null;
let motionOn=!matchMedia('(prefers-reduced-motion: reduce)').matches,nightOn=false;
function setMotion(on){if(on)motion.resumeRail();motionOn=on;$('motion').setAttribute('aria-pressed',String(on));$('motion').textContent=on?'暫停動態':'播放動態';}
setMotion(motionOn);$('motion').onclick=()=>setMotion(!motionOn);
const overview=[v(-355,330,454),v(-23,0,-20)];
function setView(pos,look,snap=false){if(snap){target=null;camera.position.copy(pos);control.target.copy(look);control.update()}else target=[pos,look];}
function stopTour(){touring=false;clearTimeout(timer);$('tour').setAttribute('aria-pressed','false');$('tour').textContent='沿路導覽'}
go=(i,fromTour=false)=>{if(!fromTour)stopTour();endWalk();const l=locations[i];detail(i);setView(v(...l[2]),v(...l[1]));};
const stationPoint=(s,o,y)=>{const [x,z,h]=sampleRail(trackCurve,s,o,y);return v(x,h,z);};
function stationView(kind){
 stopTour();endWalk();project.visible=true;bridge.visible=false;$('project').setAttribute('aria-pressed','true');
 suppressOrthoDefault=true;aerialView(false);phaseLight(false);
 const {a,b,middle}=modelStation.range;
 modelStation.setRoof(kind!=='plan');$('stationRoof').setAttribute('aria-pressed',String(kind!=='plan'));
 if(kind==='plan'){
    setView(stationPoint((a+b)/2+5,-1.83,454).add(v(-.35,0,1.1)),stationPoint((a+b)/2+5,-1.83,14.20),true);
    textView('高架宜蘭站・四股道','暫隱屋頂。中央兩股是直通的主正線，北上與南下列車不必轉入分岔。外側兩股以曲線接回主線，供待避。由西到東：副正線｜西島式月台｜北上主正線｜南下主正線｜東島式月台｜副正線。線形與道岔為設計示意，非核定圖或速限。');
 }else if(kind==='platform'){
    setView(stationPoint(middle+18,3.35,16.86),stationPoint(middle-29,-1.83,19.85),true);
    textView('高架宜蘭站・月台弧頂','站房移到鐵路下方，月台層不再隔著牆。透明弧形屋頂跨在兩座月台上方。');
 }else{
    setView(stationPoint(middle+76,53,57),stationPoint(middle-10,-1.83,11.8),true);
    textView('高架宜蘭站・站房在鐵路下方','由側上方看架高軌道、下層站房與透明弧頂。點「四股道平面」可隱去屋頂，查看兩座島式月台。');
 }
 $('model').scrollIntoView({block:'start'});
}
$('stationNew').onclick=()=>stationView('outside');
$('stationUnderRoof').onclick=()=>stationView('platform');
$('stationPlan').onclick=()=>stationView('plan');
$('stationBoarding').onclick=()=>boardingView();
$('stationConductor').onclick=()=>boardingView(false,true);
$('stationRoof').onclick=()=>{const on=!modelStation.roof.visible;modelStation.setRoof(on);$('stationRoof').setAttribute('aria-pressed',String(on));};
const textView=(title,note)=>{$('boardingStatus').hidden=!['EMU3000 停靠東側島式月台','EMU3000・列車長視角'].includes(title);$('eyebrow').textContent='基地視圖';$('sceneTitle').textContent=title;$('sceneNote').textContent=note;document.querySelectorAll('[data-i]').forEach(b=>b.classList.remove('sel'))};
$('overall').onclick=()=>{stopTour();endWalk();setView(...overview);textView('月台沿著空中，走上東港陸橋','1209 版：鐵路以西保留；橋上分區、橋下夜市和站外連廊各自獨立。')};
$('plan').onclick=()=>{stopTour();endWalk();setView(v(-4,665,3),v(-4,0,1));textView('平面定位','看宜蘭站、和睦路與陸橋的相對位置；向下觀察橋面分區，下方道路不隨分區改變。')};
$('section').onclick=()=>{stopTour();endWalk();setView(v(-42,49,-30),v(24,6,-176));textView('橋面側看','只看水平與立體關係；高度、坡度、橋寬與橋墩不是實測值。')};
$('railView').onclick=()=>{
 stopTour();endWalk();project.visible=true;bridge.visible=false;$('project').setAttribute('aria-pressed','true');
 phaseLight(false);setMotion(true);setView(v(34,29,91),v(33,10,3));
 textView('高架鐵路側看','列車行在橋面軌道上，橋梁與橋墩往下接到地面。列車與公共步道分層；露天廊道以斜吊桿掛在高架梁側。橋型、墩位與錨接示意，未做結構驗證。');
};
$('trainMeet').onclick=()=>{
 stopTour();endWalk();project.visible=true;bridge.visible=false;$('project').setAttribute('aria-pressed','true');
 phaseLight(false);suppressOrthoDefault=true;aerialView(false);motion.resetTrains();
 modelStation.setRoof(true);$('stationRoof').setAttribute('aria-pressed','true');
 const {stop}=motion.freightLimits;setView(stationPoint(stop+34,72,79),stationPoint(stop-34,1.5,15.5),true);
 $('model').scrollIntoView({block:'start'});
 setMotion(!matchMedia('(prefers-reduced-motion: reduce)').matches);
 textView('高架鐵路・日常運行','北上 E500 直通，南下 EMU3000 在東側島式月台停靠辦客。R200 牽引四節載石料的石斗車及一節篷守車，每一趟都先進西側副正線停等，等北上 E500 整列清空北端道岔才出站。車次與速度為場景設定，非實際班表。');
};
function boardingView(hold=false,closeUp=false){
 stopTour();endWalk();project.visible=true;bridge.visible=false;$('project').setAttribute('aria-pressed','true');
 suppressOrthoDefault=true;aerialView(false);
 modelStation.setRoof(true);$('stationRoof').setAttribute('aria-pressed','true');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,head=motion.stationService.head;
 motion.positionForBoarding(hold||reduced,closeUp);setMotion(!hold&&!reduced);
 if(closeUp){
   const s=motion.conductorDistance;
   setView(stationPoint(s-3.55,-6.78,16.97),stationPoint(s+.09,-5.69,16.13),true);
 }else setView(stationPoint(head+114,-13.35,19.75),stationPoint(head+95,-5.46,16.20),true);
 if(render instanceof Canvas3D)render.last='';
 $('model').scrollIntoView({block:'start'});
 textView(closeUp?'EMU3000・列車長視角':'EMU3000 停靠東側島式月台','從北端數第七節的南側客門：停穩後，列車長先單開這扇門、下到月台再開其餘月台側客門。旅客先下後上，列車長先關其他門，回到車內最後關自己的門。這是場景動畫，非作業指引。');
}
const boardingPhase={approach:'列車接近',brake:'列車減速進站',single:'列車長先單開一扇門',stepOut:'列車長下車',opening:'開啟其餘月台側客門',alight:'旅客下車',board:'旅客上車',closing:'先關其餘客門',stepIn:'列車長上車',closingOwn:'最後關自己的門',ready:'車門全關',depart:'列車離站'};
function r200View(){
 stopTour();endWalk();project.visible=true;bridge.visible=false;$('project').setAttribute('aria-pressed','true');
 suppressOrthoDefault=true;aerialView(false);
 modelStation.setRoof(true);$('stationRoof').setAttribute('aria-pressed','true');
 const {stop}=motion.freightLimits;
 motion.parkFreightCab();setMotion(false);
 setView(stationPoint(stop+12,11.6,18.8),stationPoint(stop-3.7,6.75,16.25),true);
 $('model').scrollIntoView({block:'start'});
 textView('R200 柴電機車・車頭近看','暫停在日常運行中貨列靠西側副正線待避的位置。按「播放動態」從這裡繼續運行。R201 車頭參照臺鐵實車。');
}
const r200=document.createElement('button');r200.type='button';r200.textContent='R200 車頭';r200.onclick=r200View;$('nearBtns').append(r200);
function cabView(index,profile=false){
 stopTour();endWalk();project.visible=true;bridge.visible=false;$('project').setAttribute('aria-pressed','true');
 suppressOrthoDefault=true;aerialView(false);motion.parkPassengerCab();setMotion(false);
 const spec=TRA_CONSISTS[index],[x,z,y,yaw]=consistSample(trackCurve,spec,0,carCenters(spec)[0]).pose;
 const dir=v(Math.sin(yaw),0,Math.cos(yaw)),side=v(-Math.cos(yaw),0,Math.sin(yaw));
 const nose=v(x,y+2.0,z).addScaledVector(dir,carCenters(spec)[0]-1.3);
 if(index===1){
   const from=profile?nose.clone().addScaledVector(dir,-1.8).addScaledVector(side,17.8).add(v(0,2.0,0)):
      nose.clone().addScaledVector(dir,11.8).addScaledVector(side,10.8).add(v(0,2.05,0));
   setView(from,nose.clone().addScaledVector(dir,-2.65).add(v(0,-.15,0)),true);
 }else setView(nose.clone().addScaledVector(dir,index===0?9.3:12.7).addScaledVector(side,index===0?5.25:6.8).add(v(0,index===0?2.65:5.7,0)),nose.clone().addScaledVector(dir,index===0?-1.85:-2.50),true);
 $('model').scrollIntoView({block:'start'});
 textView(spec.name+'・車頭近看','暫停時近看車頭；按「日常列車運行」可回到動畫。夜間模式會點亮客車窗、車頭白燈與車尾紅燈。');
}
for(const [i,label] of ['E500 車頭','EMU3000 車頭'].entries()){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>cabView(i);$('nearBtns').append(b);
}
$('suspensionView').onclick=()=>{
 stopTour();endWalk();project.visible=true;bridge.visible=false;$('project').setAttribute('aria-pressed','true');
 const [x,z,y]=mountView.centre;suppressOrthoDefault=true;aerialView(false);phaseLight(false);
 setView(v(x-14,y+8.7,z+18),v(x+2.4,y+2.0,z-9),true);
 textView('廊道懸吊構造','依 1209 第 30、31 頁：鋼斜吊桿從鐵路高架梁側錨板，斜接到廊道邊梁；廊道露天，不在步行淨寬內立柱。這是設計示意，非結構或鐵路工程核定。');
 setPhoto('design-31.jpg','1209 第 31 頁：高架梁側錨板與斜吊桿','從露天廊道走向斷橋端面。模型對照原圖表達懸吊關係；掛點、尺寸及承載未經工程驗證。');
};
$('bowlPlan').onclick=()=>{go(5);phaseLight(false);const [x,z,y]=onDeck(65,-1.55);
 setView(v(x-11,y+11,z+8),v(x+1,y+.28,z));
 setPhoto('design-23-bowl.jpg','1209 第 23 頁：西端弧背與步道','第 23 頁左圖；第 22 頁把回升半碗標在 62–70 m。從這個角度能看見碗底、封閉弧背和東側開口。');
};
$('skateNight').onclick=()=>{
 go(5);phaseLight(true);suppressOrthoDefault=true;aerialView(false);
 const [x,z,y]=onDeck(80,-1.55,.15),[cx,cz,cy]=onDeck(76,29,23);
 setView(v(cx,cy,cz),v(x,y,z),true);$('model').scrollIntoView({block:'start'});
 textView('極限運動場・夜間照明','另設朝場內下照的運動燈，讓半碗底與弧面、平順段、波浪滑道和起滑區看得清楚。南側步道維持原本暖光。亮度是場景示意，沒有實測照度。');
};
$('deckNight').onclick=()=>{
 stopTour();endWalk();project.visible=true;bridge.visible=false;$('project').setAttribute('aria-pressed','true');phaseLight(true);
 const [x,z,h]=onDeck(103,3.72,1.67),[xx,zz,hh]=onDeck(65,2.10,1.43);
 setView(v(x,h,z),v(xx,hh,zz),true);
 textView('橋面夜景','第 23 頁：南側步道、欄下低光與彎臂路燈。座席、觀景台和樓梯燈具依第 26、28、30 頁示意。');
 setPhoto('design-23.jpg','1209 第 23 頁原模擬圖','從東側換鞋區向西看。模型保留半碗、側邊步道與暖光配置；亮度不是照明工程計算。');
};
$('tour').onclick=()=>{if(touring){stopTour();return}touring=true;ti=0;$('tour').setAttribute('aria-pressed','true');$('tour').textContent='停止導覽';const next=()=>{if(!touring)return;if(ti>=locations.length){stopTour();return}go(ti++,true);timer=setTimeout(next,3800)};next()};
function toggle(id,cb){const e=$(id);e.onclick=()=>{const on=e.getAttribute('aria-pressed')!=='true';e.setAttribute('aria-pressed',String(on));cb(on)}}
function endWalk(){endNear();if(!walking)return;walking=false;control.enabled=true;$('pathbar').hidden=true;$('walk').setAttribute('aria-pressed','false');}
function walkPos(){const n=+$('path').value/100,p=walkCurve.getPointAt(n),q=walkCurve.getPointAt(Math.min(1,n+.028));if(n>.98){q.copy(walkCurve.getPointAt(.943));}q.y-=.65;
 target=null;camera.position.copy(p);camera.lookAt(q);control.target.copy(q);
 $('walking').textContent=n<.1?'宜蘭站':n<.59?'站外廊道':n<.68?'看火車平台':n<.82?'橋面步道':n<.95?'滑行區旁步道':'西側橋頭';
}
$('path').oninput=()=>{if(walking)walkPos()};
$('walk').onclick=()=>{stopTour();if(walking){endWalk();setView(...overview);return}
 project.visible=true;bridge.visible=false;$('project').setAttribute('aria-pressed','true');
 walking=true;control.enabled=false;$('pathbar').hidden=false;$('walk').setAttribute('aria-pressed','true');walkPos();
 textView('步行視角','拖動進度條，從站端走到西側橋頭。行走高度與連廊仍為示意。');};
toggle('project',on=>{if(!on&&(walking||detailPlaying)){endWalk();setView(...overview)}bridge.visible=!on;project.visible=on;});toggle('tags',on=>showTags=on);
const phaseLight=(on)=>{nightOn=on;modelStation.setNight(on);detailWorld.setNight(on);gallery.setNight(on);lights.setNight(on);stair.setNight(on);$('night').setAttribute('aria-pressed',String(on));$('lightState').textContent=on?'夜間':'白天';for(const id of ['gameLight','browseNight'])$(id).textContent=on?'切回白天':'切到夜間';photoGround.material.color.setHex(on?0x777b8e:0xffffff);render.setClearColor(on?0x122539:0xe1ece8);a.color.setHex(on?0x93b2ee:0xe5f2ff);a.intensity=on?1.01:1.55;sun.intensity=on?.42:2.5;};$('night').onclick=()=>phaseLight(!nightOn);
const via=key=>low.checkpoints[key],eyeAt=key=>{const [x,z,y]=low.route.at(via(key).s).p;return [x,z,y+1.68];},vec=([x,z,y])=>[x,y,z];
const compare=[[231,'西端回升半碗',5,[-93,5.0,-203],[-109,5.2,-205],false],
 [23,'滑行場',5,[-70,6.6,-199],[-128,8,-205],true],
 [24,'西側橋口',6,[-142,2,-205],[-224,6,-187],false],
 [26,'橋上看夜市',4,[-43,2.5,-166],[-64,9,-200],true],
 [28,'宜興路下橋樓梯',3,vec([stairs.B[0]-1.1,stairs.B[1]-4.4,stairs.B[2]+1]),vec([stairs.A[0]+12.4,stairs.A[1]+7.8,stairs.A[2]+10.3]),false],
 [29,'斷橋端面銜接',2,vec(onDeck(268,3.25)),[107,38,-139],false],
 [30,'看火車平台',2,[105,9,-164],[109,18,-115],false],
 [31,'廊道內看斜吊桿',1,[mountView.centre[0]+8,9.55,mountView.centre[1]-28],vec([mountView.centre[0]+.42,mountView.centre[1]+1.2,mountView.centre[2]+1.72]),false],
 [32,'和睦路中段（地面）',7,vec(via('west').target),vec(eyeAt('west')),true],
 [34,'北段雨棚（地面）',7,vec(via('stage').target),vec(eyeAt('stage')),true]
];
function setPhoto(file,alt,caption){const im=$('refPhoto');im.alt=alt;im.src='./sitephotos/'+file;im.hidden=false;$('refCaption').replaceChildren();$('refCaption').append(caption);}
for(const [page,label,node,target,cameraAt,night] of compare){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{
  if(!project.visible){project.visible=true;bridge.visible=false;$('project').setAttribute('aria-pressed','true');}
  go(node);phaseLight(night);if(page===28||page===29||page===30||page===31){aerialView(false);$('model').scrollIntoView({block:'start'});setView(v(...cameraAt),v(...target),true);}else setView(v(...cameraAt),v(...target));
  setPhoto(page===231?'design-23-bowl.jpg':('design-'+page+'.jpg'),label+'：1209 簡報原始 AI 模擬圖','第 '+(page===231?'23':page)+(page===31?' 頁原模擬圖示意梁側錨板、斜吊桿與開放的步行帶。':page===29?' 頁平面圖。3D 依最新指示由斷橋端面進入。斷口與梯口尺寸是方案示意。':' 頁 AI 實景模擬原圖。3D 為對應視角，不是逐像素重建。'));
 };$('refs').append(b);
}
for(const [file,name,at,person,date] of [['station','宜蘭站實拍','Yilan_station_20240111.jpg','Cypp0847','2024-01-11'],['market','夜市實拍','View_of_Yilan_Dongmen_Nightmarket.jpg','Dquai','2018-08-08']]){
 const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{
  if(file==='station'){stopTour();endWalk();setView(v(-76,29,272),v(-29,4,222));textView('宜蘭站舊址實拍','這是現有車站的街景對照，不是北移後的高架站體。')}
  else go(7);
  setPhoto(file+'.jpg',name,person+'，'+date+'，縮小檔案。');
  const link=document.createElement('a');link.href='https://commons.wikimedia.org/wiki/File:'+at;link.target='_blank';link.textContent='原始照片';$('refCaption').append(' ',link);
  const license=document.createElement('a');license.href='https://creativecommons.org/licenses/by-sa/4.0/';license.target='_blank';license.textContent='CC BY-SA 4.0';$('refCaption').append(' ・ ',license);
 };$('refs').append(b);
}
const stairEye=[stairs.C[0]+.85,stairs.C[1]+.11,stairs.C[2]+1.65];
const closeSpots=[
 ['隔街看樓梯（日景）',3,vec([stairs.gate[0]+2,stairs.gate[1]+.58,1.87]),vec([stairs.B[0],stairs.B[1],2.68]),false,'對照簡報日景：從宜興路西側回看，矮的直梯在兩根橋墩之間，上段斜接橋側。'],
 ['從樓梯看夜市（夜景）',7,vec(stairEye),vec([stairs.gate[0],stairs.gate[1],.35]),true,'對照簡報夜景：從最後一段直梯向下看，前方依序是路緣平台、宜興路與對側夜市入口。黃網線、標線與橋墩尺寸為設計示意。'],
 ['北段街景與陸橋',7,vec(low.hm(HEMU_STAGE-15.8,.12,6.6)),vec(low.hm(HEMU_STAGE+7.7,.10,2.6)),false,'向東港陸橋方向看表演場、兩側單層街屋與通道；舞台已由原來的位置往橋移。'],
 ['北段表演場',7,vec(low.hm(HEMU_STAGE+1.1,1.53,1.92)),vec(low.hm(HEMU_STAGE+.24,-2.34,1.54)),true,'表演台、對側弧形座席與雙坡雨棚一起移近東港陸橋。兩側街屋是一層樓，中央保持通行。台上示範小丑拋接三支保齡球瓶。'],
 ['全聯橋頭',6,[-179,1.68,-207],[-122,2.4,-213],false,'全聯定位：OSM 門市點＋國土測繪中心航照判讀屋頂；1209 p.24 只比對店面側向、橋頭高差與路口關係。'],
 ['橋上滑行',5,[-104,4.35,-204],[-83,4.65,-200],false,'橋上分區：1209 pp.21–23。沿橋向西下坡，滑行區與南側步道分開。曲面、欄杆和排水細節用於說明，不是工程規格。'],
 ['樓梯落地・隔街看夜市',7,vec([stairs.exit[0]+.65,stairs.exit[1],1.82]),vec(low.under(201,0,1.75)),true,'從宜興路東側下樓，梯口正對西側的東門夜市入口。從這裡還要穿越宜興路。樓梯參照 1209 第 28 頁；穿越線與位置是設計示意。'],
 ['橋下夜市',7,vec(eyeAt('portal')),vec(low.under(187,0,1.83)),true,'梁柱與橋下活動：1209 p.20 上方現況影像、2018 夜市實拍。新增橋兩側一樓店面燈與騎樓光。店名、營業分布與燈光為設計示意，非逐戶調查。'],
 ['橋側營業店面',7,vec(low.under(196,5.66,1.82)),vec(low.under(175,8.7,1.92)),true,'沿著橋旁看有開門的店面、外側騎樓燈與橋下攤位。店面分布依航照與使用情境示意。'],
 ['和睦路103巷口',7,vec(low.hm(-112.65,-.6,2.25)),vec(low.hm(-142,-.24,1.76)),true,'向南以和睦路103巷口為界；攤位到路口前為止，路口留空，兩側通行。新增攤格是延伸提案，不是現況攤籍。'],
 ['和睦路攤區',7,vec(eyeAt('west')),vec(via('west').target),true,'和睦路：1209 pp.32–34。中段攤位在中央，行人走兩側；兩側照明來自營業店面，不靠增設攤位。燈光為模擬，非實測。']
];
const lVis=(el,b)=>el.hidden=!b;
function endNear(){if(!detailPlaying)return;detailPlaying=false;detailBase=null;control.enabled=true;lVis($('lookHint'),false);}
function lookAtNear(){
 if(!detailBase)return;
 const p=detailBase[0],q=detailBase[1];const dir=q.clone().sub(p).normalize();
 const yaw=Math.atan2(dir.x,-dir.z)+detailYaw,pitch=T.MathUtils.clamp(Math.asin(dir.y)+detailPitch,-1.26,1.26);
 camera.position.copy(p);camera.lookAt(p.clone().add(v(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))));
}
for(const [name,i,here,at,night,provenance] of closeSpots){
 const b=document.createElement('button');b.type='button';b.textContent=name;if(name==='北段街景與陸橋')b.dataset.stairView='hemu-overview';if(name==='北段表演場')b.dataset.stairView='hemu-stage';if(name==='隔街看樓梯（日景）')b.dataset.stairView='stair-day';if(name==='從樓梯看夜市（夜景）')b.dataset.stairView='stair-night';b.onclick=()=>{
   stopTour();endWalk();if(!project.visible){bridge.visible=false;project.visible=true;$('project').setAttribute('aria-pressed','true')}
   detailPlaying=true;control.enabled=false;target=null;detailYaw=0;detailPitch=0;detailBase=[v(...here),v(...at)];detail(i);phaseLight(night);if(name==='北段表演場'){textView('和睦路北段表演場','一層樓街屋之間，舞台和弧形座席移近東港陸橋；台上小丑正在拋接三支保齡球瓶。中央通道保留。');setMotion(!matchMedia('(prefers-reduced-motion: reduce)').matches);}if(i===7||b.dataset.stairView){suppressOrthoDefault=true;aerialView(false);}lookAtNear();
   $('nearSource').textContent=provenance;lVis($('lookHint'),true);if(innerWidth<790)$('model').scrollIntoView({block:'start',behavior:'smooth'});
 };$('nearBtns').append(b);
}
render.domElement.addEventListener('pointerdown',e=>{
 if(detailPlaying&&detailDrag===null){detailDrag=[e.pointerId,e.clientX,e.clientY];render.domElement.setPointerCapture(e.pointerId);}
});
render.domElement.addEventListener('pointermove',e=>{
 if(detailPlaying&&detailDrag?.[0]===e.pointerId){detailYaw-=(e.clientX-detailDrag[1])*.0034;detailPitch+=(e.clientY-detailDrag[2])*.0034;detailDrag=[e.pointerId,e.clientX,e.clientY];lookAtNear();}
});
for(const t of ['pointerup','pointercancel'])render.domElement.addEventListener(t,e=>{if(detailDrag?.[0]===e.pointerId)detailDrag=null});
const gpu=render instanceof T.WebGLRenderer;
let gaming=false, savedAerial=false;
const play=interactiveWalk({T,camera,canvas:render.domElement,modes:{walk:{route,checkpoints},market:low},nav,control,
 onEnter(mode,switching){
  if(browse.active)browse.stop();stopTour();endWalk();target=null;gaming=true;camera.near=.42;camera.updateProjectionMatrix();if(!switching)savedAerial=aerial;aerialView(false);
  bridge.visible=false;project.visible=true;$('project').setAttribute('aria-pressed','true');
  phaseLight(mode==="market"||nightOn);setMotion(!matchMedia('(prefers-reduced-motion: reduce)').matches);$('gameMotion').textContent=motionOn?'暫停人車':'播放人車';
  if(gpu){render.shadowMap.enabled=true;render.shadowMap.type=T.PCFShadowMap;
   sun.target.position.set(-104,2,-205);scene.add(sun.target);sun.castShadow=true;sun.position.set(-146,88,-145);
   sun.shadow.mapSize.set(innerWidth<850?1024:1536,innerWidth<850?1024:1536);
   Object.assign(sun.shadow.camera,{left:-63,right:63,top:56,bottom:-56,near:1,far:245});
   sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.045;sun.shadow.bias=-.00038;photoGround.receiveShadow=true;
  }
 },
 onExit(){
  gaming=false;camera.near=.8;camera.updateProjectionMatrix();if(savedAerial)aerialView(true);sun.castShadow=false;if(gpu)render.shadowMap.enabled=false;
  sun.position.set(-190,420,240);sun.target.position.set(0,0,0);
  setView(...overview,true);textView('月台沿著空中，走上東港陸橋','已退出可玩區，回到全區分段導覽。');
 }
});
$('gameLight').onclick=()=>phaseLight(!nightOn);
$('gameMotion').onclick=()=>{setMotion(!motionOn);$('gameMotion').textContent=motionOn?'暫停人車':'播放人車';};
const browse=freeBrowse({T,frame,camera,control,onEnter(){if(play.active)play.stop();stopTour();endWalk();target=null;$('browseMotion').textContent=motionOn?'暫停人車':'播放人車'},onExit(){}});
$('browseFromGame').onclick=()=>{const old=camera.position.clone(),look=camera.getWorldDirection(v(0,0,0)).multiplyScalar(7).add(old);play.stop();setView(old,look,true);browse.start()};
$('browseRun').onclick=()=>{browse.stop();play.start('walk')};
$('browseNight').onclick=()=>phaseLight(!nightOn);
$('browseMotion').onclick=()=>{setMotion(!motionOn);$('browseMotion').textContent=motionOn?'暫停人車':'播放人車';};
const args=new URLSearchParams(location.search),initialMode=args.get('mode');
if(['walk','market','run'].includes(initialMode))queueMicrotask(()=>play.start(initialMode==='market'?'market':'walk'));
if(initialMode==='browse')queueMicrotask(()=>browse.start());
if(!initialMode&&['stair-day','stair-night','hemu-stage','hemu-overview'].includes(args.get('view')))queueMicrotask(()=>document.querySelector('[data-stair-view='+args.get('view')+']')?.click());
if(!initialMode&&['station-boarding','station-conductor'].includes(args.get('view')))queueMicrotask(()=>boardingView(args.get('at')==='doors',args.get('view')==='station-conductor'));
if(!initialMode&&['station','station-plan','station-platform'].includes(args.get('view')))queueMicrotask(()=>stationView({'station':'outside','station-plan':'plan','station-platform':'platform'}[args.get('view')]));
if(!initialMode&&['cab-e500','cab800','cab3000','cab3000-side'].includes(args.get('view')))queueMicrotask(()=>cabView(args.get('view').startsWith('cab3000')?1:0,args.get('view')==='cab3000-side'));
if(args.get('view')==='skate-night'&&!initialMode)queueMicrotask(()=>$('skateNight').click());
if(args.get('view')==='trains'&&!initialMode)queueMicrotask(()=>$('trainMeet').click());
if(!initialMode&&args.get('view')==='cab-r200')queueMicrotask(r200View);
if(!initialMode&&args.get('view')==='freight')queueMicrotask(()=>args.get('at')==='cab'?r200View():$('trainMeet').click());
if(args.get('view')==='suspension'&&!initialMode)queueMicrotask(()=>$('suspensionView').click());
if(args.get('at')==='exit'&&initialMode==='market')queueMicrotask(()=>play.jump('exit',false));
if(args.get('at')==='stairs'&&initialMode==='run')queueMicrotask(()=>play.jump('stairs',false));
if(args.get('light')==='night')queueMicrotask(()=>phaseLight(true));

control.addEventListener('start',()=>{target=null;stopTour()});
function resize(){const w=frame.clientWidth,h=frame.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();render.setSize(w,h,false);}
new ResizeObserver(resize).observe(frame);resize();setView(...overview,true);
render.domElement.addEventListener('webglcontextlost',()=>{$('err').hidden=false});
render.setAnimationLoop((now)=>{
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(gaming){
  play.tick(now);
  if(gpu&&sun.castShadow){
    const x=Math.floor(camera.position.x/24)*24,z=Math.floor(camera.position.z/24)*24;
    sun.target.position.set(x,3,z);sun.position.set(x-50,95,z+48);
  }
 }
 if(target){const f=1-Math.exp(-5.5*dt);camera.position.lerp(target[0],f);control.target.lerp(target[1],f);if(camera.position.distanceTo(target[0])<.3&&control.target.distanceTo(target[1])<.3)target=null}
 browse.tick(dt);lights.follow(camera,nightOn);detailWorld.follow(camera,nightOn);
 existingRails.visible=!project.visible;
 motion.tick(now,{active:motionOn,night:nightOn,design:project.visible});
 if(!$('boardingStatus').hidden){
   const phase=boardingPhase[motion.serviceStatus()?.phase]??'月台候車';
   if($('boardingStatus').textContent!==phase)$('boardingStatus').textContent=phase;
 }
 if(motionOn&&project.visible){stageTime+=Math.max(0,dt);stageAct.tick(stageTime);}
 if(render instanceof Canvas3D && motionOn)render.motionFrame=Math.floor(now/(detailPlaying?95:190));
 if(!walking&&!detailPlaying&&!gaming)control.update(); render.render(scene,camera);
 const occupied=[];for(const [b,p] of [...markers].sort((a,b)=>Number(b[0].classList.contains('sel'))-Number(a[0].classList.contains('sel')))){const q=p.clone().project(camera),x=(.5+q.x/2)*frame.clientWidth,y=(.5-q.y/2)*frame.clientHeight;
 const radius=b.textContent.length*6.9+13;const hide=!showTags||['高架宜蘭站・四股道','EMU3000・列車長視角'].includes($('sceneTitle').textContent)||walking||detailPlaying||gaming||q.z<-.99||q.z>1||x<radius||x>frame.clientWidth-radius||y<25||y>frame.clientHeight-27||occupied.some(o=>Math.abs(o[0]-x)<(radius+o[2]+7)&&Math.abs(o[1]-y)<31);
 if(!hide)occupied.push([x,y,radius]);b.hidden=hide;b.style.left=x+'px';b.style.top=y+'px';}
 const v0=control.target.clone().project(camera),nw=control.target.clone().add(v(0,0,-35)).project(camera);
 const dx=(nw.x-v0.x)*frame.clientWidth,dy=(v0.y-nw.y)*frame.clientHeight;$('north').style.transform='rotate('+Math.atan2(dx,-dy)*180/Math.PI+'deg)';
});
document.documentElement.dataset.scene='ready';
}catch(e){console.error(e);$('err').hidden=false;}

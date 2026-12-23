// Illustrative models, not engineering drawings or a timetable.
import {E500_PP,PP_COACHES,drawE500,drawPPCoach} from './e500-pp.js';
import {drawCab,EMU3000_LIVERY,EMU3000_BLEND} from './tra-cabs.js';
import {emuDoorCenters,PLATFORM_DOOR_SIDE,DOOR_HALF,emuDoorAmount} from './station-service.js';
import {makeTrainHeadlights} from './train-headlights.js';
import {TRACK_TOP, SAMPLE_TRACKS, mainTrackPose} from './rail.js';
export const TRA_CONSISTS=[
 {name:'E500 推拉式自強號',kind:'e500pp',cars:PP_COACHES.length+2,dir:1,track:SAMPLE_TRACKS.northbound,coach:E500_PP.coach,cab:E500_PP.loco,speed:17.8,lead:.73},
 {name:'EMU3000 新自強號',kind:'emu3000',cars:12,dir:-1,track:SAMPLE_TRACKS.southbound,coach:20.4,cab:21.55,speed:21.5,lead:.79}
];
export const consistLength=spec=>(spec.cars-2)*spec.coach+2*spec.cab;
export const unitLength=(spec,i)=>i===0||i===spec.cars-1?spec.cab:spec.coach;
export function carCenters(spec){
 let next=0;
 return Array.from({length:spec.cars},(_,i)=>{const L=unitLength(spec,i),q=next+L/2;next+=L;return q});
}
export function consistSample(curve,spec,elapsed,offset){
 const len=curve.getLength(),length=consistLength(spec),span=len+length+48;
 const progress=((spec.dir>0?spec.lead:1-spec.lead)*len+elapsed*spec.speed)%span;
 const s=spec.dir>0?progress-offset:len-progress+offset;
 const a=mainTrackPose(curve,s,spec.track,TRACK_TOP);
 if(spec.dir<0)a[3]+=Math.PI;
 return {s,pose:a};
}
export function createTRA({T,parent,curve,webgl=false}){
 const material=(color,emissive=0)=>new T.MeshStandardMaterial({color,emissive,emissiveIntensity:emissive?1.13:0,side:T.DoubleSide,roughness:.65});
 const white=material(EMU3000_LIVERY.body),
  black=material(EMU3000_LIVERY.mask),steel=material(0x6c777e),glass=material(0x304653),smoke=material(0x17232b),
  red=material(0xb13b4a),lamp=material(0xfff7dc,0xffe5a6),tail=material(0xce253b,0x931325),
  cabinGlass=material(0x304653),cabinSoft=material(0x526e78),
  cabinGlow=material(0xffe5ad,0xffcb70),cabinDim=material(0xffdf9f,0xdba658);
 const vestibule=material(0x4b5255),doorRail=material(0xaeb4b4),standMat=material(0x676463),
       interiorGlow=material(0xffefcd,0xf8d897);
 const C=Object.fromEntries(Object.entries(E500_PP.colors).map(([k,v])=>[k,material(v)]));
 const box=new T.BoxGeometry(1,1,1),wheel=new T.CylinderGeometry(.43,.43,.14,9,1);
 const toX=new T.Matrix4().makeRotationZ(Math.PI/2);wheel.applyMatrix4(toX);
 function car(spec,i){
   const pp=spec.kind==='e500pp', leading=i===0, end=leading||i===spec.cars-1;
   const body=white,L=unitLength(spec,i),h=L/2-.30;
   const draw=new Map();const g=new T.Group();
   g.userData.vehicle=pp?(end?(leading?'E501':'E502'):PP_COACHES[i-1]):'EMU3000';
   g.name=spec.name+'｜'+(pp&&end?g.userData.vehicle:'第 '+(pp?i:i+1)+' 車');parent.add(g);
   function triangle(mat,a,b,c){
     if(!draw.has(mat))draw.set(mat,[]);
     draw.get(mat).push(...a,...b,...c);
   }
   const quad=(m,a,b,c,d)=>{triangle(m,a,b,c);triangle(m,a,c,d)};
   function piece(m,w,H,l,x,y,z,geo=box){
     const p=geo.attributes.position,idx=geo.index.array;
     for(let j=0;j<idx.length;j+=3)triangle(m,...[idx[j],idx[j+1],idx[j+2]].map(k=>[x+w*p.getX(k),y+H*p.getY(k),z+l*p.getZ(k)]));
   }
   const section=(z,scale=1,lift=0)=>[[-1.13,.52],[-1.40,.79],[-1.44,2.96],[-1.30,3.37],[-.92,3.62],[.92,3.62],[1.30,3.37],[1.44,2.96],[1.40,.79],[1.13,.52]].map(([x,y])=>[x*scale,1.06+(y-1.06)*scale+lift,z]);
   function link(a,b,m){for(let j=0;j<a.length;j++){const k=(j+1)%a.length;quad(m,a[j],a[k],b[k],b[j])}}
   let pFront;const sliding=[];
   if(pp){
     if(end)pFront=drawE500({T,L,leading,C,piece,quad,triangle,wheel,lamp,tail,faceMesh:m=>g.add(m)});
     else drawPPCoach({L,type:PP_COACHES[i-1],C,piece,link,section,wheel,cabinGlass,cabinSoft});
   }
   const lo=end&&!leading?-h+EMU3000_BLEND:-h,hi=end&&leading?h-EMU3000_BLEND:h;
   if(!pp){
     const doors=emuDoorCenters(i,spec.cars,L),slices=Math.ceil((hi-lo)/1.15);
     const boundaries=[...Array.from({length:slices+1},(_,j)=>lo+(hi-lo)*j/slices),
                       ...doors.flatMap(z=>[z-DOOR_HALF,z+DOOR_HALF])].sort((a,b)=>a-b);
     for(let j=1;j<boundaries.length;j++){
       const a=boundaries[j-1],b=boundaries[j],mid=(a+b)/2,A=section(a),B=section(b);
       const aperture=doors.some(z=>Math.abs(mid-z)<DOOR_HALF-1e-5);
       for(let k=0;k<A.length;k++){
         const n=(k+1)%A.length;
         if(aperture&&k===7)continue; // remove the actual side face, not a fake dark rectangle on top
         quad(body,A[k],A[n],B[n],B[k]);
       }
       if(aperture)quad(body,[1.401,.79,a],[1.401,.79,b],[1.404,.994,b],[1.404,.994,a]);
     }
     for(const s of [-1,1]){
       if(end&&s===(leading?1:-1))continue;
       piece(black,2.78,2.51,.31,0,1.88,s*(h+.11));
       piece(steel,2.19,.27,.43,0,.69,s*(h+.17));
       piece(red,2.82,2.79,.125,0,1.94,s*(h-.065));
     }
     const span=hi-lo,mid=(hi+lo)/2;
     const cabDoor=end?(leading?1:-1)*(h-EMU3000_BLEND-.60):null;

     for(const s of [-1,1]){

       const x=s*1.46,steps=11;
       for(let j=0;j<steps;j++){
         const z=lo+span*(.045+(j+.5)*.91/steps);
         if(doors.some(v=>Math.abs(v-z)<.9)||(cabDoor!==null&&Math.abs(cabDoor-z)<.64))continue;
         // Flush glazing with a narrow frame, not overlapping solid boxes.
         const pane=(m,o,H,W)=>quad(m,[o,2.34-H/2,z-W/2],[o,2.34+H/2,z-W/2],[o,2.34+H/2,z+W/2],[o,2.34-H/2,z+W/2]);
         const m=j%5===2?cabinSoft:cabinGlass;
         pane(m,x+s*.040,.645,1.019);
         for(const k of [-1,1]){
           const wy=2.34+k*.350, wz=z+k*.537;
           quad(black,[x,wy-.031,z-.565],[x,wy+.031,z-.565],[x,wy+.031,z+.565],[x,wy-.031,z+.565]);
           quad(black,[x,2.012,wz-.028],[x,2.668,wz-.028],[x,2.668,wz+.028],[x,2.012,wz+.028]);
         }
       }
       if(cabDoor!==null){
         piece(steel,.022,2.22,.65,x,1.90,cabDoor);
         piece(body,.022,2.16,.60,x+s*.016,1.90,cabDoor);
         piece(smoke,.025,.76,.29,x+s*.032,2.40,cabDoor);
       }
       for(const [n,z] of doors.entries()){
         if(s!==PLATFORM_DOOR_SIDE){
           piece(steel,.037,2.12,1.15,x,1.96,z);
           piece(body,.038,2.02,1.06,s*1.481,1.964,z);
           piece(smoke,.035,.69,.47,s*1.512,2.31,z);
           continue;
         }
         // Platform-level sill, side jambs, lit lintel and a shallow vestibule.
         piece(doorRail,.37,.045,1.101,1.270,1.025,z);
         piece(standMat,1.19,.072,1.32,.81,1.008,z);
         for(const side of [-1,1])piece(doorRail,.10,1.89,.04,1.412,1.994,z+side*(DOOR_HALF+.018));
         piece(interiorGlow,.28,.054,.957,1.285,2.887,z);
         piece(vestibule,.060,1.93,1.30,.35,1.988,z);
         const door=new T.Group();door.name='月台側客用門';door.userData.platformDoor=true;door.userData.doorIndex=n;g.add(door);
         const fixed=(m,w,H,l,x,y,u)=>{
           const o=new T.Mesh(box,m);o.scale.set(w,H,l);o.position.set(x,y,u);door.add(o);
         };
         const sign=z>(lo+hi)/2?-1:1;
         fixed(doorRail,.07,1.906,1.045,0,1.979,0);
         fixed(body,.029,1.827,.977,.045,1.98,0);
         fixed(smoke,.032,.62,.465,.063,2.351,0);
         fixed(cabinSoft,.014,.545,.391,.082,2.351,0);
         door.position.set(1.414,0,z);sliding.push({door,z,sign,n});
       }
     }
   }
   let lighting;
   if(end){
     const dir=leading?1:-1;
     const [z,y]=pp?[pFront.z,pFront.y]:drawCab({T,dir,h,shoulderZ:leading?hi:lo,section,link,triangle,quad,leading,faceMesh:m=>g.add(m),
       colors:{body,black,smoke,glass,steel,lamp,tail}});
     if(leading){
       const lamps=makeTrainHeadlights(T,{webgl,z,y,spread:pp?pFront.width:.94,reach:pp?35:37});
       g.add(lamps);
       lighting=lamps;
     }
   }
   if(!pp){
   for(const z of [-6.78,6.78]){
     piece(black,1.66,.31,2.12,0,.57,z);
     for(const r of [-.91,.91])for(const x of [-.56,.56])piece(black,1,1,1,x,.43,z+r,wheel);
   }
   for(const z of [-3.16,3.16])piece(white,1.53,.19,2.2,0,3.68,z);
   if([2,5,9].includes(i)){
     piece(steel,1.39,.2,1.62,0,3.71,.08);
     // Compact roof silhouette; no claim about wire geometry.
     for(const x of [-.22,.22]){piece(black,.065,.45,.075,x,3.97,.18);piece(steel,.9,.06,.079,0,4.16,.18)}
   }
   }
   for(const [mat,vertices] of draw){
      const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geom.computeVertexNormals();
      const mesh=new T.Mesh(geom,mat);if(mat===cabinGlass)mesh.userData.cabinWindow="full";if(mat===cabinSoft)mesh.userData.cabinWindow="soft";g.add(mesh);
   }
   return {g,lighting,sliding,windows:g.children.filter(o=>o.userData.cabinWindow)};
 }
 const trains=TRA_CONSISTS.map(spec=>({spec,cars:Array.from({length:spec.cars},(_,i)=>car(spec,i)),offsets:carCenters(spec)}));
 const length=curve.getLength();
 function tick(elapsed,design,night=false,heads=null,boarding=null){
   parent.visible=design; // this pair is for the grade separation proposal only
   if(!design)return;
   for(const {spec,cars,offsets} of trains)for(const [i,{g,lighting,windows,sliding}] of cars.entries()){
      const fixed=heads?.[spec.kind];
      let s,pose;
      if(fixed!=null){
        s=fixed-spec.dir*offsets[i];pose=mainTrackPose(curve,s,spec.track,TRACK_TOP);
        if(spec.dir<0)pose[3]+=Math.PI;
      }else ({s,pose}=consistSample(curve,spec,elapsed,offsets[i]));
      const [x,z,y,yaw]=pose;
      for(const win of windows)win.material=win.userData.cabinWindow==="full"?(night?cabinGlow:cabinGlass):(night?cabinDim:cabinSoft);
      const inset=unitLength(spec,i)/2;
      g.visible=s>=inset&&s<=length-inset;if(lighting)lighting.visible=night&&s>39&&s<length-39;if(!g.visible)continue;
      g.position.set(x,y,z);g.rotation.y=yaw;
      for(const {door,z,sign,n} of sliding){
        const f=emuDoorAmount(boarding,i,n,spec.cars);
        door.position.x=1.414-.13*Math.min(1,f*7);
        door.position.z=z+sign*1.060*f;
      }
   }
 }
 return {tick};
}

// Final-project concept model, not Taiwan Railways approval or an engineering layout.
import {ISLANDS, sampleRail, stationRange, railDistanceAtZ, TRACK_TOP, STATION_AXIS, westFascia} from './rail.js';
export const PLATFORM_TOP=TRACK_TOP+1.05;
const ROOF_AXIS=STATION_AXIS, HALF=11.28;
const WEST=ROOF_AXIS+10.75,EAST=ROOF_AXIS-10.75;
export function publicApproach(curve,landing){
 const s=railDistanceAtZ(curve,landing[1]), west=sampleRail(curve,s,westFascia(curve,s)+.15,9.15),inside=sampleRail(curve,s,-1.25,9.15);
 const [x,z,y]=landing;
 return [landing,[x+4,z+.12,y-.26],[(x+west[0])*.5,z+.29,10.28],west,inside];
}
export const roofY=(o)=>20.12+4.13*Math.sqrt(Math.max(0,1-((o-ROOF_AXIS)/HALF)**2));
export function drawYilanStation({T,project,box,ribbon,material,curve,webgl}){
 const g=new T.Group(),roof=new T.Group();g.name='高架宜蘭站｜下層站房和雙島式月台';roof.name='透明拱形玻璃雨棚';project.add(g);g.add(roof);
 const {platformSouth:a,platformNorth:b,middle}=stationRange(curve);
 const warm=material(0xd5cbb7),chalk=material(0xe4e5dc),struct=material(0x6b7e7f),gray=material(0x6a7173),dark=material(0x394344),
 wood=material(0xa77953),mark=material(0xead178),trim=material(0x93a8aa);
 const platformSurface=material(0xe5ded0),brightRail=material(0x667577),lens=material(0xfff3d6);
 for(const m of [platformSurface,mark,chalk])m.userData.platformLit=true;
 platformSurface.emissive.setHex(0x6e6353);platformSurface.emissiveIntensity=0;
 lens.emissive.setHex(0xfff0cd);lens.emissiveIntensity=.27;
 const emitters=new T.Group();emitters.name='月台線型照明';g.add(emitters);
 const lamps=[];
 const setNight=on=>{
   platformSurface.emissiveIntensity=on?.65:0;lens.emissiveIntensity=on?2.45:.27;
   // The complete installed lighting stays on, independently of the camera.
   for(const l of lamps)l.visible=on;
 };
 const pane=new T.MeshStandardMaterial({color:0xa8d9ee,transparent:true,opacity:webgl?.21:.146,depthWrite:false,roughness:.25,metalness:.05,side:T.DoubleSide});
 const frontGlass=new T.MeshStandardMaterial({color:0x71979e,transparent:true,opacity:webgl?.42:.33,depthWrite:false,side:T.DoubleSide});
 const pos=(s,o,y)=>sampleRail(curve,s,o,y);
 const vector=([x,z,y])=>new T.Vector3(x,y,z);
 function beam(group,a,b,w,h,m){
   const A=vector(a),B=vector(b),D=B.clone().sub(A),C=A.clone().lerp(B,.5);
   const o=box(C.x,C.y,C.z,w,h,D.length()+.026,m,group);
   o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),D.normalize());return o;
 }
 function item(s,o,y,w,h,l,m,parent=g){
   const [x,z,e,ang]=pos(s,o,y),q=box(x,e,z,w,h,l,m,parent);q.rotation.y=ang;return q;
 }
 function row(l,r,off,y,w,m,parent=g){
   const count=Math.ceil((r-l)/1.75);
   ribbon(Array.from({length:count+1},(_,i)=>pos(l+(r-l)*i/count,off,y)),w,m,parent);
 }
 function section(l,r,off,y,w,h,m){
   for(let s=l;s<r;s+=4.1){
      const t=Math.min(r,s+4.1);
      beam(g,pos(s,off,y),pos(t,off,y),w,h,m);
   }
 }
 const wEdge=WEST,eEdge=EAST;
 // Only columns, seats, and circulation elements at rail level; no enclosing wall.
 for(let s=a+1;s<b;s+=10.5){
   for(const o of [wEdge,eEdge])item(s,o,17.70,.30,5.07,.30,struct,roof);
   const nodes=Array.from({length:25},(_,i)=>{const o=ROOF_AXIS-HALF+i*HALF/12;return pos(s,o,roofY(o));});
   for(let i=1;i<nodes.length;i++)beam(roof,nodes[i-1],nodes[i],.13,.22,struct);
 }
 const lo=ROOF_AXIS-HALF,hi=ROOF_AXIS+HALF;
 for(let s=a;s<b;s+=4.65){
   const e=Math.min(b,s+4.65);
   for(let j=0;j<16;j++){
     const x=lo+(hi-lo)*j/16,u=lo+(hi-lo)*(j+1)/16;
     const pts=[pos(s,x,roofY(x)),pos(s,u,roofY(u)),pos(e,u,roofY(u)),pos(e,x,roofY(x))];
     const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(([X,Z,Y])=>[X,Y,Z]),3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
     roof.add(new T.Mesh(geo,pane));
     if(j%2===0)beam(roof,pts[0],pts[3],.062,.070,trim);
   }
 }
 function ticketSign(s,off,y,label,scale=1,rotation=0){
   if(typeof document==='undefined')return;
   const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');
   ctx.fillStyle='#17383d';ctx.fillRect(0,0,512,128);ctx.fillStyle='#fef6de';ctx.font='bold 55px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,64,478);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
   const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide});mat.userData.cpuSign=c;
   const p=pos(s,off,y),o=new T.Mesh(new T.PlaneGeometry(3.7*scale,.93*scale),mat);
   o.position.copy(vector(p));o.rotation.y=p[3]+rotation;g.add(o);
 }
 function stairs(s0,s1,off,base,top,W){
   const N=Math.ceil((top-base)/.175),run=(s1-s0)/N;
   for(let i=0;i<N;i++){
      const y=base+(top-base)*(i+1)/N;
      item(s0+(i+.5)*run,off,y-.13,W,.26,Math.abs(run)+.017,gray);
   }
   for(const sign of [-1,1]){
     const o=off+sign*(W/2+.035);
     beam(g,pos(s0,o,base+.93),pos(s1,o,top+.93),.068,.068,struct);
     for(let j=0;j<=N;j+=3)item(s0+(s1-s0)*j/N,o,base+(top-base)*j/N+.45,.05,.92,.05,struct);
   }
 }
 // Continuous pedestrian platforms, with an actual gap for each stair flight.
 for(const {center:o,label} of ISLANDS){
   const s0=middle-3,s1=middle+8.5,W=3.75;
   for(const [l,r] of [[a,b]])for(const side of [-1,1]){
     const offset=o+side*(W/2-.595);
     section(l,r,offset,PLATFORM_TOP-.128,1.19,.254,platformSurface);
     row(l,r,o+side*1.63,PLATFORM_TOP+.012,.229,mark);
     row(l,r,o+side*1.856,PLATFORM_TOP+.006,.081,chalk);
   }
   section(a,s0,o,PLATFORM_TOP-.125,1.39,.25,platformSurface);
   section(s1,b,o,PLATFORM_TOP-.125,1.39,.25,platformSurface);
   stairs(s0,s1,o,9.15,PLATFORM_TOP,1.31);
   for(let s=a+2.0;s<b-1.7;s+=6.35){
      const y=19.25;item(s,o,y,.19,.15,5.21,brightRail,emitters);
      item(s,o,y-.088,.15,.042,5.08,lens,emitters);
      // A fixed sample at every third luminaire supplies the spatial light.
      // The emissive lens geometry above is present at *every* luminaire.
      const k=Math.round((s-a-2)/6.35);
      if(webgl&&(k%3===0||s+6.35>=b-1.7)){
        const l=new T.PointLight(0xfff1dc,206,27,1.68);
        const [x,z,h]=pos(s,o,y-.21);
        l.name='月台固定照明';l.position.set(x,h,z);l.visible=false;lamps.push(l);emitters.add(l);
      }
      if(Math.round((s-a)/6.35)%2===0){
        const top=roofY(o)-.095;
        for(const d of [-1.93,1.89])item(s+d,o,(top+y)*.5,.031,top-y,.039,trim,roof);
      }
   }
   for(let s=a+11;s<b-10;s+=20){
     if(Math.abs(s-middle)<13)continue;
     item(s,o,PLATFORM_TOP+.47,.55,.12,2.2,wood);
     for(const dz of [-.62,.62])item(s+dz,o,PLATFORM_TOP+.24,.14,.46,.16,struct);
     item(s+2.6,o,PLATFORM_TOP+1.22,.102,2.44,.11,struct);
     ticketSign(s+2.3,o,PLATFORM_TOP+2.23,label,.55);
   }
 }
 // Building program is below the railway. Ground and mezzanine are visually separate.
 const hallS=middle-29,hallN=middle+30, hallY=9.15;
 const westEntrance=railDistanceAtZ(curve,160.6);
 section(hallS,hallN,ROOF_AXIS,.25,21.7,.47,warm);
 section(hallS,hallN,ROOF_AXIS,hallY-.25,21.7,.48,warm);

 for(let s=hallS+2;s<hallN;s+=5.15){
   for(const [o,sign] of [[WEST-.05,1],[EAST+.05,-1]]){
     item(s,o+sign*.04,4.46,.34,8.48,.34,struct);
     item(s,o+sign*.04,10.66,.27,2.93,.30,struct);
     if(Math.abs(s-middle)>5&&(sign<0||Math.abs(s+2.3-westEntrance)>3.8)){
       item(s+2.3,o,5.58,.082,5.1,4.54,frontGlass);
       item(s+2.3,o,10.65,.082,2.31,4.54,frontGlass);
     } else {
       item(s+2.3,o,6.26,.082,4.25,4.54,frontGlass);
     }
   }
 }
 ticketSign(hallN-.2,ROOF_AXIS,7.6,'宜蘭車站',2.10);
 ticketSign(hallS+.2,ROOF_AXIS,7.6,'宜蘭車站',2.10);
 ticketSign(middle,WEST+.22,7.63,'宜蘭車站',2.0,-Math.PI/2);
 for(let s=a+34;s<b-22;s+=23){
   if(s>hallS-12&&s<hallN+12)continue;
   for(const o of [ROOF_AXIS+8.25,ROOF_AXIS-7.85])item(s,o,6.17,1.28,12.30,1.52,struct);
   item(s,ROOF_AXIS,11.93,20,.69,1.78,warm);
 }
 function connect(landing){
   const p=publicApproach(curve,landing);
   ribbon(p,3.08,warm,g);
   ribbon(p.map(([x,z,y])=>[x,z,y-.23]),3.08,gray,g);
   // Low handrails stay at the two edges of the open station access.
   const offset=(p,i,sign)=>{
      const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
      return [p[i][0]-sign*dz*1.48/d,p[i][1]+sign*dx*1.48/d,p[i][2]+1.02];
   };
   for(const side of [-1,1])for(let i=1;i<p.length-1;i++){
      const a=offset(p,i-1,side),b=offset(p,i,side);
      beam(g,a,b,.066,.073,struct);
      for(let f=.16;f<1;f+=.23){
        const at=a.map((v,k)=>v+(b[k]-v)*f);
        beam(g,[at[0],at[1],at[2]-1.02],at,.074,.067,struct);
      }
   }
   return p;
 }
 const setRoof=on=>{roof.visible=on};
 return {group:g,roof,range:{a,b,middle},setRoof,connect,setNight};
}

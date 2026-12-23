import {MARKET_PORTAL,HEMU_STAGE,HEMU_CANOPY_MIN,HEMU_CANOPY_MAX,northHemuFrontage} from './market-route.js';
import {frontageAt,shopfrontAssets} from './shopfronts.js';
import {HEMU_SOUTH_CORNER,midStalls,underStalls} from './market-route.js';
export function drawMarket({T,M,project,ribbon,kit,webgl,streetFrontage,photoRows}){
 const {hm,width,under,underW}=M,{g,b,obj,board,mk,surface,beam,rim,roofCone,sphere}=kit;
 const root=g(project,0,0,0),night=g(root,0,0,0),active=g(root,0,0,0);
 root.userData.marketLight=true;
 root.name='和睦路與橋下夜市｜現況配置與1209空間提案';
 const asfalt=surface(0x66615b,'asphalt'),tile=surface(0xa49783,'paver'),metal=surface(0x7a8585,'metal'),
 concrete=surface(0x928c7d,'concrete'),paint=mk(0xd8af52),drain=mk(0x424747),
 ink=mk(0x384141),sand=mk(0xb7aa8d),wood=mk(0xab7450);
 const gold=mk(0xffe3a8,{emissive:0xffbc60,emissiveIntensity:4.95}),
 cloth=[0x9e4b41,0xb9764b,0x736d52,0xb58b6e,0x943f3c].map(x=>mk(x));
 const signs=['熱食','小吃','飲品','手作','點心','選物'];
 const pane=mk(0x525950),fascia=mk(0x55534a);
 const stock=[0xcb9e60,0xb77a4b,0x63473a,0xe0b296,0x826350,0xdbd1ae,0x91746a,0x515d55].map(x=>mk(x));
 // Local pools and light sources, instead of making the entire scene brighter.
 const panel=mk(0xffefd2,{emissive:0xffd4a0,emissiveIntensity:5.3});
 const fixture=mk(0x666764);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const cx=canvas.getContext('2d'),fade=cx.createRadialGradient(32,32,1,32,32,32);
 fade.addColorStop(0,'rgba(255,244,214,.88)');fade.addColorStop(.38,'rgba(255,229,176,.65)');
 fade.addColorStop(.72,'rgba(255,212,146,.31)');fade.addColorStop(1,'rgba(248,188,115,0)');
 cx.fillStyle=fade;cx.fillRect(0,0,64,64);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const halo=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide});
 halo.userData.cpuSign=canvas;
 const patch=new T.PlaneGeometry(1,1);patch.rotateX(-Math.PI*.5);
 function wash(p,w,l,y=.153){
   const o=new T.Mesh(patch,halo);o.position.set(p[0],y,p[1]);o.scale.set(w*1.17,1,l*1.16);night.add(o);
 }
 const {add:shop}=shopfrontAssets(T);
 const fixtures=[],sources=[];
 function source(x,z,y,amount,reach,type=0){sources.push({x,z,y,amount,reach,type});}
 if(webgl)for(let i=0;i<7;i++){const L=new T.PointLight(0xffd3a0,0,12,2);night.add(L);fixtures.push(L);}
 function follow(camera,on){
   if(!on||!night.parent.parent.visible||!fixtures.length)return;
   const {x,y,z}=camera.position;
   const near=sources.map(p=>[p,(p.x-x)**2+(p.z-z)**2+1.9*(p.y-y)**2]).sort((a,b)=>a[1]-b[1]);
   const front=near.filter(([p,d])=>p.type===1&&d<365).slice(0,3);
   const other=near.filter(q=>!front.includes(q)).slice(0,fixtures.length-front.length);
   const order=[...front,...other];
   fixtures.forEach((L,i)=>{const [p,d]=order[i]??near[i];L.intensity=d<675?p.amount*1.65:0;L.distance=p.reach*1.22;L.position.set(p.x,p.y,p.z);});
 }
 function sample(a,b,fn){const n=Math.ceil(Math.abs(b-a)/1.6);return Array.from({length:n+1},(_,i)=>fn(a+(b-a)*i/n));}
 function lane(z,side,pct,h=.09){const [left,right]=width(z);return hm(z,side<0?-left*pct:right*pct,h);}
 // The path is grounded on the OSM road: narrowed frontages, wider openings, a drain at each edge.
 const zz=sample(-263,HEMU_SOUTH_CORNER+.33,z=>z);
 const asphaltCenter=zz.map(z=>{const [a,b]=width(z);return hm(z,(b-a)/2,.098);});
 ribbon(asphaltCenter,(_,i)=>width(zz[i]).reduce((a,b)=>a+b),asfalt,root);
 for(const side of [-1,1]){
   ribbon(zz.map(z=>lane(z,side,.92,.109)),.32,concrete,root);
   ribbon(zz.map(z=>lane(z,side,.87,.122)),.055,drain,root);
   for(let z=-257;z<HEMU_SOUTH_CORNER-2.6;z+=8.4){
     const p=lane(z,side,.9,.132),q=lane(z+.4,side,.9,.132);
     const A=g(root,p[0],p[2],p[1],Math.atan2(q[0]-p[0],q[1]-p[1]));
     b(A,0,.003,0,.22,.012,.48,drain);
     for(let k=-2;k<=2;k++)b(A,0,.012,k*.075,.196,.009,.013,concrete);
   }
 }
 function hemuObj(parent,z,off=0){const p=hm(z,off),q=hm(z-1,off);return g(parent,p[0],p[2],p[1],Math.atan2(p[0]-q[0],p[1]-q[1]));}
 const frontZ=[...Array.from({length:9},(_,i)=>-134-i*4.8),-129.1,-124.1];
 for(const side of [-1,1])for(const [i,z] of frontZ.entries()){
   const wide=width(z)[side===-1?0:1];
   const F=hemuObj(root,z,side*(wide+.22)),C=stock[(i+side+8)%8];
   b(F,side*.08,1.345,0,.16,2.72,3.55,i%3===0?metal:sand);
   b(F,0,.12,0,.41,.22,3.73,concrete);
   if((i+side)%4===0){
     for(let k=0;k<12;k++)b(F,-side*.037,.26+k*.145,0,.057,.017,3.19,pane);
   }else{
     b(F,-side*.05,1.40,0,.035,2.24,2.94,pane);
     for(const t of [-1.1,-.26,.74,1.42])b(F,-side*.104,1.37,t,.025,2.18,.039,sand);

   }
   for(const zpost of [-1.63,1.63])b(F,-side*.23,1.37,zpost,.28,2.75,.13,sand);
   b(F,-side*.28,2.79,0,.68,.13,3.7,C);
   b(F,-side*.55,2.60,0,.099,.27,3.67,C);
   if((i+side)%5!==0){
     const A=hemuObj(night,z,side*(wide+.042));shop(A,-side*Math.PI/2,3.18,i*2+(side===1?1:0));
     b(A,-side*.47,2.59,0,.18,.073,2.92,panel);
     for(const u of [-1.43,1.43])b(A,-side*.075,1.39,u,.078,2.57,.085,fascia);
     const p=hm(z,side*(wide-.72));source(p[0],p[1],2.31,51,11,1);
     wash(hm(z,side*(wide-.98)),5.35,6.8,.186);
   }
 }
 // Roof outlines hand-interpreted from PHOTO2 north of the corner.
 // Keep the visibly open western parcel north of these roofs; do not build a canyon there.
 const roofWalk=[
   [[[-40,-248],[-24,-240],[-29,-232],[-45,-240]],3.35,0xb39a7d],
   [[[-28,-237],[-16,-231],[-28,-213],[-40,-219]],3.35,0xaea59b],
   [[[-40,-219],[-28,-214],[-32,-208],[-45,-212]],3.35,0x958d81],
   [[[.4,-237],[8.4,-233],[7.2,-222],[3.3,-217],[-7,-218]],3.35,0xb3aba0],
   [[[9,-249],[18,-245],[12,-234],[3,-236]],3.35,0xa18e82],
   [[[15,-254],[22,-249],[26,-239],[17,-240]],3.35,0xac8d79]
 ];
 const exterior=mk(0x51585d),parapet=mk(0x76766d),nightWindow=mk(0xb5a07f,{emissive:0xc48c52,emissiveIntensity:.32});
 for(const [ring,height,c] of roofWalk){
   const ctr=ring.reduce(([x,z],p)=>[x+p[0]/ring.length,z+p[1]/ring.length],[0,0]);
   const poly=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
   const mesh=new T.ExtrudeGeometry(poly,{depth:height,bevelEnabled:false,curveSegments:1});mesh.rotateX(-Math.PI/2);
   const mass=new T.Mesh(mesh,surface(c,'wall'));root.add(mass);
   const edge=ring.map((p,i)=>[p,ring[(i+1)%ring.length]]).sort(([a,b],[c,d])=>{
     let mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],u=mid(a,b),v=mid(c,d);
     return Math.abs(u[0]-hm(u[1])[0])-Math.abs(v[0]-hm(v[1])[0]);
   })[0];
   const [a,d]=edge, dx=d[0]-a[0],dz=d[1]-a[1],l=Math.hypot(dx,dz);
   const F=g(root,(a[0]+d[0])/2,0,(a[1]+d[1])/2,Math.atan2(-dz,dx));
   const n=((ctr[1]-F.position.z)*dx-(ctr[0]-F.position.x)*dz)>0?-1:1;
   for(let y=1.3;y<height-1;y+=3.02){
     const count=Math.max(2,Math.floor(l/2.55));
     for(let i=0;i<count;i++){
       const x=((i+.5)/count-.5)*l;
       b(F,x,y,n*.077,1.36,y<2?2.3:1.18,.12,y<2&&i%2?nightWindow:exterior);
       b(F,x,y-.7,n*.16,1.53,.065,.29,parapet);
     }
   }
   b(F,0,height-.16,n*.07,l,.31,.18,parapet);
 }
 // Overlapping wash from shop awnings reaches the two walk lanes, even by the vacant stall.
 for(let z=-181;z<HEMU_SOUTH_CORNER-1.4;z+=3.2){
   for(const side of [-1,1])wash(hm(z,side*2.63),3.5,5.55,.183);
 }
 // Ground markings are permanent; occupied carts are time-of-day only.
 for(const [i,z] of midStalls.entries()){
   const L=3.72,W=3.24,A=hemuObj(root,z);
   for(const a of [-1,1]){
    b(A,a*W/2,.055,0,.052,.011,L,paint);
    b(A,0,.055,a*L/2,W,.011,.056,paint);
   }
   // 1209 shows numbered rectangles. These are model labels, not verified allocations.
   const tmp=new T.Group();A.add(tmp);tmp.position.set(-.87,.067,1.36);tmp.rotation.x=-Math.PI/2;
   board(tmp,String(i+1).padStart(2,'0'),.48,.27,'#635545','#e2c08a',0,0,0);
   if(i===3)continue; // one empty rectangle shows the daytime grid and retains a gap in the run
   const Q=hemuObj(active,z),C=cloth[i%cloth.length];
   obj(Q,roofCone,C,0,2.94,0,2.16,.58,2.33).rotation.y=Math.PI/4;
   for(const x of [-1.46,1.46])for(const y of [-1.43,1.43]){
     b(Q,x,1.34,y,.039,2.67,.039,metal);b(Q,x,.114,y,.091,.06,.091,drain);
   }
   for(const o of [-1.49,1.49]){
     b(Q,o,2.66,0,.031,.23,3.24,C);b(Q,0,2.66,o,3.0,.23,.031,C);
   }
   b(Q,0,2.52,0,.045,.047,3.27,metal);
   for(const x of [-.75,.75])b(Q,x,1.92,-.37,.039,.043,2.02,metal);
   b(Q,0,.85,.54,2.63,.085,.82,wood);
   b(Q,0,.52,.99,2.65,.617,.047,C);
   for(const x of [-.95,.95])b(Q,x,.47,.55,.041,.73,.62,metal);
   for(let v=0;v<10;v++){
      const x=(v%5-2)*.44,y=.27+Math.floor(v/5)*.44;
      if(i%3!==1)b(Q,x,.935,y,.34,.071,.27,stock[(v+i*3)%stock.length]);
      else {b(Q,x,1.55+(v%2)*.045,-.55-(v>4?.32:0),.19,.46,.045,stock[(v+i)%stock.length]);}
   }
   const xy=hm(z);source(xy[0],xy[1],2.22,43,8.5);
   for(const side of [-1,1])wash(hm(z,side*2.28),3.9,5.8,.157);
   b(Q,0,2.49,.30,.082,.052,2.46,panel);
   for(const side of [-1,1])b(Q,side*1.1,2.431,0,.112,.053,2.55,panel);
   b(Q,0,1.16,.975,2.16,.056,.033,gold);
   for(const h of [-.89,.89]){
     b(Q,h,2.34,-.05,.026,.26,.026,ink);obj(Q,sphere,gold,h,2.17,-.05,.058,.078,.058);
   }
 }
 // County market plan: from 宜興路 enter the centre, with two parallel rows.
 const s0=125,s1=MARKET_PORTAL;
 ribbon(sample(s0,s1,s=>under(s,0,.095)),(_,i)=>2*underW(mix(s0,s1,i/(Math.ceil((s1-s0)/1.6)))),asfalt,root);
 for(const side of [-1,1]){
   ribbon(sample(127,MARKET_PORTAL,s=>under(s,side*3.95,.111)),2.72,tile,root);
   ribbon(sample(125,MARKET_PORTAL,s=>under(s,side*2.51,.119)),.056,paint,root);
 }
 for(const [i,s] of underStalls.entries())for(const side of [-1,1]){
   if((i*2+side)%11===0||[132,171,207].some(x=>Math.abs(s-x)<2.1))continue;
   const p=under(s,side*4.16),q=under(s+1,side*4.16),G=g(root,p[0],0,p[1],Math.atan2(p[1]-q[1],q[0]-p[0])+(side===-1?0:Math.PI));
   const C=cloth[(i+(side===1?2:0))%cloth.length];
   b(G,0,.05,0,3.25,.086,2.66,concrete);
   b(G,0,.63,.24,2.88,1.19,.84,metal);b(G,0,1.26,.38,2.97,.13,1.16,metal);
   b(G,0,.68,.83,2.75,.77,.038,C);
   b(G,-1.30,1.92,.40,.058,1.41,.058,metal);b(G,1.30,1.92,.40,.058,1.41,.058,metal);
   b(G,0,2.68,.23,2.98,.099,1.75,ink);
   board(G,signs[(i+2)%signs.length],2.42,.36,i%3===0?'#894939':'#534238','#fbf5e0',0,2.43,1.13);
   for(let k=0;k<4;k++)obj(G,rim,stock[(k+i)%8],(k-1.5)*.48,1.38,.53,.31,.132,.31);
   const B=g(night,p[0],0,p[1],G.rotation.y);
   b(B,0,2.367,.74,2.50,.073,.114,panel);
   b(B,0,1.205,.938,2.38,.061,.044,panel);
   const X=under(s,side*2.86);source(X[0],X[1],2.23,33,8.5);
   wash(under(s,side*2.45),5.6,4.1,.161);
 }
 const rowPlaster=[0xa49682,0xb7a992,0xbfb19c,0x9d9589].map(x=>mk(x));
 for(const [i,ring] of photoRows.entries()){
   const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
   const [x,z]=ring.reduce(([x,z],p)=>[x+p[0]/ring.length,z+p[1]/ring.length],[0,0]);
   const body=new T.ExtrudeGeometry(shape,{depth:northHemuFrontage(M.centerline,x,z)?3.36:5.15+(i%4)*.70,bevelEnabled:false});body.rotateX(-Math.PI/2);
   root.add(new T.Mesh(body,rowPlaster[i%4]));
 }
 // The two building rows outside the bridge stalls also trade in the evening.
 // Project storefronts onto building footprints, leaving existing cross streets open.
 for(const side of [-1,1]){
   const used=[];
   for(let s=128;s<212;s+=3.4){
     const hit=frontageAt(o=>under(s,o),side,streetFrontage,6.10,21);
     if(!hit||hit.margin<.88||used.some(([x,z])=>Math.hypot(hit.p[0]-x,hit.p[1]-z)<2.55))continue;
     const nx=Math.sin(hit.angle),nz=Math.cos(hit.angle),[x,z]=hit.p,w=Math.min(hit.width,hit.margin*1.9);
     const orient=g(night,x+nx*.19,.02,z+nz*.19,hit.angle);
     const i=Math.round(s/3.4)+2*(side===1);
     if(i%9===0)continue;
     used.push(hit.p);
     shop(orient,0,w,i);b(orient,0,2.89,.29,w+.10,.125,.64,fascia);
     b(orient,0,2.81,.49,w*.91,.071,.12,panel);
     for(const e of [-1,1])b(orient,e*w*.47,1.37,.021,.078,2.54,.083,fascia);
     const front=[x+nx*1.58,z+nz*1.58];
     wash(front,6.8,6.8,.184);
     source(front[0],front[1],2.37,55,11,1);
     wash(under(s,side*5.55),5.3,6.3,.181);
   }
 }
 // Entry massing from the dusk design reference; the opening preserves the centre path.
 const p=under(MARKET_PORTAL),q=under(MARKET_PORTAL+1),O=g(root,p[0],0,p[1],Math.atan2(q[0]-p[0],q[1]-p[1]));
 const gateRose=surface(0xa5746a,'wall');
 for(const side of [-1,1])b(O,side*4.21,1.94,0,1.41,3.88,.51,gateRose);
 b(O,0,4.27,0,9.83,1.16,.51,gateRose);
 const colors=['#ff746a','#ff8b61','#ffe572','#f6e334','#87db7a','#81d4f1','#99a4ff','#cb86ff'];
 board(O,'宜蘭東門觀光夜市',7.2,.86,'transparent',colors,0,4.37,.285);
 const ON=g(night,p[0],0,p[1],O.rotation.y);
 b(ON,0,3.67,.29,6.88,.088,.13,panel);
 for(const off of [-3.47,3.47]){
   b(ON,off,1.81,.22,.068,3.38,.086,gold);
   const a=under(MARKET_PORTAL,off*.42);source(a[0],a[1],2.85,60,12);
 }
 wash(under(MARKET_PORTAL+.3),8.4,6.1,.167);
 for(let s=127;s<214;s+=4.2)for(const off of [-1.75,1.75]){
   const [x,z]=under(s,off),[,,h]=kit.onDeck(s,off,-.83);
   const k=under(s+.3,off);
   const J=g(night,x,h,z,Math.atan2(z-k[1],k[0]-x));b(J,0,0,0,2.3,.087,.20,fixture);b(J,0,-.054,0,2.19,.044,.151,panel);
   if(off<0){wash(under(s),7.8,7.1,.158);source(x,z,3.12,26,9);}

 }
 // A more softly illuminated north segment, distinct from the bright stall rows.
 for(const z of [-250,-240,-230,-221,HEMU_STAGE-5.2,HEMU_STAGE,HEMU_STAGE+5.2,-188]){
   const underCanopy=z>=HEMU_CANOPY_MIN&&z<=HEMU_CANOPY_MAX;
   const off=underCanopy?0:(Math.round(z)%2?2.5:-2.5),p=hm(z,off),Q=hemuObj(night,z,off);
   if(underCanopy){
     b(Q,0,3.81,0,4.76,.051,.091,panel);
     source(p[0],p[1],3.55,39,10);
     if(z===HEMU_STAGE){const a=hm(z,-2);source(a[0],a[1],3.28,55,8);wash(a,3.1,5.7,.187);}
   }else{
     b(Q,0,1.72,0,.086,3.35,.082,fixture);
     b(Q,-Math.sign(off)*.51,3.44,0,1.06,.094,.12,fixture);
     b(Q,-Math.sign(off)*.91,3.36,0,.29,.06,.19,gold);
     source(p[0],p[1],3.26,29,9);
   }
   wash(hm(z,off*.24),6.55,7.55,.182);
 }
 return {setNight(on){night.visible=on;active.visible=on;},follow,group:root};
}
const mix=(a,b,t)=>a+(b-a)*t;

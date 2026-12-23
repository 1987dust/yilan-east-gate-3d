// Geometry study: Toshiba Review 79(5), TRA fleet photos and KATO field reference.
// Pigment values are visual sRGB approximations, not a paint specification.
export const E500_PP={loco:20.77,coach:20.3,width:2.759,axlePitch:1.85,colors:{
 orange:0xe74d21, graphite:0x252c31, top:0x3e4549, rim:0x202429, dark:0x171b1d,
 glass:0x4b636e, tint:0x77929d, white:0xf2eee4, metal:0x9a9a91, hose:0x964344,
 gray:0xc7c5ba, coachOrange:0xe86531, waistRed:0xa72e38, rubber:0x292d2c
}};
export const PP_COACHES=['PPC','PPT','PPH','PPT','PPT','PPT','PPC','PPH','PPT','PPT','PPT','PPP'];

const GLYPHS={
 E:[[1,1,0,1],[0,1,0,0],[0,.5,.81,.5],[0,0,1,0]],
 5:[[1,1,0,1],[0,1,0,.51],[0,.51,1,.51],[1,.51,1,0],[1,0,0,0]],
 0:[[0,0,0,1],[0,1,1,1],[1,1,1,0],[1,0,0,0]],
 1:[[.19,.79,.6,1],[.6,1,.6,0],[.19,0,1,0]],
 2:[[0,1,1,1],[1,1,1,.54],[1,.54,0,0],[0,0,1,0]]
};
function line2(poly,m,a,b,t){
 const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy);
 const x=-dy*t/(2*n),y=dx*t/(2*n);
 poly(m,[[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],[b[0]-x,b[1]-y],[a[0]-x,a[1]-y]]);
}
function digits(poly,m,txt,cx,y){
 for(const [i,c] of [...txt].entries())for(const [a,b,x,t] of GLYPHS[c]){
   const left=cx+(i-1.5)*.105-.037;
   line2(poly,m,[left+a*.074,y+b*.123],[left+x*.074,y+t*.123],.016);
 }
}
function bar3(piece,mat,a,b,w){
 const delta=b.map((v,i)=>v-a[i]),n=Math.hypot(...delta),mid=b.map((v,i)=>(v+a[i])/2);
 const axis=delta.map(x=>x/n),u0=Math.abs(axis[0])<.8?[1,0,0]:[0,0,1];
 const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
 const u=cross(axis,u0),un=Math.hypot(...u),x=u.map(v=>v/un),z=cross(x,axis);
 const t=new piece.T.Matrix4().makeBasis(new piece.T.Vector3(...x),new piece.T.Vector3(...axis),new piece.T.Vector3(...z));
 t.scale(new piece.T.Vector3(w,n,w));
 const g=new piece.T.BoxGeometry(1,1,1);g.applyMatrix4(t);
 piece(mat,1,1,1,...mid,g);
}
export function drawE500({T,L,leading,C,piece,quad,triangle,wheel,lamp,tail,faceMesh}){
 piece.T=T;
 const h=L/2-.37,W=E500_PP.width/2;
 // A nearly vertical nose with a set-back upper cab and chamfered rounded shoulders.
 const P=[[-1.05,.56],[-1.27,.70],[-W,1.12],[-W,2.98],[-1.30,3.40],[-1.08,3.76],[-.81,3.89],[.81,3.89],[1.08,3.76],[1.30,3.40],[W,2.98],[W,1.12],[1.27,.70],[1.05,.56]];
 const noseShape=y=>.40*Math.max(0,y-2.33)+.12*Math.max(0,1.04-y);
 const skin=(x,y)=>h-noseShape(y)-.13*(Math.abs(x)/W)**3;
 const srf=(s,x,y,bias=0)=>[x,y,s*(skin(x,y)+bias)];
 const ring=(s,face)=>P.map(([x,y])=>[x,y,s*(face?skin(x,y):h-1.55)]);
 const edges=(A,B)=>{for(let i=0;i<A.length;i++){const j=(i+1)%A.length;
  quad(i>=4&&i<=8?C.graphite:C.orange,A[i],A[j],B[j],B[i]);}};
 let prev=ring(-1,false);
 for(let i=1;i<=58;i++){
   const z=(h-1.55)*(i/29-1),r=P.map(([x,y])=>[x,y,z]);
   edges(prev,r);prev=r;
 }
 for(const s of [-1,1])edges(ring(s,false),ring(s,true));
 const bunch=(s,m,path,d)=>{
   const mid=path.reduce((a,b)=>[a[0]+b[0]/path.length,a[1]+b[1]/path.length],[0,0]);
   const q=(x,y)=>srf(s,x,y,d);
   for(let j=0;j<path.length;j++){
     const A=path[j],B=path[(j+1)%path.length];
     for(let i=0;i<4;i++){
       const t=i/4,u=(i+1)/4,a=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],b=[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u];
       const p=(v,f)=>q(mid[0]+(v[0]-mid[0])*f,mid[1]+(v[1]-mid[1])*f);
       triangle(m,q(...mid),p(a,.333),p(b,.333));
       quad(m,p(a,.333),p(a,.666),p(b,.666),p(b,.333));
       quad(m,p(a,.666),p(a,1),p(b,1),p(b,.666));
     }
   }
 };
 for(const s of [1,-1]){
   const active=(leading&&s===1)||(!leading&&s===-1);
   const drawable=typeof document!=='undefined',paintJobs=[];
   const face=(m,p,d=.04)=>{
      if(!drawable){bunch(s,m,p,d);return;}
      paintJobs.push([m,p]);
      if(m===lamp||m===tail)bunch(s,m,p,d+.055);
   };
   const ellipse=(m,x,y,w,ht,d)=>face(m,Array.from({length:18},(_,i)=>[x+w*Math.cos(i*Math.PI/9),y+ht*Math.sin(i*Math.PI/9)]),d);
   face(C.orange,P,0);
   face(C.graphite,[[-1.27,2.46],[-1.28,3.00],[-1.23,3.36],[-1.05,3.73],[-.79,3.86],[.79,3.86],[1.05,3.73],[1.23,3.36],[1.28,3.00],[1.27,2.46]],.027);
   // Black recessed transverse wiper pocket and two separate windshield panes.
   face(C.dark,[[-1.14,2.48],[-1.13,2.65],[1.13,2.65],[1.14,2.48],[.98,2.39],[-.98,2.39]],.052);
   for(const k of [-1,1]){
      const f=p=>p.map(([x,y])=>[x*k,y]);
      face(C.rim,f([[.04,2.62],[1.09,2.60],[1.13,2.96],[1.03,3.29],[.05,3.31]]),.056);
      face(C.glass,f([[.077,2.66],[1.04,2.65],[1.08,2.94],[.984,3.25],[.077,3.275]]),.080);
      face(C.tint,f([[.095,3.219],[.998,3.18],[.976,3.235],[.092,3.254]]),.096);
      const wiper=(m,p)=>face(m,p,.111);
      line2(wiper,C.dark,[k*.40,2.50],[k*.63,2.89],.029);
      line2(wiper,C.dark,[k*.60,2.78],[k*.74,3.03],.019);
      ellipse(C.dark,k*.405,2.50,.043,.041,.117);
      const topX=k*.155;
      ellipse(C.rim,topX,3.565,.118,.116,.051);
      ellipse(C.metal,topX,3.565,.090,.091,.065);
      ellipse(leading&&active?lamp:C.glass,topX,3.565,.067,.066,.077);
      // Lower outboard round marker/auxiliary assemblies.
      ellipse(C.rim,k*1.074,1.85,.156,.146,.063);
      ellipse(C.metal,k*1.074,1.85,.118,.113,.076);
      ellipse(active&&!leading?tail:C.glass,k*1.074,1.85,.085,.085,.092);
      for(const y of [1.15,1.34]){
        piece(C.rim,.167,.116,.062,k*.72,y,s*(skin(k*.72,y)+.014));
        piece(C.hose,.087,.083,.088,k*.72,y,s*(skin(k*.72,y)+.046));
      }
      const hose=(a,b)=>bar3(piece,C.dark,srf(s,...a,.15),srf(s,...b,.15),.058);
      hose([k*.64,1.20],[k*.55,.92]);hose([k*.55,.92],[k*.47,.82]);hose([k*.47,.82],[k*.32,.88]);
      piece(C.metal,.085,.43,.085,k*1.17,1.41,s*(h-.11));
   }
   const symbol=(m,p)=>face(m,p,.092);
   digits((m,p)=>face(m,p,.089),C.white,leading?'E501':'E502',s*.82,3.385);
   // Simplified white TRA roundel and rail bars, generated as geometry.
   for(let j=0;j<36;j++){
     const a=j*Math.PI/18,b=(j+1)*Math.PI/18,pt=(t,r)=>[.176*r*Math.cos(t),1.918+.185*r*Math.sin(t)];
     symbol(C.white,[pt(a,1),pt(a,.84),pt(b,.84),pt(b,1)]);
   }
   for(const y of [1.834,1.917,2.000])line2(symbol,C.white,[-.132,y],[.132,y],.025);
   line2(symbol,C.white,[-.06,1.775],[-.06,2.065],.028);
   line2(symbol,C.white,[.06,1.775],[.06,2.065],.028);
   if(drawable){
     // One continuous multicolor skin; CPU painter cannot sort overlapping decal tessellations.
     const panel=document.createElement('canvas');panel.width=768;panel.height=896;
     const shade=document.createElement('canvas');shade.width=panel.width;shade.height=panel.height;
     const range=[W*2,3.5],lower=.50;
     const uv=([x,y])=>[x/range[0]+.5,(y-lower)/range[1]];
     function raster(canvas,night){
        const c=canvas.getContext('2d');
        c.fillStyle='#e74d21';c.fillRect(0,0,canvas.width,canvas.height);
        for(const [m,poly] of paintJobs){
          c.fillStyle='#'+(m===lamp||m===tail?(m===lamp?'fff8e6':'d3374e'):m.color.getHexString());
          c.beginPath();
          for(let i=0;i<poly.length;i++){
             const [u,v]=uv(poly[i]);c[i?'lineTo':'moveTo'](u*canvas.width,(1-v)*canvas.height);
          }
          c.closePath();c.fill();
        }
        if(night){c.fillStyle='rgba(0,0,0,.34)';c.fillRect(0,0,canvas.width,canvas.height);}
     }
     raster(panel,false);raster(shade,true);
     const tex=new T.CanvasTexture(panel);tex.colorSpace=T.SRGBColorSpace;
     const M=new T.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.65,side:T.DoubleSide});
     M.userData.cpuSign=panel;M.userData.cpuSignNight=shade;
     const ps=[],uvs=[],center=[0,2.22];
     let perimeter=P.flatMap((a,i)=>{
        const b=P[(i+1)%P.length];
        return Array.from({length:5},(_,j)=>[a[0]+(b[0]-a[0])*j/5,a[1]+(b[1]-a[1])*j/5]);
     });
     const pt=(v,k)=>[center[0]+(v[0]-center[0])*k,center[1]+(v[1]-center[1])*k];
     const tri=(...r)=>{for(const v of r){ps.push(...srf(s,...v,.019));uvs.push(...uv(v));}};
     for(let i=0;i<perimeter.length;i++){
        const a=perimeter[i],b=perimeter[(i+1)%perimeter.length];
        for(let j=0;j<7;j++){
           const u=j/7,v=(j+1)/7;
           tri(pt(a,u),pt(a,v),pt(b,v));if(j)tri(pt(a,u),pt(b,v),pt(b,u));
        }
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(ps,3));
     g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.computeVertexNormals();
     faceMesh(new T.Mesh(g,M));
   }
   piece(C.dark,.57,.34,.43,0,.98,s*(h+.04));
   piece(C.top,.37,.205,.35,0,1.00,s*(h+.23));
   for(const x of [-.11,.11])piece(C.dark,.09,.12,.095,x,1.03,s*(h+.397));
   piece(C.orange,1.99,.17,.24,0,.56,s*(h-.11));
   piece(C.dark,1.74,.16,.13,0,.48,s*(h-.11));
 }
 for(const k of [-1,1]){
    for(const s of [-1,1]){
       const z=s*(h-1.79),x=k*(W+.009);
       piece(C.rim,.019,1.84,.69,x,2.30,z);
       piece(C.orange,.025,1.77,.615,x+k*.013,2.30,z);
       piece(C.rim,.033,.72,.57,x+k*.022,2.86,z);
       piece(C.glass,.037,.64,.494,x+k*.038,2.86,z);
       piece(C.rim,.026,.81,.99,x+k*.012,2.95,s*(h-.75));
       piece(C.glass,.031,.68,.86,x+k*.026,2.97,s*(h-.75));
       piece(C.graphite,.044,.084,1.83,x+k*.014,3.42,s*(h-1.08));
       piece(C.metal,.048,.68,.048,x+k*.045,1.91,z-s*.415);
       for(const y of [.62,.80,.98])piece(C.top,.31,.073,.58,k*1.25,y,z);
    }
    for(const [z,Ln] of [[-4.5,1.55],[-2.44,1.79],[1.18,2.10],[4.47,1.75]]){
       piece(C.top,.028,.58,Ln,k*1.389,3.053,z);
       for(let j=0;j<10;j++)piece(C.rim,.027,.40,.034,k*1.404,3.058,z+Ln*(j/10-.45));
    }
    for(const z of [-5.48,-.20,3.34])piece(C.hose,.017,1.44,.018,k*1.385,1.81,z);
 }
 for(const z of [-6.64,6.64]){
    piece(C.dark,1.74,.365,4.75,0,.57,z);
    for(const a of [-E500_PP.axlePitch,0,E500_PP.axlePitch])for(const x of [-.535,.535]){
       piece(C.top,1,1,1,x,.43,z+a,wheel);
       piece(C.rim,.28,.28,.24,Math.sign(x)*.83,.49,z+a);
    }
 }
 piece(C.dark,1.78,.46,5.7,0,.75,0);
 for(const z of [-7.4,-2.75,2.75,7.4]){
    piece(C.top,1.52,.139,z>6||z< -6?2.10:3.68,0,3.954,z);
    piece(C.rim,.86,.101,z>6||z< -6?1.51:3.12,0,4.054,z);
 }
 for(const s of [-1,1]){
    const z=s*5.16;
    piece(C.graphite,1.24,.10,1.44,0,4.015,z);
    for(const x of [-.39,.39]){
       for(const dz of [-.48,.48]){
          piece(C.hose,.15,.188,.15,x,4.09,z+dz);
          for(const y of [4.043,4.10,4.151])piece(C.hose,.214,.027,.214,x,y,z+dz);
       }
       const a=[x,4.205,z-s*.52],b=[x*.50,4.48,z+s*.18],c=[x*.45,s===1?4.93:4.33,z-s*.26];
       if(s===-1)b[1]=4.26;
       bar3(piece,C.top,a,b,.063);bar3(piece,C.rim,b,c,.054);
    }
    piece(C.metal,.99,.052,.096,0,s===1?4.96:4.36,z-s*.26);
 }
 return {z:skin(0,3.565),y:3.565,width:.155};
}

export function drawPPCoach({L,type,C,piece,link,section,wheel,cabinGlass,cabinSoft}){
 const h=L/2-.23;
 for(let i=0;i<60;i++)link(section(-h+2*h*i/60),section(-h+2*h*(i+1)/60),C.gray);
 for(const s of [-1,1]){
   piece(C.gray,2.78,2.57,.11,0,1.93,s*(h-.041));
   piece(C.rubber,1.80,2.23,.309,0,1.79,s*(h+.095));
   piece(C.dark,.72,.19,.323,0,.86,s*(h+.095));
   const x=s*1.448;
   for(let i=0;i<32;i++){
      const w=(2*h-.18)/32,z=(i-15.5)*w;
      piece(C.coachOrange,.020,1.045,w,x,2.43,z);
      for(const [y,t] of [[1.836,.072],[1.697,.037]])piece(C.waistRed,.024,t,w,x,y,z);
   }
   for(let i=0;i<10;i++){
      const z=(i-4.5)*1.54;
      if((type==='PPH'&&i>=8)||(type==='PPC'&&i===0)||(type==='PPP'&&[1,7].includes(i)))continue;
      const w=type==='PPP'?1.18:1.02;
      piece(C.rubber,.029,.683,w+.11,x+s*.026,2.46,z);
      piece(i%5===2?cabinSoft:cabinGlass,.032,.585,w,x+s*.046,2.46,z);
      piece(C.metal,.020,.022,w,x+s*.060,2.735,z);
   }
   for(const z of [-8.30,8.30]){
      piece(C.rubber,.033,2.03,.98,x+s*.021,1.90,z);
      piece(C.gray,.035,1.95,.897,x+s*.044,1.90,z);
      piece(C.coachOrange,.022,1.04,.894,x+s*.065,2.43,z);
      for(const [y,t] of [[1.836,.070],[1.697,.036]])piece(C.waistRed,.024,t,.891,x+s*.068,y,z);
      piece(C.rubber,.025,.650,.49,x+s*.083,2.47,z);
      piece(cabinSoft,.024,.55,.397,x+s*.10,2.47,z);
      piece(C.metal,.066,.071,.78,x+s*.014,.812,z);
   }
   if(type==='PPH')piece(C.glass,.029,.34,.45,x+s*.038,2.54,6.04);
   piece(C.rubber,.037,.253,.84,x+s*.032,2.49,7.12);
   piece(C.orange,.022,.063,.47,x+s*.058,2.49,7.12);
 }
 for(const z of [-7.10,7.10]){
   piece(C.dark,1.67,.36,2.76,0,.53,z);
   for(const dx of [-.92,.92])for(const x of [-.54,.54])piece(C.top,1,1,1,x,.43,z+dx,wheel);
 }
 for(const z of [-3.9,3.9]){
    piece(C.top,1.35,.185,2.80,0,3.665,z);
    for(const a of [-1,1])piece(C.dark,1.52,.37,1.13,0,.746,z+a*.51);
 }
}

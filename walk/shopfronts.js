// Ground-floor row locations hand-traced from the PHOTO2 project inset.
// Roof edges guide relative positions only; building subdivisions are illustrative.
export const PHOTO2_BRIDGE_ROWS=[
 [[-57,-199],[-42,-194],[-38,-208],[-52,-214]],
 // Retain openings where the surveyed road centerline passes under PHOTO2 roof projection.
 [[-25,-192],[-16,-190],[-9,-207],[-18,-210]],
 [[-14,-190],[-6,-188],[0,-209],[-9,-211]],
 [[-4,-188],[9,-186],[13,-208],[0,-210]],
 [[10,-186],[19,-185],[23,-206],[14,-208]],
 [[20,-185],[31,-183],[34,-202],[24,-205]],
 [[31,-183],[37,-181],[40,-200],[35,-204]],
 [[-60,-179],[-51.6,-176.6],[-55.4,-162],[-63,-165]],
 // The roof patch directly around the southern 和睦路 passage is omitted.
 [[-36,-174],[-28,-172],[-30,-155],[-38,-159]],
 [[-27,-172],[-17,-171],[-20,-152],[-30,-155]],
 [[-16,-171],[-5,-170],[-7,-151],[-20,-153]],
 [[-4,-170],[5,-168],[3,-151],[-7,-153]],
 [[5,-168],[18,-165],[14,-147],[2,-151]],
 [[19,-166],[27,-164],[24,-151],[17,-155]],
 [[28,-164],[37,-162],[32,-147],[25,-151]],
];
// Locate first building facade seen from a street or bridge centreline.
// Nothing is placed at an empty plot, entrance, or opening in the source footprint.
export function frontageAt(axis,side,ringList,near,far){
 const p=axis(0),q=axis(side),dx=q[0]-p[0],dz=q[1]-p[1];
 let hit=null;
 for(const ring of ringList)for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],ex=b[0]-a[0],ez=b[1]-a[1],L=Math.hypot(ex,ez);
   const det=dx*ez-dz*ex;if(L<1.5||Math.abs(det)<L*.47)continue;
   const x=a[0]-p[0],z=a[1]-p[1],distance=(x*ez-z*ex)/det,along=(x*dz-z*dx)/det;
   if(distance<near||distance>far||along<0||along>1||hit&&distance>=hit.distance)continue;
   hit={p:[p[0]+dx*distance,p[1]+dz*distance],distance,angle:Math.atan2(-ez,ex),width:Math.min(3.65,L*.84),margin:Math.min(along,1-along)*L};
   const nx=Math.sin(hit.angle),nz=Math.cos(hit.angle);
   if(nx*(-dx)+nz*(-dz)<0)hit.angle+=Math.PI;
 }
 return hit;
}

export function shopfrontAssets(T){
 const rng=n=>((Math.sin(n*94.795)*8294.734)%1+1)%1;
 const wall=new T.PlaneGeometry(1,1);
 const palettes=[
  ['#593d26','#ffdfa2','#ffbb74','#6c3323','#b83425','小吃'],
  ['#323a35','#fff2cd','#bddbd2','#283f3c','#387066','餐飲'],
  ['#3e3230','#fff2d0','#e0a268','#693d36','#884c39','點心'],
  ['#38413c','#ffffdb','#b4c0a0','#474239','#36576b','飲料'],
  ['#443527','#ffe4a9','#f1b267','#6c4530','#846f3b','熱食'],
  ['#394239','#f5f9e7','#bfc9aa','#363e34','#58725d','選物'],
  ['#3e3234','#ffe7b4','#f8c981','#51433a','#99462c','日常小店'],
  ['#3a3837','#f8ecd3','#cec1a4','#564a39','#6b5849','老街食堂'],
 ];
 const materials=palettes.map(([dark,bright,warm,wood,red,label],i)=>{
  const ca=document.createElement('canvas');ca.width=384;ca.height=320;
  const c=ca.getContext('2d'), rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  rect(0,0,384,320,dark);
  const gr=c.createLinearGradient(0,55,0,291);gr.addColorStop(0,bright);gr.addColorStop(.56,warm);gr.addColorStop(1,dark);rect(14,49,356,254,gr);
  rect(0,0,384,45,red);rect(7,42,370,4,bright);
  c.fillStyle=bright;c.font='700 30px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(label,184,22);
  for(let k=0;k<4;k++)rect(k*91+31,55+(k%2)*5,45-(k%3)*7,4,'#fff7e7');
  for(let h=0;h<3;h++){
    rect(18,119+h*29,191,4,wood);
    for(let j=0;j<12;j++)if(rng(38*h+j*9+i*19)>.21){
     const H=7+rng(j+h*48+i)*12,X=23+j*14;rect(X,119+h*29-H,7+rng(j+11)*5,H,[dark,'#9e5339','#554d3d','#eac78c','#7f5030'][(j+h+i)%5]);rect(X,122+h*29-H,6,3,bright);
    }
  }
  rect(25,208,189,16,bright);rect(25,224,189,47,wood);rect(28,231,183,3,warm);
  rect(263,167,77,83,warm);rect(275,175,59,20,'#fff9dc');rect(282,203,47,25,wood);
  for(const x of [4,215,367])rect(x,50,6,248,dark);
  rect(0,299,384,21,'#676052');rect(0,299,384,5,warm);
  const tex=new T.CanvasTexture(ca);tex.colorSpace=T.SRGBColorSpace;
  const m=new T.MeshBasicMaterial({map:tex,color:0xffffff,side:T.DoubleSide});
  m.userData.cpuSign=ca;return m;
 });
 function add(group,yaw,w,index){
  const o=new T.Mesh(wall,materials[index%materials.length]);o.rotation.y=yaw;o.position.set(0,1.50,0);o.scale.set(w,2.80,1);group.add(o);return o;
 }
 return {add};
}

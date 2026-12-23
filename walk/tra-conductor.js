// Virtual staff member, styled after the navy/white TRA operations uniform.
// Native geometry, no likeness of a real employee. Front is local +Z.
export function createConductor({T,parent}){
 const g=new T.Group(),body=new T.Group();parent.add(g);g.add(body);
 g.userData.cpuConductor=true;
 g.name='臺鐵女列車長・北端數第七節南側客門';
 const M=(color,metalness=0)=>new T.MeshStandardMaterial({color,roughness:.78,metalness});
 const navy=M(0x18263e),navyEdge=M(0x263a56),black=M(0x151a21),hair=M(0x281e20),
   shirt=M(0xe9e8e3),skin=M(0xd6a48c),gold=M(0xd9b26c,.25),silver=M(0xbacdd3,.36),line=M(0xa2afba);
 const cube=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,12,8),
   frustum=new T.CylinderGeometry(.5,.5,1,16);
 const obj=(group,geo,m,w,h,d,x,y,z)=>{
   const o=new T.Mesh(geo,m);o.scale.set(w,h,d);o.position.set(x,y,z);group.add(o);return o;
 };
 const b=(p,m,w,h,d,x,y,z)=>obj(p,cube,m,w,h,d,x,y,z);
 const e=(p,m,w,h,d,x,y,z)=>obj(p,sphere,m,w,h,d,x,y,z);
 const c=(p,m,w,h,d,x,y,z)=>obj(p,frustum,m,w,h,d,x,y,z);
 const pivot=(p,x,y,z)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o;};
 c(body,shirt,.349,.492,.222,0,1.112,0);
 c(body,shirt,.385,.165,.228,0,1.290,0);
 c(body,navy,.309,.142,.214,0,.81,0);
 b(body,black,.295,.046,.209,0,.883,.012);b(body,silver,.053,.038,.013,0,.884,.120);
 b(body,line,.009,.287,.009,0,1.075,.113);
 for(const s of [-1,1]){
   const collar=b(body,shirt,.088,.095,.041,s*.049,1.341,.099);collar.rotation.z=s*.43;
   b(body,navy,.10,.024,.102,s*.119,1.366,0);
   b(body,gold,.062,.027,.009,.092*s,1.257,.118);
 }
 const neckwear=b(body,navy,.044,.192,.023,0,1.230,.121);neckwear.rotation.x=.16;
 e(body,navyEdge,.030,.039,.019,0,1.322,.124);
 e(body,skin,.050,.082,.052,0,1.399,0);
 const face=pivot(body,0,1.521,0);
 e(face,skin,.093,.123,.088,0,0,.012);
 e(face,hair,.100,.099,.090,0,.035,-.023);
 e(face,hair,.069,.065,.059,0,-.02,-.100);
 e(face,skin,.023,.031,.017,0,-.005,.098);
 for(const s of [-1,1]){
   e(face,skin,.024,.032,.021,s*.087,-.013,.014);
   e(face,black,.010,.006,.006,s*.037,.022,.091);
 }
 b(face,navy,.155,.039,.148,0,.101,-.003);
 c(face,navy,.252,.052,.220,0,.127,0);
 e(face,navy,.127,.037,.108,0,.151,-.012);
 e(face,black,.104,.015,.070,0,.103,.086);
 e(face,gold,.017,.020,.009,0,.133,.112);
 const limbs=[-1,1].map(s=>{
   const leg=pivot(body,s*.080,.816,0);
   b(leg,navy,.125,.38,.145,0,-.181,0);
   const knee=pivot(leg,0,-.362,0);
   b(knee,navy,.109,.356,.127,0,-.185,0);
   e(knee,black,.062,.052,.112,0,-.393,.040);
   const arm=pivot(body,s*.197,1.303,0);arm.rotation.z=s*.08;
   e(arm,shirt,.064,.095,.070,0,-.038,0);
   b(arm,shirt,.107,.237,.105,0,-.142,0);
   const elbow=pivot(arm,0,-.242,0);
   b(elbow,shirt,.093,.178,.091,0,-.091,0);
   e(elbow,skin,.048,.072,.041,0,-.207,0);
   return {leg,knee,arm,elbow};
 });
 b(body,navyEdge,.061,.101,.039,-.14,1.058,.121);
 b(body,black,.010,.078,.011,-.151,1.137,.123);
 function pose({p,heading,reach,visible,moving,step,inside,outward}){
   g.visible=visible;g.userData.cpuOnPlatform=!inside;g.userData.cpuOutward=outward;if(!visible)return;
   g.position.set(p[0],p[2]+.008,p[1]);g.rotation.y=Math.atan2(...heading);
   const swing=moving?Math.sin(step):0;
   body.position.y=moving?.026*Math.abs(Math.sin(step)) : 0;
   face.rotation.y=reach*.32;
   limbs.forEach(({leg,knee,arm,elbow},i)=>{
     const side=i===0?-1:1;
     leg.rotation.x=side*swing*.46;knee.rotation.x=Math.max(0,-side*swing)*.32;
     arm.rotation.x=-side*swing*.23-(i===1?reach*1.06:0.02);
     elbow.rotation.x=-.12-(i===1?reach*.59:0);
   });
 }
 return {g,pose};
}

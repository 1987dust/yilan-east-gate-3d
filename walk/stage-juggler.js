/** Schematic circus act, local coordinates of the Hemu stage. */
export function addStageJuggler({T,parent}){
 const group=new T.Group();group.name='舞台｜小丑拋接三支保齡球瓶';group.userData.dynamic=true;
 group.position.set(-2.37,.335,-.45);group.rotation.y=Math.PI/2;parent.add(group);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.81});
 const scarlet=mat(0xca302e),mint=mat(0x13a898),gold=mat(0xf0b849),white=mat(0xfff3de),dark=mat(0x252740),blue=mat(0x3f438d),skin=mat(0xeeb699);
 const ball=new T.SphereGeometry(1,7,5),cube=new T.BoxGeometry(1,1,1);
 function mesh(g,geometry,m,x,y,z,w=1,h=1,d=1){const o=new T.Mesh(geometry,m);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o;}
 const box=(g,m,x,y,z,w,h,d)=>mesh(g,cube,m,x,y,z,w,h,d);
 const orb=(g,m,x,y,z,w,h,d)=>mesh(g,ball,m,x,y,z,w,h,d);
 const torso=new T.Group();group.add(torso);
 orb(torso,gold,0,1.00,0,.255,.31,.155);
 box(torso,blue,-.105,.43,0,.16,.62,.18);box(torso,mint,.105,.43,0,.16,.62,.18);
 orb(torso,scarlet,-.132,.105,.09,.14,.10,.22);orb(torso,scarlet,.132,.105,.09,.14,.10,.22);
 for(const x of [-.17,.17])orb(torso,scarlet,x,1.54,-.025,.108,.115,.105);
 orb(torso,skin,0,1.56,0,.164,.193,.159);
 orb(torso,white,0,1.534,.114,.122,.103,.051);
 for(const x of [-.055,.055])orb(torso,dark,x,1.595,.150,.024,.03,.015);
 orb(torso,scarlet,0,1.556,.166,.049,.04,.044);
 orb(torso,scarlet,0,1.486,.151,.056,.016,.013);
 const brim=new T.CylinderGeometry(.147,.147,.034,9),cap=new T.CylinderGeometry(.084,.105,.12,9);
 mesh(torso,brim,mint,-.035,1.715,-.019).rotation.z=.23;
 mesh(torso,cap,mint,-.041,1.789,-.019).rotation.z=.23;
 orb(torso,gold,-.063,1.853,-.019,.044,.044,.044);
 for(const x of [-.071,.071])orb(torso,scarlet,x,1.311,.143,.087,.047,.036).rotation.z=x*3;
 const arms=[-1,1].map(sign=>{
  const sleeve=box(torso,sign===-1?mint:blue,sign*.31,1.11,.10,.110,.30,.113);
  const hand=orb(torso,white,sign*.39,1.12,.28,.068,.061,.064);
  return {sign,sleeve,hand};
 });
 const profile=[[.005,-.20],[.054,-.20],[.075,-.14],[.073,-.071],[.056,-.013],[.038,.051],[.031,.11],[.041,.148],[.040,.184],[.023,.202],[0,.208]]
  .map(([x,y])=>new T.Vector2(x,y));
 const pinBody=new T.LatheGeometry(profile,8);
 const ring=new T.CylinderGeometry(.035,.036,.025,8,1,true);
 const pins=Array.from({length:3},()=>{
  const g=new T.Group();group.add(g);mesh(g,pinBody,white,0,0,0);
  mesh(g,ring,scarlet,0,.071,0);mesh(g,ring,scarlet,0,.107,0,.94,1,.94);return g;
 });
 const mod=(x,n)=>((x%n)+n)%n,span=.51,air=1.08;
 function tick(elapsed){
  const t=Number.isFinite(elapsed)?Math.max(0,elapsed):0;
  // Alternating crossing arcs. Each of three pins is relaunched every
  // three beats, switching hands and retained upright during the dwell.
  arms.forEach(({sign,sleeve,hand},i)=>{
   const q=mod(t/span-i,2), pulse=Math.exp(-Math.pow((Math.min(q,2-q))/.26,2));
   const reach=1.108+.123*pulse;
   hand.position.set(sign*(.374-.039*pulse),reach,.275);
   sleeve.position.set(sign*.281,1.115+(reach-1.108)*.48,.155);
   sleeve.rotation.z=sign*.62;sleeve.rotation.x=-.49;
  });
  pins.forEach((g,i)=>{
   const phase=t/span-i, turn=Math.floor(phase/3), a=mod(phase,3)*span;
   const sign=(i+turn)%2?-1:1;
   if(a<air){
    const u=a/air;
    g.position.set(sign*.365*(1-2*u),1.36+1.02*4*u*(1-u),.285+.07*Math.sin(Math.PI*u));
    g.rotation.set(.23*Math.sin(Math.PI*u),0,sign*Math.PI*2*u);
   }else{
    const u=(a-air)/(3*span-air);
    g.position.set(-sign*(.367-.035*Math.sin(Math.PI*u)),1.34-.08*Math.sin(Math.PI*u),.277);
    g.rotation.set(.08*Math.sin(Math.PI*u),0,sign*.32*Math.sin(Math.PI*u));
   }
  });
  torso.position.y=.018*Math.sin(t*5.6);
 }
 tick(0);
 return {tick,group};
}

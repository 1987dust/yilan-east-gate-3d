// Light is an animation treatment, not a photometric rail specification.
export function makeTrainHeadlights(T,{webgl,z,y,spread,reach=33}){
 const g=new T.Group();g.name='前向遠燈與軌面光暈';g.visible=false;
 if(webgl){
   for(const side of [-1,1]){
     const spot=new T.SpotLight(0xfff4db,430,reach+22,.232,.74,1.36);
     spot.position.set(side*spread,y,z+.12);spot.target.position.set(side*.35,.09,z+reach*.66);
     g.add(spot,spot.target);
   }
   const low=new T.SpotLight(0xffe7ab,116,16,.45,.91,1.3);
   low.position.set(0,Math.max(1.28,y-.63),z+.14);low.target.position.set(0,.10,z+7);
   g.add(low,low.target);
 }
 // Projected glow shared by both renderers, with a bright core and soft edges.
 // Each short patch blends rather than putting an opaque white bar on the rail.
 for(let i=0;i<19;i++){
   const l=reach/19,d=(i+.5)*l,w=Math.min(2.64,1.28+d*.103);
   const f=(1-i/19)**1.28;
   for(const [fraction,alpha] of [[1,.21],[.73,.27],[.41,.31]]){
      const m=new T.MeshBasicMaterial({color:0xffefbf,transparent:true,opacity:alpha*f*(webgl?.68:1),depthWrite:false,side:T.DoubleSide});
      const patch=new T.Mesh(new T.PlaneGeometry(w*fraction,l+.027),m);
      patch.position.set(0,.112+fraction*.003,z+d+.24);patch.rotation.x=-Math.PI/2;g.add(patch);
   }
 }
 return g;
}

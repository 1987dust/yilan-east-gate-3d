export function freeBrowse({T,frame,camera,control,onEnter,onExit}){
 const $=x=>document.getElementById(x),panel=$('browseTools'),keys=new Set(),pressed=new Map();
 const work=new T.Vector3(),vec=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(0,1,0);
 const map={w:'in',arrowup:'in',s:'out',arrowdown:'out',a:'left',arrowleft:'left',d:'right',arrowright:'right',q:'down',e:'up'};
 let active=false,pan=false,zoom=0;
 function dragging(v){
  pan=v;control.mouseButtons.LEFT=v?T.MOUSE.PAN:T.MOUSE.ROTATE;control.touches.ONE=v?T.TOUCH.PAN:T.TOUCH.ROTATE;
  $('browseDrag').textContent=v?'拖曳：平移':'拖曳：旋轉';$('browseDrag').setAttribute('aria-pressed',String(v));
 }
 function start(){
  if(active)return;active=true;onEnter();document.body.classList.add('browse-mode');panel.hidden=false;control.enabled=true;control.minDistance=1.25;control.maxDistance=2600;control.maxPolarAngle=Math.PI*.497;control.screenSpacePanning=true;dragging(false);frame.focus();
 }
 function stop(){
  if(!active)return;active=false;keys.clear();pressed.clear();document.body.classList.remove('browse-mode');panel.hidden=true;control.minDistance=7;control.maxDistance=1600;dragging(false);onExit();
 }
 function tick(dt){
  if(!active)return;
  const k=new Set([...keys,...pressed.values()]);if(!k.size&&!zoom)return;
  camera.getWorldDirection(vec);
  const t=Math.max(7,Math.min(95,camera.position.distanceTo(control.target)*.8))*dt;
  if(k.has('in')||k.has('out')||k.has('left')||k.has('right')||k.has('up')||k.has('down')){
    vec.y=0;vec.normalize();right.crossVectors(vec,up).normalize();
    work.copy(vec).multiplyScalar(Number(k.has('in'))-Number(k.has('out')));
    work.addScaledVector(right,Number(k.has('right'))-Number(k.has('left')));
    work.y=Number(k.has('up'))-Number(k.has('down'));
    work.multiplyScalar(t);
    if(camera.position.y+work.y<.60)work.y=.60-camera.position.y;
    camera.position.add(work);control.target.add(work);
  }
  for(const f of ['plus','minus'])if(k.has(f))zoom+=(f==='plus'?1:-1)*dt*4;
  if(zoom){
    const r=camera.position.distanceTo(control.target),f=Math.max(1.27,Math.min(2550,r*Math.exp(-zoom)))/r;
    camera.position.sub(control.target).multiplyScalar(f).add(control.target);zoom=0;
  }
 }
 document.addEventListener('keydown',e=>{if(!active)return;if(e.key==='Escape'){stop();return;}const key=map[e.key.toLowerCase()];if(key){e.preventDefault();keys.add(key);}});
 document.addEventListener('keyup',e=>keys.delete(map[e.key.toLowerCase()]));
 window.addEventListener('blur',()=>{keys.clear();pressed.clear();});
 $('browseFree').onclick=start;$('exitBrowse').onclick=stop;$('browseDrag').onclick=()=>dragging(!pan);
 for(const b of panel.querySelectorAll('[data-cam]')){
   b.addEventListener('pointerdown',e=>{e.preventDefault();pressed.set(e.pointerId,b.dataset.cam);b.setPointerCapture(e.pointerId);});
   for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>pressed.delete(e.pointerId));
   b.addEventListener('click',e=>{if(e.detail!==0)return;pressed.set(-1,b.dataset.cam);setTimeout(()=>pressed.delete(-1),230);});
 }
 frame.tabIndex=0;
 return {start,stop,tick,get active(){return active}};
}

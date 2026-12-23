import {clamp} from './route.js';
import {fitSpawn} from './free-nav.js';
export function interactiveWalk({T,camera,canvas,modes,nav,control,onEnter,onExit}){
 const $=s=>document.getElementById(s),hud=$('gamehud'),gate=$('gameGate'),pad=$('gamePad'),knob=$('joyKnob'),select=$('gameJump');
 const keys=new Set(),buttonFor={w:'f',a:'l',s:'b',d:'r',arrowup:'f',arrowleft:'l',arrowdown:'b',arrowright:'r'};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let active=false,ready=false,pos=[0,0,0,'人行區'],yaw=0,pitch=-.045,drag=null,joy=null,last=0,covered=0,step=0,walk=false,lastCheckpoint='head';
 let mode='walk';
 const panels={
  walk:{title:'在橋面與露天連廊自由跑',how:'左手拖搖桿移動，右手拖場景轉頭。電腦用 WASD 或方向鍵。',sub:'在可通行的橋面、觀景台和站外連廊探索；不會跑進滑行槽或鐵軌。',zones:{head:'全聯橋頭',bowl:'回升半碗旁',market:'夜市景觀座',plaza:'開放集散區',crossing:'宜興路上方',stairs:'宜興路橋側下樓梯',view:'看火車觀景台',gallery:'露天連廊銜接',mid:'連廊中段',station:'宜蘭站外公共層'}},
  market:{title:'在橋下夜市與和睦路自由跑',how:'跑過橋下夜市，轉進和睦路。往南可走到和睦路103巷口，路口無攤位，可換邊；北段可到雨棚。',sub:'左手拖搖桿，右手拖場景轉頭；可切換白天看中央攤格。',zones:{portal:'宜興路入口',exit:'樓梯落地・隔街看夜市',under:'橋下雙排攤位',junction:'和睦路口',west:'和睦路中段西側',east:'和睦路中段東側',south:'和睦路103巷口',stage:'北段舞台與雨棚'}}
 };
 function updateMode(m){
  mode=m;const data=panels[m],other=m==='walk'?'market':'walk';
  $('gameHeader').textContent=data.title;$('gameHow').textContent=data.how;$('gameSub').textContent=data.sub;
  $('switchGame').textContent=m==='market'?'到橋上':'到地面';$('goBowl').hidden=m==='market';
  $('gameBanner').textContent=m==='market'?'自由跑步｜東門夜市':'自由跑步｜東港陸橋';
  select.replaceChildren(new Option('直接前往',''),...Object.entries(data.zones).map(([k,v])=>new Option(v,k)));
 }
 function look(bob=0){
  const [x,z,y]=pos,K=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
  camera.position.set(x,y+1.68+bob,z);camera.lookAt(camera.position.clone().add(K));
 }
 function jump(k,focus=true){
  const {checkpoints,route}=modes[mode],q=checkpoints[k];if(!q)return;
  lastCheckpoint=k;pos=fitSpawn(nav,q.p??route.at(q.s,q.o??0).p);
  if(q.target){
   const [x,z,y]=q.target;yaw=Math.atan2(x-pos[0],pos[1]-z);pitch=Math.atan2(y-pos[2]-1.68,Math.hypot(x-pos[0],z-pos[1]));
  }else {yaw=route.heading(q.s)+(q.reverse?Math.PI:0);pitch=-.04;}
  look();visual();select.value='';if(focus)canvas.focus();
 }
 function visual(){
  const label=pos[3],unit=walk?'慢走 2.6 m/s':'跑步 7.5 m/s',met=String(Math.round(covered))+' m';
  for(const [id,txt] of [['gameArea',label],['gameUnit',unit],['gameMeter',met]])if($(id).textContent!==txt)$(id).textContent=txt;
  $('gameFinish').hidden=true;
 }
 function start(m='walk',silent=false){
  const switching=active;
  updateMode(m);onEnter(m,switching);active=true;ready=silent;control.enabled=false;document.body.classList.add('game-mode');hud.hidden=false;gate.hidden=silent;
  if(!switching){covered=0;walk=false;$('gamePace').textContent='改慢走';}
  keys.clear();resetJoy();drag=null;step=0;jump(m==='market'?'portal':'head',silent);
 }
 function stop(){if(!active)return;active=ready=false;keys.clear();resetJoy();drag=null;hud.hidden=gate.hidden=true;document.body.classList.remove('game-mode');control.enabled=true;onExit();}
 function resetJoy(){joy=null;knob.style.transform='translate(0px,0px)';}
 function tick(now){
  const dt=Math.min(.20,Math.max(0,(now-last)/1000));last=now;
  if(!active||!ready)return;
  let f=+keys.has('f')-+keys.has('b')-(joy?.y??0),r=+keys.has('r')-+keys.has('l')+(joy?.x??0);
  if(f||r){
    const d=Math.max(1,Math.hypot(f,r)),speed=(walk?2.6:7.5)*dt/d;
    const before=pos;pos=nav.advance(pos,(Math.sin(yaw)*f+Math.cos(yaw)*r)*speed,(-Math.cos(yaw)*f+Math.sin(yaw)*r)*speed);
    const moved=Math.hypot(pos[0]-before[0],pos[1]-before[1]);covered+=moved;
    step=reduced?0:Math.sin(covered*4.8)*Math.min(.034,moved*.19);
  }else step*=.77;
  look(step);visual();
 }
 const showGate=()=>{ready=true;gate.hidden=true;canvas.focus()};
 $('playGame').onclick=()=>start('walk');$('playMarket').onclick=()=>start('market');
 $('switchGame').onclick=()=>start(mode==='market'?'walk':'market',true);
 $('gamePace').onclick=()=>{walk=!walk;$('gamePace').textContent=walk?'改跑步':'改慢走';};
 $('startGame').onclick=showGate;$('exitGame').onclick=stop;$('leaveGate').onclick=stop;
 $('recenterGame').onclick=()=>{
   const {route}=modes[mode], nearby=route.rows.reduce((a,b)=>Math.hypot(a.p[0]-pos[0],a.p[1]-pos[1],(a.p[2]-pos[2])*3)<Math.hypot(b.p[0]-pos[0],b.p[1]-pos[1],(b.p[2]-pos[2])*3)?a:b);
   yaw=route.heading(nearby.d);pitch=-.05;look();
 };
 $('goBowl').onclick=()=>jump('bowl');select.onchange=()=>jump(select.value);
 document.addEventListener('keydown',e=>{
   if(!active)return;
   if(e.key==='Escape'){stop();return;}
   if(!ready&&e.key==='Enter'){showGate();return;}
   const k=buttonFor[e.key.toLowerCase()];if(!k||!ready||/INPUT|SELECT|BUTTON/.test(e.target?.tagName))return;
   e.preventDefault();keys.add(k);
 });
 document.addEventListener('keyup',e=>{const k=buttonFor[e.key.toLowerCase()];if(k)keys.delete(k);});
 function clear(){keys.clear();resetJoy();drag=null;}
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
 function steer(e){
   const b=pad.getBoundingClientRect(), x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,R=b.width*.34,L=Math.hypot(x,y),m=Math.min(1,L/R);
   joy={id:e.pointerId,x:L>4?x/L*m:0,y:L>4?y/L*m:0};knob.style.transform='translate('+joy.x*R+'px,'+joy.y*R+'px)';
 }
 pad.addEventListener('pointerdown',e=>{if(!active||!ready||joy)return;e.preventDefault();pad.setPointerCapture(e.pointerId);steer(e);});
 pad.addEventListener('pointermove',e=>{if(joy?.id===e.pointerId)steer(e);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,e=>{if(joy?.id===e.pointerId)resetJoy();});
 canvas.tabIndex=0;
 canvas.addEventListener('pointerdown',e=>{if(!active||!ready||drag)return;drag=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!active||!ready||drag?.[0]!==e.pointerId)return;
   yaw-=(e.clientX-drag[1])*.0044;pitch=clamp(pitch+(e.clientY-drag[2])*.0044,-1.28,1.20);drag=[e.pointerId,e.clientX,e.clientY];look();
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(drag?.[0]===e.pointerId)drag=null;});
 return {start,stop,tick,jump,get active(){return active}};
}

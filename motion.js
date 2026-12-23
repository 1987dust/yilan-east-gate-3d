import {railCurve} from './walk/rail.js';
import {createTRA,TRA_CONSISTS,consistLength,carCenters,unitLength} from './walk/tra-trains.js';
import {createFreight,dailyFreightFrame,freightScenario} from './walk/freight.js';
import {southStopPlan,emuDoorCenters,emuPassengerFrame,emuConductorFrame,conductorCarIndex,CONDUCTOR_DOOR,SERVICE} from './walk/station-service.js';
import {createConductor} from './walk/tra-conductor.js';
import {skateHeight} from './skate-bowl.js';
/**
 * Non-measured animation of design activity. All times, speeds, people counts,
 * vehicle geometry and trajectories are illustrative, not traffic estimates.
 * Dynamic branches are explicitly marked for the CPU projection fallback.
 */
export function createMotion({T,scene,cat,onDeck,contour,market,marketGeometry,trackCurve,webgl=false}) {
  const root = new T.Group();
  root.name = 'Illustrative moving activity';
  root.userData.dynamic = true;
  scene.add(root);
  const trainSet = new T.Group(), streetSet = new T.Group(), designSet = new T.Group();
  const platformSet=new T.Group();platformSet.name='東側島式月台・候車與乘降旅客';platformSet.userData.platformLit=true;
  root.add(trainSet,streetSet,designSet,platformSet);

  const box = new T.BoxGeometry(1,1,1), head = new T.SphereGeometry(.5,8,6);
  const V=(x,y,z)=>new T.Vector3(x,y,z), frac=x=>x-Math.floor(x);
  const mat = c=>new T.MeshStandardMaterial({color:c,roughness:.76,metalness:.02});
  const palette=[0xe78d52,0x629f8e,0xe8c371,0x5e78a0,0xbb646d,0x6a8880,0xe5deb9,0x83809a].map(mat);
  const pants=[0x293941,0x3c4451,0x976851,0x36477c].map(mat);
  const skins=[0xdca785,0xcf9369,0xdab19c,0x9d7058].map(mat);
  const dark=mat(0x26333a);
  const mesh=(g,geo,m,s,x,y,z)=>{
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(...s);g.add(o);return o;
  };
  const cub=(g,m,w,h,l,x,y,z)=>mesh(g,box,m,[w,h,l],x,y,z);
  const rail=trackCurve??railCurve(T),trains=createTRA({T,parent:trainSet,curve:rail,webgl});
  const freight=createFreight({T,parent:trainSet,curve:rail,webgl});
  const ppLength=consistLength(TRA_CONSISTS[0]),limits=freightScenario(rail,ppLength);
  let passengerCab=false,service=null;
  function person(i,group,board=false){
    const g=new T.Group(), pelvis=new T.Group();g.add(pelvis);group.add(g);
    const pant=pants[i%pants.length], shirt=palette[i%palette.length], skin=skins[i%skins.length];
    const leg1=cub(pelvis,pant,.13,.72,.15,-.12,.39,0),leg2=cub(pelvis,pant,.13,.72,.15,.12,.39,0);
    cub(pelvis,shirt,.38,.56,.22,0,1.06,0);
    mesh(pelvis,head,skin,[.235,.285,.234],0,1.535,0);
    mesh(pelvis,head,dark,[.245,.132,.239],0,1.625,-.018);
    cub(pelvis,dark,.114,.095,.21,-.12,.072,.025);cub(pelvis,dark,.114,.095,.21,.12,.072,.025);
    const arm1=cub(pelvis,shirt,.095,.46,.11,-.248,1.03,0);
    const arm2=cub(pelvis,shirt,.095,.46,.11,.248,1.03,0);
    const size=.87+((i*5)%10)*.026;
    if(board){
      cub(g,dark,.265,.055,.91,0,.12,0);
      for(const z of [-.32,.32])cub(g,dark,.31,.095,.085,0,.054,z);
      pelvis.position.y=.12;
    }
    g.scale.setScalar(size);
    return {g,pelvis,leg1,leg2,arm1,arm2};
  }
  function glide(actor,x,y,z,dx,dz,phase,cycle=1){
    actor.g.position.set(x,y,z);actor.g.rotation.y=Math.atan2(dx,dz);
    actor.pelvis.position.y=.035*(1-Math.cos(phase*2))*cycle;
    const angle=.52*Math.sin(phase)*cycle;
    actor.leg1.rotation.x=angle;actor.leg2.rotation.x=-angle;
    actor.arm1.rotation.x=-angle*.68;actor.arm2.rotation.x=angle*.68;
  }
  const curve = new T.CatmullRomCurve3(cat.map(([x,z,y])=>V(x,y,z)),false,'centripetal');
  const catLen=curve.getLength();
  const walkers=Array.from({length:6},(_,i)=>person(i,designSet));
  const visitors=Array.from({length:14},(_,i)=>person(i+2,streetSet));
  const south=TRA_CONSISTS[1],doorOffsets=carCenters(south);
  const conductorIndex=conductorCarIndex(south.cars);
  const conductorDoor={offset:doorOffsets[conductorIndex],z:emuDoorCenters(conductorIndex,south.cars,unitLength(south,conductorIndex))[CONDUCTOR_DOOR]};
  const conductor=createConductor({T,parent:platformSet});
  const riders=[
    [4,1,'out',0,.80],[6,0,'out',.8,-.64],
    [4,1,'in',.15,.79],[6,0,'in',1.13,-.79],[7,1,'in',.76,.73],
    [3,0,'wait',0,1.70],[6,0,'wait',0,2.24],[8,1,'wait',0,-1.08]
  ].map(([i,n,kind,delay,drift],j)=>{
    const z=emuDoorCenters(i,south.cars,unitLength(south,i))[n];
    const actor=person(j+5,platformSet);
    if(j%3===0){const bag=cub(actor.g,dark,.18,.36,.28,-.27,.44,.14);bag.rotation.z=.12;}
    return {actor,profile:{offset:doorOffsets[i],z,kind,delay,drift}};
  });
  const skaters = Array.from({length:2},(_,i)=>person(i*3+4,designSet,true));
  const moveV=V(0,0,0), direct=V(0,0,0);
  // Street axes are simplified to the walkable shoulders of the stall rows,
  // avoiding the center tables. They are not intended as pedestrian simulation.
  function streetLine(i,t){
    const m=marketGeometry;
    if(i<8){
      const off=i%2?.75:-.75, s=132+t*77;
      const [x,z]=m.under(s,off),[xx,zz]=m.under(s+1,off);
      return [x,z,xx-x,zz-z];
    }
    const z=-122.35-t*52.65, off=i%2?-2.7:2.62;
    const [x,a]=m.hm(z,off),[xx,b]=m.hm(z-.15,off);
    return [x,a,xx-x,b-a];
  }

  let elapsed=0, last, trainEpoch=0;
  function tick(now,{active=true,night=false,design=true}={}){
    if(Number.isFinite(last)&&active)elapsed+=Math.max(0,Math.min(.15,(now-last)/1000));
    last=now;
    designSet.visible=design;
    if(passengerCab){
      service=null;trains.tick(0,design,night);freight.tick(null,design,night);
    }else{
      const F=dailyFreightFrame(rail,ppLength,(elapsed-trainEpoch)*1.55,limits.end);
      service=F.southService;
      trains.tick(0,design,night,{e500pp:F.express,emu3000:F.south},service);
      freight.tick(F.freight,design,night);
    }
    platformSet.visible=design;
    conductor.pose(emuConductorFrame(rail,conductorDoor.offset,conductorDoor.z,service?.elapsed??-1));
    for(const {actor,profile} of riders){
       const {p,heading,visible,moving}=emuPassengerFrame(rail,profile,service?.elapsed??-1);
       actor.g.visible=visible;
       if(visible)glide(actor,p[0],p[2]+.008,p[1],...heading,moving?elapsed*14:0,moving?1:0);
    }
    for(let i=0;i<walkers.length;i++){
      const o=walkers[i], phase=frac(.08+i*.155+elapsed*(1.05+(i%3)*.09)/(2*catLen));
      const way=phase<.5?1:-1, f=phase<.5?phase*2:(1-phase)*2;
      curve.getPointAt(f,moveV);curve.getTangentAt(f,direct);
      const side=way*.78;
      glide(o,moveV.x+direct.z*side,moveV.y,moveV.z-direct.x*side,direct.x*way,direct.z*way,elapsed*9+i);
    }
    for(let i=0;i<visitors.length;i++){
      const o=visitors[i];o.g.visible=night||i%3===0;
      if(!o.g.visible)continue;
      const travel=i<8?77:44, phase=frac(.023+i*.193+elapsed*(.59+(i%5)*.12)/(2*travel));
      const way=phase<.5?1:-1, f=phase<.5?phase*2:(1-phase)*2;
      const [x,z,dx,dz]=streetLine(i,f);
      glide(o,x,.14,z,dx*way,dz*way,elapsed*8+i);
    }
    for(let i=0;i<skaters.length;i++){
      const u=frac(.15+i*.51+elapsed/17), o=skaters[i];
      o.g.visible=u<.89;
      if(!o.g.visible)continue;
      const f=u/.89, entering=f<.72, U=entering?f/.72:(f-.72)/.28;
      const s=entering?100-37.1*(.3*U+.7*(1-(1-U)**1.7)):62.9+8.4*(U**1.54);
      const off=-1.55+(entering?-.48*Math.sin(U*3.2):1.02*Math.sin(U*2.2));
      const [x,z,y]=onDeck(s,off,skateHeight(s,off+1.55)+.065);
      const next=entering?s-.20:s+.20;
      const [a,b,h]=onDeck(next,off,skateHeight(next,off+1.55)+.065);
      o.g.position.set(x,y,z);o.g.rotation.y=Math.atan2(a-x,b-z);
      o.g.rotation.x=-Math.atan2(h-y,Math.hypot(a-x,b-z));
      o.g.rotation.z=.085*Math.sin(6.5*f+i*.5);
      o.pelvis.position.y=.103-.037*Math.cos(f*Math.PI*4);
      o.pelvis.rotation.y=.78;o.pelvis.rotation.x=.08;
      o.arm1.rotation.z=-.72;o.arm2.rotation.z=.68;o.leg1.rotation.x=-.17;o.leg2.rotation.x=.24;
    }
  }
  tick(0,{active:false});
  return {tick,group:root,freightLimits:limits,stationService:southStopPlan(rail),
    serviceStatus(){return service;},
    conductorDistance:southStopPlan(rail).head+conductorDoor.offset-conductorDoor.z,
    positionForBoarding(stationary=false,closeUp=false){passengerCab=false;const p=southStopPlan(rail);
      trainEpoch=elapsed-(p.arrive+(stationary?(closeUp?SERVICE.allReady-0.8:SERVICE.alight+2.6):closeUp?-1.8:-4.6))/1.55;},
    parkFreightCab(){passengerCab=false;trainEpoch=elapsed-limits.peek/1.55;},
    parkPassengerCab(){passengerCab=true;},
    resumeRail(){if(passengerCab){passengerCab=false;trainEpoch=elapsed;}},
    resetTrains(){passengerCab=false;trainEpoch=elapsed;}};
}

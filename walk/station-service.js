import {SAMPLE_TRACKS,stationRange,mainTrackPose,TRACK_TOP} from './rail.js';
import {EMU3000_BLEND} from './tra-cabs.js';

export const EMU3000_SERVICE_LENGTH=10*20.4+2*21.55;
export const PLATFORM_DOOR_SIDE=1; // local +X is east for a southbound car
export const DOOR_HALF=.52;
export const CONDUCTOR_FROM_NORTH=7;
export const CONDUCTOR_DOOR=1; // +local Z faces south on this southbound consist
export const conductorCarIndex=count=>count-CONDUCTOR_FROM_NORTH;
export const SERVICE={single:.65,singleReady:1.69,stepOut:1.88,onPlatform:4.43,
  allOpen:4.8,allReady:5.84,alight:6.10,board:11.65,closeOthers:19.25,
  othersClosed:20.40,stepIn:21.10,backAboard:23.48,closeOwn:24.05,ownClosed:25.20,depart:26.65};
export function emuDoorAmount(frame,i,n,count){
  if(!frame?.stopped)return 0;
  return i===conductorCarIndex(count)&&n===CONDUCTOR_DOOR?frame.ownOpen:frame.open;
}
const clip=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clip(x);return x*x*(3-2*x);};
const bounds=new WeakMap();
export function emuDoorCenters(i,count,length){
  const nose=length/2-.30,inner=nose-EMU3000_BLEND-1.78;
  return i===0?[-7.57,inner]:i===count-1?[-inner,7.57]:[-7.57,7.57];
}
export function southStopPlan(curve){
  if(bounds.has(curve))return bounds.get(curve);
  const {platformSouth,platformNorth}=stationRange(curve);
  const head=platformSouth+(platformNorth-platformSouth-EMU3000_SERVICE_LENGTH)/2;
  const initial=curve.getLength()+13, cruise=25, brakeDistance=103, brakeSeconds=2*brakeDistance/cruise;
  const brakeAt=(initial-head-brakeDistance)/cruise, arrive=brakeAt+brakeSeconds;
  const depart=arrive+SERVICE.depart, clear=depart+4+(head+EMU3000_SERVICE_LENGTH+30)/cruise;
  const plan={head,initial,cruise,brakeDistance,brakeSeconds,brakeAt,arrive,depart,clear};
  bounds.set(curve,plan);return plan;
}
export function southStopFrame(curve,t){
  const p=southStopPlan(curve),elapsed=t-p.arrive,brakeFrac=clip((t-p.brakeAt)/p.brakeSeconds);
  const driving=t-p.depart;
  let head;
  if(t<p.brakeAt)head=p.initial-t*p.cruise;
  else if(t<p.arrive)head=p.head+p.brakeDistance*(1-brakeFrac)**2;
  else if(t<=p.depart)head=p.head;
  else head=p.head-p.cruise*(driving-3.6*(1-Math.exp(-driving/3.6)));
  const ramp=(a,b)=>ease((elapsed-a)/(b-a));
  const open=ramp(SERVICE.allOpen,SERVICE.allReady)*(1-ramp(SERVICE.closeOthers,SERVICE.othersClosed));
  const ownOpen=ramp(SERVICE.single,SERVICE.singleReady)*(1-ramp(SERVICE.closeOwn,SERVICE.ownClosed));
  const phase=t<p.brakeAt?'approach':t<p.arrive?'brake':t>=p.depart?'depart':
    elapsed<SERVICE.stepOut?'single':elapsed<SERVICE.allOpen?'stepOut':elapsed<SERVICE.alight?'opening':
    elapsed<SERVICE.board?'alight':elapsed<SERVICE.closeOthers?'board':elapsed<SERVICE.stepIn?'closing':
    elapsed<SERVICE.closeOwn?'stepIn':elapsed<SERVICE.ownClosed?'closingOwn':'ready';
  return {head,open,ownOpen,elapsed,phase,stopped:t>=p.arrive&&t<=p.depart};
}
// A local position on the same east-side island for every model car. The along-track
// coordinate increases toward north, so a south-facing door's Z is subtracted.
export function platformDoorPose(curve,head,carOffset,localZ,east=1.44,height=1.05){
  const [x,z,y]=mainTrackPose(curve,head+carOffset-localZ,SAMPLE_TRACKS.southbound-east,TRACK_TOP+height);
  return [x,z,y];
}
export function emuPassengerFrame(curve,profile,elapsed){
  const {offset,z,kind,delay=0,drift=.65}=profile,head=southStopPlan(curve).head;
  let east=2.77,along=z+drift,localHeight=1.05,visible=true,moving=false,end=0;
  if(kind==='out'){
    const a=SERVICE.alight+delay,b=a+3.35;
    if(elapsed<a)visible=false;
    else{
      const u=ease((elapsed-a)/(b-a)),v=clip((elapsed-b)/4.4);
      east=.72+2.10*u+.42*v;along=z+drift*v*2.0;moving=elapsed<b+4.4;end=-1;
      localHeight=.99+.06*ease((east-1.06)/.70);
    }
  }else if(kind==='in'){
    const a=SERVICE.board+delay,b=a+4.1;
    if(elapsed>=b)visible=false;
    else if(elapsed>=a){
      const u=ease((elapsed-a)/(b-a));
      east=2.90-2.25*u;along=z+drift*(1-ease((elapsed-a)/2));
      localHeight=.99+.06*ease((east-1.03)/.69);moving=true;end=1;
    }
  }else{
    east=3.52;
  }
  const p=platformDoorPose(curve,head,offset,along,east,localHeight);
  const d=platformDoorPose(curve,head,offset,along,east+.36,localHeight);
  return {p,heading:end===-1?[d[0]-p[0],d[1]-p[1]]:[p[0]-d[0],p[1]-d[1]],visible,moving};
}


export function emuConductorFrame(curve,offset,z,elapsed){
  const {singleReady,stepOut,onPlatform,allOpen,allReady,closeOthers,othersClosed,
    stepIn,backAboard,closeOwn,ownClosed}=SERVICE;
  const head=southStopPlan(curve).head,at=(e,h=1.05)=>platformDoorPose(curve,head,offset,z,e,h);
  const out=ease((elapsed-stepOut)/(onPlatform-stepOut));
  const back=ease((elapsed-stepIn)/(backAboard-stepIn));
  const east=1.06+1.30*out-1.33*back;
  const moving=(elapsed>stepOut&&elapsed<onPlatform)||(elapsed>stepIn&&elapsed<backAboard);
  const h=1.044+.008*ease((east-1.46)/.32);
  const p=at(east,h),a=at(east+.36,h),d=[a[0]-p[0],a[1]-p[1]];
  const rotate=(x,z,q)=>[x*Math.cos(q)+z*Math.sin(q),z*Math.cos(q)-x*Math.sin(q)];
  // Step through the doorway, turn to watch the platform, then face and re-enter.
  const q=-Math.PI*.70*ease((elapsed-onPlatform)/.32)-Math.PI*.30*ease((elapsed-othersClosed)/.64);
  const heading=rotate(...d,q+Math.sin(elapsed*.95)*.17*ease((elapsed-allReady)/.55)*(1-ease((elapsed-closeOthers)/.35)));
  const press=(a,b)=>ease((elapsed-a+.34)/.33)*(1-ease((elapsed-b)/.42));
  const reach=Math.max(press(allOpen,allOpen+.26),press(closeOthers,closeOthers+.29),press(closeOwn,closeOwn+.23));
  return {p,heading,outward:d,reach,visible:elapsed>=singleReady-.21&&elapsed<=ownClosed-.38,
    moving,inside:east<1.44,step:elapsed<stepIn?(elapsed-stepOut)*8.1:(elapsed-stepIn)*8.65};
}

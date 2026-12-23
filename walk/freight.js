import {southStopFrame,southStopPlan} from './station-service.js';
import {makeTrainHeadlights} from './train-headlights.js';
import {r200Cab} from './r200.js';
import {TRACK_TOP,sampleRail,stationRange,trackOffset} from './rail.js';
// 30BH1000 and 3CK1500 class appearance: model-study approximations.
export const FREIGHT_UNITS=[['R201',20.01],...Array.from({length:4},()=>['30BH1000',10.15]),['3CK1500',7.04]];
export const FREIGHT_LENGTH=FREIGHT_UNITS.reduce((s,[,x])=>s+x,0);
export const FREIGHT_STAGES=['貨列進站','副正線停等','北上 E500 超越','快車全列清空・貨列出站'];
export function freightScenario(curve,ppLength){
 const {platformSouth,turnNorth}=stationRange(curve),stop=platformSouth+117;
 const expressT=17,speed=30,release=expressT+(turnNorth+ppLength+21)/speed;
 const length=curve.getLength();
 const end=Math.ceil(Math.max(release+(length+FREIGHT_LENGTH-stop+21)/17+2,
                            expressT+(length+ppLength+18)/speed,
                            southStopPlan(curve).clear));
 return {stop,expressT,speed,release,peek:expressT+(stop-9)/speed,end,turnNorth};
}
export function freightFrame(curve,ppLength,elapsed){
 const {stop,expressT,speed,release,turnNorth}=freightScenario(curve,ppLength),t=Math.max(0,elapsed);
 const u=Math.min(1,t/16),dep=Math.max(0,t-release);
 const freight=t<16?10+(stop-10)*(2*u-u*u):stop+17*(dep-2*(1-Math.exp(-dep/2)));
 const express=(t-expressT)*speed;
 const southService=southStopFrame(curve,t);
 return {freight,express,south:southService.head,southService,
   stage:t<16?0:t>=release?3:express<stop-FREIGHT_LENGTH-13?1:2};
}
export function dailyFreightFrame(curve,ppLength,elapsed,cycle=freightScenario(curve,ppLength).end){
 const t=((elapsed%cycle)+cycle)%cycle;
 return {...freightFrame(curve,ppLength,t),time:t};
}
export function freightTrackPose(curve,s){
 const at=q=>sampleRail(curve,q,trackOffset(curve,q,'westBay'),TRACK_TOP);
 const p=at(s),a=at(s-.22),b=at(s+.22);
 p[3]=Math.atan2(b[0]-a[0],b[1]-a[1]);return p;
}
export function createFreight({T,parent,curve,webgl}){
 const root=new T.Group();root.name='R201＋4 輛裝石料的石斗車＋篷守車';root.visible=false;parent.add(root);
 const M=(color,emissive=0)=>new T.MeshStandardMaterial({color,emissive,roughness:.66,side:T.DoubleSide});
 const white=M(0xeeefed),silver=M(0xc6c8c7),navy=M(0x263b52),dark=M(0x222629),steel=M(0x636b6b),edge=M(0x34383a),black=M(0x292d30),
 glass=M(0x465c69),grille=M(0x535b5c),yellow=M(0xe8a826),red=M(0xaf342f),tail=M(0xe93832,0xa01612),head=M(0xfff3d4,0xfedda1),hose=M(0x6e7d88),
 rock=[0x77756e,0x9c9990,0xbbb8ad,0x8b8b82,0x5f6159].map(v=>M(v));
 const box=new T.BoxGeometry(1,1,1),wheel=new T.CylinderGeometry(.423,.423,.155,9).rotateZ(Math.PI/2),ball=new T.IcosahedronGeometry(1,0),lens=new T.CylinderGeometry(1,1,1,14).rotateX(Math.PI/2);
 const P=(x,y,z)=>[x,y,z];
 function label(g,txt,w,h,x,y,z,rot,bg='#27323b',fg='#e8e7e0'){
   if(typeof document==='undefined')return;
   const c=document.createElement('canvas');c.width=512;c.height=128;
   const k=c.getContext('2d');k.fillStyle=bg;k.fillRect(0,0,512,128);k.fillStyle=fg;
   k.textAlign='center';k.textBaseline='middle';k.font='bold 72px sans-serif';k.fillText(txt,256,68,475);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
   const m=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});m.userData.cpuSign=c;
   const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=rot;g.add(o);
 }
 let dist=0;
 const units=FREIGHT_UNITS.map(([kind,L],i)=>{
    const g=new T.Group();root.add(g);g.name=i===0?'R201 柴電機車':i===5?'3CK1500 篷守車':'石斗車 '+i+'・裝載石料';g.userData.kind=kind;
    const offset=dist+L/2;dist+=L;
    const D=new Map();
    const tri=(m,...args)=>{if(!D.has(m))D.set(m,[]);D.get(m).push(...args.flat())};
    const q=(m,a,b,c,d)=>{tri(m,a,b,c);tri(m,a,c,d)};
    const shape=(m,geo,w,h,l,x,y,z,rot=0)=>{
      const p=geo.attributes.position,a=geo.index?.array,n=a?.length??p.count,c=Math.cos(rot),s=Math.sin(rot);
      for(let j=0;j<n;j+=3)tri(m,...[j,j+1,j+2].map(n=>{const k=a?a[n]:n,X=w*p.getX(k),Z=l*p.getZ(k);return [x+c*X+s*Z,y+h*p.getY(k),z-s*X+c*Z]}));
    };
    const b=(m,w,h,l,x,y,z)=>shape(m,box,w,h,l,x,y,z);
    function wheels(zlist,loco=false){
      for(const z of zlist){
        b(dark,1.69,.33,loco?4.05:2.14,0,.53,z);
        for(const a of kind==='3CK1500'?[0]:loco?[-1.63,0,1.63]:[-.72,.72])for(const x of [-.534,.534]){
           shape(steel,wheel,1,1,1,x,.423,z+a);
           b(edge,.23,.29,.24,Math.sign(x)*.80,.48,z+a);
        }
      }
    }
    const h=L/2-.23;
    b(dark,.53,.22,.39,0,.86,h+.10);b(dark,.53,.22,.39,0,.86,-h-.10);
    let beams;
    if(i===0){
      r200Cab({T,g,h,lights:head});
      for(const s of [-1,1]){
        for(const z of [-7.18,7.18]){
           b(navy,.052,.72,.92,s*1.436,2.958,z);
           b(glass,.065,.54,.76,s*1.463,2.968,z);
        }
        for(let j=0;j<45;j++)b(navy,.037,.445,.354,s*1.437,1.12,(j-22)*.354);
        for(const [z,l,ht] of [[-4.47,1.57,.94],[-2.69,1.64,.94],[.76,1.31,.64],[3.21,2.12,1.012]]){
           b(navy,.034,ht+.092,l+.087,s*1.432,2.71,z);
           for(let j=0;j<13;j++){
             const y=2.71+(j-6)*ht/14;
             b(grille,.039,.028,l,s*1.457,y,z);
           }
        }
        for(const z of [-5.54,-1.73,1.89,4.37]){
          b(steel,.020,1.31,.018,s*1.44,1.89,z);
          b(navy,.020,.045,.138,s*1.457,2.17,z+.22);
        }
        label(g,'R201',.81,.247,s*1.478,1.95,s*4.78,s*Math.PI/2,'#eeefed','#263b52');
      }
      for(const z of [-6.55,0,6.55])b(z===0?steel:silver,1.62,.16,z===0?6.65:2.92,0,3.882,z);
      for(const z of [-1.37,1.28]){b(dark,.79,.17,.68,0,4.005,z);b(steel,.61,.08,.506,0,4.10,z);}
      b(dark,1.94,.46,5.8,0,.71,0);wheels([-6.46,6.46],true);
      beams=makeTrainHeadlights(T,{webgl,z:h-.16,y:1.82,spread:1.06,reach:32});g.add(beams);
    }else if(i<5){
      const top=2.76,lo=1.15,n=20,z0=-h+.52,z1=h-.52;
      for(let j=0;j<n;j++){
         const a=z0+(z1-z0)*j/n,c=z0+(z1-z0)*(j+1)/n;
         for(const s of [-1,1]){
           q(black,P(s*1.29,top,a),P(s*1.29,top,c),P(s*.58,lo,c),P(s*.58,lo,a));
           q(edge,P(s*1.253,top,a),P(s*1.253,top,c),P(s*.56,lo,c),P(s*.56,lo,a));
         }
      }
      for(const s of [-1,1]){
        q(black,P(-1.29,top,s*z1),P(1.29,top,s*z1),P(.58,lo,s*(z1-.76)),P(-.58,lo,s*(z1-.76)));
        b(edge,2.65,.092,.105,0,top,s*z1);
        b(dark,1.02,.24,1.62,0,1.09,s*1.5);
        b(edge,.094,.084,z1-z0,s*1.296,top,0);
        for(let j=0;j<6;j++){
           const z=(j-2.5)*1.42;
           q(edge,P(s*1.33,top-.08,z-.053),P(s*1.33,top-.08,z+.053),P(s*.621,lo+.12,z+.053),P(s*.621,lo+.12,z-.053));
        }
        label(g,'30BH',.84,.22,s*1.247,2.50,.46,s*Math.PI/2,'#292d30');
      }
      b(black,2.47,.25,L-.39,0,.91,0);wheels([-2.99,2.99]);
      // Irregular exposed heap with individually modeled stones above the lip.
      const H=(x,z)=>2.49+.48*Math.max(0,1-(x/1.25)**2-.29*(z/z1)**2)+.075*Math.sin(x*8+z*3+i);
      const pt=(j,k)=>{const x=(j/7-.5)*2.38,z=(k/21-.5)*2*(z1-.17);return [x,H(x,z),z]};
      for(let j=0;j<7;j++)for(let k=0;k<21;k++)q(rock[(j*13+k*7+i)%rock.length],pt(j,k),pt(j+1,k),pt(j+1,k+1),pt(j,k+1));
      for(let k=0;k<47;k++){
         const rand=(p)=>((Math.sin((k+13*i)*78.234+p*63.126)*37458.112)%1+1)%1;
         const x=(rand(1)-.5)*2.24,z=(rand(2)-.5)*(z1-z0-.48),r=.08+rand(3)*.14;
         shape(rock[(k+2*i)%rock.length],ball,r*1.35,r*.75,r,x,H(x,z)+.044,z,rand(4)*6.28);
      }
    }else{
      const sill=.95,top=3.11;
      for(let j=0;j<16;j++)b(black,2.47,top-sill,2*h/16,0,(sill+top)/2,h*(2*j/16-1)+h/16);
      const profile=(z)=>[[-1.26,3.11,z],[-.83,3.24,z],[-.4,3.30,z],[.4,3.30,z],[.83,3.24,z],[1.26,3.11,z]];
      const A=profile(-h),B=profile(h);
      for(let j=0;j<A.length-1;j++)q(edge,A[j],B[j],B[j+1],A[j+1]);
      for(const sign of [-1,1]){
        b(dark,.039,1.83,1.35,sign*1.243,1.97,0);
        for(const z of [-2.28,2.28]){
          b(steel,.056,.59,.66,sign*1.246,2.47,z);
          b(glass,.058,.51,.56,sign*1.277,2.47,z);
        }
        label(g,'3CK 1500',1.08,.225,sign*1.276,1.51,-1.60,sign*Math.PI/2,'#292d30');
        b(steel,.30,.14,1.15,sign*1.22,.83,0);
      }
      const e=-h-.016;
      for(let k=0;k<8;k++){
        const x=k*.142;
        for(const side of [-1,1]){
          q(yellow,P(side*x,1.08,e),P(side*(x+.086),1.08,e),P(side*(x+.166),2.05,e),P(side*(x+.080),2.05,e));
        }
      }
      b(glass,.58,.52,.05,0,2.59,e);
      for(const x of [-.83,.83]){
        shape(edge,lens,.135,.135,.06,x,2.38,e-.045);
        shape(tail,lens,.084,.084,.08,x,2.38,e-.087);
      }
      wheels([-2.07,2.07]);
    }
    for(const [m,arr] of D){
       const geom=new T.BufferGeometry();
       geom.setAttribute('position',new T.Float32BufferAttribute(arr,3));geom.computeVertexNormals();
       g.add(new T.Mesh(geom,m));
    }
    return {g,offset,L,beams};
 });
 const len=curve.getLength();
 function tick(head,design,night){
    root.visible=design&&head!=null;if(!root.visible)return;
    for(const {g,offset,L,beams} of units){
      const s=head-offset,show=s>=L/2&&s<=len-L/2;
      g.visible=show;if(beams)beams.visible=night&&show;if(!show)continue;
      const [x,z,y,yaw]=freightTrackPose(curve,s);
      g.position.set(x,y,z);g.rotation.y=yaw;
    }
 }
 return {tick,root};
}

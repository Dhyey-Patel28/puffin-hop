/* Game rules. No drawing and no browser calls in this file.
   Animals run on the level clock and never read the player's position. */
const clamp=(a,b,c)=>min(c,max(a,b)),len=Math.hypot,progress={}; // progress: outfit lookup used by the shared puffin art
const STEP=348,HOP=1.4085,APEX=120;
// Beasts: [kind,x,y,q]. q is where in its own cycle the animal is when a steady,
// unhurried run would reach it. Everything after that is up to the player.
const tracks=[
 {name:'First Light',env:'dawn',hint:'Turn out for stars. Cut back to land.',
  pads:[[[0,0,83]],[[0,348,91]],[[94,678,80]],[[-58,1040,85]],[[-103,1402,75],[91,1370,50]],[[56,1751,82]],[[118,2088,66],[-92,2109,56]],[[-49,2430,79]],[[0,2784,94]]],
  gems:[[0,166],[63,521],[99,811],[-39,1063],[-93,1285],[111,1308,3],[-35,1540],[52,1761],[123,1992],[-135,2092,3],[4,2260],[0,2650]]},
 {name:'Fin Alley',env:'sunset',hint:'Leap over low fins. Turn when they growl.',
  pads:[[[0,0,85]],[[0,348,92]],[[96,696,80],[-105,704,65]],[[18,1050,88]],[[-108,1380,77],[112,1386,63]],[[-66,1740,90]],[[53,2090,77]],[[100,2440,72],[-98,2423,60]],[[0,2784,95]]],
  gems:[[80,174],[-87,530,3],[98,626],[52,888],[8,1049],[113,1281,3],[-107,1461],[14,1566],[-41,1830],[26,1967],[115,2281],[-108,2389,3],[0,2637]],
  beasts:[['shark',0,174,.7],['shark',0,522,1.6],['shark',19,1218,1.6],['shark',-66,1566,.3],['shark',89,1914,1.6],['shark',36,2262,.4],['shark',-50,2610,1.6]]},
 {name:'Turtle Ferry',env:'lagoon',hint:'Land on a shell. Lean to steer your friend.',
  pads:[[[0,0,84]],[[0,348,88]],[[-60,696,62,1290]],[[0,2334,86]],[[88,2682,74],[-96,2676,58]],[[30,3030,62,860]],[[0,4238,95]]],
  gems:[[0,180],[-40,530],[-60,850],[92,1040],[120,1160,3],[-70,1390],[-112,1500,3],[10,1700],[96,1880],[30,2150],[-104,2560,3],[88,2560],[40,2860],[-40,3180],[-118,3330,3],[70,3560],[126,3690,3],[0,4030]],
  rocks:[[18,1050],[-118,1180],[34,1420],[128,1560],[-60,1710],[40,1890],[-140,1860],[50,3270],[-52,3480],[130,3470],[10,3700]]},
 {name:'Orca Sound',env:'rain',hint:'Bubbles mean an orca is coming up. Go around.',
  pads:[[[0,0,85]],[[0,348,90]],[[-84,696,74],[94,702,60]],[[20,1044,86]],[[104,1392,66],[-92,1386,70]],[[-12,1740,85]],[[82,2088,70],[-104,2094,58]],[[-40,2436,78]],[[0,2784,95]]],
  gems:[[0,150],[-92,520],[108,560,3],[10,870],[-60,1218],[-112,1290,3],[108,1270],[-88,1560],[-10,1830],[100,1930],[-116,1990,3],[-60,2260],[30,2420],[0,2650]],
  beasts:[['orca',-128,190,2.7],['orca',0,522,2.75],['orca',30,1218,.9],['orca',22,1566,2.75],['orca',30,1914,.7],['orca',34,2262,2.7],['orca',-108,2600,2.75]]},
 {name:'Ink Garden',env:'fog',hint:'A swelling octopus is about to spray.',
  pads:[[[0,0,82]],[[0,348,86]],[[70,690,70],[-96,704,60]],[[-50,1044,76]],[[60,1385,72]],[[-86,1740,70],[88,1746,58]],[[0,2088,80]],[[-72,2430,68],[90,2442,60]],[[0,2784,94]]],
  gems:[[0,170],[-106,560,3],[86,540],[-36,860],[-60,1060],[-104,1230,3],[74,1230],[-66,1560],[110,1650,3],[-92,1640],[-40,1910],[4,2180],[112,2330,3],[-76,2330],[0,2640]],
  beasts:[['octo',0,522,2.25],['octo',44,870,.6],['octo',0,1214,2.25],['octo',16,1566,2.3],['octo',58,1914,2.2],['octo',12,2262,2.3],['octo',-90,2610,2.2],['octo',92,2614,.5]]},
 {name:'Tidal Steps',env:'noon',hint:'Push for a long jump. Brake for a short one.',grid:true,
  pads:[[[0,0,82]],[[0,348,91]],[[40,788,81]],[[-45,1097,91]],[[-57,1295,88],[119,1400,48]],[[54,1730,83]],[[0,2176,83]],[[-94,2466,83],[95,2470,64]],[[0,2784,94]]],
  gems:[[0,150],[35,648],[111,806,3],[12,970],[-75,1272],[136,1350,3],[7,1553],[50,1792],[0,2085],[99,2428,3],[-94,2452],[0,2644]],
  cues:{1:'Reach farther',3:'Brake early',5:'Reach farther'}},
 {name:'Silver Strait',env:'night',hint:'Dots show where a swordfish will fly.',
  pads:[[[0,0,84]],[[0,348,90]],[[-90,694,72],[92,700,62]],[[0,1044,84]],[[96,1392,70],[-98,1386,60]],[[0,1740,84]],[[-70,2088,74]],[[84,2436,70],[-92,2430,58]],[[0,2784,95]]],
  gems:[[0,170],[-100,520],[106,600,3],[0,880],[90,1220],[-112,1300,3],[40,1570],[0,1770],[-96,1910],[106,1990,3],[80,2260],[-108,2340,3],[0,2620]],
  beasts:[['sword',1,174,.6],['sword',1,522,2.3],['sword',-1,870,2.3],['sword',-1,1218,2.35],['sword',1,1566,.7],['sword',1,1914,2.3],['sword',-1,2262,2.3],['sword',1,2602,1.68]]},
 {name:'Borrowed Ice',env:'snow',hint:'Three stars light the way home. Floes hold twice.',ring:true,
  pads:[[[0,0,51]],[[118,82,50]],[[118,238,50]],[[0,320,54]],[[-118,238,50]],[[-118,82,50]]],
  // Each star hangs over one crossing.
  gems:[[59,279,1,2,3],[0,62,1,0,3],[59,121,1,1,4]]}
];
const CYCLE={shark:2.4,orca:3.4,octo:3.2,sword:2.9};
let stage=0,peak=0,y=0,cam=0,player,air=[],beasts=[],rocks=[],hands=null,guide=false,reason='',clock=0,impact=null;
let lag=0,trip=null,ring=null,combo=0,bestCombo=0,perfects=0,closes=0,hopsMade=0,pops=[],ink=0,culprit=null,aimed=null,landing=null,kick=0,modeAge=0;
const brittle=f=>f.hits>0,broken=f=>!!f.busted,loc=f=>f.base;
const still=()=>({x:0,y:0,pointer:null});
let u=still();
function unstick(){u=still();hands=null;keys={}}
function pop(text,px,py,color='#ffed7c'){pops.push({text,x:px,y:py,age:0,color})}
function burst(px,py,n,col){for(let i=0;i<n;i++)effects.push({x:px,y:py,vx:Math.random()*240-120,vy:50+Math.random()*160,life:.4+Math.random()*.25,col})}

function stateOf(b,t){
 const q=(t+b.start)%CYCLE[b.kind];
 const span=(s,a,z)=>({s,p:(q-a)/(z-a)});
 if(b.kind==='shark'){
  if(q<.8)return {...span('fin',0,.8),x:b.x,top:35};
  if(q<1.4)return {...span('warn',.8,1.4),x:b.x,top:35};
  if(q<1.8){const v=span('strike',1.4,1.8);return {...v,x:b.x,top:35+95*sin(Math.PI*v.p)}}
  return {...span('dive',1.8,2.4),x:b.x,top:0}
 }
 if(b.kind==='orca'){
  if(q<1.5)return {...span('deep',0,1.5),x:b.x,z:0};
  if(q<2.3)return {...span('warn',1.5,2.3),x:b.x,z:0};
  if(q<3.2){const v=span('leap',2.3,3.2);return {...v,x:b.x,z:640*v.p*(1-v.p)}}
  return {...span('wash',3.2,3.4),x:b.x,z:0}
 }
 if(b.kind==='octo'){
  if(q<1.2)return {...span('rest',0,1.2),x:b.x};
  if(q<2)return {...span('swell',1.2,2),x:b.x};
  if(q<2.8)return {...span('spray',2,2.8),x:b.x};
  return {...span('tired',2.8,3.2),x:b.x}
 }
 // b.x is the direction of travel: 1 swims left to right.
 const from=-172*b.x;
 if(q<1.2)return {...span('wait',0,1.2),x:from,z:0};
 if(q<1.8)return {...span('warn',1.2,1.8),x:from,z:0};
 if(q<2.7){const v=span('leap',1.8,2.7);return {...v,x:from+344*b.x*v.p,z:20+300*v.p*(1-v.p)}}
 return {...span('gone',2.7,2.9),x:-from,z:0}
}
const inkSize=st=>30+48*min(1,st.p*3);
// Returns the gap to danger. Zero or less is a touch. Infinity means harmless.
function gapTo(b,st,px,py,pz){
 const d=len(px-st.x,py-b.y);
 if(b.kind==='shark')return st.top&&pz<=st.top?d-41:Infinity;
 if(b.kind==='orca')return st.s==='leap'&&st.p>.06&&st.p<.94?d-54:Infinity;
 if(b.kind==='sword')return st.s==='leap'?d-31:Infinity;
 return st.s==='spray'?d-inkSize(st):Infinity
}
const WHY={shark:'Shark · turn when it growls',orca:'Orca · bubbles mean go around',sword:'Swordfish · watch the dots'};

function next(){
 const level=currentLevel(),row=swim?course.find(f=>f.n===peak+1):level.pads[peak+1];if(!row)return;
 const reference=swim?row.target:level.grid?(peak+1)*STEP:row[0][1],span=reference-player.y;
 Object.assign(player,{span,elapsed:0,T:duration(span)});
 player.g=8*APEX/player.T**2;player.vz=player.g*player.T*.5;player.vy=span/player.T;phase=0
}
function setup(go=false,from=0){
 swim=null;const level=currentLevel();
 peak=x=y=lag=lean=phase=stars=clock=ink=combo=bestCombo=perfects=closes=hopsMade=kick=0;
 effects=[];pops=[];impact=culprit=aimed=landing=trip=ring=null;reason='';unstick();mode=go?'play':'ready';modeAge=0;
 course=level.pads.flatMap((arr,n)=>arr.map(([base,y,r,ride=0],j)=>({base,y,r,ride,n,i:2*n+j,hits:0,hitAt:-20,finish:!level.ring&&n===level.pads.length-1})));
 air=level.gems.map(([x,y,value=1,a,b],i)=>({x,y,i,value,a,b,got:false}));
 beasts=(level.beasts||[]).map(([kind,x,y,q],i)=>{const L=CYCLE[kind];return {kind,x,y,i,start:(((q-y/STEP*HOP)%L)+L)%L,was:'',near:Infinity,done:false}});
 rocks=(level.rocks||[]).map(([x,y],i)=>({x,y,i,near:Infinity,done:false}));
 x=clamp(from,1-course[0].r*.6,course[0].r*.6);
 player={x,y:0,vx:0,vy:0,z:0,time:0,elapsed:0,T:1};
 if(level.ring){ring={at:0,armed:true,pick:null,hold:0,open:false,jumps:0,route:[0]};course[0].hits=1;course[0].hitAt=time-9}
 else next();
 if(go)cue('launch',{q:'normal',x:0})
}
function lose(why,by=null){
 if(swim)endSwim();reason=why;culprit=by;mode='miss';modeAge=0;kick=1;combo=0;
 impact={x,y,age:0,hit:true,quality:'miss'};unstick();cue(by?'bite':'splash',{x})
}
function takeStars(){
 for(const a of air)if(a.a===undefined&&!a.got&&len(x-a.x,y-a.y)<43)collect(a)
}
function collect(a){
 a.got=true;stars+=a.value;if(swim)swim.points+=a.value*10*swim.multi;pop('+'+a.value,a.x,a.y+36);burst(a.x,a.y+20,a.value>1?16:9,'#ffde42');
 cue('star',{x:a.x,big:a.value>1,n:air.filter(v=>v.got).length})
}
function watchBeasts(){
 for(const b of beasts){
  const st=stateOf(b,clock);
  if(st.s!==b.was){
   const ahead=b.y-y;
   if(b.was&&ahead>-120&&ahead<640)cue(b.kind+'-'+st.s,{x:st.x,far:clamp(ahead/640,0,1)});
   if(st.s==='wash')kick=max(kick,abs(ahead)<420?.4:0);
   b.was=st.s
  }
  if(abs(b.y-y)>130)continue;
  const g=gapTo(b,st,x,y,player.z);
  if(b.kind==='octo'){
   if(g<=0&&ink<=.3){ink=1.7;cue('inked',{x});pop('Inked!',x,y+50,'#e9b8ff')}
   continue
  }
  if(g<=0){b.hitState=st;lose(WHY[b.kind],b);return}
  b.near=min(b.near,g);
  if(b.kind==='shark'&&st.top&&len(x-b.x,y-b.y)<36)b.over=true;
  if(!b.done&&y>b.y+48){
   b.done=true;
   if(b.over||b.near<24){closes++;if(swim)swim.points+=15*swim.multi;pop(b.over?'Over the top!':'Close call!',x,y+60,'#b8fff0');cue('close',{x})}
  }
 }
}
function touchdown(){
 // A braked hop may come back to the same floe. That is a legal way to wait.
 const reach=f=>len(x-f.base,(y-f.y)/.89);
 const f=course.filter(f=>f.n<=peak+1&&!f.gone).sort((a,b)=>reach(a)-a.r-reach(b)+b.r)[0];
 if(!f||reach(f)>f.r+8){
  const aim=course.filter(p=>p.n===peak+1).sort((a,b)=>reach(a)-reach(b))[0];aimed=aim;
  lose(abs(y-aim.y)>abs(x-aim.base)?y>aim.y?'Too far · brake earlier':'Too short · push forward':x<aim.base?'Left of the ice':'Right of the ice');return
 }
 const d=reach(f)/f.r,quality=d<.36?'perfect':d>.84?'edge':'normal';
 f.hits++;f.hitAt=time;peak=f.n;hopsMade++;player.z=0;phase=0;
 impact={x,y,age:0,quality};landing={quality,at:time,side:Math.sign(x-f.base)||1};
 if(quality==='perfect'){combo++;perfects++;bestCombo=max(bestCombo,combo);pop(combo>1?'Perfect ×'+combo:'Perfect',x,y+58,'#fff3a0')}
 else{combo=0;if(quality==='edge'){pop('Great save!',x,y+58,'#ffd0b0');kick=max(kick,.3)}}
 cue('land',{q:quality,x,n:combo,ride:!!f.ride});
 if(swim)swimLanding(quality);else if(f.finish){finish();return}
 if(f.ride){trip={f,age:0,vx:0,bank:0};return}
 next();cue('launch',{q:quality,x})
}
function finish(){
 mode='clear';modeAge=0;unstick();
 const old=records[stage]||{},now={stars:max(stars,old.stars||0),perfects:max(perfects,old.perfects||0)};
 if(ring)now.jumps=min(ring.jumps,old.jumps||99);
 records[stage]=now;remember();burst(x,y+30,34,'#ffde42');cue('win',{x})
}
function rideStep(dt){
 trip.age+=dt;player.time+=dt;clock=player.time;
 const want=u.pointer===null?u.x*235:clamp((u.pointer-x)*5,-235,235);
 trip.vx=want+(trip.vx-want)*Math.exp(-dt/.2);trip.bank=trip.vx/235;
 x=clamp(x+trip.vx*dt,-150,150);y+=218*(1+.28*u.y)*dt*min(1,.25+trip.age*1.6);
 player.x=x;player.y=y;player.vx=trip.vx;if(swim)swimProgress();
 for(const r of rocks){
  const g=len(x-r.x,y-r.y)-49;
  if(g<=0){lose('Rock · steer the turtle wider',r);return}
  r.near=min(r.near,g);
  if(!r.done&&y>r.y+50){r.done=true;if(r.near<13){closes++;if(swim)swim.points+=15*swim.multi;pop('Close call!',x,y+60,'#b8fff0');cue('close',{x})}}
 }
 const f=trip.f;
 if(y>=f.y+f.ride){
  y=player.y=f.y+f.ride;f.gone=true;f.leftAt=time;f.leftX=x;trip=null;cue('launch',{q:'perfect',x});next()
 }
}
/* Borrowed Ice: the puffin waits. Holding a direction picks a floe and leaps. */
const linked=(a,b)=>{const d=abs(a-b);return d===1||d===5||d===3};
const options=()=>course.filter(f=>linked(ring.at,f.n)&&!f.busted);
function choose(dx,dy){
 const from=course[ring.at],l=len(dx,dy);
 return options().map(f=>{const a=f.base-from.base,b=f.y-from.y,k=len(a,b);return {f,s:(a*dx+b*dy)/k/l-(k>200?.04:0)}}).filter(o=>o.s>.45).sort((a,b)=>b.s-a.s)[0]?.f||null
}
function leap(f){
 const from=course[ring.at],d=len(f.base-from.base,f.y-from.y);
 ring.fly={from,to:f,T:.72+d*.0016};player.elapsed=0;ring.jumps++;hopsMade++;ring.pick=null;ring.hold=0;
 if(from.hits>=2){from.busted=true;from.hitAt=time;cue('collapse',{x:from.base});burst(from.base,from.y,20,'#a9faff')}
 cue('launch',{q:'normal',x})
}
function ringStep(dt){
 player.time+=dt;clock=player.time;
 if(!ring.fly){
  phase=0;
  if(!options().length){ring.stuck=(ring.stuck||0)+dt;if(ring.stuck>.45)lose('Stranded · no ice left to reach');return}
  if(!u.x&&!u.y)ring.armed=true;
  if(ring.armed&&(u.x||u.y)){
   const f=choose(u.x,u.y);
   if(f!==ring.pick){ring.pick=f;ring.hold=0}else if(f&&(ring.hold+=dt)>.2)leap(f)
  }else ring.pick=null,ring.hold=0;
  return
 }
 const {from,to,T}=ring.fly;
 player.elapsed+=dt;const p=min(1,player.elapsed/T);phase=p;
 x=player.x=from.base+(to.base-from.base)*p;y=player.y=from.y+(to.y-from.y)*p;
 player.z=4*APEX*p*(1-p);player.vx=(to.base-from.base)/T;
 for(const a of air)if(!a.got&&((a.x-from.base)*(to.base-from.base)+(a.y-from.y)*(to.y-from.y))/((to.base-from.base)**2+(to.y-from.y)**2)<=p&&(a.a===from.n&&a.b===to.n||a.b===from.n&&a.a===to.n))collect(a);
 if(p<1)return;
 ring.fly=null;ring.armed=false;ring.at=to.n;ring.route.push(to.n);player.z=0;phase=0;to.hits++;to.hitAt=time;
 impact={x,y,age:0,quality:to.hits>1?'edge':'normal'};landing={quality:'normal',at:time,side:1};
 cue('land',{q:'normal',x,n:0});if(to.hits>1)cue('crack',{x});
 if(!ring.open&&stars===air.length){ring.open=true;course[3].finish=true;cue('open',{x:0})}
 if(ring.open&&to.n===3)finish()
}
function tick(dt){
 if(mode==='pause')return;
 time+=dt;modeAge+=dt;if(impact)impact.age+=dt;ink=max(0,ink-dt);kick*=Math.exp(-dt*6);
 for(const p of effects){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=dt*570}
 effects=effects.filter(p=>p.life>0);for(const p of pops)p.age+=dt;pops=pops.filter(p=>p.age<.95);
 if(mode!=='play')return;
 if(ring)ringStep(dt);
 else while(dt>1e-10&&mode==='play'){
  const last=y;
  if(trip){rideStep(dt);dt=0;if(mode!=='play')break}
  else{
   const h=min(player.T-player.elapsed,dt);
   airStep(player,u,h);dt-=h;clock=player.time;x=player.x;y=player.y;phase=player.elapsed/player.T;if(swim)swimProgress()
  }
  lag=clamp((lag+y-last)*Math.exp(-(1/120)*17),-19,19);
  takeStars();watchBeasts();if(mode!=='play')break;
  if(!trip&&phase>=1-1e-9)touchdown()
 }
 lean+=(clamp((trip?trip.vx:player.vx)/245,-1,1)-lean)*min(1,.125)
}

/* Living Tides: scenery, animals, puffin, menus and input. */
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const M=[[0,4,7,11],[9,12,16,19],[5,9,12,16],[7,11,14,16]],D=[[9,12,16,19],[5,9,12,16],[0,4,7,12],[7,11,14,19]],Q=[[2,5,9,12],[7,10,14,17],[0,3,7,10],[5,8,12,15]];
const ENV={
 dawn:{name:'Sunrise',sea:.8,water:[0xf2b6a0,0x4f9fc4,0x17589a],tint:'#ffb26a22',key:0,chords:M,beat:.25,swell:.7},
 noon:{name:'Clear sky',sea:.8,water:[0x57d9cf,0x0d97bd,0x0b539a],key:2,chords:M,beat:.22,swell:.8,weather:'gulls'},
 sunset:{name:'Sunset',sea:.9,water:[0xf08a6b,0x8a5a9e,0x2b3a86],tint:'#ff7a3c1f',key:-3,chords:D,beat:.23,swell:1,drum:true},
 lagoon:{name:'Warm lagoon',sea:.7,water:[0x7ff0c0,0x17b3a6,0x0b6c8c],key:5,chords:M,beat:.2,swell:.6,weather:'gulls'},
 rain:{name:'Rain',sea:1.3,water:[0x7f9fb4,0x416f92,0x1d3f68],tint:'#1b345a26',key:-5,chords:Q,beat:.24,swell:1.7,weather:'rain',drum:true},
 fog:{name:'Sea fog',sea:.6,water:[0xb7d3d4,0x6ba3ae,0x2f6c86],key:-2,chords:Q,beat:.3,swell:.6,weather:'fog'},
 night:{name:'Northern lights',sea:.8,water:[0x2c5f8e,0x173a74,0x0c1c4c],tint:'#0a145040',key:-4,chords:D,beat:.27,swell:.8,weather:'aurora'},
 snow:{name:'Snowfall',sea:.6,water:[0xa9c6ea,0x5f8dc6,0x335a9c],key:0,chords:D,beat:.32,swell:.5,weather:'snow'}
};
const SAVE='puffin-living-tides';let records=[];
records=readSlot(SAVE)||[];
if(!Array.isArray(records))records=[];
function remember(){noteClear();writeSlot(SAVE,records,result.gain)}
let lane=0,sailed=5000,look=0,tone0=null,tones=null;
const sx=v=>W/2+v*S+(calm.matches?0:kick*sin(time*61)*7*S);
const sy=v=>H*.766+lag*S-(v-cam)*S+(calm.matches?0:kick*cos(time*53)*6*S);
const swell=v=>calm.matches?0:sin(v*.0075+time*1.25)*3.4*seaMotion();
const mix=(a,b,t)=>[16,8,0].reduce((n,k)=>n|Math.round((a>>k&255)*(1-t)+(b>>k&255)*t)<<k,0);
const css=n=>'#'+n.toString(16).padStart(6,'0');
const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
function waterTone(){
 const goal=currentWeather().water;
 if(swim)return goal.map((v,i)=>mix(oldWeather().water[i],v,fadeSea()));
 if(!tones){tones=goal;tone0=goal}
 // Weather drifts from one level to the next while the puffin keeps moving.
 return mode==='play'||mode==='clear'?goal.map((v,i)=>mix(tone0[i],v,smooth(0,1.6,modeAge+(clock||0)))):goal
}

/* ---- pose timing: crouch, launch, tuck, open, reach ---- */
function kin(f){
 if(f<72){
  const p=f/72,turn=smooth(.1,.84,p);
  const open=smooth(.7,.93,p),up=1-smooth(.04,.2,p),tuck=smooth(.1,.26,p)*(1-open);
  return {p,a:calm.matches?.61:.61-tau*turn,f:-.55+1.35*up+1.25*open,w:1-.2*tuck,l:6*up-5*tuck+7*open,z:-2*up+4*open}
 }
 if(f<88){const v=(f-72)/16;return {p:.05,a:.61,f:.95*sin(tau*v),w:1.04,l:3*sin(tau*v+1),z:2}}
 if(f<104){const v=(f-88)/16;return {p:.05,a:.61,f:-.75+.22*sin(tau*v),w:.95,l:0,z:0}}
 const v=(f-104)/16;return {p:.57,a:-3.2,f:.35+.75*sin(tau*v),w:1,l:0,z:0}
}
calm.addEventListener('change',()=>{resetPoses();draw()});

/* ---- sky and weather ---- */
let mist=null;
function mistSprite(){
 if(mist)return mist;mist=document.createElement('canvas');mist.width=mist.height=256;const g=mist.getContext('2d');
 for(let i=0;i<14;i++){const a=60+rand(i)*136,b=80+rand(i+9)*96,r=34+rand(i+20)*36,d=g.createRadialGradient(a,b,0,a,b,r);d.addColorStop(0,'#ffffff42');d.addColorStop(1,'#ffffff00');g.fillStyle=d;g.fillRect(0,0,256,256)}
 return mist
}
function depths(){
 const env=currentWeather(),off=(sailed+cam)*S;
 // Broad swells travel slower than the camera and pass under the ice.
 for(let i=0;i<5;i++){
  const a=((off*.86+i*(H+260)/5+time*24*seaMotion())%(H+260))-130,k=.5+.5*sin(time*.5+i*2);
  c.beginPath();c.moveTo(-20,a);for(let j=0;j<=8;j++)c.lineTo(j*W/8,a+sin(j*1.1+i*2.2+time*.4)*17);
  for(let j=8;j>=0;j--)c.lineTo(j*W/8,a+34+26*k+sin(j*1.1+i*2.2+time*.4+.5)*22);
  c.closePath();c.fillStyle=i%2?'#ffffff12':'#00206014';c.fill()
 }
 // One large animal passes far below now and then.
 const pass=(time*.045+(swim?0:stage)*.31)%1.6;
 if(pass<1){c.save();c.globalAlpha=.13*sin(Math.PI*pass);at(W*(1.25-1.5*pass),H*(.25+.3*rand((swim?0:stage)+3)),S*1.7,.25);
  shape('M-90 0 Q-60 -34 20 -26 Q70 -20 96 -4 L128 -26 Q122 0 128 24 L96 6 Q60 26 10 24 Q-60 26 -90 0Z M-10 20 L14 56 L30 20Z','#001c4a');c.restore();c.restore()}
}
function weatherUnder(env,alpha){
 const w=env.weather;
 if(w==='gulls')for(let i=0;i<3;i++){
  const p=(time*.07+i*.37)%1.5;if(p>1.1)continue;
  at(W*(-.1+1.15*p),H*(.18+.24*i+.12*sin(p*4+i)),S*.9,-.35);const f=sin(time*5+i*2)*7;
  shape(`M-34 ${-f} Q-14 -13 0 0 Q14 -13 34 ${-f} Q14 -3 0 9 Q-14 -3 -34 ${-f}Z`,'#02306030');c.restore()
 }
 if(w==='rain')for(let i=0;i<26;i++){
  const t=(time*1.5+rand(i))%1,n=Math.floor(time*1.5+rand(i));
  c.globalAlpha=alpha*(1-t)*.6;oval(rand(i*3+n)*W,rand(i*7+n*1.7)*H,3+t*15,2+t*9,null,'#d9f3ff',1.5)
 }
 c.globalAlpha=1
}
function weatherOver(env,alpha){
 const w=env.weather;
 if(w==='aurora'){
  for(let j=0;j<3;j++){
   const g=c.createLinearGradient(0,0,0,H*(.19+.05*j));g.addColorStop(0,['#4dffb800','#7a8cff00','#ff8ae800'][j]);g.addColorStop(.35,['#4dffb83d','#7a8cff38','#ff8ae829'][j]);g.addColorStop(1,'#4dffb800');
   c.fillStyle=g;c.beginPath();c.moveTo(0,0);for(let i=0;i<=12;i++)c.lineTo(i*W/12,20+H*(.23+.05*j)+sin(i*.7+time*(.35+j*.11)+j*2)*46);c.lineTo(W,0);c.closePath();c.fill()
  }
 }
 if(w==='rain'){c.strokeStyle='#dff4ff66';c.lineWidth=1.7;c.beginPath();for(let i=0;i<70;i++){const t=(time*1.9+rand(i))%1,a=rand(i*5)*(W+90)-20-t*60,b=t*(H+70)-50;c.moveTo(a,b);c.lineTo(a-7,b+28)}c.stroke()}
 if(w==='snow')for(let i=0;i<60;i++){const t=(time*(.07+.06*rand(i))+rand(i+4))%1;c.globalAlpha=alpha*.85;oval((rand(i*3)*W+sin(time*.8+i)*22)%W,t*(H+20)-10,1.4+2.6*rand(i+8),1.4+2.6*rand(i+8),white)}
 if(w==='fog'){const m=mistSprite();for(let i=0;i<9;i++){const s=(330+190*rand(i))*S,a=((rand(i*3)*(W+s)+time*(7+9*rand(i)))%(W+s))-s,b=((rand(i+5)*(H+s)+(sailed+cam)*S*.55)%(H+s))-s;c.globalAlpha=alpha*.62;c.drawImage(m,a,b,s*1.5,s)}}
 c.globalAlpha=1
}

/* ---- animals ---- */
function warning(st,r){
 const p=st.p;oval(0,4,r*(.7+.4*p),r*.62*(.7+.4*p),'#fc414038','#ff8a73',3);
 label('!',0,-r-22,34+(calm.matches?0:sin(time*24)*3),'#ffe56a','#ae1c3a',6,'Lucky')
}
function spray(seed,p,n,reach,lift){
 for(let i=0;i<n;i++){const a=rand(seed*31+i)*tau,v=.45+.55*rand(i*7+seed),d=18+reach*p*v,z=4*p*(1-p)*lift*v;
  c.globalAlpha=(1-p)**.8;oval(cos(a)*d,sin(a)*d*.7-z,2+4*rand(i+3)*(1+z/lift),2+5*rand(i+3)*(1+z/lift),i%4?'#f2feff':'#8fe6ff')}
 c.globalAlpha=1
}
function ringWave(p,r){c.globalAlpha=(1-p)*.9;for(let j=0;j<3;j++)oval(0,4,20+p*r+j*11,(20+p*r+j*11)*.62,null,'#dffbff',3-j*.7);c.globalAlpha=1}
function drawBeast(b,front){
 const st=mode==='miss'&&b===culprit?b.hitState:stateOf(b,clock);
 const high=b.kind==='orca'&&st.s==='leap'||b.kind==='sword'&&st.s==='leap';
 if(front!==(high&&b.y<y+18))return;
 const py=sy(b.y);if(py<-230*S||py>H+230*S)return;
 at(sx(st.x),py,S);const t=time+b.i*1.7,p=st.p;
 if(b.kind==='shark'){
  oval(0,6,45,21,'#073d6f77');
  if(st.s==='warn')warning(st,58);
  if(st.s==='fin'||st.s==='warn'){
   // The fin cruises, then stiffens and drops as the shark coils.
   const w=st.s==='warn';at(w?(calm.matches?0:sin(time*46)*1.6):sin(t*2.1)*7,w?p*7:0,1,w?0:.17*cos(t*2.1));
   shape('M-27 10 Q-10 -28 19 -38 Q12 -8 30 10 Z',grad(-40,10,'#84abd9','#2d588b'),navy,3);c.restore()
  }else if(st.s==='strike'){const h=sin(Math.PI*p);at(0,-h*58,.62+h*.72,-.16+.32*p);shark(false,p<.5?1:1-p);c.restore();spray(b.i,p,20,60,60)}
  else{c.globalAlpha=.3*(1-p);at(0,8+p*16,.8-.2*p);shark(false,0);c.restore();c.globalAlpha=1;ringWave(p,58)}
  froth(b.i,35,8,st.s==='fin'?.45:.9)
 }
 if(b.kind==='orca'){
  if(st.s==='deep'){c.globalAlpha=.1+.2*p;at(sin(t*.9)*26*(1-p),16-12*p,.62+.18*p,.2*sin(t*.9));shark(true,0);c.restore();c.globalAlpha=1}
  if(st.s==='warn'){
   c.globalAlpha=.3+.35*p;at(0,6,.8+.15*p);shark(true,0);c.restore();c.globalAlpha=1;warning(st,64);
   for(let i=0;i<16;i++){const q=(time*1.5+rand(i))%1;oval((rand(i*3)-.5)*92,20-q*36,(2+5*rand(i))*(1-q*.4),(2+5*rand(i))*(1-q*.4),'#e8fdff88','#fff',1)}
  }
  if(st.s==='leap'){
   // It rises toward the camera, hangs, rolls and falls away from it.
   const h=4*p*(1-p);oval(0,8,44*(1-.3*h),20*(1-.3*h),'#032a5270');
   if(p<.55)spray(b.i,p/.55,34,105,95);
   at(sin(p*Math.PI)*8,-h*74,.74+h*.74,-.5+p);shark(true,p<.62?.9:.15);
   for(let i=0;i<7;i++){const q=(time*1.7+rand(i))%1;c.globalAlpha=1-q;oval((rand(i*5)-.5)*70,34+q*42,3,5,'#e6fcff')}c.globalAlpha=1;c.restore()
  }
  if(st.s==='wash'){ringWave(p,130);spray(b.i+4,p*.6,38,140,120)}
 }
 if(b.kind==='octo'){
  const big=st.s==='swell'?p:st.s==='spray'?1-smooth(0,.35,p):0,limp=st.s==='tired'?sin(p*Math.PI):0;
  if(st.s==='spray'){const r=inkSize(st);c.globalAlpha=.86*(1-smooth(.55,1,p));for(let i=0;i<13;i++){const a=i*tau/13+b.i,q=.55+.45*rand(i);oval(cos(a)*r*q*.72,sin(a)*r*q*.66,r*.36*q+6,r*.33*q+5,i%3?'#1c1038':'#3a1f5e')}c.globalAlpha=1}
  if(st.s==='swell')warning(st,66);
  oval(0,14,36,22,'#00376855');
  at(0,sin(t*2.3)*3+limp*13,1);c.scale(1+.36*big+.1*limp,1+.3*big-.22*limp);octo(st.s==='spray'?1.4:big*.6,b.i);
  if(big>.3)for(const j of [-1,1])oval(j*27,6,10*big,9*big,'#ff9fdc','#36195c',2);
  c.restore();froth(b.i,37,20,.5)
 }
 if(b.kind==='sword'){
  if(st.s==='wait'||st.s==='warn'){
   const v=st.s==='warn'?1:.4;for(let i=0;i<6;i++){const q=(time*1.2+rand(i+b.i))%1;c.globalAlpha=(1-q)*v;oval(b.x*(10+rand(i)*26),-q*22,3+3*rand(i),3+3*rand(i),'#dffaff66',white,1.4)}
   c.globalAlpha=.3+.5*v;at(b.x*6,5,.8,0);c.scale(-b.x,1);sword(t,0);c.restore();c.globalAlpha=1
  }
  if(st.s==='warn')for(let i=1;i<13;i++){
   const q=i/13;if(q>p*1.5)continue;c.globalAlpha=.95-.35*q;oval(b.x*344*q,-(20+300*q*(1-q))*.55,4.5,4.5,'#ff8d76',white,1.6)
  }
  if(st.s==='leap'){
   const slope=(300*(1-2*p)*.55)/344;oval(0,6,25,8,'#03204a66');
   at(0,-st.z*.55,1.2+.3*sin(Math.PI*p),0);c.scale(-b.x,1);c.rotate(slope*.9);sword(t*1.8,sin(Math.PI*p));c.restore();
   for(let i=0;i<9;i++){const q=(i/9+time*2)%1;c.globalAlpha=(1-q)*.8;oval(-b.x*(18+q*56),-st.z*.55+q*22+sin(i*3)*6,3*(1-q)+1,3*(1-q)+1,'#d8faff')}
   c.globalAlpha=1;
   if(p<.3){c.translate(-b.x*344*p,0);spray(b.i,p/.3,14,40,36)}
  }
  if(st.s==='gone'){ringWave(p,44);spray(b.i+2,p,12,38,30)}
 }
 c.globalAlpha=1;c.restore();
 if(mode==='miss'&&b===culprit){at(sx(st.x),py,S);oval(0,-10,72+(calm.matches?0:sin(time*7)*4),58+(calm.matches?0:sin(time*7)*4),null,'#ffe56a',4);c.restore()}
}
function drawRock(r){
 const py=sy(r.y)+swell(r.y)*S;if(py<-90*S||py>H+90*S)return;
 at(sx(r.x),py,S);oval(0,10,44,27,'#04346a66');
 path([[-38,8],[-26,-20],[-6,-52],[10,-46],[26,-14],[39,9],[12,24],[-18,22],[-38,8]],grad(-52,24,'#e8fbff','#7fd4f3','#2c86c4'),navy,3);
 path([[-26,-20],[-6,-52],[-2,-12],[-14,18],[-38,8],[-26,-20]],'#ffffffb0');froth(r.i,38,20,.7);
 if(mode==='miss'&&r===culprit)oval(0,-8,62,52,null,'#ffe56a',4);c.restore()
}
function drawTurtle(f){
 if(f.gone){
  const t=time-f.leftAt;if(t>1.7)return;
  at(sx(f.leftX),sy(f.y+f.ride+t*24),S*1.22);c.globalAlpha=.9*(1-t/1.7);look=sin(t*4)*.6;turtle(true);c.restore();c.globalAlpha=1;return
 }
 const riding=trip?.f===f,px=riding?x:f.base,py=riding?y:f.y;
 const s=sy(py);if(s<-120*S||s>H+140*S)return;
 // Landing pushes the shell down, then it bobs back up.
 const age=riding?trip.age:0,dip=riding?Math.exp(-3*age)*cos(age*10):0;
 look+=((riding?trip.bank:clamp((x-f.base)/90,-1,1)*smooth(500,120,f.y-y))-look)*.12;
 at(sx(px),s+(sin(time*2.6)*3+dip*13)*S,S*(1.24-.1*dip),riding?trip.bank*.3:.05*sin(time*1.6));
 oval(0,8+dip*4,58,56,'#0b518966');turtle(riding);froth(f.i,46+dip*12,39,riding?.95:.5);c.restore();
 if(riding)for(let j=0;j<10;j++){const q=(j/10+time*1.1)%1,k=j%2?1:-1;c.globalAlpha=(1-q)*.75;oval(sx(px+k*(36+q*24)-trip.vx*q*.4),sy(py-q*120),(5+q*6)*S,(3+q*4)*S,'#eaffff');c.globalAlpha=1}
}
function drawPup(){
 // The stranded seal watches every hop, and barks when the flag wakes.
 const free=ring.open,p=mode==='clear'?smooth(.2,1.1,modeAge):0,px=0,py=160+p*104;
 at(sx(px),sy(py)+swell(160)*S-sin(Math.PI*p)*70*S,S);
 if(!p){oval(0,8,49,38,'#2c86c4');oval(0,0,48,36,'#f4fdff',white,3)}
 at(0,-7+(free?-abs(sin(time*7))*9:sin(time*2)*1.5),.92,clamp((x-px)/420,-.3,.3));seal();c.restore();
 if(!free&&(time%5)<1.1)label('?',34,-36,22,'#fff');c.restore()
}

/* ---- puffin ---- */
function puffin(){
 const ready=mode==='ready',end=mode==='clear'&&(!ring||modeAge>.1),rest=ring&&!ring.fly&&!end&&!ready;
 const h=clamp(player.z/APEX,0,1),stand=trip||rest;
 at(sx(x),sy(y)+(trip?sin(time*2.6)*3*S:0),S);
 oval(0,5,(trip?18:25)-6*h,(trip?12:17)-6*h,'rgba(1,24,58,'+(.44-h*.15)+')');
 const face=104+Math.floor(time*(end?22:9))%16,wob=!calm.matches&&landing&&landing.quality==='edge'?Math.exp(-(time-landing.at)*4.2):0;
 let f=ready||end?face:stand?88+Math.floor(time*9)%16:Math.min(71,Math.floor(phase*72));
 if(wob>.4&&phase<.12)f=72+Math.floor(time*30)%16;
 if(trip&&abs(trip.bank)>.75)f=72+Math.floor(time*24)%16;
 const hop=end?abs(sin(time*5.2))*15:ready?sin(time*3)*3:rest?-abs(sin(time*3.4))*3:0;
 c.translate(0,-14-player.z*.55-(end?hop:-hop)-(trip?6:0));
 c.rotate(lean*(trip?.5:.37)+wob*sin((time-landing?.at||0)*24)*.38);
 // A run of perfect landings earns an extra twist.
 if(combo>1&&!stand&&!end&&!ready&&!calm.matches)c.rotate(smooth(.2,.8,phase)*tau*(landing?.side||1));
 const k=ready?1.5:end?1.4:1.04+h*.36;c.scale(k,ready||end?-k:k);
 if(!calm.matches&&!ready&&!end&&impact&&!impact.hit&&impact.age<.19){const q=sin(impact.age/.19*Math.PI),n=impact.quality==='perfect'?1.25:1;c.scale(1+.2*q*n,1-.2*q*n)}
 else if(!calm.matches&&!stand&&!ready&&!end){const s=smooth(.0,.1,phase)*(1-smooth(.1,.34,phase))*.13+smooth(.88,1,phase)*.08;c.scale(1-s,1+s*1.2)}
 if(ring?.pick&&!ring.fly){const q=clamp(ring.hold/.2,0,1);c.scale(1+.14*q,1-.17*q)}
 c.drawImage(pose(f),-56,-56,112,112);c.restore();
 if(combo>1&&mode==='play')for(let i=0;i<8;i++){const q=(i/8+time*1.6)%1;c.globalAlpha=1-q;shine(sx(x+sin(i*4)*20-player.vx*q*.24),sy(y-q*88)-player.z*.4*S,(1-q)*12*S,i%2?'#fff3a0':'#a9fff0')}
 c.globalAlpha=1
}
function landFx(){
 if(!impact||impact.age>.6)return;
 const p=impact.age/.6,q=impact.quality,miss=impact.hit;
 at(sx(impact.x),sy(impact.y),S);
 if(q==='perfect'){c.globalAlpha=(1-p)*.95;oval(0,2,24+70*p,18+54*p,null,'#fff2a0',6*(1-p)+1);c.globalAlpha=1}
 const n=miss?34:q==='edge'?26:q==='perfect'?20:15;
 for(let i=0;i<n;i++){
  let a=i*tau/n;if(q==='edge')a=(landing?.side>0?0:Math.PI)+(rand(i)-.5)*2.1;
  const r=16+p*((miss?92:58)+rand(i)*34),z=(miss?120:44)*p*(1-p)*(1+rand(i+2));
  c.globalAlpha=(1-p)**1.1;oval(cos(a)*r,sin(a)*r*.8-z,3+3*rand(i+5),3+rand(i)*5,q==='edge'?'#9fe9ff':i%3?'#f3ffff':'#a5eeff')
 }
 c.globalAlpha=1;c.restore()
}

/* ---- the scene ---- */
function scene(){
 cam=ring?(160-.225*H/S)*(mode==='ready'?0:ring.arrive&&mode==='play'?smooth(0,.8,clock):1):y;
 sea();depths();coast();weatherPass(weatherUnder);lane=min(W/2,206*S);
 c.save();c.beginPath();c.rect(W/2-lane,0,lane*2,H);c.clip();
 buoy();
 for(const f of course){
  if(mode==='ready'&&f.n!==0)continue;
  if(f.ride){drawTurtle(f);continue}
  sheet(f);
  if(mode==='play'&&f.n===peak+1&&!ring&&!f.finish&&!f.hits)at(sx(f.base),sy(f.y)+swell(f.y)*S,S),oval(0,0,f.r*.36,f.r*.31,null,'#7cc4e8b0',2.5),c.restore();
  if(ring&&!f.busted&&mode!=='ready'){
   at(sx(f.base),sy(f.y)+swell(f.y)*S+f.r*S*1.18,S);for(let j=0;j<2;j++)oval(j*15-7.5,0,5.5,5.5,j<2-f.hits?'#ffe66a':'#29507c',navy,2);c.restore()
  }
 }
 c.restore();weatherPass(tintPass);c.save();c.beginPath();c.rect(W/2-lane,0,lane*2,H);c.clip();
 if(ring&&mode!=='ready'){
  drawPup();
  if(mode==='play'&&!ring.fly){
   for(const f of options()){at(sx(f.base),sy(f.y)+swell(f.y)*S,S);const on=f===ring.pick;oval(0,0,on?36:27,on?31:23,on?'#ffe66a66':null,on?'#ff9f1a':'#1aa79a',on?5:3);c.restore()}
  }
  if(!ring.open&&!course[3].busted){at(sx(0),sy(320)+swell(320)*S,S*.8);path([[-13,-4],[-9,-44],[9,-44],[13,-4]],'#9fb3c9',navy,3);path([[-12,-46],[0,-62],[12,-46]],'#6f88a6',navy,3);c.restore()}
 }
 if(mode!=='ready'){
  for(const r of rocks)drawRock(r);for(const b of beasts)drawBeast(b,false);
  for(const a of air){if(a.value===3)bonusStar(a);else gem(a);if(!swim&&!a.got&&(record9(stage)?.seen>>a.i&1)){at(sx(a.x)+15*S,sy(a.y)-5*S,.84*S);oval(0,0,11,11,navy);shapeCheck(0,0);c.restore()}}
 }
 if(guide&&mode==='play'&&!trip&&!ring){
  const s={...player};airStep(s,u,s.T-s.elapsed);
  oval(sx(s.x),sy(s.y),26*S,20*S,'#ffffff52',course.some(f=>f.n<=peak+1&&len(s.x-f.base,(s.y-f.y)/.89)<f.r+8)?'#00ae8f':'#ff3737',4)
 }
 landFx();
 if(mode==='miss'){
  if(aimed){c.setLineDash([7*S,8*S]);path([[sx(x),sy(y)],[sx(aimed.base),sy(aimed.y)]],null,'#fff',3*S);c.setLineDash([])}
  at(sx(x),sy(y),S);const q=min(1,modeAge*3);oval(0,0,26*q+6,20*q+4,'#d1133b88',white,3);label('×',0,0,34,white,'#902040',3);c.restore()
 }else {trailFX();puffin()}
 if(mode!=='ready')for(const b of beasts)drawBeast(b,true);
 for(const a of effects){c.globalAlpha=min(1,a.life*4);shine(sx(a.x),sy(a.y),a.life*18*S)}c.globalAlpha=1;
 c.restore();weatherPass(weatherOver);
 if(ink>0){c.save();c.globalAlpha=.9;splatter();c.restore()}
 if(W>lane*2+4)for(const j of [-1,1]){at(W/2,0);c.scale(j,1);const g=c.createLinearGradient(lane,0,W/2,0);g.addColorStop(0,'#06235700');g.addColorStop(1,'#04195099');c.fillStyle=g;c.fillRect(lane,0,W/2-lane,H);c.restore()}
 c.globalAlpha=1
}

function readInput(){
 const on=(a,b)=>+(!!keys[a]||!!keys[b]);u.x=on('ArrowRight','KeyD')-on('ArrowLeft','KeyA');if(!hands)u.y=on('ArrowUp','KeyW')-on('ArrowDown','KeyS')
}
function pointer(e){
 if(bridge?.blocked())return;
 tabId='';
 const r=cvs.getBoundingClientRect(),px=(e.clientX-r.left)*W/r.width,py=(e.clientY-r.top)*H/r.height,down=e.type==='pointerdown';
 const hit=buttons.find(b=>abs(b.x-px)<=b.w/2&&abs(b.y-py)<=b.h/2);hover=hit?.id||'';cvs.style.cursor=hit?'pointer':'default';
 if(down&&hit){e.preventDefault();cvs.setPointerCapture(e.pointerId);action(hit.id);return}
 if(down&&mode==='miss'){if(modeAge>.12)action('retry');return}
 if(mode!=='play')return;
 if(!ring&&tilting())return;
 if(ring){if(down&&!ring.fly){const f=options().filter(f=>len(sx(f.base)-px,sy(f.y)-py)<66*S).sort((a,b)=>len(sx(a.base)-px,sy(a.y)-py)-len(sx(b.base)-px,sy(b.y)-py))[0];if(f)leap(f)}return}
 if(down&&!hands){hands={id:e.pointerId,x:px,y:py};cvs.setPointerCapture(e.pointerId)}
 if(hands&&hands.id===e.pointerId){u.pointer=clamp((px-W/2)/S,-163,163);u.y=clamp((hands.y-py)/(H*.14),-1,1)}
}
cvs.onpointerdown=pointer;cvs.onpointermove=pointer;
// Pointer events already activate the menu. Suppress the extra touch click
// that otherwise lands on a newly mounted React button at the same position.
cvs.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
cvs.onlostpointercapture=e=>{if(hands&&hands.id===e.pointerId){hands=null;readInput()}};
addEventListener('keydown',e=>{
 if(bridge?.blocked()||e.target.closest?.('input,button'))return;
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 const arrow=e.code.startsWith('Arrow')||/^Key[WASD]$/.test(e.code);
 if(e.code==='KeyL'&&mode==='ready'&&!panel){action('swim');return}
 if(e.code==='Tab'&&buttons.length){
  e.preventDefault();const i=buttons.findIndex(b=>b.id===tabId);
  tabId=buttons[(i<0?(e.shiftKey?buttons.length-1:0):(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length)].id;
  draw();return
 }
 if(tabId&&['Enter','Space'].includes(e.code)){e.preventDefault();action(tabId);return}
 if(panel&&e.code==='Escape'){action('close');return}
 if(panel&&['Space','Enter'].includes(e.code)){e.preventDefault();action(panel==='outfits'?'equip':'close');return}
 if(arrow||['Space','Enter'].includes(e.code))e.preventDefault();
 if(/^Digit[1-8]$/.test(e.code)&&mode!=='play'){unlock();go(+e.code.at(-1)-1);draw();return}
 if(e.code==='Space'||e.code==='Enter')action(mode==='clear'?'continue':mode==='play'||mode==='pause'?'pause':mode==='miss'?'retry':'play');
 else if(e.code==='KeyP'||e.code==='Escape'){if(mode==='miss'||mode==='clear')action('home');else {paused();draw()}}
 else if(e.code==='KeyF')action('full');else if(e.code==='KeyR'&&mode!=='ready')action('retry');else if(e.code==='KeyM')action('sound');else if(e.code==='KeyN')action('tunes');else if(e.code==='KeyG')action('guide');
 else if(mode==='ready'&&!panel&&['ArrowLeft','ArrowRight'].includes(e.code))action(e.code==='ArrowLeft'?'prev':'next');
 else if(mode==='miss'&&arrow&&modeAge>.35)action('retry');
 if(mode==='play'&&arrow){keys[e.code]=true;u.pointer=null;readInput()}
});
addEventListener('keyup',e=>{keys[e.code]=false;readInput()});
addEventListener('blur',()=>{if(mode==='play'){paused();draw()}});
window.render_game_to_text=()=>JSON.stringify({panel,steer,tilt:tilting(),input:[u.x,u.y],aim:u.pointer,wardrobe:kits[wear].name,bank:wallet(),guide,muted,musicOn,stage,course:currentLevel().name,weather:currentWeather().name,endless:swim&&{seed:swim.seed,metres:swim.metres,score:swim.points,multiplier:swim.multi,top:swim.top,mark:swim.mark,best:swimBest},mode,stars,peak,clock,reason,coords:'x right, y forward, z up',x,y,z:player.z,phase,riding:!!trip,ink,combo,perfects,closes,ring:ring&&{at:ring.at,open:ring.open,jumps:ring.jumps,pick:ring.pick?.n??null,flying:!!ring.fly,hits:course.map(f=>f.hits)},buttons:buttons.map(b=>[b.id,b.x,b.y]),view:{W,H,S},audio:ac?.state||'off',heard:heard.slice(-12),pads:course.filter(f=>f.n>=peak&&f.n<=peak+2).map(f=>[f.n,f.base,f.y,f.r]),beasts:beasts.filter(b=>abs(b.y-y)<830).map(b=>{const s=stateOf(b,clock);return [b.kind,s.s,Math.round(s.x),b.y]})});
let last=performance.now(),acc=0;
function step(dt){tiltInput();acc+=dt;while(acc+1e-10>=1/120){tick(1/120);acc-=1/120}draw()}
window.advanceTime=ms=>{step(ms/1000);last=performance.now()};
function frame(now){step(clamp((now-last)/1000,0,.08));last=now;requestAnimationFrame(frame)}
readPrefs();stage=resumeCourse();setup();resize();addEventListener('resize',resize);requestAnimationFrame(frame);
Promise.all([document.fonts.load('36px Lucky'),document.fonts.load('32px Lilita')]).then(()=>{layers={};draw()});

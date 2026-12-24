/* All sound is synthesised here: ocean, a small generative score, and effects. */
let bus=null,noise=null,musicOn=true,beat=0,beatAt=0;
const NOTE=n=>220*2**(n/12);
function unlock(){
 try{
  if(!ac){
   ac=new AudioContext();const g=v=>{const n=ac.createGain();n.gain.value=v;return n};
   const press=ac.createDynamicsCompressor();press.threshold.value=-16;press.ratio.value=5;press.connect(ac.destination);
   bus={all:g(muted?0:.85),music:g(.3),fx:g(.8),sea:g(.0)};
   bus.all.connect(press);for(const k of ['music','fx','sea'])bus[k].connect(bus.all);
   const echo=ac.createDelay(1),fb=g(.32),wet=g(.28);echo.delayTime.value=.31;
   bus.music.connect(echo);echo.connect(fb);fb.connect(echo);echo.connect(wet);wet.connect(bus.all);
   const n=ac.sampleRate*3;noise=ac.createBuffer(1,n,ac.sampleRate);const d=noise.getChannelData(0);
   for(let i=0,b=0;i<n;i++){const w=Math.random()*2-1;b=.97*b+.03*w;d[i]=w*.35+b*2.4}
   for(let i=0;i<4000;i++){const k=i/4000;d[i]=d[i]*k+d[n-4000+i]*(1-k)}
   // Two slow swells, out of step, so the water never sounds looped.
   for(const [f,rate,pan] of [[420,.11,-.5],[760,.073,.5]]){
    const s=ac.createBufferSource(),lp=ac.createBiquadFilter(),v=g(.5),o=ac.createOscillator(),a=g(.33),p=ac.createStereoPanner();
    s.buffer=noise;s.loop=true;lp.type='lowpass';lp.frequency.value=f;o.frequency.value=rate;p.pan.value=pan;
    o.connect(a);a.connect(v.gain);s.connect(lp);lp.connect(v);v.connect(p);p.connect(bus.sea);s.start(0,pan+1);o.start()
   }
   beatAt=ac.currentTime+.1;setInterval(score,60)
  }
  if(ac.state==='suspended')ac.resume()
 }catch{}
}
function voice(dest,pan,t){const v=ac.createGain(),p=ac.createStereoPanner();p.pan.value=clamp(pan,-.8,.8);v.connect(p);p.connect(dest);v.gain.setValueAtTime(.0001,t);return v}
function tone(f,d,{to=f,type='sine',v=.2,at=0,pan=0,rise=.008,dest=bus?.fx,vib=0,lp=0}={}){
 if(!ac||!bus)return;
 const t=ac.currentTime+at,o=ac.createOscillator(),g=voice(dest||bus.fx,pan,t);
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(max(20,to),t+d);
 if(vib){const l=ac.createOscillator(),a=ac.createGain();l.frequency.value=5.5;a.gain.value=vib;l.connect(a);a.connect(o.frequency);l.start(t);l.stop(t+d)}
 g.gain.linearRampToValueAtTime(v,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 if(lp){const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.value=lp;o.connect(q);q.connect(g)}else o.connect(g);
 o.start(t);o.stop(t+d+.02)
}
function hiss(d,{f=900,to=f,q=.8,v=.25,at=0,pan=0,type='bandpass',rise=.005,dest=bus?.fx}={}){
 if(!ac||!bus)return;
 const t=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=voice(dest||bus.fx,pan,t);
 s.buffer=noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(max(30,to),t+d);
 g.gain.linearRampToValueAtTime(v,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 s.connect(b);b.connect(g);s.start(t,Math.random()*2,d+.05)
}
const PENTA=[0,2,4,7,9,12,14,16,19,21,24];
let heard=[];
function cue(id,o={}){
 heard.push(id);if(heard.length>80)heard.shift();
 if(!ac||!bus)return;
 const pan=(o.x||0)/210,vol=1-.62*(o.far||0);
 switch(id){
 case 'record':for(const [i,n] of [12,16,19,24].entries())tone(NOTE(n),.45,{at:i*.095,v:.22,type:'triangle'});break;
 case 'launch':tone(o.q==='perfect'?330:270,.14,{to:o.q==='perfect'?760:560,type:'triangle',v:.1,pan});hiss(.13,{f:900,to:2400,v:.06,pan});break;
 case 'land':
  tone(150,.16,{to:62,v:.34,pan});hiss(.09,{f:1900,to:700,v:.3,pan});hiss(.13,{f:4200,to:2600,v:.1,at:.03,pan});
  if(o.ride){tone(196,.13,{to:150,type:'triangle',v:.25,pan});tone(330,.2,{to:470,v:.12,at:.12,pan})}
  if(o.q==='perfect'){const n=min(o.n,7);[0,4].forEach((k,i)=>tone(NOTE(12+PENTA[n]+k),.42,{v:.11,at:.02+i*.055,pan}));}
  if(o.q==='edge'){for(let i=0;i<4;i++)hiss(.045,{f:3300-i*420,v:.22,q:4,at:.03+i*.05+Math.random()*.02,pan});tone(310,.3,{to:200,type:'triangle',v:.09,at:.08,vib:28,pan})}
  break;
 case 'star':{const n=PENTA[(o.n||1)%8];tone(NOTE(24+n),.2,{type:'triangle',v:.13,pan});tone(NOTE(31+n),.34,{v:.11,at:.055,pan});if(o.big)[36,40,43].forEach((k,i)=>tone(NOTE(k),.32,{v:.07,at:.11+i*.055,pan}));break}
 case 'close':hiss(.32,{f:500,to:3200,q:1.6,v:.26,pan:-pan});tone(620,.2,{to:980,v:.08,at:.09,pan});break;
 case 'shark-warn':tone(68,.52,{to:92,type:'sawtooth',v:.3*vol,lp:420,vib:7,rise:.09,pan});break;
 case 'shark-strike':hiss(.32,{f:700,to:2100,v:.36*vol,pan});tone(120,.16,{to:52,type:'square',v:.16*vol,lp:500,at:.2,pan});break;
 case 'orca-warn':tone(420,.85,{to:880,v:.13*vol,vib:22,rise:.2,pan});for(let i=0;i<9;i++)tone(260+i*47,.07,{to:480+i*60,v:.06*vol,at:i*.083,pan});break;
 case 'orca-leap':hiss(.7,{f:300,to:2400,v:.46*vol,q:.5,rise:.05,pan});tone(700,.6,{to:300,v:.13*vol,vib:30,at:.08,pan});break;
 case 'orca-wash':tone(92,.5,{to:34,v:.5*vol,pan});hiss(.95,{f:1500,to:260,q:.4,v:.5*vol,pan});break;
 case 'octo-swell':tone(120,.75,{to:290,type:'triangle',v:.17*vol,vib:9,rise:.25,pan});break;
 case 'octo-spray':hiss(.4,{f:1500,to:240,q:1,v:.36*vol,pan});tone(260,.28,{to:75,type:'square',v:.09*vol,lp:700,pan});break;
 case 'inked':hiss(.3,{f:500,to:160,v:.4});tone(210,.5,{to:90,vib:16,v:.14});break;
 case 'sword-warn':for(const k of [0,.15,.3])tone(1180,.06,{to:1420,type:'triangle',v:.08*vol,at:k,pan});break;
 case 'sword-leap':hiss(.42,{f:2600,to:900,q:3,v:.32*vol,pan:pan*.5});break;
 case 'crack':for(let i=0;i<7;i++)hiss(.035,{f:1500+Math.random()*2600,q:6,v:.34,at:i*.04+Math.random()*.03,pan});break;
 case 'collapse':for(let i=0;i<6;i++)hiss(.06,{f:900+Math.random()*1600,q:5,v:.34,at:i*.045,pan});tone(110,.6,{to:38,v:.35,at:.12,pan});hiss(.6,{f:700,to:180,v:.3,at:.2,pan});break;
 case 'splash':tone(190,.3,{to:46,v:.36,pan});hiss(.75,{f:1700,to:320,q:.5,v:.5,pan});break;
 case 'bite':tone(170,.14,{to:58,type:'square',v:.24,lp:800,pan});hiss(.6,{f:1300,to:300,q:.5,v:.42,at:.05,pan});break;
 case 'open':[12,16,19,24].forEach((k,i)=>tone(NOTE(k),.6,{type:'triangle',v:.12,at:i*.09}));tone(480,.15,{to:620,type:'sawtooth',lp:1100,v:.12,at:.5});tone(470,.17,{to:640,type:'sawtooth',lp:1100,v:.12,at:.7});break;
 case 'win':[12,16,19,24,28].forEach((k,i)=>{tone(NOTE(k),.7,{type:'triangle',v:.14,at:i*.09});tone(NOTE(k+12),.5,{v:.06,at:i*.09+.03})});break;
 case 'tap':tone(520,.08,{to:760,type:'triangle',v:.1});break
 }
}
// Four chords per level, a plucked melody that varies by bar, and percussion on rides.
let barLevel;
function score(){
 if(!ac||ac.state!=='running')return;
 const now=ac.currentTime,quiet=mode==='pause'?.15:mode==='miss'?.35:mode==='ready'?.65:.95;
 bus.all.gain.setTargetAtTime(muted?0:.85,now,.03);bus.music.gain.setTargetAtTime(musicOn?quiet:0,now,.25);
 bus.sea.gain.setTargetAtTime((mode==='pause'?.12:.34)*currentWeather().sea,now,.6);
 if(beatAt<now-.4)beatAt=now+.05;
 while(beatAt<now+.16){
  if(beat%8===0||barLevel===undefined)barLevel=currentIndex();
  const env=ENV[tracks[barLevel].env];
  const at=beatAt-now,bar=Math.floor(beat/8),chord=env.chords[bar%4],s=beat%8,dest=bus.music,root=env.key+chord[0];
  if(s===0){
   for(const n of chord)tone(NOTE(env.key+n),env.beat*8.4,{v:.07,rise:env.beat*2,at,dest,pan:(n%5-2)*.2});
   tone(NOTE(root-12),env.beat*3.5,{type:'triangle',v:.24,at,dest})
  }
  if(s===5&&mode==='play')tone(NOTE(root-12),env.beat*1.6,{type:'triangle',v:.16,at,dest});
  const r=rand(bar%8*8+s+barLevel*91+3),wet=mode==='play'?.66:.36;
  if(r<wet){
   const n=chord[Math.floor(rand(bar%8*5+s*3+barLevel*17)*chord.length)]+(r<.2?24:12);
   tone(NOTE(env.key+n),.5,{type:'triangle',v:s%2?.09:.14,at,dest,pan:sin(beat*1.7)*.5});
   tone(NOTE(env.key+n+12),.16,{v:.05,at,dest})
  }
  if(mode==='play'&&(trip||env.drum)){
   if(s%2===1)hiss(.05,{type:'highpass',f:6000,v:.05,at,dest});
   if(s===0||s===3&&trip)tone(98,.14,{to:48,v:.3,at,dest})
  }
  if(env.weather==='rain'&&s%2===0)hiss(.05,{f:5200+rand(beat)*2400,q:5,v:.05,at,dest:bus.sea});
  beat++;beatAt+=env.beat
 }
}

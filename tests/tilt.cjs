// Checks tilt steering with Chrome's simulated motion sensor and an iPhone-style prompt.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),site=path.join(__dirname,'../public');
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'}),errors=[];
 const open=async({prompt,size={width:390,height:844},touch=true,sensor=true}={})=>{
  const ctx=await browser.newContext({viewport:size,hasTouch:touch,isMobile:touch}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
  if(prompt)await p.addInitScript(answer=>{window.asked=0;DeviceOrientationEvent.requestPermission=async()=>{window.asked++;if(!window.lifted)throw Error('needs a finger lift');return answer};addEventListener('pointerup',()=>{window.lifted=true;setTimeout(()=>window.lifted=false)},true);Object.defineProperty(navigator,'userActivation',{value:{isActive:false}})},prompt);
  await p.route('https://puffin.test/**',r=>{const f=new URL(r.request().url()).pathname;r.fulfill({path:site+(f==='/'?'/index.html':f)})});
  await p.goto('https://puffin.test/');await p.waitForFunction(()=>window.render_game_to_text&&JSON.parse(render_game_to_text()).buttons.length);
  const st=()=>p.evaluate(()=>JSON.parse(render_game_to_text()));
  // Hold the phone at an angle, with a little hand shake, like a real sensor stream.
  let hold=[45,0],on=sensor;const stream=(async()=>{while(on){await cdp.send('DeviceOrientation.setDeviceOrientationOverride',{alpha:0,beta:hold[0]+Math.random()*.6-.3,gamma:hold[1]+Math.random()*.6-.3}).catch(()=>on=false);await new Promise(r=>setTimeout(r,16))}})();
  const tap=async id=>{for(let i=0;i<40;i++){const s=await st(),b=s.buttons.find(v=>v[0]===id);if(b){const k=size.width/s.view.W;touch?await p.touchscreen.tap(b[1]*k,b[2]*k):await p.mouse.click(b[1]*k,b[2]*k);return}await p.waitForTimeout(50)}throw Error('no button '+id+' '+JSON.stringify((await st()).buttons))};
  const until=async f=>{for(let i=0;i<120;i++){const s=await st();if(f(s))return s;await p.waitForTimeout(50)}throw Error('timed out '+f+JSON.stringify(await st()).slice(0,300))};
  return {p,st,tap,until,tilt:(b,g)=>hold=[b,g],close:async()=>{on=false;await stream;await ctx.close()}}
 };
 const jobs={
  async steering(){
   const g=await open({prompt:'granted'});await g.tap('play');
   let s=await g.until(s=>s.panel==='steer');assert.equal(s.mode,'ready');
   if(process.env.SHOTS)await g.p.screenshot({path:path.join(process.env.SHOTS,'steer.png')});
   await g.tap('useTilt');s=await g.until(s=>s.mode==='play');assert.equal(s.tilt,true);
   await g.p.waitForTimeout(300);s=await g.st();assert.deepEqual(s.input.map(Math.abs),[0,0]);
   // Aim: 9 degrees is always the same spot, on either side, and holds still.
   g.tilt(45,12.8);await g.p.waitForTimeout(550);s=await g.st();assert(Math.abs(s.aim-59)<8&&Math.abs(s.x-s.aim)<6,'aims right '+s.aim+' at '+s.x);
   g.tilt(45,-12.8);await g.p.waitForTimeout(900);s=await g.st();assert(Math.abs(s.aim+59)<8&&(s.mode!=='play'||Math.abs(s.x-s.aim)<6),'reverses left '+s.aim+' at '+s.x);
   // Leaning well back hops on the spot instead of flying backwards.
   g.tilt(45,0);if((await g.st()).mode==='miss')await g.tap('retry');else{await g.tap('pause');await g.tap('retry')}await g.until(s=>s.mode==='play');
   g.tilt(75,0);await g.p.waitForTimeout(500);const spots=[];for(let i=0;i<20;i++){await g.p.waitForTimeout(100);s=await g.st();spots.push(s.y);assert.equal(s.mode,'play','safe on the spot')}
   assert(Math.max(...spots)-Math.min(...spots)<15,'hops on the spot '+spots);
   // Slide: the lean sets the speed.
   g.tilt(45,0);await g.tap('pause');await g.tap('steer');await g.tap('style');await g.tap('close');await g.tap('retry');await g.until(s=>s.mode==='play');await g.p.waitForTimeout(150);
   g.tilt(45,12.8); // a true 9 degree lean
   await g.p.waitForTimeout(300);s=await g.st();assert(s.input[0]>.1&&s.input[0]<.25,'small lean stays slow '+s.input);assert(s.x>1);
   g.tilt(45,-60);await g.p.waitForTimeout(350);s=await g.st();assert.equal(s.input[0],-1);
   g.tilt(18,0);await g.p.waitForTimeout(350);s=await g.st();assert(s.input[1]>.7,'lean away '+s.input);
   g.tilt(72,0);await g.p.waitForTimeout(350);s=await g.st();assert(s.input[1]<-.5,'lean back '+s.input);
   await g.until(s=>s.mode==='miss');await g.tap('retry');await g.until(s=>s.mode==='play');
   await g.tap('pause');await g.until(s=>s.mode==='pause');if(process.env.SHOTS)await g.p.screenshot({path:path.join(process.env.SHOTS,'pause.png')});
   await g.tap('steer');await g.until(s=>s.panel==='steer');await g.p.waitForTimeout(200);if(process.env.SHOTS)await g.p.screenshot({path:path.join(process.env.SHOTS,'steer2.png')});
   await g.tap('recentre');await g.tap('grip');await g.tap('close');s=await g.until(s=>!s.panel);assert.equal(s.mode,'pause');
   await g.tap('resume');await g.p.waitForTimeout(200);s=await g.st();assert.equal(s.mode,'play');assert(Math.abs(s.input[1])<.05,'resume re-centres '+s.input);
   await g.p.reload();await g.p.waitForFunction(()=>window.render_game_to_text&&JSON.parse(render_game_to_text()).buttons.length);s=await g.st();assert.equal(s.steer,'tilt');
   await g.tap('play');await g.until(s=>s.mode==='play'&&s.tilt);await g.close();return 'aim holds and reverses, safe hop on the spot, slide style, re-centre, retry, remembered after reload'
  },
  async refused(){
   const g=await open({prompt:'denied'});await g.tap('play');await g.until(s=>s.panel==='steer');await g.tap('useTilt');
   await g.p.waitForFunction(()=>window.asked>0);await g.p.waitForTimeout(200);let s=await g.st();assert.equal(s.panel,'steer');assert.equal(s.mode,'ready');
   await g.tap('useDrag');s=await g.until(s=>s.mode==='play');assert.equal(s.tilt,false);await g.close();return 'falls back to drag'
  },
  async noSensor(){
   const g=await open({sensor:false});await g.tap('play');await g.until(s=>s.panel==='steer');await g.tap('useTilt');await g.p.waitForTimeout(1700);
   let s=await g.st();assert.equal(s.mode,'ready');await g.tap('useDrag');await g.until(s=>s.mode==='play');await g.close();return 'falls back to drag'
  },
  async landscape(){
   const g=await open({size:{width:844,height:390}});await g.tap('swim');await g.until(s=>s.panel==='steer');if(process.env.SHOTS)await g.p.screenshot({path:path.join(process.env.SHOTS,'steer-wide.png')});
   await g.tap('useTilt');const s=await g.until(s=>s.mode==='play');assert(s.endless);await g.close();return 'Long Swim starts after the choice'
  },
  async axes(){
   // The same physical lean must steer the same way in every screen rotation.
   const g=await open();const r=await g.p.evaluate(async()=>{
    const src=await (await fetch('/tides.js')).text(),body=src.slice(src.indexOf('function readTilt('),src.indexOf('function keepAwake('));const out={};
    for(const angle of [0,90,270]){
     const f=new Function('screen','ev',`const {sin,cos,min,max,abs}=Math,clamp=(a,b,c)=>min(c,max(a,b));let aim=null,glide=false,player={span:348},lean3=null,level=null,tiltAt=0,u={},mode='play',ring=null,keys={},grip=1;const GRIPS=[0,['',28,25]],tilting=()=>true;${body};ev.forEach(e=>{lean3=null;readTilt(e)});tiltInput();return [u.pointer,u.y]`);
     // Phone upright at 45 degrees, then the screen's right edge dips 10 degrees.
     const poses={0:[{beta:45,gamma:0},{beta:45,gamma:14.2}],90:[{beta:0,gamma:-45},{beta:10,gamma:-45}],270:[{beta:0,gamma:45},{beta:-10,gamma:45}]};
     out[angle]=f({orientation:{angle}},poses[angle])
    }return out});
   for(const k in r)assert(Math.abs(r[k][0]-65)<4,'angle '+k+' '+r[k]);await g.close();return JSON.stringify(Object.fromEntries(Object.entries(r).map(([k,v])=>[k,+v[0].toFixed(0)])))
  },
  async desktop(){
   const g=await open({touch:false,size:{width:1280,height:720},sensor:false});await g.tap('play');const s=await g.until(s=>s.mode==='play');assert.equal(s.tilt,false);await g.close();return 'starts at once, no tilt question'
  }
 };
 let failed=0;await Promise.all(Object.entries(jobs).map(async([name,run])=>{try{console.log('PASS tilt '+name+': '+await run())}catch(e){failed++;console.error('FAIL tilt '+name+': '+e.message.slice(0,400))}}));
 await browser.close();if(errors.length)console.error('page errors',errors);process.exitCode=failed||errors.length?1:0
})();

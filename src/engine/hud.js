/* The playfield stays readable. Star pickups get their own counter,
   and landing and hazard feedback share a strip below the player. */
function hud(){
 feedback();if(swim){swimHud();return}
 const wide=landscape(),k=wide?min((W/2-lane)/366,H/631):min(W/430,H/790),level=tracks[stage];
 startUI(k,wide?91*k:46*k,wide?215*k:W/2);
 if(wide)label(courseNo(stage)+'   '+level.name,-30,-51,24,white,navy,5);
 block(-30,0,328,53,undefined,aqua,25);
 const pick=pops.filter(p=>p.text[0]==='+'&&p.age<.72);
 const gain=pick.reduce((sum,p)=>sum+Number(p.text.slice(1)),0);
 star(-167,0,gain?20:16,-.14);
 textAt(ring?stars+' / '+air.length:stars,ring?-115:-130,1,24,gold);
 if(gain)textAt('+'+gain,ring?-64:-94,1,18,mint);
 if(ring)textAt(ring.jumps+' '+(ring.jumps===1?'hop':'hops'),34,1,22);
 else{
  const n=level.pads.length-1;
  for(let i=0;i<n;i++)oval((i-(n-1)*.5)*21+24,0,6.5,6.5,i<peak?'#ffe227':'#294e81',i<peak?'#ffae36':'#a8d6fa',2)
 }
 if(wide){c.restore();startUI(H/620,H*.094,W-H*.094)}
 keycap('pause',wide?0:166,0,wide?65:52,wide?65:52);c.restore();
 const cue=level.cues?.[peak],touching=navigator.maxTouchPoints;
 let msg=ring?(ring.open?'Return to the lighthouse':!ring.fly&&!ring.jumps?(touching?'Tap a glowing floe':'Hold a direction to leap'):!ring.fly?'Gold dots show landings left':''):
   trip&&trip.age<1.2?'Steer around the rocks':cue&&phase<.55?cue:clock<.94?tipFor(iconFor(stage)):'';
 if(!msg)return;
 startUI(k,wide?166*k:H-58*k,wide?185*k:W/2);
 c.globalAlpha=!trip&&!ring&&!cue?1-smooth(.7,.94,clock):1;
 c.font='23px Lilita';const width=max(138,c.measureText(msg).width+42);
 block(0,0,width,45,'#092b56ee',aqua,22);
 textAt(msg,0,1,23,white);c.restore()
}
function missScreen(){
 if(swim){swimMiss();return}
 const wide=landscape(),k=wide?min((W/2-lane)/416,H/540):min(W/430,H/840);
 startUI(k,wide?H*.41:45*k,wide?(W/2-lane)*.5:W/2);
 const [why,how]=reason.split(' · ');
 block(0,9,378,76);
 textAt(why,0,-5,26,gold);
 textAt(how?how[0].toUpperCase()+how.slice(1):'Aim for the centre of the next floe',0,24,19);
 c.restore();
 startUI(k,wide?H*.41+116*k:H-60*k,wide?(W/2-lane)*.5:W/2);
 keycap('retry',-76,0,207,60,'Retry',true,'retry',31);
 keycap('home',112,0,139,52,'Levels');
 c.restore()
}
function trophy(){
 if(modeAge<.42)return;
 const show=calm.matches?1:smooth(.42,.75,modeAge),k=min(W/430,H/840);
 const r=records[stage];
 if(!calm.matches)for(let i=0;i<50;i++){
  const p=(modeAge-.42)/(1.6+rand(i)*1.3);
  if(p>1)continue;
  at(W/2+(rand(i+38)-.5)*k*700,H*(p-.14*rand(i+53)),k,i+8*p);
  c.globalAlpha=1-p*p;box(-4,-8,8,16,2,[gold,mint,'#ff6f93',white][i%4]);c.restore()
 }
 startUI(k,(ring?H*.646:H*.246)-(1-show)*34*k);
 c.globalAlpha=show;
 block(0,0,380,236);
 textAt(tracks[stage].name,0,-89,21,aqua);
 label(result.headline,0,-51,33,gold,navy,4,'Lucky');
 star(-122,1,22,-.16);
 textAt(stars+' this run',-49,2,23);
 textAt(ring?ring.jumps+' hops':perfects+' perfect',89,2,23,mint);
 const stat=bestCombo>1?bestCombo+' perfect in a row':closes?closes+' close call'+(closes===1?'':'s'):hopsMade+' jumps';
 const par=tracks[stage].par||5;
 textAt(ring?'Best '+r.jumps+' hops   •   '+(ring.jumps===par?'Shortest route':'Aim for '+par):'Best run '+r.stars+'   •   '+stat,0,41,19,aqua);
 box(-169,65,338,39,19,'#061e43');
 textAt(bank(stage)+' / '+total(stage)+' collected'+(result.gain?'   •   +'+result.gain+' new':''),0,86,21,gold);
 if(result.fresh){
  block(0,150,282,44,'#155574',mint,22);
  textAt(result.fresh.name+' unlocked!',0,151,21,mint)
 }
 c.restore();
 startUI(k,H-61*k);
 const lastCourse=stage===tracks.length-1;
 keycap('continue',-81,0,217,61,lastCourse?'Levels':'Next',true,lastCourse?'levels':'continue',30);
 keycap('retry',111,0,139,52,'Again');
 if(!lastCourse)keycap('home',166,-H/k+109,51,51,'',false,'levels');
 c.restore()
}
function draw(){
 if(!player||!W)return;
 c.lineCap=c.lineJoin='round';buttons=[];
 bridge?.scene(panel==='levels'?'map':panel||mode);
 if(mode==='ready'){warm(5);readyScreen()}
 else{warm(2);scene()}
 if(panel||mode==='pause'){
  c.fillStyle='#041336ac';c.fillRect(0,0,W,H);
  const wide=landscape();
  startUI(wide&&['levels','outfits'].includes(panel)?min(W/885,H/522):wide?H/(panel==='help'?780:panel==='steer'?(tilting()&&!tiltPending?690:600):(mode==='pause'?690:590)+(canTilt?71:0)):undefined);
  if(panel==='levels'){if(!bridge)chart()}
  else if(panel==='outfits')outfitScreen();
  else if(panel==='help')helpScreen();
  else if(panel==='steer')steerScreen();
  else optionScreen(mode==='pause');
  c.restore()
 }else if(mode==='play')hud();
 else if(mode==='clear')trophy();
 else if(mode==='miss')missScreen();
 const focus=buttons.find(b=>b.id===tabId);
 if(focus)box(focus.x-focus.w/2-3,focus.y-focus.h/2-3,focus.w+6,focus.h+6,15,null,gold,3);
 else tabId=''
}
function hidePanel(){tryKit(equipped);panel='';tabId=''}
function paused(){if(mode==='play'){mode='pause';unstick()}else if(mode==='pause')mode='play'}
function go(n){hidePanel();stage=(n+tracks.length)%tracks.length;setup();tone0=null;tones=null}
function sail(){
 sailed+=y;tone0=ENV[tracks[stage].env].water;tones=tone0;if(stage<tracks.length-1)stage++;setup(true,x);if(ring)ring.arrive=true
}
const tipFor=i=>!tilting()?shortTips[i]:i===0?'Tilt to steer':i===5?'Lean away for long, back for short':shortTips[i];
function action(id){
 unlock();
 if((id==='play'||id==='swim')&&chooseSteer(id)){draw();return}
 if(['play','swim','retry','continue','resume'].includes(id))keepAwake();
 if(id==='resume')resumeTilt();else if((id==='play'||id==='swim')&&tilting())recentre();
 if(id==='profile'){bridge?.profile();return}
 if(id==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});return}
 if(!['play','retry','continue'].includes(id))cue('tap');
 if(id==='swim'||(id==='retry'&&swim))launchSwim();
 else if(id==='play'||id==='retry'){hidePanel();tone0=ENV[tracks[stage].env].water;tones=tone0;setup(true);if(ring&&id==='play')ring.arrive=true}
 else if(steerAction(id)){}
 else if(id==='pause'||id==='resume'||(id==='close'&&mode==='pause'&&!panel))paused();
 else if(id==='settings'||id==='help'||id==='outfits'){hidePanel();panel=id}
 else if(['home','levels','route','collection'].includes(id)){go(stage);panel='levels'}
 else if(id.startsWith('close')){tiltPending='';tiltWaiting=false;hidePanel()}
 else if(id.startsWith('kit'))tryKit(+id.slice(3));
 else if(id==='equip'&&kits[wear].need<=wallet()){equipped=wear;savePrefs();hidePanel()}
 else if(id==='sound'||id==='tunes'||id==='guide'){
  if(id==='sound')muted=!muted;if(id==='tunes')musicOn=!musicOn;if(id==='guide')guide=!guide;savePrefs()
 }else if(id==='next')go(stage+1);
 else if(id==='prev')go(stage-1);
 else if(id.startsWith('level'))go(+id.slice(5));
 else if(id==='continue'){if(stage<tracks.length-1)sail();else{go(stage);panel='levels'}}
 draw()
}

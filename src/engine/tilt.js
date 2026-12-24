/* Tilt steering. Reads the direction of gravity, so it works upright, flat or
   in landscape. Feeds the same input as the arrow keys, never a faster one. */
const canTilt=!!window.DeviceOrientationEvent&&navigator.maxTouchPoints>0&&matchMedia('(any-pointer: coarse)').matches;
// Name, degrees of lean for full effect, degrees that aim at the edge of the water.
const GRIPS=[['Gentle',38,33],['Normal',28,25],['Quick',18,18]];
let steer='',grip=1,tiltLive=false,tiltState='',tiltPending='',tiltWaiting=false,level=null,lean3=null,tiltAt=0,wake=null,glide=false,aim=null;
const tilting=()=>steer==='tilt'&&tiltLive;
function readTilt(e){
 if(e.beta==null||e.gamma==null)return;
 const b=e.beta*Math.PI/180,g=e.gamma*Math.PI/180,a=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;
 const X=-cos(b)*sin(g),Y=sin(b),Z=cos(b)*cos(g),right=X*cos(a)-Y*sin(a),up=X*sin(a)+Y*cos(a);
 const roll=Math.asin(clamp(-right,-1,1))*180/Math.PI,pitch=Math.atan2(up,Z)*180/Math.PI;
 const now=performance.now(),k=lean3?1-Math.exp(-(now-tiltAt)/60):1;tiltAt=now;
 const turn=d=>((d+540)%360)-180;
 lean3=lean3?[lean3[0]+(roll-lean3[0])*k,lean3[1]+turn(pitch-lean3[1])*k]:[roll,pitch];
 if(!level)recentre()
}
// The sideways centre stays near level, even if the phone was tipped at the start.
function recentre(){level=lean3?[clamp(lean3[0],-8,8),lean3[1]]:null;aim=null}
// After a pause the sideways centre must stay put, or every aimed spot would move.
function resumeTilt(){if(level&&lean3)level[1]=lean3[1]}
// Leaning back shortens the hop, then holds a steady hop on the spot for a few
// degrees. Only a deliberate extra lean goes backwards.
function leanBack(d,full){
 const spot=player.span/(player.span+211);
 return -(d<=full+4?spot*clamp((d-4)/(full-4),0,1)**1.4:spot+(1-spot)*clamp((d-full-4)/14,0,1))
}
function tiltInput(){
 if(!tilting()||!lean3||!level||mode!=='play'||ring||Object.values(keys).some(Boolean))return;
 const [,full,edge]=GRIPS[grip],ease=(d,dead)=>Math.sign(d)*clamp((abs(d)-dead)/(full-dead),0,1)**1.4;
 const pitch=((level[1]-lean3[1]+540)%360)-180;
 u.y=pitch<0?leanBack(-pitch,full):ease(pitch,4);
 if(glide){u.pointer=aim=null;u.x=ease(lean3[0]-level[0],2);return}
 // Each angle is a spot on the water. A little slack hides hand shake.
 const spot=clamp((lean3[0]-level[0])/edge,-1,1)*163;
 aim=aim===null?spot:clamp(aim,spot-2.5,spot+2.5);u.x=0;u.pointer=aim
}
function keepAwake(){
 if(!tilting()||wake||!navigator.wakeLock)return;
 navigator.wakeLock.request('screen').then(w=>{wake=w;w.addEventListener('release',()=>wake=null)}).catch(()=>{})
}
async function startTilt(){
 tiltWaiting=false;tiltState='Starting tilt…';draw();
 try{
  if(!tiltLive){
   const ask=DeviceOrientationEvent.requestPermission;
   if(ask&&await ask.call(DeviceOrientationEvent)!=='granted')throw Error('Motion access is off for this site.');
   lean3=level=null;addEventListener('deviceorientation',readTilt);
   for(let i=0;i<20&&!lean3;i++)await new Promise(r=>setTimeout(r,60));
   if(!lean3){removeEventListener('deviceorientation',readTilt);throw Error('No motion sensor found.')}
   tiltLive=true
  }
  steer='tilt';tiltState='';savePrefs();recentre();leaveSteer()
 }catch(e){tiltState=e.message==='No motion sensor found.'?e.message:'Motion access is off for this site.';steer='drag';panel='steer';draw()}
}
// iPhones only grant motion access when a finger lifts, not when it lands.
function wantTilt(){
 if(DeviceOrientationEvent.requestPermission&&!navigator.userActivation?.isActive){tiltWaiting=true;return}
 startTilt()
}
function leaveSteer(){
 const next=tiltPending;tiltPending='';
 if(panel==='steer')hidePanel();
 if(next)action(next);else draw()
}
// Returns true when a run has to wait for a steering choice or motion access.
function chooseSteer(id){
 if(!canTilt||(steer==='tilt'?tiltLive:steer))return false;
 tiltPending=id;hidePanel();panel='steer';
 if(steer==='tilt')wantTilt();
 return true
}
function steerAction(id){
 if(id==='steer'){tiltState='';tiltPending='';panel='steer'}
 else if(id==='useDrag'){steer='drag';tiltState='';tiltWaiting=false;savePrefs();unstick();leaveSteer()}
 else if(id==='useTilt')wantTilt();
 else if(id==='grip'){grip=(grip+1)%GRIPS.length;savePrefs()}
 else if(id==='style'){glide=!glide;aim=null;unstick();savePrefs()}
 else if(id==='recentre'){recentre();tiltState='Centred. Hold it this way.'}
 else return false;
 return true
}
function steerScreen(){
 const more=tilting()&&!tiltPending,top=more?-254:-150;
 block(0,0,394,more?640:430);
 heading('STEERING',top);
 textAt(tiltState||(tiltPending?'How do you want to steer?':'Choose what feels best.'),0,top+58,21,tiltState?gold:aqua);
 const card=(id,a,title,l1,l2,on)=>{
  const f=touch(id,a,top+165,166,150,title);
  block(a,top+165,166,150,on?'#176475':undefined,on||f?gold:aqua,22);
  at(a,top+126,1,id==='useTilt'?.24*sin((calm.matches?1:time)*2.4):0);
  if(id==='useTilt'){box(-14,-23,28,46,6,navy,white,3);oval(0,16,2.5,2.5,white)}
  else{oval(0,0,15,15,null,white,3);oval(0,0,6,6,white);for(const j of [-1,1])path([[j*23,-6],[j*30,0],[j*23,6]],null,white,3)}
  c.restore();
  textAt(title,a,top+170,25,on?gold:white);textAt(l1,a,top+197,17,aqua);textAt(l2,a,top+218,17,aqua)
 };
 card('useTilt',-90,'Tilt','Lean your phone','to fly',steer==='tilt');
 card('useDrag',90,'Drag','Slide a finger','on the water',steer==='drag');
 textAt('Lean away to jump farther, back to land sooner.',0,top+270,17,white);
 if(more){
  textAt(glide?'Lean to slide. Level out to stop.':'Each angle is a spot. Hold still to stay there.',0,top+296,17,aqua);
  keycap('style',0,top+344,250,52,'Style: '+(glide?'Slide':'Aim'));
  keycap('grip',0,top+408,250,52,'Response: '+GRIPS[grip][0]);
  keycap('recentre',0,top+472,250,52,'Re-centre tilt')
 }else textAt('You can change this in Settings.',0,top+296,17,aqua)
}
cvs.addEventListener('pointerup',()=>{unlock();if(tiltWaiting)startTilt()});
addEventListener('orientationchange',()=>{level=lean3=null});

/* UI and persistence for Long Swim, isolated from course and outfit saves. */
function persistSwim(){writeSlot(SWIM_KEY,swimBest)}
swimBest=validBest(readSlot(SWIM_KEY));
let lastSeed=0;
function launchSwim(seed){
 if(seed===undefined){
  seed=crypto.getRandomValues(new Uint32Array(1))[0];
  if(seed===lastSeed)seed=(seed+1)>>>0
 }
 lastSeed=seed;hidePanel();tones=tone0=null;beginSwim(seed)
}
window.startLongSwim=seed=>{launchSwim(seed);draw()};
const currentWeather=()=>ENV[currentLevel().env];
const fadeSea=()=>swim?smooth(0,1.5,clock-swim.changed):1;
const oldWeather=()=>swim?ENV[tracks[swim.prior].env]:currentWeather();
const seaMotion=()=>oldWeather().swell+(currentWeather().swell-oldWeather().swell)*fadeSea();
function weatherPass(fn){
 const k=fadeSea();
 for(const [env,alpha] of [[oldWeather(),1-k],[currentWeather(),k]]){
  if(!alpha)continue;
  c.save();c.globalAlpha=alpha;fn(env,alpha);c.restore()
 }
}
function tintPass(env){
 if(env.tint){c.fillStyle=env.tint;c.fillRect(0,0,W,H)}
}
function swimButton(){
 const record=swimBest.metres;
 const active=touch('swim',90,0,207,68,'Long Swim');
 at(90,active?-2:0);
 block(0,0,205,66,grad(-33,33,'#19dcca','#0679a4'),active?gold:'#aefff1',30);
 at(-71,0,.75);floatArt();c.restore();
 textAt('Long Swim',16,record?-9:1,26,white);
 if(record)textAt('Best  '+record+' m',15,16,17,gold);
 c.restore()
}
function floatArt(){
 oval(0,14,26,7,'#0c6c99','#b3fbff',2);
 path([[-17,13],[-9,-9],[9,-9],[17,13],[-17,13]],'#f5374b',navy,3);
 path([[-11,-4],[11,-4],[14,4],[-14,4],[-11,-4]],white);
 box(-12,-15,24,8,4,navy);oval(0,-18,7,7,gold,navy,2);shine(0,-18,6)
}
// Anchor to the exact record line. Search both sides for clear water.
// The marker is painted beneath every platform, pickup and warning.
function buoy(){
 const s=swim;if(!s?.mark)return;
 const mark=s.mark*STEP/10,screen=sy(mark);
 if(screen<-100*S||screen>H+110*S)return;
 if(!s.anchor){
  const safe=[];
  for(const f of course)safe.push([f.base,f.y,f.r+9]);
  for(const a of air)safe.push([a.x,a.y+18,a.value===3?34:24]);
  for(const b of beasts)safe.push([b.kind==='sword'?0:b.x,b.y,b.kind==='sword'?195:98]);
  for(const r of rocks)safe.push([r.x,r.y,56]);
  let best=-Infinity;
  for(const j of [1,-1])for(const dx of [154,118,75,30])for(const dy of [0,36,-36,75,-75,120,-120]){
   const gap=min(...safe.map(([bx,by,r])=>len(bx-j*dx,by-mark-dy-16)-r));
   const value=min(gap,50)-abs(dy)*.26+dx*.1;
   if(value>best){s.anchor={x:j*dx,y:dy};best=value}
  }
 }
 at(W/2,screen,S);
 c.setLineDash([9,10]);path([[-190,0],[190,0]],null,'#fff8a5b8',3);c.setLineDash([]);
 const p=s.anchor;
 if(p.y)path([[p.x,0],[p.x,-p.y]],null,'#fff1a7',2);
 at(p.x,-p.y+(calm.matches?0:2*sin(time*3)),1,calm.matches?0:.065*sin(time*3));
 floatArt();
 box(-39,-55,78,27,13,navy,'#ffef7d',2);textAt(s.mark+' m',0,-40,17,gold);
 c.restore();c.restore()
}
function feedback(){
 const e=pops.filter(p=>p.text[0]!=='+').at(-1);
 const k=min(S*1.17,W/414);
 if(e&&e.age<.84){
  const msg=swim&&e.text.startsWith('Perfect')?'Perfect':e.text;
  const pad=msg.length>9?74:54,bound=lane-pad*k;
  const bx=clamp(sx(e.x),W/2-bound,W/2+bound);
  const py=sy(y)-(93+.55*player.z+(calm.matches?0:e.age*18))*S;
  let px=bx,best=-Infinity;
  for(const pos of [bx,W/2-bound,W/2+bound]){
   let merit=-abs(bx-pos)/S;
   for(const b of beasts){
    if(abs(sy(b.y)-py)>150*S)continue;
    const st=stateOf(b,clock);
    if(abs(sx(st.x)-pos)<(75+pad)*S)merit-=400
   }
   for(const a of air)if(!a.got&&abs(sy(a.y)-py-18*S)<37*S&&abs(sx(a.x)-pos)<(30+pad)*S)merit-=150;
   if(merit>best){px=pos;best=merit}
  }
  c.save();c.globalAlpha=1-smooth(.52,.84,e.age);
  label(msg,px,py,22*k,e.color,navy,5*k);c.restore()
 }
 if(!swim)return;
 const s=swim,loss=clock-s.crack,broken=loss<.44&&s.multi===1;
 if(s.multi===1&&!broken)return;
 const dx=x>99?-1:1;
 const pulse=calm.matches||broken?1:1+.24*sin(Math.PI*clamp((clock-s.raised)/.29,0,1));
 at(sx(x)+dx*61*S,sy(y)-(player.z*.55+8)*S,k*pulse);
 for(const j of [-1,1]){
  c.save();
  if(broken){
   c.globalAlpha=1-smooth(.16,.44,loss);
   if(!calm.matches){c.translate(j*loss*29,70*loss*loss);c.rotate(j*loss*.8)}
   c.beginPath();c.rect(j<0?-30:0,-22,30,44);c.clip()
  }else if(j>0){c.restore();break}
  box(-22,-14,44,28,13,navy,broken?'#ff847a':gold,2);
  textAt('×'+(broken?s.lost:s.multi),0,1,21,broken?'#ff9479':gold);
  if(broken)path([[-2,-13],[4,-3],[-3,4],[2,13]],null,white,2);
  c.restore()
 }
 c.restore()
}
function swimHud(){
 const s=swim,wide=landscape(),k=wide?min((W/2-lane)/366,H/631):min(W/430,H/790);
 startUI(k,wide?82*k:47*k,wide?215*k:W/2);
 if(wide)label('LONG SWIM',-30,-47,24,white,navy,5,'Lucky');
 block(-30,0,328,55,undefined,aqua,26);
 star(-167,0,16,-.14);textAt(s.points,-143,2,24,gold,true);
 const recent=pops.filter(p=>p.text[0]==='+'&&p.age<.68).reduce((a,p)=>a+Number(p.text.slice(1)),0);
 if(recent&&s.points<100000)textAt('+'+recent,-51,1,17,mint);
 path([[-28,-15],[-28,15]],null,'#65accc',2);
 textAt(s.metres+' m',52,2,26);
 if(wide){c.restore();startUI(H/620,H*.094,W-H*.094)}
 keycap('pause',wide?0:166,0,wide?65:52,wide?65:52);c.restore();
 const age=clock-s.changed,tip=course.find(f=>f.n===peak+1)?.tip;
 let msg='',color=aqua;
 if(clock-s.passed<1.6){
  startUI(k,wide?241*k:110*k,wide?185*k:W/2);
  label('New best!',0,0,25,gold,navy,6,'Lucky');c.restore()
 }
 if(tip&&phase<.62){msg=tip;color=gold}
 else if(trip&&trip.age<1.2)msg='Steer around the rocks';
 else if(age<1.8)msg=currentWeather().name;
 if(msg){
  startUI(k,wide?171*k:H-62*k,wide?185*k:W/2);
  block(0,0,265,44,'#082854ed',color,21);textAt(msg,0,1,22,color);
  if(s.notice&&age<1.8)label(shortTips[s.index],0,42,20,white,navy,5);
  c.restore()
 }
}
function swimMiss(){
 const s=swim,wide=landscape(),k=wide?min((W/2-lane)/424,H/520):min(W/430,H/840);
 const centre=wide?(W/2-lane)/2:W/2,gap=s.mark-s.metres;
 startUI(k,wide?H*.395:133*k,centre);
 const win=s.newDistance||s.newScore;
 const title=win?'New best!':gap>0&&gap<=20?gap+' m short of your best!':gap===0&&s.mark?'Matched your best!':'Long Swim';
 block(0,0,384,222);
 textAt(title,0,-81,27,gold);
 label(s.metres+' m',0,-32,44,white,navy,5,'Lucky');
 textAt(s.points+' points     •     Best ×'+s.top,0,11,22,mint);
 textAt('Best   '+swimBest.metres+' m   /   '+swimBest.score+' pts',0,44,18,aqua);
 box(-176,64,352,35,16,'#061e43');textAt(reason,0,82,18,white);
 c.restore();
 startUI(k,wide?H*.395+178*k:H-60*k,centre);
 keycap('retry',-76,0,207,60,'Retry',true,'retry',31);
 keycap('home',112,0,139,52,'Levels');c.restore()
}

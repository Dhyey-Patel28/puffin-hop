/* Harbour, logbook and overlays. This layer never alters the simulation. */
const kits=[
 {name:'Classic',need:0,main:0xe11b34,light:0xff3c35,dark:0xc21431,lens:0x06b4ea,rim:0xffd241,frame:0xe8820b},
 {name:'Sea mint',need:5,main:0x03b68d,light:0x56ffca,dark:0x007382,lens:0x239fe8,rim:0x65ffd6,frame:0x096574},
 {name:'Berry',need:15,main:0xd72088,light:0xff95e4,dark:0x991659,lens:0x934af9,rim:0xffbacc,frame:0xff379c,hat:'wool'},
 {name:'Sunbeam',need:30,main:0xff8e0c,light:0xffec3b,dark:0xd34216,lens:0x1bcbeb,rim:0xffda23,frame:0xc05900,hat:'wool'},
 {name:'Captain',need:55,main:0x174ee3,light:0x4dc9ff,dark:0x161562,lens:0x2176d2,rim:0xffd136,frame:0xb2480f,hat:'captain'},
 {name:'Aurora',need:80,main:0x8a33ea,light:0xfc80ff,dark:0x5310af,lens:0x00f8ca,rim:0xfce048,frame:0x843eb1,hat:'royal'}
];
let wear=0,equipped=0,panel='',previous=[],result=null,tabId='';
const landscape=()=>W>H*1.38;
const prefsKey='puffin-living-options',mint='#90ffe1',gold='#ffec77',aqua='#baf5ff';
const tips=[
 ['Steer out for stars, then back to land.','Pink stars are worth three.'],
 ['Hop over low fins.','Dodge when a shark growls.'],
 ['Land on a turtle’s shell.','Steer it around the rocks.'],
 ['Look out for bubbles.','Go wide before the orca jumps.'],
 ['Watch the octopuses.','When one puffs up, dodge the ink.'],
 ['Push up to jump farther.','Pull down to land sooner.'],
 ['Watch the dotted arcs.','Dodge the flying swordfish.'],
 ['Get three stars, then land at the light.','Each gold dot is one landing left.']
];
const shortTips=['Steer with arrows or drag','Dodge the growl','Aim for the shell','Go around bubbles','Dodge the ink','Up for long, down for short','Watch the dotted arcs',''];
const record9=i=>records[i]||null,total=i=>tracks[i].gems.reduce((n,g)=>n+(g[2]||1),0);
const bank=(i,log=records)=>log[i]?.bank??log[i]?.stars??0;
const wallet=(log=records)=>tracks.reduce((sum,_,i)=>sum+bank(i,log),0);
function readPrefs(){
 let p=readSlot(prefsKey)||{};
 steer=canTilt&&['tilt','drag'].includes(p.steer)?p.steer:'';grip=GRIPS[p.grip]?p.grip:1;glide=!!p.glide;
 muted=!!p.muted;guide=!!p.guide;musicOn=p.musicOn!==false;
 wear=equipped=kits[p.equipped]?.need<=wallet()?+p.equipped:0;
 previous=records.slice()
}
function savePrefs(){writeSlot(prefsKey,{guide,musicOn,muted,equipped,steer,grip,glide})}
function noteClear(){
 const r=records[stage],old=previous[stage],seen=air.reduce((m,g)=>g.got?m|1<<g.i:m,old?.seen||0);
 r.seen=seen;r.bank=max(r.stars,bank(stage,previous),air.reduce((s,g)=>s+((seen>>g.i)&1?g.value:0),0));
 r.combo=max(bestCombo,old?.combo||0);
 const fresh=kits.filter(q=>q.need>wallet(previous)&&q.need<=wallet());
 result={gain:r.bank-bank(stage,previous),fresh:fresh.at(-1),headline:!old?(ring&&ring.jumps===(currentLevel().par||5)?'Perfect plan!':'Course clear!'):ring?(ring.jumps<old.jumps?'New best!':ring.jumps===(currentLevel().par||5)?'Perfect plan!':'Seal rescued!'):stars>old.stars?'New best!':perfects>old.perfects?'Best landings!':'Course clear!'};
 previous=records.slice()
}
function tryKit(i){if(wear===i)return;wear=i;resetPoses()}
function region(id,px,py,w,h,name){
 buttons.push({id,x:px,y:py,w,h,name:name||id});
 return hover===id||tabId===id
}
function block(px,py,w,h,fill,stroke='#b6f6ff',r=25){
 box(px-w/2,py-h/2+5,w,h,r,'#0a386eaa',navy,4);
 box(px-w/2,py-h/2,w,h,r,fill||grad(py-h/2,py+h/2,'#134878','#092956'),stroke,3)
}
function textAt(s,px,py,size,col=white,left=false){
 c.font=size+'px Lilita, sans-serif';c.textAlign=left?'left':'center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,px,py)
}
function glyph(id){
 if(id==='settings'){
  for(let i=0;i<8;i++){c.rotate(tau/8);box(-3,-17,6,8,1,navy)}
  oval(0,0,13,13,navy);oval(0,0,6,6,white)
 }else if(id==='levels'){
  for(let j of [-1,1])for(let i of [-1,1])box(i*8-6,j*8-6,12,12,3,navy)
 }else if(id==='outfits'){
  shape('M-18 -9 L-7 -16Q0 -6 7 -16L18 -9L13 0L10 -2V13H-10V-2L-13 0Z',navy,navy,2);
  star(0,2,6)
 }else if(id==='prev'||id==='next'){
  c.scale(id==='next'?1:-1,1);shape('M-5 -10L5 0L-5 10',null,navy,6)
 }else if(id==='close')icon('back');
 else if(['play','resume','retry','continue'].includes(id))shape('M-10 -13Q-10 -17 -6 -15L13 -3Q18 0 13 3L-6 15Q-10 17 -10 13Z',navy);
 else icon(id)
}
// All menu coordinates refer to a centred 430 x 840 safe region.
let K=1,OX=0,OY=0;
function startUI(k=min(W/430,H/840),py=H/2,px=W/2){
 K=k;OX=px;OY=py;at(OX,OY,k)
}
function touch(id,a,b,w,h,name){
 return region(id,OX+a*K,OY+b*K,w*K,h*K,name)
}
function keycap(id,a,b,w,h,txt='',hot=false,symbol='',size=23){
 const high=touch(id,a,b,w,h,txt||id);at(a,b+(high?-2:0));
 const r=h/2;
 box(-w/2,-r+6,w,h,r,'#08214c55','#08214c44',6);
 box(-w/2,-r+3,w,h,r,hot?'#dd5413':'#1b84c3',navy,4);
 box(-w/2,-r-2,w,h-1,r,hot?grad(-r,r,'#fff881','#ffd332','#ff9d09'):grad(-r,r,white,'#edfcff','#94defa'),navy,4);
 box(-w/2+4,-r+2,w-8,h-10,r,null,high?'#ffda25':hot?'#fffbaa':white,3);
 if(symbol||!txt){at(txt?-w*.305:0,-2,min(1.18,h/54));glyph(symbol||id);c.restore()}
 if(txt)textAt(txt,symbol?w*.092:0,-1,size,navy);
 c.restore()
}
function badge(i,a,b,r){
 const sky=skyFor(i);i=iconFor(i);
 at(a,b,r/40);
 oval(0,2,39,39,'#082354');oval(0,0,39,39,grad(-40,38,skies[sky][2],skies[sky][5]),white,3);
 c.beginPath();c.arc(0,0,37,0,tau);c.clip();
 if(i===0)star(0,1,29,-.19);
 if(i===1||i===3){at(0,1,.6);shark(i===3,.3);c.restore()}
 if(i===2){at(0,5,.55);turtle(false);c.restore()}
 if(i===4){at(0,0,.51);octo(.4,1);c.restore()}
 if(i===5){berg(-8,10,25,0);berg(11,-12,15,0)}
 if(i===6){at(5,1,.68,-.45);sword(time,0);c.restore()}
 if(i===7){at(0,-1,.84);seal();c.restore()}
 c.restore()
}
function readyScreen(){
 const wide=landscape(),k=wide?min(W/970,H/548):min(W/430,H/840),i=stage,r=record9(i),t=calm.matches?0:time;
 const left=W/2-(wide?225*k:0),right=W-left;
 const kk=min(W/430,H/840);
 layer('sea',stage,calm.matches?1e9:50,()=>panorama(kk));titleWeather(kk);if(panel)return;
 layer('title','',1e9,()=>titleArt(left,H*(wide?.26:.155),k));
 const py=H*(wide?.78:.462);
 berg(left,py,103*k,t,true);birdModel(left,py-46*k,(kits[wear].hat?2.37:2.68)*k,t);
 for(const j of [-1,1]){at(left+j*102*k,py+(-49+sin(t*2+j)*6)*k,k);star(0,0,j>0?17:12,j*.17);shine(j*14,-13,5);c.restore()}
 startUI(k,H*(wide?.091:.069),wide?left:W/2);
 if(touch('collection',-145,0,106,48,'Star collection'))oval(-145,0,54,24,gold);
 block(-145,0,103,42,undefined,'#ecffff',21);star(-174,0,18,-.14);textAt(wallet(),-132,1,24,gold);
 if(bridge)profileKey(wide);
 if(wide){c.restore();startUI(k,H*.091,right)}
 keycap('help',116,0,50,50);keycap('settings',178,0,50,50);c.restore();
 startUI(k,H*(wide?.4:.644),right);
 block(0,0,332,148);
 touch('route',0,0,292,142,'Select a course');
 badge(i,-103,-27,32);
 textAt(courseNo(i)+'  /  '+tracks.length+'    '+ENV[tracks[i].env].name,33,-45,18,aqua);
 textAt(tracks[i].name,33,-14,tracks[i].name.length>12?25:29);
 path([[-126,10],[126,10]],null,'#abecff52',2);
 (tracks[i].lines||tips[i]).forEach((s,j)=>textAt(s,0,31+23*j,s.length>36?17:19,j||i?white:gold));
 for(const j of [-1,1])keycap(j===1?'next':'prev',j*174,0,54,54);
 if(r){block(0,-75,172,31,'#126e79',mint,15);star(-64,-75,11);textAt(bank(i)+' / '+total(i)+' collected',10,-74,17,white)}
 c.restore();
 startUI(k,H*(wide?.69:.813),right);keycap('play',-114,0,151,65,'Play',true,'play',32);swimButton();c.restore();
 startUI(k,H*(wide?.875:.925),right);keycap('levels',-95,0,174,52,'Levels',false,'levels');keycap('outfits',95,0,174,52,'Outfits',false,'outfits');c.restore()
}
function heading(name,y){
 label(name,0,y,36,gold,navy,6,'Lucky');keycap('close',165,y,49,49)
}
function chart(){
 const wide=landscape();
 heading('COURSES',wide?-206:-335);
 textAt(records.filter(Boolean).length+' of 8 cleared    •    '+wallet()+' stars collected',0,wide?-158:-282,21,aqua);
 for(let i=0;i<8;i++){
  const a=wide?(i%4-1.5)*200:(i%2?1:-1)*100,b=wide?-65+145*(i>>2):-188+145*(i>>1),r=record9(i),s=i===stage;
  const on=touch('level'+i,a,b,186,130,tracks[i].name);
  block(a,b,186,130,s?'#155574':undefined,on||s?gold:'#98daf6',21);
  badge(i,a-57,b-31,24);
  textAt('0'+(i+1),a+19,b-41,21,s?gold:white);
  textAt(ENV[tracks[i].env].name,a+20,b-19,16,aqua);
  textAt(tracks[i].name,a,b+10,22);
  if(r){star(a-43,b+40,12);textAt(bank(i)+' / '+total(i),a,b+42,18,gold);shapeCheck(a+55,b+40)}
  else textAt('Uncleared',a,b+42,17,'#a8d1f0')
 }
 textAt('Finish a course to bank new stars.',0,wide?182:340,20,white);
 textAt('Check marks show stars you’ve saved.',0,wide?210:366,19,aqua)
}
function shapeCheck(px,py){at(px,py);shape('M-7 0L-2 5L7 -6',null,mint,4);c.restore()}
function outfitScreen(){
 const wide=landscape(),px=wide?-220:0,py=wide?86:-72;
 heading('OUTFITS',wide?-213:-350);
 star(px-67,wide?-158:-291,15);textAt(wallet()+' collected',px+13,wide?-156:-289,22,gold);
 berg(px,py,106,time,true);birdModel(px,py-55,2.7,calm.matches?0:time);
 if(wide){c.translate(207,-153);OX+=207*K;OY-=153*K}
 for(let i=0;i<kits.length;i++){
  const a=(i%3-1)*132,b=38+121*(i/3|0),q=kits[i],on=touch('kit'+i,a,b,119,106,q.name);
  block(a,b,119,106,wear===i?'#176475':undefined,wear===i||on?gold:aqua,19);
  at(a,b-25);shape('M-17 -5L12 -5L18 17L4 17L-4 6L-19 5Z',css(q.dark),navy,2);
  box(-22,-12,44,17,7,css(q.main),navy,2);box(-20,-10,40,5,3,css(q.light));c.restore();
  textAt(q.name,a,b+10,19);
  if(q.need>wallet()){star(a-17,b+33,10);textAt(q.need,a+8,b+35,17,gold)}
  else textAt(equipped===i?'Wearing':'Owned',a,b+35,16,mint)
 }
 const left=kits[wear].need-wallet();
 if(left>0){textAt('Collect '+left+' more '+(left===1?'star':'stars')+' to unlock',0,275,22,gold);keycap('levels',0,346,192,54,'Courses')}
 else keycap('equip',0,296,225,59,wear===equipped?'Done':'Wear it',true,'',28);
 textAt('Stars unlock outfits automatically.',wide?-420:0,wide?335:391,18,aqua)
}
function switches(y){
 if(canTilt){
  const py=y+213,focus=touch('steer',0,py,336,60,'Steering');
  box(-168,py-30,336,60,20,'#061d46a6',focus?gold:'#4997c3',2);textAt('Steering',-147,py+1,23,white,true);
  textAt(steer==='tilt'?'Tilt':'Drag',85,py+1,20,mint);path([[128,py-8],[136,py],[128,py+8]],null,white,4)
 }
 const arr=[['sound','All sound',!muted],['tunes','Music',musicOn],['guide','Landing guide',guide]];
 arr.forEach(([id,title,on],i)=>{
  const py=y+i*71,focus=touch(id,0,py,336,60,title+(on?' on':' off'));
  box(-168,py-30,336,60,20,'#061d46a6',focus?gold:'#4997c3',2);
  textAt(title,-147,py+1,23,white,true);
  textAt(on?'On':'Off',55,py+1,18,on?mint:aqua);
  box(86,py-16,62,32,16,on?'#03b596':'#657ea1',on?mint:aqua,2);
  oval(on?132:102,py,12,12,white)
 })
}
function optionScreen(pausing){
 const more=canTilt?71:0;
 block(0,0,394,(pausing?628:544)+more);
 if(more)c.translate(0,-more/2),OY-=more/2*K;
 heading(pausing?'PAUSED':'SETTINGS',pausing?-264:-218);
 if(pausing)textAt(swim?"Long Swim":currentLevel().name,0,-210,25,aqua);
 switches(pausing?-139:-137);
 if(more)c.translate(0,more),OY+=more*K;
 textAt('The guide predicts where you’ll land.',0,68,18,aqua);
 if(pausing){
  keycap('resume',0,146,250,62,'Resume',true,'resume',31);
  keycap('retry',-87,239,160,53,'Retry');keycap('home',87,239,160,53,'Levels')
 }else{
  keycap('help',0,137,262,52,'How to play');
  if(document.fullscreenEnabled)keycap('full',0,211,262,52,document.fullscreenElement?'Exit full screen':'Full screen')
  else keycap('closePrefs',0,211,210,52,'Done',true)
 }
}
function helpScreen(){
 block(0,0,394,732);heading('HOW TO PLAY',-310);
 const rows=[
  ['Automatic hops',canTilt?'Tilt your phone or drag to steer.':'Use arrows, WASD or drag to steer.',canTilt?'Lean away for distance, back to brake.':'Up adds distance. Down brakes.'],
  ['Star hunting','Pink stars count as three. Finish to','keep new stars from every route.'],
  ['Perfect landings','Aim for the middle. Land there twice','in a row to make your puffin spin.'],
  ['Borrowed Ice','One gold dot means one landing left.','Tap a floe or hold a direction to hop.'],
  ['Rescue the seal','Cross every star, then jump to','the lighthouse. Use as few hops as you can.']
 ];
 rows.forEach(([name,a,b],i)=>{
  const y=-222+i*104;textAt(name,0,y,24,gold);textAt(a,0,y+28,19);textAt(b,0,y+51,19);
  if(i===3)for(let j of [-1,1])oval(87+j*7,y,5,5,gold);
 });
 keycap('closeHelp',0,302,203,55,'Got it',true)
}

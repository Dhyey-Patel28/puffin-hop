'use strict';
window.mountPuffin=function(cvs,bridge){
const backdrop=new Image(); backdrop.src='bay.webp';
const c=cvs.getContext('2d');
const navy='#102759',white='#fff',tau=Math.PI*2, {sin,cos,min,max,abs}=Math;
let W,H=720,S,time=0,buttons=[],hover='',mode='home',pace=1,paused=false,muted=false,best=0;
let x=0,lean=0,target=null,keys={},hops=0,phase=0,stars=0,course=[],effects=[],fall=0,saved=0,record=false;
let tilt=false,neutral=null,axis=0,notice='',noticeTime=0,ac;
function resize(){
 const d=min(2,devicePixelRatio), b=cvs.getBoundingClientRect();
 cvs.width=Math.round(b.width*d);cvs.height=Math.round(b.height*d);
 H=b.width/b.height<.85?900:720;W=H*b.width/b.height;
 c.setTransform(cvs.width/W,0,0,cvs.height/H,0,0);
 S=min(W/376,H/804);draw()
}
const grad=(a,b,...colors)=>{let g=c.createLinearGradient(0,a,0,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
function paint(fill,line,w=1){if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}}
function oval(x,y,w,h,...a){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);paint(...a)}
function box(x,y,w,h,r,...a){c.beginPath();c.roundRect(x,y,w,h,r);paint(...a)}
function path(p,...a){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));paint(...a)}
function shape(d,f,s,w){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}}
function at(x,y,s=1,rot=0){c.save();c.translate(x,y);c.scale(s,s);c.rotate(rot)}
function label(t,x,y,size,color=white,stroke=navy,width=size*.14,font='Lilita'){
 c.textBaseline='middle';c.textAlign='center';c.font=size+'px '+font+', sans-serif';
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.strokeText(t,x,y)}
 c.fillStyle=color;c.fillText(t,x,y)
}
function shine(x,y,s,clr=white){at(x,y,s);shape('M0 -1 Q.06 -.08 .8 0 Q.06 .08 0 1 Q-.06 .08 -.8 0 Q-.06 -.08 0 -1',clr);c.restore()}
function star(x,y,s,r=0){
 at(x,y,s/24,r);
 let pts=Array.from({length:11},(_,i)=>{let a=i*tau/10,d=i%2?13:22;return [sin(a)*d,-cos(a)*d]});
 path(pts,'#ff9b00','#a45015',7);path(pts,grad(-18,18,'#fff592','#ffdb19','#ff9e00'),'#fff4a4',3);
 path([[-11,-6],[-3,-8],[0,-17],[0,-3]],white);c.restore()
}
function icon(id){
 switch(id){
 case 'sound':
 shape('M-16 -6H-9L1 -15V15L-9 6H-16Z',navy,navy,2);
 shape(muted?'M7 -5L16 5M7 5L16 -5':'M7 -6Q13 0 7 6 M12 -11Q23 0 12 11',null,navy,3.8);break;
 case 'full':shape('M-14 -5V-13H-6 M6 -13H14V-5M14 5V13H6M-6 13H-14V5',null,navy,4.8);break;
 case 'pause':for(let i of [-6,6])box(i-3.5,-12,7,24,2,navy);break;
 case 'back':shape('M-12 -12L12 12M-12 12L12 -12',null,navy,5);break;
 case 'help':label('?',0,2,39,navy,null);break;
 case 'home':shape('M-16 0 L0 -15L16 0H12V13H4V3H-4V13H-12V0Z',navy,navy,2);break;
 }
}
function button(id,x,y,w,h,txt,blue=false){
 buttons.push({id,x,y,w,h});
 at(x,y,hover===id?1.05:1);
 const r=h*.5, edge=blue?'#1473ba':'#dc560d';
 box(-w/2,-r+5,w,h,r,'#073c7d45', '#073c7d45',10);
 box(-w/2,-r+3,w,h,r,edge,navy,5);
 box(-w/2,-r-3,w,h-2,r,blue?grad(-r,r,'#fff','#e9fdff','#90dafa'):grad(-r,r,'#fff66e','#ffcb23','#ff9008'),navy,4);
 box(-w/2+4,-r+1,w-8,h-11,r, null,blue?white:'#fff8a2',3);
 c.translate(0,-3);
 if(!txt){c.scale(h/56,h/56);icon(id)}
 else{
 const play=id==='play'||id==='retry'||id==='resume';
 if(play){at(-w*.29,0,h/78);shape('M-11 -15 Q-11 -21 -5 -18 L18 -4 Q24 0 18 4 L-5 18 Q-11 21 -11 15Z',navy);c.restore()}
 label(txt,play?w*.088:0,2,h*(play?.62:.5),navy,null)
 }
 c.restore()
}
function logo(x,y,scale){
 at(x,y,scale,-.065);
 function line(txt,y,size,colors){
  c.font=size+'px Lucky';
  let lengths=[...txt].map(a=>c.measureText(a).width),total=lengths.reduce((a,b)=>a+b,0);
  for(let layer=0;layer<5;layer++){
   let q=-total/2;
   lengths.forEach((l,i)=>{
    let u=(q+l/2)/total;
    at(q+l/2,y+u*u*75+[13,13,0,0,0][layer],1, u*.28+(i%2?.03:-.025));
    c.font=size+'px Lucky';c.textAlign='center';c.textBaseline='middle';
    if(layer<4){c.lineWidth=[33,25,24,9][layer];c.strokeStyle=[white,navy,navy,colors[2]][layer];c.strokeText(txt[i],0,0)}
    else{c.fillStyle=grad(-size*.36,size*.33,...colors);c.fillText(txt[i],0,-3)}
    c.restore();q+=l
   })
  }
 }
 line('PUFFIN',-65,147,[white,white,'#92e5ff']);
 line('HOP!',66,177,['#fffb80','#ffdb25','#ff8808']);
 shine(-225,-117,17);shine(169,101,14);shine(224,-111,11);
 c.restore()
}
function home(){
 let tall=W/H<.85,ratio=backdrop.width/backdrop.height||1.78;
 if(tall){
  let h=min(H*.47,W*1.09),top=H*.538-h*.5;
  c.fillStyle=grad(0,H,'#0678f4','#009cf7','#0786ba','#01539e');c.fillRect(0,0,W,H);
  if(backdrop.naturalWidth){
   let l=Math.max(W-h*ratio,W/2-h*ratio*.73);
   c.drawImage(backdrop,l,top,h*ratio,h);
   c.fillStyle=grad(0,top+42,'#0056dc','#058cfa','#007bf0','#007bf000');c.fillRect(0,0,W,top+42);
   c.fillStyle='#036ba9';c.fillRect(0,top+h-1,W,H-top-h+1);
   c.fillStyle=grad(top+h-57,top+h,'#0064b000','#036ba9');c.fillRect(0,top+h-57,W,58);c.fillStyle=grad(top+h,H,'#036ba9','#034a98');c.fillRect(0,top+h,W,H-top-h)
  }
 }else if(backdrop.naturalWidth){
  let w=max(W,min(W*1.13,H*ratio)),h=max(H,w/ratio);
  c.drawImage(backdrop,(W-w)*.68,0,w,min(h,H*1.12));
 }
 for(let i=0;i<19;i++){
  let r=sin(time*2.6+i*8);
  if(r>0)shine((.038+i*.38197% .93)*W,(.06+i*.629% .9)*H,r*(6+i%5))
 }
 let u=tall?min(.68,W/685,H/1770):min(1,W/1230),cx=tall?W*.5:W*.264;
 logo(cx,tall?H*.158:H*.329+sin(time*2)*3,u);
 let b=tall?min(1,W/360):min(1.07,W/1100),by=tall?H*.812:H*.709;

 at(cx,tall?H*.282:H*.569,tall?min(.78,W/472):min(1,W/1170),-.054);
 for(let j of [-1,1]){
  at(j*117,3);c.scale(j,1);
  path([[0,-13],[47,-17],[37,2],[48,23],[2,21],[0,-13]],'#c72143',navy,4);c.restore()
 }
 box(-132,-24,264,45,12,grad(-23,20,'#ff6751','#ed2548'),navy,5);
 label('TRIPLE TIDES',0,1,29,white,'#a91c41',3);c.restore();
 button('play',cx,by,258*b,76*b,'PLAY');
 button('map',cx-74*b,by+83*b,162*b,47*b,'Courses',true);
 button('shop',cx+86*b,by+83*b,126*b,47*b,'Shop',true);
 let s=min(1,W/470),bx=W-48*s;
 button('sound',bx,46*s,53*s,53*s,null,true);
 if(document.fullscreenEnabled&&!tall)button('full',bx-69*s,46*s,53*s,53*s,null,true);
 button('help',45*s,46*s,53*s,53*s,null,true)
}
function sound(a,b,d=.16,delay=0,kind='sine'){
 if(!ac||muted)return;
 const t=ac.currentTime+delay,o=ac.createOscillator(),v=ac.createGain();
 o.type=kind;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.13,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+d+.01)
}
function unlock(){try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}}

function burst(px,py,num,col){
 for(let i=0;i<num;i++)effects.push({x:px,y:py,vx:Math.random()*244-122,vy:55+Math.random()*160,life:.4+Math.random()*.22,col})
}

/* Crosscurrents: distances measure space along the water. Signed sections
   reverse the geometry, including wind pads, drift and prize positions. */
const tracks=[
 ['Three Buoys','Find your line',[15,8,-1,16,6],26,21],
 ['Gull Island','Catch the double jump',[1,-15,9,17,-2],26,22],
 ['Coral Gate','Slip between the bills',[16,8,5,15,-8],32,22],
 ['Whale Sound','Ride the outer edge',[-15,6,11,-17,2,10],38,24],
 ['Ink Lagoon','Cut through the ink',[3,7,2,12,-15,8,-4,14],53,34],
 ['Swordfish Bay','Weave through pairs',[16,-17,8,18,-16,6],43,22],
 ['Mirror Ice','Watch for cracks',[-14,9,-16,4,-9,-6,11,15],52,35],
 ['Ribbon Reef','Follow the pink stars',[17,-10,18,-15,13,8,-5],50,28],
 ['Needle Strait','Read the crossing',[-16,19,8,5,-18,9,14,6],53,32],
 ['Night Patrol','Dodge the schools',[18,12,16,-19,10,3,17,-8,-16],62,38],
 ['Frost Circuit','Plan your approach',[-17,9,19,13,-8,16,-12,15,-14,4],66,42],
 ['Storm Passage','Save a glide for the gates',[20,-8,2,-18,10,-16,9,-14,-4,8,-17,-19,6],78,51]
];
let boosted=false,skips=0,bonuses=0,rating=0,routeLog=[],lastPick=-5,seconds=0,nextHazard=0;
const marks=()=>progress.badges?.[stage]||0;
const starGoal=()=>tracks[stage][3],par=()=>tracks[stage][4];
function finishRun(){
 rating=1+(claimed>=starGoal()?2:0)+(seconds<=par()?4:0);
 progress.badges??={};progress.badges[stage]=marks()|rating;
 cleared[stage]=[1,2,4].filter(k=>marks()&k).length;
 progress.times??={};progress.times[stage]=min(progress.times[stage]||Infinity,seconds);
 save()
}
function placeRow(pads,fruit=[],hazard=null,run=0,dy=stepY){
 const i=lastSurface?lastSurface.i+1:0;
 const gaps=[296,352,282,417,327,386,268,340,403,291,366];
 const gap=dy===stepY?gaps[(i+stage*3)%gaps.length]:dy;
 const ref=lastSurface?far(lastSurface)+gap:0;
 for(const [base,r,type='ice',offset=0] of pads){
   let pad={i,base,y:ref+offset,ref,r,finish:type==='beacon',hits:0,hitAt:-100,thin:type==='weak',
    busted:false,move:type==='drift',type,run:run*stepY};
   course.push(pad)
 }
 lastSurface={i,y:ref,run:run*stepY,gap};goal=ref;
 for(let [a,b,k=1] of fruit)air.push({i,x:a,y:ref-b*gap/stepY,value:k,got:false});
 if(hazard){let [type,a,b,r]=hazard;spawn(type,a,ref-b*gap/stepY,r)}
}
function section(num){
 let m=Math.sign(num),part=abs(num);
 const row=(pads,items=[],foe=null,gap=stepY)=>placeRow(
   pads.map(([a,...p])=>[a*m,...p]),items.map(([a,...p])=>[a*m,...p]),
   foe?[foe[0],m*foe[1],...foe.slice(2)]:null,0,gap);
 switch(part){
 case 1:
  row([[-84,78,'ice',-13],[97,51,'drift',17]],[[-56,117],[123,61,3]]);
  row([[-105,56,'spring',9],[78,76,'ice',-16]],[[70,120],[-138,72]],['shark',-7,125,15]);
  row([[-73,63,'weak'],[93,57,'drift']],[[140,118,3],[71,45]]);
  break;
 case 2:
  row([[-114,49,'drift',-19],[55,73,'ice',7]],[[67,143],[-137,98,3]],['octo',-32,129,21]);
  row([[-73,68,'ice',21],[117,49,'spring',-9]],[[10,134,3],[127,44]],['orca',-146,94,11]);
  row([[-106,61,'ice',-21],[65,65,'weak',13]],[[-135,97,3],[-55,32]]);
  break;
 case 3:
  row([[-104,62,'ice',14],[90,59,'drift',-25]],[[143,89,3],[-105,127]],['sword',1,102,41]);
  row([[-127,43,'drift',-10],[0,51,'weak'],[119,53,'ice',23]],[[-151,73,3],[111,83]]);
  row([[-117,53,'weak'],[7,55],[137,40,'drift',-14]],[[2,112],[135,56,3]],['octo',-78,118,23]);
  break;
 case 4:
  row([[-121,46,'spring'],[54,78,'ice',-11]],[[-123,86],[106,113]],['sword',-15,121,46]);
  row([[-55,62,'weak'],[103,49,'drift',18]],[[8,111,3],[122,41,3]]);
  row([[-99,56,'drift',-18],[48,67,'ice',11]],[[-146,97,3],[11,128]],['shark',135,126,18]);
  break;
 case 5:
  row([[-118,57,'ice',-18],[35,65,'drift',22]],[[-112,130],[90,65,3]],['octo',142,137,12]);
  row([[-88,54,'drift',18],[117,57,'ice',-14]],[[-136,84,3],[105,117]],['shark',-1,115,19]);
  row([[-113,46,'ice',-20],[55,75,'ice',10]],[[-55,138,3],[128,78]],['sword',53,116,27]);
  break;
 case 6:
  row([[-87,66,'ice',22],[106,53,'drift',-18]],[[118,121,3],[-118,64]],['orca',-3,123,18]);
  row([[-105,58,'spring',-11],[66,72,'ice',19]],[[103,110],[-138,57]],['sword',-51,119,33]);
  row([[-96,58,'weak'],[87,60]],[[138,97,3],[62,32,3]]);
  break;
 case 7:
  row([[-95,65,'ice',-19],[89,51,'drift',20]],[[132,53,3],[-109,107]],['octo',-3,118,29]);
  row([[-128,44,'drift',12],[0,44,'ice',-14],[128,42,'ice',18]],[[-135,111],[12,101,3],[133,79]]);
  row([[-65,70,'ice',14],[111,48,'drift',-9]],[[-128,121],[145,88,3]],['shark',25,119,31]);
  break;
 case 8: case 9: case 10: case 11: case 12:
  passage(m,part);break
 case 13:
  row([[-119,51,'weak'],[6,57,'ice',-15],[136,41,'drift',19]],[[23,140],[149,68,3]],['octo',-96,123,20]);
  row([[-137,43,'drift',-18],[-16,49,'ice',21],[115,54,'weak']],[[41,139,3],[-135,70,3]],['shark',-48,118,20]);
  row([[-77,69],[109,49,'drift',-16]],[[12,121],[145,58,3]],['sword',-114,116,49]);
  break;
 case 14:
  row([[-121,50,'drift',-14],[19,55,'ice',22],[146,44,'weak']],[[-132,82,3],[59,109]],['orca',-42,122,24]);
  row([[-114,55,'weak'],[16,51,'ice',-15],[139,43,'spring',21]],[[0,134],[124,46]],['octo',72,124,29]);
  row([[-104,61,'ice',-9],[67,55,'drift',16]],[[10,131,3],[-136,78,3],[115,63,3]],['shark',96,134,18]);
  break;
 case 15:
  row([[-122,56],[0,51,'ice',-15],[121,44,'drift',14]],[[-108,115],[0,88],[140,65,3]]);
  row([[-124,46,'spring',13],[0,55],[121,48,'ice',-16]],[[-143,72],[8,97],[129,86,3]]);
  school([-61,62],14);
  row([[-118,53,'weak'],[4,59,'ice',17],[137,39,'drift',-17]],[[0,87,3],[145,88,3]],['octo',-110,140,14]);
  break;
 case 16:
  row([[-130,47,'ice',15],[0,56],[126,47,'ice',-18]],[[-145,77,3],[0,105],[120,70]]);
  school([-70,73],22);
  row([[-125,45,'drift'],[4,53,'weak'],[121,48,'spring',13]],[[-90,88,3],[130,58]],['shark',0,116,28]);
  row([[-120,53],[8,54,'ice',-20],[140,41,'drift',15]],[[-124,91],[26,71,3],[137,57,3]]);
  school([-58,81],25);
  break;
 case 17:
  row([[-116,49,'drift',-13],[6,53],[126,50,'ice',20]],[[-138,70,3],[3,114],[136,67]],['octo',55,129,18]);
  row([[-137,41,'spring',13],[-9,51,'ice',-18],[117,54]],[[5,91,3],[123,69]],['orca',-74,137,26]);
  row([[-119,51],[0,49,'drift',17],[128,50,'ice',-16]],[[-125,67,3],[0,94,3],[115,84]]);
  school([-62,70],24);
  break;
 case 18:
  // Two offset gates, then a choice between a fast exit and more pickups.
  row([[-132,45,'ice',19],[2,57],[124,47,'drift',-14]],[[-129,69,3],[17,112],[132,70,3]]);
  school([-107,18],30);
  row([[-120,48,'drift',-14],[8,53,'spring'],[136,43,'ice',16]],[[-130,80,3],[-12,100],[144,62,3]]);
  school([-12,110],30);
  row([[-129,49],[0,50],[122,49]],[[-127,76,3],[121,85,3]],['octo',-72,114,32]);
  break;
 case 19:
  row([[-121,51,'ice',-10],[8,52,'drift',15],[135,43]],[[-108,56],[16,74,3],[146,97]]);
  school([-105,108],21);
  row([[-129,46,'spring'],[-6,56],[119,45,'drift',-12]],[[-133,79],[-9,94],[133,87,3]]);
  school([-73,79],16);
  row([[-111,53],[12,52,'ice',-11],[138,42]],[[-121,80,3],[13,106],[144,60,3]]);
  school([-126,19],20);
  break;
 case 20:
  // Central channel is open. Either flank trades a reward for a shortcut.
  row([[-124,49,'drift',-18],[0,60,'ice',15],[128,47,'ice',-14]],[[-137,58,3],[5,115],[118,87]]);
  row([[-119,48,'ice',14],[8,57,'ice',-17],[132,46,'spring',18]],[[-143,70,3],[2,80],[145,48]]);
  school([-90,104],21);
  row([[-131,44,'drift',18],[-2,60],[119,47,'weak',-13]],[[-148,88,3],[-70,145,3],[-4,59]],['octo',123,117,14]);
  break;
 }
 function school(xs,amp){
  const group=nextHazard;
  for(const px of xs){
   spawn('sword',px*m,lastSurface.y-lastSurface.gap*.54+(nextHazard===group?-13:13),amp*m);
   enemies.at(-1).group=group
  }
 }
}
function passage(m,part){
 const slide=part===9,split=part===8,wind=part===10;
 let n=part===11?3:part===12||slide?5:4;
 let pads=split?[[-96*m,71,'turtle'],[94*m,67,'wind']]:
    [[0,slide?148:wind?80:75,slide?'slide':wind?'wind':'turtle']];
 placeRow(pads,split?[[-96*m,114],[94*m,114]]:[[74*m,108]],null,n);
 let v=lastSurface.y;
 for(let j=0;j<n;j++){
  let side=m*(j%2?-1:1),yy=v+(j+.66)*stepY;
  const prize=(px,py,value=1,only='')=>air.push({i:lastSurface.i,x:px,y:py,got:false,value,only});
  if(slide){
   if(j===1||j===4){
    spawn('hole',0,yy);
    prize(-112*side,yy,3);prize(108*side,yy-46);
   }else if(j===2){
    spawn('hole',-125,yy);spawn('hole',125,yy);prize(0,yy)
   }else{
    spawn('hole',side*64,yy);
    spawn('seal',-side*126,yy-49,24);prize(-side*47,yy);prize(side*146,yy+59,3)
   }
  }else if(split){
   const actor=['shark','octo','sword','orca'][j];
   spawn(actor,side*(j===2?67:49),yy,actor==='sword'?47:19);
   if(actor!=='sword')spawn('hoop',side*62,yy);
   else spawn('hoop',-side*73,yy);
   prize(-side*115,yy-7,3,'turtle');
   prize(-side*49,yy+56,1,'turtle')
  }else if(wind){
   spawn('hoop',-side*86,yy);
   spawn('sword',j===1?0:side*68,yy,40);
   prize(side*143,yy-46,3);
   if(j%2===0)spawn('shark',-side*70,yy-18)
  }else{
   let kind=(part===12?['octo','shark','octo','sword','orca']:['shark','orca','sword'])[j];
   spawn(kind,j===1?0:side*61,yy,kind==='sword'?58:17);
   prize(-side*111,yy,3);prize(side*143,yy+81)
  }
 }
}
function more(){
 const pool=[1,2,3,4,5,6,7,13,14,15,16,17,18,19],build=pool[Math.floor(Math.random()*pool.length)]*(Math.random()<.5?-1:1);
 section(build);
 if(lastSurface.i%2===0)section(8+Math.floor(Math.random()*5))
}
function design(){
 nextHazard=0;boosted=false;seconds=rating=skips=bonuses=0;lastPick=-5;routeLog=[];charge=0;queued=false;manual=false;
 placeRow([[0,90]]);
 if(endless){section(15);section(-8);section(16);more();more()}
 else{
  for(let n of tracks[stage][2])section(n);
  placeRow([[0,96,'beacon']],[[0,96]])
 }
 speedY=nextRef(1);
}


const clamp=(n,lo,hi)=>min(hi,max(lo,n)),len=Math.hypot,stepY=244;
let stage=0,endless=false,goal=0,y=0,launch=0,speedY=stepY,forward=0,drag=null,air=[],wake=[],peak=0,clock=0,won=false,claimed=0,stamp=-1;
let trip=null,lastSurface=null,enemies=[],ink=0,cause='',armour=0,life=0,budget=0,progress={},startTime=0,lag=0,push=0,cleared=[],bank=0,assist=false;
const sx=a=>W/2+a*S, sy=a=>H*.785+lag*S-(a-y)*S;
let charge=0,queued=false,manual=false;
const nextRef=i=>course.find(f=>f.i===i)?.ref??goal;
const heightAt=p=>4*p*(1-p);
const duration=()=>pace*(boosted?1.69:max(1.12,1.34-min(16,endless?peak:stage*1.22)*.012+(speedY-310)*.00154));
function canGlide(){
 return !trip&&!boosted&&phase<.5&&course.some(f=>f.i===launch+1&&!f.run&&!f.finish)&&course.some(f=>f.i===launch+2)
}
function glide(){
 if(mode!=='play'||charge!==3)return;
 if(!canGlide()){queued=!queued;tell(queued?'Glide on next clear jump':'Glide saved');return}
 queued=false;manual=boosted=true;skips++;charge=0;
 speedY=(nextRef(launch+2)-y)/(1-phase);
 tell('Gliding over one row');sound(360,1460,.46);burst(x,y,17,'#fff9a5')
}
const trackName=()=>endless?'Endless':tracks[stage][0];
function readBest(){
 progress=bridge.read();
 bank=progress.bank||0;cleared=progress.cleared||[];best=progress[trackName()]||0;
}
function save(){
 progress[trackName()]=best;progress.bank=bank;progress.cleared=cleared;
 bridge.save(progress)
}
const metres=()=>peak*10;
const loc=(f,t=time)=>f.base+(f.move?sin((t-startTime)*2.38+f.i)*25:0);
const brittle=f=>f.thin||f.hits>0&&!f.finish;
const broken=f=>f.busted;
const far=f=>f.y+(f.run||0);
const surface=(px,py,t=time)=>course.find(f=>!f.busted&&len(px-loc(f,t),(py-f.y)/.89)<f.r+1);
function spawn(type,x,y,amp=0){enemies.push({type,x,y,amp,used:false,id:nextHazard++,hit:-100})}
function start(){
 mode='play';x=y=launch=lean=phase=hops=stars=fall=saved=peak=clock=claimed=lag=push=ink=0;
 target=drag=trip=lastSurface=null;effects=[];course=[];wake=[];air=[];keys={};enemies=[];record=won=false;
 cause=notice='';neutral=null;axis=forward=0;speedY=stepY;stamp=-10;startTime=time;
 readBest();life=progress.buoy||0;armour=progress.coat||0;
 design()
 sound(450,800);sound(700,1200,.2,.1);draw()
}
function recordDistance(d){
 peak=max(peak,Math.round(d/stepY));
 if(metres()>best){best=metres();record=true;save()}
 if(endless&&goal-y<1800){
  more();course=course.filter(f=>far(f)>y-2600);air=air.filter(a=>a.y>y-2600);enemies=enemies.filter(e=>e.y>y-2600)
 }
}
function award(a){
 if(a.got)return;
 const value=a.value||1;
 a.got=true;claimed+=value;stars+=value;stamp=time;bank+=value;save();
 if(value===3){bonuses++;lastPick=time;sound(1430,1950,.24,.16)}
 else if(charge<3&&++charge===3){tell('Glide ready! Skip a row');sound(1100,1860,.32,.13)}
 burst(a.x,a.y+17,12,'#ffde42');sound(820,1180,.16);sound(1170,1670,.17,.07)
}
function pickStars(){
 if(boosted)return;
 for(let a of air)if(!a.got&&(!a.only||trip?.type===a.only)&&len(x-a.x,y-a.y)<(a.value===3?31:39)+(progress.magnet?22:0))award(a)
}
function setMode(m){mode=m;keys={};target=drag=null;axis=forward=0;neutral=null}
function tell(msg){notice=msg;noticeTime=time}
function stick(){
 let l=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
 let u=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);
 return [l||axis,u||(drag?drag.thrust:forward)]
}
function predict(frac){
 const [l,u]=stick(),v=speedY+u*(boosted?33:u<0?speedY+211:206);
 const dx=target==null?l*319*frac:clamp(target-x,-319*frac,319*frac);
 return {x:clamp(x+dx,-163,163),y:max(-84,y+v*frac)}
}
function hurt(reason){
 if(mode!=='play')return;
 if(life){
  life=progress.buoy=0;save();saved++;
  if(!trip){
   let next=course.filter(f=>!brittle(f)&&!broken(f)&&f.y>=y-115).sort((a,b)=>a.y-b.y)[0];
   if(next){x=loc(next);y=next.y;target=null;phase=0;land();tell('Buoy rescue!');return}
  }else{x=0;target=null;push=0;tell('Buoy rescue!');return}
 }
 cause=reason;setMode('fall');phase=0;ink=0;burst(x,y,38,'#a1f9ff');sound(420,63,.36);sound(205,62,.26,.17)
}
function land(){
 let f=surface(x,y);
 if(!f){hurt('Splash!');return}
 f.hitAt=time;
 if(brittle(f)){
  f.busted=true;burst(loc(f),f.y,35,'#a9faff');sound(1300,110,.2,0,'triangle');hurt('Thin ice!');return
 }
 hops++;launch=f.i;recordDistance(f.ref);boosted=f.type==='spring';manual=false;
 speedY=nextRef(launch+(boosted?2:1))-y;
 routeLog.push([f.i,f.type,f.base]);if(routeLog.length>60)routeLog.shift();
 if(boosted){skips++;sound(350,1425,.42);tell('Double jump!')}
 wake.push({x,y,t:time});burst(x,y,14,white);sound(285,570,.13,.005,'triangle');
 if(f.finish){
  won=true;setMode('finish');phase=0;noticeTime=time;ink=0;
  finishRun();
  for(let i=-1;i<=1;i++)burst(f.base+i*51,f.y+80,24,i===0?white:'#ffde42');
  [523,659,784,1046].forEach((n,i)=>sound(n,n,.36,i*.102));return
 }
 if(f.run){
  for(let a of course)if(a.i===f.i&&a!==f){a.busted=true;a.hitAt=-100}
  trip=f;y=f.y;push=0;
  if(f.type==='turtle'){x=loc(f);target=null}
  tell(({wind:'Spread your wings!',slide:'Dodge the holes!',turtle:'Steer your turtle!'})[f.type]);
  sound(310,923,.32);return
 }
 f.hits++
}
function travel(dt){
 let [l,u]=stick(),type=trip.type;
 let rate=(type==='wind'?309:type==='turtle'?212:246)/pace;
 let dx=target==null?l*284*dt:clamp(target-x,-284*dt,284*dt);
 x=clamp(x+dx+push*dt,-163,163);push*=Math.exp(-4.4*dt);
 y+=rate*dt*(1+.54*u);
 if(y>=far(trip)){
  y=far(trip);phase=0;recordDistance(y);speedY=nextRef(launch+1)-y;trip.busted=true;trip.hitAt=-100;
  trip=null;push=0;burst(x,y,17,'#defaff');sound(305,795,.21)
 }else recordDistance(trip.y+Math.floor((y-trip.y)/stepY)*stepY)
}
function ex(e,t=time){
 let a=(t-startTime)/pace;
 if(e.type!=='sword')return e.x+e.amp*(.73*sin(a*1.52+e.id)+.27*sin(a*2.61+e.id*2.7));
 // The fish accelerate out of their wakes and coast past the landing line.
 let hand=e.x>0?-1:1;
 let approach=(y-e.y)/152;
 const run=clamp((abs(approach)-.24)/1.17,0,1);
 const sweep=Math.sign(approach)*run*run*(3-2*run);
 return e.x+hand*(abs(e.amp)*(.88*Math.tanh(approach*1.68)+.12*sin(a*3.5+e.id*1.73))+
  sweep*(41+11*sin(a*2.4+e.id))*(sweep>0?1.42:clamp((143-abs(e.x)-abs(e.amp))/48,.25,1)))
}
function encounter(){
 if(boosted)return;
 for(let e of enemies){
  if(e.used||abs(e.y-y)>112)continue;
  let dx=x-ex(e),dy=y-e.y,d=len(dx,dy);
  if(e.type==='hoop'){if(trip?.type==='wind'&&d<48){e.used=true;award(e);sound(1300,1760,.18)}continue}
  if(e.type==='hole'){if(trip?.type==='slide'&&len(dx,dy*1.35)<48){e.used=true;hurt('Ice hole!')}continue}
  if(e.type==='seal'){if(trip?.type==='slide'&&d<48){e.used=true;push=(dx<0?-1:1)*(progress.grip?108:433);tell(progress.grip?'Skates held!':'Seal bump!');sound(165,631,.24)}continue}
  if(e.type==='octo'){
   if(d<77){
    e.used=true;e.hit=time;
    if(armour){armour=progress.coat=0;save();tell('Ink blocked!')}
    else{ink=2.35;sound(350,75,.42);sound(177,510,.17,.1);tell(navigator.maxTouchPoints?'Swipe to clear ink':'Press C to clear ink')}
   }continue
  }
  if(trip?.type==='wind'&&e.type!=='sword')continue;
  if(d<(e.type==='shark'?49:e.type==='orca'?44:30)){
   e.used=true;e.hit=time;hurt(e.type==='shark'?'Chomp!':e.type==='orca'?'Orca!':'Swordfish!');return
  }
 }
}
function tick(dt){
 if(!['home','play','fall','finish','map','shop','help'].includes(mode))return;
 time+=dt;
 if(!['play','fall','finish'].includes(mode))return;
 for(let e of effects){e.life-=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy-=565*dt}
 effects=effects.filter(e=>e.life>0);wake=wake.filter(e=>time-e.t<.86);
 if(mode==='finish'){if(time-noticeTime>1.05)setMode('over');return}
 if(mode==='fall'){fall+=dt;if(fall>.69)setMode('over');return}
 let old=x,prior=y;clock+=dt;seconds=clock/pace;ink=max(0,ink-dt);
 if(queued&&canGlide())glide();
 if(trip)travel(dt);
 else{
  let frac=min(dt/duration(),1-phase),p=predict(frac);
  x=p.x;y=p.y;phase+=frac;
  if(phase>=1-1e-9){phase=0;land()}
 }
 lag=clamp((lag+y-prior)*Math.exp(-dt*13),-19,19);
 lean+=((x-old)/(310*dt)-lean)*min(1,dt*13);lean=clamp(lean,-1,1);
 if(mode==='play'){pickStars();encounter()}
}



/* Orthographic 3D puffin. Ray / ellipsoid intersections with a depth buffer.
   Cache a single turn; the game never needs a remote texture or a GPU. */
const poses=[];
function pose(frame){
 if(poses[frame])return poses[frame];
 const k=2,N=224,canvas=document.createElement('canvas');canvas.width=canvas.height=N;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(N,N),rgb=im.data;
 const depth=new Float32Array(N*N).fill(-999);
 const p=frame>=72?.087:frame/72,angle=.61-tau*(p-sin(tau*p)*.56/tau),C=cos(angle),D=sin(angle);
 function ball(X,Y,Z,a,b,d,color,roll=0,pitch=0){
  // Object axes in camera space. The character faces down the course.
  let rx=cos(roll),ry=sin(roll),R=cos(pitch),T=sin(pitch);
  const coord=(u,v,w)=>[u,C*v+D*w,D*v-C*w];
  let [ox,oy,oz]=coord(X,Y,Z);
  let [ax,ay,az]=coord(rx/a,ry/a,0),[bx,by,bz]=coord(-ry*R/b,rx*R/b,T/b),[cx,cy,cz]=coord(ry*T/d,-rx*T/d,R/d);
  let xx=ax*ax+bx*bx+cx*cx,yy=ay*ay+by*by+cy*cy,zz=az*az+bz*bz+cz*cz;
  let xy=ax*ay+bx*by+cx*cy,xz=ax*az+bx*bz+cx*cz,yz=ay*az+by*bz+cy*cz;
  let radius=max(a,b,d)+1,X0=max(0,Math.floor(N/2+k*(ox-radius))),X1=min(N,N/2+k*(ox+radius));
  let Y0=max(0,Math.floor(N/2-k*(oy+radius))),Y1=min(N,N/2-k*(oy-radius));
  let red=color>>16,green=(color>>8)&255,blue=color&255;
  for(let j=Y0;j<Y1;j++)for(let i=X0;i<X1;i++){
   let u=(i-N/2)/k-ox,v=(N/2-j)/k-oy;
   let half=u*xz+v*yz,det=half*half-zz*(xx*u*u+yy*v*v+2*xy*u*v-1);
   if(det<0)continue;
   let z=(Math.sqrt(det)-half)/zz,ix=i+j*N;
   if(z+oz<=depth[ix])continue;
   depth[ix]=z+oz;
   let nx=xx*u+xy*v+xz*z,ny=xy*u+yy*v+yz*z,nz=half+zz*z,L=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
   nx*=L;ny*=L;nz*=L;
   const diffuse=clamp(-nx*.48+ny*.62+nz*.62,0,1);
   let spec=max(0,-nx*.26+ny*.36+nz*.895)**24*42,rim=(1-nz)**3*55;
   let lum=.64+.48*diffuse;
   ix*=4;rgb[ix]=red*lum+spec+rim*.4;rgb[ix+1]=green*lum+spec+rim*.8;rgb[ix+2]=blue*lum+spec+rim+14*(1-diffuse);rgb[ix+3]=255
  }
 }
 let flap=frame>=72?.65*sin(tau*frame/16):.6*cos(p*tau*2)-.24;
 for(let j of [-1,1]){
  ball(j*14,-16,-10,6,11,5,0x152147,.32*j);
  for(let t=0;t<3;t++)ball(j*(24+t*3),-3-t*3-10*sin(flap),0,15-t*1.6,6-t*.7,5,0x263965,-j*(flap+t*.15));
  ball(j*9,-24,3,7,4,10,0xff8413,j*.3);
  for(let q=-1;q<=1;q++)ball(j*9+q*3.8,-24,10-Math.abs(q),3,3,4,0xffab24)
 }
 ball(0,-8,0,18,17,15,0x1e315a);ball(0,-10,7,15,14,12,0xfffcf2);
 ball(0,11,0,21,19,18,0x20315a);
 for(let j of [-1,1]){
  ball(j*8,10,12,11,13,7,0xfff9eb);
  ball(j*9,11,18,3.8,5,2.8,0x151127);
  ball(j*9-1,13,20.5,1.45,1.55,.7,0xffffff);
  ball(j*14,6,17,3.4,1.55,1.35,0xff9180);
 }
 ball(0,6,19,7,5,6,0xffc116);ball(0,5,21,6,4.7,8,0xff6c0e);
 ball(0,17,-.2,21.1,3.7,18.3,0x9f4e15);
 ball(0,17,-.35,21.4,2,18.5,0xffb429);
 for(let j of [-1,1]){
  ball(j*5,28,-3,3.6,7,3.5,0x20315a,-j*.6,-.48);
  ball(j*10,23,10,10.4,9,6.8,0xe8820b,-j*.17,-.5);
  ball(j*10,24,11,9,8,6.7,0xffd241,-j*.17,-.5);
  ball(j*10,25,13,7.5,6.5,5.6,0x06b4ea,-j*.17,-.5);
  ball(j*10-2,28,17,2.9,1,.9,0xffffff,.4)
 }
 let [main,light,dark]=({mint:[0x04b78d,0x59ffbd,0x007d89],lilac:[0x8842fc,0xf28fff,0x5f2188],sun:[0xff9409,0xffec38,0xdb570e]})[progress.scarf]||[0xe11b34,0xff3c35,0xc21431];
 ball(0,-1,-1,20,5,18,main,-.08);ball(0,1,-1,20,3,18,light,-.07);
 ball(12,0,-15,6,6,5,main);
 ball(19,-5,-19,5,14,3,light,.82+sin(p*tau)*.28,.35);
 ball(14,-10,-20,4,13,2.6,dark,.22+cos(p*tau)*.35,.28);
 for(let q=N+1;q<depth.length-N-1;q++){
  let f=depth[q],edge=Math.min(depth[q-1],depth[q+1],depth[q-N],depth[q+N]);
  if(f>-999&&f-edge>4){let a=edge===-999?.12:.62;for(let n=0;n<3;n++)rgb[q*4+n]*=a}
  if(f===-999&&Math.max(depth[q-2],depth[q+2],depth[q-2*N]??-999,depth[q+2*N]??-999)>-999){
   rgb[q*4]=14;rgb[q*4+1]=29;rgb[q*4+2]=69;rgb[q*4+3]=255
  }
 }
 ctx.putImageData(im,0,0);poses[frame]=canvas;return canvas
}

const rand=i=>{let q=sin(i*74.27+4.23)*47373.213;return q-Math.floor(q)};
function sea(){
 let tint=(stage*.56+peak/14),i=Math.floor(tint)%3,t=clamp((tint%1-.65)/.35,0,1);
 const pools=[[0x479fcd,0x176fb7,0x07509b],[0x57e5b8,0x009db2,0x124780],[0x92bffb,0x4376cb,0x413a94]];
 const water=pools[i].map((col,k)=>'rgb('+[16,8,0].map(b=>Math.round((col>>b&255)*(1-t)+(pools[(i+1)%3][k]>>b&255)*t)).join(',')+')');
 c.fillStyle=grad(0,H,...water);c.fillRect(0,0,W,H);
 const offset=y*S;
 for(let i=0;i<7;i++){
  let a=(offset*.22+i*151)%(H+360)-215;
  path([[-100,a],[W*.3,a+146],[W*.7,a+70],[W+100,a+185],[W+100,a+220],[W*.6,a+110],[W*.15,a+220],[-100,a+86]],i%2?'#06229c08':'#a2f9ff06')
 }
 // Sunshafts, small shoals and submerged rock shelves.
 for(let j=0;j<6;j++){
  let a=(j*.275+time*.005)%1.6-.3;
  path([[a*W,0],[a*W+52,0],[a*W-.32*H+144,H],[a*W-.32*H,H]],'#e3ffff09')
 }
 for(let i=0;i<6;i++){
  let a=((offset*.7+rand(i)*1570)%(H+460))-215;
  let u=((rand(i+3)*W+time*22)%(W+310))-150;
  at(u,a,min(S,1.1),i%2?.5:-.4);
  for(let j=0;j<8;j++){
   at(rand(i*9+j)*133,rand(j*8+i)*91,.4+rand(j+8)*.54,sin(time*6+j)*.13);
   oval(0,0,13,4.5,'#03386d40');path([[-10,0],[-19,-6],[-17,0],[-19,6]],'#03386d40');c.restore()
  }c.restore()
 }
 for(let i=0;i<138;i++){
  let a=rand(i+80)*W+6*sin(time*.9+i),b=(offset*.93+rand(i*3.25)*(H+50))%(H+50)-25;
  let r=rand(i*.77)*14+2;
  path([[a-r,b],[a-r*.4,b-2],[a+r*.34,b+2],[a+r,b-1]],null,i%4?'#a4fbff34':'#0043992e',1.9);
  if(i%8===0)shine(a,b,max(0,sin(i+time*2.3))*9)
 }
 }

function sheet(f){
 let age=time-f.hitAt,r=f.r;
 if((broken(f)&&age>.45)||sy(f.y)<-r*S-105||sy(f.y)>H+r*S+50)return;
 let sub=broken(f)?min(1,age/.45):0;
 let jig=age<.44?sin(age*15)*5*(1-age/.44):0;
 at(sx(loc(f)),sy(f.y)+jig+sin(time*2+f.i)*2,S*(1-.28*sub));
 c.globalAlpha=1-sub;
 let pts=[];
 for(let i=0;i<=16;i++){
  let a=i*tau/16+f.i*2.76,d=r*(1+rand(36*f.i+i%16)*.075);
  pts.push([cos(a)*d,sin(a)*d*.89])
 }
 oval(0,17,r+6,r*.90+6,'#00578b60');
 for(let j=0;j<9;j++){
  let a=j*2.4+f.i+sin(time*1.8+j)*.09,span=.18+.24*rand(j+f.i);
  c.beginPath();c.ellipse(0,13,r+8+sin(j+time*3)*3,r*.9+7,0,a,a+span);
  c.strokeStyle='rgba(197,250,255,'+(.4+.32*sin(time*2+j))+')';c.lineWidth=j%3?2:3;c.stroke()
 }
 let lower=pts.map(([a,b])=>[a*.974,b+17]);
 path(lower,'#128fd3','#1168ad',3);
 for(let i=0;i<16;i++){
  if(pts[i+1][0]>pts[i][0])continue;
  let a=pts[i],b=pts[i+1],d=lower[i],e=lower[i+1];
  path([a,b,e,d,a],grad(a[1]-5,d[1]+5,'#bbfcff',i%2?'#3ecdfc':'#78e5ff','#0979dc'),'#228fd4',1.2);
  path([a,d,[(a[0]+b[0])*.5,(a[1]+b[1])*.5]],'#eeffff88')
 }
 path(pts,grad(-r,r,'#b5ebff','#fbfeff','#c7f2ff'),white,4);
 c.save();c.scale(.92,.9);path(pts,grad(-r,r,'#ffffff',brittle(f)?'#7fa8d2':'#fffcff','#ffffff'));c.restore();
 for(let i=0;i<8;i++){
  let u=rand(f.i*6+i)*tau;
  oval(r*.79*cos(u),r*.64*sin(u),2+i%4,1.6,'#a6d7f3bb')
 }
 if(!f.finish&&(f.thin||f.hits)){
  oval(0,0,r*.32,r*.28,'#46679288');for(let j=0;j<6;j++){
   at(0,0,1,j*tau/6+f.i);
   let p=[[r*.92,0],[r*.67,4],[r*.53,-9],[r*.38,-4],[r*.26,-12],[0,0]];path([[r*.53,-9],[r*.58,-23],[r*.8,-31]],null,'#275681',2.8);
   path(p,null,white,5);path(p,null,'#254975',3.6);c.restore()
  }
 }else if(f.move){
  for(let j of [-1,1]){at((r-13)*j,0);c.scale(j,1);path([[-4,-8],[4,0],[-4,8]],null,'#389fc6',4);c.restore()}
 }
 if(f.finish){
  at(-48,-54,.85);oval(2,0,35,12,'#197ac841');
  path([[-23,0],[-14,-67],[14,-67],[23,0],[-23,0]],white,navy,3);
  path([[-20,-16],[-17,-39],[17,-39],[20,-16]],'#ff3940');
  box(-18,-87,36,23,4,'#fff471',navy,4);box(-25,-68,50,6,2,'#1568ac',navy,3);
  path([[-23,-88],[0,-105],[23,-88],[-23,-88]],'#ff4542',navy,3);
  shine(0,-78,22+sin(time*4)*7);c.restore()
 }
 c.restore()
}

function gem(a){
 if(a.got||sy(a.y)<-30||sy(a.y)>H+80)return;
 at(sx(a.x),sy(a.y),S);
 oval(0,0,14,7,'#034a8477');path([[0,-4],[0,-13]],null,'#fff7b18c',2);
 let up=-18+4*sin(time*4+a.i);
 let glow=c.createRadialGradient(0,up,1,0,up,45);
 glow.addColorStop(0,'#ffed46c2');glow.addColorStop(1,'#ffed4600');
 oval(0,up,45,45,glow);star(0,up,21,.19*sin(time*3));shine(15,up-16,5+4*sin(time*5));c.restore()
}

const outline='#162853';
function eye(a,b,r,ang=0){
 at(a,b,r/8,ang);
 oval(0,0,7,9,white,outline,1.6);
 oval(0,1,4.3,6,'#151b37');oval(-1.2,-1.6,1.8,2.2,white);c.restore()
}
function turtle(swim=false){
 let q=sin(time*7);
 for(let i of [-1,1]){
  at(i*26,-8,1,i*q*.32);c.scale(i,1);
  shape('M0 -6 Q23 -31 43 -14 Q45 -7 31 7 Q17 19 0 12Z',grad(-22,15,'#c2ed6b','#48c877','#067477'),outline,3);
  oval(25,-7,5,4,'#23885f');oval(34,-11,3,2,'#23885f');c.restore();
  at(i*27,29,1,-i*.64);oval(0,0,11,19,'#41b380',outline,3);c.restore()
 }
 oval(0,-43+q*2,23,24,grad(-65,-20,'#e0ff7c','#79d553','#228a61'),outline,3);
 for(let i of [-1,1])eye(i*15,-51+q*2,6);
 oval(0,-54,5,3,'#59ae46');
 oval(0,5,48,49,'#ffd779',outline,3.6);
 oval(0,1,44,46,grad(-45,47,'#e6904e','#994431','#542644'),outline,2);
 for(let i=0;i<6;i++){
  at(0,1,1,i*tau/6);
  path([[-11,-19],[11,-19],[19,-36],[0,-42],[-19,-36],[-11,-19]],i%2?'#cb6740':'#b65536','#6d3331',2.5);
  path([[-12,-33],[0,-37],[10,-34]],null,'#ffa754',2);c.restore()
 }
 path([[-22,1],[-11,-18],[11,-18],[22,1],[11,20],[-11,20],[-22,1]],grad(-20,22,'#ffbf5e','#ce562a'),'#633138',3);
 if(!swim)path([[-10,5],[0,-6],[10,5]],null,'#fff7c1',5)
}
function shark(orca=false,bite=0){
 const top=orca?'#233654':'#7499d8',bot=orca?'#0b142f':'#285481';
 for(let i of [-1,1]){
  at(0,0);c.scale(i,1);
  shape('M30 -2 Q52 -3 64 22 Q40 19 28 12Z',bot,outline,2.7);c.restore()
 }
 shape('M-10 -29 Q-4 -66 9 -71 L13 -33Z',bot,outline,3);
 oval(0,-1,46,47,grad(-48,39,top,bot,'#365c8b'),outline,3);
 oval(0,13,43,33,grad(-19,46,'#b2dbea','#ffffff','#bcffff'),outline,2);
 for(let i of [-1,1]){
  if(orca){at(29*i,-22,1,.67*i);oval(0,0,6,14,white);c.restore()}
  eye(i*23,-14,7);path([[13*i,-17],[30*i,-25]],null,outline,4)
 }
 at(0,18,1);c.scale(1,.36+bite*.79);
 oval(0,0,34,21,'#4c1831','#162441',3);
 oval(0,11,19,8,'#ec5068');
 for(let j=-3;j<=3;j++){
  let px=j*8,b=18-Math.pow(j,2)*.83;
  path([[px-4,-b],[px+4,-b],[px,-b+11]],'#fffcdd');
  path([[px-4,b],[px+4,b],[px,b-7]],white)
 }c.restore()
}
function octo(spraying=0,seed=0){
 let t=time/pace+seed,q=sin(t*4.5);
 for(let i=0;i<8;i++){
  const w=t*3.8+1.91*i,side=sin(w),tip=sin(w-1.7);
  at(0,5,.94+.1*cos(w),tau*i/8+side*.16);
  c.beginPath();c.moveTo(0,18);
  c.bezierCurveTo(-13+side*9,38,15+side*9,32,9+tip*10,47);
  c.quadraticCurveTo(7+tip*14,57,17+tip*13,49+side*5);
  for(const [col,r] of [['#3e185f',14],['#9e40c4',10],['#cd60de',5]]){
   c.strokeStyle=col;c.lineWidth=r;c.stroke()
  }
  oval(9+tip*10,46,2,2,'#ffd9ff');c.restore()
 }
 c.scale(1+.035*q,1-.047*q);
 oval(0,-8,35,35,grad(-44,25,'#ff91df','#c039b4','#582687'),'#36195c',3);
 oval(-12,-31,9,4,'#ffc2f3');
 for(let j of [-1,1]){
  eye(j*13,-7,10,.25*j);oval(j*24,5,6,3,'#ef75b1');
  path([[6*j,-13],[18*j,-20]],null,'#401967',3)
 }
 oval(0,10,10+q,9+q,'#ff9cdf','#63135e',2);
 oval(0,11,5+spraying*3,4+spraying*3,'#1c1435')
}
function seal(){
 oval(0,2,37,28,grad(-24,31,'#ffead2','#ae7e76','#8a5561'),outline,2);
 for(let j of [-1,1]){
  oval(j*31,16,13,8,'#9a6764',outline,2);eye(14*j,-4,6);
  oval(j*8,8,11,9,'#fff5dc');path([[j*14,6],[j*37,1]],null,outline,1.5);
  path([[j*15,10],[j*35,12]],null,outline,1.5)
 }
 oval(0,2,6,4,outline)
}
function sword(t,lift){
 let beat=sin(t*11.3),bend=sin(t*11.3-1.18)*5,tail=sin(t*11.3-2.05);
 at(28,bend,1,tail*.58);
 shape('M-4 -2 Q5 -5 16 -17 Q15 -4 9 0 Q15 5 16 16 Q5 5 -4 3 Z',grad(-13,14,'#fff896','#ffb525','#fc7934'),outline,2);
 c.restore();
 at(-3,-8,1,.1*beat);
 shape('M-9 2 Q-6 -18 12 -19 Q8 -14 19 3 Z',grad(-19,1,'#4ce8ff','#0770c6'),outline,2);c.restore();
 c.beginPath();c.moveTo(-26,-3);c.bezierCurveTo(-12,-22,6,-15,28,bend-3);
 c.lineTo(29,bend+3);c.bezierCurveTo(6,6,-7,27,-26,3);c.closePath();
 paint(grad(-14,15,'#1558b6','#15bfe2','#bcfff9','#fff'),outline,2.4);
 shape('M-24 3Q-10 13 13 5Q-9 21 -24 3','#e7fdff');
 path([[-20,-3],[-56,-4],[-21,2]],'#e4fcff',outline,1.8);
 for(let i=0;i<3;i++)path([[i*5+1,-9+i],[i*5+3,-5+i]],null,'#11357b99',2);
 at(-4,3,1,.29*beat-lift*.26);shape('M0 0Q6 1 16 13Q1 13 0 0','#ffca46',outline,1.7);c.restore();
 eye(-14,-4,6);path([[-21,-8],[-11,-11]],null,outline,2)
}
// Short-lived broken crests, with independent spray thrown off each side.
function froth(seed,r,depth,power){
 const t=time/pace;
 for(let j=0;j<24;j++){
  let k=seed*35+j,a=rand(k+.3),u=(t*(.57+a*.52)+rand(k+7))%1;
  let side=j%2?1:-1,xx=side*r*(.1+.86*a+u*.29);
  let yy=depth*(1-a*a)+u*15+sin(4*t+k)*2+rand(k+.88)*8;
  c.globalAlpha=power*sin(Math.PI*u)*.86;
  c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+side*6,yy-1,xx+side*(9+8*a),yy-3-6*a);
  c.strokeStyle=j%3?'#d5fbff':'#5bdbff';c.lineWidth=1.2+a*2;c.stroke();
  if(j%3===0)oval(xx+side*11,yy-4-45*u*(1-u)*power,2+a,1+3*a,white)
 }
 c.globalAlpha=1
}
function breach(e,near){
 let t=time/pace+e.id*1.37,dist=e.y-y;
 let oct=e.type==='octo',height=clamp((250-abs(dist-14))/165,0,1);
 height=height*height*(3-2*height);
 let bob=sin(t*3.3)+.47*sin(t*5.1);
 let rise=oct?10+height*19:height*47;
 let level=oct?24:21;
 at(0,4,1,.07*sin(t*2.1));
 // A submerged body remains visible through the water before the breach.
 oval(0,0,oct?34:43,28,'#00376855');
 c.translate(0,oct?21-rise+bob*3:41-rise+bob*2);
 const body=()=>oct?octo(time-e.hit<.45?1:0,e.id):shark(e.type==='orca',height);
 c.save();c.globalAlpha=.24;body();c.restore();
 c.save();c.beginPath();c.moveTo(-92,-145);c.lineTo(92,-145);
 for(let j=92;j>=-92;j-=4)c.lineTo(j,level-(oct?21-rise:41-rise)+sin(j*.17+t*5)*2+cos(j*.083-t*2)*2-.003*j*j);
 c.closePath();c.clip();body();c.restore();c.restore();
 froth(e.id,oct?37:45,18,.36+.55*near);
 if(!oct&&dist<0&&dist>-255){
  let v=-dist/255;
  for(let i=0;i<23;i++){
   let a=rand(i+e.id*31)*tau;
   oval(cos(a)*(26+v*48),sin(a)*(14+v*34)+10,1+rand(i)*4,2,'rgba(218,251,255,'+(.67*sin(v*Math.PI))+')')
  }
 }
}
function critter(e){
 let py=sy(e.y),px=sx(ex(e)),t=e.type;
 if(py<-100*S||py>H+120*S||e.used&&(t==='hoop'||t==='hole'))return;
 let near=clamp(1-abs(e.y-y)/200,0,1);
 at(px,py,S);
 if(t==='hole'){
  c.scale(1,.76);const pts=[];
  for(let i=0;i<=16;i++){let a=i*tau/16,r=i%2?45:57;pts.push([r*cos(a),r*sin(a)])}
  path(pts,'#38baf8','#277ebb',3);
  c.scale(.88,.78);c.translate(0,8);path(pts,grad(-56,46,'#142a67','#154f83','#065bac'));c.restore();return
 }
 if(t==='hoop'){
  oval(0,0,27,10,'#0049794a');oval(0,-25,43,39,null,'#b6580a',10);
  oval(0,-26,43,39,null,'#ffda20',7);oval(0,-26,43,39,null,'#fff9af',2);
  star(0,-25,17,time*.4);shine(-32,-53,9+4*sin(time*6));c.restore();return
 }
 if(t==='seal'){seal();c.restore();return}
 if(t==='sword'){
  let t=time/pace+e.id*1.07,p=clamp((y-e.y+190+13*sin(e.id))/343,0,1),lift=4*p*(1-p);
  if(e.x<=0)c.scale(-1,1);
  oval(1,6,27-6*lift,8,'#0034644a');
  at(1,1,.97,.04*sin(t*3));
  c.translate(0,3-29*lift+sin(t*4)*1.8);
  c.rotate(.56*(1-p*2)+.045*sin(t*8));
  c.globalAlpha=.53+.47*min(1,lift*2.6);sword(t,lift);c.restore();
  c.translate(16+lift*17,1);froth(e.id,18,4,.86-.64*lift);
  c.restore();return
 }
 breach(e,near);
 c.restore()
}
function splatter(){
 if(ink<=0)return;
 const t=2.35-ink,w=min(W,H*.61);
 c.save();c.globalAlpha=clamp(ink/.6,0,1);
 let size=clamp(t*6,.07,1)*(.54+.46*clamp((ink-.5)/1.23,0,1));
 for(let i=0;i<8;i++){
  let a=i*2.4,dx=cos(a)*w*.24,dy=sin(a)*H*.23;
  at(W/2+dx*clamp(t*6,.07,1),H*.445+dy*clamp(t*6,.07,1)+t*15,w*size*(.125+.081*rand(i)),a);
  let pts=[];
  for(let j=0;j<=42;j++){let u=j*tau/42,r=1+rand(j+i*33)*.28;pts.push([r*cos(u),r*sin(u)])}
  path(pts,'#09071a','#09071a',.22);
  for(let j=0;j<7;j++){let u=j*2.77+i;oval(1.49*cos(u),1.53*sin(u),.045+.08*rand(j),.13,'#09071a')}
  c.restore()
 }
 c.restore()
}

function coast(){
 const width=W/S,height=H/S;
 // At the periphery the water darkens, leaving the central lane clear.
 if(width>520){
  const edge=c.createLinearGradient(0,0,W,0);
  edge.addColorStop(0,'#04295266');edge.addColorStop(.5-202/width,'#01224900');
  edge.addColorStop(.5+202/width,'#01224900');edge.addColorStop(1,'#04295266');
  c.fillStyle=edge;c.fillRect(0,0,W,H)
 }
 for(let i=-1;i<=1;i+=2){
  for(let j=0;j<5;j++){
   let yy=(y*.76+j*340+122*i+4000)%1700-280;
   let xx=i*(296+rand(j*17+i)*max(0,width/2-352));
   at(sx(xx),yy*S,S*(.38+.65*rand(j+i*55)),.3*i);
   oval(0,15,106,82,'#0a3f7c4d');
   let pts=[[-87,-20],[-65,-55],[-12,-67],[52,-56],[92,-21],[98,28],[55,59],[-30,61],[-82,35],[-87,-20]];
   c.translate(0,18);path(pts,'#1181b7','#a7ffffcc',6);c.translate(0,-18);
   path(pts,'#70cfe9','#99eaff',3);
   path([[-87,-20],[-65,-55],[-12,-67],[52,-56],[92,-21],[73,0],[21,37],[-59,29]],'#d7fcfc');
   path([[-52,6],[-11,-96],[29,-102],[62,10],[2,34]],'#3dace5');
   path([[-52,6],[-11,-96],[3,-42],[2,34]],'#a0f1ff');
   path([[-52,6],[-11,-96],[29,-102],[50,-31],[18,-57],[9,-24],[-12,-51],[-33,0]],'#edffff');
   path([[2,34],[29,-102],[39,-51],[24,-7]],'#62cbf9');
   for(let q=0;q<5;q++){
    let xx=(q*63%110)-60,yy=86+66*rand(q+i+j);at(xx,yy,.4+.5*rand(q+i));
    path([[-18,3],[-6,-11],[17,0],[11,12],[-18,3]],'#a7daff',white,3);c.restore()
   }c.restore()
  }
 }
}
function slip(f){
 const h=f.run,screen=sy(f.y);
 if(screen<-140*S||screen-h*S>H+100*S)return;
 at(W/2,screen,S);
 let pts=[];
 for(let i=0;i<2;i++){
  let dir=i?1:-1;
  for(let j=0;j<=28;j++){
   let p=(i?28-j:j)/28;
   pts.push([dir*(181+rand(j*3+i)*15),-p*h]);
  }
 }
 pts.push([121,46],[55,66],[-58,72],[-140,41],pts[0]);
 c.translate(0,18);path(pts,'#309fd8','#c1ffffab',6);c.translate(0,-18);
 path(pts,grad(0,-h,'#b4e8fd','#effbff','#c5eeff','#f4fdff'),white,6);
 for(let j=0;j<67;j++){
  let u=(rand(j)-.5)*355,v=-rand(j+.22)*h;
  path([[u,v],[u-1,v+rand(j)*59]],null,j%2?'#ffffffba':'#99d8f650',1+j%4)
 }
 for(let j=0;j<4;j++){
  let v=-j*h/4;
  for(let k of [-1,1]){
   path([[k*137,v-15],[k*149,v-28],[k*161,v-15]],null,'#68bbee',5);
   path([[k*137,v],[k*149,v-13],[k*161,v]],null,'#68bbee',5)
  }
 }
 c.restore()
}
function updraft(f){
 at(sx(f.base),sy(f.y),S);
 oval(0,0,61,51,grad(-50,55,'#7456e7','#374cc5','#13dce1'),white,4);
 for(let j of [-1,1]){
  at(j*15,-2);c.scale(j,1);shape('M-9 14Q-18 -7 29 -23Q31 -11 18 -5 Q25 3 8 6 Q18 14 -9 14Z',white);c.restore()
 }
 for(let i=0;i<4;i++){
  let p=(i*.25+time*.8)%1;
  c.globalAlpha=1-p;oval(0,-p*90,61-p*14,51-p*24,null,'#c8fffb',4)
 }
 c.restore()
}
function bonusStar(a){
 if(a.got||sy(a.y)<-65||sy(a.y)>H+70)return;
 at(sx(a.x),sy(a.y),S);
 oval(0,2,16,6,'#083b7966');
 c.translate(0,-18+3*sin(4*time+a.i));
 let glow=c.createRadialGradient(0,0,3,0,0,42);
 glow.addColorStop(0,'#ffd4fd');glow.addColorStop(1,'#eb56ff00');
 oval(0,0,42,42,glow);
 let pts=Array.from({length:11},(_,j)=>[sin(tau*j/10)*(j%2?14:24),-cos(tau*j/10)*(j%2?14:24)]);
 path(pts,'#92359f','#68207e',7);
 path(pts,grad(-24,24,'#ffb6f1','#ff43ac','#bd1aad'),'#fff9ed',3);
 label('3',0,1,22,white,'#ab1467',3);shine(18,-13,7+sin(time*4)*3);c.restore()
}
function jumpPad(f){
 if(sy(f.y)<-80*S||sy(f.y)>H+80*S)return;
 at(sx(f.base),sy(f.y)+sin(time*2+f.i)*2,S);
 oval(0,0,f.r-8,f.r*.89-8,grad(-44,44,'#30efc3','#00ae9b','#08788c'),'#05677e',3);
 for(let i of [-10,9]){
  let u=i+sin(time*5)*3;
  path([[-21,u+6],[0,u-7],[21,u+6]],null,'#006d85',12);
  path([[-21,u+5],[0,u-8],[21,u+5]],null,'#fcffdf',8)
 }
 c.restore()
}
function bird(){
 let type=trip?.type,slide=type==='slide',fly=type==='wind',ride=type==='turtle';
 const sink=mode==='fall'||(mode==='over'&&!won);
 let h=trip?0:heightAt(phase),k=fly?1.52:ride?.84:slide?.98:won?1.3:.92+.83*h;
 at(sx(x),sy(y),S);
 const trail=progress.trail;
 if(trail&&trail!=='plain'&&!sink&&!won){
  for(let j=0;j<20;j++){
   let age=(j/20+time*1.51)%1;
   let u=(j%2?1:-1)*(16+12*sin(age*6+j*2.41))-age*lean*113,v=age*151+9;
   c.globalAlpha=(1-age)*.93;
   if(trail==='bubbles'){
    oval(u,v,3+age*6,3+age*6,'#90ecff66','#cbfbff',1.5);oval(u-1,v-2,1.4,1.4,white)
   }else shine(u,v,(1-age)*(j%3?8:14),trail==='aurora'?['#6cffbf','#f399fc','#9ffaff'][j%3]:'#ffdf43')
  }
  c.globalAlpha=1
 }
 if(boosted&&!sink){
  for(let j of [-1,1])for(let i=0;i<8;i++){
   let t=(i/8+time*2)%1;
   c.globalAlpha=1-t;
   shine(j*(25+sin(i*5)*12),t*95,12*(1-t),'#a2ffef')
  }
  c.globalAlpha=1;k*=1+h*.17
 }
 if(sink){
  for(let j=0;j<3;j++)oval(0,0,20+fall*87+j*9,13+fall*61+j*6,null,'#c9faffbd',2);
  c.beginPath();c.rect(-95,-164,190,180);c.clip()
 }else{
  if(ride||slide||fly)for(let j of [-1,1]){
   let d=fly?46:ride?33:12;
   for(let i=0;i<7;i++){
    let a=(i*.143+time*1.3)%1;
    oval(j*(d+(ride?18:6)*a+sin(i*12+time*5)*4),a*109+10,4+3*a,7+a*2,'#ffffff75')
   }
  }
  if(ride)turtle(true);
  oval(0,5,ride?19:27-h*6,ride?15:20-h*5,'rgba(8,26,62,'+(fly?.21:.42-h*.18)+')')
 }
 let anim=won?41:fly||manual?72+Math.floor((time*26)%16):slide?8:ride?0:Math.round(phase*72)%72;
 c.translate(0,sink?fall*127-8:fly?-32+sin(time*8)*5:slide?-6:ride?-7+sin(time*7)*2:-10-h*9);
 c.rotate(lean*.42);c.scale(k,k);
 if(won)c.scale(1,-1);
 if(!trip&&!won&&!sink&&phase<.085)c.scale(1+.17*(1-phase/.085),1-.21*(1-phase/.085));
 c.drawImage(pose(anim),-56,-56,112,112);c.restore()
}
function game(){
 sea();coast();
 let half=min(W/2,201*S),left=W/2-half;
 if(left>0){
  for(let side of [-1,1]){
   at(W/2,0);c.scale(side,1);
   const shade=c.createLinearGradient(half,0,half+left,0);
   shade.addColorStop(0,'#001d48a1');shade.addColorStop(.08,'#08245569');shade.addColorStop(1,'#061b46a1');
   c.fillStyle=shade;c.fillRect(half,0,left,H);
   path([[half,0],[half,H]],null,'#bcfbff96',2.5);
   c.restore()
  }
 }
 c.save();c.beginPath();c.rect(left,0,2*half,H);c.clip();
 for(let f of course)if(f.type==='slide')slip(f);
 for(let f of course){
  if(f.type==='slide'||f===trip)continue;
  if(f.type==='turtle'){
   if(!broken(f)&&abs(f.y-y)<900){
    at(sx(f.base),sy(f.y)+sin(time*3)*S*3,S*1.22,.05*sin(time*2));oval(0,6,55,56,'#0b518966');turtle();froth(f.i,46,39,.57);c.restore()
   }
  }else{sheet(f);if(f.type==='wind'&&!f.busted)updraft(f);if(f.type==='spring'&&!f.hits)jumpPad(f)}
  if(f.run&&f.base&&!f.busted&&f.y-y>55&&f.y-y<850){
   at(sx(f.base),sy(f.y)-77*S,S);
   let wings=f.type==='wind';
   box(-49,-14,98,28,14,wings?'#523ac1':'#007b77',white,2);
   label(wings?'SPEED':'STARS',0,1,18,white,null);c.restore()
  }
 }
 for(let w of wake){
  let t=(time-w.t)/.86;
  at(sx(w.x),sy(w.y),S);
  for(let i=0;i<19;i++){
   let a=tau*i/19+rand(i)*.19,r=55+rand(i+1)*18+t*(44+rand(i+4)*45);
   c.globalAlpha=(1-t)**2*.8;
   c.beginPath();c.ellipse(0,7,r,r*.87,0,a,a+.07+rand(i+.5)*.23);
   c.strokeStyle='#d2faff';c.lineWidth=4*(1-t)+.5;c.stroke()
  }
  c.restore()
 }
 c.globalAlpha=1;
 for(let e of enemies)if(e.type!=='hoop'||trip?.type==='wind')critter(e);
 for(let a of air)if(!a.only||trip?.type===a.only)a.value===3?bonusStar(a):gem(a);
 if((assist||manual)&&!trip&&mode==='play'){
  let p=predict(1-phase),f=surface(p.x,p.y,time+(1-phase)*duration());
  oval(sx(p.x),sy(p.y),28*S,22*S,'#ffffff30',f&&!brittle(f)?'#0cbda6':'#ef314b',4)
 }
 bird();
 for(let e of effects){
  c.globalAlpha=min(1,e.life*5);
  if(e.col==='#ffde42')shine(sx(e.x),sy(e.y),e.life*21,e.col);
  else oval(sx(e.x),sy(e.y),e.life*7*S,e.life*9*S,e.col)
 }
 c.globalAlpha=1;splatter();c.restore();
 let b=min(1,half/250);
 at(left+12*b,15*b,b);box(0,0,119,49,24,'#063668e6',white,2.7);
 star(27,25,18+max(0,9-(time-stamp)*37));label(endless?claimed:claimed+'/'+starGoal(),76,27,24,!endless&&claimed>=starGoal()?'#acff8e':white,null);c.restore();
 label(endless?metres()+' m':seconds.toFixed(1)+' / '+par()+'s',W/2,34*b,26*b,!endless&&seconds>par()?'#ffba92':white);
 if(!endless){
  at(W/2,59*b,b);box(-67,-5,134,10,5,navy,white,2);
  if(peak)box(-65,-3,130*min(1,peak*stepY/goal),6,3,'#ffdf24');c.restore()
 }
 button('pause',W-left-42*b,43*b,49*b,49*b,null,true);
 button('sound',W-left-104*b,43*b,49*b,49*b,null,true);
 if(mode!=='play')return;
 if(time-lastPick<.94){
  at(left+80*b,(111-29*(time-lastPick))*b,b);
  box(-66,-18,132,36,18,'#96267a',white,2);label('+3 stars',0,1,24,white,null);c.restore()
 }
 const px=left+88*b,py=H-49*b;
 if(charge===3)button('glide',px,py,149*b,54*b,queued?'Queued':navigator.maxTouchPoints?'Glide':'G  Glide',queued);
 else{
  at(px,py,b);box(-75,-23,150,46,23,'#062b56ed','#a0f2fd',2);
  for(let j=0;j<3;j++){
   if(j<charge)star(-53+24*j,0,11);
   else oval(-53+24*j,0,7,7,'#214e79','#93bde8',2)
  }
  label('Glide',34,1,21,'#fff',null);c.restore()
 }
 let msg=notice&&time-noticeTime<1.36?notice:clock<1.8?'Arrows or drag to steer':clock<3.8&&stage===0?'3 gold stars charge Glide':trip?({wind:'Flight',turtle:'Turtle ride',slide:'Ice slide'})[trip.type]:'';
 if(msg){
  let w=16+msg.length*11;
  at(W/2+81*b,H-49*b,b*min(1,314/w));
  box(-w/2,-19,w,38,19,'#052958c9');label(msg,0,1,21,white,null);c.restore()
 }
}

function selectStage(id){
 stage=id%tracks.length;endless=id===tracks.length;readBest();start()
}
function chart(){sea()}
function panel(){
 let help=mode==='help',pause=mode==='pause',s=min(1,W/506,H/680),ww=454*s,hh=(help?560:418)*s,m=W/2,y=H/2;
 c.fillStyle='#061e55aa';c.fillRect(0,0,W,H);buttons=[];
 box(m-ww/2,y-hh/2+6,ww,hh,34*s,'#49c7ef',navy,6);
 box(m-ww/2,y-hh/2,ww,hh-6,34*s,grad(y-hh/2,y+hh/2,white,'#c1eeff'),navy,5);
 let title=help?'Field guide':pause?'Paused':won?'Made it!':cause;
 label(title,m,y-hh/2+16*s,(title.length>9?44:53)*s,'#ffe24a',navy,9*s,'Lucky');
 const line=(str,dy,sz=24)=>label(str,m,y+dy*s,sz*s,navy,null);
 const btn=(id,dy,txt,w,h,blue=false,dx=0)=>button(id,m+dx*s,y+dy*s,w*s,h*s,txt,blue);
 if(help)button('back',m+ww/2-8*s,y-hh/2+6*s,47*s,47*s,null,true);
 if(help){
  line('Drag or use arrows to steer.',-200);
  line('Up adds distance. Down pulls you back.',-166,20);
  line('Chevrons skip a row. Pink stars give 3.',-134,20);
  line('Fly for speed or surf for more stars.',-102,20);
  line('Avoid cracks, holes and sharp teeth.',-70,20);
  line('Swipe or press C to clear ink.',-38,20);
  line('3 gold stars charge Glide. Tap or press G.',-6,20);
  line('Glide skips a row. Bank badges by finishing.',20,18);
  btn('slow',72,'Relaxed',158,48,pace===1,-87);
  btn('classic',72,'Classic',158,48,pace!==1,87);
  btn('assist',132,assist?'Landing guide on':'Landing guide off',230,43,true);
  btn('play',212,'PLAY',207,62)
 }else{
  button('home',m-ww/2+11*s,y-hh/2+11*s,49*s,49*s,null,true);
  line(endless?metres()+' m':trackName(),-123,36);
  line(endless?'Stars   '+claimed+'      Best   '+best+' m':claimed+' / '+starGoal()+' stars      '+seconds.toFixed(1)+' / '+par()+' s',-81,23);
  if(pause){
   btn('resume',10,'RESUME',246,62);
   if(navigator.maxTouchPoints&&'DeviceOrientationEvent' in window)btn('tilt',89,tilt?'Tilt on':'Enable tilt',181,41,true);
   else btn('assist',89,assist?'Landing guide on':'Landing guide off',216,41,true);
   btn('map',151,'Courses',155,40,true)
  }else{
   if(won){
    for(let j=0;j<3;j++){
     let px=m+(j-1)*124*s,earned=marks()&(1<<j);
     if(earned)star(px,y-37*s,19*s);else oval(px,y-37*s,13*s,13*s,'#abcde6','#689bc3',2*s);
     label(['Finish','Stars','Time'][j],px,y-8*s,20*s,earned?navy:'#426d90',null);
     label(rating&(1<<j)?'This run':earned?'Saved':'Open',px,y+11*s,15*s,earned?'#076683':'#426d90',null)
    }
   }else{
    if(!endless)line(metres()+' of '+Math.round(goal/stepY)*10+' m',-45,21);
    line(cause==='Thin ice!'?'Aim for unbroken snow.':cause==='Chomp!'?'Steer around the shark.':'Try a different line.',-8,19)
   }
   const next=won&&stage<tracks.length-1;
   btn(next?'next':'retry',68,next?'NEXT':won?'AGAIN':'RETRY',235,60);
   btn('map',143,'Courses',151,45,true,-85);if(!won||next)btn(won?'retry':'shop',143,won?'Replay':'Shop',151,45,true,85);
   else btn('home',143,'Home',151,45,true,85)
  }
 }
}
let previousMenu='home';
function draw(){
 c.lineCap=c.lineJoin='round';buttons=[];
 bridge.scene(mode);
 if(mode==='map'||mode==='shop')chart();
 else if(['home','help'].includes(mode))home();
 else game();
 if(['help','pause','over'].includes(mode))panel();
 if(mode==='shop')buttons=[];
 if(notice&&mode==='pause')label(notice,W/2,H*.86,22);
 cvs.style.cursor=hover?'pointer':'default'
}
function action(id){
 unlock();hover='';
 if(id.startsWith('stage'))return selectStage(Number(id.slice(5)));
 switch(id){
  case 'map':setMode('map');break;
  case 'shop':previousMenu=mode;notice='';setMode('shop');break;
  case 'back':setMode(mode==='shop'?previousMenu:'home');notice='';break;
  case 'glide':glide();break;
  case 'assist':assist=!assist;break;
  case 'sound':muted=!muted;break;
  case 'play':case 'retry':start();return;
  case 'next':selectStage(stage+1);return;
  case 'infinite':selectStage(tracks.length);return;
  case 'pause':case 'resume':pause();break;
  case 'full':fullscreen();break;
  case 'help':setMode('help');break;
  case 'home':setMode('home');break;
  case 'tilt':enableTilt();break;
  case 'classic':case 'slow':pace=id==='classic'?1:1.35;break;
 }
 sound(580,810,.095);draw()
}
const round=n=>Math.round(n*1000)/1000;
window.render_game_to_text=()=>JSON.stringify({mode,course:trackName(),stage,endless,pace,muted,tilt,assist,best,bank,cleared,buttons:mode==='map'?[...tracks.map((_,i)=>'stage'+i),'infinite','home']:buttons.map(b=>b.id),
 ...(['home','map','help','shop'].includes(mode)?{}:{
 units:'x right, y forward. Flight from wing pads, turtle surf, and slide are automatic. Time in seconds.',
 movement:trip?.type||'hop',endOfRide:trip?far(trip):null,cause,ink:round(ink),life,armour,claimed,saved,won,hops,meters:metres(),launch,x:round(x),y:round(y),phase:round(phase),secondsLeft:trip?null:round((1-phase)*duration()),prediction:trip?null:predict(1-phase),
 charge,queued,manual,boosted,skips,bonuses,rating,seconds:round(seconds),routeLog,par:endless?null:par(),starGoal:endless?null:starGoal(),badges:endless?0:marks(),
 platforms:course.filter(f=>!broken(f)&&abs(f.y-y)<850).map(f=>({id:f.i,type:f.type,cracked:brittle(f),x:round(loc(f)),base:f.base,ref:f.ref,y:f.y,r:f.r,finish:f.finish})),
 hazards:enemies.filter(e=>!e.used&&abs(e.y-y)<735).map(e=>[e.type,round(ex(e)),e.y]),
 stars:air.filter(a=>!a.got&&(!a.only||trip?.type===a.only)&&abs(a.y-y)<735).map(a=>[a.x,a.y,a.value])})});

function pause(){
 if(mode==='play'){notice='';setMode('pause')}
 else if(mode==='pause'){notice='';setMode('play')}
}
async function enableTilt(){
 if(tilt){tilt=false;axis=forward=0;notice='';return}
 try{
  if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error();
  tilt=true;neutral=null;notice='Hold still and resume';
 }catch{notice='Tilt unavailable. Drag to steer.'}
}
window.addEventListener('deviceorientation',e=>{
 if(!tilt||e.gamma==null||e.beta==null||mode!=='play')return;
 const orientation=screen.orientation?.angle??window.orientation??0;
 const a=orientation===90?e.beta:orientation===270||orientation===-90?-e.beta:orientation===180?-e.gamma:e.gamma;
 
 const b=orientation===90?-e.gamma:orientation===270||orientation===-90?e.gamma:orientation===180?-e.beta:e.beta;
 neutral??=[a,b];
 const sens=u=>Math.sign(u)*min(1,max(0,abs(u)-2)/17);
 axis=sens(a-neutral[0]);forward=sens(neutral[1]-b)
});
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 else if(document.fullscreenEnabled)document.documentElement.requestFullscreen().catch(()=>{})
}
function pointer(e){
 let r=cvs.getBoundingClientRect(),px=(e.clientX-r.left)*W/r.width,py=(e.clientY-r.top)*H/r.height;
 let hit=buttons.find(b=>abs(b.x-px)<=b.w/2&&abs(b.y-py)<=b.h/2);
 hover=hit?.id||'';
 if(e.type==='pointerdown'&&hit){
  // iPhones only grant motion access when a finger lifts.
  if(hit.id==='tilt'&&e.pointerType!=='mouse'){tiltTap=true;return}
  action(hit.id);return
 }
 if(mode==='play'&&(e.type==='pointerdown'||cvs.hasPointerCapture(e.pointerId))){
  if(e.type==='pointerdown'){cvs.setPointerCapture(e.pointerId);drag={y:py,thrust:0}}
  if(drag&&ink>0){
   if(drag.wipe)ink=max(0,ink-len(px-drag.wipe.x,py-drag.wipe.y)*.014);
   drag.wipe={x:px,y:py};return
  }
  if(drag)drag.thrust=clamp((drag.y-py)/(H*.14),-1,1);
  target=max(-163,min(163,(px-W/2)/S))
 }
}
let tiltTap=false;
cvs.addEventListener('pointerup',()=>{unlock();if(tiltTap){tiltTap=false;enableTilt()}});
cvs.onpointerdown=pointer;cvs.onpointermove=pointer;
cvs.onlostpointercapture=()=>{drag=null;if(tilt)target=null};
cvs.onpointerleave=()=>hover='';
addEventListener('keydown',e=>{
 if(e.repeat||bridge.blocked()||(e.code!=='Escape'&&e.target.closest?.('button,input')))return;
 keys[e.code]=true;
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD'].includes(e.code)){target=null;e.preventDefault()}
 if(e.code==='KeyB'&&mode==='home')action('map');if(mode==='map'&&/^Digit[1-9]$/.test(e.code))selectStage(Number(e.code.slice(5))-1);
 if(e.code==='KeyF')fullscreen();
 if(e.code==='KeyG'&&mode==='play')action('glide');
 if(mode==='play'&&e.code==='KeyC')ink=0;if(e.code==='KeyM')action('sound');
 if(e.code==='KeyH'&&mode==='home')action('help');
 if(e.code==='KeyP'||e.code==='Escape'){
  if(mode==='help'||mode==='shop')action('back');else if(mode==='map')action('home');else pause()
 }
 if(['Space','Enter'].includes(e.code)){e.preventDefault();if(mode==='over'&&won&&stage<tracks.length-1)action('next');else if(['home','over','help'].includes(mode))action('play');else pause()}
});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{keys={};if(mode==='play')pause()});
addEventListener('resize',resize);readBest();

let last=performance.now(),acc=0;
function step(seconds){
 acc+=seconds;
 while(acc+1e-10>=1/120){tick(1/120);acc-=1/120}
 draw()
}
function frame(now){step(min(.06,max(0,(now-last)/1000)));last=now;requestAnimationFrame(frame)}
window.advanceTime=ms=>{step(ms/1000);last=performance.now()};
resize();Promise.all([document.fonts.load('100px Lucky'),document.fonts.load('30px Lilita'),backdrop.decode()]).then(draw);
requestAnimationFrame(frame);

function buy(item){
 const {id,cost,slot}=item;
 if(mode!=='shop')return;
 progress.owned??={};
 const equipped=slot==='gear'?progress[id]:progress[slot]===id;
 if(equipped)return;
 const price=slot!=='gear'&&progress.owned[id]?0:cost;
 if(bank<price)return;
 bank-=price;
 if(slot==='gear')progress[id]=1;
 else{progress.owned[id]=true;progress[slot]=id;if(slot==='scarf')poses.length=0}
 save();sound(750,1200,.18);sound(1200,1630,.19,.12)
}
return {tracks,buy,open(id){cvs.focus();action(id);draw()},reset(){stage=0;endless=false;poses.length=0;readBest();setMode('home');draw()}};
};


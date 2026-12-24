/* Animated title panorama. Draw everything in local coordinates so the sea
   and islands fill widescreen, with the same playable centre on a phone. */
const skies=[
 ['#289fdc','#86e2fa','#fff2b6','#ffa972','#41d7e7','#0086c8','#064689'],
 ['#6057b7','#f18b97','#ffca89','#ffd87b','#d18099','#6063bb','#222e78'],
 ['#009ce1','#55ebea','#fff7be','#ffda87','#18e0c4','#00a8ba','#046689'],
 ['#375993','#7eacc6','#d2e3e0','#aec8d7','#66aac2','#336b9e','#163762'],
 ['#5d99b5','#b2dcdc','#fce8cc','#f0cda4','#78c5cb','#4586aa','#214880'],
 ['#037deb','#5bdeff','#e8fffa','#8ee8ff','#15dceb','#0075ce','#06367b'],
 ['#111244','#23326f','#13699d','#46f6cc','#276cae','#123c82','#070f40'],
 ['#5186d4','#9eccef','#f4f8ff','#d7eeff','#94daff','#3a91ce','#133875']
];
function glacier(px,py,k,flip,far){
 at(px,py,k);c.scale(flip,1);
 const side=far?'#77acd4':'#3086c3',mid=far?'#a1d4eb':'#5fcef1';
 shape('M-144 0 L-110 -39 L-90 -41 L-50 -96 L-23 -103 L-7 -128 L12 -135 L67 -60 L90 -58 L145 1Z',mid);
 shape('M-144 0 L-110 -39 L-90 -41 L-50 -96 L-23 -103 L-7 -128 L12 -135 L67 -60 L90 -58 L114 -32 L72 -49 L42 -47 L17 -91 L-6 -72 L-20 -84 L-58 -63 L-94 -12Z','#f4feff');
 shape('M12 -135 L67 -60 L44 -66 L63 -32 L32 -41 L-4 0 L17 -91 L39 -68Z',side);
 shape('M-50 -96 L-38 -88 L-20 -84 L-58 -63 L-92 -12Z','#d3faff');
 shape('M-95 0 L-58 -63 L-20 -84 L-56 -17 L-10 0 M64 0 L90 -58 L145 1Z',side);
 shape('M90 -58 L117 -28 L98 -36 L89 -29 L74 -28Z',white);
 if(!far){
  shape('M-140 0 L-96 -23 L-69 -15 L-48 -28 L-5 -16 L35 -39 L65 -14 L93 -22 L144 0Z','#a5ecff');
  shape('M-144 0 L-96 -23 L-97 -10 L-69 -15 L-48 -28 L-57 -4 L-5 -16 L-25 0 M0 0 L35 -39 L26 -11 L65 -14 L67 0Z','#4baee4');
  oval(0,1,151,3,'#d4fdff')
 }
 c.restore()
}
function beacon(px,py,k,t){
 at(px,py,k);
 oval(0,4,100,8,'#09398155');oval(0,0,95,6,'#a6faff');
 shape('M-91 0L-66 -20L-44 -19L-29 -39L26 -44L55 -19L70 -23L89 0Z','#245887');
 shape('M-91 0L-66 -20L-44 -19L-29 -39L26 -44L55 -19L70 -23L89 0L55 -8L22 -26L-5 -15L-28 -21L-48 -7L-64 -12Z','#bcf4ff');
 shape('M-29 -39L-17 -116H17L29 -39Q0 -32 -29 -39Z','#fff5cf',navy,3);
 shape('M-22 -88L20 -98L23 -79L-25 -68Z M-28 -48L26 -59L29 -39Q0 -32 -29 -39Z','#ff4c3c');
 shape('M7 -114L16 -114L28 -40L10 -37Z','#49347844');
 box(-6,-59,12,22,6,navy);box(-4,-95,8,12,3,navy);
 box(-14,-143,28,26,2,'#fff5aa',navy,3);
 box(-23,-120,46,7,3,'#ff4732',navy,3);
 shape('M-20 -143 L0 -160 L20 -143Z','#f94137',navy,3);
 oval(0,-161,3,4,navy);
 const glow=c.createRadialGradient(0,-131,2,0,-131,46);
 glow.addColorStop(0,'#fffdaf');glow.addColorStop(1,'#ffb50000');oval(0,-131,46,46,glow);
 shine(0,-131,9+4*sin(t*3));c.restore()
}
function berg(px,py,r,t,hero=false){
 at(px,py+sin(t*1.75+px)*2,r/100);
 oval(0,14,117,38,'#02398344');oval(0,16,109+sin(t*2)*3,34,null,'#b6ffffac',2);
 shape('M-101 -3L103 -3L96 20L65 39L-6 47L-70 37L-93 22Z',grad(4,45,'#d2ffff','#56cbff','#078ae1'),'#1876b9',2);
 shape('M-93 22L-99 -2L-72 18L-70 37 M-36 42L-33 25L-22 44 M-6 47L-8 32L41 25L31 43 M65 39L63 19L102 -2L96 20Z','#0478d366');
 shape('M-100 -6L-86 -21L-31 -34L40 -30L84 -20L102 -3L95 9L63 23L-8 32L-70 21L-97 7Z',grad(-30,33,'#b1eaff',white,'#c8f5ff'),white,4);
 if(hero){oval(0,-3,48,12,'#559ac066');for(let i=0;i<9;i++)oval(sin(i*4)*75,cos(i*4)*17,3,1.5,'#79c3eb')}
 c.restore()
}
function birdModel(px,py,k,t){
 at(px,py+sin(t*3)*2,k,.04*sin(t*2));c.scale(1,-1);c.imageSmoothingQuality='high';
 c.drawImage(pose(poses[119]?104+Math.floor(t*9)%16:104),-56,-56,112,112);c.restore()
}
function panorama(k){
 const t=calm.matches?0:time,sky=skyFor(stage),p=skies[sky],night=sky===6,v=H*.376,w=W/2,dx=min(W*.373,455*k),wide=W/k;
 c.fillStyle=grad(0,v,p[0],p[1],p[2],p[3]);c.fillRect(0,0,W,v+1);
 const sun=w-dx*.77;
 if(night){
  for(let i=0;i<64;i++)shine(rand(i)*W,rand(i+200)*v,1+rand(i+37)*2*k);
  for(let i=0;i<W;i+=3){
   const u=i/W,h=sin(u*10+t*.4)*26*k+v*.59;
   c.fillStyle=grad(h-115*k,h+34*k,'#41ffe600','#41ffe622','#3affbb60','#3affbb00');
   c.fillRect(i,h-115*k,3,149*k)
  }
 }
 const halo=c.createRadialGradient(sun,v-26*k,18*k,sun,v-26*k,140*k);
 halo.addColorStop(0,night?'#a6ffed8a':'#fff9a9');halo.addColorStop(1,'#fff7c000');
 oval(sun,v-26*k,140*k,140*k,halo);oval(sun,v-26*k,37*k,37*k,'#fffddc');
 if(!night)for(let i=0;i<16;i++){
  at((rand(i+14)*(W+300*k)+t*(3+i%5)*k)%(W+300*k)-150*k,v*(.08+rand(i+100)*.75),k*(.3+rand(i+75)*.9));
  c.globalAlpha=.2+rand(73+i)*.53;
  shape('M-116 0 Q-116 -10 -64 -11 Q-51 -34 -22 -26 C-5 -72 52 -54 58 -24 Q83 -31 96 -10 Q128 -9 129 0Z',grad(-48,0,'#fff',p[2]));c.restore()
 }
 for(let i=0;i<=Math.ceil(wide/125);i++)glacier(i*125*k,v,k*(.46+.38*rand(34+i)),i%2?1:-1,true);
 c.fillStyle=grad(v,H,...p.slice(4));c.fillRect(0,v,W,H-v);
 for(let i=0;i<42;i++){
  const q=(i/42+t*.042)%1;
  oval(sun+(rand(i+6)-.5)*(65+q*130)*k,v+q*H*.32,(4+rand(i+10)*46)*k,(1+q)*k,'rgba(255,246,176,'+(.82*(1-q))+')')
 }
 for(const j of [-1,1]){
  glacier(w+j*(dx+150*k),v+19*k,k*1.35,j,false);
  if(wide>850)glacier(w+j*(dx+375*k),v+38*k,k*1.85,-j,false)
 }
 if(landscape())beacon(W-48*k,v+55*k,k*.7,t);
 else beacon(w+dx,v+23*k,k*(wide<550?.6:.92),t);
 for(let i=0;i<5;i++){
  at(w-dx+(-18+i*22)*k,v-(96+sin(i*2)*14)*k,k*(.56+rand(i+73)*.5));
  c.scale(1,.8+.42*sin(t*3+i));shape('M-10 -4Q-4 -5 0 1Q4 -5 10 -4',null,night?white:'#174578',2.3);c.restore()
 }
 for(let i=0;i<150;i++){
  const q=rand(i+181);
  at(rand(i+82)*W+sin(t+i)*8*k,v+q*(H-v),k*(.15+q+rand(i)*.55));
  shape('M-28 1Q-13 3 -7 -1 Q1 -5 7 -1 Q14 2 31 0 Q13 5 0 1Q-14 6 -28 1Z',i%3?'#b0ffff57':'#074ba33f');c.restore()
 }
 for(let i=0;i<18;i++){
  const j=i%2?1:-1,q=rand(71+i);berg(w+j*(124*k+rand(i+40)*max(90*k,w-124*k)),v+(.04+q*q*.58)*H,(10+q*q*61)*k,t)
 }
 for(let i=0;i<26;i++)shine(rand(313+i)*W,v+rand(55+i)*(H-v),k*(2+rand(i+45)*8)*(.6+.4*cos(i*12+t*3)));
}
function titleWeather(k){
 const t=calm.matches?0:time,sky=skyFor(stage),v=H*.376;
 if(sky===3||sky===7)for(let i=0;i<85;i++){
  const a=(rand(i+7)*W+t*23*k)%W,b=(rand(i+64)*H+t*(sky===7?46:412)*k)%H;
  if(sky===7)oval(a,b,2*k,2*k,'#ffffffa0');else path([[a,b],[a-4*k,b+13*k]],null,'#ddffff66',1.6*k)
 }
}
function titleArt(cx,py,k){
 at(cx,py,k);
 const txt='PUFFIN HOP',sz=61;c.font=sz+'px Lucky, sans-serif';
 const widths=Array.from(txt,s=>c.measureText(s).width+1),sum=widths.reduce((a,b)=>a+b);
 c.scale(364/sum,1);
 for(let pass=0;pass<4;pass++){
  let atX=-sum/2;
  for(let i=0;i<txt.length;i++){
   const px=atX+widths[i]*.5,u=px/sum*2;
   at(px,11*u*u+(pass<2?5:0),1,u*.12);
   label(txt[i],0,0,sz,pass<3?navy:grad(-26,21,'#fff893','#ffe13d','#ffb40c'),[white,navy,navy,'#ffe840'][pass],[17,13,12,1.5][pass],'Lucky');
   c.restore();atX+=widths[i]
  }
 }
 c.restore();at(cx,py+61*k,k*.82,-.04);
 for(const d of [-1,1]){at(d*126,4);c.scale(d,1);path([[0,-19],[53,-16],[40,5],[51,26],[0,20]],'#d72049',navy,4);c.restore()}
 box(-142,-24,284,51,14,grad(-24,27,'#ff825c','#f51c48'),navy,5);label('LIVING TIDES',0,3,30,white,'#af1c38',3,'Lucky');c.restore()
}

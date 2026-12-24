let c=cvs.getContext('2d');
const navy='#102759',white='#fff',tau=Math.PI*2, {sin,cos,min,max,abs}=Math;
let W,H=720,S,time=0,buttons=[],hover='',mode='home',pace=1,muted=false,best=0;
let x=0,lean=0,target=null,keys={},hops=0,phase=0,stars=0,course=[],effects=[],fall=0,saved=0,record=false;
let tilt=false,neutral=null,notice='',noticeTime=0,ac;
function resize(){
 const d=min(2,devicePixelRatio), b=cvs.getBoundingClientRect();
 cvs.width=Math.round(b.width*d);cvs.height=Math.round(b.height*d);
 H=b.width/b.height<.85?900:720;W=H*b.width/b.height;
 c.setTransform(cvs.width/W,0,0,cvs.height/H,0,0);
 S=min(W/390,H/942);draw()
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
const poses=[];
// Shades one pose in small steps, so the work can be spread across frames.
function* sculpt(frame){
 const kit=kits[wear];const k=frame>=104?4:2,N=112*k,canvas=document.createElement('canvas');canvas.width=canvas.height=N;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(N,N),rgb=im.data;
 const depth=new Float32Array(N*N).fill(-999);
 const move=kin(frame),p=move.p,angle=move.a,C=cos(angle),D=sin(angle);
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
   let s=max(0,-nx*.26+ny*.36+nz*.895),q=1-nz;s*=s*s;s*=s;s*=s;
   const spec=s*s*42,rim=q*q*q*55;
   let lum=.64+.48*diffuse;
   ix*=4;rgb[ix]=red*lum+spec+rim*.4;rgb[ix+1]=green*lum+spec+rim*.8;rgb[ix+2]=blue*lum+spec+rim+14*(1-diffuse);rgb[ix+3]=255
  }
 }
 let flap=move.f;
 for(let j of [-1,1]){
  ball(j*14,-16,-10,6,11,5,0x152147,.32*j);
  for(let t=0;t<3;t++)ball(j*(24+t*3)*move.w,-3-t*3-10*sin(flap),0,15-t*1.6,6-t*.7,5,0x263965,-j*(flap+t*.15));
  ball(j*9,-24-move.l,3+move.z,7,4,10,0xff8413,j*.3);
  for(let q=-1;q<=1;q++)ball(j*9+q*3.8,-24-move.l,10+move.z-Math.abs(q),3,3,4,0xffab24);
  yield
 }
 ball(0,-8,0,18,17,15,0x1e315a);yield;ball(0,-10,7,15,14,12,0xfffcf2);
 yield;ball(0,11,0,21,19,18,0x20315a);yield;
 for(let j of [-1,1]){
  ball(j*8,10,12,11,13,7,0xfff9eb);
  ball(j*9,11,18,3.8,5,2.8,0x151127);
  ball(j*9-1,13,20.5,1.45,1.55,.7,0xffffff);
  ball(j*14,6,17,3.4,1.55,1.35,0xff9180);
  yield
 }
 ball(0,6,19,7,5,6,0xffc116);ball(0,5,21,6,4.7,8,0xff6c0e);
 ball(0,17,-.2,21.1,3.7,18.3,0x9f4e15);
 ball(0,17,-.35,21.4,2,18.5,0xffb429);yield;
 for(let j of [-1,1]){
  ball(j*5,28,-3,3.6,7,3.5,0x20315a,-j*.6,-.48);
  ball(j*10,23,10,10.4,9,6.8,kit.frame,-j*.17,-.5);
  ball(j*10,24,11,9,8,6.7,kit.rim,-j*.17,-.5);
  ball(j*10,25,13,7.5,6.5,5.6,kit.lens,-j*.17,-.5);
  ball(j*10-2,28,17,2.9,1,.9,0xffffff,.4);
  yield
 }
 let {main,light,dark}=kit;
 if(!wear&&bridge){
  const shade={mint:1,lilac:5,sun:3}[bridge.read().scarf];
  if(shade)({main,light,dark}=kits[shade])
 }
 if(kit.hat==='wool'){
  ball(0,28,-4,20,11,16,main);
  ball(0,30,-6,20,6,15,light);
  ball(0,37,-6,8,8,8,0xfffeea);
  ball(0,25,-3,22,5,18,dark);
 }else if(kit.hat==='captain'){
  ball(0,29,-5,22,10,18,0xfffbdf);
  ball(0,25,-4,22,5,19,0x14285a);
  ball(0,26,13,5,5,3,0xffc111);
 }else if(kit.hat==='royal'){
  ball(0,27,-5,20,6,15,0xffb621);
  for(let j=-1;j<=1;j++){
   ball(j*15,33,0,6,j?8:10,6,0xffd125,-.32*j);
   ball(j*17,40,1,3,3,3,0xffed70);
   ball(j*13,30,7,3,4,3,main)
  }
 }

 yield;ball(0,-1,-1,20,5,18,main,-.08);ball(0,1,-1,20,3,18,light,-.07);
 ball(12,0,-15,6,6,5,main);
 ball(19,-5,-19,5,14,3,light,.82+sin(p*tau)*.28,.35);
 ball(14,-10,-20,4,13,2.6,dark,.22+cos(p*tau)*.35,.28);
 yield;
 for(let q=N+1;q<depth.length-N-1;q++){
  if(q%(N*64)===0)yield;
  const f=depth[q];
  if(f>-999){
   const edge=Math.min(depth[q-1],depth[q+1],depth[q-N],depth[q+N]);
   if(f-edge>4){let a=edge===-999?.12:.62;for(let n=0;n<3;n++)rgb[q*4+n]*=a}
  }else if(depth[q-2]>-999||depth[q+2]>-999||depth[q-2*N]>-999||depth[q+2*N]>-999){
   rgb[q*4]=14;rgb[q*4+1]=29;rgb[q*4+2]=69;rgb[q*4+3]=255
  }
 }
 ctx.putImageData(im,0,0);poses[frame]=canvas
}
// The title face comes first, then flight, then the title's other frames.
const poseOrder=[104,...Array(104).keys(),...Array.from({length:15},(_,i)=>105+i)];
let poseJob=null,poseTurn=0;
function pose(frame){
 if(!poses[frame]){
  const run=poseJob?.frame===frame?poseJob.run:sculpt(frame);
  while(!run.next().done);
  if(poseJob?.frame===frame)poseJob=null
 }
 return poses[frame]
}
function resetPoses(){poses.length=0;poseJob=null;poseTurn=0}
function warm(budget){
 const end=performance.now()+budget;
 while(performance.now()<end){
  if(!poseJob){
   while(poses[poseOrder[poseTurn]])poseTurn++;
   if(poseTurn>=poseOrder.length)return;
   const frame=poseOrder[poseTurn];poseJob={frame,run:sculpt(frame)}
  }
  if(poseJob.run.next().done)poseJob=null
 }
}
// Paints slow scenery to its own canvas and reuses it until it is due again.
let layers={};
function layer(name,key,every,paint){
 const q=layers[name]??={canvas:document.createElement('canvas')},now=performance.now();
 key=[key,W,H,cvs.width].join();
 if(q.key!==key||now-q.at>=every){
  if(q.canvas.width!==cvs.width||q.canvas.height!==cvs.height){q.canvas.width=cvs.width;q.canvas.height=cvs.height}
  const main=c;c=q.canvas.getContext('2d');
  try{
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cvs.width,cvs.height);
   c.setTransform(cvs.width/W,0,0,cvs.height/H,0,0);c.lineCap=c.lineJoin='round';paint()
  }finally{c=main}
  q.key=key;q.at=now
 }
 c.drawImage(q.canvas,0,0,W,H)
}

const rand=i=>{let q=sin(i*74.27+4.23)*47373.213;return q-Math.floor(q)};
function sea(){
 const water=waterTone().map(css);
 c.fillStyle=grad(0,H,...water);c.fillRect(0,0,W,H);
 const offset=(sailed+cam)*S;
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
 at(sx(loc(f)),sy(f.y)+jig+swell(f.y)*S,S*(1-.28*sub));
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
  shine(0,-78,22+(calm.matches?0:sin(time*4)*7));c.restore()
 }
 c.restore()
}

function gem(a){
 if(a.got||sy(a.y)<-30||sy(a.y)>H+80)return;
 at(sx(a.x),sy(a.y),S);
 oval(0,0,14,7,'#034a8477');path([[0,-4],[0,-13]],null,'#fff7b18c',2);
 let up=-18+4*(calm.matches?0:sin(time*4+a.i));
 let glow=c.createRadialGradient(0,up,1,0,up,45);
 glow.addColorStop(0,'#ffed46c2');glow.addColorStop(1,'#ffed4600');
 oval(0,up,45,45,glow);star(0,up,21,(calm.matches?0:.19*sin(time*3)));shine(15,up-16,5+(calm.matches?0:4*sin(time*5)));c.restore()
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
 oval(look*7,-43+q*2,23,24,grad(-65,-20,'#e0ff7c','#79d553','#228a61'),outline,3);
 for(let i of [-1,1])eye(i*15+look*10,-51+q*2,6);
 oval(look*11,-54,5,3,'#59ae46');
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
   let yy=((sailed+cam)*.76+j*340+122*i+4000)%1700-280;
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
function bonusStar(a){
 if(a.got||sy(a.y)<-65||sy(a.y)>H+70)return;
 at(sx(a.x),sy(a.y),S);
 oval(0,2,16,6,'#083b7966');
 c.translate(0,-18+3*(calm.matches?0:sin(4*time+a.i)));
 let glow=c.createRadialGradient(0,0,3,0,0,42);
 glow.addColorStop(0,'#ffd4fd');glow.addColorStop(1,'#eb56ff00');
 oval(0,0,42,42,glow);
 let pts=Array.from({length:11},(_,j)=>[sin(tau*j/10)*(j%2?14:24),-cos(tau*j/10)*(j%2?14:24)]);
 path(pts,'#92359f','#68207e',7);
 path(pts,grad(-24,24,'#ffb6f1','#ff43ac','#bd1aad'),'#fff9ed',3);
 label('3',0,1,22,white,'#ab1467',3);shine(18,-13,7+(calm.matches?0:sin(time*4)*3));c.restore()
}

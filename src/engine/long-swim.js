/* Long Swim. All coordinates and landing rows are global within a run.
   Only the active window of the course is retained. */
let swim=null;
const currentIndex=()=>swim?swim.index:stage;
const currentLevel=()=>tracks[currentIndex()];
const parts=tracks.slice(0,7).flatMap((t,index)=>{
 const split=[5,5,3,5,4,5,5][index],tier=[0,0,1,0,2,2,2][index];
 return [[0,split],[split,t.pads.length-1]].map(([a,b],half)=>({id:index*2+half,index,tier,a,b}))
});
const metresAt=pos=>Math.floor(pos/STEP*10);
const duration=span=>clamp(1.35+(span-310)*.00154,1.04,1.7);
const SWIM_KEY='puffin-living-endless';
function emptyBest(){return {v:1,metres:0,score:0,multiplier:0,runs:0}}
function validBest(o){
 if(o?.v!==1||!['metres','score','multiplier','runs'].every(k=>Number.isSafeInteger(o[k])&&o[k]>=0)||o.multiplier>5)return emptyBest();
 const {v,metres,score,multiplier,runs}=o;return {v,metres,score,multiplier,runs}
}
let swimBest=emptyBest();
function swimRandom(){
 let z=swim.rng=(swim.rng+0x6D2B79F5)>>>0;
 z=Math.imul(z^(z>>>15),z|1);z^=z+Math.imul(z^(z>>>7),z|61);
 return ((z^(z>>>14))>>>0)/4294967296
}
function choosePart(){
 const m=metresAt(swim.end),limit=swim.hard>=2||m<80?0:m<250?1:2;
 const pool=parts.filter(p=>p.tier<=limit&&p.index!==swim.last);
 return pool[Math.floor(swimRandom()*pool.length)]
}
// The turtle ramps from .25 to 1 over .46875s. Integrate the unspent
// ramp at neutral speed to predict its exit. Never rephase existing animals.
function predictedJoin(){
 let at=clock,pos=y,row=peak;
 const rideTime=(remaining,age)=>remaining/218+.8*max(0,.46875-age)**2;
 if(trip){
  pos=trip.f.y+trip.f.ride;at+=rideTime(pos-y,trip.age)
 }
 for(const f of course){
  if(f.n<=row)continue;
  at+=!trip&&row===peak?player.T-player.elapsed:duration(f.target-pos);
  row=f.n;pos=f.y;
  if(f.ride){at+=rideTime(f.ride,0);pos+=f.ride}
 }
 return at
}
function addPart(part){
 const s=swim,{index,a,b,tier,id}=part,t=tracks[index],entry=t.pads[a][0][1],exit=t.pads[b][0][1];
 const offset=s.end-entry,join=s.tail?predictedJoin():0,from=s.tail;
 s.sections.push({id,index,from,start:s.end,join,end:offset+exit});
 s.hard=tier===2?s.hard+1:0;s.last=index;
 for(let row=a+(from?1:0);row<=b;row++){
  const n=from+row-a,target=offset+(t.grid?row*STEP:t.pads[row][0][1]);
  for(const [base,py,r,ride=0] of t.pads[row]){
   course.push({base,y:offset+py,r,ride,n,i:s.uid++,hits:0,hitAt:-20,finish:false,target,tip:t.cues?.[row-1]})
  }
 }
 const inside=py=>py>entry&&py<=exit;
 for(const [px,py,value=1] of t.gems)if(inside(py))air.push({x:px,y:py+offset,value,got:false,i:s.uid++});
 for(const [kind,px,py,q] of t.beasts||[])if(inside(py)){
  const L=CYCLE[kind],eta=join+(py-entry)/STEP*HOP;
  beasts.push({kind,x:px,y:py+offset,i:s.uid++,start:((q-eta)%L+L)%L,was:'',near:Infinity,done:false})
 }
 for(const [px,py] of t.rocks||[])if(inside(py))rocks.push({x:px,y:py+offset,i:s.uid++,near:Infinity,done:false});
 s.tail+=b-a;s.end=exit+offset
}
function beginSwim(seed,first=parts[0]){
 setup(true);
 course=[];air=[];beasts=[];rocks=[];ring=null;trip=null;
 swim={seed:seed>>>0,rng:seed>>>0,index:first.index,prior:first.index,last:-1,tail:0,end:0,hard:0,uid:0,sections:[],
  changed:0,shown:0,notice:false,furthest:0,row:0,metres:0,points:0,multi:1,top:1,raised:-10,crack:-10,
  mark:swimBest.metres,passed:-10,done:false};
 addPart(first);next();extendSwim()
}
function extendSwim(){
 const s=swim;
 while(s.end-y<1500)addPart(choosePart());
 if(y>s.pruneAt||s.pruneAt===undefined){
  s.pruneAt=y+24;
  const cut=y-876;
  course=course.filter(f=>f.n>=peak||f.y>=cut);
  air=air.filter(a=>a.y>=cut);beasts=beasts.filter(b=>b.y>=cut);rocks=rocks.filter(r=>r.y>=cut);
  s.sections=s.sections.filter(p=>p.end>=cut||p.from>=peak)
 }
}
function swimProgress(){
 const s=swim;
 if(y>s.furthest){
  s.furthest=y;const m=metresAt(y);
  s.points+=m-s.metres;s.metres=m;
  if(s.mark&&s.passed<0&&m>s.mark){s.passed=clock;cue('record')}
 }
 extendSwim()
}
function swimLanding(quality){
 const s=swim;
 if(peak>s.row){
  s.row=peak;
  if(quality==='perfect'&&s.multi<5){s.multi++;s.raised=clock;s.top=max(s.top,s.multi)}
  s.points+=(quality==='perfect'?20:10)*s.multi;
  const section=s.sections.find(p=>p.from===peak);
  if(section){
   s.prior=s.index;s.index=section.index;s.changed=clock;
   s.notice=!(s.shown&(1<<s.index))&&[1,2,3,4,6].includes(s.index);
   s.shown|=1<<s.index
  }
 }
 if(quality==='edge'&&s.multi>1){s.lost=s.multi;s.crack=clock;s.multi=1}
}
function endSwim(){
 const s=swim;if(s.done)return;
 s.done=true;s.newDistance=s.metres>swimBest.metres;s.newScore=s.points>swimBest.score;
 swimBest={v:1,metres:max(s.metres,swimBest.metres),score:max(s.points,swimBest.score),
  multiplier:max(s.top,swimBest.multiplier),runs:swimBest.runs+1};
 if(typeof persistSwim==='function')persistSwim()
}

/* One React-owned profile per player. Keep the old Triple Tides fields
   and wallet intact. Never read another account's guest preferences. */
function readSlot(key){
 if(bridge)return structuredClone(bridge.read().tides?.[key]);
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function writeSlot(key,value,reward=0){
 if(!bridge){try{localStorage.setItem(key,JSON.stringify(value))}catch{}return}
 const data=bridge.read();
 const tides={...data.tides,[key]:structuredClone(value)};
 if(key===SAVE)tides.next=stage+1<tracks.length?stage+1:0;
 bridge.save({...data,tides,bank:(data.bank||0)+reward,cleared:data.cleared||[]})
}
function resumeCourse(){
 const jump=Number(new URLSearchParams(location.search).get('course'))-1;
 if(Number.isInteger(jump)&&tracks[jump])return jump;
 const n=bridge?.read()?.tides?.next;return Number.isInteger(n)&&tracks[n]?n:0
}
function mergeTides(snapshot){
 if(snapshot?.format!=='living-tides-1'||!Array.isArray(snapshot.courses))throw Error('Choose a Living Tides save file.');
 const list=structuredClone(records),start=wallet();
 const number=(v,limit=1000000)=>Number.isSafeInteger(v)&&v>=0?min(v,limit):0;
 snapshot.courses.slice(0,8).forEach((item,i)=>{
  if(!item||!Number.isSafeInteger(item.stars))return;
  const old=list[i]||{},seen=(old.seen||0)|(number(item.seen)&((1<<tracks[i].gems.length)-1));
  const earned=tracks[i].gems.reduce((n,g,j)=>n+((seen>>j)&1?g[2]||1:0),0);
  const stars=max(old.stars||0,number(item.stars,total(i)));
  list[i]={...old,seen,stars,bank:max(stars,earned,old.bank||0,number(item.bank,total(i))),perfects:max(old.perfects||0,number(item.perfects)),combo:max(old.combo||0,number(item.combo))};
  if(tracks[i].ring)list[i].jumps=min(old.jumps||99,number(item.jumps)||99)
 });
 const best=validBest(snapshot.swim),combined={...swimBest};
 for(const field of ['runs','metres','score','multiplier'])combined[field]=max(combined[field],best[field]);
 const data=bridge.read(),tides={...data.tides,[SAVE]:list,[SWIM_KEY]:combined};
 if(!tides[prefsKey]&&snapshot.options){
  const {muted,guide,musicOn,equipped}=snapshot.options;
  tides[prefsKey]={muted:!!muted,guide:!!guide,musicOn:musicOn!==false,equipped:number(equipped,5)}
 }
 const gained=wallet(list)-start;
 bridge.save({...data,tides,bank:(data.bank||0)+gained,cleared:data.cleared||[]});
 return gained
}
function profileKey(wide){
 const name=bridge.player(),a=wide?13:0;
 const on=touch('profile',a,0,149,46,name);
 block(a,0,149,43,'#12517c',on?gold:white,22);
 oval(a-52,-5,6,6,aqua);box(a-62,3,20,10,5,aqua);
 textAt(name.length>11?name.slice(0,10)+'…':name,a+11,1,name.length>9?16:19,white);
}
function trailFX(){
 if(!bridge||mode!=='play'||calm.matches||ring&&!ring.fly)return;
 const type=bridge.read().trail;
 if(!type||type==='plain')return;
 for(let i=0;i<9;i++){
  const q=(i/9+time*1.3)%1;
  const a=sx(x+sin(i*4)*24-player.vx*q*.22),b=sy(y-q*120)-player.z*.42*S;
  c.save();c.globalAlpha=1-q;
  if(type==='bubbles')oval(a,b,(4+q*3)*S,(4+q*3)*S,'#8de7ff77','#ccfbff',1.4);
  else shine(a,b,(13-10*q)*S,type==='aurora'?['#79fff7','#ffa3ff','#fff'][i%3]:'#ffed6e');
  c.restore()
 }
}
function tidesAPI(){
 return {
  tracks,chapters:chapterNames,stage:()=>stage,mergeTides,
  courses:()=>tracks.map((t,i)=>({name:t.name,weather:ENV[t.env].name,bank:bank(i),total:total(i),done:!!records[i],selected:i===stage})),
  paintBadge(i,canvas){
   if(!canvas)return;
   const prev=c;try{
    c=canvas.getContext('2d');c.clearRect(0,0,112,112);c.lineCap=c.lineJoin='round';badge(i,56,54,52)
   }finally{c=prev}
  },
  open(id){
   cvs.focus();
   if(id==='back'){draw();return}
   action(id)
  },
  buy(item){
   const d=structuredClone(bridge.read()),{id,cost,slot}=item;
   d.owned??={};
   if(slot==='gear'?d[id]:d[slot]===id)return;
   const price=slot!=='gear'&&d.owned[id]?0:cost;
   if((d.bank||0)<price)return;
   d.bank=(d.bank||0)-price;d.cleared??=[];
   if(slot==='gear')d[id]=1;else{d.owned[id]=1;d[slot]=id}
   bridge.save(d);poses.length=0;warmed=0;draw()
  },
  reset(){
   const list=readSlot(SAVE);records=Array.isArray(list)?list:[];
   swimBest=validBest(readSlot(SWIM_KEY));readPrefs();poses.length=0;warmed=0;
   go(resumeCourse());draw()
  }
 }
}

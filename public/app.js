'use strict';
const h=React.createElement,{useEffect,useState,useRef}=React;
// Accounts need the local server. Everywhere else, progress lives in the browser.
const online=['127.0.0.1','localhost'].includes(location.hostname);
const guestLabel=online?'Sign in':'My save';
async function api(action,data){
 const res=await fetch('/api/'+action,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:true}:{});
 const body=await res.json();
 if(!res.ok)throw Error(body.error);
 return body
}
const guestKey='triple-tides-guest';
function guest(){
 try{return JSON.parse(localStorage.getItem(guestKey)||'{}')||{}}catch{return {}}
}
// Backups hold a whole guest save. Only known shapes are accepted back.
function backup(data){
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([JSON.stringify({format:'puffin-save-1',save:data})],{type:'application/json'}));
 link.download='puffin-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
function readBackup(file){
 const s=file.save,plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const courses=s?.tides?.['puffin-living-tides'];
 if(!plain(s)||!Number.isSafeInteger(s.bank)||s.bank<0||!Array.isArray(s.cleared)||(s.tides!==undefined&&!plain(s.tides))||(courses!==undefined&&(!Array.isArray(courses)||courses.some(r=>r!==null&&!plain(r)))))throw Error('That file isn’t a valid save.');
 return s
}
function button(name,fn,style,props={}){return h('button',{type:'button',onClick:fn,className:style,...props},name)}
function icon(){
 return h('svg',{viewBox:'0 0 24 24',width:21,height:21,'aria-hidden':true,fill:'currentColor'},
 h('circle',{cx:12,cy:7,r:5}),h('path',{d:'M2 22C2 10 22 10 22 22Z'}))
}
const legacy=new URLSearchParams(location.search).get('pack')==='classic';
function goPack(classic){location.href=location.pathname+(classic?'?pack=classic':'')}
function Chapters({game,shop}){
 const [chapter,select]=useState(()=>Math.floor(game.stage()/8));
 const courses=game.courses(),part=courses.slice(chapter*8,chapter*8+8);
 const count=part.filter(t=>t.done).length;
 useEffect(()=>{
  function onkey(e){
   if(e.code==='Escape')game.open('close');
   if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
    e.preventDefault();select(n=>(n+(e.code==='ArrowRight'?1:2))%3)
   }
   if(/^Digit[1-8]$/.test(e.code))game.open('level'+(chapter*8+Number(e.code.at(-1))-1))
  }
  window.addEventListener('keydown',onkey);return ()=>window.removeEventListener('keydown',onkey)
 },[chapter]);
 return h('section',{className:'chart', 'aria-label':'Choose a course'},
 h('div',{className:'journey'},
 h('header',null,button('‹ Home',()=>game.open('close'),'iceBtn'),h('h1',null,'Courses'),button('Shop',shop,'iceBtn')),
 h('nav',{'aria-label':'Chapters'},game.chapters.map((title,i)=>button(title,()=>select(i),i===chapter?'selected':'',{key:title,'aria-pressed':i===chapter}))),
 h('div',{className:'deck'},part.map((t,j)=>{
  const i=chapter*8+j;
  return button([
    h('canvas',{key:'badge',width:112,height:112,ref:el=>game.paintBadge(i,el),'aria-hidden':true}),
    h('span',{key:'num',className:'number'},String(i+1).padStart(2,'0')),
    h('span',{key:'env',className:'weather'},t.weather),
    h('strong',{key:'name'},t.name),
    h('span',{key:'progress',className:t.done?'earned':'still'},t.done?'★ '+t.bank+' / '+t.total+'  ✓':'★  0 / '+t.total)
   ],()=>game.open('level'+i),'island'+(t.selected?' chosen':''),{key:t.name,'aria-label':'Course '+(i+1)+' '+t.name})
 })),
 h('footer',null,h('span',null,count+' / 8 cleared'),button('Triple Tides  ›',()=>goPack(true),'packBtn',{'aria-label':'Triple Tides original 12 courses'}))))
}

function Courses({game,data,account}){
 const tracks=game.tracks;
 const [page,setPage]=useState(()=>Math.floor(JSON.parse(window.render_game_to_text()).stage/4));
 const count=(data.cleared||[]).reduce((n,v)=>n+(v||0),0);
 return h('section',{className:'ocean'},
 h('div',{className:'atlas'},
 h('header',null,button('‹ Home',()=>game.open('home'),'small'),
 h('span',{className:'tally'},'★ '+count+' / '+tracks.length*3),
 button('Shop',()=>game.open('shop'),'small')),
 h('h1',null,'Courses'),
 h('nav',null,['Shallows','Reefs','Open sea'].map((s,i)=>button(s,()=>setPage(i),i===page?'selected':'',{key:s,'aria-pressed':page===i}))),
 h('div',{className:'courses'},tracks.slice(page*4,page*4+4).map(([name,hint,layout,goal,par],n)=>{
  const id=n+page*4,flags=data.badges?.[id]||0,t=data.times?.[id];
  return h('button',{key:name,className:'course',onClick:()=>game.open('stage'+id)},
    h('b',null,id+1),
    h('div',null,h('strong',null,name),h('span',null,hint),h('small',null,goal+' stars  ·  '+par+' s'+(t?'  ·  Best '+t.toFixed(1)+' s':''))),
    h('div',{className:'medals','aria-label':(data.cleared?.[id]||0)+' badges'},[1,2,4].map(n=>h('i',{className:(flags&n)?'gold':'',key:n},'★'))))
 })),
 button('Endless  ›',()=>game.open('infinite'),'yellow'),
 button(account?account.name+'  ·  My progress':online?'Guest  ·  Sign in':'My save',()=>game.open('profile'),'plain')))
}
function Profile({close,user,change,data,status,importSave,restore}){
 const picker=useRef(),[imported,setImported]=useState('');
 async function readFile(e){
  const file=e.target.files[0];if(!file)return;
  e.target.value='';setBusy(true);setError('');setImported('');
  try{
   if(file.size>32768)throw Error('That file is too large for a game save.');
   const saved=JSON.parse(await file.text());
   if(saved?.format==='puffin-save-1'){
    if(user)throw Error('Sign out before restoring a guest save.');
    const next=readBackup(saved);
    if(!window.confirm('Replace the progress in this browser with this save?'))return;
    restore(next);setImported('Save restored.');return
   }
   const gain=await importSave(saved);
   setImported('Progress merged. '+gain+' new stars added.')
  }catch(err){setError(err instanceof SyntaxError?'Choose the exported JSON save.':err.message)}
  finally{setBusy(false)}
 }
 const [signup,setSignup]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(e){
  e.preventDefault();if(busy)return;
  setError('');setBusy(true);
  const fields=user?{}:Object.fromEntries(new FormData(e.currentTarget));
  try{await change(user?'logout':signup?'register':'login',fields)}
  catch(e){setError(e.message)}
  finally{setBusy(false)}
 }
 useEffect(()=>{
  const key=e=>{if(e.key==='Escape'&&!busy)close()};
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)
 },[busy]);
 const cleared=data.cleared||[],living=data.tides?.['puffin-living-tides']||[],swim=data.tides?.['puffin-living-endless']||{};
 return h('div',{className:'shade',onClick:e=>{if(!busy&&e.target===e.currentTarget)close()}},
 h('form',{role:'dialog','aria-modal':true,'aria-label':online?'Player account':'My save',onSubmit:submit},
 button('×',close,'close',{'aria-label':'Close',disabled:busy}),
 h('h2',null,user?user.name:!online?'My save':signup?'New player':'Sign in'),
 user||!online?h(React.Fragment,null,
 h('p',null,status||(online?'Saved on this computer':'Progress saves in this browser. Back it up to move to another device.')),
 h('div',{className:'stats'},[['Stars',data.bank||0],['Living Tides',living.filter(Boolean).length+'/24'],['Triple Tides',cleared.filter(Boolean).length+'/12']].map(([s,n])=>h('span',{key:s},h('strong',null,n),s))),
 h('p',null,'Long Swim  ·  '+(swim.metres||0)+' m  ·  '+(swim.score||0)+' points'),h('p',null,'Triple Tides endless  ·  '+(data.Endless||0)+' m'))
 :h(React.Fragment,null,
 h('p',null,signup?'Start a fresh save on this computer. Guest progress stays separate.':'Use your player account on this computer.'),
 h('label',null,'Player name',h('input',{name:'name',required:true,minLength:3,maxLength:18,autoComplete:'username',autoFocus:true,spellCheck:false,placeholder:'3–18 letters, digits, _ or -'})),
 h('label',null,'Password',h('input',{type:'password',name:'password',autoComplete:signup?'new-password':'current-password',minLength:10,maxLength:128,required:true,placeholder:'At least 10 characters'}))),
 error&&h('p',{className:'error',role:'alert'},error),
 online&&h('button',{className:'yellow',disabled:busy,type:'submit'},busy?'Please wait…':user?'Sign out':signup?'Create account':'Sign in'),
 online&&!user&&button(signup?'Already registered? Sign in':'Create account',()=>{setSignup(!signup);setError('')},'link',{disabled:busy}),
 online&&!user&&button('Continue as guest',close,'link',{disabled:busy}),
 !legacy&&h(React.Fragment,null,
  h('input',{type:'file',accept:'.json',ref:picker,hidden:true,onChange:readFile}),
  !user&&button('Back up my save',()=>backup(data),online?'link':'yellow',{disabled:busy}),
  button(user?'Import a save':'Restore a save',()=>picker.current.click(),'link',{disabled:busy}),
  imported&&h('p',{role:'status'},imported))))
}
const goods={
 gear:[
  ['buoy','Life buoy',5,'One rescue from water or wildlife.','#ff6055'],
  ['coat','Ink visor',3,'Block one ink cloud.','#8c6bff'],
  ['magnet','Star magnet',60,'Reach stars from farther away. Permanent.','#fd405f'],
  ['grip','Ice skates',42,'Reduce seal bumps by 75%. Permanent.','#12aedb']
 ],
 scarf:[
  ['red','Berry red',0,'The original racing scarf.','#ed3444'],
  ['mint','Sea glass',18,'Mint green with a teal lining.','#21d7a5'],
  ['lilac','Orchid',35,'Violet with a pink trim.','#b16af4'],
  ['sun','Sunrise',55,'Golden yellow with orange tips.','#ffb213']
 ],
 trail:[
  ['plain','Clean air',0,'Fly without a trail.','#e6fcff'],
  ['bubbles','Sea spray',22,'Leave a stream of bubbles.','#60e8ff'],
  ['gold','Fireflies',32,'Leave golden sparks in your wake.','#ffca15'],
  ['aurora','Aurora',80,'Shimmer in three colors.','#71ffc1']
 ]
};
function Artwork({id,slot,color}){
 const path=(d,fill=color,stroke='#142b58',width=3)=>h('path',{d,fill,stroke,strokeWidth:width,strokeLinejoin:'round',strokeLinecap:'round'});
 const dot=(cx,cy,r,fill)=>h('circle',{cx,cy,r,fill});
 const spark=(cx,cy,r,fill)=>h('path',{transform:'translate('+cx+' '+cy+') scale('+r+')',d:'M0 -1 Q.1 -.1 1 0 Q.1 .1 0 1 Q-.1 .1 -1 0 Q-.1 -.1 0 -1',fill});
 const drawing=()=> {
  if(slot==='scarf')return h('g',{transform:'rotate(-14 36 36)'},
   path('M14 31 Q42 40 53 14 L66 22 L57 26 L63 32 Q41 46 14 38Z'),
   path('M32 36 Q47 39 59 55 L50 54 L49 62 Q36 46 21 46Z'),
   path('M12 22 Q28 28 42 22 L42 40 Q28 47 12 40 Q5 34 12 22Z'),
   path('M14 27 Q27 32 36 28','none','#ffffff99',4),dot(42,34,9,'#112955'),dot(42,34,6,color));
  if(id==='buoy')return h('g',null,dot(36,36,29,'#142b58'),dot(36,36,26,'white'),
   path('M27 11Q36 8 45 11L39 29H33Z M27 61Q36 64 45 61L39 43H33Z M11 27Q8 36 11 45L29 39V33Z M61 27Q64 36 61 45L43 39V33Z',color,'none'),
   dot(36,36,14,'#132951'),dot(36,36,11,'#46b4e7'));
  if(id==='coat')return h('g',null,path('M5 24 L67 24V40H5Z','#ffd441'),path('M10 19 Q35 13 62 19 L62 39 Q60 55 46 51 L36 44 L26 51 Q10 55 10 39Z'),path('M18 25L54 25V43L36 35L18 43Z','#68e1ff'),path('M25 28L20 34 M35 28L30 33','none','white'));
  if(id==='magnet')return h('g',{transform:'rotate(27 36 36)'},path('M12 13H27V39A9 9 0 0 0 45 39V13H60V39A24 24 0 0 1 12 39Z'),path('M12 12H27V25H12Z M45 12H60V25H45Z','#fff'),spark(36,18,11,'#ffe637'));
  if(id==='grip')return h('g',null,path('M12 49L13 12H37L41 31Q69 36 62 49Z'),path('M18 51V59H52V51 M9 60H59L65 56','none'),path('M28 22H36M28 29H39M28 36H43','none','white'));
  if(id==='plain')return path('M14 29H46C62 29 57 13 47 17 M8 37H57 M18 45H42Q55 46 48 55','none',color,5);
  if(id==='bubbles')return h('g',null,...[0,1,2,3,4].map(i=>h('g',{key:i,transform:'translate('+(i%2?50:23)+' '+(i*11+13)+')'},dot(0,0,10-i,'white'),dot(1,2,8-i,color))));
  return h('g',null,spark(27,24,21,color),spark(48,43,19,id==='aurora'?'#fd97ff':color),spark(18,55,10,id==='aurora'?'#9dffff':'#fffbd8'),spark(54,13,8,'white'))
 };
 return h('svg',{viewBox:'0 0 72 72','aria-hidden':true},drawing())
}
function Shop({game,data}){
 const [slot,tab]=useState(legacy?'gear':'trail'),[msg,say]=useState('');
 const balance=data.bank||0;
 function purchase(item){
  game.buy(item);say(item.name+(item.slot==='gear'?' equipped':' selected'))
 }
 return h('section',{className:'ocean store'},
  h('div',{className:'atlas'},
   h('header',null,button('‹ Back',()=>game.open('back'),'small'),
    h('span',{className:'tally'},'★ '+balance+' stars')),
   h('h1',null,'Star shop'),
   h('nav',null,...['gear','scarf','trail'].map((key,i)=>button(['Gear','Scarves','Trails'][i],()=>{tab(key);say('')},key===slot?'selected':'',{key,'aria-pressed':key===slot}))),
   h('div',{className:'wares'},goods[slot].map(([id,name,cost,info,color])=>{
    const item={id,name,cost,slot,color};
    const active=slot==='gear'?!!data[id]:(data[slot]||(slot==='scarf'?'red':'plain'))===id;
    const price=slot!=='gear'&&data.owned?.[id]?0:cost;
    const action=active?'Equipped':!price?'Equip':price+' ★';
    return h('div',{key:id,className:'ware'},
     h(Artwork,item),h('div',null,h('strong',null,name),h('span',null,info)),
     button(action,()=>purchase(item),active?'equipped':balance<price?'short':'buy',
      {disabled:active||balance<price,'aria-label':action+' · '+name}))
   })),
   h('p',{role:'status'},msg||(legacy?'A pink star adds 3 stars to your balance.':'Bank new stars by finishing courses.')),
   h('p',{className:'sub'},slot==='gear'?'Gear is for the original Triple Tides courses.':slot==='scarf'?'Wear scarves on the Classic outfit or in Triple Tides.':'Trails work in both campaigns.')))
}
function App(){
 const canvas=useRef(),engine=useRef(),blocked=useRef(false),profile=useRef(null),state=useRef(guest());
 const [shopping,showShop]=useState(false),mapOpen=useRef(false),[,updateSave]=useState(0);
 const queue=useRef(Promise.resolve()),rev=useRef(0),dirty=useRef(false);
 const [mode,scene]=useState('loading'),[show,toggle]=useState(false),[status,setStatus]=useState(''),[user,sign]=useState(null);
 function showProfile(value){blocked.current=value;toggle(value)}
 function save(next){
  state.current=next;updateSave(v=>v+1);
  if(!profile.current){
   try{localStorage.setItem(guestKey,JSON.stringify(next))}catch{setStatus('Guest progress could not be saved.')}
   return
  }
  const u=profile.current,copy=structuredClone(next),seq=++rev.current;
  dirty.current=true;
  queue.current=queue.current.then(async()=>{
   // A snapshot covers the entire campaign, so only send the latest queued one.
   if(u!==profile.current||u.failed||seq!==rev.current)return;
   try{
    const result=await api('save',{id:u.id,version:u.version,save:copy});
    u.version=result.version;
    if(seq===rev.current){dirty.current=false;setStatus('')}
   }catch(e){u.failed=true;setStatus('Unsaved · '+e.message)}
  })
 }
 function apply(u){
  profile.current=u;state.current=u?.save||guest();sign(u);dirty.current=false;setStatus('');
 }
 async function change(action,fields){
  await queue.current;
  const u=await api(action,fields);apply(u);
  engine.current.reset();showProfile(false)
 }
 useEffect(()=>{
  async function init(){
   if(online)try{apply(await api('me'))}catch{setStatus('Local accounts unavailable. Playing as guest.')}
   let last;
   const mount=legacy?window.mountPuffin:window.mountTides;
   const g=mount(canvas.current,{
    read:()=>state.current,save,blocked:()=>blocked.current||mapOpen.current,player:()=>profile.current?.name||guestLabel,profile:()=>showProfile(true),
    scene:m=>{if(m!==last){last=m;mapOpen.current=!legacy&&m==='map';scene(m)}}
   });
   engine.current={...g,open:id=>id==='profile'?showProfile(true):g.open(id)};
  }
  init();
  window.addEventListener('beforeunload',e=>{if(dirty.current){e.preventDefault();e.returnValue=true}})
 },[]);
 const game=engine.current,data=state.current;
 return h(React.Fragment,null,
 h('canvas',{ref:canvas,tabIndex:0,'aria-label':'Puffin Hop. Enter to play. Arrows to steer. L for Long Swim. P to pause.'}),
 mode==='home'&&button([h('span',{key:'icon'},icon()),h('span',{key:'name'},user?user.name:guestLabel)],()=>showProfile(true),'player'),
 legacy&&mode==='home'&&button('‹ Living Tides',()=>goPack(false),'returnHome'),
 legacy&&mode==='map'&&game&&h(Courses,{game,data,account:user}),
 !legacy&&mode==='map'&&game&&!shopping&&h(Chapters,{game,shop:()=>showShop(true)}),
 shopping&&h(Shop,{game:{...game,open:()=>showShop(false)},data}),
 mode==='shop'&&game&&h(Shop,{game,data}),
 show&&h(Profile,{user,data,status,restore:next=>{save(next);game.reset()},close:()=>showProfile(false),change,importSave:async snapshot=>{
  const gain=game.mergeTides(snapshot);game.reset();await queue.current;
  if(dirty.current)throw Error('The import could not be saved. Reload and retry.');
  return gain
 }}),
 status&&!show&&['ready','home','over','map','pause','miss','clear'].includes(mode)&&h('div',{className:'warning',role:'alert'},status))
}
ReactDOM.createRoot(document.getElementById('app')).render(h(App));

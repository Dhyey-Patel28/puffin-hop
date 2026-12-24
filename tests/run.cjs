// Plays every course and checks saves, on the public site and the local account server.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{chromium}=require('playwright');
const root=path.join(__dirname,'..'),site=path.join(root,'public'),routes=require('./routes.json');
const headers=Object.fromEntries(require('../vercel.json').headers[0].headers.map(h=>[h.key,h.value]));
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const web=http.createServer((req,res)=>{
 const file=path.join(site,req.url.split('?')[0]==='/'?'index.html':path.normalize(req.url.split('?')[0]));
 if(!file.startsWith(site)||!fs.existsSync(file)){res.writeHead(404);return res.end()}
 res.writeHead(200,{...headers,'Content-Type':types[path.extname(file)]||'text/plain'});res.end(fs.readFileSync(file))
});
const puzzles={7:[3,2,1,4,3],15:[1,0,5,2,1,4,3],23:[1,2,3,4,5,2,5,0,3]};
function play(n,moves,hops){
 go(n);action('play');
 if(ring)for(const to of hops){leap(options().find(f=>f.n===to));while(ring.fly&&mode==='play')tick(1/120)}
 else for(const m of moves){
  if(mode!=='play')break;
  if(m[0]==='r')for(let i=0;i<36&&trip;i++){u.pointer=m[1];u.y=0;tick(1/120)}
  else{const h=hopsMade;while(mode==='play'&&hopsMade===h){u.pointer=phase<m[3]?m[1]:m[2];u.y=m[4];tick(1/120)}}
 }
 advanceTime(1300);return mode
}
(async()=>{
 await new Promise(ok=>web.listen(0,'127.0.0.1',ok));
 const port=web.address().port,url='http://puffin.test:'+port+'/',problems=[];
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--host-resolver-rules=MAP puffin.test 127.0.0.1']});
 const watch=p=>{p.on('pageerror',e=>problems.push(e.message));p.on('console',m=>m.type()==='error'&&problems.push(m.text()));p.on('response',r=>r.status()>=400&&problems.push(r.status()+' '+r.url()));p.on('request',r=>{if(!/^(http:\/\/(puffin\.test|127\.0\.0\.1)|data:|blob:)/.test(r.url()))problems.push('outside request '+r.url())})};
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'puffin-'));let server;
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true}),p=await ctx.newPage();watch(p);
  await p.route('**/tides.js',async r=>{await r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(site,'tides.js'),'utf8').replace('return tidesAPI()','window.play='+play+';window.menu=action;window.outfit=()=>pose(104);return tidesAPI()')})});
  await p.goto(url);await p.waitForFunction(()=>window.play);
  for(let i=0;i<24;i++)assert.equal(await p.evaluate(a=>window.play(...a),[i,routes[i]?.safe,puzzles[i]]),'clear','course '+(i+1));
  console.log('PASS all 24 courses can be cleared');
  const guest=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('triple-tides-guest')));
  const before=await guest();assert.equal(before.tides['puffin-living-tides'].length,24);
  await p.evaluate(()=>window.menu('home'));await p.evaluate(()=>window.menu('close'));await p.evaluate(()=>window.menu('profile'));
  assert.equal(await p.getByRole('dialog').getAttribute('aria-label'),'My save');
  assert.equal(await p.locator('input[type=password]').count(),0);
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'save.png')});
  const [file]=await Promise.all([p.waitForEvent('download'),p.getByText('Back up my save').click()]);
  const saved=path.join(temp,'save.json');await file.saveAs(saved);
  await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>window.play);
  await p.evaluate(()=>window.menu('profile'));p.on('dialog',d=>d.accept());
  const bad=path.join(temp,'bad.json');fs.writeFileSync(bad,'{"format":"puffin-save-1","save":{"bank":-4}}');
  await p.locator('input[type=file]').setInputFiles(bad);await p.getByRole('alert').waitFor();
  await p.locator('input[type=file]').setInputFiles(saved);await p.getByText('Save restored.').waitFor();
  assert.deepEqual((await guest()).tides['puffin-living-tides'],before.tides['puffin-living-tides']);assert.equal((await guest()).bank,before.bank);
  console.log('PASS browser save, backup, bad file and restore');
  if(process.env.SHOTS)fs.writeFileSync(path.join(process.env.SHOTS,'icon.txt'),await p.evaluate(()=>{const a=window.outfit(),c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d');g.fillStyle='#12b1e8';g.beginPath();g.roundRect(0,0,192,192,44);g.fill();g.translate(96,100);g.scale(1,-1);g.drawImage(a,-100,-100,200,200);return c.toDataURL()}));
  await p.goto(url+'?pack=classic');await p.waitForTimeout(900);if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'classic.png')});
  await p.goto(url);await p.waitForTimeout(900);if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'home.png')});
  const free=await new Promise(ok=>{const s=http.createServer().listen(0,'127.0.0.1',()=>{const n=s.address().port;s.close(()=>ok(n))})});
  server=spawn(process.execPath,[path.join(root,'server/local.cjs')],{env:{...process.env,PUFFIN_PORT:String(free),PUFFIN_DATA:path.join(temp,'data')}});await new Promise(ok=>server.stdout.once('data',ok));
  const q=await (await browser.newContext()).newPage();watch(q);await q.goto('http://127.0.0.1:'+free+'/');await q.waitForTimeout(700);
  await q.getByRole('button',{name:'Sign in'}).first().click({timeout:2000}).catch(()=>q.mouse.click(0,0));
  const made=await q.evaluate(async()=>{const r=await fetch('/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'tester',password:'test-only-pass'})});return r.status});assert.equal(made,200);
  assert.equal(await q.evaluate(async()=>(await (await fetch('/api/me')).json()).name),'tester');
  console.log('PASS local accounts');assert.deepEqual(problems,[]);console.log('PASS no errors, missing files or outside requests')
 }finally{server?.kill();await browser.close();web.close();await new Promise(r=>setTimeout(r,300));fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error('FAIL',e);process.exitCode=1});

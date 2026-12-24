'use strict';
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {scrypt,randomBytes,timingSafeEqual,createHash}=require('node:crypto');
const derive=require('node:util').promisify(scrypt);
const port=Number(process.env.PUFFIN_PORT||4318), host='127.0.0.1:'+port;
const folder=process.env.PUFFIN_DATA||path.join(__dirname,'../data');
fs.mkdirSync(folder,{recursive:true});
const db=new DatabaseSync(path.join(folder,'players.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS players (
 id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, salt TEXT NOT NULL, password BLOB NOT NULL,
 progress TEXT NOT NULL DEFAULT '{}', revision INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, player INTEGER NOT NULL REFERENCES players(id), expires INTEGER NOT NULL);`);
const query=(sql,...args)=>db.prepare(sql).get(...args);
const run=(sql,...args)=>db.prepare(sql).run(...args);
const files=new Set(['index.html','bay.webp','icon.png','lilita.woff2','lucky.woff2','app.css','app.js','triple-tides.js','tides.js','vendor/react.js','vendor/react-dom.js']);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript; charset=utf-8','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const hash=token=>createHash('sha256').update(token).digest('hex');
const publicUser=row=>row?{id:row.id,name:row.name,save:JSON.parse(row.progress),version:row.revision}:null;
let attempts=[],busy=0;
async function handle(req,res){
 res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Cache-Control','no-store');
 function reply(status,body){
  res.writeHead(status,{'Content-Type':'application/json'});
  res.end(JSON.stringify(body))
 }
 const fail=(status,error)=>reply(status,{error});
 if(req.headers.host!==host)return fail(403,'Open this game on the local address.');
 const url=req.url.split('?')[0];
 if(!url.startsWith('/api/')){
  const file=url==='/'?'index.html':url.slice(1);
  if(req.method!=='GET'||!files.has(file))return fail(404,'Missing file.');
  res.setHeader('Content-Type',mime[path.extname(file)]);
  return res.end(fs.readFileSync(path.join(__dirname,'../public',file)))
 }
 const session=hash(req.headers.cookie?.match(/(?:^|; *)puffin=([a-f0-9]{64})(?:;|$)/)?.[1]||'');
 const who=()=>query('SELECT p.id,p.name,p.progress,p.revision FROM players p JOIN sessions s ON p.id=s.player WHERE s.digest=? AND s.expires>?',session,Date.now());
 if(req.method==='GET'&&url==='/api/me')return reply(200,publicUser(who()));
 if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return fail(403,'Use the local game.');
 let raw='';
 req.setEncoding('utf8');
 for await(const chunk of req){raw+=chunk;if(raw.length>32768)return fail(413,'Save too large.')}
 let body;try{body=JSON.parse(raw)}catch{}
 if(!body||typeof body!=='object')return fail(400,'Bad request.');
 const cookie=(token,age)=>res.setHeader('Set-Cookie','puffin='+token+'; Path=/api; HttpOnly; SameSite=Strict; Max-Age='+age);
 if(url==='/api/logout'){
  run('DELETE FROM sessions WHERE digest=?',session);cookie('',0);return reply(200,null)
 }
 if(url==='/api/save'){
  const user=who();
  if(!user||user.id!==body.id)return fail(401,'Account changed. Sign in again.');
  const save=body.save;
  if(!save||typeof save!=='object'||!Number.isSafeInteger(save.bank)||save.bank<0||!Array.isArray(save.cleared))return fail(400,'Invalid progress.');
  if(body.version!==user.revision)return fail(409,'Another tab has newer progress. Reload this tab.');
  run('UPDATE players SET progress=?, revision=revision+1 WHERE id=?',JSON.stringify(save),user.id);
  return reply(200,{version:user.revision+1})
 }
 if(!['/api/login','/api/register'].includes(url))return fail(404,'Unknown action.');
 const {name,password}=body;
 if(typeof name!=='string'||!/^[a-zA-Z0-9_-]{3,18}$/.test(name))return fail(400,'Use 3–18 letters, digits, dashes or underscores.');
 if(typeof password!=='string'||password.length<10||password.length>128)return fail(400,'Use a password of 10–128 characters.');
 attempts=attempts.filter(t=>t>Date.now()-60000);
 if(attempts.length>=20||busy>=2)return fail(429,'Please wait a minute and try again.');
 attempts.push(Date.now());busy++;
 try{
  const signup=url==='/api/register';
  const found=query('SELECT * FROM players WHERE name=?',name);
  const salt=(!signup&&found?.salt)||randomBytes(16).toString('hex');
  const key=await derive(password,salt,64,{N:131072,r:8,p:1,maxmem:192*1024*1024});
  if(signup){
   if(!run('INSERT OR IGNORE INTO players(name,salt,password) VALUES(?,?,?)',name,salt,key).changes)return fail(409,'That name is already in use.');
  }else if(!found||!timingSafeEqual(key,found.password))return fail(401,'Check your player name and password.');
  const user=query('SELECT id,name,progress,revision FROM players WHERE name=?',name);
  const token=randomBytes(32).toString('hex'),age=7*86400;
  run('DELETE FROM sessions WHERE expires<=? OR digest=?',Date.now(),session);
  run('INSERT INTO sessions VALUES(?,?,?)',hash(token),user.id,Date.now()+age*1000);
  cookie(token,age);return reply(200,publicUser(user))
 }finally{busy--}
}
const server=http.createServer((req,res)=>handle(req,res).catch(e=>{
 console.error(e.message);if(!res.headersSent)res.writeHead(500);res.end('{"error":"Local save service error."}')
}));
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port in use. Check whether Puffin Hop is already running.':e.message);process.exitCode=1});
server.listen(port,'127.0.0.1',()=>{
 const url='http://'+host;
 console.log('Puffin Hop is ready at '+url+'  •  Press Ctrl+C to stop.');
 if(process.platform==='win32'&&process.argv.includes('--open')){
  require('node:child_process').execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true},err=>{
   if(err)console.log('Open '+url+' in your browser.')
  })
 }
});

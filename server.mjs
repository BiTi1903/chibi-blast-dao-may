import {firestore} from './firestore.mjs';
import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,statSync} from 'node:fs';
import path from 'node:path';
import game from './worker/index.js';

const production=JSON.parse(readFileSync(new URL('./production.json',import.meta.url),'utf8'));
const local=process.env.CHIBI_LOCAL_DEV==='1';
const dbPath=local?'chibi-dev.sqlite':(process.env.DB_PATH||'/tmp/3anhem.sqlite');
const sqlite=new DatabaseSync(dbPath);
sqlite.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;');
sqlite.exec(readFileSync('drizzle/0000_rooms.sql','utf8').replace('CREATE TABLE rooms','CREATE TABLE IF NOT EXISTS rooms'));
sqlite.exec(readFileSync('drizzle/0001_profiles.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0002_game_codes.sql','utf8'));
if(!sqlite.prepare("PRAGMA table_info(rooms)").all().some(c=>c.name==='p4'))sqlite.exec(readFileSync('drizzle/0003_maze.sql','utf8'));
if(!sqlite.prepare("PRAGMA table_info(player_saves)").all().some(c=>c.name==='verifier'))sqlite.exec(readFileSync('drizzle/0004_password.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0005_ranked.sql','utf8'));

const statements=new Map();
const DB={
 local,
 prepare(q){
  let s=statements.get(q);
  if(!s){
   s=sqlite.prepare(q);
   if(statements.size>=128)statements.delete(statements.keys().next().value);
   statements.set(q,s)
  }
  return {
   bind(...a){
    return {
     first:()=>s.get(...a),
     run:()=>s.run(...a),
     all:()=>({results:s.all(...a)})
    }
   }
  }
 }
};

// Local development never needs a cloud identity. On Cloud Run, fail
// startup on an incomplete restore instead of serving an empty database.
const storage=!local&&(process.env.K_SERVICE||process.env.FIRESTORE_DB||process.env.GCP_PROJECT)
 ?firestore(sqlite,{project:process.env.GCP_PROJECT||production.project,database:process.env.FIRESTORE_DB||production.database})
 :null;
if(storage){
 await storage.restore();
 DB.storage=storage
}
sqlite.exec('CREATE INDEX IF NOT EXISTS recent_saves ON player_saves(updated DESC)');

const types={
 json:'application/json',
 bin:'application/octet-stream',
 webmanifest:'application/manifest+json',
 apk:'application/vnd.android.package-archive',
 png:'image/png',
 html:'text/html; charset=utf-8',
 css:'text/css; charset=utf-8',
 js:'text/javascript; charset=utf-8',
 webp:'image/webp',
 ttf:'font/ttf',
 svg:'image/svg+xml'
};

const apiRoutes=new Set(['/api/room','/api/profile','/api/duel']);
const pubDir=path.resolve('public');
const port=Number(process.env.PORT||8080);

http.createServer(async(req,res)=>{
 try{
  const host=req.headers.host||'localhost';
  const url=new URL(req.url,'https://'+host);
  if(url.pathname==='/healthz'){
   res.writeHead(200,{'content-type':'text/plain'});res.end('ok');return
  }
  if(apiRoutes.has(url.pathname)){
   const chunks=[];
   for await(const chunk of req)chunks.push(chunk);
   const body=Buffer.concat(chunks);
   const headers=new Headers();
   for(const [k,v] of Object.entries(req.headers)){
    if(v!==undefined)headers.set(k,Array.isArray(v)?v.join(', '):v)
   }
   const fwd=(req.headers['x-forwarded-for']||'').toString().split(',')[0].trim();
   if(fwd&&!headers.has('cf-connecting-ip'))headers.set('cf-connecting-ip',fwd);
   const request=new Request(url.href,{
    method:req.method,
    headers,
    body:['GET','HEAD','OPTIONS'].includes(req.method)?undefined:body
   });
   if(storage?.pending&&req.method==='POST'){
    storage.flush().catch(e=>console.error('Score retry:',e.message))
   }
   const result=await game.fetch(request,{DB});
   res.writeHead(result.status,Object.fromEntries(result.headers));
   res.end(Buffer.from(await result.arrayBuffer()));
   return
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  const file=path.resolve(pubDir,'.'+(url.pathname==='/'?'/index.html':url.pathname));
  if(!file.startsWith(pubDir+'/')||!statSync(file,{throwIfNoEntry:false})?.isFile()){
   res.writeHead(404);res.end('Not Found');return
  }
  const ext=file.endsWith('-shard1')?'bin':file.split('.').at(-1);
  res.writeHead(200,{'content-type':types[ext]||'application/octet-stream','cache-control':'no-store'});
  if(req.method==='HEAD'){res.end();return}
  res.end(readFileSync(file))
 }catch(e){
  console.error(e);
  if(!res.headersSent)res.writeHead(500,{'content-type':'application/json'});
  res.end(JSON.stringify({error:'Lỗi máy chủ.'}))
 }
}).listen(port,'0.0.0.0',()=>console.log('3 Anh Em server listening on',port));

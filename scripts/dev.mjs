import {duelApi} from '../worker/ranked.js';
import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,statSync} from 'node:fs';
import {room,profile} from '../worker/index.js';
import path from 'node:path';
const sqlite=new DatabaseSync('chibi-dev.sqlite');
sqlite.exec(readFileSync('drizzle/0000_rooms.sql','utf8').replace('CREATE TABLE rooms','CREATE TABLE IF NOT EXISTS rooms'));
sqlite.exec(readFileSync('drizzle/0001_profiles.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0002_game_codes.sql','utf8'));
if(!sqlite.prepare("PRAGMA table_info(rooms)").all().some(c=>c.name==='p4'))sqlite.exec(readFileSync('drizzle/0003_maze.sql','utf8'));
if(!sqlite.prepare("PRAGMA table_info(player_saves)").all().some(c=>c.name==='verifier'))sqlite.exec(readFileSync('drizzle/0004_password.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0005_ranked.sql','utf8'));
const DB={prepare(q){let s=sqlite.prepare(q);return {bind(...a){return {first:()=>s.get(...a),run:()=>s.run(...a)}}}}};
const types={json:'application/json',bin:'application/octet-stream',webmanifest:'application/manifest+json',apk:'application/vnd.android.package-archive',png:'image/png',html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',webp:'image/webp',ttf:'font/ttf'};
const arg=name=>process.argv.includes(name)?process.argv[process.argv.indexOf(name)+1]:null;
const port=Number(arg('--port')||process.env.PORT||3000);
http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost');
 if(['/api/room','/api/profile','/api/duel'].includes(url.pathname)){
  let body='';for await(const chunk of req)body+=chunk;
  const result=await (url.pathname.endsWith("room")?room:url.pathname.endsWith("duel")?duelApi:profile)(new Request(url,{method:req.method,body:['GET','HEAD'].includes(req.method)?undefined:body,headers:req.headers}),DB,req.socket.remoteAddress);
  res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text());return;
 }
 const file=path.resolve('public','.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(path.resolve('public')+'/')||!statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);res.end();return}
 const ext=file.endsWith('-shard1')?'bin':file.split('.').at(-1);
 res.writeHead(200,{'content-type':types[ext]||'text/plain','cache-control':'no-store'});
 res.end(readFileSync(file))
 }catch(e){console.error(e);res.writeHead(500);res.end('Lỗi')}
}).listen(port,'0.0.0.0',()=>console.log('Anh 3',port));

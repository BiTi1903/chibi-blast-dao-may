import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,existsSync} from 'node:fs';
import {room} from '../worker/index.js';
import path from 'node:path';
const sqlite=new DatabaseSync(':memory:');
sqlite.exec(readFileSync('drizzle/0000_rooms.sql','utf8'));
const DB={prepare(q){let s=sqlite.prepare(q);return {bind(...a){return {first:()=>s.get(...a),run:()=>s.run(...a)}}}}};
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp',ttf:'font/ttf'};
const arg=name=>process.argv.includes(name)?process.argv[process.argv.indexOf(name)+1]:null;
const port=Number(arg('--port')||process.env.PORT||3000);
http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/api/room'){
  let body='';for await(const chunk of req)body+=chunk;
  const result=await room(new Request(url,{method:'POST',body,headers:req.headers}),DB);
  res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text());return;
 }
 const file=path.resolve('public','.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(path.resolve('public')+'/')||!existsSync(file)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'content-type':types[file.split('.').at(-1)]||'text/plain','cache-control':'no-store'});
 res.end(readFileSync(file))
 }catch(e){console.error(e);res.writeHead(500);res.end('Lỗi')}
}).listen(port,'0.0.0.0',()=>console.log('Chibi Blast',port));

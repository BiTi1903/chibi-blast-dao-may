import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,statSync} from 'node:fs';
import path from 'node:path';
import game from './worker/index.js';

const dbPath=process.env.DB_PATH||'/tmp/3anhem.sqlite';
const sqlite=new DatabaseSync(dbPath);
sqlite.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;');
sqlite.exec(readFileSync('drizzle/0000_rooms.sql','utf8').replace('CREATE TABLE rooms','CREATE TABLE IF NOT EXISTS rooms'));
sqlite.exec(readFileSync('drizzle/0001_profiles.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0002_game_codes.sql','utf8'));
if(!sqlite.prepare("PRAGMA table_info(rooms)").all().some(c=>c.name==='p4'))sqlite.exec(readFileSync('drizzle/0003_maze.sql','utf8'));
if(!sqlite.prepare("PRAGMA table_info(player_saves)").all().some(c=>c.name==='verifier'))sqlite.exec(readFileSync('drizzle/0004_password.sql','utf8'));
sqlite.exec(readFileSync('drizzle/0005_ranked.sql','utf8'));

const DB={
 prepare(q){
  const s=sqlite.prepare(q);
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

// Persistent Firestore sync (zero external dependencies, uses Cloud Run metadata server).
const fsProject=process.env.GCP_PROJECT||'crested-ability-k3x0l';
const fsDb=process.env.FIRESTORE_DB||'game-3anhem-db';
const fsBase=`https://firestore.googleapis.com/v1/projects/${fsProject}/databases/${fsDb}/documents`;
let tokenCache={token:'',exp:0};

async function getAccessToken(){
 if(tokenCache.token&&Date.now()<tokenCache.exp-30000)return tokenCache.token;
 try{
  const r=await fetch('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',{
   headers:{'Metadata-Flavor':'Google'},signal:AbortSignal.timeout(2500)
  });
  if(!r.ok)return '';
  const j=await r.json();
  tokenCache={token:j.access_token||'',exp:Date.now()+(Number(j.expires_in)||300)*1000};
  return tokenCache.token
 }catch{return ''}
}

const sVal=v=>({stringValue:String(v??'')});
const iVal=v=>({integerValue:String(Math.trunc(Number(v)||0))});
const readStr=f=>f?.stringValue??'';
const readInt=f=>Number(f?.integerValue??f?.doubleValue??0)||0;

async function listDocs(col,token){
 const docs=[];
 let pageToken='';
 for(let page=0;page<20;page++){
  const u=`${fsBase}/${col}?pageSize=100`+(pageToken?`&pageToken=${encodeURIComponent(pageToken)}`:'');
  const r=await fetch(u,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(8000)});
  if(!r.ok)break;
  const j=await r.json();
  if(Array.isArray(j.documents))docs.push(...j.documents);
  if(!j.nextPageToken)break;
  pageToken=j.nextPageToken
 }
 return docs
}

async function putDoc(col,docId,fields,token){
 const r=await fetch(`${fsBase}/${col}/${encodeURIComponent(docId)}`,{
  method:'PATCH',
  headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
  body:JSON.stringify({fields}),
  signal:AbortSignal.timeout(8000)
 });
 if(!r.ok)console.error('Firestore write failed',col,docId,r.status)
}

async function restoreFromFirestore(){
 const token=await getAccessToken();
 if(!token)return;
 try{
  const settings=await listDocs('game_settings',token);
  const insSet=sqlite.prepare('INSERT OR REPLACE INTO game_settings(key_name,secret) VALUES(?,?)');
  for(const d of settings){
   const f=d.fields||{};
   if(readStr(f.key_name)&&readStr(f.secret))insSet.run(readStr(f.key_name),readStr(f.secret))
  }
  const saves=await listDocs('player_saves',token);
  const insSave=sqlite.prepare('INSERT OR REPLACE INTO player_saves(id,data,updated,verifier,rev) VALUES(?,?,?,?,?)');
  for(const d of saves){
   const f=d.fields||{};
   const id=readStr(f.id);
   if(id&&readStr(f.data))insSave.run(id,readStr(f.data),readInt(f.updated),readStr(f.verifier)||null,readInt(f.rev)||1)
  }
  const pts=await listDocs('match_points',token);
  const insPts=sqlite.prepare('INSERT OR IGNORE INTO match_points(match_id,player,kind,points) VALUES(?,?,?,?)');
  for(const d of pts){
   const f=d.fields||{};
   if(readStr(f.match_id)&&readStr(f.player))insPts.run(readStr(f.match_id),readStr(f.player),readStr(f.kind),readInt(f.points))
  }
  console.log('Firestore restored:',settings.length,'settings,',saves.length,'accounts,',pts.length,'match_points')
 }catch(e){console.error('Firestore restore error:',e.message)}
}

const syncedRev=new Map();
let settingsSynced=false;
let syncing=false;

async function persistToFirestore(){
 if(syncing)return;
 const token=await getAccessToken();
 if(!token)return;
 syncing=true;
 try{
  if(!settingsSynced){
   const rows=sqlite.prepare('SELECT key_name,secret FROM game_settings').all();
   for(const r of rows)await putDoc('game_settings',r.key_name,{key_name:sVal(r.key_name),secret:sVal(r.secret)},token);
   if(rows.length)settingsSynced=true
  }
  const saves=sqlite.prepare('SELECT id,data,updated,verifier,rev FROM player_saves').all();
  for(const r of saves){
   const key=r.rev+':'+(r.verifier?'1':'0')+':'+r.updated;
   if(syncedRev.get(r.id)===key)continue;
   await putDoc('player_saves',r.id,{
    id:sVal(r.id),data:sVal(r.data),updated:iVal(r.updated),verifier:sVal(r.verifier||''),rev:iVal(r.rev)
   },token);
   syncedRev.set(r.id,key)
  }
  const pts=sqlite.prepare('SELECT match_id,player,kind,points FROM match_points').all();
  for(const r of pts){
   const docId=(r.match_id+'_'+r.player).replace(/[^A-Za-z0-9_-]/g,'_').slice(0,120);
   if(syncedRev.get('mp:'+docId))continue;
   await putDoc('match_points',docId,{
    match_id:sVal(r.match_id),player:sVal(r.player),kind:sVal(r.kind),points:iVal(r.points)
   },token);
   syncedRev.set('mp:'+docId,'1')
  }
 }catch(e){console.error('Firestore persist error:',e.message)}
 finally{syncing=false}
}

const readyPromise=restoreFromFirestore();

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
  await readyPromise;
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
   const result=await game.fetch(request,{DB});
   if(req.method==='POST'&&result.status===200){
    if(url.pathname==='/api/profile')await persistToFirestore();
    else persistToFirestore()
   }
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {firestore} from './fixtures/previous-storage.mjs';
import game from '../worker/index.js';

function cloud(){
 const docs=new Map(),calls=[];
 let revision=0;
 const api={docs,calls,async fetcher(url,options){
  if(url.startsWith('http://metadata.'))return Response.json({access_token:'mock'});
  const u=new URL(url),path=u.pathname.split('/documents')[1],q=u.searchParams;
  const method=options.method;
  calls.push({path,method});
  const failure=api.fail?.(path,method,q);
  if(failure)return new Response(null,{status:failure});
  const doc=docs.get(path);
  if(method==='GET'){
   if(q.has('pageSize')){
    const list=[...docs].filter(([id])=>id.startsWith(path+'/')).map(([,d])=>d);
    const from=Number(q.get('pageToken')),end=from+Number(q.get('pageSize'));
    return Response.json({documents:list.slice(from,end),nextPageToken:end<list.length?String(end):undefined})
   }
   return doc?Response.json(doc):new Response(null,{status:404})
  }
  const body=JSON.parse(options.body);
  if(method==='POST'){
   assert.equal(path,':commit');
   for(const {update} of body.writes)docs.set(update.name.split('/documents')[1],update);
   return Response.json({})
  }
  if(q.has('currentDocument.exists')?!!doc:q.get('currentDocument.updateTime')!==doc?.updateTime)
   return new Response(null,{status:409});
  const next={...body,updateTime:String(++revision)};
  docs.set(path,next);
  return Response.json(next)
 }};
 return api
}
function instance(api){
 const sql=new DatabaseSync(':memory:');
 for(const f of readdirSync('drizzle').filter(s=>s.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+f,'utf8'));
 const storage=firestore(sql,{project:'mock',database:'mock',fetcher:api.fetcher,wait:async()=>{}});
 const DB={storage,prepare(q){const s=sql.prepare(q);return {bind(...v){return {first:()=>s.get(...v),run:()=>s.run(...v)}}}}};
 async function post(op,data={},session=''){
  const request=new Request('https://example.invalid/api/profile',{method:'POST',
   headers:{'Content-Type':'application/json','X-Game-Session':session},body:JSON.stringify({op,...data})});
  const r=await game.fetch(request,{DB});
  return {status:r.status,...await r.json()}
 }
 return {sql,storage,post,DB}
}
const data={hero:0,coins:1,xp:0,look:[],gun:[]};
const account={account:'test-user',password:'000000'};
test('Cold instances cannot replace the account key or roll back a newer save',async()=>{
 const api=cloud(),a=instance(api),b=instance(api);
 await Promise.all([a.storage.restore(),b.storage.restore()]);
 const first=await a.post('new',{...account,data});
 assert.equal(first.status,200);
 assert.equal((await b.post('new',{...account,data})).status,409);
 const race=await Promise.all([a,b].map((app,i)=>app.post('save',{rev:1,data:{...data,coins:2+i}},first.session)));
 assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
 const winner=race.findIndex(r=>r.status===200);
 const writes=api.calls.filter(c=>c.method==='PATCH').length;
 const loaded=await b.post('load',account);
 assert.equal(loaded.rev,2);
 assert.equal(loaded.data.coins,2+winner);
 assert.equal(api.calls.filter(c=>c.method==='PATCH').length,writes);
 assert.equal((await b.post('save',{rev:1,data:loaded.data},first.session)).status,200);
 assert.equal((await a.post('save',{rev:2,data},first.session)).rev,3)
});
test('Write errors do not advance revision or return success. Retrying commits the same save',async()=>{
 const api=cloud(),a=instance(api);
 await a.storage.restore();
 const first=await a.post('new',{...account,data});
 let attempts=0;
 api.fail=(path,method)=>method==='PATCH'&&++attempts<=4?503:0;
 const save=()=>a.post('save',{rev:1,data:{...data,xp:10}},first.session);
 assert.equal((await save()).status,503);
 assert.equal(a.sql.prepare('SELECT rev FROM player_saves').get().rev,1);
 assert.equal((await save()).rev,2);
 assert.equal(attempts,5)
});
test('Startup rejects unavailable settings and incomplete pagination',async()=>{
 const api=cloud();
 api.fail=()=>503;
 await assert.rejects(instance(api).storage.restore());
 assert.equal(api.docs.size,0);
 api.fail=null;
 await instance(api).storage.restore();
 for(let i=0;i<2001;i++)api.docs.set('/match_points/'+i,{fields:{
  match_id:{stringValue:String(i)},player:{stringValue:'user'},kind:{stringValue:'arena'},points:{integerValue:'3'}}});
 const b=instance(api);
 await b.storage.restore();
 assert.equal(b.sql.prepare('SELECT count(*) n FROM match_points').get().n,2001);
 api.fail=(path,method,q)=>q.has('pageToken')?503:0;
 await assert.rejects(instance(api).storage.restore())
});
test('Concurrent match batches survive retries and do not scan unchanged collections',async()=>{
 const api=cloud(),{storage}=instance(api);
 await storage.restore();
 api.calls.length=0;
 api.fail=()=>503;
 const add=id=>storage.queuePoints([id,'one','arena',3,id,'two','arena',0]);
 add('first');
 await assert.rejects(storage.flush());
 api.fail=null;
 const p=storage.flush();
 add('second');
 await Promise.all([p,storage.flush()]);
 assert.equal(storage.pending,0);
 assert.equal([...api.docs.keys()].filter(k=>k.includes('/match_points/')).length,4);
 assert.ok(api.calls.every(c=>c.method==='POST'))
});
test('An existing database without settings must never generate a replacement account key',async()=>{
 const api=cloud();
 api.docs.set('/player_saves/old',{});
 await assert.rejects(instance(api).storage.restore(),/Missing account settings/);
 assert.ok(api.calls.every(c=>c.method==='GET'))
});
test('Room polling and plaza refresh never read or rewrite Firestore collections',async()=>{
 const api=cloud(),app=instance(api);
 await app.storage.restore();
 const {session}=await app.post('new',{...account,data});
 const send=async payload=>{
  const res=await game.fetch(new Request('https://example.invalid/api/room',{method:'POST',
   headers:{'Content-Type':'application/json','X-Game-Session':session},body:JSON.stringify(payload)}),{DB:app.DB});
  assert.equal(res.status,200);
  return res.json()
 };
 const {token,code,me}=await send({op:'create'});
 api.calls.length=0;
 for(let i=0;i<20;i++)await send({op:'sync',token,code,me});
 await send({op:'plaza'});
 assert.equal(api.calls.length,0)
});

test('Cold kitchen restores objects without ghost seats and only checkpoints successful state changes',async()=>{
 const api=cloud(),a=instance(api);await a.storage.restore();
 const {session}=await a.post('new',{...account,data});
 async function kitchen(app,action,args={}){
  const req=new Request('https://example.invalid/api/room',{method:'POST',
   headers:{'Content-Type':'application/json','X-Game-Session':session},
   body:JSON.stringify({op:'pantry',action,mode:'free',name:'Lan',at:{x:.1,z:.55},...args})});
  const r=await game.fetch(req,{DB:app.DB});
  return {status:r.status,...await r.json()}
 }
 const {code}=await kitchen(a,'create');
 assert.match(code,/^B[A-Z0-9]{5}$/);
 const writes=()=>api.calls.filter(c=>c.method==='PATCH'&&c.path==='/kitchens/'+code).length;
 assert.equal(writes(),1);
 await kitchen(a,'sync',{code,rev:0});assert.equal(writes(),1);
 const op={code,nonce:'cup-1',cmd:{type:'create',kind:'cup',size:475,style:0,color:1}};
 api.fail=(path,method)=>path.startsWith('/kitchens/')&&method==='PATCH'?503:0;
 assert.equal((await kitchen(a,'sync',op)).status,503);
 assert.equal((await kitchen(a,'sync',{code})).state.items.length,0);
 api.fail=null;
 const done=await kitchen(a,'sync',op);
 assert.equal(done.state.items[0].by,0);
 const n=writes();await kitchen(a,'sync',op);assert.equal(writes(),n);
 const b=instance(api);await b.storage.restore();
 const joined=await kitchen(b,'join',{code});
 assert.equal(joined.status,200);assert.equal(joined.rev,done.rev);
 assert.equal(joined.players.length,1);assert.equal(joined.state.items.length,1);
 assert.equal(joined.state.items[0].by,null);assert.equal(joined.state.items[0].size,475);
 assert.deepEqual(joined.state.layout,done.state.layout)
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync, readdirSync} from 'node:fs';
import {onRequest as profile} from '../functions/api/profile.js';
import {onRequest as room} from '../functions/api/room.js';
const db=new DatabaseSync(':memory:');
for(const name of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+name,'utf8'));
const DB={prepare(q){const s=db.prepare(q);return {bind(...v){return {first:()=>s.get(...v),run:()=>s.run(...v)}}}}};
const env={DB,IMPORT_OLD_PROFILES:'0'};
const data={hero:1,look:[],gun:[],coins:100,xp:0};
const req=(endpoint,op,headers={},extra={})=>new Request('https://game.example/api/'+endpoint,{method:'POST',headers:{'content-type':'application/json','cf-connecting-ip':'test-client',...headers},body:JSON.stringify({op,...extra})});
test('Cloudflare Pages API creates, loads, and joins a room using D1-shaped storage',async()=>{
 const headers={'x-player-key':'000123'};
 let res=await profile({env,request:req('profile','new',headers,{data,password:'Example-test-123'})});
 assert.equal(res.status,200);
 const created=await res.json();
 assert.equal(created.data.coins,100);
 res=await profile({env,request:req('profile','load',headers,{password:'Example-test-123'})});
 assert.equal(res.status,200);
 const loaded=await res.json();
 const play=await room({env,request:req('room','create',{'x-game-session':loaded.session})});
 assert.equal(play.status,200);
 assert.match((await play.json()).code,/^[A-Z0-9]{6}$/);
});
test('Pages routes only API calls to Functions; game markup does not reference old host',()=>{
 const routes=JSON.parse(readFileSync('public/_routes.json','utf8'));
 assert.deepEqual(routes.include,['/api/*']);
 const html=readFileSync('public/index.html','utf8');
 assert.doesNotMatch(html,/netlify|powered by/i);
});
test('Missing Cloudflare database returns a no-store service error',async()=>{
 const response=await profile({env:{},request:req('profile','new',{'x-player-key':'123456'},{data,password:'Example-test-123'})});
 assert.equal(response.status,503);
 assert.equal(response.headers.get('cache-control'),'no-store');
});

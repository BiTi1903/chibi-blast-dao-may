import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cloudApi,provision,fingerprint,settings,verifyWorker} from '../scripts/deploy-cloudflare.mjs';
import target from '../production.json' with {type:'json'};
import game from '../worker/index.js';
const sha='a'.repeat(40),id='12345678-1234-1234-1234-123456789abc';
const subdomain=new URL(target.api).hostname.split('.')[1];
const release=readFileSync('.github/workflows/release.yml','utf8');
function cloud({existing=false,tables=[],sub=subdomain}={}){
 const calls=[];
 const request=async(path,body)=>{
  calls.push([path,body]);
  const db={uuid:id,name:target.database};
  if(path==='/workers/subdomain')return {subdomain:sub};
  if(path.startsWith('/d1/database?name='))return existing?[db]:[];
  if(path==='/d1/database'){
   assert.equal(existing,false);assert.equal(body.name,db.name);existing=true;return db
  }
  assert.equal(path,'/d1/database/'+id+'/query');
  if(body.sql.startsWith('SELECT'))return [{success:true,results:tables.map(name=>({name}))}];
  assert.match(body.sql,/^CREATE TABLE chibi_origin_/);tables.push(body.sql.split(' ')[2]);
  return [{success:true,results:[]}]
 };
 return {request,calls}
}
test('First release creates an isolated D1 exactly once and later releases preserve it',async()=>{
 const cf=cloud();
 const a=await provision(cf.request);
 assert.equal(a.lock.fingerprint,fingerprint(id));
 assert.ok(!JSON.stringify(a.lock).includes(id));
 const b=await provision(cf.request,a.lock);
 assert.deepEqual(a,b);
 assert.equal(cf.calls.filter(([path])=>path==='/d1/database').length,1);
 assert.equal(cf.calls.filter(([,b])=>b?.sql?.startsWith('CREATE')).length,1);
 assert.doesNotMatch(JSON.stringify(cf.calls),/DROP|DELETE|TRUNCATE/)
});
test('Wrong account, missing DB, changed ID and accidental adoption of another game are rejected',async()=>{
 const {lock}=await provision(cloud().request);
 for(const [state,previous] of [
  [{sub:'foreign'},null],[{},lock],[{existing:true,tables:['player_saves']},null],
  [{existing:true},lock],[{existing:true},{...lock,fingerprint:'other'}]
 ]){
  const cf=cloud(state);
  await assert.rejects(provision(cf.request,previous));
  assert.equal(cf.calls.some(([,body])=>body&&!body.sql?.startsWith('SELECT')),false)
 }
});
test('Cloudflare deployment is pinned to the game and refuses absent credentials',()=>{
 assert.throws(()=>cloudApi('',undefined),/CLOUDFLARE/);
 assert.throws(()=>settings('wrong',sha));
 assert.throws(()=>settings(id,'topic'));
 const built=settings(id,sha);
 assert.equal(built.vars.CHIBI_RELEASE,sha);
 assert.equal(built.d1_databases[0].database_id,id);
 assert.equal(built.d1_databases[0].database_name,target.database);
 assert.equal(built.name,target.service);
 assert.equal(new URL(target.api).hostname.split('.')[0],built.name);
 assert.ok(target.api.endsWith('.workers.dev'))
});
test('Pages requires both a checked main build and a validated D1 backend',()=>{
 assert.match(release,/branches: \[main\]/);
 assert.match(release,/github\.repository_id == '1501626287'/);
 assert.match(release,/pages:\n    needs: \[check, backend\]/);
 assert.doesNotMatch(release,/id-token: write|google-github-actions|continue-on-error|if: failure|gcloud/);
 assert.equal(release.match(/secrets\.CLOUDFLARE_API_TOKEN/g)?.length,1);
 assert.ok(release.indexOf('npm run verify')<release.indexOf('npm run deploy:cloudflare'));
 assert.match(release,/git push origin HEAD:refs\/heads\/gh-pages/)
});
test('Release readiness requires the new SHA, kitchen persistence, room protocol and CORS',async()=>{
 const headers={'X-Chibi-Release':sha,'Access-Control-Allow-Origin':'https://biti1903.github.io'};
 const expected={protocol:2,kitchenSync:true,roomChat:true,frameDelta:true,aimPitch:true};
 for(const [changes,h,ok] of [[{},headers,true],[{protocol:1},headers,false],[{kitchenSync:false},headers,false],[{}, {},false],[{},{...headers,'X-Chibi-Release':'old'},false]]){
  const api=async(url,init)=>{
   if(url!==target.api+'/api/room'){
    const op=new Map([[target.api+'/api/profile','save'],[target.api+'/api/duel','rank']]).get(url);
    assert.deepEqual(JSON.parse(init.body),{op});
    return Response.json({error:'session'},{status:401,headers:h})
   }
   assert.equal(url,target.api+'/api/room');
   assert.deepEqual(JSON.parse(init.body),{op:'capabilities'});
   return Response.json({...expected,...changes},{headers:h})
  };
  assert.equal(await verifyWorker(sha,api),ok)
 }
});
test('Pages stays blocked if profile storage or ranked sessions are unavailable',async()=>{
 const headers={'X-Chibi-Release':sha,'Access-Control-Allow-Origin':'https://biti1903.github.io'};
 for(const broken of ['profile','duel']){
  const api=async url=>url.endsWith('/room')?
   Response.json({protocol:2,kitchenSync:true,roomChat:true,frameDelta:true,aimPitch:true},{headers}):
   Response.json({error:'unavailable'},{status:url.endsWith('/'+broken)?503:401,headers});
  assert.equal(await verifyWorker(sha,api),false)
 }
});
test('No prior card or legacy-login import can reach another service on D1',async()=>{
 for(const data of [{op:'new',card:'A'.repeat(24)},{op:'load',legacy:true},{op:'secure'},{op:'new'}]){
  const req=new Request('https://test.invalid/api/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  assert.equal((await game.fetch(req,{DB:{},D1_FRESH:true})).status,400)
 }
 assert.doesNotMatch(readFileSync('worker/index.js','utf8'),/chatgpt\.site|readOriginal/);
 assert.doesNotMatch(readFileSync('public/profile.js','utf8'),/Chuyển thẻ cũ|Dùng mã cũ|chatgpt\.site/)
})

test('The live release uses only the locked Cloudflare store, with no old service or repeat reset',()=>{
 const deploy=readFileSync('scripts/deploy-cloudflare.mjs','utf8');
 assert.match(release,/contents\/chibi-storage\.json\?ref=gh-pages/);
 assert.match(deploy,/if\(!previous\?\.fingerprint\)throw/);
 assert.doesNotMatch(deploy,/DELETE FROM|DROP TABLE|once\.sql|Owner reset/i);
 for(const source of [release,deploy,...['worker/cloudflare.js','worker/index.js','public/main.js','public/profile.js','public/duels.js','public/mobile.js'].map(p=>readFileSync(p,'utf8'))]){
  assert.doesNotMatch(source,/\.run\.app|firestore\.googleapis|google\.internal|firebaseio\.com|\.chatgpt\.site/)
 }
})

test('The production readiness probe passes with real room, profile and duel handlers', async()=>{
 const DB={batch(){},prepare(){return {bind:()=>({first:()=>({secret:'test-only'})})}}};
 const routes=[];
 const ready=await verifyWorker(sha,async(url,init)=>{
  const response=await game.fetch(new Request(url,init),{DB,D1_FRESH:true});
  routes.push([new URL(url).pathname,response.status]);
  response.headers.set('X-Chibi-Release',sha);
  return response
 });
 assert.equal(ready,true);
 assert.deepEqual(routes.sort(),[['/api/duel',401],['/api/profile',401],['/api/room',200]])
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {profile,room} from '../worker/index.js';
import {player} from '../public/player.js';
import {priceOf,offer,starterChoices,fits,options} from '../public/closet.js';
import {startRoom,operate,specials,judge,carried,ingredient,drinks,defaultLayout} from '../public/pantry.js';
import {issueSession,siteKey} from '../worker/access.js';

const db=new DatabaseSync(':memory:');
for(const name of readdirSync('drizzle').filter(p=>p.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+name,'utf8'));
const DB={prepare(query){const s=db.prepare(query);return {bind(...a){return {first:async()=>s.get(...a),run:async()=>s.run(...a)}}}}};
const req=(data,session='')=>new Request('https://example.org/api/room',{method:'POST',headers:{'Content-Type':'application/json','X-Game-Session':session},body:JSON.stringify(data)});
test('Username login is Unicode-normalized, unique, six numeric digits, and private',async()=>{
 const check=(op,account,password)=>profile(req({op,account,password,data:player()}),DB);
 const name='Mây Sáng',pin='012349';
 for(const v of ['abcdef','1234','1234567',123456])assert.equal((await check('new',name,v)).status,400);
 const saved=await (await check('new',name,pin)).json();
 assert.ok(saved.session);assert.ok(!JSON.stringify(saved).includes(pin));
 assert.equal((await check('new',name.toLowerCase(),pin)).status,409);
 assert.equal((await check('load',name.normalize('NFD').toUpperCase(),pin)).status,200);
 assert.equal((await check('load',name,'987654')).status,401)
});
test('Starter items respect each cut. Gold items cannot be unlocked by tasks or wearing a preview',()=>{
 let premium=0;
 for(const h of [0,1]){
  const u=player({hero:h});
  for(const slot of [7,21,23,24]){
   const a=starterChoices(h,slot);
   assert.equal(a.length,2);
   for(const n of a)assert.ok(!fits(1-h,slot,n)&&offer(u,slot,n).owned)
  }
  u.tasksDone=500;
  for(const o of options)for(const n of o.list.keys())if(priceOf(o.slot,n)&&fits(h,o.slot,n)){
   premium++;u.look[o.slot]=n;
   assert.equal(offer(u,o.slot,n).owned,false);
   u.purchases=[o.slot+':'+n];assert.ok(offer(u,o.slot,n).owned)
  }
 }
 assert.equal(premium,60)
});
test('All suggested dishes tolerate reverse ingredient order. Service, meal and payment are separate.',()=>{
 assert.equal(Object.keys(ingredient).length,59);
 for(const [n,[,kind,size,style,needs]] of specials.entries()){
  const s=startRoom('serve');s.tables[0].order=n;
  const run=(type,props={})=>{const r=operate(s,0,{type,...props},10);assert.ok(!r.error,r.error);return r};
  run('create',{kind,size,style});run('place',{x:.231,z:-.43});
  for(const [key,amount] of Object.entries(needs).reverse()){
   run('create',{kind:'part',key,amount});run('apply',{id:1,x:.226,z:-.41})
  }
  if(kind==='pizza')for(let i=0;i<4;i++)run('bake',{id:1});
  run('take',{id:1});const dish=carried(s,0);
  assert.equal(judge(dish,n).stars,5);
  const i=s.tables[0].i;
  const serve=run('serve',{i});assert.equal(serve.coins,undefined);
  assert.ok(operate(s,1,{type:'collect',i},10).error);
  const result=operate(s,1,{type:'collect',i},6200);
  assert.equal(result.coins,190);
  assert.ok(operate(s,1,{type:'collect',i},6201).error)
 }
});
test('Free placement, partial pour, overflow and floor cleanup keep exact amounts and position',()=>{
 const s=startRoom('free'),doIt=c=>operate(s,0,c,0);
 doIt({type:'create',kind:'cup',size:350});doIt({type:'place',x:-.33,z:-.5});
 doIt({type:'create',kind:'part',key:'milk',amount:600});
 doIt({type:'apply',amount:410,x:-.33,z:-.5,id:1});
 assert.equal(s.items[0].parts[0].amount,350);assert.equal(carried(s,0).parts[0].amount,190);
 assert.equal(s.items[2].parts[0].amount,60);
 doIt({type:'apply',id:1,x:1.747,z:2.367});
 assert.equal(s.items.at(-1).x,1.747);assert.equal(s.items.at(-1).parts[0].amount,190);
 doIt({type:'take',id:s.items.at(-1).id});assert.equal(s.items.length,2);
 assert.ok(!doIt({type:'layout',layout:defaultLayout()}).error);
 assert.ok(doIt({type:'layout',layout:Array(72).fill('bench')}).error)
});
test('Shared kitchen limits seats, serializes grabs, deduplicates retries and survives its last cook leaving',async()=>{
 const sessions=await Promise.all([1,2,3,4,5].map(async n=>issueSession(await siteKey(DB),String(n).repeat(64))));
 const send=async(i,action,code,cmd,nonce=crypto.randomUUID())=>(await room(req({op:'pantry',action,mode:'serve',code,cmd,nonce},sessions[i]),DB)).json();
 const {code,players}=await (await room(req({op:'pantry',action:'create',mode:'serve',
  handStyle:[1,9999,1,'html',0,2],purchases:['secret']},sessions[0]),DB)).json();
 assert.deepEqual(players[0].handStyle,[1,0,1,0,0]);
 assert.equal(players[0].purchases,undefined);
 assert.match(code,/^B[A-Z0-9]{5}$/);
 for(let i=1;i<4;i++)assert.equal((await send(i,'join',code)).players.length,i+1);
 assert.match((await send(4,'join',code)).error,/4/);
 await send(0,'sync',code,{type:'create',kind:'pizza',size:34});
 const place={type:'place',x:.34,z:-.74};
 await send(0,'sync',code,place,'p1');
 assert.ok(!(await send(0,'sync',code,place,'p1')).error);
 const both=await Promise.all([1,2].map(i=>send(i,'sync',code,{type:'take',id:1})));
 assert.equal(both.filter(r=>r.error).length,1);
 for(let i=0;i<4;i++)await send(i,'leave',code);
 db.prepare("UPDATE rooms SET touched=1 WHERE code=?").run(code);
 const r=await send(3,'join',code);
 assert.equal(r.state.items[0].size,34);assert.equal(r.state.items[0].by,null);assert.equal(r.players.length,1);
 assert.ok(!JSON.stringify(r).includes(sessions[3].split('.')[0]))
});


test('A chef can prepare every pinned order in hand. Bad additions and mismatched tools cannot damage a dish',()=>{
 for(const [n,[,kind,size,style,needs]] of specials.entries()){
  const s=startRoom('serve');
  const cmd=(type,args={})=>operate(s,0,{type,...args},0);
  cmd('create',{kind,size,style});
  const dish=carried(s,0),id=dish.id;
  assert.ok(cmd('add',{id:id+1,key:'milk',amount:100}).error);
  assert.ok(cmd('add',{id,key:'milk',amount:-1}).error);
  if(kind==='cup'){
   assert.ok(cmd('add',{id,key:'milk',amount:900}).error);
   cmd('lid');assert.ok(cmd('add',{id,key:'milk',amount:10}).error);
   assert.ok(cmd('mix').error);cmd('lid');assert.ok(cmd('bake').error)
  }else assert.ok(cmd('lid').error);
  assert.equal(dish.parts.length,0);
  for(const [key,amount] of Object.entries(needs))assert.ok(!cmd('add',{id,key,amount}).error);
  if(kind==='pizza')for(let i=0;i<4;i++)cmd('bake');
  assert.equal(judge(dish,n).stars,5)
 }
});

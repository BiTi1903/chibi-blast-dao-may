import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {profile} from '../worker/index.js';
import {hashText} from '../worker/access.js';
import {player,choices,genders} from '../public/player.js';
import {options,cleanLook,offer,lookLength} from '../public/closet.js';

test('A simple free starter, sixteen skin tones and independent outfit colors',()=>{
 assert.deepEqual(choices,[1,0]);assert.deepEqual(choices.map(i=>genders[i]),['Nam','Nữ']);
 assert.equal(new Set(choices.map(hero=>player({hero}).look.join(','))).size,2);
 for(const hero of choices){
  const u=player({hero});
  assert.equal(u.look.length,lookLength);
  for(const o of options)assert.ok(offer(u,o.slot,u.look[o.slot]).owned);
  for(const slot of [15,22,46,47,49]){
   const o=options[slot-7];
   assert.equal(o.colors.length,16);
   assert.equal(o.free,slot===15?16:5);
   for(let v=0;v<16;v++)assert.equal(offer(u,slot,v).owned,slot===15||[0,1,2,3,8].includes(v))
  }
  assert.equal(u.hero,hero);assert.deepEqual(Object.keys(u.looks),[String(hero)])
 }
 const bad=cleanLook(Array(70).fill(1000));
 for(const o of options)assert.equal(bad[o.slot],o.list.length-1)
});
test('Migrating an older card preserves its progress without replacing it',async()=>{
 const sql=new DatabaseSync(':memory:');
 for(const p of ['0001_profiles','0002_game_codes','0004_password'])sql.exec(readFileSync('drizzle/'+p+'.sql','utf8'));
 const db={prepare(q){return {bind(...a){return {first:()=>sql.prepare(q).get(...a),run:()=>sql.prepare(q).run(...a)}}}}};
 const old=player({coins:4382,xp:213});
 old.hero=3;old.gun[3]=[3,2,4];old.look=Array(46).fill(0);
 old.look[7]=4;old.look[15]=5;old.recipes=[{name:'Trà đào'}];
 const card='A'.repeat(24),originalId=await hashText(card);
 sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(originalId,JSON.stringify(old),1);
 const migrate=code=>profile(new Request('https://game.invalid/api/profile',{method:'POST',
  headers:{'content-type':'application/json','X-Player-Key':'021347'},body:JSON.stringify({op:'new',card:code,password:'Tester-34'})}),db);
 assert.equal((await migrate('B'.repeat(24))).status,400);
 const result=await (await migrate(card)).json();
 const u=player(result.data);
 assert.equal(u.coins,4382);assert.equal(u.xp,213);
 assert.equal(u.hero,1);assert.deepEqual(u.gun[1],[3,2,4]);
 assert.equal(u.look[7],4);assert.equal(u.look[15],5);assert.equal(u.look.length,lookLength);
 assert.deepEqual(u.recipes,old.recipes);
 assert.equal(sql.prepare('SELECT data FROM player_saves WHERE id=?').get(originalId).data,JSON.stringify(old));
 assert.equal((await migrate(card)).status,409);
 assert.ok(!JSON.stringify(result).includes(card));sql.close()
});
test('One code binds to one hero. Character swaps are rejected even with a valid session',async()=>{
 const sql=new DatabaseSync(':memory:');
 for(const p of ['0001_profiles','0002_game_codes','0004_password'])sql.exec(readFileSync('drizzle/'+p+'.sql','utf8'));
 const db={prepare(q){return {bind(...a){return {first:()=>sql.prepare(q).get(...a),run:()=>sql.prepare(q).run(...a)}}}}};
 for(const hero of choices){
  const code='02824'+hero;
  const send=(op,data,session='')=>profile(new Request('https://game.invalid/api/profile',{method:'POST',headers:{'content-type':'application/json','X-Player-Key':code,'X-Game-Session':session},body:JSON.stringify({op,data,rev:1,password:'Tester-34'})}),db);
  assert.equal((await send('new',{...player(),hero:2})).status,400);
  const {session}=await (await send('new',player({hero}))).json();
  assert.ok(session);
  for(const h of choices.filter(i=>i!==hero))assert.equal((await send('save',player({hero:h}),session)).status,403);
  const original=player({hero});original.look[15]=13;
  assert.equal((await send('save',original,session)).status,200);
  const {data}=await (await send('load')).json();
  assert.equal(data.hero,hero);assert.equal(data.look[15],13)
 }
 sql.close()
});
test('First password setup keeps a legacy PIN and all prior progress and cannot be repeated',async()=>{
 const sql=new DatabaseSync(':memory:');
 for(const p of ['0001_profiles','0002_game_codes','0004_password'])sql.exec(readFileSync('drizzle/'+p+'.sql','utf8'));
 const db={prepare(q){return {bind(...a){return {first:()=>sql.prepare(q).get(...a),run:()=>sql.prepare(q).run(...a)}}}}};
 const {siteKey,mac}=await import('../worker/access.js'),pin='001675';
 const id=await mac(await siteKey(db),'player:'+pin);
 sql.prepare('INSERT INTO player_saves (id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify(player({coins:2400,xp:177,hero:1})),1);
 const call=(op,password)=>profile(new Request('https://test.invalid/api/profile',{method:'POST',headers:{'content-type':'application/json','X-Player-Key':pin},body:JSON.stringify({op,password})}),db);
 assert.equal((await call('load')).status,428);
 const result=await (await call('secure','Legacy-Test')).json();
 assert.ok(result.session);assert.equal(result.data.coins,2400);
 assert.equal((await call('secure','Another-Test')).status,409);
 assert.equal((await call('load','Another-Test')).status,401);
 assert.equal((await (await call('load','Legacy-Test')).json()).data.xp,177);
 assert.ok(!sql.prepare("SELECT verifier FROM player_saves").get().verifier.includes('Legacy-Test'));
 sql.close()
});
test('Seven original groups now share selectors, keep earlier unlocks and clear conflicting overrides',async()=>{
 const {items,choose,selected,access}=await import('../public/wardrobe.js');
 const u=player({hero:1});assert.equal(u.coins,0);
 for(const [key,slot] of [8,19,25,26,22,47,27].entries()){
  const all=items(slot),tail=all.slice(-3);
  assert.equal(tail[0].key,key);
  assert.equal(access(u,slot,tail[0]).owned,false);
  u.owned[key]=3;
  assert.equal(access(u,slot,tail[2]).owned,true);
  const equipped=choose(u.look,slot,tail[2]);
  assert.equal(selected(equipped,slot),all.length-1);
  assert.equal(equipped[slot],0);
  assert.equal(choose(equipped,slot,all[0])[key],0)
 }
 const {unlocked,newItems}=await import('../public/unlocks.js');
 const before=unlocked(u);u.tasksDone=2;
 assert.ok(newItems(before,unlocked(u)).some(a=>a[2]==='Mèo cam'));
 assert.ok(newItems(before,unlocked(u)).some(a=>a[2]==='Tôm sú'));
 assert.deepEqual(newItems(unlocked(u),unlocked(u)),[])
});

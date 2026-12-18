import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {room} from '../worker/index.js';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/0000_rooms.sql','utf8'));
const DB={prepare(query){const s=db.prepare(query);return {bind(...a){return {first:async()=>s.get(...a),run:async()=>s.run(...a)}}}}};
async function send(op,client={},extra={}){
 const {me,token,code}=client;
 const response=await room(new Request('https://test.invalid/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,me,token,code,...extra})}),DB);
 return response.json()
}
test('Four clients, concurrent join, match, commands, scoreboard, next round and leave',async()=>{
 const host=await send('create',{},{hero:1,name:'Mochi'});
 assert.match(host.code,/^[A-Z0-9]{6}$/);
 const players=await Promise.all([1,2,3,4].map(i=>send('join',host,{hero:i%4,name:'Xạ thủ '+i})));
 assert.deepEqual(players.map(c=>c.me),[1,2,3,undefined]);
 assert.match(players[3].error,/đủ 4/);
 assert.equal(players[2].players.length,4);
 assert.equal(JSON.stringify(players[1]).includes(host.token),false);
 assert.ok((await send('start',players[1])).error);
 assert.ok((await send('sync',{...host,token:players[1].token})).error);
 const match=await send('start',host,{arena:2});assert.equal(match.arena,2);assert.equal(match.phase,'playing');
 let previous=match;
 for(let i=0;i<8;i++){
  previous=await send('sync',previous);
  assert.equal(previous.token,host.token);
  assert.equal(previous.players.length,4)
 }
 assert.ok((await send('join',host)).error);
 const ctrl=[.5,1,-.3,0,1,0];
 const frame={time:86.321,p:[{id:0,k:2}],med:[],b:[]};
 await send('sync',players[2],{ctrl,look:[1,2,3,4,5,6,7],gun:[4,10,-5]});
 const state=await send('sync',host,{frame});assert.deepEqual(state.players[3].ctrl,ctrl);
 assert.deepEqual(state.players[3].gun,[4,4,0]);
 assert.deepEqual((await send('sync',players[0])).frame,frame);
 await send('finish',host,{frame:{...frame,time:0}});
 assert.equal((await send('sync',players[1])).phase,'finished');
 await send('reset',host);assert.equal((await send('sync',players[1])).frame,null);
 await send('leave',players[0]);assert.equal((await send('sync',host)).players.length,3);
 const replacement=await send('join',host);assert.equal(replacement.me,1);
 assert.ok((await send('sync',players[0])).error);
 assert.equal((await send('start',host)).round,2);
 await send('leave',host);assert.ok((await send('sync',players[1])).error)
});
test('Separate and stale rooms',async()=>{
 const a=await send('create'),b=await send('create');assert.notEqual(a.code,b.code);
 db.prepare('UPDATE rooms SET touched=0 WHERE code=?').run(a.code);
 assert.ok((await send('join',a)).error);
 assert.equal((await send('join',b)).players.length,2)
})

import {pack,unpack,advance,standing} from '../public/cafe-net.js';
import {sample,makeMotif} from '../public/recipes.js';
test('Four cooks share walking, work and serving without sharing the cookbook or leaking dishes into a match',async()=>{
 const host=await send('create',{}, {cafe:{x:176,y:810,stage:'walk'}});
 const slots=[host];
 for(let i=1;i<=3;i++)slots.push(await send('join',host,{hero:i}));
 assert.deepEqual(slots[1].players[0].cafe,{active:true});
 const tea=sample(4);tea.label='Tiny';tea.amount.pearl=3;
 const pizza=sample(2);pizza.lines=makeMotif(0,3,15);
 const views=[{x:278,y:670,stage:'walk',dir:-1},{x:220,y:610,stage:'edit',dish:pack(pizza)},{x:800,y:630,stage:'cooking',dish:pack(tea)},{x:230,y:655,stage:'done',dish:pack(sample(9))}];
 for(const [i,c] of slots.entries())await send('sync',c,{cafe:views[i]});
 const result=await send('sync',host,{cafe:views[0]});
 const [a,b,c,d]=result.players;
 assert.equal(c.cafe.stage,'cooking');assert.equal(d.cafe.stage,'done');
 assert.deepEqual(unpack(b.cafe.dish).lines,JSON.parse(JSON.stringify(pizza.lines)));
 assert.equal(unpack(c.cafe.dish).label,tea.label);
 assert.equal(unpack(c.cafe.dish).amount.pearl,3);
 assert.equal(b.cafe.y,620);
 const walk=(await send('sync',slots[3],{cafe:views[3]})).players[0].cafe;
 assert.deepEqual(walk,{...views[0],dish:''});
 tea.label='tiny 2';
 await send('sync',slots[2],{cafe:{...views[2],stage:'served',dish:pack(tea)}});
 const updated=await send('sync',slots[1],{cafe:views[1]});
 assert.equal(unpack(updated.players[2].cafe.dish).label,tea.label);
 assert.equal(updated.players[2].cafe.stage,'served');
 await send('sync',slots[3]);
 assert.equal((await send('sync',host,{cafe:views[0]})).players[3].cafe,undefined);
 assert.ok((await send('start',host)).players.every(p=>!p.cafe));
 await send('leave',host)
});
test('Café movement is bounded, moves in both axes and reaches the second station',()=>{
 let p=standing(1,103);assert.deepEqual(p,{x:7,y:88});
 const goal={x:76,y:63};
 p=advance(p,goal,.1);
 assert.ok(p.x>7&&p.y<88);assert.equal(p.arrived,false);
 for(let i=0;i<100;i++)p=advance(p,goal,1/60);
 assert.equal(p.x,76);assert.equal(p.y,63);assert.equal(p.arrived,true)
});
test('Preview protects recipe sizes and handles invalid or overlong peer inputs',()=>{
 const p=sample(0);
 p.pieces=Array.from({length:110},()=>({k:'pepperoni',x:-150,y:-170,a:690,size:1.6}));
 p.lines=Array.from({length:50},()=>({ink:0,w:35,pts:Array(344).fill([-125,-175])}));
 assert.ok(pack(p).length<25000);const result=unpack(pack(p));
 assert.equal(result.lines.length,50);assert.equal(result.pieces.length,110);
 assert.equal(p.lines[0].pts.length,344);
 assert.equal(unpack('invalid'),null);assert.equal(unpack('{"kind":"pizza"}'),null);
 const tea=sample(4);tea.amount.pearl=999999;tea.flavor='constructor';
 const copy=unpack(pack(tea));assert.equal(copy.amount.pearl,3);assert.equal(copy.flavor,'black')
})


test('Cloud Island host settings, dyes, companion and skill inputs reach other players',async()=>{
 const rules={duration:120,goal:15,bots:2,difficulty:2};
 const look=[1,1,0,2,0,0,0,4,6,8,9,3,1];
 const host=await send('create',{},{arena:3,rules,look});
 const guest=await send('join',host);
 assert.equal(guest.arena,3);
 assert.deepEqual(guest.players[0].rules,rules);
 assert.deepEqual(guest.players[0].look,look);
 const ctrl=[0,1,1,0,1,0,3,4];
 await send('sync',guest,{ctrl});
 const update=await send('sync',host,{arena:3,rules:{duration:0,goal:99,bots:18,difficulty:-2}});
 assert.deepEqual(update.players[1].ctrl,ctrl);
 assert.deepEqual(update.players[0].rules,{duration:90,goal:10,bots:3,difficulty:1});
 await send('leave',host)
});

test('Custom face, staff ratings and chat stay within a room and respect field limits',async()=>{
 const look=Array(21).fill(0);look[13]=5;look[16]=8;look[19]=1;
 const a=await send('create',{}, {look,rating:{sum:22,count:5},messages:[{id:crypto.randomUUID(),text:'<Đói bụng!>',to:-1}]});
 const guest=await send('join',a),b=await send('create');
 assert.deepEqual(guest.players[0].look,look);
 assert.equal(guest.players[0].messages[0].text,'Đói bụng!');
 assert.equal(b.players[0].messages.length,0);
 assert.deepEqual(guest.players[0].rating,{sum:22,count:5});
 await send('sync',guest,{rating:{sum:500,count:5},messages:[{text:'abc',id:'bad'}]});
 const status=await send('sync',a);
 assert.deepEqual(status.players[1].rating,{sum:25,count:5});
 assert.equal(status.players[1].messages.length,0);
 await send('leave',a);await send('leave',b)
});

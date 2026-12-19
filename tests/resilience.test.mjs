import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {duelApi} from '../worker/ranked.js';
import {room,liveFrame,profile} from '../worker/index.js';
import {issueSession,siteKey} from '../worker/access.js';
import {validEconomy} from '../worker/economy.js';
import {player} from '../public/player.js';
import {priceOf,fits} from '../public/closet.js';

async function sandbox(){
 const sql=new DatabaseSync(':memory:');
 for(const f of readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+f,'utf8'));
 const db={
  prepare(query){
   const p=sql.prepare(query);
   return {bind(...args){return {first:()=>p.get(...args),run:()=>p.run(...args),rows:()=>p.all(...args)}}}
  },
  batch(items){
   sql.exec('BEGIN');
   try{
    const out=items.map(q=>({results:q.rows()}));sql.exec('COMMIT');return out
   }catch(e){sql.exec('ROLLBACK');throw e}
  }
 };
 const headers=[];
 for(let i=0;i<2;i++){
  const id=String(i+1).repeat(64);
  sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify(player({hero:i})),Date.now());
  headers.push({'Content-Type':'application/json','X-Game-Session':await issueSession(await siteKey(db),id)})
 }
 async function send(body,who=0){
  const r=await room(new Request('https://game.test/api/room',{method:'POST',headers:headers[who],body:JSON.stringify(body)}),db);
  return {...await r.json(),status:r.status}
 }
 const row=code=>sql.prepare('SELECT * FROM rooms WHERE code=?').get(code);
 return {sql,send,row,db,headers}
}

test('Payment is atomic, replayable after seat expiry and never credits the same collection twice',async()=>{
 const {sql,send,row}=await sandbox();
 const kitchen=(action,data={})=>send({op:'pantry',action,...data});
 const {code,state}=await kitchen('create',{mode:'serve'});
 const meal={kind:'cup',parts:[{id:'milk',amount:200}]};
 Object.assign(state.tables[0],{rating:{coins:190,stars:5},meal,until:0});
 sql.prepare('UPDATE rooms SET frame=? WHERE code=?').run(JSON.stringify(state),code);
 const op={code,nonce:'order-1',cmd:{type:'collect',i:19},profileRev:1};
 const profile=()=>sql.prepare('SELECT rev,data FROM player_saves WHERE id=?').get('1'.repeat(64));
 sql.exec("CREATE TRIGGER simulate_lost_write BEFORE UPDATE ON rooms BEGIN SELECT RAISE(ABORT,'failure');END;");
 await assert.rejects(kitchen('sync',op),/failure/);
 assert.equal(profile().rev,1);
 assert.equal(JSON.parse(row(code).frame).tables[0].rating.coins,190);
 sql.exec('DROP TRIGGER simulate_lost_write');
 const receipts=await Promise.all([kitchen('sync',op),kitchen('sync',op)]);
 assert.equal(receipts.filter(r=>r.paidRev===2).length>=1,true);
 sql.prepare("UPDATE rooms SET p0=json_set(p0,'$.t',0) WHERE code=?").run(code);
 const retry=await kitchen('sync',op);
 assert.equal(retry.receiptOnly,true);
 assert.equal(retry.result.coins,190);
 assert.equal((await kitchen('sync',{...op,nonce:'other'})).status,412);
 const u=JSON.parse(profile().data);
 assert.deepEqual([u.coins,u.xp,u.sales.tea,u.notebook.length,profile().rev],[190,25,1,1,2]);
 assert.equal(JSON.parse(row(code).frame).tables[0].rating,undefined)
});

test('An idle lobby and an idle kitchen cost no additional writes between heartbeats',async()=>{
 const {send,sql}=await sandbox();
 const {code,token}=await send({op:'create'});
 const kitchen=await send({op:'pantry',action:'create'});
 const writes=()=>sql.prepare('SELECT total_changes() n').get().n;
 const n=writes();
 for(let i=0;i<10;i++){
  assert.equal((await send({op:'sync',me:0,token,code})).status,200);
  assert.equal((await send({op:'pantry',code:kitchen.code,action:'sync',rev:0})).status,200)
 }
 assert.equal(writes(),n);
 const plan=sql.prepare('EXPLAIN QUERY PLAN SELECT id,data,updated FROM player_saves ORDER BY updated DESC LIMIT 32').all();
 assert.match(JSON.stringify(plan),/recent_saves/)
});

test('Round replay repairs a failed ranking write, never awards twice and cannot end a rematch',async()=>{
 const {send,sql,row}=await sandbox();
 const {code,token}=await send({op:'create'}),key={code,token,me:0};
 await send({op:'join',code},1);
 const {round}=await send({op:'start',...key});
 const state=row(code),frame={time:0,p:[{id:0,k:1,d:0},{id:1,k:0,d:1}]};
 liveFrame(state,0,{frame:{...frame,compact:true}});
 const remote=liveFrame(state,1,{ctrl:[1,0]});
 assert.equal(remote.frame.p[0].hero,0);
 assert.ok(!JSON.stringify(remote).includes(token));
 assert.equal(remote.players[1].ctrl[0],1);
 const finish={op:'finish',...key,round,frame};
 sql.exec("CREATE TRIGGER interrupt_score BEFORE INSERT ON match_points BEGIN SELECT RAISE(ABORT,'ranking');END;");
 await assert.rejects(send(finish),/ranking/);
 sql.exec('DROP TRIGGER interrupt_score');
 for(let i=0;i<2;i++)assert.equal((await send(finish)).phase,'finished');
 assert.deepEqual(sql.prepare('SELECT points FROM match_points ORDER BY player').all().map(q=>q.points),[3,0]);
 await send({op:'reset',...key});await send({op:'start',...key});
 assert.notEqual((await send(finish)).status,200);
 assert.equal(row(code).phase,'playing')
});

test('A wardrobe purchase must debit the right price and match the character',()=>{
 const before=player({hero:1,coins:1800});
 const i=[13,14].find(i=>fits(1,21,i));
 const purchase={...before,purchases:['21:'+i]};
 assert.equal(validEconomy(purchase,before),false);
 purchase.coins-=priceOf(21,i);
 assert.equal(validEconomy(purchase,before),true);
 assert.equal(validEconomy({...purchase,purchases:['21:'+i,'21:'+i]},before),false);
 assert.equal(validEconomy({...purchase,xp:Infinity},before),false);
 assert.equal(validEconomy({...purchase,coins:-1},before),false);
 assert.equal(validEconomy({...before,coins:0},null),true)
});

test('A maze result survives a ranking outage and credits each runner once',async()=>{
 const {send,sql,row}=await sandbox();
 const {code,token}=await send({op:'create',duel:1});
 const guest=await send({op:'join',code},1);
 const maze={ready:true,level:1,x:10,z:10};
 const sync={op:'sync',code,me:0,token,maze};
 await send({...sync,me:1,token:guest.token},1);
 await send(sync);
 const race=JSON.parse(row(code).frame);
 assert.ok(race.start);
 race.start=Date.now()-1200;
 sql.prepare('UPDATE rooms SET frame=? WHERE code=?').run(JSON.stringify(race),code);
 sql.exec("CREATE TRIGGER interrupted BEFORE INSERT ON match_points BEGIN SELECT RAISE(ABORT,'temporarily unavailable');END;");
 maze.x=Math.round(race.gate.x*100);
 maze.z=Math.round(race.gate.z*100);
 await assert.rejects(send(sync),/temporarily unavailable/);
 sql.exec('DROP TRIGGER interrupted');
 for(let i=0;i<2;i++){
  const result=await send(sync);
  assert.equal(result.race.winner,0);
  assert.ok(!JSON.stringify(result).includes('pending'))
 }
 assert.ok(!JSON.parse(row(code).frame).pending);
 assert.deepEqual(sql.prepare('SELECT points FROM match_points ORDER BY player').all().map(q=>q.points),[3,0])
});

test('Live movement requires the current seat and round and falls back when another peer leaves',async()=>{
 const {ArenaLive}=await import('../worker/live.js');
 const {send,row}=await sandbox();
 const {code,token}=await send({op:'create'});
 await send({op:'join',code},1);
 const {round}=await send({op:'start',code,me:0,token});
 const peers=[{readyState:1},{readyState:1}];
 const channel=new ArenaLive({getWebSockets:slot=>[peers[slot]]},{});
 channel.row=row(code);
 channel.seen.set(1,Date.now());
 const auth={me:0,round,token},events=[];
 const socket={
  deserializeAttachment:()=>auth,
  send:data=>events.push(JSON.parse(data)),
  close:(code,reason)=>events.push([code,reason])
 };
 const emit=extra=>channel.webSocketMessage(socket,JSON.stringify({op:'sync',me:0,round,code,...extra}));
 emit({});
 assert.equal(events.pop().players.length,2);
 emit({round:round+1});
 assert.deepEqual(events.pop(),[1008,'round']);
 peers[1].readyState=3;
 emit({});
 assert.equal(events.pop(),null);
 auth.token=crypto.randomUUID();
 emit({});
 assert.deepEqual(events.pop(),[1008,'seat']);
 channel.row=null;
 emit({});
 assert.deepEqual(events.pop(),[1008,'resync'])
});

test('A kitchen gesture is visible between syncs, expires and never enters the room save',async()=>{
 const {sql,send,row}=await sandbox();
 const {code}=await send({op:'pantry',action:'create'});
 const sync=(data={},i=0)=>send({op:'pantry',code,action:'sync',...data},i);
 await send({op:'pantry',code,action:'join'},1);
 await sync({pose:'kiss'});
 assert.equal((await sync({},1)).players[0].pose.kind,'kiss');
 assert.ok(!row(code).frame.includes('pose'));
 sql.prepare("UPDATE rooms SET p0=json_set(p0,'$.pose.at',1) WHERE code=?").run(code);
 assert.equal((await sync({pose:'constructor'})).players[0].pose,undefined);
 sql.close()
});
test('Bom Hoa starts on the selected board for guests without affecting shooting ranks',async()=>{
 const {send,sql}=await sandbox();
 const {code,token}=await send({op:'create'}),key={code,token,me:0};
 const who=await send({op:'join',code},1);
 const {round}=await send({op:'start',boom:18,seed:312654,...key});
 const guest=await send({op:'sync',code,me:who.me,token:who.token},1);
 assert.equal(guest.frame.boom,18);assert.equal(guest.frame.seed,312654);
 await send({op:'finish',...key,round,frame:{boom:18,seed:312654,time:0,p:[{id:0,k:0,d:0},{id:1,k:0,d:0}]}});
 assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM match_points').get().n,0);sql.close()
});

test('Only the host can advertise an active kitchen or Caro room in the shared lobby',async()=>{
 const {send,sql}=await sandbox();
 const {code,token}=await send({op:'create'});
 const guest=await send({op:'join',code},1);
 const sync=(who,activity)=>send({op:'sync',me:who,code,token:who?guest.token:token,activity},who);
 const link={kind:'kitchen',code:'B45X67'};
 await sync(0,link);
 const shared=await sync(1,{kind:'caro',code:'ABCDEF'});
 assert.deepEqual(shared.players[0].activity,link);
 assert.equal(shared.players[1].activity,undefined);
 await sync(0,{kind:'caro',code:'bad'});
 assert.equal((await sync(1)).players[0].activity,undefined);
 sql.close()
});

test('A recovery code requires the owner, works once and revokes earlier sessions',async()=>{
 const {db}=await sandbox();
 const account='Hoa lam',password='012345',data=player();
 const post=async(op,payload={},token='')=>{
  const r=await profile(new Request('https://game.test/api/profile',{method:'POST',
   headers:{'content-type':'application/json','x-game-session':token},
   body:JSON.stringify({account,password,op,...payload})}),db,'local',true);
  return {...await r.json(),status:r.status}
 };
 const {session,rev}=await post('new',{data});
 assert.ok(session);
 assert.equal((await post('backup')).status,401);
 const {code}=await post('backup',{},session);
 assert.match(code,/^[0-9a-f]{32}$/);
 const change={code,password:'063519'};
 assert.equal((await post('recover',change)).status,200);
 assert.equal((await post('recover',change)).status,401);
 assert.equal((await post('save',{data,rev},session)).status,401);
 assert.equal((await post('load')).status,401);
 const restored=await post('load',{password:change.password});
 assert.equal(restored.rev,rev+1);
 assert.equal((await post('save',{data,rev:restored.rev},restored.session)).status,200)
});

test('After an HTTP departure the live room resumes from D1 and keeps its newer frame',async()=>{
 const {ArenaLive}=await import('../worker/live.js');
 const {db,send,row}=await sandbox();
 const {code,token}=await send({op:'create'});
 const guest=await send({op:'join',code},1);
 await send({op:'start',code,token,me:0});
 const channel=new ArenaLive({},{DB:db});
 const local=channel.row=row(code);local.frame='{"time":987}';
 assert.ok(local.p1);
 await send({op:'leave',me:1,token:guest.token,code},1);
 await channel.refreshSeats(local,Date.now());
 assert.equal(channel.row.p1,null);
 assert.equal(channel.row.frame,'{"time":987}')
});

test('Indexed solo ranking includes tied leaders and the viewer outside the first 20',async()=>{
 const {sql,db,headers}=await sandbox();
 const insert=sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)');
 for(let i=0;i<25;i++)insert.run('extra'+i,JSON.stringify({name:'P'+i,colorBest:7,colorBestTime:15}),1);
 sql.prepare('UPDATE player_saves SET data=? WHERE id=?').run(JSON.stringify({name:'Mây',colorBest:3,colorBestTime:8}),'1'.repeat(64));
 const r=await duelApi(new Request('https://game.test/api/duel',{method:'POST',headers:headers[0],body:JSON.stringify({op:'rank',kind:'color'})}),db);
 const {rows}=await r.json();
 assert.equal(rows.length,21);assert.ok(rows.slice(0,20).every(p=>p.rank===1));
 assert.equal(rows.at(-1).rank,26);assert.equal(rows.at(-1).me,1)
});

test('Bom Hoa awards ranked points exactly once for an online finish',async()=>{
 const {sql,send}=await sandbox();
 const {code,token}=await send({op:'create'});
 await send({op:'join',code},1);
 const {round}=await send({op:'start',code,token,me:0,boom:1,seed:15});
 const frame={boom:1,time:600,winner:0,p:[{id:0,hp:1},{id:1,hp:0}]};
 for(let i=0;i<2;i++)await send({op:'finish',code,token,me:0,round,frame});
 assert.deepEqual(sql.prepare("SELECT points FROM match_points WHERE kind='bloom' ORDER BY player").all().map(r=>r.points),[3,0])
});

test('Updated records require earned XP and cannot remove same-day claims',()=>{
 const u=player({daily:{date:'2026-10-02',claimed:['play'],play:1}});
 const next={...u,xp:8,coins:23,colorBest:1,colorBestTime:.6};
 assert.ok(validEconomy(next,u));
 assert.equal(validEconomy({...next,colorBest:999},u),false);
 assert.equal(validEconomy({...next,daily:{...u.daily,claimed:[]}},u),false);
 assert.equal(validEconomy({...next,tasksDone:1000},u),false);
 assert.ok(validEconomy({...u,xp:25,coins:90,mazeStages:1,mazeBestTime:9},u));
 const veteran={...u,mazeStages:11,mazeBestTime:84};
 assert.ok(validEconomy({...veteran,xp:25,coins:200,mazeStages:12,mazeBestTime:97},veteran));
 assert.equal(validEconomy({...veteran,xp:50,mazeStages:13,mazeBestTime:98},veteran),false)
});

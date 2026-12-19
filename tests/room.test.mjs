import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {room,profile} from '../worker/index.js';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/0000_rooms.sql','utf8'));
db.exec(readFileSync('drizzle/0003_maze.sql','utf8'));
const DB={prepare(query){const s=db.prepare(query);return {bind(...a){return {first:async()=>s.get(...a),run:async()=>s.run(...a)}}}}};
db.exec(readFileSync('drizzle/0001_profiles.sql','utf8'));
db.exec(readFileSync('drizzle/0002_game_codes.sql','utf8'));
db.exec(readFileSync('drizzle/0004_password.sql','utf8'));
const request=(op,pin,session='',rev=0,data={hero:1,gun:[],look:[],coins:100,xp:0},ip='local')=>profile(new Request('https://test.invalid/api/profile',{method:'POST',headers:{'Content-Type':'application/json','x-player-key':pin,'x-game-session':session},body:JSON.stringify({op,data,rev,password:'Sample-Only-44'})}),DB,ip);
const {session}=await (await request('new','007654')).json();
db.exec(readFileSync('drizzle/0005_ranked.sql','utf8'));
const guests=await Promise.all(Array.from({length:6},async(_,i)=>(await (await request('new',String(400000+i),'',0,undefined,'guest-'+i)).json()).session));
let guest=0;
async function send(op,client={},extra={},identity=op==='join'?guests[guest++%guests.length]:session){
 const {me,token,code}=client;
 const response=await room(new Request('https://test.invalid/api/room',{method:'POST',headers:{'Content-Type':'application/json','X-Game-Session':identity},body:JSON.stringify({op,me,token,code,...extra})}),DB);
 return response.json()
}
test('The server keeps the hero from the authenticated PIN on creation, join and sync',async()=>{
 const host=await send('create',{},{hero:2});
 assert.equal(host.players[0].hero,1);
 const peer=await send('join',host,{hero:0});
 assert.equal(peer.players[1].hero,1);
 const saved=await send('sync',peer,{hero:2});
 assert.equal(saved.players[1].hero,1)
});
test('Four clients, concurrent join, match, commands, scoreboard, next round and leave',async()=>{
 const host=await send('create',{},{hero:1,name:'Mochi'});
 assert.match(host.code,/^[A-Z0-9]{6}$/);
 const players=await Promise.all([1,2,3,4].map(i=>send('join',host,{hero:i%4,name:'Xạ thủ '+i})));
 // Concurrent network calls may claim the three seats in any order.
 players.sort((a,b)=>(a.me??4)-(b.me??4));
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


test('First-person pose, direction, activity and drink are only visible to the kitchen group',async()=>{
 const a=await send('create'),b=await send('join',a);
 const pose={x:320,y:761,dir:1,yaw:-86,stage:'edit',step:'finish',dish:pack(sample(4))};
 await send('sync',a,{cafe:pose});
 assert.deepEqual((await send('sync',b)).players[0].cafe,{active:true});
 const friend=await send('sync',b,{cafe:{stage:'walk',x:500,y:790,yaw:34}});
 assert.deepEqual(friend.players[0].cafe,pose);
 const f=(await send('sync',a,{cafe:pose})).players[1].cafe;
 assert.equal(f.yaw,34);assert.equal(f.x,500);
 await send('leave',a)
})

test('Maze runners see only others in the garden. Position and readiness remain bounded',async()=>{
 const maze={level:2,x:333,z:428,yaw:222,ready:false,time:0};
 const a=await send('create',{},{name:'Tiny',maze});
 const b=await send('join',a,{name:'Chloe',maze:{...maze,ready:true,x:99999,level:99}});
 assert.deepEqual(b.players[0].maze,maze);
 const c=await send('join',a,{name:'Luna',cafe:{stage:'walk'}});
 assert.deepEqual(c.players[0].maze,{active:true,level:2});
 const d=await send('join',a,{name:'Rex',maze});
 assert.equal(d.players[1].maze.ready,true);assert.equal(d.players[1].maze.x,1800);
 const race=await send('sync',a,{maze:{...maze,ready:true,time:29000}});
 assert.equal(race.players.length,4);
 assert.equal((await send('sync',d,{maze})).players[0].maze.time,29000);
 const game=await send('start',a);
 assert.ok(game.players.every(p=>!p.maze))
})

test('Race locks after two, counts down after both are ready and keeps one winner',async()=>{
 const a=await send('create',{},{duel:3}),b=await send('join',a),c=await send('join',a);
 assert.match(c.error,/2 người/);
 const maze={level:3,x:100,z:100,yaw:-90,ready:true};
 assert.equal((await send('sync',a,{maze})).race.start,0);
 const r=await send('sync',b,{maze});
 assert.ok(r.race.start>r.race.now+3000);
 const {gate}=(await import('../public/garden.js')).garden(a.code,3);
 maze.x=gate.x*100;maze.z=gate.z*100;
 assert.equal((await send('sync',a,{maze})).race.winner,null);
 db.prepare("UPDATE rooms SET frame=json_set(frame,'$.start',?) WHERE code=?").run(Date.now()-15000,a.code);
 const pair=await Promise.all([send('sync',b,{maze}),send('sync',a,{maze})]);
 assert.equal(pair[0].race.winner,pair[1].race.winner);
 assert.ok([0,1].includes(pair[0].race.winner));assert.ok(pair[1].race.ms>=15000);
 await send('leave',a)
});
test('Six-digit PINs keep leading zeros, prevent collisions and reject stale or unauthorized saves',async()=>{
 const pin='013580',data={hero:1,gun:[],look:[0,1,0],coins:1500,xp:885};
 const r=await (await request('new',pin,'',0,data)).json();
 assert.ok(r.session);assert.equal(r.rev,1);
 assert.equal((await request('new',pin)).status,409);
 for(const x of ['','13580','1234567','12345A'])assert.equal((await request('load',x)).status,400);
 assert.equal((await request('load','123456')).status,401);
 assert.deepEqual((await (await request('load',pin)).json()).data,data);
 data.xp+=20;
 assert.equal((await request('save',pin,'',1,data)).status,401);
 const altered=r.session.slice(0,-1)+(r.session.endsWith('a')?'b':'a');
 assert.equal((await request('save','',altered,1,data)).status,401);
 assert.equal((await (await request('save','',r.session,1,data)).json()).rev,2);
 assert.equal((await request('save','',r.session,1,data)).status,409);
 assert.equal((await (await request('load',pin)).json()).data.xp,905)
});
test('Profile attempts are throttled independently of signed sessions',async()=>{
 for(let n=0;n<15;n++)assert.equal((await request('load','457987','',0,{},'limited')).status,401);
 assert.equal((await request('load','457987','',0,{},'limited')).status,429)
});
test('Room creation and join require a session. New outfit options survive room sync',async()=>{
 for(const op of ['join','create']){
  const r=await room(new Request('https://test.invalid/api/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op,code:'AAAAAA'})}),DB);
  assert.equal(r.status,401)
 }
 const look=Array(51).fill(0);look[50]=2;
 look[15]=15;look[22]=14;look[46]=13;look[47]=12;look[48]=7;look[49]=8;
 const a=await send('create',{},{hero:1,look});
 assert.deepEqual(a.players[0].look,[...look,0]);assert.ok(!JSON.stringify(a).includes(session))
});
test('Café sends a bounded public floor plan and short preset dialogue',async()=>{
 const a=await send('create'),b=await send('join',a);
 await send('sync',a,{cafe:{stage:'walk',layout:Array(100).fill(77),say:{id:1,line:99,to:1}}});
 const q=(await send('sync',b,{cafe:{stage:'walk'}})).players[0].cafe;
 assert.equal(q.layout.length,18);assert.equal(q.layout[0],6);assert.equal(q.say.line,15)
});

const photoSeat=i=>({
 name:['Chloe','Tiny','Luna','Rex'][i],hero:i,look:Array(46).fill(0),
 photo:{stamp:'abcdefa01234567'+i,pose:i+1,face:(i+3)%8,dish:pack(sample(i%2?4:0)),ready:true}
});
test('Four seats can join a photo, and get the exact same frozen dish, pose and camera settings',async()=>{
 const a=await send('create'),seats=[a,await send('join',a),await send('join',a),await send('join',a)];
 const photos=seats.map((_,i)=>photoSeat(i)),stamps=photos.map(p=>p.photo.stamp);
 const style={bg:2,filter:3,pitch:9,zoom:93,yaw:-14,names:false,stickers:[{id:3,x:.31,y:.15,size:.188,angle:-18}]};
 for(let i=0;i<4;i++)await send('sync',seats[i],photos[i]);
 const blocked=await send('join',a);
 assert.match(blocked.error,/4 người/);
 const view=await send('sync',seats[2],photos[2]);
 assert.deepEqual(view.players.map(p=>p.photo.pose),[1,2,3,4]);
 const taken=await send('snap',seats[1],{style,stamps,group:[{name:'Override'}]});
 const shot=taken.shot;
 assert.equal(shot.by,1);assert.equal(shot.group.length,4);
 assert.deepEqual(shot.style,style);assert.ok(shot.at>shot.now+2500);
 assert.ok(!JSON.stringify(shot).includes(a.token));
 assert.ok((await send('snap',a,{style,stamps})).error);
 for(let i=0;i<4;i++){
  const peer=shot.group[i];
  assert.equal(peer.name,photos[i].name);assert.equal(peer.look[37],photos[i].photo.face);assert.equal(peer.look[38],i+1);
  assert.equal(peer.dish,photos[i].photo.dish);
  const state=await send('sync',seats[i],photos[i]);
  assert.equal(state.shot.id,shot.id);assert.deepEqual(state.shot.group,shot.group);assert.deepEqual(state.shot.style,style)
 }
 assert.equal((await send('sync',a)).shot,undefined);
 const game=await send('start',a);
 assert.equal(game.phase,'playing');assert.equal(game.shot,undefined);
 assert.ok(game.players.every(p=>!p.photo));await send('leave',a)
});
test('Readiness, privacy, participant changes and concurrent shutters',async()=>{
 const a=await send('create'),b=await send('join',a),outside=await send('join',a);
 const x=photoSeat(0),y=photoSeat(1),stamps=[x.photo.stamp,y.photo.stamp];
 await send('sync',a,x);assert.ok((await send('snap',a,{stamps})).error);
 await send('sync',b,{...y,photo:{...y.photo,ready:false}});
 assert.ok((await send('snap',a,{stamps})).error);
 const away=await send('sync',outside);assert.deepEqual(away.players[1].photo,{active:true});
 await send('sync',b,y);
 assert.ok((await send('snap',outside,{stamps})).error);
 assert.ok((await send('snap',a,{stamps:[x.photo.stamp,'wrong']})).error);
 const style={yaw:200,zoom:400,filter:90,bg:35,stickers:Array(31).fill({id:-10,x:40,y:-20,size:5,angle:820})};
 const shots=await Promise.all([send('snap',a,{style,stamps}),send('snap',b,{style,stamps})]);
 assert.equal(shots.filter(r=>r.shot).length,1);
 const shot=shots.find(r=>r.shot).shot;
 assert.equal(shot.group.length,2);assert.equal(shot.style.stickers.length,16);assert.equal(shot.style.zoom,145);
 assert.deepEqual(shot.style.stickers[0],{id:0,x:1,y:0,size:.36,angle:180});
 assert.equal((await send('sync',outside)).shot,undefined);
 await send('leave',b);
 const next=await send('join',a,{photo:{...y.photo,stamp:'0011223344556677'}});
 assert.equal(next.shot,undefined);
 await send('leave',a)
});
test('Three, four and five friends share one maze and wait for every runner before starting',async()=>{
 for(const seats of [3,4,5]){
  const host=await send('create',{},{duel:2,seats}),group=[host];
  for(let i=1;i<seats;i++)group.push(await send('join',host,{name:'Runner '+i}));
  assert.equal(group.at(-1).players.length,seats);
  assert.equal(group.at(-1).race.seats,seats);
  assert.match((await send('join',host)).error,new RegExp(seats+' người'));
  const maze={level:2,x:100,z:100,yaw:0,ready:true};
  for(const p of group.slice(0,-1))assert.equal((await send('sync',p,{maze})).race.start,0);
  const last=group.at(-1),round=await send('sync',last,{maze});
  assert.ok(round.race.start>round.race.now);
  const {gate}=(await import('../public/garden.js')).garden(host.code,2);
  db.prepare("UPDATE rooms SET frame=json_set(frame,'$.start',?) WHERE code=?").run(Date.now()-15000,host.code);
  const won=await send('sync',last,{maze:{...maze,x:gate.x*100,z:gate.z*100}});
  assert.equal(won.race.winner,last.me);
  assert.equal((await send('sync',host,{maze})).race.winner,last.me);
  await send('leave',host)
 }
});
test('A full four-seat lobby can expand to five only for a maze, and battle map 8 and boost events sync',async()=>{
 const host=await send('create',{},{arena:7});
 assert.equal(host.arena,7);
 const ctrl=[0,0,0,0,0,0,2];
 for(let i=1;i<=3;i++)assert.equal((await send('join',host,{ctrl})).me,i);
 assert.equal((await send('sync',host,{arena:7})).players[1].ctrl[6],2);
 assert.ok((await send('join',host)).error);
 const duel=await send('duel',host,{duel:3,seats:5});
 assert.equal(duel.race.seats,5);
 assert.equal((await send('join',host)).me,4);
 await send('leave',host)
});
test('Credentials never appear in a profile, wrong passwords and duplicate registrations fail',async()=>{
 const attempt=(op,password)=>profile(new Request('https://test.invalid/api/profile',{method:'POST',headers:{'content-type':'application/json','X-Player-Key':'001332'},body:JSON.stringify({op,data:{hero:1,gun:[],look:[],xp:10,coins:10},password})}),DB,'passtest');
 assert.equal((await attempt('new','')).status,400);
 assert.equal((await attempt('new','example90')).status,200);
 assert.equal((await attempt('new','otherpassword')).status,409);
 assert.equal((await attempt('load','wrongpw')).status,401);
 assert.equal((await attempt('secure','overwrite')).status,409);
 const r=await (await attempt('load','example90')).json();
 assert.ok(r.session);assert.equal(r.data.xp,10);
 assert.doesNotMatch(JSON.stringify(r),/verifier|example90/);
});

test('Host and concurrent duplicate joins cannot consume another seat',async()=>{
 const host=await send('create');
 assert.match((await send('join',host,{},session)).error,/đã ở/);
 const joins=await Promise.all([1,2].map(()=>send('join',host,{},guests[0])));
 assert.equal(joins.filter(r=>r.me===1).length,1);
 assert.equal((await send('sync',host)).players.length,2)
});

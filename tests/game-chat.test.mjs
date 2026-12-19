import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {room} from '../worker/index.js';
import {issueSession,siteKey} from '../worker/access.js';
import {chatCursor,phrases,reactions} from '../public/game-chat.js';
import {inviteKind,inviteText,candidates,roomLink,visibleChat} from '../public/room-invites.js';

test('Opening chat ignores history, counts the first message and ignores late polling responses',()=>{
 const accept=chatCursor();
 assert.deepEqual(accept([],1),[]);
 assert.deepEqual(accept([{id:1}],3),[{id:1}]);
 assert.equal(accept([],2),null);
 assert.deepEqual(accept([{id:1},{id:2}],4),[{id:2}]);
 const restored=chatCursor();
 assert.deepEqual(restored([{id:123}],1),[]);
 assert.deepEqual(restored([{id:123},{id:124}],2),[{id:124}])
});

test('Same six-character code opens the correct game, including older lobby invites',()=>{
 const code='BMQ9P3';
 for(const [kind,query] of Object.entries({kitchen:'bep='+code,caro:'dau='+code,arena:'phong='+code,maze:'phong='+code+'&maze=1',photo:'phong='+code+'&anh=1'})){
  const base='https://example.invalid/play/';
  assert.equal(roomLink(base+'?old=1#here',{kind,code}),base+'?'+query);
  assert.equal(inviteKind({text:inviteText(kind)}),kind)
 }
 assert.equal(inviteKind({text:''}),'arena');
 const users=[{id:1,online:true},{id:2,online:true,roomCode:code},{id:3,online:false},{id:4,online:true,roomCode:'SECOND'}];
 assert.deepEqual(candidates(users,1,{code}),[users[3]])
});

test('Two authenticated players exchange game phrases, reactions and a targeted invitation via the live room API contract',async()=>{
 const db=new DatabaseSync(':memory:');
 for(const name of readdirSync('drizzle').filter(p=>p.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+name,'utf8'));
 const DB={prepare(query){const s=db.prepare(query);return {bind(...a){return {first:async()=>s.get(...a),run:async()=>s.run(...a)}}}}};
 const key=await siteKey(DB);
 const [a,b]=await Promise.all(['a','b'].map(v=>issueSession(key,v.repeat(64))));
 const call=(session,data={})=>room(new Request('https://example.invalid/api/room',{method:'POST',
  headers:{'Content-Type':'application/json','X-Game-Session':session},
  body:JSON.stringify({op:'plaza',...data})}),DB);
 assert.equal((await call('')).status,401);
 const me=(await (await call(a)).json()).me;
 const guest=await (await call(b)).json();
 assert.notEqual(me,guest.me);
 assert.ok(guest.users.some(u=>u.id===me&&u.online));
 assert.equal(Object.keys(phrases).length,6);
 for(const options of Object.values(phrases)){
  for(const text of options)assert.equal((await (await call(a,{text})).json()).chat.at(-1).text,text)
 }
 assert.deepEqual(reactions,['cry','sad','smirk','laugh']);
 for(const text of ['Xin chào','Đợi mình nhé'])await call(a,{text});
 for(const emote of reactions){
  await call(a,{emote});
  assert.equal((await (await call(b)).json()).chat.at(-1).emote,emote)
 }
 const data={emote:'invite',target:guest.me,roomCode:'BCODE1',text:inviteText('kitchen')};
 await call(a,data);
 const {chat}=await (await call(b)).json(),msg=chat.at(-1);
 for(const k in data)assert.equal(msg[k],data[k]);
 assert.equal(visibleChat(chat,guest.me).at(-1).id,msg.id);
 assert.equal(visibleChat(chat,me).at(-1).id,msg.id);
 assert.ok(!visibleChat(chat,'bystander').includes(msg));
 assert.equal(chat.length,24);
 db.close()
});

test('Drafts survive channel switches but never enter another room',async()=>{
 const {switchDraft}=await import('../public/game-chat.js');
 const field={dataset:{},value:''},drafts=new Map();
 const pick=(key,room='arena:ABCDEF')=>switchDraft(field,drafts,{key,hint:'',room});
 pick('lobby');field.value='chung';pick('arena:ABCDEF');
 assert.equal(field.value,'');field.value='riêng';pick('lobby');assert.equal(field.value,'chung');
 pick('arena:ABCDEF');assert.equal(field.value,'riêng');
 pick('arena:ABCDAA','arena:ABCDAA');assert.equal(field.value,'');
 assert.ok(!drafts.has('arena:ABCDEF'))
});

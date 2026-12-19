import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {RoomVoice,openVoice} from '../worker/voice.js';
import {issueSession,siteKey} from '../worker/access.js';
import {roomMember} from '../worker/social.js';

test('Audio capture suppresses silence and packages 80 ms at a time',()=>{
 let Processor;
 runInNewContext(readFileSync('public/voice-processor.js','utf8'),{
  AudioWorkletProcessor:class {},registerProcessor:(name,C)=>{Processor=C}
 });
 const capture=new Processor(),packets=[];
 capture.port={postMessage:b=>packets.push(new Uint8Array(b.slice(0)))};
 const feed=amp=>{for(let i=0;i<10;i++)capture.process([[new Float32Array(128).fill(amp)]])};
 feed(0);assert.equal(packets.length,0);
 feed(.5);feed(-.5);
 assert.equal(packets.length,2);
 assert.equal(packets[0].length,1281);
 assert.ok(packets[0][1]>128&&packets[1][1]<128);
 for(let i=0;i<8;i++)feed(0);
 assert.equal(packets.length,5)
});

test('Voice membership is scoped to active participants in each game, including rematches',async()=>{
 const uid='a'.repeat(64),code='BCD123',now=Date.now();
 const row={phase:'playing',host:'host',p0:JSON.stringify({uid,t:now}),p1:null,p2:null,p3:null,p4:null};
 const DB={prepare(sql){return {bind:()=>({first:()=>sql.includes('game_settings')?{secret:'fixture'}:row})}}};
 const auth=await issueSession(await siteKey(DB),uid);
 const request=new Request('https://test.invalid',{headers:{'Sec-WebSocket-Protocol':'voice-v1, s'+auth}});
 const env={DB,VOICE:{getByName:name=>({fetch:()=>name})}};
 assert.equal((await openVoice(new Request(request.url),env,'arena',code)).status,401);
 const key=await openVoice(request,env,'arena',code);
 assert.match(key,/^chat:arena:/);
 assert.equal((await openVoice(request,env,'kitchen',code)).status,403);
 row.phase='kitchen';
 assert.match(await openVoice(request,env,'kitchen',code),/^chat:kitchen:/);
 row.p0=JSON.stringify({uid,t:now-46000});
 assert.equal((await openVoice(request,env,'kitchen',code)).status,403);
 row.a=uid;row.state=JSON.stringify({players:[{name:'Mây'}],mid:1});
 const seat=await roomMember(DB,uid,code,'caro');
 row.state=JSON.stringify({players:[{name:'Mây'}],mid:2});
 assert.equal((await roomMember(DB,uid,code,'caro')).voiceKey,seat.voiceKey);
 row.state=JSON.stringify({left:true});
 assert.equal((await openVoice(request,env,'caro',code)).status,403)
});

test('The room never echoes speech or accepts an expired seat or a forged speaker index',async()=>{
 const peers=[0,1,2].map(slot=>{
  const seat={slot,key:'arena',checked:Date.now()};
  return {readyState:1,seat,messages:[],deserializeAttachment(){return seat},
   send(raw){this.messages.push(raw)},close(){this.readyState=3}}
 });
 const api=new RoomVoice({getWebSockets:()=>peers},{DB:{}});
 const packet=new Uint8Array(1281);packet[0]=99;
 peers[2].seat.checked=Date.now()-40000;
 await api.webSocketMessage(peers[1],packet.buffer);
 assert.equal(peers[1].messages.length,0);
 assert.equal(new Uint8Array(peers[0].messages[0])[0],1);
 assert.equal(peers[2].messages.length,0);
 assert.equal(peers[2].readyState,3);
 peers[1].seat.checked=0;
 await api.webSocketMessage(peers[1],packet.buffer);
 assert.equal(peers[1].readyState,3);
 assert.equal(peers[0].messages.length,1)
});

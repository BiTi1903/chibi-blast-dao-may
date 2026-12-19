import {sessionId} from './access.js';
import {roomMember} from './social.js';

// Only the Worker receives the game session. Voice packets stay in memory and never go to D1.
export async function openVoice(request,env,kind,code){
 const [protocol,auth]=(request.headers.get('Sec-WebSocket-Protocol')||'').split(',').map(s=>s.trim());
 if(protocol!=='voice-v1'||!auth?.startsWith('s'))return new Response(null,{status:401});
 const uid=await sessionId(new Request(request.url,{headers:{'X-Game-Session':auth.slice(1)}}),env.DB);
 if(!uid)return new Response(null,{status:401});
 const seat=await roomMember(env.DB,uid,code,kind);
 if(!seat)return new Response(null,{status:403});
 // Only internal requests reach the object. A new table of Caro keeps the same call.
 const key=seat.voiceKey;
 const headers={Upgrade:'websocket','Sec-WebSocket-Protocol':protocol,'X-Voice-Seat':JSON.stringify({uid,code,kind,key})};
 return env.VOICE.getByName(key).fetch('https://voice.invalid/connect',{headers})
}
export class RoomVoice{
 constructor(ctx,env){this.ctx=ctx;this.db=env.DB;this.rates=new Map()}
 peers(){
  return this.ctx.getWebSockets().filter(ws=>ws.readyState===1)
 }
 announce(){
  const peers=this.peers();
  for(const peer of peers)peer.send(String(peers.length))
 }
 fetch(request){
  const seat=JSON.parse(request.headers.get('X-Voice-Seat'));
  const taken=new Set();
  for(const peer of this.peers()){
   const who=peer.deserializeAttachment();
   if(who.uid===seat.uid)peer.close(1000,'replaced');
   else taken.add(who.slot)
  }
  const slot=[0,1,2,3,4].find(n=>!taken.has(n));
  if(slot===undefined)return new Response(null,{status:409});
  const [client,ws]=Object.values(new WebSocketPair());
  this.ctx.acceptWebSocket(ws);
  ws.serializeAttachment({...seat,slot,checked:Date.now()});
  this.announce();
  return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':'voice-v1'}})
 }
 async webSocketMessage(ws,raw){
  if(raw!=='ping'&&(!(raw instanceof ArrayBuffer)||raw.byteLength!==1281))return ws.close(1009,'audio');
  const seat=ws.deserializeAttachment(),now=Date.now();
  const rate=this.rates.get(ws);
  if(!rate||now-rate.start>=1000)this.rates.set(ws,{start:now,count:1});
  else if(++rate.count>22)return;
  if(now-seat.checked>=15000){
   const member=await roomMember(this.db,seat.uid,seat.code,seat.kind);
   if(!member||member.voiceKey!==seat.key)return ws.close(1008,'left');
   seat.checked=now;ws.serializeAttachment(seat)
  }
  if(raw==='ping')return this.announce();
  // Sender indices are assigned by this room, never by a client.
  new Uint8Array(raw)[0]=seat.slot;
  for(const peer of this.peers()){
   if(peer===ws)continue;
   const other=peer.deserializeAttachment();
   if(now-other.checked>36000)peer.close(1008,'inactive');
   else peer.send(raw)
  }
 }
 webSocketClose(ws){
  this.rates.delete(ws);ws.close(1000,'bye');this.announce()
 }
 webSocketError(ws){this.webSocketClose(ws)}
}

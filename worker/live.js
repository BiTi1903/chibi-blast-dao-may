import {liveFrame} from './index.js';

// A room keeps only transient movement in memory. The D1 row remains the
// authority for seats, the round number, checkpoints and final results.
export class ArenaLive {
 constructor(ctx,env){this.ctx=ctx;this.db=env.DB;this.seen=new Map()}
 async fetch(request){
  const protocols=(request.headers.get('Sec-WebSocket-Protocol')||'').split(',').map(p=>p.trim());
  const code=new URL(request.url).pathname.split('/').pop();
  const auth=/^p([0-3])r(\d{1,10})t([a-f0-9-]{36})$/.exec(protocols[1]);
  if(protocols[0]!=='arena-v1'||!auth)return new Response(null,{status:403});
  const [,slot,round,token]=auth,me=Number(slot);
  const row=await this.db.prepare("SELECT * FROM rooms WHERE code=? AND phase='playing' AND round=? AND touched>?")
   .bind(code,Number(round),Date.now()-50000).first();
  const player=JSON.parse(row?.['p'+me]||'null');
  if(!row||player?.token!==token)return new Response(null,{status:403});
  const [client,server]=Object.values(new WebSocketPair());
  for(const old of this.ctx.getWebSockets(slot))old.close(1000,'replaced');
  // A reconnecting member can read an older checkpoint than the running room.
  if(this.row?.round===row.round&&this.row.code===row.code&&this.row.host===row.host&&this.row.frame)
   row.frame=this.row.frame;
  this.row=row;
  this.ctx.acceptWebSocket(server,[slot]);
  server.serializeAttachment({me,token,round:row.round});
  this.seen.set(me,Date.now());
  return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':'arena-v1'}})
 }
 // The HTTP leave operation changes D1, not this isolate. Recheck missing
 // participants once per room instead of polling D1 on every input.
 refreshSeats(row,now){
  if(!this.db||now<this.nextRefresh)return;
  this.nextRefresh=now+1800;
  return Promise.resolve(this.db.prepare("SELECT * FROM rooms WHERE code=? AND phase='playing' AND round=? AND host=?")
   .bind(row.code,row.round,row.host).first()).then(current=>{
    if(this.row!==row)return;
    if(!current){this.row=null;return}
    for(let i=1;i<4;i++)if(!current['p'+i])row['p'+i]=null;
   }).catch(()=>{this.nextRefresh=0})
 }
 webSocketMessage(ws,message){
  // After hibernation require a fresh, authenticated handshake.
  if(!this.row||typeof message!=='string'||message.length>40000)return ws.close(1008,'resync');
  const {me,token,round}=ws.deserializeAttachment(),row=this.row,now=Date.now();
  if(round!==row.round||token!==JSON.parse(row['p'+me]||'null')?.token)return ws.close(1008,'seat');
  let data;
  try{data=JSON.parse(message)}catch{return ws.close(1008,'json')}
  if(!data||data.round!==round||data.me!==me||data.op!=='sync'||data.code!==row.code)return ws.close(1008,'round');
  this.seen.set(me,now);
  for(let i=0;i<4;i++){
   if(!row['p'+i])continue;
   if(!this.ctx.getWebSockets(String(i)).some(peer=>peer.readyState===1)||now-(this.seen.get(i)||0)>2200){
    this.refreshSeats(row,now);ws.send('null');return
   }
  }
  ws.send(JSON.stringify(liveFrame(row,me,data)))
 }
 webSocketClose(ws,code){ws.close(code===1000?1000:1001,'bye')}
 webSocketError(ws){ws.close(1011,'reconnect')}
}

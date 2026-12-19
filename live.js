// Only movements use this path. A lost packet immediately falls back to
// the regular API. One outstanding request keeps phones from building a backlog.
export function arenaLink(){
 let streaming=false,checkpointing=false,socket,identity='',retryAt=0,checkpoint=0,pending;
 function close(){
  const old=socket;socket=null;streaming=false;identity='';
  if(old)old.close();
  pending?.(null)
 }
 async function exchange(payload,body){
  checkpointing=false;
  if(typeof WebSocket==='undefined'||!payload.token||document.hidden)return null;
  const key=[payload.code,payload.round,payload.me,payload.token].join('.');
  if(identity&&identity!==key)close();
  if(!socket&&Date.now()>=retryAt){
   const url=new URL('/api/live/'+payload.code,'https://chibi-blast-dao-may.lebaothien19032003.workers.dev');
   url.protocol=url.protocol==='https:'?'wss:':'ws:';
   retryAt=Date.now()+8000;
   try{
    const ws=new WebSocket(url,['arena-v1','p'+payload.me+'r'+payload.round+'t'+payload.token]);
    socket=ws;identity=key;checkpoint=Date.now();
    ws.onclose=()=>{if(socket===ws)close()};
    ws.onmessage=e=>{
     if(socket!==ws)return;
     try{pending?.(JSON.parse(e.data))}catch{close()}
    }
   }catch{return null}
  }
  if(socket?.readyState!==1||pending)return null;
  if(Date.now()-checkpoint>9000){checkpoint=Date.now();checkpointing=streaming;return null}
  return new Promise(resolve=>{
   const timeout=setTimeout(close,950);
   pending=result=>{clearTimeout(timeout);pending=null;streaming=!!result;resolve(result)};
   try{socket.send(body)}catch{close()}
  })
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});
 window.addEventListener('pagehide',close);
 return {exchange,close,checkpointing:()=>checkpointing,connected:()=>socket?.readyState===1&&streaming}
}

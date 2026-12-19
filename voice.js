// Keep one audio graph per call. The room relays short mono packets without storage.
export function voiceChat({currentRoom,session,toast}){
 const bar=document.createElement('div');
 bar.id='voiceBar';bar.hidden=true;
 bar.innerHTML='<button type="button" aria-pressed="false"></button><button type="button" aria-label="Rời thoại">×</button>';
 document.body.append(bar);
 const [mute,exit]=bar.children;
 const logo=document.querySelector('#brand');
 function position(){
  const lobby=!document.querySelector('#lobby').hidden;
  const parent=lobby&&logo?logo:document.body;
  if(bar.parentElement!==parent)parent.append(bar)
 }
 const switches=[];
 for(const head of document.querySelectorAll('.gcHead,.plazaPanelHead')){
  const b=document.createElement('button');
  b.type='button';b.className='roomMic';b.hidden=true;
  b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/></svg>';
  b.onclick=()=>call?leave():start();
  head.firstChild.after(b);switches.push(b)
 }
 function channel(){
  const r=currentRoom();
  if(r)return (['kitchen','caro'].includes(r.kind)?r.kind:'arena')+'/'+r.code
 }
 let call;
 function update(){
  const enabled=call?.track?.enabled;
  bar.hidden=!call;
  position();
  mute.disabled=!call?.track;
  mute.textContent=call?.track?(enabled?'Mic bật':'Mic tắt')+' · '+call.count:'Kết nối…';
  mute.setAttribute('aria-pressed',String(!!enabled));
  mute.setAttribute('aria-label',enabled?'Tắt mic':'Bật mic');
  for(const b of switches){
   b.hidden=!channel();
   b.title=call?'Rời thoại':'Bật mic phòng';
   b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(!!call))
  }
 }
 function leave(msg){
  const c=call;call=null;
  if(c){
   clearInterval(c.timer);clearTimeout(c.timeout);
   c.socket?.close();c.track?.stop();c.node?.disconnect();c.ctx?.close().catch(()=>{})
  }
  update();
  if(typeof msg==='string')toast(msg)
 }
 exit.onclick=leave;
 mute.onclick=()=>{
  if(!call?.track)return;
  call.track.enabled=!call.track.enabled;
  call.ctx.resume().catch(()=>{});
  update()
 };
 const sync=()=>{
  if(call&&call.key!==channel())leave();
  else update()
 };
 function play(c,packet){
  if(packet.byteLength!==1281||c.ctx.state!=='running')return;
  const data=new Uint8Array(packet),index=data[0],ctx=c.ctx,now=ctx.currentTime;
  const at=c.next[index]>now?c.next[index]:now+.045;
  if(at-now>.25)return; // prefer fresh speech over a growing queue on slow networks
  const buffer=ctx.createBuffer(1,1280,16000),out=buffer.getChannelData(0);
  for(let i=0;i<out.length;i++)out[i]=decode[data[i+1]];
  const src=ctx.createBufferSource();
  src.buffer=buffer;src.connect(ctx.destination);src.start(at);
  c.next[index]=at+buffer.duration
 }
 async function start(){
  const key=channel();if(!key||call)return;
  if(/Anh3Android\/3\.2\b/.test(navigator.userAgent)){
   toast('Để dùng mic, mở link game bằng Chrome và tải bản 3 Anh Em mới nhất.');return
  }
  if(!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode){
   toast(/Anh3Android\//.test(navigator.userAgent)?'Hãy cập nhật Android System WebView để dùng mic.':'Mở game bằng Chrome hoặc Safari để dùng mic.');return
  }
  const c=call={key,count:1,next:[]};update();
  try{
   c.ctx=new AudioContext({sampleRate:16000,latencyHint:'interactive'});
   await c.ctx.resume();
   if(call!==c)return;
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
   if(call!==c||channel()!==key){stream.getTracks().forEach(t=>t.stop());if(call===c)leave();return}
   c.stream=stream;c.track=stream.getAudioTracks()[0];c.track.onended=()=>{if(call===c)leave()};
   await c.ctx.audioWorklet.addModule(new URL('./voice-processor.js?v=f5ec3b22d9bd',import.meta.url));
   if(call!==c)return;
   c.node=new AudioWorkletNode(c.ctx,'room-audio',{channelCount:1,channelCountMode:'explicit'});
   c.ctx.createMediaStreamSource(stream).connect(c.node).connect(c.ctx.destination);
   const url=new URL('/api/voice/'+key,'https://chibi-blast-dao-may.lebaothien19032003.workers.dev');
   url.protocol=url.protocol==='https:'?'wss:':'ws:';
   const socket=c.socket=new WebSocket(url,['voice-v1','s'+session()]);
   socket.binaryType='arraybuffer';
   c.node.port.onmessage=({data})=>{
    if(c.track.enabled&&c.count>1&&socket.readyState===1&&socket.bufferedAmount<3843)socket.send(data)
   };
   c.timeout=setTimeout(()=>{if(call===c)leave('Chưa kết nối được thoại.')},12000);
   socket.onopen=()=>{
    if(call!==c)return;
    clearTimeout(c.timeout);update();
    c.timer=setInterval(()=>{
     if(channel()!==key||socket.readyState!==1)return leave();
     socket.send('ping')
    },16000)
   };
   socket.onclose=()=>{if(call===c)leave('Đã ngắt thoại phòng.')};
   socket.onmessage=({data})=>{
    if(call!==c)return;
    if(typeof data==='string'){c.count=Number(data);update()}
    else play(c,data)
   }
  }catch(e){
   if(call===c)leave(e.name==='NotAllowedError'?'Cho phép mic để trò chuyện.':'Không mở được mic.')
  }
 }
 new MutationObserver(position).observe(document.querySelector('#lobby'),{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('pagehide',leave);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&call)leave()});
 sync();
 return {sync,leave}
}
// Inverse of the worklet's logarithmic companding curve.
const decode=Float32Array.from({length:256},(_,i)=>{
 const n=i-128;
 return Math.sign(n)*(256**(Math.abs(n)/127)-1)/255
});

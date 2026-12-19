// Room codes can overlap across the three services. Carry the destination in
// the readable invitation text, with a fallback for older, textless invites.
const titles={arena:'phòng đấu',maze:'mê cung',kitchen:'bếp',caro:'phòng Caro',photo:'phòng ảnh'};
export const inviteText=kind=>'Mời vào '+titles[kind];
export const inviteKind=msg=>Object.keys(titles).find(k=>inviteText(k)===msg.text)||'arena';
export function roomLink(base,{kind,code}){
 const url=new URL(base);url.search='';url.hash='';
 url.searchParams.set(kind==='caro'?'dau':kind==='kitchen'?'bep':'phong',code);
 if(kind==='maze'||kind==='photo')url.searchParams.set(kind==='maze'?'maze':'anh','1');
 return url.href
}
export function candidates(users,me,room){
 const online=users.filter(u=>u.online&&u.id!==me&&(!room||u.roomCode!==room.code));
 // Pantry seats expose names only. Never disqualify two people with the same name.
 if(!room?.members?.length)return online;
 return online.filter(u=>!room.members.includes(u.name)||online.some(v=>v!==u&&v.name===u.name))
}
export function visibleChat(messages,me){
 return messages.filter(m=>m.emote!=='invite'||m.from===me||m.target===me||!m.target)
}

export function roomInvites({currentRoom,createRoom,join,copy,getState,send,toast,chime,esc,readInvite,changed}){
 const picker=document.createElement('dialog');
 picker.id='friendPicker';picker.setAttribute('aria-label','Mời bạn online');
 picker.innerHTML='<div class="modal-head"><h2>Mời bạn</h2><button type="button" class="exit" aria-label="Đóng">×</button></div>'+
  '<div class="body"><div data-invite-list></div><div class="friendCopy"><button type="button" class="light"></button>'+
  '<button type="button" class="blue">Chép liên kết</button></div></div>';
 const notice=document.createElement('div');
 notice.id='roomNotice';notice.hidden=true;notice.setAttribute('role','status');
 notice.innerHTML='<span></span><button type="button" class="yellow">Vào</button><button type="button" aria-label="Bỏ qua">×</button>';
 document.body.append(picker,notice);
 const sent=new Map(),pending=new Set();
 let selected=null,timer;
 const key=(uid,room)=>room.kind+':'+room.code+':'+uid;
 let tick;
 function cooldown(uid,room=currentRoom()){
  if(pending.has(uid))return 'Đang mời…';
  const seconds=room?Math.ceil(((sent.get(key(uid,room))||0)-Date.now())/1000):0;
  return seconds>0?seconds+'s':''
 }
 function updateButtons(){
  clearTimeout(tick);
  const now=Date.now();
  for(const [id,until] of sent)if(until<=now)sent.delete(id);
  render();changed();
  if(sent.size)tick=setTimeout(updateButtons,Math.min(...Array.from(sent.values(),end=>(end-now-1)%1000+1)))
 }
 const list=()=>picker.open?picker.querySelector('[data-invite-list]'):document.querySelector('#modal[open] [data-invite-list]');
 function render(){
  const host=list();if(!host)return;
  const room=currentRoom();
  if(!room||picker.open&&(room.code!==selected.code||room.kind!==selected.kind||room.locked)){
   if(picker.open)picker.close();return
  }
  const {users,me}=getState(),all=candidates(users,me,room);
  const rows=all.map(u=>{
   const state=cooldown(u.id,room);
   return '<div><span>'+esc(u.name)+'</span><button type="button" class="blue" data-invite-id="'+esc(u.id)+'" '+(state?'disabled':'')+'>'+(state||'Mời')+'</button></div>'
  }).join('');
  const html='<b>Bạn đang online · '+all.length+'</b>'+(room.locked?'<p>Trận đã bắt đầu</p>':room.full?'<p>Phòng đã đủ người</p>':
   rows?'<div class="friendRows">'+rows+'</div>':'<p>Chưa có bạn nào để mời</p>');
  if(host.dataset.body!==html){
   const y=host.querySelector('.friendRows')?.scrollTop||0;
   host.innerHTML=html;host.dataset.body=html;
   if(y&&host.querySelector('.friendRows'))host.querySelector('.friendRows').scrollTop=y
  }
  host.onclick=e=>{
   const b=e.target.closest('[data-invite-id]');
   if(b)invite(b.dataset.inviteId,room)
  }
 }
 async function invite(uid,expected,answerId){
  if(cooldown(uid))return;
  pending.add(uid);updateButtons();
  try{
   if(!currentRoom()&&!expected)await createRoom();
   const room=currentRoom();if(!room)return;
   if(expected&&(expected.code!==room.code||expected.kind!==room.kind))return;
   if(room.full){toast('Phòng đã đủ người.');return}
   if(room.locked){toast('Hãy mời bạn khi về phòng chờ.');return}
   const {users,me}=getState(),friend=candidates(users,me,room).find(u=>u.id===uid);
   if(!friend){toast('Bạn này đã vào phòng hoặc vừa ngoại tuyến.');return}
   const id=key(uid,room);
   if(sent.get(id)>Date.now()){toast('Bạn vừa gửi lời mời rồi.');return}
   if(await send({emote:'invite',answerId,target:uid,roomCode:room.code,text:inviteText(room.kind)})){
    sent.set(id,Date.now()+5000);toast('Đã mời '+friend.name+' vào '+titles[room.kind]+'!')
   }
  }finally{pending.delete(uid);updateButtons()}
 }
 function refresh(){
  render();send()
 }
 function pick(){
  const room=currentRoom();if(!room||room.locked)return;
  selected=room;
  picker.querySelector('h2').textContent=inviteText(room.kind);
  const [code,link]=picker.querySelectorAll('.friendCopy button');
  code.textContent='Chép mã '+room.code;code.onclick=()=>copy(room.code);
  link.onclick=()=>copy(roomLink(location.href,room));
  picker.showModal();refresh()
 }
 picker.querySelector('.exit').onclick=()=>picker.close();
 picker.onclick=e=>{if(e.target===picker)picker.close()};
 function accept(msg){
  notice.hidden=true;
  if(!msg||!msg.roomCode||msg.target&&msg.target!==getState().me)return;
  readInvite(msg.id);join(msg.roomCode,inviteKind(msg))
 }
 let shownAsk='';
 function respond(ask,approve){
  const room=currentRoom();if(!room)return;
  if(approve)invite(ask.from,room,ask.id);
  else send({answerId:ask.id});
  notice.hidden=true
 }
 function receive(fresh,asks=[]){
  render();
  const {me}=getState();
  const msg=fresh.findLast(m=>m.emote==='invite'&&m.target===me&&m.from!==me&&m.roomCode);
  const ask=asks[0];
  if(shownAsk&&!asks.some(a=>a.id===shownAsk)){shownAsk='';notice.hidden=true}
  if(!msg&&(!ask||ask.id===shownAsk))return;
  if(msg?.roomCode&&msg.roomCode===currentRoom()?.code)return;
  shownAsk=msg?'':ask.id;
  notice.querySelector('.yellow').textContent=msg?'Vào':'Đồng ý';
  if(!msg){
   notice.querySelector('span').textContent=ask.name+' xin vào phòng';
   notice.querySelector('.yellow').onclick=()=>respond(ask,true);
   notice.querySelector('button:last-child').onclick=()=>respond(ask,false)
  }else{
  notice.querySelector('span').textContent=msg.name+' mời vào '+titles[inviteKind(msg)];
  notice.querySelector('.yellow').onclick=()=>accept(msg);
  notice.querySelector('button:last-child').onclick=()=>{readInvite(msg.id);notice.hidden=true};
  }
  notice.hidden=false;chime();
  clearTimeout(timer);timer=setTimeout(()=>notice.hidden=true,15000)
 }
 return {pick,invite,receive,refresh,accept,cooldown,respond}
}

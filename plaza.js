import {sticker,messageLine} from './stickers.js?v=f5ec3b22d9bd';
import {voiceChat} from './voice.js?v=f5ec3b22d9bd';
import {roomInvites,visibleChat} from './room-invites.js?v=f5ec3b22d9bd';
import {bootGameChat,chatCursor,switchDraft} from './game-chat.js?v=f5ec3b22d9bd';
import {chatLimit,chatText,EMOTES,reactions} from './chat.js?v=f5ec3b22d9bd';

export function bootPlaza({offline,call,info,currentRoom,session,joinRoom,inviteRoom,copy,toast,tone,chime,esc}){
 const onlineBar=document.querySelector('#onlineBar');
 const chatBox=document.querySelector('#plazaChat');
 const heroStage=document.querySelector('#stage');
 if(!onlineBar||!chatBox)return {refresh(){},stop(){},trigger(){}};

 const drafts=new Map();
 const accept=chatCursor();
 let meId=offline?'local':'',users=[],chat=[],request=0,chatOpen=false,listOpen=false,selected=null,timer=0,stopped=false,inflight=0,gameChat;

 let asks=[],directory=[],directoryAt=0,voice;
 const unreadIds=new Set();
 const invites=offline?null:roomInvites({currentRoom,createRoom:inviteRoom,join:joinRoom,copy,send,toast,chime,esc,changed:renderOnline,getState:()=>({me:meId,users}),readInvite(id){unreadIds.delete(id);renderChat()}});

 const roomUnread=new Set();
 let channel=null,scope='lobby',roomMessages=[],roomAccept=chatCursor(),roomBusy=0;
 const selectedUnread=(source=scope)=>source==='room'?roomUnread:unreadIds;
 function updateUnread(source,messages,fresh){
  const ids=selectedUnread(source);
  if(scope!==source||!chatOpen&&!gameChat.open()){
   for(const m of fresh)if(m.from!==meId)ids.add(m.id)
  }
  for(const id of ids)if(!messages.some(m=>m.id===id))ids.delete(id)
 }
 function syncChannel(){
  const r=!offline&&currentRoom();
  const kind=r&&['kitchen','caro'].includes(r.kind)?r.kind:'arena';
  const key=r?.code?kind+':'+r.code:'';
  if(key===(channel?.key||''))return false;
  voice?.sync();
  channel=key?{kind,code:r.code,key}:null;
  scope=channel?'room':'lobby';
  roomUnread.clear();roomMessages=[];roomAccept=chatCursor();
  if(channel)sendRoom();
  return true
 }
 function tabs(){
  const input=chatBox.querySelector('input');
  const key=scope==='room'?channel.key:'lobby';
  const hint=scope==='room'&&channel.unsupported?'Chat phòng tạm ngưng':offline?'Chỉ hiện trên máy này…':scope==='room'?'Nhắn trong phòng '+channel.code+'…':'Nhắn ở sảnh chung…';
  const address={key,hint,room:channel?.key};
  switchDraft(input,drafts,address);
  const headers=[chatBox.querySelector('.plazaPanelHead b'),document.querySelector('#gameChatTitle')];
  const label=channel?['room','lobby'].map(k=>{
    const count=k==='room'?roomUnread.size:unreadIds.size;
    return '<button type="button" data-channel="'+k+'" aria-pressed="'+(k===scope)+'">'+(k==='room'?'Phòng':'Sảnh')+(count?' · '+count:'')+'</button>'
   }).join(''):offline?'Chat trên máy':'Chat sảnh';
  for(const el of headers){
   if(!el||el.dataset.tabs===label)continue;
   el.dataset.tabs=label;el.innerHTML=label;
   el.onclick=e=>{
    const next=e.target.closest('button')?.dataset.channel;
    if(!next||!channel)return;
    scope=next;selectedUnread().clear();renderChat()
   }
  }
  return address
 }
 async function sendRoom(payload={}){
  const target=channel,id=++request;
  const posting=!!(payload.text||payload.emote);
  if(!target||roomBusy&&!posting)return false;
  if(target.unsupported&&Date.now()<target.retry){
   if(posting)toast('Chat phòng đang chờ cập nhật. Bản nháp vẫn ở đây.');
   return false
  }
  roomBusy++;
  try{
   const last=roomMessages.at(-1)?.id;
   const data=await call('roomChat',{kind:target.kind,code:target.code,last,count:roomMessages.length,...payload});
   if(target!==channel)return false;
   if(target.unsupported){target.unsupported=false;renderChat()}
   if(data.unchanged)return true;
   const fresh=roomAccept(data.chat,id);
   if(!fresh)return true;
   meId=data.me;roomMessages=data.chat;
   updateUnread('room',roomMessages,fresh);
   renderChat(fresh,'room');return true
  }catch(e){
   if(target!==channel)return false;
   if(e.status===403||e.status===400){
    voice?.leave();
    target.unsupported=true;target.retry=Date.now()+30000;
    renderChat()
   }
   if(posting)toast(target.unsupported?'Kênh phòng chưa sẵn sàng. Đã giữ bản nháp.':'Chưa gửi được tin trong phòng.');
   return false
  }finally{roomBusy--}
 }
 async function post(payload){
  if(syncChannel()){renderChat();return false}
  const target=channel,where=scope;
  const ok=await (where==='room'?sendRoom(payload):send(payload));
  if(syncChannel())renderChat();
  return ok&&target===channel&&where===scope
 }

 function spawnFloat(host,emote){
  if(!host)return;
  const el=document.createElement('span');
  el.className='plazaFloat';
  messageLine(el,{emote});
  host.append(el);
  setTimeout(()=>el.remove(),1500)
 }

 function renderOnline(){
  if(offline){onlineBar.hidden=true;return}
  const others=users.filter(u=>u.id!==meId);
  const onlineCount=users.filter(u=>u.online).length||1;
  const totalCount=Math.max(1,users.length);
  onlineBar.classList.toggle('expanded',listOpen);
  const bar='<button type="button" class="onlineHead" data-plaza-list aria-expanded="'+listOpen+'"><span class="dot"></span><b>Người chơi · '+onlineCount+'/'+totalCount+'</b><i>'+(listOpen?'▾':'▸')+'</i></button>'+
   (listOpen?renderFriendsDrawer(others):'');
  if(onlineBar.dataset.content!==bar){
   const y=onlineBar.querySelector('.fList')?.scrollTop||0;
   onlineBar.innerHTML=bar;onlineBar.dataset.content=bar;
   if(y&&listOpen)onlineBar.querySelector('.fList').scrollTop=y
  }
  renderActionCard()
 }

 function roomButtons(u){
  if(!u.online)return '';
  const room=currentRoom();
  if(room&&room.code===u.roomCode)return '<span class="offTag">Cùng phòng</span>';
  const ask=asks.find(a=>a.from===u.id);
  if(ask)return '<button type="button" class="yellow" data-answer="'+ask.id+'">Đồng ý</button><button type="button" data-answer="'+ask.id+'" data-no>Từ chối</button>';
  const wait=invites.cooldown(u.id);
  const invite=room?.locked||room?.full?'':'<button type="button" class="blue" data-plaza-invite="'+esc(u.id)+'" '+(wait?'disabled':'')+'>'+(wait||'Mời vào')+'</button>';
  return (u.inRoom?'<button type="button" class="yellow" data-plaza-ask="'+esc(u.id)+'">Xin vào</button>':'')+invite
 }
 function renderFriendsDrawer(others){
  const rows=others.length?others.map(u=>{
   const status=asks.some(a=>a.from===u.id)?'Xin vào phòng':u.online?(u.inRoom?'Trong phòng':'Online'):'Offline';
   const action=roomButtons(u);
   return '<div class="fRow'+(u.online?' on':' off')+'" data-plaza-user="'+esc(u.id)+'">'+
    '<span class="dot'+(u.online?'':' off')+'"></span>'+
    '<div class="fMeta"><b>'+esc(u.name)+'</b><small>'+status+'</small></div>'+
    action+'</div>'
  }).join(''):'<p class="plazaHint">Chưa có bạn online.</p>';
  return '<div class="friendsDrawer"><div class="fHead"><strong>Người chơi</strong><button type="button" data-plaza-list aria-label="Đóng">×</button></div><div class="fList">'+rows+'</div></div>'
 }

 function renderActionCard(){
  let card=onlineBar.querySelector('.plazaCard');
  const u=users.find(x=>x.id===selected&&x.id!==meId&&x.online);
  if(!u||listOpen){card?.remove();if(!u)selected=null;return}
  if(!card){card=document.createElement('div');card.className='plazaCard';onlineBar.append(card)}
  card.innerHTML='<div class="pCardHead"><strong>'+esc(u.name)+'</strong><button type="button" data-plaza-close aria-label="Đóng">×</button></div>'+
   '<div class="pCardBtns">'+
   reactions.map(k=>'<button type="button" data-plaza-act="'+k+'" aria-label="'+EMOTES[k][1]+'">'+sticker(k)+'</button>').join('')+
   roomButtons(u)+
   '</div>'
 }

 function renderChat(fresh=[],source='lobby'){
  syncChannel();
  const messages=scope==='room'?roomMessages:chat;
  const unread=unreadIds.size+roomUnread.size;
  gameChat?.update(messages,meId,unread,scope===source?fresh:[],tabs());
  const toggleBtn=chatBox.querySelector('.plazaToggle');
  const badge=toggleBtn?.querySelector('i');
  if(badge){badge.hidden=!unread||chatOpen;badge.textContent=unread>9?'9+':String(unread)}
  chatBox.classList.toggle('open',chatOpen);
  const feed=chatBox.querySelector('.plazaFeed');
  if(!feed||!chatOpen)return;
  const version=[scope,channel?.key,messages.length,messages.at(-1)?.id,meId].join('|');
  if(feed.dataset.version===version)return;
  feed.dataset.version=version;
  if(!messages.length){
   feed.innerHTML='<p class="plazaHint">'+(offline?'Chế độ ngoại tuyến. Dùng các nút cảm xúc bên dưới nhé!':'Chưa có tin nhắn. Nhắn chào bạn bè 3 Anh Em nhé!')+'</p>';
   return
  }
  feed.innerHTML=messages.slice(-18).map(m=>{
   const emo=m.emote?EMOTES[m.emote]:null;
   const joinBtn=m.emote==='invite'&&m.roomCode&&currentRoom()?.code!==m.roomCode&&m.from!==meId?' <button type="button" class="pJoinLink" data-invite-msg="'+esc(m.id)+'">Vào '+esc(m.roomCode)+'</button>':'';
   const line=m.text?esc(m.text):emo?(sticker(m.emote)||emo[0])+(m.targetName?' → '+esc(m.targetName):''):'';
   return '<div class="pMsg'+(m.from===meId?' mine':'')+'"><b>'+esc(m.name)+'</b><span>'+line+joinBtn+'</span></div>'
  }).join('');
  feed.scrollTop=feed.scrollHeight
 }

 function mountChat(){
  chatBox.innerHTML='<button type="button" class="plazaToggle glass" aria-label="Mở chat sảnh">💬 <span>Chat</span><i hidden></i></button>'+
   '<div class="plazaPanel glass"><div class="plazaPanelHead"><b>💬 Trò chuyện 3 Anh Em</b><button type="button" class="plazaMin" aria-label="Thu gọn">−</button></div>'+
   '<div class="plazaFeed" aria-live="polite"></div>'+
   '<div class="plazaQuick">'+reactions.map(k=>'<button type="button" data-plaza-quick="'+k+'" title="'+EMOTES[k][1]+'">'+sticker(k)+'</button>').join('')+'</div>'+
   '<form class="plazaForm"><input type="text" maxlength="80" placeholder="'+(offline?'Gửi cảm xúc trên máy…':'Nhắn tin với mọi người…')+'" autocomplete="off"><button type="submit" class="yellow">Gửi</button></form></div>';
  chatBox.querySelector('.plazaToggle').onclick=()=>{chatOpen=!chatOpen;if(chatOpen){syncChannel();selectedUnread().clear();listOpen=false;selected=null;renderOnline()}tone();renderChat();if(chatOpen)chatBox.querySelector('input')?.focus()};
  chatBox.querySelector('.plazaMin').onclick=()=>{chatOpen=false;tone();renderChat()};
  let posting=false;
  async function submit(payload){
   if(posting)return;
   posting=true;
   const input=chatBox.querySelector('input'),draft=input.value;
   try{
    if(await post(payload)&&input.value===draft){
     if(payload.text)input.value='';
     input.blur();chatOpen=false;renderChat();gameChat.flash(payload)
    }
   }finally{posting=false}
  }
  chatBox.querySelector('.plazaForm').onsubmit=e=>{
   e.preventDefault();
   const text=chatText(chatBox.querySelector('input').value);
   if(text)submit({text})
  };
  chatBox.onclick=e=>{
   const q=e.target.closest('[data-plaza-quick]');
   if(q){submit({emote:q.dataset.plazaQuick});return}
   const j=e.target.closest('[data-invite-msg]');
   if(j){chatOpen=false;renderChat();invites?.accept(chat.find(m=>String(m.id)===j.dataset.inviteMsg))}
  }
 }

 const lobby=document.querySelector('#lobby');
 lobby.addEventListener('pointerdown',e=>{
  if(chatOpen&&!chatBox.contains(e.target)){chatOpen=false;renderChat()}
  if(listOpen&&!onlineBar.contains(e.target)){listOpen=false;selected=null;renderOnline()}
 });
 chatBox.addEventListener('keydown',e=>{
  if(e.key==='Escape'){chatOpen=false;renderChat();chatBox.querySelector('.plazaToggle').focus()}
 });
 onlineBar.onclick=e=>{
  if(e.target.closest('[data-plaza-list]')){listOpen=!listOpen;selected=null;if(listOpen){chatOpen=false;renderChat();send();schedule()}tone();renderOnline();return}
  if(e.target.closest('[data-plaza-close]')){selected=null;renderOnline();return}
  const answer=e.target.closest('[data-answer]');
  if(answer){
   const ask=asks.find(a=>a.id===answer.dataset.answer);
   if(ask)invites.respond(ask,!answer.hasAttribute('data-no'));return
  }
  const ask=e.target.closest('[data-plaza-ask]');
  if(ask){ask.disabled=true;send({ask:ask.dataset.plazaAsk}).then(ok=>{
   if(ok)toast('Đã xin vào phòng');ask.disabled=false
  });return}
  const inv=e.target.closest('[data-plaza-invite]');
  if(inv){const uid=inv.dataset.plazaInvite;selected=null;renderOnline();invites?.invite(uid);return}
  const actBtn=e.target.closest('[data-plaza-act]');
  if(actBtn&&selected){
   send({emote:actBtn.dataset.plazaAct,target:selected});
   selected=null;renderOnline();return
  }
  const chip=e.target.closest('.fRow.on[data-plaza-user]');
  if(chip){
   const uid=chip.dataset.plazaUser;
   listOpen=false;selected=selected===uid?null:uid;
   tone();renderOnline()
  }
 };

 async function send(payload={}){
  if(payload.emote){
   tone(payload.emote==='sparkle'?780:620,.09,1080);
   if(!gameChat.active())spawnFloat(heroStage,payload.emote)
  }
  if(offline){
   if(payload.text||payload.emote){
    chat.push({id:++request,from:meId,name:info().name,hero:info().hero,text:payload.text||'',emote:payload.emote||'',at:Date.now()});
    if(chat.length>chatLimit)chat.shift();
    renderChat([chat.at(-1)])
   }
   return true
  }
  if(inflight&&!payload.text&&!payload.emote&&!payload.ask&&!payload.answerId)return;
  const id=++request;
  inflight++;
  try{
   const listAccounts=Date.now()-directoryAt>90000;
   const room=currentRoom();
   const data=await call('plaza',{roomCode:room?.locked?'':room?.code||'',roomKind:room?.kind,directory:listAccounts,...payload});
   const raw=Array.isArray(data.chat)?data.chat:[];
   const nextChat=visibleChat(raw,data.me||meId);
   const fresh=accept(nextChat,id);
   if(!fresh)return true;
   meId=data.me||meId;
   asks=data.asks||[];
   users=data.users||[];
   if(listAccounts){
    directory=users.map(({id,name,hero})=>({id,name,hero,online:false}));
    directoryAt=Date.now()
   }else{
    const ids=new Set(users.map(u=>u.id));
    users.push(...directory.filter(u=>!ids.has(u.id)))
   }
   chat=nextChat;
   updateUnread('lobby',chat,fresh);
   if(!gameChat.active())for(const m of fresh){
    if(m.from===meId||m.target!==meId||!m.emote||m.emote==='invite')continue;
    chime();
    spawnFloat(heroStage,m.emote);
    toast(m.name+' · '+(EMOTES[m.emote]?.[1]||'Biểu cảm'))
   }
   invites.receive(fresh,asks);
   if(!gameChat.active())renderOnline();
   renderChat(fresh);
   return true
  }catch(e){
   if(payload.text||payload.emote||payload.ask||payload.answerId)toast(e.status?e.message:'Chưa gửi được, thử lại nhé.')
   return false
  }finally{inflight--}
 }

 let lastPlaza=0;
 function schedule(){
  clearTimeout(timer);
  if(stopped||offline)return;
  timer=setTimeout(async()=>{
   if(!stopped&&!document.hidden){
    if(syncChannel())renderChat();
    if(channel)sendRoom();
    if(!channel||listOpen||Date.now()-lastPlaza>(currentRoom()?.locked?10000:4200)){lastPlaza=Date.now();await send()}
   }
   schedule()
  },channel?2400:gameChat?.active()||chatOpen||listOpen?2400:8500)
 }

 mountChat();
 gameChat=bootGameChat({
  offline,send:post,tone,currentRoom,displayName:()=>info().name,accept:m=>invites?.accept(m),
  markRead(){syncChannel();selectedUnread().clear();renderChat();schedule()},
  enter(){chatOpen=false;listOpen=false;selected=null;renderChat();schedule()}
 });
 if(!offline){
  voice=voiceChat({currentRoom,session,toast});
  const changes=new MutationObserver(()=>{if(syncChannel()){renderChat();schedule();send()}});
  for(const root of document.querySelectorAll('#kitchen,#duels,#lobby,#battle,#maze'))changes.observe(root,{attributes:true,attributeFilter:['hidden']})
 }
 renderOnline();
 renderChat();
 if(!offline){send();schedule()}

 return {
  pickFriends:()=>invites?.pick(),
  showFriends:()=>invites?.refresh(),
  refresh(){renderOnline();renderChat();schedule();if(!offline)send()},
  stop(){stopped=true;clearTimeout(timer)},
  trigger(emote){send({emote})}
 }
}

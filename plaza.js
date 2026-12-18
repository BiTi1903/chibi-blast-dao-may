import {roomInvites,visibleChat,inviteKind} from './room-invites.js?v=island3d7';
import {bootGameChat,chatCursor,EMOTES,reactions} from './game-chat.js?v=island3d7';

export function bootPlaza({offline,call,info,roomCode,currentRoom,joinRoom,inviteRoom,copy,toast,tone,chime,esc}){
 const onlineBar=document.querySelector('#onlineBar');
 const chatBox=document.querySelector('#plazaChat');
 const heroStage=document.querySelector('#stage');
 if(!onlineBar||!chatBox)return {refresh(){},stop(){},trigger(){}};

 const accept=chatCursor();
 let meId=offline?'local':'',users=[],chat=[],request=0,chatOpen=false,listOpen=false,selected=null,timer=0,stopped=false,inflight=0,gameChat;

 const unreadIds=new Set();
 const invites=offline?null:roomInvites({currentRoom,createRoom:inviteRoom,join:joinRoom,copy,send,toast,chime,esc,getState:()=>({me:meId,users}),readInvite(id){unreadIds.delete(id);renderChat()}});

 function spawnFloat(host,emoji){
  if(!host)return;
  const el=document.createElement('span');
  el.className='plazaFloat';
  el.textContent=emoji;
  host.append(el);
  setTimeout(()=>el.remove(),1500)
 }

 function renderOnline(){
  if(offline){
   onlineBar.innerHTML='<div class="onlineHead"><span class="dot off"></span><b>Chơi trên máy</b></div>'+
    '<div class="onlineEmotes">'+['wave','heart','sparkle','cheer'].map(k=>'<button type="button" data-plaza-self="'+k+'" title="'+EMOTES[k][1]+'">'+EMOTES[k][0]+'</button>').join('')+'</div>';
   return
  }
  const others=users.filter(u=>u.id!==meId);
  const onlineCount=users.filter(u=>u.online).length||1;
  const totalCount=Math.max(1,users.length);
  const preview=others.filter(u=>u.online).slice(0,4).map(u=>{
   const bubble=u.emote&&Date.now()-(u.emoteAt||0)<9000?'<i class="pBubble">'+(EMOTES[u.emote]?.[0]||'✨')+'</i>':'';
   return '<button type="button" class="onlineChip'+(selected===u.id?' active':'')+'" data-plaza-user="'+esc(u.id)+'">'+
    '<span class="dot"></span><span>'+esc(u.name)+'</span>'+bubble+'</button>'
  }).join('');
  onlineBar.classList.toggle('expanded',listOpen);
  onlineBar.innerHTML='<button type="button" class="onlineHead" data-plaza-list aria-expanded="'+listOpen+'"><span class="dot"></span><b>Bạn bè · '+onlineCount+'/'+totalCount+'</b><i>'+(listOpen?'▾':'▸')+'</i></button>'+
   '<div class="onlineList">'+(preview||'<span class="onlineEmpty">Chưa có bạn online</span>')+'</div>'+
   (listOpen?renderFriendsDrawer(others):'');
  renderActionCard()
 }

 function renderFriendsDrawer(others){
  const myRoom=roomCode();
  const rows=others.length?others.map(u=>{
   const status=u.online?(u.roomCode?'Phòng '+esc(u.roomCode):'Online'):'Offline';
   const emo=u.online&&u.emote&&Date.now()-(u.emoteAt||0)<9000?' '+(EMOTES[u.emote]?.[0]||''):'';
   const action=u.online?(u.roomCode?'<button type="button" class="yellow" data-plaza-join="'+esc(u.roomCode)+'">Vào '+esc(u.roomCode)+'</button>':
    '<button type="button" class="blue" data-plaza-invite="'+esc(u.id)+'">'+(myRoom?'Mời '+esc(myRoom):'Mời phòng')+'</button>'):
    '<span class="offTag">Offline</span>';
   return '<div class="fRow'+(u.online?' on':' off')+'" data-plaza-user="'+esc(u.id)+'">'+
    '<span class="dot'+(u.online?'':' off')+'"></span>'+
    '<div class="fMeta"><b>'+esc(u.name)+emo+'</b><small>'+status+'</small></div>'+
    (u.online?'<button type="button" class="fMini" data-plaza-quick-to="'+esc(u.id)+'" data-emo="wave" title="Vẫy tay">👋</button><button type="button" class="fMini" data-plaza-quick-to="'+esc(u.id)+'" data-emo="heart" title="Thả tim">❤️</button>':'')+
    action+'</div>'
  }).join(''):'<p class="plazaHint">Mọi người tạo tài khoản sẽ tự động thành bạn bè ở đây.</p>';
  return '<div class="friendsDrawer"><div class="fHead"><strong>Danh sách bạn bè</strong><button type="button" data-plaza-list aria-label="Đóng">×</button></div><div class="fList">'+rows+'</div></div>'
 }

 function renderActionCard(){
  let card=onlineBar.querySelector('.plazaCard');
  const u=users.find(x=>x.id===selected&&x.id!==meId&&x.online);
  if(!u||listOpen){card?.remove();if(!u)selected=null;return}
  if(!card){card=document.createElement('div');card.className='plazaCard';onlineBar.append(card)}
  const myRoom=roomCode();
  card.innerHTML='<div class="pCardHead"><strong>'+esc(u.name)+'</strong><button type="button" data-plaza-close aria-label="Đóng">×</button></div>'+
   '<div class="pCardBtns">'+
   '<button type="button" data-plaza-act="wave">👋 Vẫy tay</button>'+
   '<button type="button" data-plaza-act="heart">❤️ Thả tim</button>'+
   '<button type="button" data-plaza-act="sparkle">✨ Khen đồ</button>'+
   (u.roomCode?'<button type="button" class="yellow" data-plaza-join="'+esc(u.roomCode)+'">🚪 Vào '+esc(u.roomCode)+'</button>':
    '<button type="button" class="yellow" data-plaza-invite="'+esc(u.id)+'">🎮 '+(myRoom?'Mời '+esc(myRoom):'Mời vào phòng')+'</button>')+
   '</div>'
 }

 function renderChat(fresh=[]){
  const unread=unreadIds.size;
  gameChat?.update(chat,meId,unread,fresh);
  const toggleBtn=chatBox.querySelector('.plazaToggle');
  const badge=toggleBtn?.querySelector('i');
  if(badge){badge.hidden=!unread||chatOpen;badge.textContent=unread>9?'9+':String(unread)}
  chatBox.classList.toggle('open',chatOpen);
  const feed=chatBox.querySelector('.plazaFeed');
  if(!feed)return;
  if(!chat.length){
   feed.innerHTML='<p class="plazaHint">'+(offline?'Chế độ ngoại tuyến. Dùng các nút cảm xúc bên dưới nhé!':'Chưa có tin nhắn. Nhắn chào bạn bè 3 Anh Em nhé!')+'</p>';
   return
  }
  feed.innerHTML=chat.slice(-18).map(m=>{
   const emo=m.emote?EMOTES[m.emote]:null;
   const joinBtn=m.emote==='invite'&&m.roomCode&&currentRoom()?.code!==m.roomCode&&m.from!==meId?' <button type="button" class="pJoinLink" data-invite-msg="'+esc(m.id)+'">Vào '+esc(m.roomCode)+'</button>':'';
   const line=m.text?esc(m.text):emo?emo[0]+' '+emo[1]+(m.targetName?' '+esc(m.targetName):''):'';
   return '<div class="pMsg'+(m.from===meId?' mine':'')+'"><b>'+esc(m.name)+'</b><span>'+line+joinBtn+'</span></div>'
  }).join('');
  feed.scrollTop=feed.scrollHeight
 }

 function mountChat(){
  chatBox.innerHTML='<button type="button" class="plazaToggle glass" aria-label="Mở chat sảnh">💬 <span>Chat</span><i hidden></i></button>'+
   '<div class="plazaPanel glass"><div class="plazaPanelHead"><b>💬 Trò chuyện 3 Anh Em</b><button type="button" class="plazaMin" aria-label="Thu gọn">−</button></div>'+
   '<div class="plazaFeed" aria-live="polite"></div>'+
   '<div class="plazaQuick">'+reactions.map(k=>'<button type="button" data-plaza-quick="'+k+'" title="'+EMOTES[k][1]+'">'+EMOTES[k][0]+'</button>').join('')+'</div>'+
   '<form class="plazaForm"><input type="text" maxlength="80" placeholder="'+(offline?'Gửi cảm xúc trên máy…':'Nhắn tin với mọi người…')+'" autocomplete="off"><button type="submit" class="yellow">Gửi</button></form></div>';
  chatBox.querySelector('.plazaToggle').onclick=()=>{chatOpen=!chatOpen;if(chatOpen){unreadIds.clear();listOpen=false;selected=null;renderOnline()}tone();renderChat();if(chatOpen)chatBox.querySelector('input')?.focus()};
  chatBox.querySelector('.plazaMin').onclick=()=>{chatOpen=false;tone();renderChat()};
  chatBox.querySelector('.plazaForm').onsubmit=e=>{
   e.preventDefault();
   const input=chatBox.querySelector('input');
   const text=input.value.trim();
   if(!text)return;
   input.value='';
   send({text})
  };
  chatBox.onclick=e=>{
   const q=e.target.closest('[data-plaza-quick]');
   if(q){send({emote:q.dataset.plazaQuick});return}
   const j=e.target.closest('[data-invite-msg]');
   if(j){chatOpen=false;renderChat();invites?.accept(chat.find(m=>String(m.id)===j.dataset.inviteMsg))}
  }
 }

 onlineBar.onclick=e=>{
  const selfBtn=e.target.closest('[data-plaza-self]');
  if(selfBtn){tone(680,.08,980);spawnFloat(heroStage,EMOTES[selfBtn.dataset.plazaSelf][0]);return}
  if(e.target.closest('[data-plaza-list]')){listOpen=!listOpen;selected=null;if(listOpen){chatOpen=false;renderChat()}tone();renderOnline();return}
  if(e.target.closest('[data-plaza-close]')){selected=null;renderOnline();return}
  const j=e.target.closest('[data-plaza-join]');
  if(j){selected=null;listOpen=false;renderOnline();joinRoom(j.dataset.plazaJoin);return}
  const inv=e.target.closest('[data-plaza-invite]');
  if(inv){const uid=inv.dataset.plazaInvite;selected=null;listOpen=false;renderOnline();invites?.invite(uid);return}
  const qt=e.target.closest('[data-plaza-quick-to]');
  if(qt){send({emote:qt.dataset.emo,target:qt.dataset.plazaQuickTo});return}
  const actBtn=e.target.closest('[data-plaza-act]');
  if(actBtn&&selected){
   send({emote:actBtn.dataset.plazaAct,target:selected});
   selected=null;renderOnline();return
  }
  const chip=e.target.closest('.onlineChip[data-plaza-user]');
  if(chip){
   const uid=chip.dataset.plazaUser;
   selected=selected===uid?null:uid;
   tone();renderOnline()
  }
 };

 async function send(payload={}){
  if(payload.emote){
   tone(payload.emote==='sparkle'?780:620,.09,1080);
   if(!gameChat.active())spawnFloat(heroStage,EMOTES[payload.emote][0])
  }
  if(offline){
   if(payload.text||payload.emote){
    chat.push({id:++request,from:meId,name:info().name,hero:info().hero,text:payload.text||'',emote:payload.emote||'',at:Date.now()});
    if(chat.length>24)chat.shift();
    renderChat([chat.at(-1)])
   }
   return true
  }
  if(inflight&&!payload.text&&!payload.emote)return;
  const id=++request;
  inflight++;
  try{
   const data=await call('plaza',{...info(),roomCode:roomCode()||'',...payload});
   const raw=Array.isArray(data.chat)?data.chat:[];
   const nextChat=visibleChat(raw,data.me||meId);
   const fresh=accept(nextChat,id);
   if(!fresh)return true;
   meId=data.me||meId;
   // An invite temporarily sets the sender's presence code, even for a
   // different service. Only display general room codes as public lobby links.
   const special=new Set(raw.filter(m=>m.emote==='invite'&&['kitchen','caro'].includes(inviteKind(m))).map(m=>m.roomCode));
   users=(Array.isArray(data.users)?data.users:[]).map(u=>special.has(u.roomCode)?{...u,roomCode:''}:u);
   if(fresh.length){
    for(const m of fresh){
     if(m.from!==meId){
      if(!chatOpen&&!gameChat.open())unreadIds.add(m.id);
      if(!gameChat.active()&&m.target===meId&&m.emote&&m.emote!=='invite'){
       chime();
       spawnFloat(heroStage,EMOTES[m.emote]?.[0]||'✨');
       toast(m.name+' vừa '+(EMOTES[m.emote]?.[1]||'tương tác')+(m.roomCode?' · Phòng '+m.roomCode:' bạn!'))
      }
     }
    }
   }
   chat=nextChat;
   for(const id of unreadIds)if(!nextChat.some(m=>m.id===id))unreadIds.delete(id);
   invites.receive(fresh);
   if(!gameChat.active())renderOnline();
   renderChat(fresh);
   return true
  }catch{
   if(payload.text||payload.emote)toast('Chưa gửi được, thử lại nhé.')
   return false
  }finally{inflight--}
 }

 function schedule(){
  clearTimeout(timer);
  if(stopped||offline)return;
  timer=setTimeout(async()=>{
   if(!stopped&&!document.hidden)await send();
   schedule()
  },gameChat?.active()?2000:3600)
 }

 mountChat();
 gameChat=bootGameChat({
  offline,send,tone,currentRoom,accept:m=>invites?.accept(m),
  markRead(){unreadIds.clear();renderChat();schedule()},
  enter(){chatOpen=false;listOpen=false;selected=null;renderChat();schedule()}
 });
 renderOnline();
 renderChat();
 if(!offline){send();schedule()}

 return {
  pickFriends:()=>invites?.pick(),
  showFriends:()=>invites?.refresh(),
  refresh(){renderOnline();renderChat()},
  stop(){stopped=true;clearTimeout(timer)},
  trigger(emote){send({emote})}
 }
}

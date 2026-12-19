import {sticker,messageLine} from './stickers.js?v=9c8dad3c06fe';
import {chatText,EMOTES,reactions} from './chat.js?v=9c8dad3c06fe';
export {EMOTES,reactions};
export const phrases={
 battle:['Theo mình!','Yểm trợ!','Bắn hay!'],
 maze:['Lối này!','Chờ mình!','Thấy cửa rồi!'],
 kitchen:['Mình làm bánh','Mình pha trà','Xong rồi!'],
 duels:['Tới bạn!','Nước hay!','Chơi lại nhé?'],
 diffGame:['Thấy rồi!','Khó quá!','Qua màn rồi!'],
 color:['Màu này!','Tinh mắt quá!','Thử lại nhé!']
};

// The first snapshot is history, even when empty. Later snapshots can arrive out of order.
export function chatCursor(){
 let last=null,latest=0;
 return (messages,request)=>{
  if(request<latest)return null;
  latest=request;
  const fresh=last===null?[]:messages.filter(m=>m.id>last);
  last=Math.max(last??0,messages.at(-1)?.id??0);
  return fresh
 }
}

const slots={battle:'#hud',maze:'.mHeader',kitchen:'.panTop',duels:'.duelSide header',diffGame:'.diffBar'};
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1" fill="none">'+path+'</svg>';
const face=icon('<path fill="white" d="M6 18.5 3 21l.8-5A9 9 0 0 1 2 10.8C2 5.8 6 2.5 12 2.5s10 3.3 10 8.3-4 8.4-10 8.4A14 14 0 0 1 6 18.5Z"/><path d="M8 9v1m8-1v1m-7 3q3 3.6 6 0"/>');
const bell=icon('<path d="M6 9a6 6 0 0 1 12 0c0 5 1 5 2 7H4c1-2 2-2 2-7Zm4 11q2 2 4 0"/><path class="quietLine" d="M3 3 21 21"/>');
const cross=icon('<path d="m6 6 12 12M6 18 18 6"/>');
const arrow=icon('<path d="m3 3 18 9-18 9 3-9-3-9Zm3 9h14"/>');

// Each input keeps only the lobby and the current room. Never carry a draft
// across an invite, a rematch with a different code, or a room exit.
export function switchDraft(input,drafts,{key,hint,room}){
 const prev=input.dataset.channel;
 if(prev!==key){
  if(prev)drafts.set(prev,input.value);
  input.value=drafts.get(key)||'';
  input.dataset.channel=key
 }
 for(const id of drafts.keys())if(id!=='lobby'&&id!==room)drafts.delete(id);
 input.placeholder=hint;
 return prev!==key
}
export function bootGameChat({offline,send,markRead,enter,tone,accept,currentRoom,displayName}){
 const roots=Object.keys(slots).map(id=>document.getElementById(id)).filter(Boolean);
 const toggle=document.createElement('button');
 toggle.id='gameChatToggle';toggle.type='button';
 toggle.setAttribute('aria-label','Chat và biểu cảm');
 toggle.setAttribute('aria-controls','gameChat');
 toggle.setAttribute('aria-expanded','false');
 toggle.innerHTML=face+'<i hidden></i>';
 const badge=toggle.querySelector('i');
 const panel=document.createElement('section');
 panel.id='gameChat';panel.hidden=true;
 panel.setAttribute('aria-labelledby','gameChatTitle');
 panel.innerHTML='<div class="gcHead"><b id="gameChatTitle">'+(offline?'Chat trên máy':'Chat chung')+'</b>'+
  '<button type="button" class="gcMute">'+bell+'</button><button type="button" class="gcClose" aria-label="Đóng chat">'+cross+'</button></div>'+
  '<div class="gcFeed" role="log" aria-live="polite" aria-label="Tin nhắn"></div>'+
  '<div class="gcPhrases"></div><div class="gcEmotes">'+reactions.map(k=>'<button type="button" data-reaction="'+k+'" aria-label="'+EMOTES[k][1]+'">'+sticker(k)+'</button>').join('')+'</div>'+
  '<form><input maxlength="80" aria-label="Tin nhắn" autocomplete="off" enterkeyhint="send" placeholder="'+(offline?'Chỉ hiện trên máy này…':'Nhắn với mọi người…')+'"><button type="submit" aria-label="Gửi tin nhắn">'+arrow+'</button></form>';
 const pop=document.createElement('div');
 pop.id='gameChatPop';pop.hidden=true;pop.setAttribute('role','status');
 pop.innerHTML='<b></b><span></span>';
 document.body.append(panel,pop);
 const $=s=>panel.querySelector(s),feed=$('.gcFeed'),input=$('input'),mute=$('.gcMute');
 const drafts=new Map();
 let game='',quiet=false,hideTimer,history=[],me='',pending=false;
 try{quiet=localStorage.getItem('anh3.quietChat')==='1'}catch{}
 function muteState(){
  mute.setAttribute('aria-pressed',String(quiet));
  mute.title=quiet?'Hiện thông báo chat':'Ẩn thông báo chat';
  mute.setAttribute('aria-label',mute.title)
 }
 muteState();
 mute.onclick=()=>{
  quiet=!quiet;muteState();
  try{localStorage.setItem('anh3.quietChat',quiet?'1':'0')}catch{}
 };
 function notify(msg){
  if(!panel.hidden||document.hidden||document.querySelector('dialog[open]')||msg.emote==='invite')return;
  if(msg.from!==me&&(quiet||msg.target&&msg.target!==me))return;
  pop.querySelector('b').textContent=msg.from===me?displayName():msg.name;
  messageLine(pop.querySelector('span'),msg);
  pop.classList.toggle('gcReaction',!!msg.emote&&!msg.text);
  pop.hidden=false;
  for(const animation of pop.getAnimations?.()||[])animation.currentTime=0;
  clearTimeout(hideTimer);hideTimer=setTimeout(()=>pop.hidden=true,2900)
 }
 function draw(force=false){
  const follow=force||feed.scrollHeight-feed.scrollTop-feed.clientHeight<20;
  const lines=history.slice(-18);
  const existing=new Map(Array.from(feed.children,el=>[el.dataset.id,el]));
  for(const m of lines){
   const key=String(m.id);
   if(existing.delete(key))continue;
   const row=document.createElement('div'),name=document.createElement('b'),line=document.createElement('span');
   row.dataset.id=key;row.classList.toggle('mine',m.from===me);
   name.textContent=m.from===me?displayName():m.name;
   messageLine(line,m);row.append(name,line);
   if(m.emote==='invite'&&m.roomCode&&m.roomCode!==currentRoom()?.code&&m.from!==me){
    const b=document.createElement('button');b.type='button';b.textContent='Vào';
    b.onclick=()=>{close();accept(m)};row.append(b)
   }
   feed.append(row)
  }
  for(const el of existing.values())el.remove();
  if(!lines.length){
   if(feed.firstChild?.nodeType!==Node.TEXT_NODE)feed.textContent=offline?'Chỉ hiện trên máy này':'Chào mọi người bằng một biểu cảm nhé!'
  }
  else if(feed.firstChild?.nodeType===Node.TEXT_NODE)feed.firstChild.remove();
  if(follow)feed.scrollTop=feed.scrollHeight
 }
 function fit(){
  if(panel.hidden)return;
  const v=window.visualViewport,h=Math.round(v?.height||innerHeight);
  panel.style.setProperty('--gc-height',h+'px');
  panel.style.setProperty('--gc-top',(v?.offsetTop||0)+'px');
  panel.classList.toggle('compact',h<240)
 }
 function close(){
  if(panel.contains(document.activeElement))document.activeElement.blur();
  panel.hidden=true;toggle.setAttribute('aria-expanded','false')
 }
 toggle.onclick=()=>{
  tone();
  if(!panel.hidden){close();return}
  panel.hidden=false;pop.hidden=true;toggle.setAttribute('aria-expanded','true');
  markRead();fit();draw(true);
  if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true})
 };
 $('.gcClose').onclick=close;
 document.addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!panel.contains(e.target)&&!toggle.contains(e.target))close()
 },true);
 window.addEventListener('keydown',e=>{
  if(panel.hidden)return;
  if(e.key==='Escape'&&!e.isComposing){e.preventDefault();close()}
  // Keep Space, WASD, arrows and game shortcuts out of the game while composing.
  // Let keyup through so a movement key held before opening is released.
  e.stopPropagation()
 },true);
 window.addEventListener('resize',fit);
 window.visualViewport?.addEventListener('resize',fit);
 window.visualViewport?.addEventListener('scroll',fit);
 async function post(payload,quick){
  if(pending)return;
  pending=true;panel.setAttribute('aria-busy','true');
  const draft=input.value;
  try{
   const ok=await send(payload);
   if(ok&&draft===input.value){
    if(!quick)input.value='';
    close();notify({...payload,from:me})
   }
  }finally{pending=false;panel.removeAttribute('aria-busy')}
 }
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.reaction)post({emote:b.dataset.reaction},true);
  if(b.dataset.phrase)post({text:b.dataset.phrase},true)
 };
 $('form').onsubmit=e=>{
  e.preventDefault();
  const text=chatText(input.value);
  if(text)post({text},false)
 };
 function attach(){
  const root=roots.find(el=>!el.hidden),bar=root?.querySelector(slots[root.id]);
  const next=bar?(root.querySelector('.colorStage')?'color':root.id):'';
  if(next!==game){
   close();pop.hidden=true;game=next;panel.dataset.game=game;feed.replaceChildren();
   enter();
   if(!game){toggle.remove();return}
   $('.gcPhrases').replaceChildren(...(root.classList.contains('bloom')?['Né bom!','Chạy thôi!','Chơi lại nhé?']:phrases[game]).map(text=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=b.dataset.phrase=text;return b
   }))
  }
  if(bar&&toggle.parentNode!==bar){
   bar.insertBefore(toggle,bar.querySelector('[data-act="pause"],[data-act="invite"],[data-pan="camera"]'))
  }
 }
 const observer=new MutationObserver(attach);
 for(const root of roots)observer.observe(root,{attributes:true,attributeFilter:['hidden'],childList:true});
 const modal=document.querySelector('#modal');
 if(modal)new MutationObserver(()=>{if(modal.open){close();pop.hidden=true}}).observe(modal,{attributes:true,attributeFilter:['open']});
 attach();
 return {
  active:()=>!!game,
  open:()=>!panel.hidden,
  flash:payload=>notify({...payload,from:me}),
  update(messages,self,unread,fresh,channel){
   if(switchDraft(input,drafts,channel)){pop.hidden=true;feed.replaceChildren()}
   history=messages;me=self;
   badge.hidden=!unread||!panel.hidden;
   badge.textContent=unread>9?'9+':String(unread);
   if(!panel.hidden)draw(fresh.some(m=>m.from===me));
   else{
    const msg=fresh.findLast(m=>m.from!==me);
    if(msg)notify(msg)
   }
  }
 }
}

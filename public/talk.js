import {ic} from './art.js';
const lines=['Chào đầu bếp nhỏ!','Cậu nấu hay cậu làm phép thế?','Gắp trộm một miếng nha!','Đùa xíu thôi, cho mình xin lỗi nhé!','Có cần mình giúp không?','Nấu khéo quá đi!','Cùng mở quán nhé!','Mình sẵn sàng rồi!'];
export const rank=p=>p?.count?'★ '+(p.sum/p.count).toFixed(1)+' · '+p.count+' lượt':'★ Mới';
export function roomTalk({people,me,room,esc,tone,toast}){
 const root=document.createElement('section');
 root.id='talk';root.hidden=true;
 root.innerHTML='<button id="talkOpen" title="Trò chuyện cùng phòng">'+ic('users')+' Chat</button><div class="talkPane" hidden><div class="talkTitle">Trò chuyện trong phòng<button id="talkMute">Tắt báo</button><button id="talkX" aria-label="Đóng">'+ic('close')+'</button></div><div id="chatLog" role="log"></div><div id="talkTo"></div><div id="phrases"></div><form><input placeholder="Viết cho bạn cùng phòng…" maxlength="90" autocomplete="off" aria-label="Lời nhắn"><button class="blue">Gửi</button></form></div><output hidden></output>';
 document.body.append(root);
 const $=s=>root.querySelector(s),pane=$('.talkPane'),bubble=$('output');
 let to=-1,muted=false,pending=[],seen=new Set(),log=[],prev='',last=0,timeout,code='';
 $('#phrases').innerHTML=lines.map((line,i)=>'<button data-say="'+i+'">'+line+'</button>').join('');
 $('#talkOpen').onclick=()=>{pane.hidden=!pane.hidden;bubble.hidden=true;if(!pane.hidden){sync();$('#chatLog').scrollTop=1e6}};
 $('#talkX').onclick=()=>pane.hidden=true;
 $('#talkMute').onclick=()=>{muted=!muted;$('#talkMute').textContent=muted?'Bật báo':'Tắt báo';bubble.hidden=true};
 function receive(id,name,m){
  if(!m||seen.has(m.id))return;
  seen.add(m.id);
  const target=people().find(p=>p.id===m.to);
  const msg=name+(target?' → '+target.name:'');
  log.push('<div><b>'+esc(msg)+'</b> '+esc(m.text)+'</div>');
  if(log.length>30)log.shift();
  $('#chatLog').innerHTML=log.join('');$('#chatLog').scrollTop=1e6;
  if(id!==me()&&!muted&&pane.hidden&&!root.hidden){
   bubble.hidden=false;bubble.textContent=msg+' · '+m.text;clearTimeout(timeout);timeout=setTimeout(()=>bubble.hidden=true,4100);
   tone(820,.11,1050,.022)
  }
 }
 function say(s){
  const text=s.replace(/[<>]/g,'').trim().slice(0,90);
  if(!text||!room())return;
  if(Date.now()-last<1100){toast('Chờ một chút rồi gửi tiếp nhé.');return}
  last=Date.now();
  const m={id:crypto.randomUUID(),to,text};
  pending=[...pending.slice(-2),m];
  receive(me(),people().find(p=>p.id===me()).name,m);
  $('input').value='';
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.say!=null)say(lines[+b.dataset.say]);
  if(b.dataset.to!=null){to=+b.dataset.to;prev='';sync()}
 });
 root.querySelector('form').onsubmit=e=>{e.preventDefault();say($('input').value)};
 root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')pane.hidden=true});
 root.addEventListener('keyup',e=>e.stopPropagation());
 function sync(){
  if(code!==room()){
   code=room();seen.clear();pending=[];log=[];to=-1;prev='';pane.hidden=true;bubble.hidden=true;
   $('#chatLog').textContent='Chỉ những người trong phòng nhìn thấy tin nhắn.';$('input').value=''
  }
  root.hidden=!room()||!document.querySelector('#battle').hidden;
  if(root.hidden)return;
  const players=people();
  if(!players.some(p=>p.id===to))to=-1;
  const header=[{id:-1,name:'Cả phòng'},...players.filter(p=>p.id!==me())].map(p=>'<button data-to="'+p.id+'" class="'+(p.id===to?'on':'')+'">'+esc(p.name)+'</button>').join('');
  if(prev!==header){$('#talkTo').innerHTML=header;prev=header}
  for(const p of players)for(const m of p.messages||[])receive(p.id,p.name,m)
 }
 return {sync,send:()=>pending}
}

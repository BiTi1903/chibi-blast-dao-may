import {card,review} from './service.js?v=island3d3';
import {unpack} from './cafe-net.js?v=island3d3';
import {roomHeaders,offline} from './profile.js?v=island3d3';
import {side,winningLine} from './caro.js?v=island3d3';
const title={tea:'Trà sữa',pizza:'Pizza',caro:'Cờ caro',maze:'Mê cung',arena:'Đấu súng 3D',bep:'Bếp',all:'Tất cả'};
const $=s=>document.querySelector(s);
const button=(k,t,cl='light',v='')=>'<button class="'+cl+'" data-pvp="'+k+'" data-val="'+v+'">'+t+'</button>';
async function request(data){
 const r=await fetch('https://anh3-dao-may-3d.thi-n-l-1697.chatgpt.site/api/duel',{credentials:'omit',referrerPolicy:'no-referrer',method:'POST',headers:{...roomHeaders('duel'),'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(10000)});
 const ans=await r.json();
 if(!r.ok)throw Object.assign(new Error(ans.error),{status:r.status});
 return ans
}
export function bootDuels({user,save,panel,close,tone,toast,kitchen,esc,copy,busy}){
 const stage=$('#duels'),clock=$('#duelClock'),lobby=$('#lobby');
 let round,kind='caro',timer,cooking=false,joined=false,shift=0,previous='',working=false,pending,searching=false;
 function room(which='caro',code=''){
  if(busy()){toast('Rời phòng hiện tại trước nhé.');return}
  kind='caro';
  const board=kind==='caro';
  panel(title[kind]+' · 1 đấu 1','<div class="duelMenu"><div class="versus '+kind+'">'+(board?'<b>✕</b> · · · <em>○</em>':kind==='pizza'?'🍕':'🧋')+'</div><strong>'+(board?'5 quân thẳng hàng':'Cùng một đơn • Nhiều sao hơn thắng')+'</strong>'+
  (offline?'':button('find','Tìm đối thủ','yellow')+button('create','Tạo phòng riêng')+'<div><input id="duelPin" placeholder="Mã phòng" aria-label="Mã phòng" maxlength="6" autocapitalize="characters" value="'+esc(code)+'">'+button('join','Vào','blue')+'</div>')+
  button('local','Hai người cùng máy')+'</div>','duels')
 }
 async function rank(kind='all'){
  if(offline){
   const totals=['caro'].map(k=>[title[k],k==='caro'?user.localStats:user.matches?.[k]]);
   panel('Xếp hạng · Cùng máy','<div class="duelMenu">'+totals.map(([label,stats])=>{
    const [x,o,d]=stats||[0,0,0];
    return '<div class="localScore"><b>'+label+'</b><span>1P &nbsp; '+(3*x+d)+' đ</span><span>2P &nbsp; '+(3*o+d)+' đ</span></div>'
   }).join('')+'<small>Thắng +3 &nbsp; · &nbsp; Hòa +1 &nbsp; · &nbsp; Thua +0</small></div>');return
  }
  panel('Xếp hạng PvP','<div class="rankTabs">'+['all','caro','arena','maze'].map(k=>button('rank',title[k],k===kind?'blue':'light',k)).join('')+'</div><section id="rankRows">Đang tải…</section><small>Thắng +3 &nbsp; · &nbsp; Hòa +1 &nbsp; · &nbsp; Thua +0</small>','ranks');
  const el=$('#rankRows');
  try{
   const {rows}=await request({op:'rank',kind});
   el.innerHTML=rows.map(r=>'<div class="'+(r.me?'myRow':'')+'"><b>'+r.rank+'</b><span>'+esc(r.name)+'</span><small>'+r.wins+'/'+r.games+' thắng</small><strong>'+r.pts+' đ</strong></div>').join('')||'Chưa có trận đấu.'
  }catch{el.innerText='Chưa tải được bảng điểm.'}
 }
 function hide(){
  clearTimeout(timer);round=null;previous='';pending=null;joined=false;
  if(cooking)kitchen.hide();cooking=false;close();clock.hidden=stage.hidden=true;lobby.hidden=false;stage.replaceChildren()
 }
 const ask=()=>{if(!round)return;if(round.winner!==null||!round.start)leave();else panel('Rời trận?',button('exit','Rời trận','yellow primary')+button('stay','Chơi tiếp','light primary'),'leaveDuel')};
 function leave(){
  if(!round.local)request({op:'leave',code:round.code,mid:round.mid}).catch(()=>{});
  hide()
 }
 function redraw(){
  const s=round;if(!s)return;
  const board=s.kind==='caro',end=s.winner!==null,me=s.me;
  const t=Date.now()+(s.local?0:shift),before=t<s.start;
  if(s.local&&!board&&!end&&s.start&&t>=s.until){deliver(null);return}
  if(!board&&s.start&&!end&&!s.plates[me]&&!before){
   if(!cooking){
    cooking=true;stage.hidden=true;clock.hidden=false;
    if(typeof kitchen.open==='function')kitchen.open('serve',{kind:s.kind,order:s.order,serve:dish=>s.local?deliver(dish):send('serve',{dish}),exit:ask})
   }
   clock.textContent='⚔ '+Math.max(0,Math.ceil((s.until-t)/1000))+'s';return
  }
  if(cooking){kitchen.hide();clock.hidden=true;cooking=false}
  stage.hidden=false;
  const sec=Math.max(0,Math.ceil(((before?s.start:s.until)-t)/1000));
  const status=end?(s.cancelled?'Trận bị hủy':s.winner===-1?'Hòa • +1':s.local?(board?(s.winner?'O':'X'):esc(s.players[s.winner]?.name||''))+' thắng! · +3':s.winner===me?'Chiến thắng • +3':'Thua • +0'):
   !s.players[1]?(searching?'Đang tìm đối thủ…':'Đang chờ bạn…'):!s.start?(s.local?'Lượt '+esc(s.players[me]?.name||''):'Đã đủ người'):before?'Chuẩn bị':board?(s.local?'Lượt '+(s.turn?'O':'X'):s.turn===me?'Lượt bạn':'Lượt đối thủ'):'Đã giao món';
  const info='<section class="duelSide"><header>'+button('back','‹ Sảnh')+'<b>'+title[s.kind]+'</b></header>'+
   s.players.map((q,i)=>'<div class="duelist '+(s.turn===i&&s.start&&!end&&board?'current':'')+'"><b>'+(board?(i?'○':'✕'):i+1)+'</b><span>'+esc(q.name)+'</span><small>'+(s.plates[i]?s.plates[i].stars+' ★ · '+(s.plates[i].ms/1000).toFixed(1)+'s':s.ready[i]&&!s.start?'✓':!s.local&&i===me?'Bạn':'')+'</small></div>').join('')+
   '<strong aria-live="polite">'+status+' <time></time></strong>'+
   (end?(!s.left?(s.again[me]?'Chờ đối thủ…':button('again','Chơi lại','yellow')):''):s.start?'':!s.players[1]?button('copy','Mời bạn · '+s.code,'yellow'):s.ready[me]?'Đang chờ…':button(s.local?'localStart':'ready','Sẵn sàng','yellow'))+'</section>';
  const hash=info+s.seq+(s.mid||'');
  if(hash!==previous){
   previous=hash;
   stage.innerHTML=info+(board?'<div id="caroBoard" class="'+(!end&&s.start&&(s.local||s.turn===me)?'turn':'')+'">'+s.board.map((v,i)=>'<button aria-label="'+(i%side+1)+', '+(Math.floor(i/side)+1)+' '+['','X','O'][v]+'" data-pvp="move" data-val="'+i+'" class="v'+v+(s.last===i?' latest':'')+(s.line?.includes(i)?' victory':'')+'">'+['','✕','○'][v]+'</button>').join('')+'</div>':'<div class="chefBadge">'+(s.kind==='tea'?'🧋':'🍕')+'</div>');
  }
  const tm=stage.querySelector('time');if(tm)tm.textContent=(!s.local||!board)&&s.start&&!end?sec+'s':''
 }
 function deliver(dish){
  const s=round;if(!s?.local||!s.start||s.winner!==null||s.plates[s.me])return;
  const ref=card(s.kind,s.order),d=dish?unpack(dish):null;
  s.plates[s.me]={stars:d?review(d,ref,ref.guest).stars:0,ms:Math.min(180000,Date.now()-s.start)};
  s.start=0;
  if(s.me===0)s.me=1;
  else{
   const [a,b]=s.plates;
   s.winner=a.stars!==b.stars?+(b.stars>a.stars):a.ms===b.ms?-1:+(b.ms<a.ms);
   if(a.stars||b.stars){
    user.matches??={};user.matches[s.kind]??=[0,0,0];
    user.matches[s.kind][s.winner<0?2:s.winner]++;save()
   }else s.cancelled=true
  }
  redraw()
 }
 function local(){
  clearTimeout(timer);close();lobby.hidden=true;previous='';
  if(kind!=='caro'){
   round={kind,players:[{name:user.name},{name:'Bạn chơi'}],me:0,seq:0,local:true,start:0,order:Math.floor(Math.random()*12),winner:null,again:[],ready:[],plates:[]};
   redraw();return
  }
  round={kind:'caro',players:[{name:user.name},{name:'Bạn chơi'}],board:Array(side**2).fill(0),local:true,me:0,turn:round?.local?1-round.opening:0,seq:0,start:1,winner:null,again:[],ready:[],plates:[]};
  round.opening=round.turn;redraw()
 }
 function play(i){
  const s=round;if(!s.start||s.board[i]||s.winner!==null)return;
  if(!s.local){if(s.turn===s.me)send('move',{i,seq:s.seq});return}
  s.seq++;s.last=i;s.board[i]=s.turn+1;s.line=winningLine(s.board,i);
  if(s.line||s.seq===s.board.length){
   s.winner=s.line?s.turn:-1;user.localStats??=[0,0,0];user.localStats[s.line?s.turn:2]++;save();tone(688,.22,1220)
  }else s.turn=1-s.turn;
  redraw()
 }
 async function send(op,extra={}){
  if(working){if(op!=='poll'&&round)pending=[op,extra];return}
  working=true;clearTimeout(timer);
  const prev=round;
  try{
   const menu=$('#modal .duelMenu');
   const data=await request({code:prev?.code,mid:prev?.mid,kind,op,...extra});
   if(data.kind!=='caro'){
    request({op:'leave',code:data.code,mid:data.mid}).catch(()=>{});
    toast('Mã này không phải phòng Caro.');return
   }
   if(!prev&&(round||!menu?.isConnected||!$('#modal').open)){
    request({op:'leave',code:data.code,mid:data.mid}).catch(()=>{});return
   }
   if(prev!==round)return;
   shift=data.now-Date.now();
   if(!joined){kind=data.kind;close();lobby.hidden=true;joined=true;searching=op==='find'}
   if(data.seq!==prev?.seq||data.winner!==prev?.winner)tone(470,.13,870);
   round=data;redraw()
  }catch(err){
   if(prev!==round)return;
   if(err.status===409&&op!=='poll'&&!extra.retry)pending=op==='move'?['poll',{}]:[op,{...extra,retry:true}];
   else if((err.status===401||err.status===404)&&round){hide();toast(err.message)}
   else if(op!=='poll')toast(err.status?err.message:'Mất kết nối, thử lại nhé.')
  }finally{
   working=false;
   if(round&&!round.local){
    if(pending){const next=pending;pending=null;timer=setTimeout(()=>send(...next),100)}
    else if(!round.left)timer=setTimeout(()=>send('poll'),round.start&&round.kind==='caro'&&round.winner===null?720:1350)
   }
  }
 }
 setInterval(()=>{if(round&&(!round.local||round.kind!=='caro'))redraw()},250);
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-pvp]');if(!b)return;
  const op=b.dataset.pvp,v=b.dataset.val;
  tone();
  if(op==='local'||(op==='again'&&round.local))return local();
  if(op==='localStart'){
   if(!round?.local||round.start)return;
   round.start=Date.now()+2000;round.until=round.start+180000;redraw();return
  }
  if(op==='move')return play(+v);
  if(op==='rank')return rank(v);
  if(op==='back')return ask();
  if(op==='exit')return leave();
  if(op==='stay')return close();
  if(op==='copy')return copy(location.origin+location.pathname+'?dau='+round.code);
  if(op==='join')return send('join',{code:$('#duelPin').value.trim().toUpperCase()});
  send(op)
 });
 return {room,rank,back:ask}
}

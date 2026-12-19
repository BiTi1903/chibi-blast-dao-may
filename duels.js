import {portrait3d} from './doll.js?v=f5ec3b22d9bd';
import {roomHeaders,offline} from './profile.js?v=f5ec3b22d9bd';
import {side,winningLine} from './caro.js?v=f5ec3b22d9bd';
const title={caro:'Cờ caro',maze:'Đua mê cung',arena:'Đấu súng 3D',bloom:'Bom Hoa',diff:'Khác biệt',color:'Tìm màu',mazeSolo:'Mê cung (Ải)',all:'Tất cả'};
const $=s=>document.querySelector(s);
const button=(k,t,cl='light',v='')=>'<button class="'+cl+'" data-pvp="'+k+'" data-val="'+v+'">'+t+'</button>';
const fmtSec=s=>{const n=Math.max(0,Number(s)||0);if(!n)return '--';if(n>=60){const m=Math.floor(n/60),r=(n-m*60).toFixed(1).padStart(4,'0');return m+'p '+r+'s'}return n.toFixed(1)+'s'};
async function request(data){
 const r=await fetch('https://chibi-blast-dao-may.lebaothien19032003.workers.dev/api/duel',{credentials:'omit',referrerPolicy:'no-referrer',method:'POST',headers:{...roomHeaders('duel'),'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(10000)});
 const ans=await r.json();
 if(!r.ok)throw Object.assign(new Error(ans.error),{status:r.status});
 return ans
}
export function bootDuels({user,save,panel,close,tone,toast,esc,inviteOnline,busy}){
 const stage=$('#duels'),lobby=$('#lobby');
 let round,timer,countdown,joined=false,shift=0,previous='',working=false,pending,searching=false;
 let blockBoth=false,selected=null,submitting=false;
 function room(code=''){
  if(busy()){toast('Rời phòng hiện tại trước nhé.');return}
  panel(title.caro+' · 1 đấu 1','<div class="duelMenu"><div class="caroRules" role="group" aria-label="Luật thắng">'+
   ['Tự do','Chặn 2 đầu'].map((label,i)=>'<button data-pvp="rule" data-val="'+i+'" aria-pressed="'+(!!i===blockBoth)+'">'+label+'</button>').join('')+
   '</div><small id="caroHelp">'+ruleText()+'</small>'+
  (offline?'':button('find','Tìm đối thủ','yellow')+button('create','Tạo phòng riêng')+'<div><input id="duelPin" placeholder="Mã phòng" aria-label="Mã phòng" maxlength="6" autocapitalize="characters" value="'+esc(code)+'">'+button('join','Vào','blue')+'</div>')+
  button('local','Hai người cùng máy')+'</div>','duels')
 }
 function ruleText(){
  return blockBoth?'5+ quân thẳng hàng, không bị chặn cả hai đầu.':'5+ quân thẳng hàng là thắng.'
 }
 function selfStageRow(k){
  if(k==='diff'){
   const st=user.diffBest||0,tm=user.diffBestTime||0;
   return st?[{rank:1,name:user.name||'Bạn',stages:st,time:tm,me:true}]:[]
  }
  if(k==='color'){
   const st=user.colorBest||0,tm=user.colorBestTime||0;
   return st?[{rank:1,name:user.name||'Bạn',stages:st,time:tm,me:true}]:[]
  }
  const solos=Object.entries(user.gardenTimes||{}).filter(([k])=>/^solo\d+$/.test(k)).map(([,v])=>v).filter(v=>Number.isFinite(v)&&v>0);
  const st=user.mazeStages||solos.length;
  const tm=user.mazeBestTime||(solos.length?Math.round((solos.reduce((a,b)=>a+b,0)/1000)*10)/10:0);
  return st?[{rank:1,name:user.name||'Bạn',stages:st,time:tm,me:true}]:[]
 }
 const boards=new Map();
 async function rank(kind='all'){
  const stageMode=['diff','color','mazeSolo'].includes(kind);
  if(offline){
   const tab=stageMode?kind:'caro';
   const tabs=['caro','diff','color','mazeSolo'].map(k=>button('rank',title[k],k===tab?'blue':'light',k)).join('');
   if(tab==='caro'){
    const [x,o,d]=user.localStats||[0,0,0];
    panel('Xếp hạng · Cùng máy','<div class="rankTabs">'+tabs+'</div><div class="duelMenu"><div class="localScore"><b>Cờ caro</b><span>1P &nbsp; '+(3*x+d)+' đ</span><span>2P &nbsp; '+(3*o+d)+' đ</span></div><small>Thắng +3 &nbsp; · &nbsp; Hòa +1 &nbsp; · &nbsp; Thua +0</small></div>','ranks');return
   }
   const rows=selfStageRow(tab);
   panel('Xếp hạng · '+title[tab],'<div class="rankTabs">'+tabs+'</div><section id="rankRows">'+(rows.map(r=>'<div class="myRow"><b>'+r.rank+'</b><span>'+esc(r.name)+'</span><small>⏱ '+fmtSec(r.time)+'</small><strong>'+r.stages+' ải</strong></div>').join('')||'Chưa có kỷ lục.')+'</section><small>Xếp theo số ải cao nhất · Bằng ải tính thời gian nhanh hơn</small>','ranks');return
  }
  const tabs=['all','bloom','caro','arena','maze','diff','color','mazeSolo'];
  const note=stageMode?'Xếp theo số ải cao nhất · Bằng ải tính thời gian hoàn thành nhanh hơn':'Thắng +3 &nbsp; · &nbsp; Hòa +1 &nbsp; · &nbsp; Thua +0';
  panel('Bảng Xếp Hạng','<div class="rankTabs">'+tabs.map(k=>button('rank',title[k],k===kind?'blue':'light',k)).join('')+'</div><section id="rankRows">Đang tải…</section><small>'+note+'</small>','ranks');
  const el=$('#rankRows');
  try{
   const cached=boards.get(kind),now=Date.now();
   const res=cached&&now-cached.at<10000?cached.res:await request({op:'rank',kind});
   if(res!==cached?.res)boards.set(kind,{at:now,res});
   if(stageMode){
    const rows=res.mode==='stage'?res.rows:selfStageRow(kind);
    el.innerHTML=rows.map(r=>'<div class="'+(r.me?'myRow':'')+'"><b>'+r.rank+'</b><span>'+esc(r.name)+'</span><small>⏱ '+fmtSec(r.time)+'</small><strong>'+r.stages+' ải</strong></div>').join('')||'Chưa có ai vượt ải.'
   }else{
    el.innerHTML=(res.rows||[]).map(r=>'<div class="'+(r.me?'myRow':'')+'"><b>'+r.rank+'</b><span>'+esc(r.name)+'</span><small>'+r.wins+'/'+r.games+' thắng</small><strong>'+r.pts+' đ</strong></div>').join('')||'Chưa có trận đấu.'
   }
  }catch{
   if(stageMode){
    const rows=selfStageRow(kind);
    el.innerHTML=rows.map(r=>'<div class="myRow"><b>'+r.rank+'</b><span>'+esc(r.name)+'</span><small>⏱ '+fmtSec(r.time)+'</small><strong>'+r.stages+' ải</strong></div>').join('')||'Chưa có kỷ lục.'
   }else el.innerText='Chưa tải được bảng điểm.'
  }
 }
 // Keep the two rendered models across turns, timer ticks and rematches.
 const portraits=new Map();
 function showPlayers(players){
  for(const el of stage.querySelectorAll('.duelAvatar')){
   const i=Number(el.dataset.seat),p=players[i],key=JSON.stringify([p.hero,p.look]);
   if(portraits.get(i)?.key!==key){
    const image=document.createElement('canvas');image.width=image.height=144;
    portrait3d(image,p.hero,p.look||[],false,true);
    portraits.set(i,{key,image})
   }
   el.getContext('2d').drawImage(portraits.get(i).image,0,0)
  }
 }
 function hide(){
  resetDrag();clearSelection();portraits.clear();
  clearTimeout(timer);round=null;previous='';pending=null;joined=false;
  clearTimeout(countdown);close();stage.hidden=true;lobby.hidden=false;stage.replaceChildren()
 }
 const ask=()=>{if(!round)return;if(round.winner!==null||!round.start)leave();else panel('Rời trận?',button('exit','Rời trận','yellow primary')+button('stay','Chơi tiếp','light primary'),'leaveDuel')};
 function leave(){
  if(!round)return;
  if(!round.local)request({op:'leave',code:round.code,mid:round.mid}).catch(()=>{});
  hide()
 }
 function clock(){
  clearTimeout(countdown);
  if(!round?.start||round.local||round.winner!==null)return;
  const remaining=round.until-Date.now()-shift;
  const time=stage.querySelector('time'),label=Math.max(0,Math.ceil(remaining/1000))+'s';
  if(time.textContent!==label)time.textContent=label;
  if(remaining>0)countdown=setTimeout(clock,remaining%1000+15)
 }
 function status(s){
  if(s.cancelled)return 'Trận bị hủy';
  if(s.winner===-1)return 'Hòa • +1';
  if(s.winner!==null){
   if(s.local)return (s.winner?'O':'X')+' thắng! · +3';
   return s.winner===s.me?'Chiến thắng • +3':'Thua • +0'
  }
  if(!s.players[1])return searching?'Đang tìm đối thủ…':'Đang chờ bạn…';
  if(!s.start)return 'Đã đủ người';
  if(s.local)return 'Lượt '+(s.turn?'O':'X');
  return s.turn===s.me?'Lượt bạn':'Lượt đối thủ'
 }
 function action(s){
  if(s.left)return '';
  if(s.winner!==null)return s.again[s.me]?'Chờ đối thủ…':button('again','Chơi lại','yellow');
  if(s.start)return '';
  if(!s.players[1])return button('copy','Mời bạn · '+s.code,'yellow');
  return s.ready[s.me]?'Đang chờ…':button('ready','Sẵn sàng','yellow')
 }
 function redraw(){
  const s=round,playing=s.start&&s.winner===null;
  const hash=[s.mid,s.seq,s.winner,s.players.length,s.start,s.ready,s.again,s.left].join('|');
  if(hash===previous)return;
  previous=hash;
  resetDrag();clearSelection();
  stage.hidden=false;
  if(!stage.firstElementChild){
   stage.innerHTML='<section class="duelSide"><header>'+button('back','‹ Sảnh')+'<b>'+title.caro+'</b></header></section>'+
    '<div id="caroBoard">'+s.board.map((_,i)=>'<button data-pvp="move" data-val="'+i+'"></button>').join('')+'</div>'
  }
  const panel=stage.firstElementChild,board=stage.lastElementChild;
  panel.querySelector('header b').textContent=s.blockBoth?'Chặn 2 đầu':'Caro tự do';
  // Keep the header, chat button and board cells mounted across moves.
  while(panel.lastChild!==panel.firstChild)panel.lastChild.remove();
  panel.insertAdjacentHTML('beforeend',s.players.map((q,i)=>
   '<div class="duelist '+(playing&&s.turn===i?'current':'')+'">'+
   (s.local?'':'<canvas class="duelAvatar" data-seat="'+i+'" aria-hidden="true" width="144" height="144"></canvas>')+
   '<b>'+(i?'○':'✕')+'</b><span>'+esc(q.name)+'</span><small>'+
   (s.ready[i]&&!s.start?'✓':!s.local&&i===s.me?'Bạn':'')+'</small></div>'
  ).join('')+'<strong aria-live="polite">'+status(s)+' <time></time></strong>'+(playing&&(s.local||s.turn===s.me)?'<small id="caroHint" aria-live="polite">Chạm 2 lần cùng ô</small>':'')+action(s));
  if(!s.local)showPlayers(s.players);
  board.classList.toggle('turn',!!playing&&(s.local||s.turn===s.me));
  s.board.forEach((v,i)=>{
   const cell=board.children[i],style='v'+v+(s.last===i?' latest':'')+(s.line?.includes(i)?' victory':'');
   if(cell.className===style)return;
   cell.className=style;cell.textContent=['','✕','○'][v];
   cell.setAttribute('aria-label',(i%side+1)+', '+(Math.floor(i/side)+1)+' '+['','X','O'][v])
  });
  clock()
 }
 function local(){
  clearTimeout(timer);close();lobby.hidden=true;previous='';
  round={kind:'caro',blockBoth,players:[{name:user.name},{name:'Bạn chơi'}],board:Array(side**2).fill(0),local:true,me:0,turn:round?.local?1-round.opening:0,seq:0,start:1,winner:null,again:[],ready:[]};
  round.opening=round.turn;redraw()
 }
 function clearSelection(){
  if(selected){selected.classList.remove('chosenCell');selected.removeAttribute('aria-pressed')}
  selected=null;submitting=false
 }
 // A selection stays local. Only the second tap on the same empty cell sends a move.
 function play(i){
  const s=round;
  if(!s?.start||submitting||s.board[i]!==0||s.winner!==null||(!s.local&&s.turn!==s.me))return;
  const cell=stage.lastElementChild.children[i];
  if(selected!==cell){
   clearSelection();selected=cell;
   cell.dataset.mark=s.turn?'○':'✕';
   cell.classList.add('chosenCell');cell.setAttribute('aria-pressed','true');
   $('#caroHint').textContent='Ô '+String.fromCharCode(65+i%side)+(Math.floor(i/side)+1)+' · Chạm lại để đánh';
   return
  }
  if(!s.local){
   submitting=true;$('#caroHint').textContent='Đang đánh…';
   send('move',{i,seq:s.seq,mid:s.mid});return
  }
  s.seq++;s.last=i;s.board[i]=s.turn+1;s.line=winningLine(s.board,i,s.blockBoth);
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
   const data=await request({code:prev?.code,mid:prev?.mid,kind:'caro',op,...extra});
   if(data.kind!=='caro'){
    request({op:'leave',code:data.code,mid:data.mid}).catch(()=>{});
    toast('Mã này không phải phòng Caro.');return
   }
   if(!prev&&(round||!menu?.isConnected||!$('#modal').open)){
    request({op:'leave',code:data.code,mid:data.mid}).catch(()=>{});return
   }
   if(prev!==round)return;
   shift=data.now-Date.now();
   if(!joined){close();lobby.hidden=true;joined=true;searching=op==='find'}
   if(data.seq!==prev?.seq||data.winner!==prev?.winner)tone(470,.13,870);
   round=data;redraw()
  }catch(err){
   if(prev!==round)return;
   if(op==='move'){
    submitting=false;
    if($('#caroHint'))$('#caroHint').textContent='Chạm lại để thử lại';
   }
   if(err.status===409&&op!=='poll'&&!extra.retry)pending=op==='move'?['poll',{}]:[op,{...extra,retry:true}];
   else if((err.status===401||err.status===404)&&round){hide();toast(err.message)}
   else if(op!=='poll')toast(err.status?err.message:'Mất kết nối, thử lại nhé.')
  }finally{
   working=false;
   if(round&&!round.local){
    if(pending){
     const next=pending;pending=null;
     const stale=next[0]==='move'&&(next[1].mid!==round.mid||next[1].seq!==round.seq||round.winner!==null);
     if(stale)clearSelection();
     timer=setTimeout(()=>stale?send('poll'):send(...next),0)
    }
    else if(!round.left)timer=setTimeout(()=>send('poll'),document.hidden?12000:round.start&&round.winner===null?850:1900)
   }
  }
 }
 // Capture just the active turn. Drag to correct the cell before release.
 let press=null,preview=null;
 function previewAt(e){
  preview?.classList.remove('preview');
  const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('#caroBoard.turn .v0');
  preview=cell||null;
  if(preview){
   preview.dataset.mark=round.turn?'○':'✕';
   preview.classList.add('preview')
  }
 }
 function resetDrag(){
  preview?.classList.remove('preview');preview=null;press=null
 }
 stage.addEventListener('pointerdown',e=>{
  if(press||e.button!==0||!e.target.closest('#caroBoard.turn button'))return;
  const board=stage.lastElementChild;
  press={id:e.pointerId,mid:round.mid,turn:round.turn,seq:round.seq};board.setPointerCapture(e.pointerId);previewAt(e)
 });
 stage.addEventListener('pointermove',e=>{if(press?.id===e.pointerId)previewAt(e)});
 stage.addEventListener('pointerup',e=>{
  if(press?.id!==e.pointerId)return;
  const valid=round&&round.mid===press.mid&&round.seq===press.seq&&round.turn===press.turn&&round.winner===null;
  if(valid)previewAt(e);
  const cell=preview;resetDrag();
  if(valid&&cell){tone();play(+cell.dataset.val)}
 });
 for(const name of ['pointercancel','lostpointercapture'])stage.addEventListener(name,e=>{
  if(e.pointerId===press?.id)resetDrag()
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-pvp]');if(!b)return;
  const op=b.dataset.pvp,v=b.dataset.val;
  if(op==='move'&&e.detail)return;
  tone();
  if(op==='rule'){
   blockBoth=v==='1';
   for(const el of document.querySelectorAll('.caroRules button'))el.setAttribute('aria-pressed',String(el===b));
   $('#caroHelp').textContent=ruleText();return
  }
  if(op==='create'||op==='find')return send(op,{blockBoth});
  if(op==='local'||(op==='again'&&round.local))return local();
  if(op==='move')return play(+v);
  if(op==='rank')return rank(v);
  if(op==='back')return ask();
  if(op==='exit')return leave();
  if(op==='stay')return close();
  if(op==='copy')return inviteOnline();
  if(op==='join')return send('join',{code:$('#duelPin').value.trim().toUpperCase()});
  send(op)
 });
 return {room,rank,back:ask,leave,
  roomInfo:()=>round&&!round.local&&!round.left?{kind:'caro',code:round.code,full:!!round.players[1],locked:!!round.start}:null,
  async reserve(code){
   const data=await request({op:'join',kind:'caro',code});
   if(data.kind!=='caro'){
    request({op:'leave',code,mid:data.mid}).catch(()=>{});
    throw Object.assign(new Error('Mã này không phải phòng Caro.'),{status:400})
   }
   return ()=>{
    clearTimeout(timer);shift=data.now-Date.now();joined=true;searching=false;
    close();lobby.hidden=true;round=data;redraw();timer=setTimeout(()=>send('poll'),720)
   }
  }
 }
}

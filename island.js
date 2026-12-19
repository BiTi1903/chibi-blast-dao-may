import {preferences,controlsLayout} from './preferences.js?v=f5ec3b22d9bd';
import {arenaLink} from './live.js?v=f5ec3b22d9bd';
import {wornHands} from './hand-fashion.js?v=f5ec3b22d9bd';
import {bootPlaza} from './plaza.js?v=f5ec3b22d9bd';
import {mixer} from './score.js?v=f5ec3b22d9bd';
import {shareRoom} from './mobile.js?v=f5ec3b22d9bd';
import {missions,resetDaily,advanceTasks,rank,progress} from './growth.js?v=f5ec3b22d9bd';
import {genders,petStage} from './player.js?v=f5ec3b22d9bd';
import {symbol} from './symbols.js?v=f5ec3b22d9bd';
import {unlocked,newItems,showPrizes} from './unlocks.js?v=f5ec3b22d9bd';
import {offline,playerCloud,roomHeaders,firstVisit} from './profile.js?v=f5ec3b22d9bd';
const kitchenButton='<span class="kBadge"><span class="cookIcon cook0"></span><span class="cookIcon cook1"></span></span><span class="shopName">Bếp</span>';
import {matchReward} from './recipes.js?v=f5ec3b22d9bd';
import {registerPortrait,names,defaults,ic,item,face,loadArt,drawFaces,drawHero} from './art.js?v=f5ec3b22d9bd';
import {gunStats,arenaNames,bloomMapCount} from './arena-config.js?v=f5ec3b22d9bd';

export async function enterIsland(user,sendRoom){
 const $=s=>document.querySelector(s),modal=$('#modal');
 const today=()=>new Date().toLocaleDateString('sv');
 const artLoaded=loadArt();
 document.body.dataset.graphics=user.graphics||'auto';
 controlsLayout(user);
 user.largeTouch??=true;document.body.classList.toggle('largeTouch',user.largeTouch);
 user.gunMods??={scope:true,muzzle:true,laser:true,charm:true};
 document.body.dataset.theme=user.hero===1?'ocean':'peach';
 const cleanName=s=>String(s).trim().replace(/[<>]/g,'').slice(0,14);
 user.name=cleanName(user.name)||'Tân Binh';
 for(const i of names.keys())names[i]=cleanName(user.heroNames?.[i]||'')||defaults[i];
 user.heroNames=names;
 user.followName??=user.name==='Tân Binh';
 const playerName=()=>user.followName?names[user.hero]:user.name;
 function resetMissions(){resetDaily(user,today())}
 advanceTasks(user);
 let catalog=unlocked(user);
 function earn(steps){
  const {fresh}=advanceTasks(user,steps,today());
  const after=unlocked(user),additions=newItems(catalog,after);
  catalog=after;
  if(additions.length){
   user.lastRewards=additions;
   setTimeout(()=>{chime();showPrizes(additions)},260)
  }else if(fresh.length)toast('✓ Đã hoàn thành '+fresh.length+' nhiệm vụ. Vào Nhiệm vụ để nhận vàng!')
 }
 function save(){user.look[51]=petStage(user.xp);cloud.save()}
 const level=()=>1+Math.floor(user.xp/100);
 const fmt=x=>x.toLocaleString('en-US'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const act=(a,label,cls='light',i='',off=false)=>'<button class="'+cls+'" data-act="'+a+'" data-id="'+i+'" '+(off?'disabled':'')+'>'+label+'</button>';
 let toastTimer;
 function toast(s){const el=$('#toast');el.textContent=s;el.showPopover?.();el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.classList.remove("show");el.hidePopover?.()},3000)}
 let audio;
 function tone(f=580,len=.065,end=820,gain=.045,type='sine'){
  if(!user.sound)return;try{audio??=new AudioContext;audio.resume();const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);o.type=type;v.gain.setValueAtTime(gain,t);v.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(v);v.connect(mixer(audio,user).fx);o.start();o.stop(t+len)}catch{}
 }
 function chime(){tone(550,.12,650);setTimeout(()=>tone(900,.28,1350),90)}
 let map=0,connection=null,running=false,mode='',paused=false,stats=null,busy=false;
 const me=()=>connection?.me??0, owner=()=>me()===0;
 const info=()=>({name:playerName(),hero:user.hero,look:user.look,gun:user.gun[user.hero],arena:map});
 const people=()=>connection?.players||[{id:0,...info()}];
 const gunNames=['Kẹo Nổ','Sấm Xanh','Tia Tím','Rồng Con'];
 const cloud=playerCloud({user,toast,panel,act,close});
 user.sales??={pizza:0,tea:0};
 let kitchen,duels,arena,bloom,match;
 async function loadBloom(){return bloom??=await import('./bloom.js?v=f5ec3b22d9bd')}
 async function loadKitchen(){
  const {bootKitchen}=await import('./kitchen.js?v=f5ec3b22d9bd');
  return kitchen??=bootKitchen({cloud,offline,copy,inviteOnline:()=>plaza.pickFriends(),request:extra=>call('pantry',extra),groupPhoto,earn,me,people,playerName,roomCode:()=>connection?.code,user,save,panel,close,toast,chime,tone,esc,onBack:()=>{$('#lobby').hidden=false;refresh()}});
 }
 async function loadDuels(){
  const {bootDuels}=await import('./duels.js?v=f5ec3b22d9bd');
  return duels??=bootDuels({user,save:()=>{save();if(offline)party()},panel,close,tone,toast,esc,inviteOnline:()=>plaza.pickFriends(),busy:()=>busy||running||!!connection&&!owner()});
 }
 async function loadArena(){
  return arena??=await import('./play.js?v=f5ec3b22d9bd')
 }
 async function openMode(load,show){
  const last=mode;
  try{
   const game=await load();
   if(!running&&last===mode&&!$('#lobby').hidden)await show(game)
  }catch(e){console.error(e);toast('Chưa tải được trò chơi. Thử lại nhé.')}
 }
 const openKitchen=key=>openMode(loadKitchen,game=>game.menu(key));
 const openCaro=key=>openMode(loadDuels,game=>game.room(key));
 let puzzles;
 async function playPuzzle(color){
  if(running||busy)return;
  close();busy=true;
  try{
   const {bootDiff}=await import('./diff.js?v=f5ec3b22d9bd');
   puzzles??=bootDiff({user,save,toast,tone,chime,onBack:()=>{$('#lobby').hidden=false;refresh()}});
   if(!running&&!$('#lobby').hidden)color?puzzles.openColor():puzzles.open()
  }catch{toast('Chưa tải được trò chơi. Thử lại nhé.')}
  finally{busy=false}
 }
 const mazeIcon='<svg viewBox="0 0 80 80" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g transform="rotate(-9 40 40)"><rect x="8" y="9" width="64" height="64" rx="15" fill="#1e5971" stroke="#11214b" stroke-width="6"/><rect x="9" y="6" width="62" height="61" rx="13" fill="#136855" stroke="#a9e957" stroke-width="6"/><path d="M24 7v29h30v17M39 22h17V7M10 51h28v15M68 35h-3" stroke="#c6fc73" stroke-width="7"/><path d="M49 61V48a10 10 0 1 1 20 0v13Z" fill="#25d791" stroke="#fff39e" stroke-width="5"/></g></svg>';
 const diffIcon='<svg viewBox="0 0 80 80" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="14" width="32" height="44" rx="9" fill="#4cc9ff" stroke="#11214b" stroke-width="5"/><rect x="41" y="22" width="32" height="44" rx="9" fill="#ffd84d" stroke="#11214b" stroke-width="5"/><circle cx="23" cy="36" r="8" fill="#fff"/><circle cx="57" cy="44" r="8" fill="#ff5484"/></svg>';
 const colorIcon='<svg viewBox="0 0 80 80" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="10" y="10" width="27" height="27" rx="8" fill="#ff6b8b" stroke="#11214b" stroke-width="5"/><rect x="43" y="10" width="27" height="27" rx="8" fill="#ff6b8b" stroke="#11214b" stroke-width="5"/><rect x="10" y="43" width="27" height="27" rx="8" fill="#ff6b8b" stroke="#11214b" stroke-width="5"/><rect x="43" y="43" width="27" height="27" rx="8" fill="#ffe156" stroke="#11214b" stroke-width="5"/></svg>';
 let maze=null,mazeSession=0;
 const inMaze=()=>!$('#maze').hidden;
 function closeMaze(){
  mazeSession++;maze?.stop();maze=null;$('#maze').hidden=true
 }
 let selectedGarden=1,seats=2;
 async function mapsGarden(pvp=false){
  try{
   const {gardens,previewGardens}=await import('./maze.js?v=f5ec3b22d9bd');
   const needed=Math.max(2,...people().map(p=>p.id+1));seats=Math.max(needed,seats);
   const palette=n=>'#'+n.toString(16).padStart(6,'0');
   const maps=connection?gardens.slice(0,3):gardens;
   if(selectedGarden>maps.length)selectedGarden=1;
   const tab=(k,name,on)=>act(k,name,on?'blue':'light');
   const tabs=offline?'':'<div class="mazeTabs">'+tab('maze',connection?'Chơi chung':'Tự chơi',!pvp)+tab('raceMenu','Đua PvP',pvp)+'</div>';
   const choices=()=>'<div class="gardenGrid">'+maps.map(([title,base,top],n)=>{
    const time=user.gardenTimes?.['solo'+(n+1)],difficulty=n<2?['Dễ','Vừa'][n]:n<5?'Khó':n<9?'Rất khó':'Cực khó';
    return act('gardenSelect','<span class="hedge10" style="--base:'+palette(base)+';--top:'+palette(top)+'"><i></i><em>'+(n+1)+'</em></span><b>'+title+'</b><small>'+difficulty+(time?' · '+(time/1000).toFixed(1)+' s':'')+'</small>','gardenChoice '+(selectedGarden===n+1?'selected':''),n+1)
   }).join('')+'</div><div class="raceBtns">'+act('enterGarden','Vào '+maps[selectedGarden-1][0],'yellow primary')+'</div>';
   const race=()=>'<div class="raceRandom">'+mazeIcon+'<b>Bản đồ ngẫu nhiên · Khó</b></div>'+
    '<div class="seatPicker" role="group" aria-label="Số người đua"><span>'+ic('users')+' Số người</span>'+[2,3,4,5].map(n=>act('setSeats',n,n===seats?'picked':'',n,n<needed)).join('')+'</div>'+
    '<div class="raceBtns">'+act('duel','Đua '+seats+' người','yellow primary','',!owner())+'</div>'+(!connection?act('join','Nhập mã phòng','gardenJoin'):'');
   panel('Mê cung 3 Anh Em','<div class="mazeMenu">'+tabs+(pvp?race():choices())+'</div>','garden',true);
   if(!pvp)previewGardens(modal)
  }catch{toast('Chưa tải được bản đồ mê cung. Thử lại nhé.')}
 }
 async function openMaze(initial){
  if(inMaze()||running)return;
  const root=$('#maze'),session=++mazeSession;
  $('#lobby').hidden=true;root.hidden=false;root.textContent='Đang mở mê cung…';
  try{
   const {startMaze}=await import('./maze.js?v=f5ec3b22d9bd');
   if(session!==mazeSession)return;
   maze=startMaze({root,audio:()=>audio,earn,me,people,user,save,toast,chime,tone,initial,live:()=>connection?.race,submit:()=>{if(!inflight)schedule()},code:()=>connection?.code,onLeave:()=>{if(connection?.race){perform('leave');return}closeMaze();$('#lobby').hidden=false;refresh()}})
  }catch(e){
   console.error(e);closeMaze();$('#lobby').hidden=false;toast('Chưa mở được mê cung. Hãy bật WebGL và tải lại trang.')
  }
 }
 function showMenu(){
  resetMissions();
  $('#menu').innerHTML=['Tủ đồ','Kho súng','Nhiệm vụ'].map((s,i)=>act(['dress','guns','quests'][i],(assetsReady?item(i+1):symbol(['shirt','aim','quest'][i]))+s+(i===2&&missions.some(([k,,v])=>user.daily[k]>=v&&!user.daily.claimed.includes(k))?'<i class="badge">!</i>':''),'glass')).join('')+act('kitchen',kitchenButton+'<i id="inCafe" hidden></i>','glass kitchenDoor')+act('maze',mazeIcon+'Mê cung<i id="inGarden" hidden></i>','glass mazeDoor')+act('ranks',ic('crown')+'Xếp hạng','glass')

 }
 function drawHeader(){
  $('#profile').innerHTML=face(user.hero)+'<span class="profile-data"><span>'+esc(playerName())+ic('edit')+'</span><small>Cấp '+level()+'<progress value="'+(user.xp%100)+'" max="100"></progress></small></span>';
  for(const [action,icon,value,label] of [['wallet','coin',user.coins,'vàng'],['gems','gem',user.gems,'kim cương']]){
   const button=$('[data-act='+action+']');
   button.innerHTML=ic(icon)+(value<10000?fmt(value):value<1000000?Math.floor(value/1000)+'K':Math.floor(value/1000000)+'M');
   button.title='Tạp hóa · '+fmt(value)+' '+label;
   button.setAttribute('aria-label',button.title)
  }
  $('#tools [data-act=sound]').innerHTML=ic(user.sound?'sound':'mute');
  drawFaces($('#profile'),{[user.hero]:user.look});
 }
 function drawStage(){
  const look=JSON.stringify([user.hero,user.look,user.armed]);
  if(look!==stageLook){
   avatar.dress(user.hero,user.look,false,user.armed===true);stageLook=look
  }
  $('#myOutfit').innerHTML=ic('edit')+' Phối đồ · ★ '+rank(user);
 }
 function playerRows(){
  const list=people();
  if(!connection)return '';
  return '<div class="slots" style="--seats:'+list.length+'">'+list.map(p=>'<div class="player">'+face(p.hero)+'<span>'+esc(p.name)+'</span>'+(p.id===me()?'<small>(Bạn)</small>':'')+(p.id===0?ic('crown'):ic('check'))+'</div>').join('')+'</div>'
 }
 function groupFaces(root,members){
  root.querySelectorAll('.player').forEach((row,i)=>{
   const p=members[i],key=p.hero+':'+p.look.join(',');
   if(row.dataset.appearance!==key){drawFaces(row,{[p.hero]:p.look});row.dataset.appearance=key}
  })
 }
 function updateFlag(el,count,text){
  if(!el)return;
  if(el.hidden===!!count)el.hidden=!count;
  if(count&&el.textContent!==count+text)el.textContent=count+text
 }
 function party(){
  const room=$('#party'), members=people();
  room.classList.toggle('solo',!offline&&!connection);
  const labelName=members.length>1?members.map(p=>p.name).join(' · '):playerName();
  const group=members.length>1;
  if($('#heroName').title!==labelName||$('#heroName').classList.contains('lineup')!==group){
   const namesBar=$('#heroName');
   namesBar.title=labelName;namesBar.classList.toggle('lineup',group);
   namesBar.setAttribute('aria-label',labelName);
   namesBar.innerHTML=group?members.map(p=>'<span>'+esc(p.name.trim().split(/ +/).at(-1))+'</span>').join(''):esc(labelName);
   $('#heroName').classList.toggle('longName',labelName.length>8)
  }
  const live=$('#inCafe'),cooks=members.filter(p=>p.cafe&&p.id!==me()).length;
  updateFlag(live,cooks,' trong bếp');
  const gardeners=members.filter(p=>p.maze&&p.id!==me()).length,flag=$('#inGarden');
  updateFlag(flag,gardeners,' đang chơi');
  const activePhotos=members.filter(p=>p.id!==me()&&p.photo).length;
  updateFlag($('#groupCamera i'),activePhotos,' đang tạo dáng');
  if(offline){
   room.innerHTML='<div class="offlineCard"><strong>Thành tích của bạn</strong></div><div class="statTiles">'+[['Trận thắng',user.wins],['Món đã bán',user.sales.pizza+user.sales.tea+(user.sales.cake||0)],['Thoát mê cung',user.exits]].map(([label,n])=>'<span><b>'+fmt(n||0)+'</b>'+label+'</span>').join('')+'</div>';
  }else{
   const maxSeats=connection?.race?.seats||4;
   const label=connection?'<button data-act="invite" class="code">'+connection.code+' '+ic('copy')+'</button>':'Chơi chung';
   const body='<div class="party-title">'+label+'<b>'+members.length+'/'+maxSeats+'</b></div>'+playerRows()+'<div class="actions">'+(connection?
   act('invite',ic('copy')+' Mời bạn','blue')+act('leave',ic('door')+' Rời phòng'):
   act('join',ic('door')+' Nhập mã phòng','blue joinCode'))+'</div>';
   const looks=members.map(p=>p.id+':'+p.hero+':'+p.look).join('|')+'@'+me();
   if(room.dataset.looks!==looks){
    $('#stage').classList.toggle('groupStage',members.length>1);
    avatar.group(members,me());
    $('#hero').setAttribute('aria-label',members.length>1?'Trong phòng · '+members.map(p=>p.name).join(', '):'Mở tủ đồ')
   }
   if(room.dataset.body!==body||room.dataset.looks!==looks){
    room.innerHTML=body;room.dataset.body=body;room.dataset.looks=looks;groupFaces(room,members)
   }
  }
  const create=!offline&&!connection,play=$('#play');
  if(!$('#map').children.length)$('#map').innerHTML='<span><strong>Chơi ngay</strong><small>Chọn trò chơi</small></span>'+ic('swap');
  $('#map').hidden=!!connection&&owner();
  play.hidden=offline;
  const linked=members.find(p=>p.id===0)?.activity;
  const action=create?'create':owner()?'modes':linked?'follow':'wait';
  if(play.dataset.act!==action){
   play.dataset.act=action;play.innerHTML=ic(create?'plus':'users')+(create?'TẠO PHÒNG':owner()?'CHỌN TRÒ':'CHỜ CHỦ PHÒNG')
  }
  if(action==='follow')play.textContent=linked.kind==='caro'?'VÀO CARO':'VÀO BẾP';
  play.disabled=action==='wait'||busy;
 }
 function refresh(){user.look[51]=petStage(user.xp);drawHeader();drawStage();showMenu();$('#party').dataset.body='';party();save()}
 function close(){modal.close();mode='';if(paused){paused=false;match.pauseGame(false)}}
 function panel(title,body,kind='',wide=false){
  mode=kind;modal.className=wide?'wide':'';
  modal.innerHTML='<div class="modal-head"><h2>'+title+'</h2>'+([ 'result' ].includes(kind)?'':act('close',ic('close'),'exit').replace('<button','<button aria-label="Đóng"'))+'</div><div class="body">'+body+'</div>';
  if(!modal.open)modal.showModal();modal.scrollTop=0;modal.querySelector('.body').scrollTop=0;
  drawFaces(modal,{[user.hero]:user.look});
 }
 function characters(){
  panel('Nhân vật của bạn','<div class="myCharacter"><canvas width="360" height="370" id="myAvatar"></canvas><div><h3>'+esc(playerName())+'</h3><p>'+genders[user.hero]+' · Chibi cấp '+rank(user)+'</p><small>Đổi diện mạo trong Tủ đồ.</small></div></div>'+progress(user)+act('dress',ic('edit')+' Phối đồ','yellow primary')+act('profile','Sửa tên và xem hồ sơ','light primary'),'characters');
  drawHero($('#myAvatar'),user.hero,user.look)
 }
 async function openEditor(section='closet'){
  try{
   const {dressing}=await import('./doll.js?v=f5ec3b22d9bd');
   dressing({section,quests,user,refresh,panel,close,toast,tone})
  }catch{toast('Chưa mở được tủ đồ. Hãy thử lại nhé.')}
 }
 const gunModNames=[['scope','🎯 Kính ngắm Holo'],['muzzle','✨ Nòng năng lượng'],['laser','🔴 Tia laser'],['charm','💎 Móc pha lê Blink']];
 function guns(){
  const h=user.hero,u=user.gun[h],g=gunStats(u),values=[g.reload.toFixed(2)+' s', (1/g.delay).toFixed(1)+' viên/s',g.mag+' viên'];
  const mods=user.gunMods||{scope:true,muzzle:true,laser:true,charm:true};
  panel('Kho súng 3 Anh Em','<div class="money">'+ic('coin')+fmt(user.coins)+'</div><div class="gunhead"><span>'+item(2)+'</span><div><h3>'+gunNames[h]+'</h3><p>'+esc(names[h])+' · Cấp '+(1+u.reduce((a,b)=>a+b,0))+'</p></div></div><p class="note">Mỗi viên trúng đích gây 2 HP sát thương.</p>'+act('toggleGun',user.armed===false?'Cầm súng ở sảnh':'Cất súng ở sảnh','blue primary')+'<div class="gunMods">'+gunModNames.map(([k,label],idx)=>act('gunMod',label+(mods[k]?' ✓':''),mods[k]?'yellow':'light',idx)).join('')+'</div><div class="stack">'+['Thời gian nạp','Tốc độ bắn','Băng đạn'].map((s,i)=>'<div class="row"><div><b>'+s+' · '+values[i]+'</b><progress max="5" value="'+(1+u[i])+'"></progress></div>'+act('upgrade',u[i]===4?'Tối đa':ic('coin')+(u[i]+1)*300+' '+ic('plus'),'yellow',i,u[i]===4)+'</div>').join('')+'</div><p class="note">Nâng súng và gắn phụ kiện 3D đẹp mắt cho nhân vật của bạn.</p>','guns')
 }
 function quests(){
  resetMissions();panel('Nhiệm vụ hôm nay',progress(user)+(user.lastRewards?.length?act('lastPrizes',ic('star')+' Xem quà vừa mở','blue primary'):'')+'<div class="stack">'+missions.map(([k,title,count,coins,gems],i)=>'<div class="row"><div>'+(k==='upgrade'&&user.daily.master?'Đấu với súng tối đa':title)+'<small>'+ic('coin')+coins+' '+ic('gem')+gems+'</small></div>'+act('reward',user.daily.claimed.includes(k)?'Đã nhận':user.daily[k]>=count?'Nhận':user.daily[k]+'/'+count,'yellow',i,user.daily.claimed.includes(k)||user.daily[k]<count)+'</div>').join('')+'</div><p class="note">Nhiệm vụ làm mới mỗi ngày. Đổi kim cương lấy vàng trong ví.</p>','quests')
 }
 function wallet(){panel('Tạp hóa 3 Anh Em','<div class="balance">'+ic('coin')+fmt(user.coins)+ic('gem')+fmt(user.gems)+'</div><p>Nhận vàng sau mỗi trận và kiếm thêm kim cương từ nhiệm vụ hằng ngày.</p>'+act('store',ic('bag')+' Cửa hàng trang phục','yellow primary')+act('exchange',ic('gem')+'10 đổi lấy 300 vàng','yellow primary','',user.gems<10)+act('quests','Xem nhiệm vụ','blue primary'),'wallet')}
 function profile(){
  panel('Hồ sơ xạ thủ','<div class="identity">'+face(user.hero)+'<div><h3>'+esc(names[user.hero])+'</h3>Cấp '+level()+' · '+(user.xp%100)+'/100 XP</div></div><label>Tên hiển thị<input id="nickname" value="'+esc(playerName())+'" maxlength="14" autocomplete="off"></label><div class="summary"><span>Trận đấu<b>'+user.rounds+'</b></span><span>Hạ gục<b>'+user.kills+'</b></span><span>Thắng<b>'+user.wins+'</b></span></div>'+act('rename','Lưu tên','yellow primary'),'profile')
 }
 function settings(){
  preferences({user,act,panel,modal,save,tone,mix:()=>{if(audio)mixer(audio,user)}})
 }
 function help(){panel('Cách chơi','<div class="guide"><p><b>Bom Hoa</b> · Di chuyển bằng cần trái hoặc WASD. Chạm bom hoặc nhấn cách rồi chạy ra khỏi đường nổ.</p><p><b>Kiếm vàng</b> · Hoàn thành trận, phục vụ khách rồi nhặt tiền hoặc thoát mê cung. Vào Nhiệm vụ để nhận thêm quà.</p><p><b>Bắn súng</b> · Kéo bên '+(user.leftHand?'phải':'trái')+' để đi, vuốt bên '+(user.leftHand?'trái':'phải')+' để ngắm. Giữ nút đỏ để bắn.</p><p><b>Bếp</b> · Chạm để lấy và đặt đồ.</p><p><b>Mê cung</b> · Tìm cổng xanh.</p><p><b>Caro</b> · Chạm 2 lần cùng ô để đánh.</p></div>'+act('revisit','Xem giới thiệu','yellow primary'),'help')}
 function switchGunButton(){
  const lite=arena.arcadeMode(user);
  return act('gunView',lite?'Pixel → 3D':'3D → Pixel','light gunView')
 }
 function maps({miniMap,preparePixel}){
  panel('Chọn bản đồ','<div class="arenaGrid">'+arenaNames.map((s,i)=>act('arena',miniMap(i)+'<span>'+s+(map===i?ic('check'):'')+'</span>',map===i?'chosen':'',i,!owner())).join('')+'</div>'+(!owner()?'<p class="note">Chủ phòng chọn bản đồ.</p>':'<div class="mapActions">'+(!connection?act('practice','Luyện tập','blue primary'):'')+act('shoot','Bắt đầu · '+arenaNames[map],'yellow primary')+'</div>'),'map',true);
  modal.querySelector('.exit').insertAdjacentHTML('beforebegin',switchGunButton());
  const selected=map;
  if(arena.arcadeMode(user))requestAnimationFrame(()=>{
   if(modal.open&&mode==='map'&&map===selected&&arena.arcadeMode(user))preparePixel(selected,user,user.gunMods)
  })
 }

 let booth=null,linkedPhoto=new URL(location.href).searchParams.get('anh')==='1',waitingDish=null;
 async function groupPhoto(dish=user.latestDish,previous){
  if(running||inMaze()||connection?.race)return;
  if(!connection){
   waitingDish=dish;
   panel('Phòng ảnh 3 Anh Em','<div class="bpWelcome"><b>Cùng tạo dáng với bạn bè</b><p>Tối đa 4 người. Ai cũng được chọn biểu cảm, tư thế và món mình làm.</p></div>'+act('makeBooth','Tạo phòng chụp ảnh','yellow primary')+act('joinBooth','Nhập mã phòng','light primary'),'photoWelcome');return
  }
  const code=connection.code;
  try{
   const {enterBooth}=await import('./booth.js?v=f5ec3b22d9bd');
   if(connection?.code!==code||running||inMaze())return;
   booth?.dispose();
   booth=enterBooth({user,room:code,info,people,me,panel,dish,previous,toast,chime,tone,
    nudge:()=>{if(!inflight&&!busy)schedule()},inviteOnline:()=>plaza.pickFriends(),
    shoot:data=>call('snap',data),reopen:settings=>groupPhoto(dish,settings)})
  }catch(e){console.error(e);toast('Không mở được máy ảnh. Thử lại nhé.')}
 }
 const live=arenaLink();
 let pollTimer,inflight,serial=0,lastRound=-1,badSince=0,completed=false;
 async function call(op,extra={}){
  const seat={code:connection?.code,me:me(),token:connection?.token};
  let payload;
  if(op==='join')payload={...info(),op,code:extra.code.trim().toUpperCase()};
  else if(op==='leave')payload={op,...seat};
  else if(op==='sync'&&connection?.inputSync&&running)payload={op,...seat,round:connection.round,arena:map,inputsOnly:true,...extra};
  else if(op==='roomChat')payload={op,...extra};
  else if(op==='plaza')payload={op,name:playerName(),hero:user.hero,...extra};
  else if(op==='pantry')payload={...info(),op,handStyle:wornHands(user),...extra};
  else{
   const photo=booth?.send();
   const active=owner()&&connection?.phase==='lobby'&&(kitchen?.roomInfo()||duels?.roomInfo());
   const activity=active&&!active.full&&!active.locked?{kind:active.kind,code:active.code}:undefined;
   payload={...info(),op,photo,activity,maze:maze?.send(),...seat,...extra}
  }
  const body=payload.frame?.compact?JSON.stringify(payload,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v):JSON.stringify(payload);
  if(payload.inputsOnly){
   const packet=await live.exchange(payload,body);
   if(packet)return packet
  }else if(['finish','leave','reset'].includes(op))live.close();
  const res=await sendRoom({method:'POST',headers:{'Content-Type':'application/json',...roomHeaders(op)},body,signal:AbortSignal.timeout(8500),keepalive:op==='leave'});
  const data=await res.json();if(!res.ok){const err=new Error(data.error);err.status=res.status;throw err}
  // D1 has the last checkpoint, which can be several seconds older than the live stream.
  if(payload.inputsOnly&&live.checkpointing()&&data.phase==='playing'){
   if(payload.me)data.frame=null;
   else for(const p of data.players)p.ctrl=connection?.players.find(q=>q.id===p.id)?.ctrl||p.ctrl
  }
  return data
 }
 function prepareRoomGame(){
  puzzles?.stop();
  if(!$('#duels').hidden)duels.leave();
  booth?.dispose();booth=null;
  kitchen?.hide();close()
 }
 function setRoom(r){
  // Creation and joining issue the seat credential once. Sync sends only the public state.
  if(r.phase!=='playing')live.close();
  if(r.code!==connection?.code)queueMicrotask(()=>plaza.refresh());
  r.receivedAt=performance.now();
  if(r.inputsOnly)r.players=r.players.map(p=>({...connection.players.find(q=>q.id===p.id),...p}));
  connection={...r,token:r.token??connection?.token};
  if(r.race){
   if(inMaze()&&maze&&!maze.racing)closeMaze();
   r.race.received=performance.now();
   if(!inMaze()&&!running){prepareRoomGame();openMaze(r.race.map)}
  }if(!owner())map=r.arena;if(!running&&!kitchen?.active()&&!inMaze())party();
  if(!owner()&&r.phase==='playing'&&lastRound!==r.round){
   lastRound=r.round;launch(r.players,r.frame?.boom,r.frame?.seed);
  }
  if(!owner()&&r.frame&&running){match.receiveFrame(r.frame)}
  if(r.phase==='lobby'&&running){match?.stopGame();goHome();toast('Chủ phòng đã trở về sảnh.')}
  if(mode==='invite')updateInvite();
  if(booth?.active())booth.refresh(r.players,r.shot);
 }
 function schedule(delay=0){clearTimeout(pollTimer);if(connection)pollTimer=setTimeout(sync,delay)}
 async function sync(){
  if(busy||!connection)return;
  const id=serial,playing=running&&connection.phase==='playing',finish=owner()&&completed;
  const payload=playing?(owner()?{frame:match.gameFrame(connection.frameDelta===true)}:{ctrl:match.localInput()}):{};
  if(finish){payload.frame=stats;payload.round=connection.round}
  const stamp=performance.now();
  try{
   inflight=call(finish?'finish':'sync',payload);const r=await inflight;if(serial!==id)return;
   if(!owner()&&r.phase==='playing'&&lastRound!==r.round){
    if(r.frame?.boom)await loadBloom();else await loadArena();
    if(id!==serial)return
   }
   if(finish)completed=false;
   badSince=0;setRoom(r)
  }catch(e){
   if(serial!==id)return;
   badSince||=Date.now();
   if(e.status===404||e.status===403||Date.now()-badSince>20000){dropRoom();toast('Đã mất kết nối với phòng.');return}
   toast('Đang kết nối lại…')
  }finally{inflight=null;if(!busy&&serial===id)schedule(badSince?1500:document.hidden&&!running?12000:running?Math.max(10,(live.connected()?85:155)-(performance.now()-stamp)):booth?.active()?380:inMaze()?Math.max(26,(connection?.race?125:350)-(performance.now()-stamp)):kitchen?.active()?6500:1700)}
 }
 function releasePreviousRoom(){
  // call() captures the old seat before we install the new one.
  if(connection)call('leave').catch(()=>toast('Phòng cũ sẽ tự đóng sau khi hết thời gian chờ.'));
  if(!$('#duels').hidden)duels.leave();
  if(!$('#diffGame').hidden)puzzles?.back();
  if(connection||running||inMaze()||kitchen?.active())dropRoom()
 }
 async function perform(op,extra={},forPhoto=false){
  if(busy)return;busy=true;clearTimeout(pollTimer);party();
  try{
   if(inflight)await inflight.catch(()=>{});
   if(!connection&&!['create','join'].includes(op))return;
   if(op==='leave'){try{await call('leave')}finally{dropRoom()}return}
   if(op==='join'&&connection?.code===extra.code){close();toast('Bạn đang ở phòng này.');return}
   if(op==='join'&&kitchen?.pending()){toast('Đợi bếp lưu xong nhé…');return}
   const r=await call(op,extra);
   if(op==='join')releasePreviousRoom();
   close();setRoom(r);
   if(op==='create'&&!r.race){if(forPhoto)groupPhoto(waitingDish);else if(!extra.silent)invite()}
   if(op==='join'){
    if(!r.race&&(forPhoto||linkedPhoto))groupPhoto(waitingDish||user.latestDish);
    else if(r.race||linkedMaze||!linkedKitchen&&r.players.some(p=>p.maze))openMaze();
    else if(linkedKitchen||r.players.some(p=>p.cafe))openKitchen();
    linkedKitchen=false;linkedMaze=false;linkedPhoto=false;waitingDish=null
    toast('Đã vào phòng '+r.code)
   }
   if(op==='start'){lastRound=r.round;launch(r.players,extra.boom,extra.seed)}
   if(op==='reset')goHome()
  }catch(e){if(e.status===404&&connection&&op!=='join')dropRoom();toast(e.status?e.message:'Kết nối chưa ổn định. Hãy thử lại.')}
  finally{busy=false;party();schedule()}
 }
 function dropRoom(){
  live.close();
  serial++;clearTimeout(pollTimer);connection=null;plaza.refresh();lastRound=-1;badSince=0;completed=false;match?.stopGame();goHome()
 }
 function goHome(){closeMaze();kitchen?.hide();running=false;stats=null;close();$('#battle').hidden=true;$('#lobby').hidden=false;refresh()}
 function join(code=''){
  panel('Vào phòng','<label>Mã phòng<input id="roomcode" maxlength="6" placeholder="Nhập 6 ký tự" autocomplete="off" value="'+esc(code)+'"></label>'+act('enter','Vào phòng','yellow primary'),'join');$('#roomcode').focus()
 }
 const invitation=()=>location.origin+location.pathname+'?phong='+connection.code+(kitchen?.active()?'&bep=1':inMaze()?'&maze=1':'');
 function invite(){
  if(!connection){perform('create');return}
  panel('Mời bạn chơi 3 Anh Em',(connection.race?'<p>Phòng đua có '+connection.race.seats+' chỗ. Mời đủ bạn rồi cùng bấm Sẵn sàng.</p>':'<p>Gửi mã hoặc liên kết đến tối đa 3 người bạn.</p>')+act('copycode',connection.code+ic('copy'),'bigcode')+'<div data-invite-list></div><div id="inviteSlots"></div><input readonly aria-label="Liên kết mời" id="inviteURL" value="'+esc(invitation())+'">'+act('shareRoom',ic('users')+' Chia sẻ lời mời','blue primary')+act('copylink',ic('copy')+' Sao chép liên kết','light primary')+(!inMaze()&&!running?act('groupPhoto','Chụp ảnh nhóm','yellow primary'):'')+act('close',kitchen?.active()?'Về bếp':inMaze()?'Về mê cung':'Về sảnh','light primary'),'invite');updateInvite();plaza.showFriends();$('#inviteURL').onclick=e=>e.target.select()
 }
 function updateInvite(){
  const el=$('#inviteSlots');if(!el)return;
  const body=playerRows();if(body!==el.dataset.rows){el.innerHTML=body;el.dataset.rows=body}groupFaces(el,people());
 }
 async function copy(s){
  try{await navigator.clipboard.writeText(s);toast('Đã sao chép!')}
  catch{
   const t=document.createElement('input');modal.append(t);t.value=s;t.select();
   const ok=document.execCommand('copy');t.remove();
   toast(ok?'Đã sao chép!':'Chọn và sao chép nội dung bên dưới.')
  }
 }
 function leave(){
  if(connection)panel('Rời phòng?',(owner()?'Phòng sẽ đóng với tất cả người chơi.':'Bạn có thể vào lại khi phòng đang chờ.')+act('confirmLeave','Rời phòng','yellow primary')+act('close','Ở lại','light primary'),'leave')
 }
 function launch(members,boom=0,seed,practice=false){
  closeMaze();prepareRoomGame();running=true;completed=false;$('#lobby').hidden=true;$('#battle').hidden=false;stats=null;
  match=boom?bloom.bloomGame():arena;
  if(boom){
   match.startGame({members,me:me(),map:boom-1,seed,owner:owner(),getPlayers:people,tone,end:bloomResults});return
  }
  arena.startGame({practice,onFallback(){
   user.gunView='arcade';save();if(mode==='pause')pause();toast('Máy không hỗ trợ 3D. Đã chuyển sang Pixel.')
  },audio:()=>audio,members,arena:map,me:me(),owner:owner(),getPlayers:people,lastSync:()=>connection?.receivedAt,user,tone,end:practice?frame=>{
   running=false;panel('Luyện tập','<p>Hạ '+frame.p.find(p=>p.id===me()).k+' mục tiêu · Không tính điểm</p>'+act('home','Về sảnh','yellow primary'),'result')
  }:results})
 }
 function bloomResults(frame){
  if(stats||!running)return;
  stats=frame;completed=owner()&&!!connection;running=false;
  const xp=frame.winner===me()?35:frame.winner<0?20:12;
  const coins=xp*4;
  resetMissions();user.rounds++;user.xp+=xp;user.coins+=coins;
  earn({play:1});save();chime();
  const won=frame.winner===me(),title=frame.winner<0?'Hòa!':won?'Bạn thắng!':'Hết trận';
  panel(title,'<p>+'+coins+' vàng · +'+xp+' XP</p><div class="summary">'+frame.p.map(p=>'<span>'+esc(people().find(q=>q.id===p.id)?.name||'Máy '+p.id)+'<b>'+p.hp+' ♥</b></span>').join('')+'</div>'+act('home','Về sảnh','yellow primary'),'result');
  if(connection&&!inflight)schedule()
 }
 function results(frame){
  if(stats||!running)return;stats=frame;completed=owner()&&!!connection;running=false;resetMissions();
  const sorted=[...frame.p].sort((a,b)=>b.k-a.k||a.d-b.d),self=sorted.find(p=>p.id===me());if(!self){dropRoom();return}
  const {win}=matchReward(user,sorted,self,!!connection&&sorted.some(p=>p.id!==me()&&!p.bot)),bonus=win?100:0,xp=60+5*self.k+bonus*.25,reward=140+self.k*30+bonus;
  user.rounds++;user.kills+=self.k;earn({play:1,kills:self.k});user.xp+=xp;user.coins+=reward;save();chime();
  panel(win?'Chiến thắng!':'Kết quả trận đấu','<div class="summary"><span>Hạ gục<b>'+self.k+'</b></span><span>Vàng<b>+'+reward+'</b></span><span>XP<b>+'+xp+'</b></span></div><div class="stack">'+sorted.map((p,i)=>'<div class="row">'+(i+1)+'. '+face(p.hero)+'<b>'+esc(p.name)+'</b><span>'+p.k+' hạ gục · '+p.d+' lần bị hạ</span></div>').join('')+'</div>'+act('home','Về sảnh','yellow primary'),'result');
  if(connection&&!inflight)schedule()
 }
 function pause(){
  if(!running)return;
  paused=owner()&&(!connection||people().length===1);if(paused)match.pauseGame(true);
  panel(paused?'Tạm dừng':'Trận đang diễn ra',(paused?'':'<p>Trận online vẫn tiếp tục khi mở bảng này.</p>')+act('close','Tiếp tục','yellow primary')+($('#bloomBoard')?act('bloomHelp','Cách chơi Bom Hoa','light primary'):switchGunButton())+act('sound',ic(user.sound?'sound':'mute')+(user.sound?'Tắt âm thanh':'Bật âm thanh'),'blue primary')+act('quit',connection?'Rời phòng':'Thoát trận','light primary'),'pause')
 }
 function home(){if(connection&&owner()){if(completed||inflight&&connection.phase==='playing'){toast('Đang lưu kết quả…');return}perform('reset')}else goHome()}
 function spend(price,callback){if(user.coins<price){toast('Chưa đủ vàng. Hãy chơi thêm hoặc đổi kim cương trong ví.');return}user.coins-=price;callback();save();chime();drawHeader();showMenu()}
 let bloomPage=0,bloomSeed;
 function selectBloom(){
  panel('Bom Hoa · '+(people().length>1?people().length+' người':'Đấu với máy'),bloom.mapMenu(act,bloomPage)+
   '<div class="bloomTools">'+act('bloomShuffle','Đảo vị trí')+act('bloomHelp','Cách chơi')+(!connection&&!offline?act('create','Tạo phòng','blue'):'')+'</div>','bloom');
  modal.classList.add('bloomChoice');bloom.drawPreviews(modal,bloomSeed)
 }
 function modePicker(){
  const card=(a,icon,label,note)=>act(a,icon+'<span>'+label+'<small>'+note+'</small></span>','light');
  panel('Chọn trò chơi','<div class="miniChoices modesGrid">'+
   card('bloom','<i class="xoboard">✹</i>','Bom Hoa',bloomMapCount+' bản đồ')+
   card('kitchen',symbol('cook'),'Bếp','Mở quán · Tự do')+
   card('maze',mazeIcon,'Mê cung','Khám phá · Đua')+
   card('map',symbol('aim'),'Đấu súng',arenaNames.length+' bản đồ · Pixel / 3D')+
   card('caro','<i class="xoboard">✕○</i>','Cờ caro','Phòng 1 đấu 1')+
   card('diff',diffIcon,'Tìm điểm khác','Chơi đơn')+
   card('colorFind',colorIcon,'Tìm màu','Chơi đơn')+card('groupPhoto',symbol('pose'),'Ảnh nhóm','Cùng tạo dáng')+'</div>','modes',true)
 }
 const handlers={...cloud.actions,
  groupPhoto:()=>groupPhoto(),makeBooth:()=>perform('create',{},true),joinBooth(){join();mode='joinPhoto'},
  modes:modePicker,
  follow(){
   const link=people().find(p=>p.id===0)?.activity;
   if(link&&!owner())joinInvitation(link.code,link.kind)
  },
  bloom:()=>openMode(loadBloom,g=>{
   if(!owner()){toast('Chủ phòng chọn bản đồ để bắt đầu.');return}
   bloomSeed=g.newSeed();selectBloom()
  }),
  bloomSet(n){bloomPage=n;selectBloom()},
  bloomShuffle(){bloomSeed=bloom.newSeed();bloom.drawPreviews(modal,bloomSeed)},
  bloomHelp(){panel('Cách chơi Bom Hoa',bloom.guide()+act('bloomBack','Quay lại','blue primary'), 'bloomHelp')},
  bloomBack(){if(running)pause();else selectBloom()},
  bloomStart(i){
   if(!owner()||busy||running||!bloom||i<0||i>=bloomMapCount)return;
   if(connection)perform('start',{boom:i+1,seed:bloomSeed});else launch(people(),i+1,bloomSeed)
  },
  ranks:()=>openMode(loadDuels,g=>g.rank()),caro:()=>openCaro(),diff:()=>playPuzzle(false),colorFind:()=>playPuzzle(true),kitchen(){if(!running&&!busy)openKitchen()},
  maze(){if(!running&&!busy)mapsGarden()},
  setSeats(n){seats=n;for(const b of modal.querySelectorAll('[data-act=setSeats]'))b.classList.toggle('picked',+b.dataset.id===n);modal.querySelector('[data-act=duel]').textContent='Đua '+n+' người'},
  raceMenu(){mapsGarden(true)},
  gardenSelect(i){
   selectedGarden=i;
   for(const b of modal.querySelectorAll('.gardenChoice')){
    const on=Number(b.dataset.id)===i;
    b.classList.toggle('selected',on);
    if(on)modal.querySelector('[data-act=enterGarden]').textContent='Vào '+b.querySelector('b').textContent
   }
  },
  enterGarden(){close();openMaze(selectedGarden)},
  duel(){
   if(connection&&!owner()){toast('Chủ phòng chọn màn đua nhé.');return}
   perform(connection?'duel':'create',{duel:3,seats})
  },
  profile,characters,store:()=>openEditor('store'),dress:()=>openEditor(),pets:()=>openEditor('pets'),poses:()=>openEditor('poses'),guns,quests,wallet,gems:wallet,help,settings,map:()=>openMode(loadArena,maps),close,invite,leave,pause,reload:()=>arena?.reload(),boost:()=>arena?.boost(),home,
  lastPrizes(){showPrizes(user.lastRewards)},
  revisit(){close();openMode(()=>import('./tour.js?v=f5ec3b22d9bd'),m=>m.tour(tone))},
  toggleGun(){user.armed=!user.armed;refresh();guns()},
  gunMod(i){const k=gunModNames[i]?.[0];if(!k)return;user.gunMods??={scope:true,muzzle:true,laser:true,charm:true};user.gunMods[k]=!user.gunMods[k];save();guns()},
  upgrade(i){const u=user.gun[user.hero];if(u[i]>=4)return;spend((u[i]+1)*300,()=>{u[i]++;earn({upgrade:1});guns()})},
  exchange(){if(user.gems<10)return;user.gems-=10;user.coins+=300;refresh();wallet();chime()},
  reward(i){const [k,,n,c,g]=missions[i];if(user.daily[k]<n||user.daily.claimed.includes(k))return;user.coins+=c;user.gems+=g;user.daily.claimed.push(k);refresh();quests();chime()},
  rename(){let s=$('#nickname').value.trim().replace(/[<>]/g,'');if(!s){toast('Nhập tên xạ thủ của bạn.');return}user.name=s;user.followName=false;names[user.hero]=s;close();refresh()},
  sound(){user.sound=!user.sound;if(audio)mixer(audio,user);if(user.sound)tone();drawHeader();save();if(mode==='settings')settings();if(mode==='pause')pause()},
  graphics(i){user.graphics=['auto','speed','detail'][i]||'auto';document.body.dataset.graphics=user.graphics;save();settings()},
  leftHand(){user.leftHand=!user.leftHand;controlsLayout(user);save();settings()},
  mazeGuide(){user.mazeGuide=!user.mazeGuide;save();settings()},
  largeTouch(){user.largeTouch=user.largeTouch===false;document.body.classList.toggle('largeTouch',user.largeTouch);save();settings()},
  assist(){user.assist=!user.assist;save();settings()},
  chooseView(i){user.gunView=i?'3d':'arcade';save();settings()},
  colorAssist(){user.colorAssist=!user.colorAssist;save();settings()},
  gunView(){
   user.gunView=arena.arcadeMode(user)?'3d':'arcade';save();
   if(running&&match===arena){arena.switchView();pause()}
   else maps(arena)
  },
  arena(i){if(!owner())return;map=i;maps(arena);if(connection&&!inflight)schedule()},
  create:()=>perform('create'),join:()=>join(),enter:()=>perform('join',{code:$('#roomcode').value.trim().toUpperCase()},mode==='joinPhoto'),
  shareRoom:()=>shareRoom(invitation(),copy),copycode:()=>copy(connection.code),copylink:()=>copy(invitation()),
  practice(){if(!connection&&!running&&!busy){launch(people(),0,null,true);toast('Luyện tập · Bia di chuyển không bắn lại')}},
  confirmLeave:()=>perform('leave'),shoot:()=>openMode(loadArena,()=>{
   if(!owner()||running||busy)return;
   if(connection)perform('start');else launch(people())
  }),
  quit(){if(connection)leave();else{match?.stopGame();goHome()}}
 };
 document.addEventListener('click',e=>{
  if(e.target===modal&&mode!=='result'&&(!e.target.closest('.body'))){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();return}
  const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
  if(offline&&['invite','create','join','groupPhoto','duel','joinBooth','makeBooth'].includes(b.dataset.act)){toast('Tính năng này cần bản online.');return}
  const a=b.dataset.act;if(a!=='sound'||!user.sound)tone();handlers[a]?.(Number(b.dataset.id))
 });
 modal.addEventListener('cancel',e=>{e.preventDefault();if(mode!=='result')close()});
 document.addEventListener('keydown',e=>{
  if($('#friendPicker')?.open)return;
  if(e.key==='Enter'&&e.target.tagName==='INPUT'){if(mode==='join'||mode==='joinPhoto')handlers.enter();if(mode==='profile')handlers.rename();}
  if(e.key==='Escape'&&!modal.open&&!$('#duels').hidden){duels.back();return}
  if(e.key==='Escape'&&!modal.open&&!$('#kitchen').hidden){kitchen.back();return}
  if(e.key==='Escape'&&!modal.open&&!$('#diffGame').hidden){puzzles?.back();return}
  if(e.key==='Escape'&&running&&!modal.open){e.preventDefault();pause()}
 });
 window.addEventListener('pagehide',()=>{if(connection)call('leave').catch(()=>{})});
 document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=ic(el.dataset.icon));
 let assetsReady=false;
 artLoaded.then(([,result])=>{
  assetsReady=result.status==='fulfilled';
  if(assetsReady&&!$('#lobby').hidden)showMenu()
 });
 const {stage,portrait3d}=await import('./doll.js?v=f5ec3b22d9bd');
 registerPortrait(portrait3d);
 const heroCanvas=$('#hero canvas'),avatar=stage(heroCanvas);
 let stageLook='';
 const stageSize=new ResizeObserver(()=>{if(heroCanvas.clientWidth)avatar.resize()});
 stageSize.observe(heroCanvas);
 for(const k of ['pet','pose'])$('#hobbies [data-act='+k+'s]').insertAdjacentHTML('afterbegin',symbol(k));
 $('#lobby').hidden=false;
 refresh();
 function currentRoom(){
  const room=kitchen?.roomInfo()||duels?.roomInfo();
  if(room)return room;
  if(!connection)return null;
  const kind=booth?.active()?'photo':inMaze()||connection.race?'maze':'arena';
  return {kind,code:connection.code,full:people().length>=(connection.race?.seats||4),locked:connection.phase!=='lobby'||!!connection.race?.start}
 }
 function joinInvitation(code,kind='arena'){
  if(!/^[A-Z0-9]{6}$/.test(code)||busy)return;
  if(currentRoom()?.code===code){
   if(kind==='photo'&&!booth?.active())return groupPhoto();
   if(kind==='maze'&&!inMaze())return openMaze();
   toast('Bạn đang ở phòng này.');return
  }
  const switchRoom=async()=>{
   if(busy)return;
   close();
   if(kind==='caro'||kind==='kitchen'){
    if(kitchen?.pending()){toast('Đợi bếp lưu xong nhé…');return}
    busy=true;clearTimeout(pollTimer);
    try{
     if(inflight)await inflight.catch(()=>{});
     const enter=kind==='caro'?await (await loadDuels()).reserve(code):await (await loadKitchen()).reserve(code);
     releasePreviousRoom();
     await enter()
    }catch(e){toast(e.status?e.message:'Chưa vào được phòng. Thử lại nhé.')}
    finally{busy=false;party();schedule()}
    return
   }
   linkedMaze=kind==='maze';linkedPhoto=kind==='photo';linkedKitchen=false;
   try{await perform('join',{code},linkedPhoto)}
   finally{linkedMaze=false;linkedPhoto=false}
  };
  if(!connection&&!$('#lobby').hidden)return switchRoom();
  panel('Chuyển sang phòng '+code+'?',(connection&&owner()?'Rời phòng sẽ đóng phòng bạn đang làm chủ.':'Bạn sẽ rời trò đang chơi.')+
   '<button type="button" class="yellow primary" id="confirmSwitch">Chuyển phòng</button>'+act('close','Ở lại','light primary'),'switchRoom');
  $('#confirmSwitch').onclick=switchRoom
 }
 const plaza=bootPlaza({
  offline,call,info,currentRoom,copy,session:()=>roomHeaders("roomChat")["X-Game-Session"],
  joinRoom:joinInvitation,inviteRoom:()=>perform('create',{silent:true}),
  toast,tone,chime,esc
 });
 const query=new URL(location.href).searchParams;
 const invitationDuel=query.get('dau');
 let linkedMaze=query.get('maze')==='1';
 let linkedKitchen=query.get('bep')==='1';
 const linked=query.get('phong');
 const invitedKitchen=query.get('bep');
 if(invitationDuel||linked||invitedKitchen?.length===6)history.replaceState(null,'',location.pathname);
 if(firstVisit&&!modal.open)openMode(()=>import('./tour.js?v=f5ec3b22d9bd'),m=>m.tour(tone));
 if(invitationDuel&&!offline)openCaro(invitationDuel.slice(0,6));
 if(linked)join(linked.slice(0,6));
 if(invitedKitchen?.length===6&&!modal.open)openKitchen(invitedKitchen);
}

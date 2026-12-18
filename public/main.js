import {setup3D,update3D} from './view.js';
import {roomTalk} from './talk.js';
import {initCloset,levelOf,tierLevels,milestones} from './closet.js';
import {studio} from './studio.js';
import {bindings, keyLabel, settingsDefaults, powers, petIcon, initialRules, sky, decorate} from './cloud.js';
import {bootKitchen,kitchenButton} from './kitchen.js';
import {matchReward,foods} from './recipes.js';
import {names,defaults,colors,categories,outfits,ic,item,face,artLoaded,sprite,drawFaces,drawHero} from './art.js';
import {startGame,localInput,receiveFrame,gameFrame,stopGame,pauseGame,reload,dash,burst,gunStats,arenaNames} from './play.js';
import {createFreshUser,getActiveSession,setActiveSession,loadAccountData,saveAccountData,registerAccount,loginAccount,listAccounts} from './account.js';
const $=s=>document.querySelector(s),modal=$('#modal');
const today=()=>new Date().toLocaleDateString('sv');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let activeAccount=getActiveSession(localStorage);
let saved=activeAccount?loadAccountData(localStorage,activeAccount):null;
const user=createFreshUser('Tân Binh',0,reducedMotion);
function applyUserData(next){
 const {look:_ignored,...rest}=next||{};
 const fresh=createFreshUser(rest.name||'Tân Binh',rest.hero||0,reducedMotion);
 Object.keys(user).forEach(k=>{if(k!=='look'&&k!=='styles')delete user[k]});
 Object.assign(user,fresh,rest);
 user.keys={...bindings,...user.keys};
 user.rules={...initialRules,...user.rules};
 user.pov??='3rd';
 user.missionsDone??=0;
 initCloset(user,names.length);
 for(const i of names.keys())names[i]=cleanName(user.heroNames?.[i]||'')||defaults[i];
 user.heroNames=names;
 user.followName??=user.name==='Tân Binh';
}
const cleanName=s=>String(s).trim().replace(/[<>]/g,'').slice(0,14);
applyUserData(saved);
Object.defineProperty(user,'look',{
 get(){return user.styles[user.hero]},
 set(value){user.styles[user.hero]=value}
});
sky();
const playerName=()=>user.followName?names[user.hero]:user.name;
function resetMissions(){if(user.daily?.date!==today())user.daily={date:today(),play:0,kills:0,upgrade:0,served:0,claimed:[]};user.daily.served??=0}
function save(){try{if(activeAccount)saveAccountData(localStorage,activeAccount,user)}catch{toast('Không thể lưu tiến độ trên thiết bị này.')}}
const level=()=>levelOf(user);
function giveXP(amount){
 const past=level();user.xp+=amount;
 if(level()===past)return '';
 const msg='Cấp '+level()+'! '+milestones.slice(past,level()).join(' • ');
 toast(msg);return msg
}
const fmt=x=>x.toLocaleString('en-US'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const act=(a,label,cls='light',i='',off=false)=>'<button class="'+cls+'" data-act="'+a+'" data-id="'+i+'" '+(off?'disabled':'')+'>'+label+'</button>';
let toastTimer;
function toast(s){const el=$('#toast');el.textContent=s;el.showPopover?.();el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.classList.remove("show");el.hidePopover?.()},3000)}
let audio;
function tone(f=580,len=.065,end=820,gain=.045,type='sine'){
 if(!user.sound)return;try{audio??=new AudioContext;audio.resume();const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);o.type=type;v.gain.setValueAtTime(gain*user.volume/100,t);v.gain.linearRampToValueAtTime(0,t+len);o.connect(v);v.connect(audio.destination);o.start();o.stop(t+len)}catch{}
}
function chime(){tone(550,.12,650);setTimeout(()=>tone(900,.28,1350),90)}
let map=user.map??3,connection=null,running=false,mode='',category=0,trial=0,paused=false,stats=null,busy=false;
const me=()=>connection?.me??0, owner=()=>me()===0;
const rules=()=>owner()?user.rules:connection.players.find(p=>p.id===0)?.rules||initialRules;
const chat=roomTalk({people:()=>people(),room:()=>connection?.code,me,esc,tone,toast});
const info=()=>({rating:{sum:user.shop?.sum,count:user.shop?.count},messages:chat.send(),rules:rules(),name:playerName(),hero:user.hero,look:user.look,gun:user.gun[user.hero],arena:map});
const people=()=>connection?.players||[{id:0,...info()}];
const gunNames=['Kẹo Nổ','Sấm Xanh','Tia Tím','Rồng Con'];
const missions=[['play','Hoàn thành 1 trận',1,250,5],['kills','Hạ 5 đối thủ',5,400,8],['upgrade','Nâng cấp súng 1 lần',1,200,4],['served','Mời bạn 2 món trong bếp',2,250,5]];
const kitchen=bootKitchen({me,people,playerName,roomCode:()=>connection?.code,user,save,panel,close,toast,chime,tone,esc,onServe:()=>{resetMissions();user.daily.served++;giveXP(15)},onBack:()=>{$('#lobby').hidden=false;refresh()}});
const tools=studio({
 user,panel,close,save,refresh,chime,toast,tone,esc,owner,arenaNames,
 getMatch:()=>({arena:map,rules:rules()}),
 setMatch:choice=>{
  user.map=map=choice.arena;
  user.rules=choice.rules;
  save();close();party();chime();
  if(connection&&!inflight)schedule()
 }
});
function showMenu(){
 resetMissions();
 $('#menu').innerHTML=['Nhân vật','Phụ kiện','Kho súng','Nhiệm vụ'].map((s,i)=>act(['characters','dress','guns','quests'][i],item(i)+s+(i===3&&missions.some(([k,,v])=>user.daily[k]>=v&&!user.daily.claimed.includes(k))?'<i class="badge">!</i>':''),'glass')).join('')+act('kitchen',kitchenButton+'<i id="inCafe" hidden></i>','glass kitchenDoor');
 $('#menu').insertAdjacentHTML('beforeend',act('pets',petIcon(user.look[7]||1)+'Thú cưng','glass petDoor'));
}
function portrait(i,active,a='hero'){return act(a,face(i)+'<i class="tick">'+ic('check')+'</i>','portrait'+(i===active?' chosen':''),i).replace('<button','<button aria-label="'+esc(names[i])+'"')}
function drawHeader(){
 $('#profile').innerHTML=face(user.hero)+'<span class="profile-data"><span>'+esc(playerName())+ic('edit')+'</span><small>Cấp '+level()+'<progress value="'+(user.xp%100)+'" max="100"></progress></small></span>';
 $('[data-act=wallet]').innerHTML=ic('coin')+fmt(user.coins);$('[data-act=gems]').innerHTML=ic('gem')+fmt(user.gems);
 $('#tools [data-act=sound]').innerHTML=ic(user.sound?'sound':'mute');
 drawFaces($('#profile'),{[user.hero]:user.look});
}
function drawStage(){
 $('#heroName').textContent=names[user.hero];$('#heroName').classList.toggle('longName',names[user.hero].length>8);drawHero($('#hero canvas'),user.hero,user.look);
 $('#heroes').innerHTML=names.map((_,i)=>portrait(i,user.hero)).join('');
 drawFaces($('#heroes'),user.styles);
 $('#buddy').innerHTML=petIcon(user.look[7]);
 $('#buddy').hidden=!user.look[7];
 $('#heroName').insertAdjacentHTML('beforeend',ic('edit'));
 $('#stage').style.setProperty('--aura',colors[user.hero]);
}
function playerRows(){
 const list=people();
 return '<div class="slots">'+list.map(p=>'<div class="player">'+face(p.hero)+'<span>'+esc(p.name)+'</span>'+(p.id===me()?'<small>(Bạn)</small>':'')+(p.id===0?ic('crown'):ic('check'))+'</div>').join('')+
 Array.from({length:4-list.length},()=>act('invite',ic('plus')+'Mời bạn','empty')).join('')+'</div>'
}
function party(){
 chat.sync();
 const room=$('#party'), members=people();
 const live=$('#inCafe'),cooks=members.filter(p=>p.cafe&&p.id!==me()).length;
 if(live){live.hidden=!cooks;live.textContent=cooks+' trong bếp'}
 const label=connection?'<button data-act="invite" class="code">'+connection.code+' '+ic('copy')+'</button>':'Phòng đấu';
 const body='<div class="party-title">'+ic('users')+label+'<b>'+members.length+'/4</b></div>'+playerRows()+'<div class="actions">'+(connection?
 act('invite',ic('copy')+' Mời bạn','blue')+act('leave',ic('door')+' Rời phòng'):
 act('create',ic('plus')+' Tạo phòng','blue')+act('join',ic('door')+' Vào phòng'))+'</div>';
 if(room.dataset.body!==body||room.dataset.looks!==JSON.stringify(members.map(p=>p.look))){room.innerHTML=body;room.dataset.body=body;room.dataset.looks=JSON.stringify(members.map(p=>p.look));drawRows(room,members)}
 $('#map').dataset.map=map;
 $('#map').innerHTML='<span><small>'+ic('pin')+arenaNames[map]+'</small><strong>'+(rules().bots===0?'Đấu PvP':'Đấu tự do')+'</strong><em>'+rules().duration+' giây · '+rules().goal+' hạ gục'+(rules().bots===0?' · Không máy':' · '+rules().bots+' máy')+'</em></span>'+ic('swap');
 $('#play').innerHTML=ic('play')+(owner()?'BẮT ĐẦU':'ĐỢI CHỦ PHÒNG');$('#play').disabled=!owner()||busy;
}
function drawRows(root,members){
 root.querySelectorAll('.player').forEach((row,index)=>{
  const p=members[index];
  drawFaces(row,{[p.hero]:p.id===me()?user.look:p.look});
 });
}
function refresh(){drawHeader();drawStage();showMenu();$('#party').dataset.body='';party();save();update3D()}
function close(){modal.close();mode='';if(paused){paused=false;pauseGame(false)}}
function panel(title,body,kind='',wide=false){
 mode=kind;modal.className=wide?'wide':'';
 modal.innerHTML='<div class="modal-head"><h2>'+title+'</h2>'+([ 'result','authRequired' ].includes(kind)?'':act('close',ic('close'),'exit').replace('<button','<button aria-label="Đóng"'))+'</div><div class="body">'+body+'</div>';
 if(!modal.open){modal.showModal();modal.scrollTop=0}
 drawFaces(modal,user.styles);
}
let authTab='register',authHero=0;
function openAuth(tab=authTab,required=false){
 authTab=tab;
 const accounts=listAccounts(localStorage);
 const accList=accounts.length?'<div class="savedAccList"><small>Tài khoản đã lưu trên thiết bị:</small>'+accounts.map(a=>'<div class="savedAccItem"><div><b>'+esc(a.displayName)+'</b> <small>@'+esc(a.username)+' · Cấp '+(1+Math.floor((a.xp||0)/100))+'</small></div>'+act('fillUser','Chọn','light',a.username)+'</div>').join('')+'</div>':'';
 const form=tab==='register'?
  '<div class="authForm"><div class="mini">'+names.map((_,i)=>portrait(i,authHero,'authHero')).join('')+'</div>'+
  '<label>Tên nhân vật hiển thị<input id="authDisplay" maxlength="14" autocomplete="off" placeholder="VD: Bé Mây"></label>'+
  '<label>Tên tài khoản (viết liền, không dấu)<input id="authUser" maxlength="18" autocomplete="username" placeholder="VD: bemay01"></label>'+
  '<label>Mật khẩu (tối thiểu 4 ký tự)<input id="authPass" type="password" maxlength="24" autocomplete="new-password" placeholder="••••"></label>'+
  act('doRegister','Tạo nhân vật & Bắt đầu','yellow primary')+'</div>':
  '<div class="authForm">'+accList+
  '<label>Tên tài khoản<input id="authUser" maxlength="18" autocomplete="username" placeholder="Nhập tên tài khoản"></label>'+
  '<label>Mật khẩu<input id="authPass" type="password" maxlength="24" autocomplete="current-password" placeholder="Nhập mật khẩu"></label>'+
  act('doLogin','Đăng nhập','yellow primary')+'</div>';
 panel('Hóa thân Chibi · Tài khoản',
  '<div class="authTabs">'+act('authTab','Đăng ký mới',tab==='register'?'on':'light',0)+act('authTab','Đăng nhập',tab==='login'?'on':'light',1)+'</div>'+
  form+'<p class="note">Mỗi tài khoản lưu riêng cấp độ, trang phục, súng, thành tích bắn súng PvP và Nhật ký món ăn trên thiết bị này.</p>',
  required?'authRequired':'auth');
 modal.querySelectorAll('[data-act=authHero]').forEach(b=>drawFaces(b,{[+b.dataset.id]:user.styles[+b.dataset.id]}));
}
function choose(h){user.hero=h;refresh();decorate($('#hero'));if(mode==='characters')characters();if(mode==='guns')guns();if(mode==='dress')wardrobe(0,user.look[0])}
function characters(){
 panel('Chọn nhân vật','<div class="choice-grid">'+names.map((name,i)=>act('pick','<canvas width="360" height="370" data-person="'+i+'"></canvas><strong>'+esc(name)+'</strong><small>'+powers[i][0]+'</small><i class="tick">'+ic('check')+'</i>','opt'+(i===user.hero?' chosen':''),i)).join('')+'</div>'+act('ability',ic(powers[user.hero][2])+powers[user.hero][0]+' · '+powers[user.hero][1],'powerDesc')+'<label class="editHero">Tên nhân vật<input autocomplete="off" maxlength="14" id="characterName" value="'+esc(names[user.hero])+'"></label><div class="actions renameActions">'+act('original','Tên mặc định')+act('saveHero',ic('edit')+' Lưu tên','yellow')+'</div>','characters',true);
 modal.querySelectorAll('[data-person]').forEach(c=>drawHero(c,+c.dataset.person,user.styles[c.dataset.person]))
}
function wardrobe(k=category,p=user.look[k]){
 category=k;trial=p;
 const have=user.owned[k],price=[0,250,500,850][p],required=tierLevels[p],can=level()>=required&&have+1>=p;
 let cta=act('equip',user.look[k]===p?'Đang mặc':'Trang bị','yellow primary','',user.look[k]===p),note='Phụ kiện dùng chung cho cả 4 nhân vật.';
 if(p>have){
 note=have+1<p?'Mở “'+outfits[k][p-1]+'” trước để nâng bậc.':level()<required?'Đạt cấp '+required+' để mở. Hoàn thành trận đấu để nhận XP.':'Mở cho cả 4 nhân vật và trang bị ngay.';
 cta=act('buy',ic(can?'coin':'lock')+(can?'Mở với '+price+' xu':'Cần cấp '+required+' · Bậc '+(p-1)),'yellow primary','',!can)
 }
 panel('Phụ kiện','<div class="money">'+act('style',ic('palette')+' Tạo hình','blue')+ic('coin')+fmt(user.coins)+' <b>Cấp '+level()+'</b></div><div class="tabs">'+categories.map((s,i)=>act('tab',s,i===k?'tab on':'tab',i)).join('')+'</div><div class="fitting"><div class="preview"><canvas width="720" height="740" id="model"></canvas><b>'+esc(names[user.hero])+'</b></div><div class="shop"><div class="option-grid">'+outfits[k].map((s,i)=>act('try','<canvas width="208" height="140" data-opt="'+i+'"></canvas><span>'+s+'</span>'+(have<i?'<small>'+ic('lock')+' Bậc '+i+'</small>':user.look[k]===i?'<small class="worn">Đang mặc</small>':'<small>Đã mở</small>'),'opt'+(p===i?' selected':''),i)).join('')+'</div><p class="note">'+note+'</p>'+cta+'</div></div>','dress',true);
 const sample=(i)=>{
  const next=[...user.look];next[k]=i;
  if(k===0)next[8]=0;
  if(k===4)next[9]=0;
  return next
 };drawHero($('#model'),user.hero,sample(p));
 modal.querySelectorAll('[data-opt]').forEach(c=>{
 const i=+c.dataset.opt;const crop=(user.look[20]?[[90,80,514],[149,5,398],[100,253,509],[219,288,290],[130,329,411],[101,490,510],[0,310,350]]:[[98,40,524],[195,0,330],[80,248,560],[230,421,260],[183,429,355],[178,496,365],[0,370,355]])[k];
 c.getContext('2d').drawImage(sprite(user.hero,sample(i)),crop[0],crop[1],crop[2],crop[2]*.67,0,0,208,140)
 });
}
function guns(){
 const h=user.hero,u=user.gun[h],g=gunStats(u),values=[g.damage+' HP', (1/g.delay).toFixed(1)+' viên/s',g.mag+' viên'];
 panel('Kho súng','<div class="money">'+ic('coin')+fmt(user.coins)+'</div><div class="gunhead"><span>'+item(2)+'</span><div><h3>'+gunNames[h]+'</h3><p>'+esc(names[h])+' · Cấp '+(1+u.reduce((a,b)=>a+b,0))+'</p></div></div><div class="mini">'+names.map((_,i)=>portrait(i,h,'pick')).join('')+'</div><div class="stack">'+['Sát thương','Tốc độ bắn','Băng đạn'].map((s,i)=>'<div class="row"><div><b>'+s+' · '+values[i]+'</b><progress max="5" value="'+(1+u[i])+'"></progress></div>'+act('upgrade',u[i]===4?'Tối đa':ic('coin')+(u[i]+1)*300+' '+ic('plus'),'yellow',i,u[i]===4)+'</div>').join('')+'</div><p class="note">Chọn xạ thủ để nâng súng riêng. Mỗi chỉ số có 5 cấp.</p>','guns')
}
function quests(){
 resetMissions();panel('Nhiệm vụ hôm nay','<div class="stack">'+missions.map(([k,title,count,coins,gems],i)=>'<div class="row"><div>'+title+'<small>'+ic('coin')+coins+' '+ic('gem')+gems+'</small></div>'+act('reward',user.daily.claimed.includes(k)?'Đã nhận':user.daily[k]>=count?'Nhận':user.daily[k]+'/'+count,'yellow',i,user.daily.claimed.includes(k)||user.daily[k]<count)+'</div>').join('')+'</div><p class="note">Nhiệm vụ làm mới mỗi ngày. Đổi kim cương lấy xu trong ví.</p>','quests')
}
function wallet(){panel('Ví của bạn','<div class="balance">'+ic('coin')+fmt(user.coins)+ic('gem')+fmt(user.gems)+'</div><p>Nhận xu sau mỗi trận và kiếm thêm kim cương từ nhiệm vụ hằng ngày.</p>'+act('exchange',ic('gem')+'10 đổi lấy 300 xu','yellow primary','',user.gems<10)+act('quests','Xem nhiệm vụ','blue primary'),'wallet')}
function profile(){
 panel('Hồ sơ xạ thủ','<div class="identity">'+face(user.hero)+'<div><h3>'+esc(names[user.hero])+'</h3>Cấp '+level()+' · '+(user.xp%100)+'/100 XP'+(activeAccount?' · <b>@'+esc(activeAccount)+'</b>':'')+'</div></div><label>Tên hiển thị<input id="nickname" value="'+esc(playerName())+'" maxlength="14" autocomplete="off"></label><label class="linkName"><input type="checkbox" id="followName" '+(user.followName?'checked':'')+'>Dùng tên nhân vật đang chọn</label><div class="summary"><span>Trận đấu<b>'+user.rounds+'</b></span><span>Hạ gục<b>'+user.kills+'</b></span><span>Thắng<b>'+user.wins+'</b></span></div>'+act('rename','Lưu tên','yellow primary')+act('journey',ic('star')+' Hành trình lên cấp','light primary')+act('openAuth',activeAccount?'Đổi tài khoản / Đăng xuất':'Đăng nhập / Đăng ký','blue primary'),'profile');$('#nickname').oninput=()=>$('#followName').checked=false
}
function settings(){tools.prefs()}
function help(){panel('Hướng dẫn chơi','<div class="guide"><p><b>Góc nhìn 3D</b> Vuốt ngang trên nhân vật để xoay, chạm để sửa. Trên máy yếu, tắt chế độ 3D trong Cài đặt.</p><p><b>Quán Mây</b> Vào Bếp Chibi, chọn Mở quán. Khách tự vào bàn gọi món: chạm bàn để nhận đơn, bấm liên tục để nấu nhanh trên băng chuyền, bưng món ra và thu xu dọn bàn (hoặc chọn Tự nấu x2 để xếp món thủ công nhận gấp đôi xu). Dùng Xu và 💡 Ý tưởng để nghiên cứu thêm món trong Thực đơn, nâng sao món, tuyển và đào tạo 4 nhân viên tự động (Lễ tân, Đầu bếp, Phục vụ, Thu ngân), nâng cấp Cơ sở vật chất và tích đủ 3 chỉ số để Thăng hạng quán từ Đồng đến Kim Cương. Phục vụ liên tiếp để kích hoạt Giờ Cao Điểm x1.5 xu!</p><p><b>Bếp tự do</b> Cả 12 món đều có thể trang trí và lưu vào Sổ món của quán. Ghim nguyên liệu lên kệ sao để dùng nhanh. Trong phòng, bấm Chat để nhắn tin. Mọi người cùng phòng đều đọc được, kể cả khi bạn chọn tên một người.</p><p><b>Bếp Chibi</b> Chạm vào sàn hoặc dùng phím di chuyển. Chọn quầy hoặc nhấn '+keyLabel(user.keys.burst)+' để làm món ở quầy gần nhất. Chọn một miếng rồi nhấn R để xoay, Delete để gỡ, Ctrl+Z để hoàn tác. Chọn Đi lại để đổi chỗ. Nhấn Mời bạn để chia sẻ bếp với tối đa 3 người khác. Chạm vào đầu bếp hoặc món của bạn ấy để xem trực tiếp. Chọn người nhận sau khi nấu xong, lưu công thức rồi mời nhân vật. Thắng 1, 3 và 5 trận để mở nguyên liệu hiếm. Thắng một trận với bạn bè để mở vương miện và ngọc pha lê.</p><p><b>Đấu tự do</b> Đạt mốc hạ gục hoặc dẫn điểm khi hết giờ. Chạm thẻ bản đồ để thay đổi luật và độ khó. Nhặt hộp cứu thương để hồi 35 máu.</p><p><b>Máy tính</b> Dùng phím mũi tên hoặc phím di chuyển đã chọn. Ngắm và bắn bằng chuột trái hoặc giữ '+keyLabel(user.keys.shoot)+'. Nhấn '+keyLabel(user.keys.reload)+' để nạp, '+keyLabel(user.keys.dash)+' để lướt né, '+keyLabel(user.keys.burst)+' để dùng kỹ năng. Esc mở tùy chọn. Đổi phím trong Cài đặt.</p><p><b>Kỹ năng của '+esc(names[user.hero])+'</b>'+powers[user.hero][1]+' Hồi sau '+powers[user.hero][3]+' giây.</p><p><b>Điện thoại</b> Kéo cần xanh để di chuyển, cần vàng để vừa ngắm vừa bắn. Đổi bên và kích thước cần trong Cài đặt.</p><p><b>Chơi cùng bạn bè</b> Tạo phòng và gửi mã cho tối đa 3 người bạn. Chủ phòng chọn bản đồ rồi bắt đầu. Khi chơi một mình, bạn có thể chọn từ 1 đến 3 đối thủ máy.</p><p><b>Lên cấp</b> Kiếm XP và xu sau trận. Mở phụ kiện ở cấp 2, 3 và 4. Phục vụ mỗi món được 15 XP. Xem các mốc trong Phong cách. Nâng súng trong Kho súng.</p></div>'+act('close','Đã hiểu','yellow primary'),'help')}
function maps(){tools.maps()}

let pollTimer,inflight,serial=0,lastRound=-1,badSince=0,completed=false;
async function call(op,extra={}){
 const body=JSON.stringify({...info(),op,cafe:kitchen.send(),code:connection?.code,me:me(),token:connection?.token,...extra});
 const res=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body,signal:AbortSignal.timeout(8500),keepalive:op==='leave'});
 const data=await res.json();if(!res.ok){const err=new Error(data.error);err.status=res.status;throw err}
 return data
}
function setRoom(r){
 // Creation and joining issue the seat credential once. Sync sends only the public state.
 const changedRules=map!==r.arena||JSON.stringify(rules())!==JSON.stringify(r.players[0]?.rules);
 connection={...r,token:r.token??connection?.token};chat.sync();if(!owner())map=r.arena;if(!running&&!kitchen.active())party();
 if(!owner()&&r.phase==='playing'&&lastRound!==r.round){
  lastRound=r.round;launch(r.players);
 }
 if(!owner()&&r.frame&&running){receiveFrame(r.frame)}
 if(r.phase==='lobby'&&running){stopGame();goHome();toast('Chủ phòng đã trở về sảnh.')}
 if(mode==='invite')updateInvite();
 if(mode==='maps'&&!owner()&&!running&&changedRules)tools.maps()
}
function schedule(delay=0){clearTimeout(pollTimer);if(connection)pollTimer=setTimeout(sync,delay)}
async function sync(){
 if(busy||!connection)return;
 const id=serial,playing=running&&connection.phase==='playing',finish=owner()&&completed;
 const payload=playing?(owner()?{frame:gameFrame()}:{ctrl:localInput()}):{};
 if(finish)payload.frame=stats;
 const stamp=performance.now();
 try{
  inflight=call(finish?'finish':'sync',payload);const r=await inflight;if(serial!==id)return;
  if(finish)completed=false;
  badSince=0;setRoom(r)
 }catch(e){
  if(serial!==id)return;
  badSince||=Date.now();
  if(e.status===404||e.status===403||Date.now()-badSince>20000){dropRoom();toast('Đã mất kết nối với phòng.');return}
  toast('Đang kết nối lại…')
 }finally{inflight=null;if(!busy&&serial===id)schedule(badSince?1500:running?Math.max(10,85-(performance.now()-stamp)):kitchen.active()?Math.max(26,210-(performance.now()-stamp)):950)}
}
async function perform(op,extra={}){
 if(busy)return;busy=true;clearTimeout(pollTimer);party();
 try{
  if(inflight)await inflight.catch(()=>{});
  if(op==='leave'){try{await call('leave')}finally{dropRoom()}return}
  const r=await call(op,extra);close();setRoom(r);
  if(op==='create')invite();
  if(op==='join'){
   if(linkedKitchen||r.players.some(p=>p.cafe))kitchen.open();
   linkedKitchen=false;history.replaceState(null,'',location.pathname);
   toast('Đã vào phòng '+r.code)
  }
  if(op==='start'){lastRound=r.round;launch(r.players)}
  if(op==='reset')goHome()
 }catch(e){if(e.status===404&&connection)dropRoom();toast(e.status?e.message:'Kết nối chưa ổn định. Hãy thử lại.')}
 finally{busy=false;party();schedule()}
}
function dropRoom(){
 map=user.map??3;serial++;clearTimeout(pollTimer);connection=null;lastRound=-1;badSince=0;completed=false;stopGame();goHome()
}
function goHome(){kitchen.hide();running=false;stats=null;close();$('#battle').hidden=true;$('#lobby').hidden=false;refresh()}
function join(code=''){
 const invited=/^[A-Z0-9]{6}$/i.test(code);
 panel(invited?(linkedKitchen?'Lời mời vào bếp':'Lời mời chơi cùng'):'Vào phòng',
 '<label>Mã phòng<input id="roomcode" maxlength="6" placeholder="Nhập 6 ký tự" autocomplete="off" value="'+esc(code.toUpperCase())+'"></label>'+
 '<label class="editHero">Tên của bạn<input id="inviteName" maxlength="14" autocomplete="off" value="'+esc(playerName())+'"></label>'+
 '<div class="mini">'+names.map((_,i)=>portrait(i,user.hero,'joinAs')).join('')+'</div>'+
 act('enter',linkedKitchen?'Vào bếp cùng bạn':'Vào phòng','yellow primary'),'join');
 if(!invited)$('#roomcode').focus()
}
function enter(){
 const code=$('#roomcode').value.trim().toUpperCase(),name=cleanName($('#inviteName').value);
 if(!/^[A-Z0-9]{6}$/.test(code)){toast('Nhập đúng 6 ký tự của mã phòng.');return}
 if(!name){toast('Hãy chọn tên của bạn.');return}
 if(name!==playerName()){user.name=name;user.followName=false}
 refresh();perform('join',{code})
}
const invitation=()=>location.origin+location.pathname+'?phong='+connection.code+(kitchen.active()?'&bep=1':'');
async function share(){
 const url=invitation();
 try{await navigator.share({title:'Chibi Blast · Đảo Mây',text:(kitchen.active()?'Vào bếp':'Vào chơi')+' cùng mình nhé! Mã phòng '+connection.code,url})}
 catch(e){if(e.name!=='AbortError')await copy(url)}
}
function invite(){
 if(!connection){perform('create');return}
 panel('Mời bạn vào phòng','<p>Gửi mã hoặc liên kết đến tối đa 3 người bạn.</p>'+act('copycode',connection.code+ic('copy'),'bigcode')+'<div id="inviteSlots"></div><input readonly aria-label="Liên kết mời" id="inviteURL" value="'+esc(invitation())+'">'+(navigator.share?act('share',ic('users')+' Chia sẻ lời mời','yellow primary'):'')+act('copylink',ic('copy')+' Sao chép liên kết','blue primary')+act('close',kitchen.active()?'Về bếp':'Về sảnh','light primary'),'invite');updateInvite();$('#inviteURL').onclick=e=>e.target.select()
}
function updateInvite(){
 const el=$('#inviteSlots');if(!el)return;
 const body=playerRows();if(body!==el.dataset.rows){el.innerHTML=body;el.dataset.rows=body;drawRows(el,people())}
}
async function copy(s){
 try{await navigator.clipboard.writeText(s);toast('Đã sao chép!')}
 catch{const t=document.createElement('input');modal.append(t);t.value=s;t.select();if(document.execCommand?.('copy')){t.remove();toast('Đã sao chép!')}else toast('Chọn và sao chép nội dung bên dưới.')}
}
function leave(){
 if(connection)panel('Rời phòng?',(owner()?'Phòng sẽ đóng với tất cả người chơi.':'Bạn có thể vào lại khi phòng đang chờ.')+act('confirmLeave','Rời phòng','yellow primary')+act('close','Ở lại','light primary'),'leave')
}
function launch(members){
 kitchen.hide();running=true;completed=false;close();$('#lobby').hidden=true;$('#battle').hidden=false;chat.sync();stats=null;
 startGame({members,arena:map,rules:rules(),me:me(),owner:owner(),getPlayers:people,user,tone,end:results})
}
function results(frame){
 if(stats||!running)return;stats=frame;completed=owner()&&!!connection;running=false;resetMissions();
 const sorted=[...frame.p].sort((a,b)=>b.k-a.k||a.d-b.d),self=sorted.find(p=>p.id===me());if(!self){dropRoom();return}
 const {win,newly}=matchReward(user,sorted,self,!!connection&&sorted.some(p=>p.id!==me()&&!p.bot)),bonus=win?100:0,xp=60+5*self.k+bonus*.25,reward=140+self.k*30+bonus;
 user.rounds++;user.kills+=self.k;user.daily.play++;user.daily.kills+=self.k;const earnedLevel=giveXP(xp);user.coins+=reward;save();chime();
 const bonusText=(earnedLevel?'<p class="kPrize">'+esc(earnedLevel)+'</p>':'')+newly.map(r=>'<p class="kPrize">Bếp Chibi vừa mở '+foods[r.pizza]+' và '+foods[r.tea]+'!</p>').join('');
 panel(win?'Chiến thắng!':'Kết quả trận đấu',bonusText+'<div class="summary"><span>Hạ gục<b>'+self.k+'</b></span><span>Xu<b>+'+reward+'</b></span><span>XP<b>+'+xp+'</b></span></div><div class="stack">'+sorted.map((p,i)=>'<div class="row">'+(i+1)+'. '+face(p.hero)+'<b>'+esc(p.name)+'</b><span>'+p.k+' hạ gục · '+p.d+' lần bị hạ</span></div>').join('')+'</div>'+act('home','Về sảnh','yellow primary'),'result');
 if(win)decorate(modal.querySelector('.summary'),32);
 if(connection&&!inflight)schedule()
}
function pause(){
 if(!running)return;
 paused=owner()&&(!connection||people().length===1);if(paused)pauseGame(true);
 panel(paused?'Tạm dừng':'Trận đang diễn ra',(paused?'':'<p>Trận online vẫn tiếp tục khi mở bảng này.</p>')+act('close','Tiếp tục','yellow primary')+act('sound',ic(user.sound?'sound':'mute')+(user.sound?'Tắt âm thanh':'Bật âm thanh'),'blue primary')+act('quit',connection?'Rời phòng':'Thoát trận','light primary'),'pause')
}
function home(){if(connection&&owner()){if(completed||inflight&&connection.phase==='playing'){toast('Đang lưu kết quả…');return}perform('reset')}else goHome()}
function spend(price,callback){if(user.coins<price){toast('Chưa đủ xu. Hãy chơi thêm hoặc đổi kim cương trong ví.');return}user.coins-=price;callback();save();chime();drawHeader();showMenu()}
const handlers={
 kitchen(){if(!running&&!busy)kitchen.open()},
 original(){ $('#characterName').value=defaults[user.hero] },
 saveHero(){const name=cleanName($('#characterName').value);if(!name){toast('Nhập tên cho nhân vật.');return}
 names[user.hero]=name;user.followName=true;refresh();close();toast('Đã lưu tên '+name+'!')},

 journey:()=>tools.showStyle(4),style:()=>tools.showStyle(),pets:()=>tools.showStyle(2),controls:()=>tools.prefs(1),ability:tools.ability,dash,burst,
 profile,characters,dress:()=>wardrobe(category),guns,quests,wallet,gems:wallet,help,settings,map:maps,close,invite,leave,pause,reload,home,
 prev:()=>choose((user.hero+3)%4),next:()=>choose((user.hero+1)%4),pick:choose,hero:choose,
 tab:k=>wardrobe(k),try:i=>wardrobe(category,i),
 equip(){if(user.owned[category]<trial)return;user.look[category]=trial;
 if(category===0)user.look[8]=0;
 if(category===4)user.look[9]=0;
 refresh();wardrobe();toast('Đã trang bị '+outfits[category][trial])},
 buy(){if(user.owned[category]+1!==trial||level()<tierLevels[trial])return;spend([0,250,500,850][trial],()=>{user.owned[category]=trial;handlers.equip()})},
 upgrade(i){const u=user.gun[user.hero];if(u[i]>=4)return;spend((u[i]+1)*300,()=>{u[i]++;resetMissions();user.daily.upgrade++;guns();toast('Đã nâng cấp '+gunNames[user.hero]+'!')})},
 exchange(){if(user.gems<10)return;user.gems-=10;user.coins+=300;refresh();wallet();chime()},
 reward(i){const [k,,n,c,g]=missions[i];if(user.daily[k]<n||user.daily.claimed.includes(k))return;user.coins+=c;user.gems+=g;user.missionsDone=(user.missionsDone||0)+1;user.daily.claimed.push(k);refresh();quests();chime()},
 rename(){let s=$('#nickname').value.trim().replace(/[<>]/g,'');if(!s){toast('Nhập tên xạ thủ của bạn.');return}user.name=s;user.followName=$('#followName').checked;close();refresh()},
 openAuth(){openAuth(listAccounts(localStorage).length?'login':'register',false)},
 authTab(i){openAuth(i?'login':'register',mode==='authRequired')},
 authHero(i){authHero=i;modal.querySelectorAll('[data-act=authHero]').forEach(b=>b.classList.toggle('chosen',+b.dataset.id===i))},
 fillUser(_,el){const u=el?.dataset?.id||'';const inp=$('#authUser');if(inp){inp.value=u;$('#authPass')?.focus()}},
 doRegister(){
  const res=registerAccount(localStorage,{username:$('#authUser')?.value,password:$('#authPass')?.value,displayName:$('#authDisplay')?.value,hero:authHero,reducedMotion});
  if(!res.ok){toast(res.error);return}
  activeAccount=res.username;applyUserData(res.data);close();refresh();chime();
  toast('Chào mừng '+playerName()+' đến với Đảo Mây!');
  if(pendingRoom){const code=pendingRoom;pendingRoom='';join(code)}
 },
 doLogin(){
  const res=loginAccount(localStorage,{username:$('#authUser')?.value,password:$('#authPass')?.value});
  if(!res.ok){toast(res.error);return}
  activeAccount=res.username;applyUserData(res.data);close();refresh();chime();
  toast('Chào mừng trở lại, '+playerName()+'!');
  if(pendingRoom){const code=pendingRoom;pendingRoom='';join(code)}
 },
 pov(){
  user.pov=user.pov==='1st'?'3rd':'1st';
  $('#battle').dataset.pov=user.pov;
  const bp=$('#battlePov');if(bp)bp.textContent=user.pov==='1st'?'👁 1P':'👁 3P';
  save();toast(user.pov==='1st'?'Góc nhìn thứ nhất (3D)!':'Góc nhìn thứ ba!');
 },
 sound(){user.sound=!user.sound;drawHeader();save();if(mode==='settings')settings();if(mode==='pause')pause()},
 create:()=>perform('create'),join:()=>{linkedKitchen=false;join()},enter,share,
 joinAs(i){
  const input=$('#inviteName'),isDefault=input.value===names[user.hero];user.hero=i;
  if(isDefault)input.value=names[i];refresh();
  modal.querySelectorAll('[data-act=joinAs]').forEach(b=>b.classList.toggle('chosen',+b.dataset.id===i));
 },
 copycode:()=>copy(connection.code),copylink:()=>copy(invitation()),
 confirmLeave:()=>perform('leave'),
 play(){
  if(!owner()||running||busy)return;
  if(connection){
   if(people().length<2&&rules().bots===0){toast('Chế độ PvP cần ít nhất 2 người chơi trong phòng! Hãy mời bạn hoặc bật Bot tập luyện trong thẻ Bản đồ.');invite();return}
   perform('start');
  }else{
   if(rules().bots===0){toast('Mặc định game là PvP (không có máy)! Hãy Tạo phòng mời bạn, hoặc chọn thêm Bot trong thẻ Bản đồ.');invite();return}
   launch(people());
  }
 },
 quit(){if(connection)leave();else{stopGame();goHome()}}
};
document.addEventListener('click',e=>{
 if(e.target===modal&&!['result','authRequired'].includes(mode)&&(!e.target.closest('.body'))){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();return}
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
 const a=b.dataset.act;if(a!=='sound'||!user.sound)tone();handlers[a]?.(Number(b.dataset.id),b)
});
modal.addEventListener('cancel',e=>{e.preventDefault();if(!['result','authRequired'].includes(mode))close()});
document.addEventListener('keydown',e=>{
 if(!modal.open&&!$('#lobby').hidden&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
  if(e.code==='ArrowLeft')handlers.prev();
  if(e.code==='ArrowRight')handlers.next();
  if(e.code==='Enter'&&!e.target.closest('button'))handlers.play()
 }
 if(e.key==='Enter'&&e.target.tagName==='INPUT'){
  if(mode==='join')handlers.enter();
  if(mode==='profile')handlers.rename();
  if(mode==='characters')handlers.saveHero();
  if(mode==='auth'||mode==='authRequired'){authTab==='register'?handlers.doRegister():handlers.doLogin()}
 }
 if(e.code==='KeyV'&&running&&!modal.open&&!e.repeat)handlers.pov();
 if(e.key==='Escape'&&!modal.open&&!$('#kitchen').hidden){kitchen.back();return}
 if(e.key==='Escape'&&running&&!modal.open){e.preventDefault();pause()}
});
window.addEventListener('pagehide',()=>{if(connection)call('leave').catch(()=>{})});
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=ic(el.dataset.icon));
await artLoaded;setup3D(user);refresh();
let linkedKitchen=new URL(location.href).searchParams.get('bep')==='1';
const linked=new URL(location.href).searchParams.get('phong');
let pendingRoom='';
if(!activeAccount){
 pendingRoom=linked?linked.slice(0,6):'';
 openAuth(listAccounts(localStorage).length?'login':'register',true);
}else if(linked){
 join(linked.slice(0,6));
}

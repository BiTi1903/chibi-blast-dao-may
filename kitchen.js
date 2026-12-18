import {genders} from './player.js';
import {arrangement,furnishings,menu,card,review,talk,greetings,reply} from './service.js';
import {ic,face,drawFaces,defaults as names} from './art.js';
import {places,begin,stepList,route,tasks,previewReady,title,leaves,syrups} from './shop.js';
import {rewards,earned,copyDish,dishTitle} from './recipes.js';
import {thumb,renderFood} from './food-art.js';
import {pack,unpack} from './cafe-net.js';
const icon=i=>'<span class="cookIcon cook'+i+'" aria-hidden="true"></span>';
export const kitchenButton='<span class="kBadge">'+icon(0)+icon(1)+'</span><span class="shopName">Bếp</span>';
const $=q=>document.querySelector(q);
const btn=(k,t,v='',cls='',on=false)=>'<button data-k="'+k+'" data-v="'+v+'" class="'+cls+(on?' chosenK':'')+'">'+t+'</button>';
const tile=k=>'<canvas data-food="'+k+'" width="120" height="120"></canvas>';
const line=t=>'<p class="guideLine">'+t+'</p>';
function paintIcons(el){el.querySelectorAll('[data-food]').forEach(c=>thumb(c,c.dataset.food))}
const looks=u=>({[u.hero]:u.look});
function description(d){
 if(d.kind==='pizza')return [title[d.base],title[d.sauce],d.cheese+'% phô mai',...new Set(d.pieces.map(p=>title[p.k])),['Nướng mềm','Nướng vàng','Nướng giòn'][d.bake]].filter(Boolean).join(' · ');
 return [leaves[d.tea],title[d.flavor],d.milk+'% sữa',d.sugar+'% đường',d.ice+'% đá',d.syrup?'Siro '+syrups[d.syrup-1]:'',...d.extras.map(k=>title[k]+' ×'+(d.amount[k]||1))].filter(Boolean).join(' · ')
}
export function bootKitchen({groupPhoto,earn,user,save,panel,close,toast,chime,tone,esc,onBack,me,people,roomCode,playerName}){
 const root=$('#kitchen'),tray=$('#modal');
 user.book??=[];user.served??=[0,0,0,0];user.sales??={pizza:0,tea:0};
 let challenge=null,j=null,station='',view=null,session=0,loop,recipe=null,pending='';
 const others=()=>people().filter(p=>p.id!==me()&&p.cafe?.stage);
 user.reviews??=[];user.shelves??={};user.layout??=arrangement.slice();
 let lastDish=user.latestDish,free=false,say,place=1,draft,listener=-1,kindMenu='pizza';
 const heard=new Map();
 const order=k=>card(k,challenge?.order??user.sales[k]);
 const sample=(o)=>'<canvas data-sample="'+(o.id+(o.kind==='tea'?12:0))+'" width="340" height="340"></canvas>';
 const paint=el=>el.querySelectorAll('[data-sample]').forEach(c=>renderFood(c,menu[+c.dataset.sample].d,true));
 const active=()=>!root.hidden;
 const open=async(mode,match=null)=>{
  if(active())return;
  if(match||challenge){challenge=match;reset()}
  root.classList.toggle('duelKitchen',!!challenge);
  if(mode&&free!==(mode==='free'))reset();
  if(mode)free=mode==='free';
  else if(!j)free=!!people().find(p=>p.id===0)?.cafe?.free;
  say=null;heard.clear();
  const id=++session;
  root.hidden=false;$('#lobby').hidden=true;station='';
  root.innerHTML='<canvas id="shopView" aria-label="Tiệm 3 Anh Em · Pizza và trà sữa 3D"></canvas>'+
  '<div id="shopTop"><div>'+btn('back',ic('door')+'<span>Về sảnh</span>','','roundBack')+btn('self',face(user.hero)+'<span>'+esc(playerName())+'</span>','','selfName')+'<span id="cash"></span></div>'+
  '<div><button id="invite3" data-act="invite"></button>'+btn('book',icon(2)+'<span>Sổ món</span>','','book3')+btn('prizes',icon(3),'','roundBack').replace('<button','<button aria-label="Quà thắng"')+btn('how','?','','roundBack help3').replace('<button','<button aria-label="Cách chơi"')+'</div></div>'+
  '<div id="tools10">'+btn('menu10','Menu')+btn('furniture','Xếp quán')+btn('chat','Trò chuyện')+'<button data-act="groupPhoto">Ảnh nhóm</button></div><div id="crowd"></div><div id="reticle"></div><div id="joy" aria-label="Cần di chuyển"><b></b></div><div id="floorHud"></div><section id="station" hidden></section><div id="enterShop">'+icon(0)+'<b>Đang mở Tiệm 3 Anh Em…</b></div>';
  drawFaces(root,looks(user));refreshHeader();display();
  try{
   const {openShop}=await import('./cafe.js');
   if(id!==session)return;
   const scene=await openShop({root,user,me,others,save,free,active:()=>id===session&&active(),job:()=>j,
    arrived:k=>{station=k;pending='';display()},
    leave:()=>{if(j)j.sort=false;station='';display()},change:k=>{pending=k;display()},interact:visit,done:advanced,sale:finish,notify:toast,sound:tone});
   if(id!==session){scene?.stop();return}
   view=scene;$('#enterShop').remove();if(challenge){reset(challenge.kind);visit(route(j)[0])}loop=setInterval(refreshHeader,300);refreshHeader()
  }catch(e){
   if(id!==session)return;
   console.error(e);
   $('#enterShop').innerHTML=icon(0)+'<h3>Chưa mở được quán 3D</h3><p>Hãy dùng trình duyệt hỗ trợ WebGL và bật tăng tốc đồ họa.</p>'+btn('back','Về sảnh','','yellow')
  }
 };
 function hide(){
  if(challenge){reset();challenge=null}session++;clearInterval(loop);view?.stop();view=null;root.hidden=true;root.replaceChildren();station='';pending='';
 }
 function back(){
  if(!active())return;
  if(challenge){challenge.exit();return}
  if(station||pending){view?.unfocus();return}
  hide();onBack()
 }
 function refreshHeader(){
  if(!active())return;
  const amount=user.coins.toLocaleString('vi');
  if($('#cash').dataset.n!==amount){$('#cash').dataset.n=amount;$('#cash').innerHTML=ic('coin')+amount}
  const code=roomCode(),el=$('#invite3'),label=code?code+' · '+people().length+'/4':'Mời bạn';
  if(el.dataset.label!==label){el.dataset.label=label;el.innerHTML=ic('users')+'<span>'+label+'</span>'}
  const peers=others(),list=$('#crowd'),hash=peers.map(p=>[p.id,p.name,p.hero,p.cafe.step].join('/')).join('|');
  for(const p of peers){
   const a=p.cafe.say;
   if(!a||heard.get(p.id)===a.id||(a.to!==me()&&a.to!==4))continue;
   heard.set(p.id,a.id);toast(p.name+' · '+talk[a.line]);tone(720)
  }
  if(list.dataset.key!==hash){
   list.dataset.key=hash;
   list.innerHTML=peers.map(p=>btn('watch',face(p.hero)+'<span>'+esc(p.name)+(people().filter(q=>q.name===p.name).length>1?' #'+(p.id+1):'')+'</span>',p.id)).join('');
   drawFaces(list)
  }
  const peek=$('#peek3');if(!tray.open||!peek)return;
  const p=peers.find(p=>p.id===+peek.dataset.peer),raw=p?.cafe?.dish,tag=[raw,p?.cafe?.step,p?.cafe?.stage,p?.cafe?.say?.id].join('|');
  if(peek.dataset.last===tag)return;peek.dataset.last=tag;
  const d=unpack(raw);
  peek.innerHTML='<b>'+(!p?'Đã rời bếp':tasks[p.cafe.step]||'Đang đi lại')+'</b>'+(d?'<canvas width="480" height="480"></canvas><p>'+description(d)+'</p>':'<p>Khi có món trên khay, bạn sẽ thấy các chi tiết tại đây.</p>');
  if(p){
   const a=p.cafe.say;
   if(a&&(a.to===me()||a.to===4))peek.insertAdjacentHTML('beforeend',line(talk[a.line]));
   const choices=p.cafe.stage==='done'?[11,12,8]:[8,9,3,4];
   peek.insertAdjacentHTML('beforeend','<div class="talk10">'+choices.map(n=>btn('speak',talk[n],n)).join('')+'</div>')
  }
  if(d)renderFood(peek.querySelector('canvas'),d,p.cafe.stage==='done')
 }
 function send(){
  if(!active())return;
  const {x=0,z=2,yaw=0}=view?.self||{};
  return {free,layout:me()===0?user.layout:undefined,say:say?.until>Date.now()?say:undefined,x:Math.round(x*100+500),y:Math.round((z+14.6)*50),yaw:Math.round(yaw*180/Math.PI)%360,dir:yaw<0?-1:1,step:j?.step||'',
   stage:j?.step==='ready'?'done':view?.held()?'cooking':j?'edit':'walk',dish:previewReady(j)?pack(j.d):''}
 }
 function reset(kind=null){
  j=kind?{...begin(kind),free,target:free?null:order(kind)}:null;recipe=null
 }
 function visit(k){
  if(!view)return;
  if(challenge&&(!j||k!==route(j)[0]))return;
  if(!j&&k==='serve'){if(free){book();return}chat();return}
  if(!j&&k!=='serve')reset(['milk','shake','brew','cups'].includes(k)?'tea':'pizza');
  view.go(k)
 }
 function guestTitle(kind){
  if(free)return '<b>'+(kind==='tea'?'Pha trà sữa':'Làm pizza')+'</b>';
  const o=order(kind);
  return '<b>'+esc(names[o.guest])+' · '+o.name+'</b><small>'+o.needs.map(k=>title[k]).join(' + ')+'</small>'
 }
 function display(){
  if(!active())return;
  const hud=$('#floorHud'),drawer=$('#station'),loc=station?'work':'walk';root.dataset.view=loc;
  drawer.hidden=!station;hud.hidden=!!station;
  if(station){renderStation();return}
  const guide='';
  if(pending)hud.innerHTML=btn('release',ic('pin')+' Đang đến '+places[pending][0].toLowerCase()+' · Dừng','','moving3');
  else if(!j)hud.innerHTML=guide+'<div class="tickets">'+['pizza','tea'].map((k,i)=>btn('start',(free?icon(i):sample(order(k)))+'<span>'+guestTitle(k)+'</span>'+ic('next'),k,'ticket '+k)).join('')+'</div>';
  else{
   const [where,action]=route(j);
   hud.innerHTML='<div class="drive">'+btn('plan',(free?icon(j.kind==='pizza'?0:1):sample(order(j.kind)))+'<span><small>'+places[where][0]+'</small><b>'+(free&&j.step==='ready'?'Trưng bày món':action)+'</b></span>','','guide3')+btn('go',ic('pin')+'Đi tới',where,'move3')+btn('drop',ic('reload'),'','cancel3').replace('<button','<button aria-label="Làm lại từ đầu"')+'</div>'
  }
  paint(hud)
 }
 function renderStation(){
  const el=$('#station'),s=j?.step,match=j&&route(j)[0]===station;
  el.innerHTML='<div id="toolHead">'+btn('release',ic('prev')+(challenge?'Thoát':'Rời quầy'))+
    '<span class="ownerPlate">'+esc((j.kind==='pizza'?'Bánh của ':'Trà nhà ')+playerName())+'</span>'+
    (match&&s==='ready'&&!challenge?btn('openSave','Lưu / Ảnh'):match&&['stock','cup','mix','roll','finish','fill'].includes(s)?btn('sort',j.sort?'Xong':'Xếp kệ'):'')+'</div>'+
    (match?'<section id="quickCook" data-step="'+s+'"></section>':'<section class="wrongStation">'+btn('go',ic('pin')+places[route(j)[0]][0],route(j)[0],'yellow')+'</section>')+
    '<div id="shelf9" hidden></div><div id="hint9" aria-live="polite"></div><div id="meter9" hidden><i></i></div>';
 
 }
 function finish(){
  const k=j.kind,d=j.d,o=order(k),customer=j.guest;
  if(challenge){challenge.serve(pack(d));return}
  lastDish=d;user.latestDish=copyDish(d);
  const r=free?null:review(d,o,customer),xp=free?15:r.stars*8,coins=free?30:r.stars*25;
  if(r){
   user.sales[k]++;user.served[customer]++;
   user.reviews.unshift({guest:customer,name:o.name,...r});user.reviews.length=Math.min(24,user.reviews.length)
  }
  user.xp+=xp;user.coins+=coins;earn({cook:1,[k]:1,serve:r?1:0,happy:r?.stars>=3?1:0});save();chime();reset();view.unfocus();refreshHeader();
  panel(free?'Món của mình':'Khách đánh giá','<div id="sale3">'+(r?'<div class="compare10"><div>'+sample(o)+'Mẫu của khách</div><div><canvas id="mine10" width="360" height="360"></canvas>Món của bạn</div></div><div class="stars10">'+'★'.repeat(r.stars)+'☆'.repeat(5-r.stars)+'</div><h3>'+esc(names[customer])+'</h3>'+line(r.reply):'<canvas id="mine10" width="420" height="420"></canvas>'+line(description(d)))+'<p>'+ic('coin')+' +'+coins+' xu · +'+xp+' XP</p>'+btn('photo','Chụp ảnh cùng món','sale','light primary')+btn('group','Chụp cùng bạn bè','sale','blue primary')+btn('continue',free?'Làm món khác':'Nhận đơn tiếp','','yellow primary')+'</div>','sale3');
  paint(tray);renderFood($('#mine10'),d,true)
 }
 function advanced(was){
  chime();
  if(j.step==='ready')j.guest=order(j.kind).guest;
  if(route(j)[0]!==station){visit(route(j)[0]);return}
  display();view.refresh()
 }
 function book(){
  const rows=user.book.map((r,i)=>'<div><button data-k="guide" data-v="'+i+'"><canvas width="240" height="240" data-recipe="'+i+'"></canvas><b>'+esc(r.name)+'</b></button>'+btn('forget','Xóa',i)+'</div>').join('');
  panel('Sổ món',line('Mở công thức để xem cách làm. Bạn vẫn tự lấy nguyên liệu từ đầu.')+
   (rows?'<div class="recipe3">'+rows+'</div>':line('Khi hoàn tất một món, bạn có thể lưu công thức ở quầy giao món.'))+
   '<h3>Chọn món</h3>'+['pizza','tea'].map((kind,i)=>btn('start',icon(i)+'<span>'+guestTitle(kind)+'</span>',kind,'ticket '+kind)).join(''),'book3',true);
  tray.querySelectorAll('[data-recipe]').forEach(c=>renderFood(c,user.book[+c.dataset.recipe].d,true))
 }
 function showPlan(v=-1,kind=j?.kind){
  const o=order(kind),pic=free?recipe:o;
  panel(free?'Công thức sáng tạo':'Phiếu gọi món','<div class="plan3">'+
   (pic?'<div class="order10"><canvas id="target10" width="420" height="420"></canvas><span><h3>'+esc(pic.name)+'</h3>'+line(description(pic.d))+
     (pic.d.kind==='pizza'?line(pic.d.pieces.length+' miếng nhân'):line('Ống hút '+['trơn','sọc','nơ','hoa'][pic.d.strawKind||0]))+'</span></div>':'')+
   (free?'':'<div class="quote10">'+face(o.guest)+'<span><b>'+esc(names[o.guest])+'</b><br>'+reply(o,Math.max(0,v))+'</span></div><div class="talk10">'+greetings.map((s,i)=>btn('npc',s,kind+i,'',v===i)).join('')+'</div>')+
   (j?.kind===kind?'<details><summary>Xem các bước</summary><ol>'+stepList(kind).map(s=>'<li class="'+(s===j.step?'now':'')+'">'+(free&&s==='ready'?'Trưng bày món':route({step:s})[1])+'</li>').join('')+'</ol></details>'+btn('continue','Tiếp tục','','yellow primary'):btn('start','Nhận đơn',kind,'yellow primary'))+'</div>','plan',true);
  if(pic)renderFood($('#target10'),pic.d,true)
 }
 function board(k=kindMenu){
  kindMenu=k;
  const controls=['pizza','tea','reviews'].map((key,i)=>btn('menu10',['Pizza','Trà sữa','Đánh giá'][i],key,'',k===key)).join('');
  const reviews=user.reviews.map(r=>'<div class="quote10">'+face(r.guest)+'<span><b>'+esc(names[r.guest])+' · '+esc(r.name)+'</b><br><strong>'+'★'.repeat(r.stars)+'</strong> '+esc(r.reply)+'</span></div>').join('');
  panel('Menu Tiệm 3 Anh Em','<div class="talk10">'+controls+'</div>'+(k==='reviews'?reviews||line('Chưa có đánh giá. Hãy vào Mở quán và phục vụ vị khách đầu tiên!'):
  (free?line('Chọn mẫu để xem ảnh khi chế biến. Tự lấy nguyên liệu trên kệ.'):btn('order10','Đơn đang chờ · '+order(k).name,k,'yellow primary'))+
  '<div class="menu10">'+menu.map((o,i)=>o.kind===k?btn('sample10',sample(o)+'<b>'+o.name+'</b>',i):'').join('')+'</div>')+
  btn('book','Mở sổ món của mình','','light primary'),'menu10',true);
  paint(tray)
 }
 function chat(to=-1){
  listener=to;const peers=others();
  panel('Trò chuyện','<div class="talk10">'+btn('chat','Cả bếp',-1,'',to<0)+peers.map(p=>btn('chat',esc(p.name),p.id,'',p.id===to)).join('')+'</div>'+
   (peers.length?'<div class="talk10">'+talk.map((s,i)=>btn('speak',s,i)).join('')+'</div>':line('Mời bạn vào chung bếp để trò chuyện, gọi món và đập tay.'))+
   (!free?'<h3>Trò chuyện với khách</h3><div class="talk10">'+['pizza','tea'].map(k=>btn('order10',esc(names[order(k).guest])+' · '+order(k).name,k)).join('')+'</div>':'')+'<button class="yellow primary" data-act="invite">Mời bạn</button>','talk10',true)
 }
 function furniture(){
  if(me()!==0){toast('Chủ phòng có thể sắp xếp bàn ghế chung.');return}
  draft??=user.layout.slice();
  panel('Xếp quán',line('Chọn đồ rồi chạm ô sàn để đặt. Chọn Trống để dọn. Phía trên là khu bếp.')+
   '<div class="talk10">'+furnishings.map((s,i)=>btn('place',s,i,'',place===i)).join('')+'</div>'+
   '<div class="layout10">'+draft.map((it,i)=>btn('floor',furnishings[it]||'',i,'tile10 t'+it)).join('')+'</div>'+
   line('Quầy giao món')+'<div class="raceBtns">'+btn('restore','Xếp mặc định','','light primary')+btn('setRoom','Lưu bố trí','','yellow primary')+'</div>','layout',true)
 }
 function prizes(){
  panel('Quà 3 Anh Em',line('Đã xong '+(user.tasksDone||0)+' nhiệm vụ và thắng '+user.wins+' trận.')+'<div class="stack rewards3">'+rewards.map(r=>'<div class="row">'+tile(r.pizza)+tile(r.tea)+'<div><b>'+r.label+'</b><small>'+title[r.pizza]+' & '+title[r.tea]+'</small></div>'+ic(earned(r,user)?'check':'lock')+'</div>').join('')+'</div>','prizes');paintIcons(tray)
 }
 function how(){
  panel('Tiệm 3 Anh Em','<div class="guide"><p><b>Đi lại</b> Dùng WASD hoặc cần tròn. Kéo để nhìn quanh. Mũi tên trái, phải để xoay. Phím Q để quay lại hoặc rời quầy.</p><p><b>Tiếp cận</b> Chạm quầy, chọn phiếu món hoặc bấm Đi tới. Nhấn E khi ở gần để thao tác. Chọn Đi lại để tự tìm quầy khác.</p><p><b>Chế biến</b> Chạm nguyên liệu hoặc kéo xuống bàn. Đổi kệ bằng hai nút bên số trang. Chọn Xong để sang bước tiếp.</p><p><b>Bán món</b> Chạm hình mẫu để xem chi tiết và hỏi khách. Giao đúng người, chọn đúng vị và trang trí giống mẫu để nhận tối đa 5 sao. Ở chế độ tự do, kéo món lên kệ để trưng bày.</p><p><b>Bạn bè</b> Chọn Mời bạn. Bấm tên bạn cùng phòng để xem họ đang làm gì.</p></div>'+btn('continue','Vào bếp','','yellow primary'),'how3')
 }
 function click(e){
  const b=e.target.closest('button[data-k]');if(!b||!active()||b.disabled)return;
  const k=b.dataset.k,v=b.dataset.v,n=+v;const d=j?.d;tone();
  if(challenge&&!['release','plan','sort','continue','go','npc','back'].includes(k))return;
  if(k==='sort'){j.sort=!j.sort;renderStation();view.refresh();return}
  if(k==='menu10'){board(v||kindMenu);return}
  if(k==='order10'){showPlan(-1,v);return}
  if(k==='npc'){showPlan(+v.slice(-1),v.slice(0,-1));return}
  if(k==='sample10'){
   const o=menu[n];panel(o.name,'<div id="peek3">'+sample(o)+line(description(o.d))+(free?btn('start','Thử làm món này','m'+v,'yellow primary'):line('Mở chế độ tự do để tập làm mẫu này.'))+btn('menu10','Trở lại menu',o.kind,'light primary')+'</div>','sample10');paint(tray);return
  }
  if(k==='furniture'){draft=null;furniture();return}
  if(k==='place'){place=n;furniture();return}
  if(k==='floor'){draft[n]=place;furniture();return}
  if(k==='restore'){draft=arrangement.slice();furniture();return}
  if(k==='setRoom'&&me()===0&&draft){user.layout=draft.slice();save();close();toast('Đã xếp lại quán');return}
  if(k==='chat'){chat(v?n:-1);return}
  if(k==='speak'){say={id:Date.now()%2000000000,line:n,to:listener===-1?4:listener,until:Date.now()+4500};close();toast('Bạn · '+talk[n]);return}
  if(k==='back'){back();return}
  if(k==='release'){if(challenge)challenge.exit();else view?.unfocus();return}
  if(k==='go'){visit(v);return}

  if(k==='how'){how();return}
  if(k==='book'){book();return}
  if(k==='prizes'){prizes();return}
  if(k==='plan'){showPlan();return}
  if(k==='continue'){close();return}
  if(k==='watch'){
   const p=others().find(o=>o.id===n);if(p){listener=n;panel('Xem '+esc(p.name),'<section id="peek3" data-peer="'+n+'"></section>'+btn('chat','Trò chuyện với '+esc(p.name),n,'yellow primary'),'watch3');refreshHeader()}return
  }
  if(k==='self'){
   panel('Đầu bếp 3 Anh Em','<div class="identity">'+face(user.hero)+'<div><h3>'+esc(playerName())+'</h3>'+genders[user.hero]+' · Cấp '+(1+Math.floor(user.xp/100))+'</div></div>'+line('Bạn có thể chỉnh trang phục trong Tủ đồ ở sảnh.')+btn('continue','Về bếp','','yellow primary'),'chef3');
   drawFaces(tray,looks(user));return
  }
  if(k==='group'){groupPhoto(v==='sale'?lastDish:v==='current'?d:user.book[n]?.d);return}
  if(k==='photo'){import('./photo.js').then(m=>m.photo({panel,user,dish:v==='sale'?lastDish:v==='current'?d:user.book[n]?.d}));return}
  if(k==='openSave'&&d){
   panel('Lưu vào sổ món','<label>Tên món<input id="saveName" maxlength="30" value="'+esc(dishTitle(d))+'"></label>'+btn('save','Lưu công thức','','yellow primary')+btn('photo','Chụp ảnh cùng món','current','light primary')+btn('group','Chụp cùng bạn bè','current','blue primary'),'save9');return
  }
  if(k==='save'&&d){
   const name=$('#saveName').value.trim()||dishTitle(d);
   if(user.book.length>=30){toast('Sổ đã đầy. Hãy xóa bớt một công thức.');return}
   if(user.book.some(r=>r.name===name&&JSON.stringify(d)===JSON.stringify(r.d))){toast('Bạn đã lưu công thức này.');return}
   user.book.unshift({name,d:copyDish(d)});save();close();chime();toast('Đã lưu '+name);return
  }
  if(k==='forget'){panel('Xóa công thức?',line(esc(user.book[n].name))+btn('delete','Xóa khỏi sổ',v,'yellow primary')+btn('book','Giữ lại','','light primary'),'forget');return}
  if(k==='delete'){user.book.splice(n,1);save();book();return}
  if(k==='guide'){
   const r=user.book[n];panel(esc(r.name),'<div id="peek3"><canvas width="460" height="460"></canvas>'+line(description(r.d))+btn('photo','Chụp ảnh cùng món',v,'light primary')+btn('group','Chụp cùng bạn bè',v,'blue primary')+btn('start','Làm từ đầu theo gợi ý',v,'yellow primary')+'</div>','guide3');renderFood($('#peek3 canvas'),r.d,true);return
  }
  if(k==='start'||k==='drop'||k==='switch'){
   if(j&&k==='start'&&v===j.kind){close();visit(route(j)[0]);return}
   if(j&&k!=='switch'){panel('Bỏ món đang làm?',line('Nguyên liệu và phần trang trí của món này sẽ được dọn đi.')+btn('switch','Dọn khay',v,'yellow primary')+btn('continue','Tiếp tục làm','','light primary'),'discard');return}
   close();view?.unfocus();
   if(!v){reset();display();view?.refresh();return}
   const ref=v.startsWith('m')?menu[+v.slice(1)]:['pizza','tea'].includes(v)?null:user.book[n];reset(ref?.d.kind||v);recipe=ref;if(ref)j.target=ref;visit(route(j)[0]);return
  }
 }
 root.addEventListener('click',click);tray.addEventListener('click',click);
 return {open,hide,active,back,send,recent:()=>j?.step==='ready'?j.d:lastDish}
}

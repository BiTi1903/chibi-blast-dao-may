import {renderShop,update3D} from './view.js';
import {ic,drawHero} from './art.js';
import {foods} from './recipes.js';
import {thumb} from './food-art.js';
import {normalizeStyle} from './closet.js';
import {rank} from './talk.js';
import {decorate} from './cloud.js';
import {plateArt} from './plate.js';
import {blank,makeOrder,review,guests,dishes,shelves} from './orders.js';
import {
 RANKS,STAFF,FACILITIES,ensureSushiShop,dishUnlockCost,dishUpgradeCost,dishPrice,
 staffUpgradeCost,shopScores,nextRankInfo,promoteShop,unlockDish,upgradeDish,
 upgradeStaff,upgradeFacility,cookDuration,patienceLimit,tipBonus,vipChance
} from './sushi-shop.js';

const $=s=>document.querySelector(s);
const btn=(action,text,n='',cls='')=>'<button data-d="'+action+'" data-n="'+n+'" class="'+cls+'">'+text+'</button>';
const label=k=>k==='chiliRing'?'Ớt đỏ':foods[k];
const picture=i=>'<i class="dishIcon" style="background-position:'+i%4/3*100+'% '+Math.floor(i/4)*50+'%"></i>';
const menu=()=>'<div class="menuTiles">'+dishes.map(([name,cost],i)=>btn('base',picture(i)+'<b>'+name+'</b><small>'+cost+' xu</small>',i)).join('')+'</div>';
const place=()=>[[17,57],[50,57],[83,57],[17,73],[50,73],[83,73]];
const mood=['Hôm nay thèm món tủ của quán quá!','Cho mình gọi món này nhé!','Nghe đồn Quán Mây ngon lắm luôn!','Bụng mình đang réo rắt rồi nè…'];
const chats=[
 ['Chào bạn!','Chào chủ quán! Quán trang trí xinh quá trời luôn.','Chào nha! Cho mình gọi món đặc sản của quán nhé.'],
 ['Chọc nhẹ','Ơ kìa, mình là khách chứ có phải sushi đâu! Hừm…','Hí hí, bụng mình vừa đánh trống đó!'],
 ['Xin lỗi','Thôi tha đó. Món ngon là mình vui liền!','Có gì đâu, từ từ làm cũng được!'],
 ['Tặng trà','Trà ấm thơm quá! Mình đợi thêm chút cũng được.','Cảm ơn nhé. Quán phục vụ chu đáo thật!'],
 ['Hỏi khẩu vị','Nhìn kỹ màu nền nhé, mình thích đúng vị trong hình.','Mình thích đồ ăn được xếp thật gọn như ảnh.']
];

export function diner({root,user,save,esc,toast,chime,tone,onServe,people,me,playerName,guestArt}){
 const shop=ensureSushiShop(user);
 shop.layout??=place();
 let screen='',manageTab='menu',scene,order,meal,history=[],chosen='',selected=-1,page=0,drag=null,editing=false,free=false,timer,ending;
 let seats=[null,null,null],nextGuestId=1,openShop=true,spawnCd=2,combo=0,fever=0,feverLeft=0,sessionEarned=0,sessionServed=0;
 let autoChefCd=0,autoWaiterCd=0,autoCashierCd=0;

 const active=()=>!!screen;
 const average=()=>rank(shop);
 const canvas=(id,title)=>'<canvas width="600" height="520" id="'+id+'" aria-label="'+title+'"></canvas>';
 const currentRank=()=>RANKS[shop.rank||0]||RANKS[0];

 function makeGuest(forceVip=false){
  const n=nextGuestId++;
  const pool=shop.unlocked.length?shop.unlocked:[6,1,5,0];
  const dishId=pool[Math.floor(Math.random()*pool.length)];
  const person=(shop.count+n*5)%12;
  const look=normalizeStyle();
  look[13]=1+person%6;look[8]=1+(person*7)%9;look[14]=person%5;look[9]=1+person%9;look[18]=person%4;look[17]=1;look[19]=person%3;
  const vip=forceVip||Math.random()<vipChance(shop);
  if(vip)look[1]=3; // golden crown for VIP guests
  const maxPatience=patienceLimit(shop)+(vip?10:0);
  return {
   n,person,name:guests[person],look,vip,dishId,
   model:makeOrder(dishId,shop.count),
   state:'ordering', // ordering -> cooking -> ready -> eating -> paying
   seconds:0,maxPatience,
   cookTime:0,cookTotal:cookDuration(shop,feverLeft>0),
   eatTime:0,eatTotal:4,
   payBill:0,payTip:0,payIdeas:0,
   words:mood[person%4],plate:null,angry:false,manual:false
  };
 }

 function header(title,extra=''){
  const r=currentRank();
  return '<div class="dBar">'+
   btn('back',ic('prev')+(screen==='floor'?'Về bếp':'Quay lại'),'','light')+
   '<h2>'+title+(screen==='floor'?' <small class="rankTag">'+r.badge+' '+r.name+'</small>':'')+'</h2>'+
   extra+
   '<span class="ideaPill" title="Ý tưởng nghiên cứu món">💡 <b id="dIdeas">'+(shop.ideas||0)+'</b></span>'+
   '<span class="coinPill">'+ic('coin')+'<b id="dCoins">'+user.coins+'</b></span>'+
  '</div>';
 }

 function staff(){
  return '<div class="staffCard"><b class="staffScore">'+average()+'</b><canvas id="myChef" width="720" height="570"></canvas><strong>'+esc(playerName())+'</strong></div>';
 }

 function paintStaff(){
  if($('#myChef'))guestArt($('#myChef'),user.hero,user.look);
 }

 function drawCustomer(el,p,emotion){
  if(!el||!p)return;
  const look=[...p.look];
  if(emotion==='eat'||p.state==='eating'){look[15]=2;look[17]=4}
  else if(emotion==='happy'||p.state==='paying'){look[15]=2;look[17]=1;look[12]=3}
  else if(emotion==='sad'||p.angry){look[15]=4;look[17]=2}
  else if(p.seconds>p.maxPatience*0.7)look[17]=4;
  drawHero(el,p.person%4,look);
 }

 function open(mode='floor'){
  if(active())return;
  ensureSushiShop(user);
  root.dataset.view='diner';
  scene=document.createElement('section');scene.id='diner';root.append(scene);
  scene.addEventListener('click',click);
  scene.addEventListener('pointerdown',down);scene.addEventListener('pointermove',move);
  scene.addEventListener('lostpointercapture',release);
  if(!seats.some(Boolean)){
   seats[0]=makeGuest(false);
   seats[1]=makeGuest(false);
  }
  timer=setInterval(tick,500);
  editing=false;free=false;
  if(mode==='free')choose(true);else floor();
 }

 function close(){
  if(screen==='paid')finishManual();
  clearInterval(timer);clearTimeout(ending);
  screen='';drag=null;scene?.remove();scene=null;root.dataset.view='hall';
 }

 function spawnFloat(seatIdx,text,cls=''){
  const room=$('#dRoom');
  if(!room||screen!=='floor')return;
  const [x,y]=shop.layout[seatIdx+3]||[50,70];
  const el=document.createElement('div');
  el.className='dFloat '+cls;
  el.style.left=x+'%';el.style.top=(y-8)+'%';
  el.textContent=text;
  room.append(el);
  setTimeout(()=>el.remove(),1200);
 }

 function startCook(seatIdx,byStaff=false){
  const p=seats[seatIdx];
  if(!p||p.state!=='ordering')return false;
  const cap=2+(shop.fac?.belt||0);
  const activeCooking=seats.filter(x=>x&&x.state==='cooking').length;
  if(activeCooking>=cap){
   if(!byStaff)toast('Bếp đang nấu tối đa '+cap+' món! Nâng cấp Băng chuyền để nấu nhiều hơn.');
   return false;
  }
  p.state='cooking';
  p.cookTime=0;
  p.cookTotal=cookDuration(shop,feverLeft>0);
  if(!byStaff)tone(640,.1,860,.03);
  syncFloor(false);
  return true;
 }

 function serveSeat(seatIdx,byStaff=false){
  const p=seats[seatIdx];
  if(!p||p.state!=='ready')return false;
  p.state='eating';
  p.eatTime=0;
  p.eatTotal=feverLeft>0?2.5:4;
  if(!byStaff)tone(780,.12,1040,.03);
  syncFloor(false);
  return true;
 }

 function collectSeat(seatIdx,byStaff=false){
  const p=seats[seatIdx];
  if(!p||p.state!=='paying')return false;
  const total=p.payBill+p.payTip;
  user.coins+=total;
  shop.count++;
  shop.sum+=p.payStars||5;
  shop.revenue+=total;
  sessionEarned+=total;
  sessionServed++;
  if(p.vip)shop.vipServed=(shop.vipServed||0)+1;
  if(p.payIdeas){shop.ideas=(shop.ideas||0)+p.payIdeas}
  combo++;
  if(combo>(shop.bestCombo||0))shop.bestCombo=combo;
  if(feverLeft<=0){
   fever=Math.min(100,fever+(p.vip?28:18));
   if(fever>=100){
    fever=0;feverLeft=30;
    chime();
    toast('🔥 GIỜ CAO ĐIỂM 30s! Nấu siêu tốc & doanh thu x1.5!');
   }
  }
  onServe();
  save();
  spawnFloat(seatIdx,'+'+total+' xu'+(p.payIdeas?' · +'+p.payIdeas+'💡':''),p.vip?'vip':'');
  if(!byStaff)chime();else tone(880,.08,1180,.02);
  seats[seatIdx]=null;
  syncFloor(true);
  return true;
 }

 function inviteGuest(manual=false){
  const empty=seats.findIndex(x=>!x);
  if(empty<0){
   if(manual)toast('Các bàn đã kín khách! Phục vụ nhanh để đón thêm nhé.');
   return false;
  }
  seats[empty]=makeGuest(false);
  if(manual){
   tone(580,.1,780,.025);
   spawnFloat(empty,seats[empty].vip?'⭐ Khách VIP vào quán!':'Khách mới vào bàn!','info');
  }
  syncFloor(true);
  return true;
 }

 function tick(){
  if(document.hidden||editing||$('#modal').open)return;
  if(screen!=='floor'&&screen!=='manage')return;
  const dt=0.5;
  let seatChanged=false;

  if(feverLeft>0){
   feverLeft=Math.max(0,feverLeft-dt);
  }

  // Spawn new guests automatically when shop is open
  if(openShop){
   const greeterLv=shop.staff?.greeter||0;
   const rate=1+greeterLv*0.22+(feverLeft>0?0.9:0);
   spawnCd-=dt*rate;
   if(spawnCd<=0){
    const empty=seats.findIndex(x=>!x);
    if(empty>=0){
     seats[empty]=makeGuest(false);
     seatChanged=true;
    }
    spawnCd=Math.max(2.2,6.5-greeterLv*0.7);
   }
  }

  // Update each seated guest
  for(let i=0;i<seats.length;i++){
   const p=seats[i];
   if(!p)continue;
   if(p.state==='ordering'||p.state==='cooking'||p.state==='ready'){
    p.seconds+=dt;
    if(p.seconds>=p.maxPatience){
     combo=0;
     spawnFloat(i,'Khách đợi lâu bỏ về…','sad');
     seats[i]=null;
     seatChanged=true;
     continue;
    }
   }
   if(p.state==='cooking'){
    p.cookTime+=dt;
    if(p.cookTime>=p.cookTotal){
     p.state='ready';
     tone(920,.08,1120,.018);
    }
   }else if(p.state==='eating'){
    p.eatTime+=dt;
    if(p.eatTime>=p.eatTotal){
     p.state='paying';
     const price=dishPrice(shop,p.dishId);
     const feverMul=feverLeft>0?1.5:1;
     const vipMul=p.vip?2.4:1;
     const fast=p.seconds<p.maxPatience*0.55;
     p.payBill=Math.round(price*feverMul*vipMul);
     p.payTip=tipBonus(shop,p.vip,fast,combo);
     p.payStars=fast?5:4;
     p.payIdeas=p.vip?2:(Math.random()<0.38?1:0);
    }
   }
  }

  // Auto staff automation (My Sushi Story style!)
  if(openShop){
   const chefLv=shop.staff?.chef||0;
   if(chefLv>0){
    autoChefCd-=dt;
    if(autoChefCd<=0){
     const idx=seats.findIndex(x=>x&&x.state==='ordering');
     if(idx>=0&&startCook(idx,true))autoChefCd=Math.max(0.8,2.8-chefLv*0.4);
    }
   }
   const waiterLv=shop.staff?.waiter||0;
   if(waiterLv>0){
    autoWaiterCd-=dt;
    if(autoWaiterCd<=0){
     const idx=seats.findIndex(x=>x&&x.state==='ready');
     if(idx>=0&&serveSeat(idx,true))autoWaiterCd=Math.max(0.6,2.4-waiterLv*0.35);
    }
   }
   const cashierLv=shop.staff?.cashier||0;
   if(cashierLv>0){
    autoCashierCd-=dt;
    if(autoCashierCd<=0){
     const idx=seats.findIndex(x=>x&&x.state==='paying');
     if(idx>=0&&collectSeat(idx,true))autoCashierCd=Math.max(0.7,2.5-cashierLv*0.35);
    }
   }
  }

  if(screen==='floor')syncFloor(seatChanged);
  else if(screen==='manage')syncHeaderNumbers();
 }

 function syncHeaderNumbers(){
  const c=$('#dCoins'),id=$('#dIdeas');
  if(c)c.textContent=user.coins;
  if(id)id.textContent=shop.ideas||0;
 }

 function seatBalloonHTML(p){
  if(!p)return '';
  const pct=Math.max(0,Math.min(100,Math.round(100*(1-p.seconds/p.maxPatience))));
  const barCls=pct>50?'ok':pct>25?'warn':'low';
  const dishName=dishes[p.dishId][0];
  let status='';
  if(p.state==='ordering')status='<span class="bTag order">Gọi '+dishName+'</span>';
  else if(p.state==='cooking'){
   const cp=Math.min(100,Math.round(p.cookTime/p.cookTotal*100));
   status='<span class="bTag cook">🍳 Đang nấu '+cp+'%</span>';
  }else if(p.state==='ready')status='<span class="bTag ready">🔔 Món sẵn sàng!</span>';
  else if(p.state==='eating')status='<span class="bTag eat">😋 Chóp chép…</span>';
  else if(p.state==='paying')status='<span class="bTag pay">💰 +'+(p.payBill+p.payTip)+' xu</span>';
  const bar=(p.state==='ordering'||p.state==='cooking'||p.state==='ready')?
   '<div class="pBar"><i class="'+barCls+'" style="width:'+pct+'%"></i></div>':'';
  return '<div class="dBalloon '+(p.vip?'isVip ':'')+p.state+'">'+
   '<b>'+(p.vip?'⭐ ':'')+p.name+'</b> '+status+bar+'</div>';
 }

 function tableSpanHTML(p,seat){
  if(!p)return '<span class="tEmpty">Bàn '+(seat+1)+' · Trống</span>';
  if(p.state==='ordering'){
   return '<span class="tAct order">'+picture(p.dishId)+'<b>Nhận đơn</b></span>';
  }
  if(p.state==='cooking'){
   const rem=Math.max(0.1,p.cookTotal-p.cookTime).toFixed(1);
   return '<span class="tAct cook">'+picture(p.dishId)+'<b>Nấu '+rem+'s</b></span>';
  }
  if(p.state==='ready'){
   return '<span class="tAct ready">'+picture(p.dishId)+'<b>Bưng ra!</b></span>';
  }
  if(p.state==='eating'){
   return '<span class="tAct eat">'+picture(p.dishId)+'<b>Đang ăn</b></span>';
  }
  return '<span class="tAct pay">💰 Thu +'+(p.payBill+p.payTip)+'</span>';
 }

 function beltHTML(){
  const cap=2+(shop.fac?.belt||0);
  const items=seats.filter(x=>x&&(x.state==='cooking'||x.state==='ready'));
  const slots=[];
  for(let i=0;i<cap;i++){
   const p=items[i];
   if(p){
    const pct=p.state==='ready'?100:Math.min(99,Math.round(p.cookTime/p.cookTotal*100));
    slots.push('<button data-d="beltServe" data-n="'+seats.indexOf(p)+'" class="beltItem '+(p.state==='ready'?'ready':'cooking')+'">'+
     picture(p.dishId)+'<span>'+(p.state==='ready'?'Bưng ngay!':pct+'%')+'</span></button>');
   }else{
    slots.push('<div class="beltItem empty"><span>Trống</span></div>');
   }
  }
  return '<div class="beltLabel">🍣 Băng chuyền ('+items.length+'/'+cap+')</div><div class="beltTrack">'+slots.join('')+'</div>';
 }

 function boardHTML(){
  if(editing)return 'Kéo riêng từng bàn và ghế. Ghép theo số để khách ngồi đúng chỗ. '+btn('resetRoom','Xếp lại','','light');
  const sc=shopScores(shop);
  const feverBar=feverLeft>0?
   '<div class="feverBar hot"><span>🔥 GIỜ CAO ĐIỂM · '+Math.ceil(feverLeft)+'s (x1.5 xu)</span></div>':
   '<div class="feverBar"><i style="width:'+fever+'%"></i><span>Hài lòng '+fever+'% · Combo x'+combo+'</span></div>';
  return '<div class="scoreStrip">'+
   '<span title="Cơ sở vật chất">🪑 '+sc.facility+'</span>'+
   '<span title="Điểm phục vụ">🤝 '+sc.service+'</span>'+
   '<span title="Điểm món ăn">🍣 '+sc.food+'</span>'+
   '<span title="Khách phiên này">👥 '+sessionServed+'</span>'+
  '</div>'+feverBar;
 }

 function staffCrewHTML(){
  const hired=STAFF.filter(s=>(shop.staff?.[s.id]||0)>0);
  if(!hired.length)return '<div class="crewStrip empty">Chưa có nhân viên · Mở mục <b>Nhân viên</b></div>';
  return '<div class="crewStrip">'+hired.map(s=>'<span class="crewChip">'+s.icon+' '+s.name.split('·')[0].trim()+' <b>Lv.'+shop.staff[s.id]+'</b></span>').join('')+'</div>';
 }

 function syncFloor(rebuild3D=false){
  if(screen!=='floor')return;
  syncHeaderNumbers();
  const board=$('#dBoard');if(board)board.innerHTML=boardHTML();
  const belt=$('#dBelt');
  if(belt){
   const bSig=seats.map(x=>x&&(x.state==='cooking'||x.state==='ready')?x.n+x.state+Math.round(x.cookTime):'').join('|')+'#'+(shop.fac?.belt||0);
   if(belt.dataset.sig!==bSig){belt.dataset.sig=bSig;belt.innerHTML=beltHTML()}
  }
  const peers=$('#peers');
  if(peers)peers.textContent=people().filter(p=>p.id!==me()).map(p=>p.name+' · '+rank(p.rating)).join('   ');

  const nextR=nextRankInfo(shop);
  const rankBtn=$('[data-d=manage][data-n=rank]');
  if(rankBtn)rankBtn.classList.toggle('pulse',!!nextR?.ready);

  for(let seat=0;seat<3;seat++){
   const p=seats[seat];
   const chairBtn=$('[data-d=table][data-n="'+seat+'"]');
   const tableBtn=$('[data-d=table][data-n="'+(seat+3)+'"]');
   if(chairBtn){
    const oldBalloon=chairBtn.querySelector('.dBalloon');
    if(p){
     const tmp=document.createElement('div');
     tmp.innerHTML=seatBalloonHTML(p);
     const fresh=tmp.firstElementChild;
     if(oldBalloon)oldBalloon.replaceWith(fresh);
     else chairBtn.prepend(fresh);
     let cv=chairBtn.querySelector('canvas');
     if(!cv){
      cv=document.createElement('canvas');cv.width=360;cv.height=370;
      chairBtn.append(cv);
     }
     drawCustomer(cv,p);
    }else{
     oldBalloon?.remove();
     chairBtn.querySelector('canvas')?.remove();
    }
   }
   if(tableBtn){
    const tSig=p?p.n+':'+p.state+':'+p.dishId+':'+(p.state==='cooking'?Math.ceil(p.cookTotal-p.cookTime):p.payBill+p.payTip):'empty';
    if(tableBtn.dataset.sig!==tSig){
     tableBtn.dataset.sig=tSig;
     const span=tableBtn.querySelector('span');
     const tmp=document.createElement('div');
     tmp.innerHTML=tableSpanHTML(p,seat);
     const nextSpan=tmp.firstElementChild;
     if(span&&nextSpan){span.className=nextSpan.className;span.innerHTML=nextSpan.innerHTML}
    }
    const manualBtn=tableBtn.querySelector('.manualCookBtn');
    if(p&&p.state==='ordering'&&!editing){
     if(!manualBtn){
      const mb=document.createElement('em');
      mb.className='manualCookBtn';
      mb.dataset.d='manualCook';
      mb.dataset.n=String(seat);
      mb.title='Tự tay xếp món nhận x2 xu & sao';
      mb.textContent='✨ Tự nấu x2';
      tableBtn.append(mb);
     }
    }else{
     manualBtn?.remove();
    }
   }
  }
  if(rebuild3D)renderShop(shop.layout,seats);
 }

 function floor(){
  screen='floor';free=false;order=null;
  const nextR=nextRankInfo(shop);
  const decorTier=shop.fac?.decor||0;
  scene.innerHTML=
   header('Quán Mây',btn('toggleOpen',openShop?'🟢 Đang mở':'⏸ Tạm nghỉ','','light')+btn('arrange',editing?'Xếp xong':'Xếp bàn','','light'))+
   '<div id="dRoom" class="decor-'+decorTier+'">'+
    '<div class="dAwning"></div>'+
    staff()+
    '<div class="dBoard" id="dBoard">'+boardHTML()+'</div>'+
    staffCrewHTML()+
    shop.layout.map(([x,y],i)=>{
     const seat=i%3,p=seats[seat],chair=i<3;
     const inner=chair?
      (p?seatBalloonHTML(p)+'<canvas width="360" height="370"></canvas>':''):
      tableSpanHTML(p,seat)+(!editing&&p&&p.state==='ordering'?'<em class="manualCookBtn" data-d="manualCook" data-n="'+seat+'" title="Tự tay xếp món nhận x2 xu & sao">✨ Tự nấu x2</em>':'');
     return '<button data-d="table" data-n="'+i+'" class="movable '+(chair?'dChair':'dTable')+'" style="left:'+x+'%;top:'+y+'%">'+inner+(editing?'<em class="seatIdx">'+(seat+1)+'</em>':'')+'</button>';
    }).join('')+
    (!editing?'<div id="dBelt" class="dBelt">'+beltHTML()+'</div>':'')+
   '</div>'+
   '<div id="peers"></div>'+
   '<div class="dEnd">'+(editing?
    btn('arrange','Lưu vị trí','','yellow'):
    btn('invite','📢 Mời khách','','yellow')+
    btn('manage','🍣 Thực đơn','menu','light')+
    btn('manage','👥 Nhân viên','staff','light')+
    btn('manage','🏮 Trang trí','facility','light')+
    btn('manage','🏆 Thăng hạng','rank','light'+(nextR?.ready?' pulse':''))+
    btn('free','🎨 Bếp tự do','','light')+
    btn('recipes','📖 Sổ món','','light')
   )+'</div>';
  paintStaff();
  renderShop(shop.layout,seats);
  seats.forEach((p,i)=>{if(p)drawCustomer($('[data-d=table][data-n="'+i+'"] canvas'),p)});
 }

 function renderManage(tab=manageTab){
  screen='manage';manageTab=tab;queueMicrotask(update3D);
  const sc=shopScores(shop);
  const curR=currentRank();
  const nextR=nextRankInfo(shop);
  const tabs=[
   ['menu','🍣 Thực đơn ('+shop.unlocked.length+'/'+dishes.length+')'],
   ['staff','👥 Nhân viên'],
   ['facility','🏮 Cơ sở vật chất'],
   ['rank','🏆 Thăng hạng'+(nextR?.ready?' ●':'')]
  ];
  let body='';
  if(tab==='menu'){
   body='<div class="mGrid">'+dishes.map((d,id)=>{
    const unlocked=shop.unlocked.includes(id);
    const lv=shop.dishLv?.[id]||1;
    const price=dishPrice(shop,id);
    if(unlocked){
     const upCost=dishUpgradeCost(id,lv);
     const max=lv>=5;
     return '<div class="mCard unlocked">'+
      picture(id)+
      '<div class="mInfo"><b>'+d[0]+'</b><small class="stars">'+'★'.repeat(lv)+'☆'.repeat(5-lv)+'</small><span>Giá bán: <b>'+price+' xu</b> · Điểm món +'+(10+(lv-1)*14)+'</span></div>'+
      (max?'<span class="mMax">Tối đa</span>':btn('upDish','Nâng cấp<br><small>'+upCost+' xu</small>',id,'yellow'))+
     '</div>';
    }
    const cost=dishUnlockCost(id);
    return '<div class="mCard locked">'+
     picture(id)+
     '<div class="mInfo"><b>'+d[0]+'</b><small>Chưa mở khóa</small><span>Nghiên cứu bằng xu & 💡 Ý tưởng</span></div>'+
     btn('unlockDish','Nghiên cứu<br><small>'+cost.coins+' xu · '+cost.ideas+'💡</small>',id,'light')+
    '</div>';
   }).join('')+'</div>';
  }else if(tab==='staff'){
   body='<div class="mList">'+STAFF.map(s=>{
    const lv=shop.staff?.[s.id]||0;
    const cost=staffUpgradeCost(s,lv);
    const max=lv>=s.max;
    return '<div class="mRow '+(lv?'hired':'')+'">'+
     '<div class="mIcon">'+s.icon+'</div>'+
     '<div class="mInfo"><b>'+s.name+' '+(lv?'<em class="lvTag">Lv.'+lv+'</em>':'<em class="lvTag off">Chưa tuyển</em>')+'</b>'+
     '<p>'+s.role+'</p><small>'+(lv?s.desc(lv):'Tuyển để tự động hóa quán & +'+s.servicePerLv+' điểm Phục vụ')+'</small></div>'+
     (max?'<span class="mMax">Tối đa</span>':btn('upStaff',(lv?'Đào tạo':'Tuyển dụng')+'<br><small>'+cost+' xu</small>',s.id,'yellow'))+
    '</div>';
   }).join('')+'</div>';
  }else if(tab==='facility'){
   body='<div class="mList">'+FACILITIES.map(f=>{
    const lv=shop.fac?.[f.id]||0;
    const max=lv>=f.tiers.length-1;
    const cost=max?0:f.costs[lv+1];
    const nextTier=max?'':f.tiers[lv+1];
    return '<div class="mRow hired">'+
     '<div class="mIcon">'+f.icon+'</div>'+
     '<div class="mInfo"><b>'+f.name+' · '+f.tiers[lv]+' <em class="lvTag">Cấp '+(lv+1)+'</em></b>'+
     '<p>'+f.effect(lv)+'</p>'+
     '<small>Điểm cơ sở: '+f.scores[lv]+(max?' (Tối đa)':' → '+f.scores[lv+1]+' ('+nextTier+')')+'</small></div>'+
     (max?'<span class="mMax">Tối đa</span>':btn('upFac','Nâng cấp<br><small>'+cost+' xu</small>',f.id,'yellow'))+
    '</div>';
   }).join('')+'</div>';
  }else{
   const bar=(labelText,val,req)=>{
    const pct=req?Math.min(100,Math.round(val/req*100)):100;
    return '<div class="rMetric"><div><b>'+labelText+'</b><span>'+val+' / '+req+(val>=req?' ✅':'')+'</span></div><div class="rTrack"><i class="'+(val>=req?'done':'')+'" style="width:'+pct+'%"></i></div></div>';
   };
   body='<div class="rankBox">'+
    '<div class="rankNow"><span class="bigBadge">'+curR.badge+'</span><div><h3>Hạng '+curR.name+'</h3><p>Hệ số doanh thu x'+curR.bonus.toFixed(2)+' · Đã phục vụ '+shop.count+' khách ('+(shop.vipServed||0)+' VIP) · Tổng thu '+shop.revenue+' xu</p></div></div>'+
    (nextR?
     '<div class="rankNext"><h4>Mục tiêu lên hạng '+nextR.target.badge+' '+nextR.target.name+'</h4>'+
      bar('🪑 Cơ sở vật chất',sc.facility,nextR.target.facility)+
      bar('🤝 Điểm phục vụ',sc.service,nextR.target.service)+
      bar('🍣 Điểm món ăn',sc.food,nextR.target.food)+
      '<p class="rReward">Thưởng thăng hạng: <b>+'+nextR.target.reward+' xu</b> · <b>+3 💡 Ý tưởng</b> · Hệ số giá bán x'+nextR.target.bonus.toFixed(2)+'</p>'+
      btn('promote',nextR.ready?'🎉 Thăng hạng ngay!':'Chưa đủ điểm thăng hạng','',nextR.ready?'yellow pulse':'light')+
     '</div>':
     '<div class="rankNext"><h4>👑 Quán Mây đã đạt hạng Kim Cương cao nhất!</h4><p>Hãy tiếp tục sưu tập trọn bộ 12 món 5★ và sáng tạo thêm món mới nhé.</p></div>'
    )+
   '</div>';
  }

  scene.innerHTML=header('Quản lý Quán Mây')+
   '<div class="manageWrap">'+
    '<div class="manageScores"><span>🪑 Cơ sở: <b>'+sc.facility+'</b></span><span>🤝 Phục vụ: <b>'+sc.service+'</b></span><span>🍣 Món ăn: <b>'+sc.food+'</b></span><span>'+curR.badge+' '+curR.name+'</span></div>'+
    '<div class="manageTabs">'+tabs.map(([k,t])=>btn('mTab',t,k,tab===k?'on':'')).join('')+'</div>'+
    '<div class="manageBody">'+body+'</div>'+
   '</div>';
 }

 // --- Existing Manual Plating & Free Kitchen Mode (preserved & upgraded with x2 bonus!) ---
 function talk(){
  const p=order;
  return '<div class="dTalk"><canvas id="dGuest" width="360" height="370"></canvas><div><b>'+(p.vip?'⭐ ':'')+p.name+' · <span>Tự nấu x2 xu</span></b><p id="speech">'+p.words+'</p></div></div>'+
   '<div class="dChatter">'+chats.map(([name],i)=>btn('say',name,i)).join('')+'</div>';
 }
 function converse(i){
  const p=order;
  if(i===1)p.angry=p.person%2===0;
  if(i===2)p.angry=false;
  if(i===3&&!p.water){p.water=true;p.seconds=Math.max(0,p.seconds-20)}
  p.words=chats[i][1+(p.person%2)];
  $('#speech').textContent=p.words;
  drawCustomer($('#dGuest'),p,!p.angry&&i!==4?'happy':'');tone(p.angry?260:760,.18,p.angry?140:1020);
 }
 function startManualCook(seatIdx){
  const p=seats[seatIdx];
  if(!p||p.state!=='ordering')return;
  order=p;order.seatIdx=seatIdx;order.manual=true;free=false;
  meal=blank(p.dishId);
  begin();
 }
 function choose(sandbox){
  free=sandbox;screen='menu';queueMicrotask(update3D);
  scene.innerHTML=header(free?'Bếp tự do':'Chọn món')+
   '<div class="dPick '+(free?'all':'')+'">'+(free?'':'<section class="ticket">'+talk()+canvas('samplePlate','Ảnh khách yêu cầu')+'<strong>Chọn món giống hình trong menu.</strong></section>')+
   '<section class="menuBook"><h3>Thực đơn · 12 món</h3>'+menu()+'</section></div>';
  if(!free){plateArt($('#samplePlate'),order.model);drawCustomer($('#dGuest'),order)}
 }
 function begin(){
  screen='prep';chosen='';selected=-1;history=[];page=0;
  if(order&&!free)order.plate=meal;
  scene.innerHTML=header(dishes[meal.id][0]+(free?'':' · Tự nấu x2'),btn('change','Đổi món','','light'))+
   '<div class="dWork"><div class="dPair">'+(free?'':'<div><h3>Ảnh của '+order.name+'</h3>'+canvas('samplePlate','Ảnh mẫu')+'</div>')+
   '<div><h3>'+(free?'Sáng tạo món mới':'Món của bạn')+'</h3>'+canvas('myPlate','Chạm để xếp nguyên liệu')+'</div></div>'+
   '<div class="dTools"><div id="flavors"></div><div id="groceries"></div></div></div>'+
   '<div class="dEnd" id="plateActions">'+btn('undo','Hoàn tác')+btn('rotate','Xoay')+btn('smaller','−')+btn('bigger','+')+btn('remove','Gỡ')+btn('wipe','Làm lại')+
    (free?btn('save','Lưu món','','yellow'):btn('serve','Dọn món (x2 xu)','','yellow'))+'</div>';
  if(!free)plateArt($('#samplePlate'),order.model);
  supplies();paint();
 }
 function supplies(){
  const d=dishes[meal.id];
  $('#flavors').innerHTML='<b>'+d[2]+'</b>'+d[3].map((s,i)=>btn('flavor',s,i,i===meal.flavor?'on':'')).join('');
  const groups=[...shelves,['★',shop.favorites.join(' ')]];
  $('#groceries').innerHTML='<div class="shelfTabs">'+groups.map(([s],i)=>btn('shelf',s,i,page===i?'on':'')).join('')+'</div>'+
   '<div class="shelfItems">'+groups[page][1].split(' ').filter(Boolean).map(k=>btn('item','<canvas width="110" height="110"></canvas>'+label(k),k,chosen===k?'on':'')).join('')+'</div>'+
   '<div class="shelfHint">'+(chosen?btn('favorite',shop.favorites.includes(chosen)?'★ Bỏ ghim':'☆ Ghim lên kệ')+(page===4?btn('left','←')+btn('right','→'):'')+' Chạm món để đặt. Kéo miếng để di chuyển.':'Chọn nguyên liệu rồi chạm lên món. Ghim món hay dùng vào kệ ★.')+'</div>';
  scene.querySelectorAll('[data-d=item]').forEach(b=>thumb(b.querySelector('canvas'),b.dataset.n));
 }
 function paint(){
  plateArt($('#myPlate'),meal,selected);
  scene.querySelectorAll('[data-d=remove],[data-d=rotate],[data-d=smaller],[data-d=bigger]').forEach(b=>b.disabled=selected<0);
  $('[data-d=undo]').disabled=!history.length;
 }
 function remember(){history.push(structuredClone(meal));if(history.length>35)history.shift()}
 function point(e){
  const r=$('#myPlate').getBoundingClientRect();
  return {x:Math.round(Math.max(-253,Math.min(253,(e.clientX-r.left)/r.width*600-300))),y:Math.round(Math.max(-213,Math.min(213,(e.clientY-r.top)/r.height*520-260)))};
 }
 function down(e){
  if(!e.isPrimary||e.button!==0)return;
  const obj=e.target.closest('.movable');
  if(editing&&obj){
   const i=+obj.dataset.n;
   drag={node:obj,i,x:e.clientX,y:e.clientY,from:[...shop.layout[i]]};obj.setPointerCapture(e.pointerId);return;
  }
  if(e.target.id!=='myPlate'||screen!=='prep')return;
  const {x,y}=point(e);selected=meal.parts.findLastIndex(p=>Math.hypot(x-p.x,y-p.y)<39*p.s/100);
  if(selected===-1){
   if(!chosen){toast('Chọn một nguyên liệu trên kệ trước nhé.');return}
   if(meal.parts.length>=48){toast('Đĩa đầy rồi.');return}
   remember();selected=meal.parts.push({k:chosen,x,y,r:0,s:100})-1;
  }else remember();
  const part=meal.parts[selected];
  drag={node:e.target,x:part.x-x,y:part.y-y};e.target.setPointerCapture(e.pointerId);paint();
 }
 function move(e){
  if(!drag||!e.isPrimary)return;
  if(drag.i!=null){
   const r=$('#dRoom').getBoundingClientRect(),x=Math.min(86,Math.max(14,drag.from[0]+100*(e.clientX-drag.x)/r.width)),y=Math.min(87,Math.max(32,drag.from[1]+100*(e.clientY-drag.y)/r.height));
   shop.layout[drag.i]=[x,y];drag.node.style.left=x+'%';drag.node.style.top=y+'%';update3D();return;
  }
  const pt=point(e);Object.assign(meal.parts[selected],{x:pt.x+drag.x,y:pt.y+drag.y});paint();
 }
 function release(){if(!drag)return;if(drag.i!=null)save();drag=null}
 function recipes(){
  screen='recipes';free=true;queueMicrotask(update3D);
  scene.innerHTML=header('Sổ món của quán')+'<div class="menuBook" id="stored">'+(shop.saved.length?'<div class="menuTiles">'+shop.saved.map((m,i)=>'<div>'+btn('load',canvas('saved'+i,dishes[m.id][0])+dishes[m.id][0],i)+btn('forget','Xóa',i)+'</div>').join('')+'</div>':'<p>Chọn Bếp tự do, trang trí một món rồi bấm Lưu món.</p>')+'</div>';
  shop.saved.forEach((m,i)=>plateArt($('#saved'+i),m));
 }
 function serve(){
  if(!order||order.result||screen!=='prep'||free)return;
  screen='eat';selected=-1;
  scene.innerHTML=header('Khách đang ăn')+'<div class="eatScene"><canvas width="360" height="370" id="dGuest"></canvas>'+canvas('tasting','Món khách nếm')+'<strong>Chóp chép…</strong></div>';
  drawCustomer($('#dGuest'),order,'eat');plateArt($('#tasting'),meal);tone(335,.22,660);
  ending=setTimeout(pay,1400);
 }
 function pay(){
  if(screen!=='eat')return;
  screen='paid';
  const p=order,r=review(p.model,meal,p.seconds);
  const rankMul=currentRank().bonus*(p.vip?1.8:1)*2; // 2x manual cooking bonus!
  r.bill=Math.round(r.bill*rankMul);
  r.tip=Math.round(r.tip*rankMul);
  if(p.angry){r.tip=0;r.comment+=' Mình vẫn còn dỗi đó!'}
  r.total=r.bill+r.tip;
  const ideaGain=r.stars>=4?2:1;
  p.result=r;
  shop.count++;shop.sum+=r.stars;shop.revenue+=r.total;shop.ideas=(shop.ideas||0)+ideaGain;
  if(p.vip)shop.vipServed=(shop.vipServed||0)+1;
  user.coins+=r.total;sessionEarned+=r.total;sessionServed++;combo++;
  if(r.total)onServe();
  save();if(r.stars>=4)chime();else tone(550,.3,210);
  scene.innerHTML=header('Khách đánh giá')+'<section class="bill"><div class="dJudge"><canvas id="dGuest" width="360" height="370"></canvas><div><h3>'+(p.vip?'⭐ ':'')+p.name+' · Giống '+r.match+'%</h3><strong>'+'★'.repeat(r.stars)+'☆'.repeat(5-r.stars)+'</strong><p>'+r.comment+'</p></div>'+staff()+'</div>'+
   '<div class="dPair"><div>Ảnh mẫu'+canvas('samplePlate','Ảnh mẫu')+'</div><div>Món của bạn'+canvas('myPlate','Món đã làm')+'</div></div>'+
   '<p>'+r.found+'/'+p.model.parts.length+' nguyên liệu đúng · '+r.exact+' đúng vị trí và cỡ · '+r.extra+' món thêm</p>'+
   '<h3>Thưởng tự nấu x2: '+r.bill+' + Boa '+r.tip+' = '+r.total+' xu · +'+ideaGain+' 💡</h3>'+
   '<div class="receiptBtns">'+btn('reply','Xin lỗi')+btn('thanks','Cảm ơn')+btn('done','Về sàn quán','','yellow')+'</div></section>';
  drawCustomer($('#dGuest'),p,r.stars>=4&&!p.angry?'happy':r.stars<3||p.angry?'sad':'');
  plateArt($('#myPlate'),meal);plateArt($('#samplePlate'),p.model);paintStaff();
  if(r.stars>=4)decorate($('.bill'),18);
 }
 function finishManual(){
  if(order&&order.seatIdx!=null&&seats[order.seatIdx]===order){
   seats[order.seatIdx]=null;
  }
  order=null;
  floor();
 }

 function back(){
  if(screen==='eat')return;
  if(screen==='paid'){finishManual();return}
  if(screen==='floor'&&!editing){close();return}
  if(screen==='prep'&&free){choose(true);return}
  if(screen==='prep'&&order){order=null;floor();return}
  editing=false;save();floor();
 }

 function click(e){
  const b=e.target.closest('[data-d]');if(!b||b.disabled||drag)return;
  const a=b.dataset.d,v=b.dataset.n,n=Number(v);
  if(a==='back'){back();return}

  if(a==='manualCook'){
   e.stopPropagation();
   tone();
   startManualCook(n);
   return;
  }
  if(a==='beltServe'){
   const p=seats[n];
   if(!p)return;
   if(p.state==='ready')serveSeat(n,false);
   else if(p.state==='cooking'){
    p.cookTime=Math.min(p.cookTotal,p.cookTime+1.5);
    tone(720,.06,900,.02);
    syncFloor(false);
   }
   return;
  }
  if(a==='table'&&!editing){
   const seat=n%3,p=seats[seat];
   if(!p){inviteGuest(true);return}
   if(p.state==='ordering'){startCook(seat,false);return}
   if(p.state==='cooking'){
    p.cookTime=Math.min(p.cookTotal,p.cookTime+1.5);
    tone(720,.06,900,.02);
    spawnFloat(seat,'⚡ Nhanh hơn!','info');
    syncFloor(false);
    return;
   }
   if(p.state==='ready'){serveSeat(seat,false);return}
   if(p.state==='eating'){toast(p.name+' đang thưởng thức món ngon…');return}
   if(p.state==='paying'){collectSeat(seat,false);return}
   return;
  }

  tone();
  if(a==='toggleOpen'){openShop=!openShop;floor();return}
  if(a==='invite'){inviteGuest(true);return}
  if(a==='manage'){renderManage(v||'menu');return}
  if(a==='mTab'){renderManage(v);return}
  if(a==='unlockDish'){
   const res=unlockDish(user,n);
   if(res.ok){save();chime();toast('Đã mở khóa món '+res.name+'!');renderManage('menu')}
   else toast(res.reason);
   return;
  }
  if(a==='upDish'){
   const res=upgradeDish(user,n);
   if(res.ok){save();chime();toast('Đã nâng '+res.name+' lên '+res.lv+'★!');renderManage('menu')}
   else toast(res.reason);
   return;
  }
  if(a==='upStaff'){
   const res=upgradeStaff(user,v);
   if(res.ok){save();chime();toast(res.staff.name+' đã lên Lv.'+res.lv+'!');renderManage('staff')}
   else toast(res.reason);
   return;
  }
  if(a==='upFac'){
   const res=upgradeFacility(user,v);
   if(res.ok){save();chime();toast('Đã nâng cấp lên '+res.tier+'!');renderManage('facility')}
   else toast(res.reason);
   return;
  }
  if(a==='promote'){
   const res=promoteShop(user);
   if(res.ok){
    save();chime();
    toast('🎉 Quán Mây lên hạng '+res.rank.badge+' '+res.rank.name+'! +'+res.reward+' xu & +'+res.ideas+' 💡');
    renderManage('rank');
    decorate($('.rankBox'),22);
   }else toast(res.reason);
   return;
  }

  if(a==='arrange'){editing=!editing;save();floor();return}
  if(a==='resetRoom'){shop.layout=place();floor();return}
  if(a==='free'){choose(true);return}
  if(a==='recipes'){recipes();return}
  if(a==='load'){meal=structuredClone(shop.saved[n]);begin();return}
  if(a==='forget'){shop.saved.splice(n,1);save();recipes();return}
  if(a==='say'){converse(n);return}
  if(a==='base'){meal=blank(n);begin();return}
  if(a==='change'){choose(free);return}
  if(a==='serve'){serve();return}
  if(a==='done'){finishManual();return}
  if(a==='thanks'||a==='reply'){
   $('.dJudge p').textContent=a==='thanks'?'Hẹn gặp lại, chủ quán đáng yêu!':'Không sao đâu, lần sau mình lại ghé!';
   drawCustomer($('#dGuest'),order,'happy');chime();
   return;
  }
  if(screen!=='prep')return;
  if(a==='save'){
   if(shop.saved.length>=32){toast('Sổ đầy rồi. Hãy xóa bớt món.');return}
   shop.saved.unshift(structuredClone(meal));save();chime();toast('Đã thêm vào Sổ món của quán!');return;
  }
  if(a==='shelf'){page=n;chosen=''}
  if(a==='item'){chosen=v;selected=-1}
  if(a==='left'||a==='right'){
   const list=shop.favorites,i=list.indexOf(chosen),j=i+(a==='left'?-1:1);
   if(i>=0&&j>=0&&j<list.length){[list[i],list[j]]=[list[j],list[i]];save()}
  }
  if(a==='favorite'){
   const list=shop.favorites,i=list.indexOf(chosen);
   if(i>=0)list.splice(i,1);else list.unshift(chosen);save();
  }
  if(a==='undo'&&history.length){meal=history.pop();selected=-1;if(!free)order.plate=meal}
  if(a==='flavor'){remember();meal.flavor=n}
  if(a==='wipe'){remember();selected=-1;meal.parts=[]}
  if(['rotate','bigger','smaller','remove'].includes(a)&&selected>=0){
   remember();const p=meal.parts[selected];
   if(a==='rotate')p.r=(p.r+30)%360;
   if(a==='bigger')p.s=Math.min(180,p.s+10);
   if(a==='smaller')p.s=Math.max(40,p.s-10);
   if(a==='remove'){meal.parts.splice(selected,1);selected=-1}
  }
  supplies();paint();
 }

 return {open,close,back,active};
}

import {rank} from './talk.js';
import {petIcon,bindings} from './cloud.js';
import {names,ic,face,drawFaces} from './art.js';
import {sample,dishTitle} from './recipes.js';
import {renderFood,thumb} from './food-art.js';
import {standing,advance,stationX,stations,pack,unpack} from './cafe-net.js';

const $=s=>document.querySelector(s);
const eye='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z" stroke="currentColor" stroke-width="2.4" fill="none"/><circle cx="12" cy="12" r="4" fill="currentColor"/></svg>';
const status=(s,pizza)=>({edit:pizza?'Đang làm bánh':'Đang pha trà',cooking:pizza?'Đang nướng':'Đang lắc trà',done:'Đã xong',served:'Đã mời món'})[s]||'Đang đi lại';
const finished=s=>s==='done'||s==='served';
function station(kind,i){
 const title=i?'Pha trà sữa':'Làm pizza';
 return '<section class="station '+kind+'" aria-label="'+(i?'Quầy trà sữa':'Quầy pizza')+'">'+
 '<div class="stall"><div class="worktop"></div><div class="apron"></div><div class="stallMenu" id="menu-'+kind+'"></div></div>'+
 '<button class="stationBtn" data-station="'+kind+'"><span class="cookIcon cook'+i+'"></span>'+title+ic('next')+'</button></section>'
}
function avatar(p,local=false){
 return '<strong class="staffScore">'+rank(p.rating)+'</strong>'+petIcon(p.look?.[7])+'<div class="chefBody" style="--shoe:'+['#ac572f','#27d6b6','#ee535b','#efac21'][p.look?.[5]||0]+'"><i></i><i></i><canvas width="720" height="570"></canvas></div><span class="chefTag">'+(local?'<b>▼</b> ':p.d?eye:'')+'<span>'+p.safe+'</span></span>'
}
// Keep the counter buttons visible even when walking along the very back of
// the floor. Everyone shares the same map coordinates on phones and desktops.
const portrait=matchMedia('(max-aspect-ratio:1/1)');
const floorY=y=>portrait.matches?68+(y-62)*12/26:73+(y-62)*14/26;
const worldY=y=>62+(y-floorY(62))*26/(floorY(88)-floorY(62));
const floorX=x=>portrait.matches?12+(x-7)*76/86:x;
const worldX=x=>portrait.matches?7+(x-12)*86/76:x;
function place(node,point,walking){
 node.style.left=floorX(point.x)+'%';node.style.top=floorY(point.y)+'%';
 node.style.scale=Math.min(1,.7+(point.y-62)*.017);

 node.style.zIndex=String(Math.round(point.y));
 node.style.setProperty('--facing',point.dir<0?-1:1);
 node.classList.toggle('stepping',walking)
}
// A local cook demonstrates recipes when nobody else has entered the room.
function assistant(t,user){
 const hero=(user.hero+1)%4,n=Math.floor(t/15300),part=t%15300;
 const tea=n%2===0,kind=tea?'tea':'pizza',from=stationX(kind),to=100-from;
 const p={id:4,hero,name:names[hero]+' · Máy',look:user.look};
 if(part>=13000){
  const f=(part-13000)/2300;
  return {...p,stage:'walk',x:from+(to-from)*f,y:64+Math.sin(Math.PI*f)*10,dir:Math.sign(to-from)}
 }
 const d=sample((tea?[4,6,7,10,11]:[0,1,2,8,9])[Math.floor(n/2)%5]);
 const f=Math.min(1,.25+part/11500);
 if(tea){
  d.extras=d.extras.slice(0,Math.ceil(f*d.extras.length));
  d.milk=10+Math.round(f*60);
  if(f>.6)d.pattern=3;if(f>.8)d.sticker='bear'
 }else d.pieces=d.pieces.slice(0,Math.ceil(f*d.pieces.length));
 return {...p,d,stage:part<8800?'edit':part<10500?'cooking':'done'}
}

export function setupCafe({root,user,me,people,roomCode,playerName,esc,guestArt,tone,panel,save,enter,stage,dish,summary}){
 const pressed=new Set(),dots=new Map(),previews=new Map();
 let open=false,hall=true,local,target,raf,interval,previous,arrive,began,others=[],soloId=0;
 const canMove=()=>open&&hall&&!$('dialog').open&&root.dataset.view==='hall'&&!document.activeElement?.closest('#talk');
 function mount(){
  open=true;hall=true;root.dataset.view='hall';began=performance.now();previous=began;
  soloId=me();
  local={x:[33,67,17,83][soloId],y:[79,79,70,70][soloId],dir:soloId%2?-1:1};
  root.insertAdjacentHTML('beforeend','<div id="cafe"><div class="tiles"></div>'+stations.map(station).join('')+
   '<div id="walkHere" aria-label="Chạm trên sàn để đi lại"><div id="aimSpot" hidden></div><div class="walker local"></div></div>'+
   '<div id="fpvHands" aria-hidden="true"><span></span><span></span></div>'+
   '<div class="cafeFoot"><div class="cooks glass"></div><div id="walkTip"><button class="light" disabled title="Tính năng mở quán tạm đóng">Quán Mây · Tạm đóng</button><button class="yellow" data-shop="free">Bếp tự do · 12 món</button></div>'+
   '<button class="blue" data-act="invite" id="kInvite"></button></div></div>');
  $('#walkHere').addEventListener('pointerdown',e=>{
   if(!canMove()||!e.isPrimary||e.button!==0)return;
   e.currentTarget.setPointerCapture(e.pointerId);goTo(e)
  });
  $('#walkHere').addEventListener('pointermove',e=>{if(canMove()&&e.currentTarget.hasPointerCapture(e.pointerId))goTo(e)});
  chooseCook();update();raf=requestAnimationFrame(frame);interval=setInterval(update,210)
 }
 function chooseCook(){
  const node=$('.walker.local');
  node.innerHTML=avatar({safe:esc(playerName()),look:user.look,rating:user.shop},true);
  guestArt(node.querySelector('canvas'),user.hero,user.look);place(node,local,false);
  const list=$('.cooks');
  list.innerHTML=names.map((n,i)=>'<button aria-label="Làm bếp với '+esc(n)+'" class="kFace'+(i===user.hero?' selected':'')+'" data-chef="'+i+'">'+face(i)+'</button>').join('');
  drawFaces(list,user.styles)
 }
 function goTo(e){
  const r=root.getBoundingClientRect();
  const x=(e.clientX-r.left)*100/r.width,y=(e.clientY-r.top)*100/r.height;
  walkTo(standing(worldX(x),worldY(y)))
 }
 function walkTo(point,job=null){
  target=point;arrive=job;
  const marker=$('#aimSpot');marker.style.left=floorX(point.x)+'%';marker.style.top=floorY(point.y)+'%';marker.hidden=false
 }
 function visit(k,recipe){
  if(!open||stage()==='cooking')return;
  tone(470,.08,660);pressed.clear();
  if(!hall&&dish().kind===k){enter(k,recipe);return}
  showHall();
  walkTo({x:stationX(k)+(me()%2?5:-5),y:63},()=>work(k,recipe))
 }
 function work(k,recipe){
  hall=false;pressed.clear();target=null;arrive=null;root.dataset.view='work';
  $('#kBack').innerHTML=ic('prev')+'Đi lại';
  enter(k,recipe);update()
 }
 function showHall(){
  hall=true;pressed.clear();root.dataset.view='hall';
  $('#kBack').innerHTML=ic('door')+'Về sảnh';
  if($('#aimSpot'))$('#aimSpot').hidden=true;
  target=null;arrive=null;update()
 }
 function frame(now){
  if(!open)return;
  const dt=Math.min(.06,(now-previous)/1000);previous=now;raf=requestAnimationFrame(frame);
  if(!hall||root.dataset.view!=='hall')return;
  const mine=$('.walker.local');
  if(canMove()){
   const has=(a,b)=>+(pressed.has(a)||pressed.has(b));
   const keys=user.keys||bindings;
   const x=has(keys.right,'ArrowRight')-has(keys.left,'ArrowLeft'),y=has(keys.down,'ArrowDown')-has(keys.up,'ArrowUp');
   if(x||y){arrive=null;target=null;$('#aimSpot').hidden=true}
   const dest=x||y?standing(local.x+x*30,local.y+y*30):target;
   if(dest){
    const point=advance(local,dest,y&&!x?dt*.55:dt);place(mine,point,!point.arrived);local=point;
    if(point.arrived&&target){
     const job=arrive;arrive=null;target=null;$('#aimSpot').hidden=true;job?.()
    }
   }else mine.classList.remove('stepping')
  }else pressed.clear();
  if(mine.dataset.layout!==String(portrait.matches)){mine.dataset.layout=String(portrait.matches);place(mine,local,false)}
  for(const {node,current,goal} of dots.values()){
   const distance=Math.hypot(goal.x-current.x,goal.y-current.y),step=Math.min(1,dt*9);
   current.x+=(goal.x-current.x)*step;current.y+=(goal.y-current.y)*step;current.dir=goal.dir;
   place(node,current,distance>.8)
  }
 }
 function walkers(){
  const active=others.filter(p=>!p.d&&p.stage==='walk');
  for(const [id,dot] of dots){
   const p=active.find(w=>w.id===id);
   if(!p||dot.key!==p.key){dot.node.remove();dots.delete(id)}
  }
  for(const p of active){
   if(!dots.has(p.id)){
    const node=document.createElement('div');node.className='walker';node.innerHTML=avatar(p);
    guestArt(node.querySelector('canvas'),p.hero,p.look);
    $('#walkHere').append(node);dots.set(p.id,{node,current:{...p},key:p.key})
   }
   dots.get(p.id).goal=p
  }
 }
 function drawIfChanged(el,p){
  const hash=p.stage+JSON.stringify(p.d);
  if(el&&el.dataset.hash!==hash){
   renderFood(el,p.d,finished(p.stage));el.dataset.hash=hash
  }
 }
 function counters(){
  for(const k of stations){
   const shelf=$('#menu-'+k),cooks=others.filter(p=>p.d?.kind===k);
   const key=JSON.stringify(cooks.map(p=>p.key));
   if(shelf.dataset.key!==key){
    shelf.dataset.key=key;
    if(!cooks.length){
     const side=k==='pizza'?['basil','cherry']:['berrybits','mint'];
     shelf.innerHTML='<button class="modelDish" data-station="'+k+'" aria-label="'+(k==='pizza'?'Quầy pizza':'Quầy trà sữa')+'"><canvas width="140" height="140"></canvas><canvas width="330" height="330"></canvas><canvas width="140" height="140"></canvas></button>';
     const [a,b,c]=shelf.querySelectorAll('canvas');
     thumb(a,side[0]);thumb(c,side[1]);renderFood(b,sample(k==='pizza'?0:4),true)
    }else{
     shelf.innerHTML=cooks.map(p=>'<button class="worker" data-observe="'+p.id+'" aria-label="Xem '+p.safe+'">'+avatar(p)+'<canvas class="previewDish" width="300" height="300"></canvas></button>').join('');
     cooks.forEach(p=>guestArt(shelf.querySelector('[data-observe="'+p.id+'"] .chefBody canvas'),p.hero,p.look))
    }
   }
   for(const p of cooks){
    const b=shelf.querySelector('[data-observe="'+p.id+'"]');
    b.dataset.step=p.stage;drawIfChanged(b.querySelector('.previewDish'),p)
   }
  }
 }
 function watchList(){
  const bar=$('#kWatch');if(!bar)return;
  const key=JSON.stringify(others.map(p=>[p.key,!!p.d]));
  if(key!==bar.dataset.list){
   bar.dataset.list=key;
   if(!others.length){bar.innerHTML='<b>'+ic('users')+' Chờ bạn vào bếp</b>';return}
   bar.innerHTML='<b>'+eye+' Xem bạn làm</b><div>'+others.map(p=>'<button aria-label="Xem '+p.safe+'" data-observe="'+p.id+'">'+(p.d?'<canvas class="previewDish" width="200" height="200"></canvas>':face(p.hero))+'<span>'+p.safe+'</span></button>').join('')+'</div>';
   drawFaces(bar)
  }
  for(const p of others)if(p.d)drawIfChanged(bar.querySelector('[data-observe="'+p.id+'"] canvas'),p)
 }
 function observe(id){
  const p=others.find(w=>w.id===id);if(!p)return;
  panel('Xem '+p.safe,'<section class="peek" data-viewing="'+p.id+'"><strong></strong><canvas width="640" height="640"></canvas><p></p></section>','peek');
  showPeek()
 }
 function showPeek(){
  const view=$('.peek');if(!view||!$('dialog').open)return;
  const p=others.find(w=>w.id===Number(view.dataset.viewing));
  const c=view.querySelector('canvas');c.hidden=!p?.d;
  view.querySelector('strong').textContent=p?.d?status(p.stage,p.d.kind==='pizza')+' · '+dishTitle(p.d):p?'Đang đi lại':'Đã rời quầy';
  view.querySelector('p').textContent=p?.d?summary(p.d):p?'Món sẽ hiện ở đây khi bạn ấy vào quầy.':'';
  if(p?.d)drawIfChanged(c,p)
 }
 function update(){
  if(!open)return;
  others=people().filter(p=>p.id!==me()&&p.cafe&&p.cafe.stage).map(p=>{
   const {dish:raw,x,y,dir,stage}=p.cafe;
   if(previews.get(p.id)?.raw!==raw)previews.set(p.id,{raw,d:unpack(raw)});
   return {...p,x:x/10,y:y/10,dir,stage,d:previews.get(p.id)?.d}
  });
  for(const p of others){
   const same=people().filter(w=>w.name===p.name).length>1;
   p.safe=esc(p.name)+(same?' #'+(p.id+1):'');
   p.key=[p.id,p.safe,p.hero,rank(p.rating),...p.look]
  }
  if(hall){
   const badge=$('.walker.local .staffScore');if(badge&&badge.textContent!==rank(user.shop))badge.textContent=rank(user.shop);
   walkers();counters();
   const invite=$('#kInvite'),label=roomCode()?roomCode()+' · '+people().length+'/4':'Mời bạn';
   if(invite.dataset.label!==label){invite.dataset.label=label;invite.innerHTML=ic('users')+label}
  }else watchList();
  showPeek()
 }
 function close(){
  open=false;cancelAnimationFrame(raf);clearInterval(interval);pressed.clear();dots.clear();previews.clear();
  local=null;arrive=null;target=null;others=[]
 }
 function send(){
  if(!open)return undefined;
  return {x:Math.round(local.x*10),y:Math.round(local.y*10),dir:local.dir,stage:hall?'walk':stage(),dish:hall?'':pack(dish())}
 }
 window.addEventListener('keydown',e=>{
  if(!canMove()||e.altKey||e.ctrlKey||e.metaKey)return;
  const keys=user.keys||bindings;
  const directions=[keys.up,'ArrowUp',keys.down,'ArrowDown',keys.left,'ArrowLeft',keys.right,'ArrowRight'];
  if(directions.includes(e.code)){
   e.preventDefault();pressed.add(e.code);
   if(!e.repeat){
    const pos=directions.indexOf(e.code);
    const dx=pos<4?0:pos<6?-1:1,dy=pos>=4?0:pos<2?-1:1;
    local={...standing(local.x+dx*1.5,local.y+dy*2),dir:dx||local.dir};
    arrive=null;target=null;$('#aimSpot').hidden=true;
    place($('.walker.local'),local,true)
   }
  }
  if(e.code===keys.burst&&!e.repeat){e.preventDefault();visit(local.x<50?'pizza':'tea')}
 });
 window.addEventListener('keyup',e=>pressed.delete(e.code));
 window.addEventListener('blur',()=>pressed.clear());
 root.addEventListener('click',e=>{
  if(!open)return;
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.station)visit(b.dataset.station);
  if(b.dataset.observe)observe(+b.dataset.observe);
  if(b.dataset.chef!==undefined&&canMove()){
   tone();user.hero=+b.dataset.chef;chooseCook();save();update()
  }
 });
 return {mount,close,visit,showHall,watchList,send,isHall:()=>hall,active:()=>open}
}

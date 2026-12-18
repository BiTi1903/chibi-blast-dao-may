import {diner} from './diner.js';
import {skin} from './closet.js';
import {decorate} from './cloud.js';
import {setupCafe} from './cafe.js';
import {ic,face,drawFaces,names,sprite} from './art.js';
import {makeMotif,foods,rewards,earned,rewardFor,fresh,copyDish,bases,sauces,flavors,meat,decor,teaTops,change,sprinkle,put,recipes,sample,surprise,dishTitle} from './recipes.js';
import {thumb,renderFood,inks,straws} from './food-art.js';
export const cookIcon=i=>'<span class="cookIcon cook'+i+'" aria-hidden="true"></span>';
export const kitchenButton='<span class="kBadge">'+cookIcon(0)+cookIcon(1)+'</span>Bếp Chibi';
const $=q=>document.querySelector(q);
const option=(key,label,value='',cls='',selected=false)=>'<button class="'+cls+(selected?' selected':'')+'" data-k="'+key+'" data-v="'+value+'">'+label+'</button>';
const tabs={pizza:['Đế & sốt','Thịt cá','Rau củ','Tạo hình','Vẽ sốt'],tea:['Vị trà','Pha chế','Topping','Kiểu ly','Trang trí']};
const veggies=['mushroom','basil','pepper','olive','cherry','pineapple','onion','broccoli','corn'];
const toolIcon=key=>'<canvas width="116" height="116" data-ingredient="'+key+'"></canvas>';
const mark=(n)=>'<b class="counter">'+n+'</b>';
const leaf=(name,k)=>'<span class="kLegend">'+name+'</span>'+k;
const range=(name,key,v,min,max,step,unit='%')=>'<label class="kRange"><span>'+name+'<output>'+v+unit+'</output></span><input type="range" aria-label="'+name+'" data-range="'+key+'" data-unit="'+unit+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>';
const dice='<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(12 12 12)"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M8 8h.1M16 8h.1M8 16h.1M16 16h.1M12 12h.1" stroke="currentColor" stroke-linecap="round" stroke-width="3"/></g></svg>';
const trash='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function guestArt(el,index,look){
 const g=el.getContext('2d');g.clearRect(0,0,720,570);
 const x=look?.[20]?[370,327,376,332][index]:360;g.save();g.translate(360-x,0);
 function shape(s,c){const p=new Path2D(s);g.lineWidth=8;g.strokeStyle='#45273a';g.fillStyle=c;g.fill(p);g.stroke(p)}
 g.translate(x,0);
 shape('M-153 507Q-169 367 -75 321H75Q165 366 153 507L112 526H-110Z','#fff4dd');
 const color=['#ff598a','#3381df','#a563ec','#23b99a'][index];
 shape('M-76 357L-44 410H42L72 351L95 364L76 409L106 509Q118 550 0 550Q-118 550 -106 509L-77 410L-101 356Z',color);
 g.save();g.strokeStyle='#fff7af';g.lineWidth=4;g.setLineDash([10,7]);
 g.stroke(new Path2D('M-92 507Q-94 535 0 535Q94 535 92 507'));g.restore();
 g.fillStyle='#8124353d';g.fill(new Path2D('M-98 505Q0 546 98 505L95 527Q-2 569 -96 526Z'));
 g.font='72px Nunito';g.textAlign='center';g.fillStyle='#fff';g.fillText('♥',0,488);
 g.translate(-x,0);
 if(!look?.[20])g.drawImage(sprite(index,look,true),73,-3,574,590);
 else{g.save();g.beginPath();g.moveTo(0,0);g.lineTo(720,0);g.lineTo(720,374);g.lineTo(x+154,374);g.lineTo(x+116,343);g.quadraticCurveTo(x,398,x-100,340);g.lineTo(x-173,373);g.lineTo(0,373);g.closePath();g.clip();
 g.drawImage(sprite(index,look),0,0);g.restore()}
 for(let u of [-1,1]){g.save();g.translate(x+127*u,507);g.scale(u,1);shape('M-33 6Q-67 -7 -40 -22Q-32 -54 7 -41Q55 -45 46 -4Q41 34 -8 26Q-29 26 -33 6Z',skin[look?.[14]||0]);g.restore()}
 g.restore()
}
export function bootKitchen({user,save,panel,close,toast,chime,tone,esc,onBack,onServe,me,people,roomCode,playerName}){
 const root=$('#kitchen'),tray=$('#modal');
 user.book??=[];user.served??=[0,0,0,0];
 const state={pizza:sample(0),tea:sample(4)},past={pizza:[],tea:[]},future={pizza:[],tea:[]};
 const tab={pizza:1,tea:0},tools={1:'pepperoni',2:'basil',3:'heart'};
 let selectedPiece=null;
 let kind='pizza',guest=0,ink=0,width=16,size=100,turn=0,stage='edit',timer=0,drag=null,erase=false,stamp='heart',resultName='';
 const dish=()=>state[kind],pizza=()=>kind==='pizza',sub=()=>tab[kind],canvas=()=>$('#platter'),ready=()=>stage==='done';
 const who=()=>esc(names[guest]);
 const cafe=setupCafe({root,user,me,people,roomCode,playerName,esc,guestArt,tone,panel,save,summary,stage:()=>stage,dish,enter(k,recipe){
  guest=user.hero;erase=false;drag=null;
  if(recipe){replace(recipe);return}
  if(k!==kind)stage='edit';
  kind=k;render()
 }});
 const restaurant=diner({root,user,save,esc,toast,chime,tone,onServe,people,me,playerName,guestArt});
 root.addEventListener('click',e=>{const b=e.target.closest('[data-shop]');if(b)restaurant.open(b.dataset.shop)});
 function back(){
  if(restaurant.active()){restaurant.back();return}
  if(root.hidden)return;
  if(cafe.isHall()){hide();onBack();return}
  if(stage==='cooking'){toast('Món sắp xong rồi!');return}
  drag=null;cafe.showHall()
 }
 function open(){
  guest=user.hero;$('#lobby').hidden=true;root.hidden=false;
  root.innerHTML='<div class="kHead">'+option('back',ic('door')+' Về sảnh','','glass').replace('<button','<button id="kBack"')+'<h2>Bếp <span>Chibi</span></h2><div>'+option('awards',cookIcon(3)+'Quà thắng','','glass')+option('book',cookIcon(2)+'Sổ món','','glass')+'</div></div>'+
  '<div class="kScene"><section id="customer"></section><div id="dishArea"><div id="dishTitle"></div><div class="kFood"><canvas id="platter" aria-label="Bàn trang trí món ăn" width="900" height="900"></canvas></div><div id="kHint"></div></div><div id="kTools"></div></div>'+
  '<section id="pantry"><div id="foodTypes"></div><div id="foodTabs"></div><div id="supplies"></div><div id="cookFoot"></div></section>';
  const c=canvas();c.addEventListener('pointerdown',begin);c.addEventListener('pointermove',dragPoint);c.addEventListener('lostpointercapture',end);
  cafe.mount()
 }
 function hide(){
  restaurant.close();cafe.close();clearTimeout(timer);stage='edit';drag=null;root.hidden=true;root.replaceChildren()
 }
 function drawGuest(){
  if(stage==='edit'||stage==='cooking'){
   $('#customer').innerHTML='<div class="guestBox"><div class="kSpeech">'+(stage==='cooking'?(pizza()?'Mùi bánh thơm quá!':'Lắc đều lên nào!'):'Đầu bếp '+esc(playerName()))+'</div><canvas id="kGuest" width="720" height="570"></canvas><div class="kLedge"></div></div><div id="kWatch"></div>';
   guestArt($('#kGuest'),user.hero,user.look);cafe.watchList();return
  }
  const text=ready()?'Cho mình thử với!':['Ngon tuyệt!','Mình thích lắm!','Cho mình thêm nhé!','Tuyệt cú mèo!'][guest];
  $('#customer').innerHTML='<div class="guestBox"><div class="kSpeech">'+text+'</div><canvas id="kGuest" width="720" height="570"></canvas><div class="kLedge"></div></div><div class="kPeople"><strong>'+who()+'</strong><div>'+names.map((name,i)=>option('guest',face(i),i,'kFace',guest===i).replace('<button','<button aria-label="Chọn '+esc(name)+'"')).join('')+'</div><small>♥ Đã mời '+user.served[guest]+' món</small></div>';
  guestArt($('#kGuest'),guest,user.styles[guest]);drawFaces($('#customer'),user.styles)
 }
 function remember(){
  past[kind].push(copyDish(dish()));if(past[kind].length>35)past[kind].shift();future[kind]=[]
 }
 function history(back){
  const from=(back?past:future)[kind],to=(back?future:past)[kind];if(!from.length)return;
  to.push(dish());state[kind]=from.pop();render()
 }
 function group(key,labels){
  return '<div class="kPills">'+labels.map((label,i)=>option('pick',label,key+':'+i,'',dish()[key]===i)).join('')+'</div>'
 }
 function swatches(list,selected,type,labels){
  return '<div class="kSwatch">'+list.map((c,i)=>option(type,'<span style="background:'+c+'"></span>',i,'',selected===i).replace('<button','<button aria-label="'+labels[i]+'" title="'+labels[i]+'"')).join('')+'</div>'
 }
 function grid(list,action='ingredient',cols=3){
  const d=dish();
  return '<div class="kGrid" style="--cols:'+cols+'">'+list.map(k=>{
   const closed=!earned(rewardFor(k),user);
   const count=action==='stamp'?d.stickers.filter(p=>p.k===k).length:pizza()?d.pieces.filter(p=>p.k===k).length:d.extras.includes(k)?(d.amount[k]||1):0;
   const on=action==='stamp'?stamp===k&&!erase:action==='sticker'?d.sticker===k:pizza()?(d.base===k||d.sauce===k||(tools[sub()]===k&&!erase)):d.flavor===k||!!count;
   return option(action,toolIcon(k)+'<span>'+foods[k]+'</span>'+(closed?'<i>'+ic('lock')+'</i>':count?mark(pizza()||action==='stamp'?count:'×'+count):on?mark(ic('check')):''),k,'kCell'+(closed?' locked':''),on).replace('<button','<button aria-label="'+foods[k]+(closed?' · '+rewardFor(k).label:'')+'" aria-pressed="'+on+'"')
  }).join('')+'</div>'
 }
 function pizzaPanel(){
  const d=dish();
  if(sub()===0)return leaf('Đế bánh',grid(bases))+leaf('Sốt nền',grid(sauces))+range('Phô mai','cheese',d.cheese,0,100,10)+leaf('Độ chín',group('bake',['Mềm','Vàng','Giòn']));
  if(sub()===4)return leaf('Chọn màu sốt',swatches(inks,ink,'ink',['Mayonnaise','Cà chua','Mù tạt','Rau xanh','BBQ','Dâu','Khoai tím','Bạc hà']))+range('Nét vẽ','width',width,5,35,1,' px')+leaf('Họa tiết có sẵn','<div class="kPatterns">'+['Trái tim','Xoắn ốc','Lưới sốt','Gợn sóng'].map((s,i)=>option('motif',s,i,'light')).join('')+'</div>')+option('clearLines','Xóa phần sốt vẽ','','flat');
  return grid(sub()===1?meat:sub()===2?veggies:decor)+'<div class="rangePair">'+range('Kích cỡ','size',size,45,160,5)+range('Xoay','turn',turn,0,360,15,'°')+'</div><div class="kPills rowOps">'+option('scatter','Rải đều')+option('erase',erase?'Đang xóa':'Gỡ từng miếng','','',erase)+option('remove','Gỡ cả loại')+'</div>'
 }
 function teaPanel(){
  const d=dish();
  if(sub()===0)return grid(flavors)+leaf('Thêm lớp siro',group('syrup',['Không','Dâu','Xoài','Sô-cô-la','Nho','Bạc hà']));
  if(sub()===1)return leaf('Nền trà',group('tea',['Hồng trà','Lục trà','Ô long','Lài']))+range('Lượng sữa','milk',d.milk,0,100,5)+range('Độ ngọt','sugar',d.sugar,0,100,5)+range('Lượng đá','ice',d.ice,0,100,5)+'<p class="kTip">Chỉnh từng thanh để đổi tỉ lệ trà, sữa, đường và đá trong ly.</p>';
  if(sub()===2)return grid([...teaTops,'mango','stars','crystal'])+'<p class="kTip">Chạm nhiều lần để chọn 1, 2, 3 phần hoặc bỏ topping.</p>';
  if(sub()===3)return leaf('Màu ống hút',swatches(straws,d.straw,'straw',['Xanh ngọc','Hồng','Tím','Cam','Xanh lá','Xanh đậm']))+leaf('Kiểu ống hút',group('strawKind',['Trơn','Sọc','Nơ','Hoa']))+leaf('Họa tiết ly',group('pattern',['Trơn','Chấm bi','Tim','Sao','Hoa','Kẻ sọc']))+'<label class="kLegend">Chữ trên ly<input maxlength="12" autocomplete="off" id="drinkLabel" value="'+esc(d.label)+'" placeholder="Tên hoặc lời nhắn"></label>';
  return leaf('Huy hiệu giữa ly',grid(['heart','cat','bear','flower','bow','sun'],'sticker'))+leaf('Nhãn dán tự do',grid(['heart','flower','cloud','bow','berrybits','mint','cat','sun'],'stamp',4))+'<div class="rangePair">'+range('Kích cỡ','size',size,45,160,5)+range('Xoay','turn',turn,0,360,15,'°')+'</div><div class="kPills rowOps">'+option('erase',erase?'Đang xóa':'Gỡ từng nhãn','','',erase)+option('clearStamps','Gỡ hết nhãn')+'</div>'
 }
 function paint(){
  renderFood(canvas(),dish(),ready()||stage==='served');
  $('#dishTitle').textContent=dishTitle(dish());
  $('#dishArea').dataset.stage=stage;$('#dishArea').dataset.kind=kind;
 }
 function drawTools(){
  $('#kTools').innerHTML=option('undo',ic('prev')+'Hoàn tác')+option('redo',ic('next')+'Làm lại')+option('random',dice+'Ngẫu nhiên')+option('clear',trash+'Làm mới');
  $('#kTools [data-k=undo]').disabled=!past[kind].length;$('#kTools [data-k=redo]').disabled=!future[kind].length;
  root.dataset.stage=stage;
 }
 function render(){
  if(root.hidden)return;
  selectedPiece=null;drawGuest();paint();drawTools();
  $('#foodTypes').innerHTML=option('type',cookIcon(0)+'Pizza','pizza','',pizza())+option('type',cookIcon(1)+'Trà sữa','tea','',!pizza());
  $('#foodTabs').innerHTML=tabs[kind].map((t,i)=>option('tab',t,i,'',sub()===i)).join('');
  refill(true)
 }
 function refill(resetScroll=false){
  const d=dish(),area=$('#supplies'),pos=resetScroll?0:area.scrollTop;
  const hint=pizza()?sub()===4?'Kéo trên bánh để vẽ sốt':sub()===0?'Chọn đế bánh, sốt nền và độ chín':erase?'Chạm vào miếng nhân để gỡ':'Chạm để đặt '+foods[tools[sub()]].toLowerCase()+' · Kéo để dời':sub()===4?(erase?'Chạm vào nhãn cần gỡ':'Chạm trên ly để dán hình · Kéo để dời'):'Tự pha theo khẩu vị của bạn';
  $('#kHint').textContent=selectedPiece?'Đã chọn '+foods[selectedPiece.k].toLowerCase()+' · Có thể đổi cỡ và xoay':hint;
  area.innerHTML=pizza()?pizzaPanel():teaPanel();
  area.querySelectorAll('[data-ingredient]').forEach(c=>thumb(c,c.dataset.ingredient));
  area.scrollTop=pos;
  $('#cookFoot').innerHTML=option('cook',pizza()?'Nướng bánh':'Lắc trà sữa','','yellow');
  if(stage==='cooking'){
   area.innerHTML='<div class="kCelebration">'+cookIcon(pizza()?0:1)+'<h3>'+(pizza()?'Lò đang nướng…':'Đang lắc trà…')+'</h3><div class="kTimer"><i></i></div></div>';
   $('#cookFoot').innerHTML='';return
  }
  if(ready()||stage==='served'){
   const sent=stage==='served';
   const text=summary(d);
   area.innerHTML='<div class="kCelebration">'+(sent?'<div class="kLove">♥ ♥ ♥</div>':cookIcon(pizza()?0:1))+'<h3>'+(sent?who()+' đã thưởng thức!':'Món đã sẵn sàng!')+'</h3><p>'+text+'</p><label>Tên công thức<input id="recipeName" maxlength="30" autocomplete="off" value="'+esc(resultName)+'"></label>'+option('save',ic('book')+' Lưu vào sổ món','','blue')+'</div>';
   $('#cookFoot').innerHTML=option('edit','Sửa món','','light')+option(sent?'new':'serve',sent?'Món mới':'Mời '+who(),'','yellow')
  }
 }
 function summary(d){
  if(d.kind==='pizza')return [foods[d.base],foods[d.sauce],d.cheese+'% phô mai',...new Set(d.pieces.map(p=>foods[p.k])),['Nướng mềm','Nướng vàng','Nướng giòn'][d.bake]].join(' · ');
  return [foods[d.flavor],['Hồng trà','Lục trà','Ô long','Trà lài'][d.tea],d.milk+'% sữa',d.sugar+'% đường',d.ice+'% đá',...d.extras.map(k=>foods[k]+' ×'+(d.amount[k]||1))].join(' · ')
 }
 function book(){
  function card(title,d,key,i,custom){
   return '<div class="bookCard">'+option(key,'<canvas data-dish="'+i+'" width="240" height="240"></canvas><strong>'+esc(title)+'</strong>',i)+(custom?option('forget','Xóa',i,'removeDish'):'')+'</div>'
  }
  panel('Sổ món','<div class="kBook"><h3>Món của bạn</h3>'+(user.book.length?'<div class="recipeRows">'+user.book.map(({name,d},i)=>card(name,d,'load',i,true)).join('')+'</div>':'<p>Lưu công thức sau khi nướng bánh hoặc lắc trà sữa.</p>')+'<h3>Công thức gợi ý</h3><div class="recipeRows">'+recipes.map(([name],i)=>card(name,sample(i),'sample',i,false)).join('')+'</div></div>','cookBook',true);
  tray.querySelectorAll('[data-dish]').forEach(c=>{const i=+c.dataset.dish;renderFood(c,c.closest('button').dataset.k==='load'?user.book[i].d:sample(i),true)})
 }
 function awards(){
  panel('Quà chiến thắng','<p>Đã thắng '+user.wins+' trận, trong đó có '+(user.duelWins||0)+' trận đấu với bạn bè được ghi nhận từ khi mở bếp.</p><div class="stack prizes">'+rewards.map(r=>'<div class="row">'+toolIcon(r.pizza)+toolIcon(r.tea)+'<div><b>'+r.label+'</b><small>'+foods[r.pizza]+' & '+foods[r.tea]+'</small></div>'+ic(earned(r,user)?'check':'lock')+'</div>').join('')+'</div><p class="note">Thắng người chơi khác hoặc đấu với máy để nhận quà theo mốc. Quà cuối cần một chiến thắng online.</p>','prizes');
  tray.querySelectorAll('[data-ingredient]').forEach(c=>thumb(c,c.dataset.ingredient))
 }
 function select(key){
  const reward=rewardFor(key);if(!earned(reward,user)){toast(reward.label+' để mở '+foods[key]+'.');return}
  const d=dish();
  if(pizza()&&sub()>0){tools[sub()]=key;erase=false}
  else{
   remember();
   if(!pizza()&&!flavors.includes(key)){
    const amount=(d.extras.includes(key)?d.amount[key]||1:0)+1;
    if(amount===1||amount===4)change(d,key,user);
    d.amount[key]=amount%4
   }else change(d,key,user)
  }
  paint();drawTools();refill()
 }
 function replace(next){kind=next.kind;remember();state[kind]=copyDish(next);stage='edit';erase=false;render()}
 function cook(){
  stage='cooking';resultName=dishTitle(dish());tone(200,.42,890);render();
  timer=setTimeout(()=>{chime();stage='done';render();decorate($('.kFood'),22)},1450)
 }
 function serve(){
  resultName=$('#recipeName').value.trim()||dishTitle(dish());stage='served';user.served[guest]++;onServe();save();chime();render();decorate($('.guestBox'))
 }
 function keep(){
  resultName=$('#recipeName').value.trim()||dishTitle(dish());
  if(user.book.length>=30){toast('Sổ đã đầy. Xóa một công thức để lưu món mới.');return}
  const d=copyDish(dish());
  if(user.book.some(r=>r.name===resultName&&JSON.stringify(d)===JSON.stringify(r.d))){toast('Món này đã có trong sổ.');return}
  user.book.unshift({name:resultName,d});save();chime();toast('Đã lưu “'+resultName+'” vào sổ món!')
 }
 function motif(i){
  const patterns=makeMotif(i,ink,width);
  if(dish().lines.length+patterns.length>50){toast('Hãy xóa bớt nét trước khi vẽ thêm.');return}remember();dish().lines.push(...patterns);paint();drawTools()
 }

 function click(e){
  const b=e.target.closest('button[data-k]');if(!b||b.disabled||root.hidden)return;
  const key=b.dataset.k,v=b.dataset.v,n=Number(v),d=dish();tone();selectedPiece=null;
  if(key==='back'){back();return}
  if(stage==='cooking')return;
  if(key==='guest'){guest=n;if(stage==='served')stage='done';render();return}
  if(key==='type'){if(kind===v){stage='edit';render()}else cafe.visit(v);return}
  if(key==='tab'){tab[kind]=n;erase=false;stage='edit';render();return}
  if(key==='book'){book();return}
  if(key==='awards'){awards();return}
  if(key==='sample'||key==='load'){const next=key==='load'?user.book[n].d:sample(n);close();cafe.visit(next.kind,next);return}
  if(key==='forget'){panel('Xóa công thức?','<p>'+esc(user.book[n].name)+'</p>'+option('delete','Xóa khỏi sổ',n,'yellow primary')+option('book','Giữ lại','','light primary'),'forgetRecipe');return}
  if(key==='delete'){user.book.splice(n,1);save();book();return}
  if(key==='save'){keep();return}
  if(key==='serve'){serve();return}
  if(key==='edit'){stage='edit';render();return}
  if(key==='new'||key==='clear'){replace(fresh(kind));return}
  if(key==='cook'){cook();return}
  if(key==='ingredient'){select(v);return}
  if(key==='random'){replace(surprise(kind,user));return}
  if(key==='undo'||key==='redo'){history(key==='undo');return}
  if(key==='motif'){motif(n);return}
  if(key==='ink')ink=n;
  else if(key==='stamp'){stamp=v;erase=false}
  else if(key==='erase')erase=!erase;
  else{
   remember();
   if(key==='pick'){const [field,val]=v.split(':');d[field]=+val}
   if(key==='straw')d.straw=n;
   if(key==='sticker')d.sticker=d.sticker===v?'':v;
   if(key==='clearStamps')d.stickers=[];
   if(key==='clearLines')d.lines=[];
   if(key==='scatter'){
    if(d.pieces.length>=110){toast('Bánh đã đầy nhân.');return}
    const count=d.pieces.length;sprinkle(d,tools[sub()]);d.pieces.slice(count).forEach(p=>{p.size=size/100;p.a+=turn});erase=false
   }
   if(key==='remove')d.pieces=d.pieces.filter(p=>p.k!==tools[sub()])
  }
  paint();drawTools();refill()
 }
 root.addEventListener('click',click);tray.addEventListener('click',click);
 root.addEventListener('input',e=>{
  const el=e.target,r=el.dataset.range;
  if(el.id==='recipeName'){resultName=el.value;return}
  if(el.id==='drinkLabel'||['cheese','milk','sugar','ice'].includes(r)){
   if(!el.dataset.remember){remember();el.dataset.remember='yes'}
   if(el.id==='drinkLabel')dish().label=el.value;else dish()[r]=+el.value;paint();drawTools()
  }
  if(!r)return;
  el.closest('label').querySelector('output').textContent=el.value+el.dataset.unit;
  if(r==='size')size=+el.value;if(r==='turn')turn=+el.value;if(r==='width')width=+el.value;
  if(selectedPiece&&(r==='size'||r==='turn')){
   if(!el.dataset.remember){remember();el.dataset.remember='yes'}
   if(r==='size')selectedPiece.size=size/100;
   else selectedPiece.a=pizza()?turn:turn*Math.PI/180;
   paint();drawTools()
  }
 });
 root.addEventListener('change',e=>{delete e.target.dataset.remember});
 function coord(e){
  const r=canvas().getBoundingClientRect(),x=Math.round((e.clientX-r.left)*720/r.width-360),y=Math.round((e.clientY-r.top)*720/r.height);
  return [x,pizza()?Math.round((y-369)/.835):y]
 }
 function allowed(x,y){
  return pizza()?Math.hypot(x,y)<234:Math.abs(x)<148&&y>273&&y<607
 }
 function begin(e){
  if(stage!=='edit'||drag||!e.isPrimary)return;
  const [x,y]=coord(e),d=dish();
  if(!allowed(x,y))return;
  if(pizza()&&sub()===0||!pizza()&&sub()!==4){toast(pizza()?'Chọn Thịt cá, Rau củ, Tạo hình hoặc Vẽ sốt.':'Mở Trang trí để dán hình lên ly.');return}
  const drawing=pizza()&&sub()===4,group=pizza()?d.pieces:d.stickers;
  if(drawing&&d.lines.length>=50){toast('Tối đa 50 nét sốt.');return}
  const index=group.findLastIndex(p=>Math.hypot(p.x-x,p.y-y)<33*(p.size||1));
  if(erase&&!drawing){if(index>=0){remember();group.splice(index,1);paint();refill();drawTools()}return}
  remember();
  if(drawing){
   const stroke={ink,w:width,pts:[[x,y],[x+1,y]]};d.lines.push(stroke);drag={stroke}
  }else if(index!==-1){
   const hit=group[index];size=Math.round((hit.size||1)*100);turn=Math.round(((pizza()?hit.a:hit.a*180/Math.PI)+360)%360);
   drag={item:hit,x:hit.x-x,y:hit.y-y}
  }else{
   if(group.length>=(pizza()?110:40)){toast('Đã hết chỗ. Hãy gỡ bớt chi tiết.');return}
   const p={k:pizza()?tools[sub()]:stamp,x,y,a:pizza()?turn:turn*Math.PI/180,size:size/100};
   group.push(p);drag={item:p,x:0,y:0};tone(460,.1,890)
  }
  selectedPiece=drag.item||null;canvas().setPointerCapture(e.pointerId);paint();drawTools()
 }
 function dragPoint(e){
  if(!drag||!e.isPrimary)return;
  let [x,y]=coord(e);
  if(drag.item){x+=drag.x;y+=drag.y}if(!allowed(x,y))return;
  if(drag.stroke){
   const pts=drag.stroke.pts,last=pts.at(-1);
   if(pts.length>=320||Math.hypot(last[0]-x,last[1]-y)<3)return;
   pts.push([x,y])
  }else Object.assign(drag.item,{x,y});
  renderFood(canvas(),dish())
 }
 window.addEventListener('keydown',e=>{
  if(root.hidden||restaurant.active()||cafe.isHall()||tray.open||e.target.tagName==='INPUT'||stage!=='edit'||drag||e.repeat)return;
  if(e.ctrlKey||e.metaKey){
   if(e.code==='KeyZ'||e.code==='KeyY'){
    e.preventDefault();history(e.code==='KeyZ'&&!e.shiftKey)
   }
   return;
  }
  if(e.key==='Delete'&&selectedPiece){
   const group=pizza()?dish().pieces:dish().stickers;
   const i=group.indexOf(selectedPiece);
   if(i>=0){remember();group.splice(i,1);render()}
  }
  if(e.code==='KeyR'&&selectedPiece){
   remember();turn=(turn+15)%360;selectedPiece.a=pizza()?turn:turn*Math.PI/180;
   paint();drawTools();refill()
  }
  if(e.code==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();cook()}
 });
 function end(){if(!drag)return;drag=null;refill();drawTools()}
 return {open,hide,back,send:cafe.send,active:cafe.active}
}

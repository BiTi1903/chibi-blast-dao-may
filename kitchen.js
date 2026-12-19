import {ic} from './art.js?v=02070958151f';
import {stock,counters,rackKeys as stockKeys,rackStock,ingredient,vessels,specials,center,defaultLayout,furniture,carried,operate,startRoom,drinks} from './pantry.js?v=02070958151f';
import {fresh} from './recipes.js?v=02070958151f';

export const kitchenButton='<span class="kBadge"><span class="cookIcon cook0"></span><span class="cookIcon cook1"></span></span><span class="shopName">Bếp</span>';
const btn=(key,name,v='',active=false)=>'<button type="button" data-pan="'+key+'" data-value="'+v+'" class="'+(active?'on':'')+'">'+name+'</button>';
const isLiquid=k=>drinks.includes(k);
const portion=p=>ingredient[p.id]+' · '+p.amount+(isLiquid(p.id)?' ml':' g');
const title=o=>o?.kind==='part'?portion(o.parts[0]):o?.kind==='spill'?'Vết đổ':o?vessels[o.kind][0]+' '+o.size+(o.kind==='cup'?' ml':' cm'):'';
const chips=o=>o.parts.map(portion).join(' · ');
const image=n=>'<canvas class="sample3" data-meal="'+n+'" width="172" height="150"></canvas>';
const recentKey='anh3.d1.lastkitchen';
const stored=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}};
const persist=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o));return true}catch{return false}};
const palette=[0x42bcb2,0xff82a2,0x793fa6,0xffb448,0x427be5,0xffeed2,0x874224];

export function bootKitchen({earn,offline,copy,inviteOnline,request,user,save,toast,panel,close,tone,chime,onBack,esc}){
 const root=document.querySelector('#kitchen'),modal=document.querySelector('#modal');
 const $=q=>root.querySelector(q),m=q=>modal.querySelector(q);
 user.sales??={pizza:0,tea:0};user.served??=[0,0,0,0];user.book??=[];
 let mode='free',view=null,state,code='',me=0,players=[],rev,delta=0,visible=false,timer,busy=false,loading=false,epoch=0;
 let rackOnly=false,pin=-1,step=0,tab=0,kind='cup',style=0,color=palette[0],size=500,draft,selected,tool='',latest,aimed,aimTag='',paint,art,heldStart=0;
 const queue=[],clock=()=>Date.now()+delta;
 const read=()=>({state,me,players,now:clock()});
 const held=()=>carried(state,me);
 const msg=t=>{const e=$('.info3');if(e){e.textContent=t;e.hidden=false;clearTimeout(e.timer);e.timer=setTimeout(()=>e.hidden=true,2900)}};
 function show(name,html,wide=true){
  panel(name,'<section class="pan3">'+html+'</section>','pantry',wide);
  if(paint)for(const el of modal.querySelectorAll('[data-meal]'))paint(el,+el.dataset.meal)
 }
 function menu(invite=''){
  const recent=offline?stored(recentKey):user.lastKitchen;
  show('Bếp 3 Anh Em','<div class="chooseShop">'+btn('mode','<b>Làm tự do</b><small>Thử công thức</small>','free',mode==='free')+btn('mode','<b>Mở quán</b><small>Đón khách, thu vàng</small>','serve',mode==='serve')+'</div>'+
   btn('create','Tạo phòng · '+(mode==='free'?'Làm tự do':'Mở quán'),'','on')+
   '<div class="joinPan"><input aria-label="Mã bếp" placeholder="Nhập mã bếp" maxlength="6" id="panCode" value="'+esc(invite)+'">'+btn('join','Vào phòng')+'</div>'+
   (/^B[A-Z0-9]{5}$/.test(recent)?btn('resume','Mở lại bếp '+recent,recent):'')+
   '<p class="panNote">'+(offline?'Chỉ lưu mã trên máy này. Đăng nhập online để rủ bạn.':'Mỗi mã lưu một quán riêng. Tối đa 4 người cùng bếp.')+'</p>',false);
  m('#panCode').onkeydown=e=>{if(e.key==='Enter')m('[data-pan=join]').click()}
 }
 function schedule(ms){clearTimeout(timer);if(visible&&!offline)timer=setTimeout(sync,ms)}
 function receive(r){
  if(r.state)state=r.state;code=r.code;rev=r.rev;me=r.me;players=r.players;delta=r.now-Date.now();
  if($('.code3'))$('.code3').textContent=code+' · '+players.length+'/4'
 }
 async function enter(key,reserved){
  if(loading)return;
  if(key&&!/^B[A-Z0-9]{5}$/.test(key)){toast('Nhập mã bếp gồm 6 ký tự, bắt đầu bằng B.');return}
  loading=true;const id=++epoch;
  try{
   const [r,lib]=await Promise.all([
    offline?null:reserved||request({action:key?'join':'create',code:key,mode}),
    import('./restaurant.js?v=02070958151f')
   ]);
   if(id!==epoch||!m('.pan3')||!modal.open)return;
   if(offline){
    code=key||'B'+Array.from(crypto.getRandomValues(new Uint8Array(5)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');
    state=key?stored('anh3.d1.kitchen.'+key):startRoom(mode,Date.now());
    if(!state){toast('Chưa có mã bếp này trên máy.');return}
    players=[{id:0,hero:user.hero,name:user.name,look:user.look}];me=0;delta=0;
    persist('anh3.d1.kitchen.'+code,state);persist(recentKey,code)
   }else{receive(r);user.lastKitchen=code;save()}
   rackOnly=false;tool='';pin=-1;mode=state.mode;aimTag='';tab=0;kind='cup';size=500;style=0;
   close();visible=true;root.hidden=false;document.querySelector('#lobby').hidden=true;
   root.innerHTML='<canvas class="panorama" aria-label="Bếp 3D"></canvas><div class="people3"></div>'+
    '<div class="panTop">'+btn('back',ic('door')+'<span>Sảnh</span>')+btn('copy','<span class="panInvite">'+(offline?'Mã':'Mời')+'</span>'+'<span class="code3">'+esc(code)+' · '+players.length+'/4</span>')+btn('camera',user.thirdKitchen?'Góc 3':'Góc 1')+btn('book','Sổ món')+btn('more','Thêm')+'</div>'+
    '<div class="panOrders"></div><div class="panTip" hidden></div><div class="pad3d"><i></i></div><div class="panDot"></div><output class="info3" hidden></output>'+
    '<div class="carry3"></div><div class="panKeys"></div><div class="panBar">'+btn('base','Ly & bánh')+btn('stock','Nguyên liệu')+btn('tools','Dụng cụ')+btn('hands','Tay bếp')+'</div>';
   $('.panTop [data-pan=back]').setAttribute('aria-label','Về sảnh');
   root.className=mode==='serve'?'serving3':'';
   paint=lib.paintMeal;art=lib;
   view=lib.restaurant({root,user,read,aim,tap,head});
   busy=false;queue.length=0;schedule(200);orders();
   msg(key?'Đã vào bếp '+code:'Kéo để nhìn · Chạm để lấy hoặc đặt đồ');
  }catch(e){console.error(e);if(visible)back();toast(e.status?e.message:'Chưa mở được bếp. Hãy thử lại.')}
  finally{loading=false}
 }
 function hide(){
  if(!visible)return;
  visible=false;clearTimeout(timer);
  if(!offline)request({action:'leave',code}).catch(()=>{});
  else{
   const obj=held();if(obj)Object.assign(obj,{by:null,x:view?.at.x||0,z:view?.at.z||0});
   persist('anh3.d1.kitchen.'+code,state)
  }
  epoch++;view?.stop();view=null;root.hidden=true;root.replaceChildren();heldStart=0
 }
 function back(){
  if(queue.length){
   schedule(0);
   show('Đang lưu bếp','<p>Còn '+queue.length+' thao tác chưa xác nhận. Nếu rời ngay, một số thay đổi có thể chưa được lưu.</p>'+btn('retrySave','Thử lại','',true)+btn('discard','Rời bếp ngay'));
   return
  }
  hide();onBack()
 }
 async function sync(){
  if(!visible||busy||offline)return;
  busy=true;const id=epoch,entry=queue[0];let delay=players.length>1?450:3000;
  try{
   const r=await request({action:'sync',code,rev,at:view.at,...entry});
   if(id!==epoch)return;
   receive(r);if(entry){queue.shift();reward(r.result)}orders();
   if(!queue.length&&m('[data-pan=discard]')){close();back()}
  }catch(e){
   if(id!==epoch)return;
   if([401,403,404].includes(e.status)){hide();onBack();toast(e.message);return}
   if(e.status===400&&entry){queue.shift();msg(e.message)}
   else{msg('Đang kết nối lại…');delay=1400}
  }finally{if(id===epoch){busy=false;schedule(queue.length&&delay!==1400?10:delay)}}
 }
 function send(cmd){
  if(!visible)return;
  tone();
  if(!offline){
   if(queue.length>=3){msg('Đang lưu thao tác…');return}
   queue.push({cmd,nonce:crypto.randomUUID()});schedule(0);return
  }
  const next=JSON.parse(JSON.stringify(state)),result=operate(next,me,cmd,clock());
  if(result.error){msg(result.error);return}
  state=next;
  if(!persist('anh3.d1.kitchen.'+code,state))toast('Bộ nhớ máy đã đầy.');
  reward(result);orders()
 }
 let serveStreak=0;
 const photoToppings=new Set(['pepperoni','mushroom','ham','pineapple','chicken','pepper','basil','olive','cherry','shrimp','goldstar','crown']);
 function reward(result){
  if(!result)return;
  if(result.note)msg(result.note);
  const dish=result.finished;if(!dish)return;
  const {coins=0,stars=0}=result,k=dish.kind==='cup'?'tea':dish.kind;
  if(k!=='cake'){
   const d=fresh(k);
   if(k==='pizza')d.pieces=dish.parts.filter(p=>photoToppings.has(p.id)).map(p=>({k:p.id,x:p.x*22000/dish.size,y:p.z*22000/dish.size,a:0}));
   else d.extras=dish.parts.filter(p=>['pearl','jelly','pudding','cream','oreo'].includes(p.id)).map(p=>p.id);
   user.latestDish=d
  }
  user.notebook=[dish,...(user.notebook||[])].slice(0,16);
  let bonus=0;
  if(stars>=4){serveStreak++;if(serveStreak>=2)bonus=Math.min(100,(serveStreak-1)*25)}
  else if(stars>0)serveStreak=0;
  const totalCoins=coins+bonus;
  if(totalCoins){user.coins+=totalCoins;user.xp+=stars*5+(bonus?5:0);user.sales[k]=(user.sales[k]||0)+1;chime()}
  earn({cook:1,[k]:1,serve:stars?1:0,happy:stars>=3?1:0});
  save();msg(stars?'★ '+stars+'/5 · '+result.note+' · +'+totalCoins+' vàng'+(bonus?' (🔥 Chuỗi x'+serveStreak+' +'+bonus+')':''):'Đã lưu công thức vào Sổ món.')
 }
 function head(n,t,el,status){
  if(!el){
   el=document.createElement('button');el.dataset.pan='guest';$('.people3').append(el);return el
  }
  el.dataset.value=t.i;
  el.innerHTML=status==='waiting'?image(t.order)+'<b>Bàn '+(n+1)+'</b>':status==='eating'?'Đang ăn…':'★ '+t.rating.stars+' <b>+'+t.rating.coins+' vàng</b>';
  if(status==='waiting')paint(el.querySelector('canvas'),t.order)
 }
 function orders(){
  if(mode!=='serve')return;
  const el=$('.panOrders');
  const key=state.tables.map(t=>[t.i,t.order,t.rating?clock()>=t.until?2:1:0,t.arrive<=clock()]).join();
  if(key===el.dataset.key)return;
  el.dataset.key=key;
  el.innerHTML=state.tables.map((t,n)=>t.arrive>clock()?'':btn('guest','<b>'+(n+1)+'</b>'+(t.rating?clock()<t.until?'…':ic('coin')+' Thu':image(t.order)),t.i)).join('');
  for(const c of el.querySelectorAll('canvas'))paint(c,+c.dataset.meal)
 }
 function guest(i){
  const t=state.tables.find(t=>t.i===i);if(!t)return;
  const near=Math.hypot(center(i).x-view.at.x,center(i).z-view.at.z)<2.7;
  if(t.rating){
   if(clock()<t.until){msg('Khách đang ăn…');return}
   if(near)send({type:'collect',i});else msg('Lại gần bàn để nhận '+t.rating.coins+' vàng và xem đánh giá.');
   return
  }
  if(held()&&vessels[held().kind]&&near){send({type:'serve',i});return}
  recipe(t.order,'Bàn '+(state.tables.indexOf(t)+1)+' · ')
 }
 function aim(p){
  aimed=p;
  if(mode==='serve'&&offline&&Math.floor(clock()/500)!==latest){latest=Math.floor(clock()/500);orders()}
  const h=held(),o=p?.obj,key=[h?.id,h?.parts[0]?.amount,o?.id,p?.k,p?.i,h?.baked,queue.length,user.coins].join();
  if(aimTag===key)return;aimTag=key;
  const liquid=h?.kind==='part'&&isLiquid(h.parts[0].id);
  $('.carry3').textContent=(queue.length?'Lưu… · ':'')+(h?title(h):o?title(o):p?furniture[p.k]||'Sàn':'')+(mode==='serve'?'  ·  '+user.coins+' vàng':'');
  const take=h?liquid?'Rót':h.kind==='part'?h.parts[0].id==='icing'?'Bắt kem':'Rải':'Đặt':o?o.kind==='spill'?'Lau':'Cầm':p?.k==='table'?'Bàn':stockKeys.includes(p?.k)?'Lấy đồ':counters[p?.k]?furniture[p.k]:'Chọn';
  $('.panKeys').innerHTML=(liquid?btn('place','Đặt chai'):'')+(h?btn('trash','Bỏ'):'')+btn(liquid?'pour':'use',take,'',true)
 }
 function apply(p,amount){
  if(!p){msg('Nhìn xuống mặt bàn hoặc sàn.');return}
  const h=held();
  send({type:h.kind==='part'?'apply':'place',id:p.id,x:p.x,z:p.z,amount})
 }
 function tap(p){
  if(!p){msg('Tiến lại gần hoặc kéo xuống để nhìn bàn.');return}
  const h=held();
  if(p.k==='table'&&mode==='serve'&&!p.obj&&(!h||vessels[h.kind])){guest(p.i);return}
  if(h){apply(p);return}
  if(p.obj){send({type:'take',id:p.id});return}
  if(stockKeys.includes(p.k)){rackOnly=true;tool='';tab=stockKeys.indexOf(p.k);pantry();return}
  if(Object.hasOwn(counters,p.k)){
   selectBase(counters[p.k]);return
  }
  if(p.k==='oven'){tools();return}
  if(p.k==='bench'||p.k==='serve')base();else msg('Chọn Ly & bánh hoặc Nguyên liệu để bắt đầu.')
 }
 function selectBase(next){
  kind=next;size=kind==='cup'?500:kind==='cake'?22:30;style=0;base()
 }
 function base(){
  if(held()){msg('Chạm mặt bàn để đặt đồ trước.');return}
  const cup=kind==='cup',label=vessels[kind];
  show('Chọn ly hoặc cốt bánh','<div class="panTabs">'+Object.keys(vessels).map(k=>btn('vessel',vessels[k][0],k,k===kind)).join('')+'</div><div class="customDish"><canvas width="300" height="250"></canvas><div><h3>'+label[style+1]+'</h3><div class="panTabs">'+label.slice(1).map((n,i)=>btn('style',n,i,i===style)).join('')+'</div><label>Kích cỡ · <output>'+size+(cup?' ml':' cm')+'</output><input type="range" id="sizePan" min="'+(cup?350:18)+'" max="'+(cup?900:42)+'" step="'+(cup?25:1)+'" value="'+size+'"></label>'+(kind==='pizza'?'<p>Đế từ bột đã ủ. Có thể thêm sốt, rắc nhân hoặc nướng trước.</p>':'<div class="dyes3">'+palette.map(c=>btn('color','<i style="background:#'+c.toString(16)+'"></i>',c,c===color)).join('')+'</div>')+'</div></div>'+btn('make','Cầm '+label[0].toLowerCase(),'','on'));
  const draw=()=>art.preview(m('.customDish canvas'),{kind,size,style,color,parts:[],baked:0});
  m('#sizePan').oninput=e=>{size=+e.target.value;m('.customDish output').textContent=size+(cup?' ml':' cm');draw()};draw()
 }
 function pantry(){
  if(held()){msg('Đặt đồ hoặc rót hết trước khi lấy thêm.');return}
  const all=rackStock(tab,user.stockOrder);
  const tabs=rackOnly?'':'<div class="panTabs pantryTabs">'+stock.map(([n],i)=>btn('tab',n,i,tab===i)).join('')+'</div>';
  show(rackOnly?'Kệ '+stock[tab][0]:'Kệ nguyên liệu',tabs+
   '<div class="shelf3 bins3">'+all.map(k=>btn('portion','<canvas width="120" height="96"></canvas><span>'+ingredient[k]+'</span>',k)).join('')+'</div>'+btn('sort','Đổi vị trí trên kệ'));
  for(const node of modal.querySelectorAll('[data-pan=portion]'))art.paintStock(node.querySelector('canvas'),node.dataset.value);
  if(tool==='sort')m('[data-pan=sort]').textContent='Chọn 2 ô để đổi · Xong'
 }
 function quantity(key){
  const wet=isLiquid(key),unit=wet?' ml':' g',max=wet?900:120,n=pin>=0?specials[pin][4][key]:null;
  const value=n||(wet?100:20);
  show(ingredient[key],'<div class="customDish"><canvas width="300" height="250"></canvas><div><label>Lượng lấy · <output>'+value+unit+'</output><input id="qty3" type="range" min="1" max="'+max+'" value="'+value+'"></label><div class="panTabs">'+(wet?[5,15,30,50,100,150,200,300]:[5,10,20,30,50,60,80,100]).map(i=>btn('preset',i+unit,i)).join('')+'</div></div></div><p>'+(wet?'Chạm để rót hết, giữ nút Rót để đong từng phần. Có thể đổ ra ngoài ly.':'Chạm đúng vị trí trên bánh, vào miệng ly hoặc đặt thẳng lên bàn.')+'</p><div class="panTabs">'+btn('returnShelf','Về kệ '+stock[tab][0])+btn('get','Cầm lên',key,true)+'</div>');
  const canvas=m('.customDish canvas');
  const draw=amount=>art.preview(canvas,{kind:'part',parts:[{id:key,amount,x:0,z:0}]});
  let frame;draw(value);
  m('#qty3').oninput=e=>{
   const amount=+e.target.value;m('.customDish output').textContent=amount+unit;
   cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(canvas.isConnected)draw(amount)})
  }
 }
 function tools(){
  const h=held()||aimed?.obj;
  if(!h||!vessels[h.kind]){msg('Cầm ly hoặc bánh, hay nhìn vào món cần chỉnh.');return}
  const cup=h.kind==='cup';
  show(title(h),'<div class="customDish"><canvas width="300" height="250"></canvas><div><p>'+esc(chips(h))+'</p><p>'+(cup?h.parts.reduce((a,b)=>a+b.amount,0)+' / '+h.size+' ml':h.kind==='pizza'?'Độ nướng '+Math.round(h.baked*100)+'%':'Cốt '+vessels.cake[h.style+1])+'</p><div class="panTabs">'+(cup?btn('op',h.mixed?'Phân lớp':'Khuấy','mix')+btn('op',h.lid?'Mở nắp':'Đậy nắp','lid'):(h.kind==='pizza'?btn('op','Nướng thêm 25%','bake'):'')+btn('op',h.cut?'Ghép miếng':'Cắt bánh','cut'))+'</div></div></div>'+(held()&&mode==='free'?btn('finish','Hoàn thành & lưu công thức','','on'):btn('ok','Tiếp tục','','on')));
  art.preview(m('.customDish canvas'),h)
 }
 function book(){
  show('Sổ món · Chỉ gợi ý','<div class="shelf3 meals3">'+specials.map(([name],n)=>btn('recipe',image(n)+name,n)).join('')+'</div><h3>Món bạn làm</h3>'+(user.notebook||[]).map(o=>'<details><summary>'+esc(title(o))+'</summary><p>'+esc(chips(o))+'</p></details>').join('')+(user.notebook?.length?'':'<p>Lưu món ở Dụng cụ hoặc hoàn thành đơn để xem lại.</p>'))
 }
 function recipe(n,prefix=''){
  const [name,k,s,v,need,steps]=specials[n];
  show(prefix+name,'<div class="customDish">'+image(n)+'<div><h3>'+vessels[k][v+1]+' · '+s+(k==='cup'?' ml':' cm')+'</h3><p>'+Object.entries(need).map(([id,amount])=>portion({id,amount})).join(' · ')+'</p></div></div><ol>'+steps.map(t=>'<li>'+t+'</li>').join('')+'</ol><div class="panTabs">'+btn('book','Xem món khác')+btn('pin','Ghim gợi ý',n,true)+'</div>')
 }
 function tip(){
  const el=$('.panTip');el.hidden=pin<0;if(pin<0)return;
  const [name,,,,,steps]=specials[pin];
  el.innerHTML=btn('recipe',name,pin)+btn('unpin','×')+'<div>'+steps[step]+'</div>'+btn('hint','‹',-1)+' '+(step+1)+' / '+steps.length+' '+btn('hint','›',1)
 }
 function grid(){
  show('Xếp quán','<div class="design3"><div class="board3">'+draft.map((k,i)=>btn('cell',i===40?'☆':k==='.'?'':furniture[k],i,i===selected).replace('<button','<button aria-label="Ô '+(i+1)+'" data-kind="'+k+'"')).join('')+'</div><div><p>Chọn đồ rồi chạm ô trống để đặt. Chọn hai ô để đổi chỗ. Giữ lối đi từ ☆.</p><div class="panTabs">'+Object.entries({...furniture,'.':'Xóa'}).map(([k,v])=>btn('piece',v,k,k===tool)).join('')+'</div></div></div><div class="panTabs">'+btn('reset','Mẫu có sẵn')+btn('arrange','Lưu bố trí','',true)+'</div>')
 }
 function help(){
  show('Làm quen với bếp','<ol><li>Dùng cần trái hoặc WASD để đi. Kéo màn hình hoặc dùng phím mũi tên để nhìn. Chạm Góc 1 / Góc 3 để đổi camera.</li><li>Chọn ly hay bánh, chạm vị trí bất kỳ để đặt. Chạm lần nữa để cầm lên.</li><li>Chạm kệ để lấy nguyên liệu ở kệ đó. Nút Nguyên liệu mở toàn bộ kho. Chạm vào ly hoặc mặt bánh để thêm. Giữ Rót để đong theo thời gian. Chạm vết đổ để lau.</li><li>Dụng cụ dùng để khuấy, đậy nắp, nướng, cắt hoặc lưu món tự làm. Mở Tay bếp để thử găng, huy hiệu và hiệu ứng.</li><li>Trong quán, chạm hình trên đầu khách để xem đơn. Cầm món đến gần và chạm bàn để giao. Đợi khách ăn rồi nhặt vàng trên bàn.</li></ol>'+btn('ok','Đã hiểu','','on'),false)
 }
 function action(e){
  const b=e.target.closest('[data-pan]');if(!b)return;
  const k=b.dataset.pan,v=b.dataset.value,n=+v;
  if(k==='mode'){mode=v;menu(m('#panCode').value);return}
  if(k==='create'){enter();return}
  if(k==='resume'){enter(v);return}
  if(k==='join'){const value=m('#panCode').value.trim().toUpperCase();if(value)enter(value);else toast('Nhập mã phòng bếp.');return}
  if(!visible)return;
  if(k==='back'){back();return}
  if(k==='retrySave'){close();schedule(0);return}
  if(k==='discard'){close();queue.length=0;back();return}
  if(k==='ok'){close();return}
  if(k==='more'){show('Bếp của bạn',btn('map','Xếp quán')+btn('help','Cách chơi')+btn('copyCode','Sao chép mã '+code),false);return}
  if(k==='help'){help();return}
  if(k==='copy'){
   if(!offline)return inviteOnline();
   show('Phòng '+code,'<p>Bếp này chỉ lưu trên thiết bị.</p>'+btn('copyCode','Sao chép mã'),false);return
  }
  if(k==='copyCode'){copy(code);return}
  if(k==='camera'){user.thirdKitchen=view.toggle();b.textContent=user.thirdKitchen?'Góc 3':'Góc 1';save();return}
  if(k==='use'){tap(view.pick());return}
  if(k==='place'){const p=view.pick();if(p)send({type:'place',x:p.x,z:p.z});else msg('Nhìn xuống chỗ cần đặt.');return}
  if(k==='trash'){send({type:'trash'});return}
  if(k==='base'){base();return}
  if(k==='vessel'){selectBase(v);return}
  if(k==='style'||k==='color'){if(k==='style')style=n;else color=n;base();return}
  if(k==='make'){close();send({type:'create',kind,size,style,color,...view.at});return}
  if(k==='stock'||k==='returnShelf'){if(k==='stock')rackOnly=false;tool='';pantry();return}
  if(k==='tab'&&!rackOnly){tool='';tab=n;pantry();return}
  if(k==='sort'){tool=tool==='sort'?'':'sort';selected=null;pantry();return}
  if(k==='portion'&&rackStock(tab).includes(v)){
   if(tool!=='sort'){quantity(v);return}
   if(!selected){selected=v;b.classList.add('on');return}
   const ids=[...modal.querySelectorAll('[data-pan=portion]')].map(b=>b.dataset.value),x=ids.indexOf(selected),y=ids.indexOf(v);
   [ids[x],ids[y]]=[ids[y],ids[x]];user.stockOrder??={};user.stockOrder[tab]=ids;save();selected=null;pantry();return
  }
  if(k==='preset'){const q=m('#qty3');q.value=n;q.dispatchEvent(new Event('input'));return}
  if(k==='get'){const amount=+m('#qty3').value;close();send({type:'create',kind:'part',key:v,amount,...view.at});return}
  if(k==='hands'){
   const id=epoch;
   import('./hand-room.js?v=02070958151f').then(({handRoom})=>{
    if(visible&&epoch===id&&!modal.open)handRoom({user,panel,close,save,toast,tone})
   });return
  }
  if(k==='tools'){tools();return}
  if(k==='op'){close();view.action(v==='mix'?'spoon':v==='cut'?'knife':'');send({type:v,id:aimed?.id});return}
  if(k==='finish'){close();send({type:'serve'});return}
  if(k==='guest'){guest(n);return}
  if(k==='book'){book();return}
  if(k==='recipe'){recipe(n);return}
  if(k==='pin'){pin=n;step=0;close();tip();return}
  if(k==='unpin'){pin=-1;tip();return}
  if(k==='hint'){step=Math.max(0,Math.min(specials[pin][5].length-1,step+n));tip();return}
  if(k==='map'){draft=state.layout.slice();tool='';selected=null;grid();return}
  if(k==='reset'){draft=defaultLayout();grid();return}
  if(k==='piece'){tool=tool===v?'':v;selected=null;grid();return}
  if(k==='cell'){
   if(n===40)return;
   if(tool)draft[n]=tool;
   else if(selected==null)selected=n;
   else{[draft[n],draft[selected]]=[draft[selected],draft[n]];selected=null}
   grid();return
  }
  if(k==='arrange'){close();send({type:'layout',layout:draft})}
 }
 root.addEventListener('click',action);modal.addEventListener('click',action);
 root.addEventListener('pointerdown',e=>{
  if(!e.target.closest('[data-pan=pour]'))return;
  root.setPointerCapture(e.pointerId);heldStart=performance.now();view.pouring(true)
 });
 root.addEventListener('lostpointercapture',()=>{
  if(!heldStart||!view)return;
  const t=performance.now()-heldStart;heldStart=0;view.pouring(false);
  if(held())apply(view.pick(),t<220?undefined:Math.round(t*.1))
 });
 window.addEventListener('pagehide',()=>{if(visible&&!offline)request({action:'leave',code}).catch(()=>{})});
 return {menu,pending:()=>loading||queue.length>0,
  async reserve(key){
   await import('./restaurant.js?v=02070958151f');
   const room=await request({action:'join',code:key,mode});
   return ()=>{menu(key);return enter(key,room)}
  },
  roomInfo:()=>visible&&!offline?{kind:'kitchen',code,full:players.length>=4,members:players.filter(p=>p.id!==me).map(p=>p.name)}:null,
  active:()=>visible,back,hide,send:()=>undefined,recent:()=>user.latestDish}
}

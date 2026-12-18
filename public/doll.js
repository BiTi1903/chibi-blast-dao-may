import {sets,couture,remix,recover} from './collection.js';
import * as T from './three.module.min.js';
import {studio} from './models.js';
import {rendererFor,software} from './render.js';
import {options,groupNames,cleanLook,outfitOrder} from './closet.js';
import {symbol} from './symbols.js';
import {items,selected,choose,access} from './wardrobe.js';
import {ic,names} from './art.js';

export function stage(canvas,thumb=false,tile=false){
 const scene=new T.Scene(),S=studio(),cam=new T.OrthographicCamera(-1,1,1,-1,.02,20);
 const renderer=thumb?software(canvas,true):rendererFor(canvas,true);
 const light=new T.DirectionalLight(0xffefdb,2.17);light.position.set(3,7,6);
 scene.add(light,new T.HemisphereLight(0xffffff,0xffddde,2.12));
 let model,angle=-.15,zoom=false,tilt=0;
 function render(){
  if(!model)return;
  const w=tile?88:canvas.clientWidth||512,h=tile?88:canvas.clientHeight||530;
  const crop=Array.isArray(zoom)?zoom:null;
  const span=crop?crop[1]:zoom?.78:Math.max(1.25,model.a.scale.y*1.12);
  const a=Math.max(span,span*.78*h/w);
  cam.left=-a*w/h;cam.right=-cam.left;cam.top=a;cam.bottom=-a;
  const target=crop?crop[0]:zoom?model.a.scale.y*1.345:span*.82;
  cam.position.set(0,target+4*Math.sin(tilt),4*Math.cos(tilt));cam.rotation.x=-tilt;
  cam.updateProjectionMatrix();model.a.rotation.y=angle;
  renderer.setPixelRatio(1.5);renderer.setSize(w,h,false);
  renderer.render(scene,cam)
 }
 function dress(i,l,face=false,armed=false){
  if(model){S.clear(model.a);model.a.removeFromParent()}
  model=i===-1?{a:S.petModel(scene,l[32])}:S.chef(scene,i,l,'',true,armed);zoom=face;render()
 }
 return {dress,view(yaw,pitch,close){angle=yaw;tilt=pitch;zoom=close;if(!tile)render()},turn(dx){angle+=dx;render()},front(back=false){angle=back?Math.PI-.15:-.15},dispose(){S.dispose(scene);renderer.dispose();renderer.forceContextLoss()}}
}
export function portrait3d(el,i,look,armed=false){
 const tmp=document.createElement('canvas'),v=stage(tmp,true);v.dress(i,look,false,armed);
 el.getContext('2d').drawImage(tmp,0,0,el.width,el.height);v.dispose()
}

export function dressing({section='closet',user,refresh,panel,close,toast,tone}){
 const modal=document.querySelector('#modal'),$=q=>modal.querySelector(q);
 const hero=user.hero,pets=section==='pets',poses=section==='poses',ward=!pets&&!poses;
 let catalog=ward,history=[],favorites=Array.isArray(user.favorites)?user.favorites.slice(0,4):[];
 let sample=cleanLook(user.look),saved=sample,slot=pets?32:poses?38:21,focus=false;
 const title=pets?'Pet của bạn':poses?'Tạo dáng':'Phòng phối đồ';
 const saveLabel=pets?'Lưu Pet':poses?'Lưu dáng':'Mặc ngay';
 panel(title,'<section class="closet"><div class="mirror"><canvas aria-label="Xoay nhân vật 3D"></canvas><button data-room="zoom">Cận mặt</button><button data-room="photo">Chụp ảnh</button><small>↔ Xoay</small><b></b><i class="glints"></i></div><div class="drawers"><div id="categories10"></div><div id="types10"></div><div id="swatch10"></div><div class="wardBuy"></div></div></section>','doll',true);
 modal.classList.add('custom10',hero===1?'oceanWard':'peachWard',section+'View');
 const canvas=$('.mirror canvas'),v=stage(canvas);
 const mini=document.createElement('canvas'),thumb=stage(mini,true,true);
 let x,disposed=false,job=0;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){v.turn((e.clientX-x)*.018);x=e.clientX}};
 const resize=new ResizeObserver(()=>{if(!disposed)v.dress(hero,sample,focus)});resize.observe(canvas);
 function dispose(){
  if(disposed)return;disposed=true;cancelAnimationFrame(job);resize.disconnect();observer.disconnect();v.dispose();thumb.dispose()
 }
 const observer=new MutationObserver(()=>{if(!modal.open||!canvas.isConnected)dispose()});
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']});
 const btn=(k,id,txt,on=false)=>'<button data-room="'+k+'" data-opt="'+id+'" class="'+(on?'set':'')+'">'+txt+'</button>';
 const groupIcons=['hair','face','skin','shirt','extra','size','pet','face','pose','extra'];
 const frames={7:[1.3,.77],9:[1.32,.64],10:[1.29,.44],12:[1.3,.61],13:[1.22,.4],16:[1.26,.46],17:[1.32,.45],18:[1.29,.53],19:[1.48,.83],20:[1.42,.72],21:[.61,.53],23:[.36,.45],24:[.195,.36],25:[1.2,.57],26:[.75,.37],27:[.68,.55],28:[.83,1.06],33:[1.29,.58],37:[1.28,.58],39:[1.26,.58],40:[1.21,.37],41:[1.19,.6],42:[.72,.33],43:[1.54,.83],48:[.64,.38]};
 function tiles(list){
  cancelAnimationFrame(job);
  const queue=Array.from($('#swatch10').querySelectorAll('canvas')),base=sample;
  function draw(){
   if(disposed)return;
   const end=performance.now()+10;
   while(queue.length){
    const el=queue.shift(),n=+el.parentElement.dataset.opt;
    const l=catalog?(n<4?couture(base,n):recover(user,base,favorites[n-4])):choose(base,slot,list[n]);
    if(![29,30,31].includes(slot))l[29]=l[30]=l[31]=0;
    l[50]=0;
    if(!pets)l[32]=0;
    if(slot!==38)l[38]=0;
    if([7,9,10,12,13,16,17].includes(slot))l[1]=l[19]=l[20]=l[18]=l[34]=l[43]=0;
    const frame=catalog?false:pets?[.058,.326]:frames[slot]||false;
    thumb.view(pets?-.15:[27,28].includes(slot)?Math.PI-.12:[25,39,41].includes(slot)?.8:-.12,0,frame);
    thumb.dress(pets?-1:hero,l,frame);
    el.getContext('2d').drawImage(mini,0,0,100,100);
    if(performance.now()>end)break
   }
   if(queue.length)job=requestAnimationFrame(draw)
  }
  draw()
 }
 function swap(next){
  if(saved.join()!==next.join()){history.push(saved);if(history.length>24)history.shift()}
  saved=sample=next;focus=false;v.front();update(true)
 }
 function update(redraw=false){
  const o=options[slot-7],list=items(slot),i=selected(sample,slot),cost=access(user,slot,list[i]);
  $('.mirror b').textContent=sample[21]>=7?sets[sample[21]-7][0]:'★ '+(1+(sample[50]||0));
  $('.mirror').style.setProperty('--hue',sets[sample[21]-7]?.[1]||'#5646a5');
  $('.glints').hidden=sample[21]<7&&sample[28]<5;
  if(redraw){
   if(ward)$('#categories10').innerHTML=[10,3,0,1,2,4,9,5,7].map(n=>btn('category',n,symbol(groupIcons[n]||'extra')+(['Tóc','Mặt','Phấn','Áo','Đồ','Dáng','','Vui','','Đá','Bộ'][n]),n===(catalog?10:o.group))).join('');
   $('#swatch10').classList.toggle('catalog',catalog);
   if(catalog){
    $('#types10').innerHTML='<strong>Bộ sưu tập</strong>'+btn('pin',0,'♡ Lưu bộ');
    $('#swatch10').classList.add('illustrated');
    $('#swatch10').innerHTML=[...sets,...favorites].map((a,n)=>btn('test',n,'<canvas width="100" height="100"></canvas><span>'+(n<4?a[0]:'♡ Bộ '+(n-3))+'</span>',false)).join('');
    tiles([])
   }else{
   if(pets)$('#types10').innerHTML=symbol('pet')+'<span>'+((user.tasksDone||0)<5?'Mỗi nhiệm vụ mở thêm một Pet.':'Đã mở đủ 5 Pet!')+'</span>';
   else $('#types10').innerHTML=(poses?[38,37].map(i=>options[i-7]):o.group===3?outfitOrder.map(i=>options[i-7]):options.filter(s=>s.group===o.group)).map(q=>btn('slot',q.slot,(poses?symbol(q.slot===38?'pose':'face'):'')+({23:'Quần váy',46:'Màu quần',24:'Giày',48:'Họa tiết',49:'Viền',42:'Dây đá',45:'Kim loại',43:'Vương miện'}[q.slot]||q.name),q.slot===slot)).join('');
   for(const key of ['#categories10','#types10'])$(key+' .set')?.scrollIntoView({block:'nearest',inline:'center'});
   $('#swatch10').classList.toggle('illustrated',!o.colors);
   $('#swatch10').innerHTML=list.map((entry,n)=>{
    const col=entry.color,a=access(user,slot,entry);
    const art=o.colors?'<i style="background:'+(col?'#'+col.toString(16).padStart(6,'0'):'linear-gradient(135deg,#ebf6ff 46%,#cb6071 46% 54%,#fff 54%)')+'"></i>':
     entry.name==='Không'?'<span class="noItem" aria-hidden="true">×</span>':'<canvas width="100" height="100" aria-hidden="true"></canvas>';
    return btn('test',n,art+'<span>'+entry.name+'</span>'+(a.owned?'':ic('lock')),n===i)
   }).join('');
   $('#swatch10').scrollTop=0;
   tiles(list)
   }
  }
  for(const b of $('#swatch10').children){
   const n=+b.dataset.opt,on=catalog?(n<4?couture(sample,n):recover(user,sample,favorites[n-4])).join()===sample.join():n===i;b.classList.toggle('set',on);b.setAttribute('aria-pressed',String(on))
  }
  $('.wardBuy').innerHTML=cost.owned?btn('apply',i,ic('check')+saveLabel):'<button type="button" disabled>'+ic('lock')+' Còn '+cost.left+' nhiệm vụ để mở</button>';
  if(ward){
   $('.wardBuy').insertAdjacentHTML('afterbegin',btn('undo',0,'↶ Hoàn tác')+btn('mix',0,'✧ Phối thử'));
   $('[data-room=undo]').disabled=!history.length&&saved===sample
  }
  $('[data-room=zoom]').textContent=focus?'Toàn thân':'Cận mặt';
  $('.mirror').classList.toggle('faceView',focus);
  v.dress(hero,sample,focus)
 }
 $('.closet').onclick=e=>{
  const b=e.target.closest('[data-room]');if(!b)return;
  const k=b.dataset.room,n=+b.dataset.opt;tone();
  if(k==='pin'){
   if(!favorites.some(f=>f.join()===saved.join()))favorites=[saved.slice(),...favorites].slice(0,4);
   user.favorites=favorites;refresh();update(true);toast('Đã lưu vào 4 bộ gần nhất');return
  }
  if(k==='undo'){if(saved===sample&&history.length)saved=history.pop();sample=saved;update(true);return}
  if(k==='mix'){swap(remix(user,saved));return}
  if(k==='photo'){
   if(sample!==saved){toast('Mở khóa món đang thử để chụp ảnh nhé!');return}
   import('./photo.js').then(m=>m.photo({panel,user,hero,look:sample}));return
  }
  if(k==='zoom'){focus=!focus;update();return}
  if(k==='category'||k==='slot'){
   catalog=k==='category'&&n===10;
   if(catalog){slot=21;sample=saved;focus=false;v.front();update(true);return}
   sample=saved;slot=k==='category'?options.find(s=>s.group===n).slot:n;
   v.front([27,28].includes(slot));
   focus=[0,1,2].includes(options[slot-7].group)||[18,19,25,37,41,43].includes(slot);update(true);return
  }
  if(k==='test'){
   if(catalog){swap(n<4?couture(saved,n):recover(user,saved,favorites[n-4]));return}
   const item=items(slot)[n];
   sample=choose(saved,slot,item);if(access(user,slot,item).owned){if(sample.join()!==saved.join()){history.push(saved);if(history.length>24)history.shift()}saved=sample;}
   if(slot===36)v.front(n>1);update();return
  }
  if(k==='apply'){
   if(sample!==saved)return;
   user.look=sample.slice();user.looks={[hero]:user.look};dispose();close();refresh();
   toast(pets?(sample[32]?items(32)[sample[32]].name+' sẽ đi cùng bạn!':'Đã cho Pet nghỉ ngơi.'):poses?'Đã lưu dáng và biểu cảm.':'Đã lưu trang phục cho '+(user.followName?names[hero]:user.name))
  }
 };
 update(true)
}

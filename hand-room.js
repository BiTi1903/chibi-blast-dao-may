import {confirmPurchase} from './purchase.js?v=f5ec3b22d9bd';
import * as T from './three.module.min.js?v=f5ec3b22d9bd';
import {rendererFor,software} from './render.js?v=f5ec3b22d9bd';
import {hand,animateHand,food} from './pantry-art.js?v=f5ec3b22d9bd';
import {handTabs,handCatalog,handAccess,wornHands,purchaseHand,equipHands} from './hand-fashion.js?v=f5ec3b22d9bd';
import {ic} from './art.js?v=f5ec3b22d9bd';

export function handStage(canvas,user,tile=false){
 const renderer=tile?software(canvas,true,20000):rendererFor(canvas,true);
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,5);
 const light=new T.DirectionalLight(0xfff5ee,2);light.position.set(-2,6,3);
 scene.add(light,new T.HemisphereLight(0xffffff,0xffdddd,2.21));
 const model=new T.Group();scene.add(model);
 const remove=o=>{
  o.removeFromParent();o.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})
 };
 const arms=[],cup=tile?null:food({kind:'cup',size:500,style:0,color:0xd25c79,lid:true,parts:[
  {id:'pearl',amount:50},{id:'brown',amount:35},{id:'milk',amount:255},{id:'ice',amount:55}
 ]});
 if(cup){cup.visible=false;model.add(cup);cup.scale.setScalar(.53);cup.position.set(0,-.106,-.074)}
 let w,h,frame,last=0,slot=0,grip=0,holding=false,angle=0,disposed=false;
 const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function draw(ms=performance.now()){
  if(disposed)return;
  const width=tile?114:canvas.clientWidth||320,height=tile?90:canvas.clientHeight||260;
  if(width!==w||height!==h){
   w=width;h=height;
   renderer.setPixelRatio(Math.min(1.6,globalThis.devicePixelRatio||1));renderer.setSize(w,h,false)
  }
  const span=tile?slot===2?.089:.109:Math.max(.171,.213*h/w);
  cam.top=span;cam.bottom=-span;cam.left=-span*w/h;cam.right=-cam.left;
  cam.position.set(0,tile?1:.94-.42*grip,tile?.184:.41+.52*grip);
  cam.lookAt(0,0,tile?(slot===2?.022:-.067):-.02);
  cam.updateProjectionMatrix();model.rotation.y=angle;
  for(const [i,a] of arms.entries()){
   const side=tile||i?1:-1;
   a.position.set(tile?-.017:side*(.105+.006*grip),-.016,tile?0:.013);
   animateHand(a,grip,still?1:ms/1000);
   a.rotation.z=tile?.13:0
  }
  if(cup)cup.visible=holding;
  renderer.render(scene,cam)
 }
 function loop(ms){
  if(disposed)return;
  frame=requestAnimationFrame(loop);
  if(document.hidden||ms-last<(renderer.cpu?100:34))return;
  last=ms;
  grip+=((holding?1:0)-grip)*.32;
  draw(ms)
 }
 function fit(style,s=0){
  slot=s;arms.forEach(remove);arms.length=0;
  for(const side of tile?[1]:[-1,1]){
   const a=hand(side,user.look,user.hero,style);arms.push(a);model.add(a)
  }
  draw()
 }
 if(!tile&&!still)frame=requestAnimationFrame(loop);
 return {fit,draw,turn(d){angle+=d;draw()},hold(){holding=!holding;angle=0;grip=holding?1:0;draw();return holding},
  dispose(){disposed=true;cancelAnimationFrame(frame);remove(model);renderer.dispose();renderer.forceContextLoss()}}
}

export function handRoom({user,quests,panel,close,save,toast,tone,store=false,back}){
 const modal=document.querySelector('#modal'),q=s=>modal.querySelector(s);
 const catalog=handCatalog(user.hero),owned=wornHands(user);
 let slot=0,sample=owned.slice(),x=0,job=0;
 if(store)sample[0]=catalog[0].findIndex(e=>e.price);
 panel('Tay bếp','<section class="handStudio">'+
  '<div class="handMirror"><canvas aria-label="Xoay hai bàn tay 3D"></canvas><span>↔ Kéo để xoay</span><button data-pose>Cầm ly</button></div>'+
  '<div class="handDrawer"><div class="handTabs">'+handTabs.map((t,s)=>'<button data-finger="'+s+'">'+t+'</button>').join('')+'</div>'+
  '<div class="handTiles"></div><div class="handFooter"><output aria-live="polite"></output><button data-equip></button></div></div></section>','hands',true);
 modal.classList.add('handWindow');
 q('.exit').insertAdjacentHTML('beforebegin','<span class="handGold"></span>');
 if(back){
  q('.handGold').insertAdjacentHTML('beforebegin','<button class="handBack">Quay lại</button>');
  q('.handBack').onclick=back
 }
 const canvas=q('.handMirror canvas'),stage=handStage(canvas,user);
 const scratch=document.createElement('canvas'),thumb=handStage(scratch,user,true);
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){stage.turn((e.clientX-x)*.014);x=e.clientX}};
 q('[data-pose]').onclick=e=>{e.currentTarget.textContent=stage.hold()?'Mở tay':'Cầm ly'};
 const ro=new ResizeObserver(()=>stage.draw());ro.observe(canvas);
 const listener=new MutationObserver(()=>{
  if(modal.open&&canvas.isConnected)return;
  listener.disconnect();ro.disconnect();cancelAnimationFrame(job);stage.dispose();thumb.dispose()
 });
 listener.observe(modal,{childList:true,attributes:true,attributeFilter:['open']});
 function tiles(){
  cancelAnimationFrame(job);
  const grid=q('.handTiles');
  grid.innerHTML=catalog[slot].map((item,n)=>{
   const {owned}=handAccess(user,item);
   const note=owned?'Đã có':item.price?item.price+' vàng':item.need+' nhiệm vụ';
   return '<button data-sample="'+n+'"><canvas width="140" height="110"></canvas><b>'+item.name+'</b><small>'+
    (owned?ic('check'):item.price?ic('coin'):ic('lock'))+note+'</small></button>'
  }).join('');
  grid.scrollTop=0;
  const list=[...grid.querySelectorAll('canvas')];
  let n=0;
  function paint(){
   if(!canvas.isConnected||n>=list.length)return;
   const c=list[n],style=owned.slice();style[slot]=n;
   // Show the built-in motif on glove tiles even when a badge covers it.
   if(slot===0)style[3]=0;
   if(slot!==4)style[4]=0;
   thumb.fit(style,slot);c.getContext('2d').drawImage(scratch,0,0,c.width,c.height);
   if(++n<list.length)job=requestAnimationFrame(paint)
  }
  paint()
 }
 function update(redraw=false){
  const index=sample[slot],item=catalog[slot][index],access=handAccess(user,item);
  q('.handGold').textContent=user.coins+' vàng';
  if(redraw)tiles();
  stage.fit(sample);
  for(const el of modal.querySelectorAll('[data-finger]'))el.setAttribute('aria-pressed',+el.dataset.finger===slot);
  for(const el of modal.querySelectorAll('[data-sample]'))el.setAttribute('aria-pressed',+el.dataset.sample===index);
  const button=q('[data-equip]');
  const hint=access.owned?'Đã sở hữu':item.price?user.coins>=item.price?'Thử trước khi mua':'Thiếu '+(item.price-user.coins)+' vàng':'Còn '+access.left+' nhiệm vụ';
  q('.handFooter output').textContent=item.name+' · '+hint;
  button.textContent=access.owned?'Đeo ngay':item.price?'Mua · '+item.price+' vàng':'Đang khóa';
  const short=!access.owned&&(!item.price||user.coins<item.price);
  button.disabled=!quests&&short;
  button.classList.toggle('needGold',short);
  if(quests&&short)button.textContent='Nhiệm vụ ›'
 }
 q('.handDrawer').onclick=async e=>{
  const btn=e.target.closest('button');if(!btn)return;
  tone();
  if(btn.hasAttribute('data-finger')){
   slot=+btn.dataset.finger;sample=owned.slice();
   if(store)sample[slot]=catalog[slot].findIndex(e=>e.price);
   update(true);return
  }
  if(btn.hasAttribute('data-sample')){
   const n=+btn.dataset.sample;
   sample[slot]=n;
   if(handAccess(user,catalog[slot][n]).owned)owned[slot]=n;
   update();return
  }
  if(!btn.hasAttribute('data-equip'))return;
  const n=sample[slot],item=catalog[slot][n];
  if(!handAccess(user,item).owned){
   if(quests&&(!item.price||user.coins<item.price)){quests();return}
   if(item.price&&user.coins>=item.price&&!(await confirmPurchase(item.name,item.price,user.coins)))return;
   if(!purchaseHand(user,slot,n)){toast('Kiếm thêm vàng từ đơn khách, nhiệm vụ, bắn súng hoặc mê cung nhé!');return}
   owned[slot]=n;save();update(true);toast('Đã mua '+item.name+'! Chọn Đeo ngay để dùng.');return
  }
  if(!equipHands(user,sample))return;
  save();close();toast('Đã lưu bộ tay bếp.')
 };
 update(true)
}

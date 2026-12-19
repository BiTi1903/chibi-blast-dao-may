import {choose,items} from './wardrobe.js?v=af12944898a4';
import {symbol} from './symbols.js?v=af12944898a4';
import {genders,choices,initialLook,player} from './player.js?v=af12944898a4';
import {options,starterChoices} from './closet.js?v=af12944898a4';
import {stage,portrait3d} from './doll.js?v=af12944898a4';

const tabs=[
 ['Da','skin',15],['Tóc','hair',7,8],['Mặt','face',12,10,11,13,40],
 ['Áo','shirt',21,22,48,49],['Quần','pants',23,46],['Giày','shoes',24,47],
 ['Cảm xúc','pose',37],['Cỡ','size',29,30,31]
];
const views=[['turnL','Nghiêng trái'],['front','Chính diện'],['turnR','Nghiêng phải'],['back','Mặt sau'],['top','Nhìn từ trên'],['zoom','Cận mặt']];
const frames={37:[1.28,.58],13:[1.22,.4],7:[1.31,.74],9:[1.32,.62],10:[1.27,.43],12:[1.3,.6],16:[1.25,.42],17:[1.31,.41],18:[1.3,.55],19:[1.46,.83],20:[1.37,.61],21:[.63,.5],23:[.371,.422],24:[.19,.337],48:[.64,.4]};
const iconsForView=list=>list.map(([k,label])=>'<button type="button" data-camera="'+k+'" aria-label="'+label+'" title="'+label+'">'+symbol(k)+'</button>').join('');
const paint=n=>'#'+n.toString(16).padStart(6,'0');
const pressed=b=>' aria-pressed="'+b+'"';
export function trio(root){
 for(const [i,hero] of [0,1,0].entries()){
  const look=initialLook(hero);
  for(const slot of [19,20,29,30,31])look[slot]=0;
  if(i===2){
   look[7]=3;look[8]=3;look[15]=7;look[21]=1;look[22]=5;look[23]=3;look[46]=5;look[47]=5;look[48]=3
  }
  look[37]=[2,0,6][i];look[38]=[2,1,4][i];
  const canvas=root.children[i];
  let frame=i;function draw(){if(!canvas.isConnected)return;if(frame-->0)requestAnimationFrame(draw);else portrait3d(canvas,hero,look)}
  requestAnimationFrame(draw)
 }
}
export function createPlayer(root,draft,back,next){
 const u=draft||player({hero:1,name:'',followName:false});
 const fitting=new Map([[u.hero,u.look]]);
 root.innerHTML=`<section id="firstFit">
  <div class="firstTitle"><button id="returnGate" type="button" aria-label="Quay lại">${symbol('prev')}</button>
   <h1>Tạo nhân vật</h1><span>1 / 2</span></div>
  <div class="fitView"><canvas aria-label="Kéo để xoay nhân vật"></canvas>
   <div class="angles sideL">${iconsForView(views.slice(0,3))}</div>
   <div class="angles sideR">${iconsForView(views.slice(3))}</div>
   <small id="angleText" aria-live="polite">↔ Kéo để xoay</small>
  </div>
  <div class="sheet">
   <div class="nameRow"><input type="text" id="firstName" maxlength="14" autocomplete="off" placeholder="Tên nhân vật" aria-label="Tên nhân vật">
   <div id="gender" role="group" aria-label="Chọn một nhân vật cho tài khoản"></div></div>
   <div class="faceImport"><button id="faceAI" type="button">Chibi từ ảnh AI</button><input id="faceFile" type="file" accept="image/jpeg,image/png,image/webp" hidden><small aria-live="polite">Ảnh chỉ xử lý trên máy bạn</small></div>
   <div class="firstTabs"></div>
   <div id="firstOptions"></div>
   <p class="warn" role="alert"></p>
   <button id="choosePin" type="button" class="sun">${symbol('key')} Tạo tài khoản ${symbol('next')}</button>
  </div></section>`;
 root.className='editing';
 const $=s=>root.querySelector(s),canvas=$('.fitView canvas'),v=stage(canvas),name=$('#firstName');
 name.value=u.name;let tab=0,x,yaw=0,tilt=0,zoom=false,dir='front',stopped=false;
 const repaint=()=>v.dress(u.hero,u.look,zoom);
 const resize=new ResizeObserver(()=>v.resize());resize.observe(canvas);
 const mini=document.createElement('canvas'),thumb=stage(mini,true,true),cache=new Map();
 let job=0;
 function done(){stopped=true;cancelAnimationFrame(job);resize.disconnect();thumb.dispose();v.dispose()}
 function point(k){
  const zoomButton=$('[data-camera=zoom]');
  if(k==='zoom')zoom=!zoom;
  else{
   dir=k;tilt=k==='top'?.48:0;
   yaw=({turnL:-1.04,turnR:1.04,front:0,back:Math.PI,top:-.38})[k]
  }
  root.classList.toggle('closeUp',zoom);
  zoomButton.innerHTML=symbol(zoom?'shrink':'zoom');
  zoomButton.title=zoom?'Toàn thân':'Cận mặt';zoomButton.setAttribute('aria-label',zoomButton.title);
  for(const b of root.querySelectorAll('[data-camera]'))b.setAttribute('aria-pressed',String(b.dataset.camera==='zoom'?zoom:b.dataset.camera===dir));
  $('#angleText').textContent=k==='zoom'?(zoom?'Cận mặt':'Toàn thân'):views.find(([id])=>id===k)[1];
  v.view(yaw,tilt,zoom)
 }
 $('.fitView').onclick=e=>{const b=e.target.closest('[data-camera]');if(b)point(b.dataset.camera)};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX};
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return;
  const dx=(e.clientX-x)*.018;x=e.clientX;yaw+=dx;v.turn(dx);
  if(dir){$('[data-camera='+dir+']').setAttribute('aria-pressed','false');dir='';$('#angleText').textContent='Xoay tự do'}
 };
 function previews(){
  cancelAnimationFrame(job);
  const queue=Array.from(root.querySelectorAll('.cuts canvas'));
  function step(){
   if(stopped)return;
   const end=performance.now()+9;
   while(queue.length){
    const el=queue.shift(),{slot,index}=el.parentElement.dataset;
    const look=u.look.slice();
    if(+slot<29||+slot>31){look[29]=0;look[30]=0;look[31]=0}
    if([7,9,10,12,16,17].includes(+slot)){look[19]=0;look[20]=0;look[18]=0}
    if(+slot===19)look[20]=0;
    if(+slot===20)look[19]=0;
    if(+slot===24)look[23]=0;
    if(+slot===23)look[24]=0;
    look[+slot]=+index;
    const key=[u.hero,slot,...look].join(',');
    let tile=cache.get(key);
    if(!tile){
     thumb.view(+slot===7&&+index===6?1.17:-.15,0,frames[slot]||false);
     thumb.dress(u.hero,look,frames[slot]||false);
     tile=document.createElement('canvas');tile.width=tile.height=100;
     tile.getContext('2d').drawImage(mini,0,0,100,100);
     if(cache.size>90)cache.clear();cache.set(key,tile)
    }
    el.getContext('2d').drawImage(tile,0,0);
    if(performance.now()>end)break
   }
   if(queue.length)job=requestAnimationFrame(step)
  }
  job=requestAnimationFrame(step)
 }
 function show(){
  root.dataset.theme=u.hero===1?'ocean':'peach';
  $('#gender').innerHTML=choices.map(h=>'<button data-h="'+h+'"'+pressed(h===u.hero)+'>'+symbol(h===1?'boy':'girl')+genders[h]+'</button>').join('');
  $('.firstTabs').innerHTML=tabs.map(([label,icon],n)=>'<button data-t="'+n+'" aria-label="'+label+'" title="'+label+'"'+pressed(n===tab)+'>'+symbol(icon)+'<span>'+label+'</span></button>').join('');
  const list=$('#firstOptions');
  list.innerHTML=tabs[tab].slice(2).map(slot=>{
   const o=options[slot-7],index=u.look[slot],colors=o.colors;
   const order=slot===15?[6,1,7,0,8,9,2,10,3,11,12,4,13,14,5,15]:starterChoices(u.hero,slot);
   return '<div class="part"><p>'+o.name+' <b>'+o.list[index]+'</b></p><div class="'+(slot===15?'skinGrid':colors?'inks':'cuts')+'">'+order.map(i=>{
    const swatch=colors?.[i],label=o.list[i];
    return '<button data-slot="'+slot+'" data-index="'+i+'" aria-label="'+o.name+' · '+label+'" title="'+label+'"'+pressed(i===index)+'>'+
     (colors?'<i style="--paint:'+(swatch?paint(swatch):'linear-gradient(135deg,#e5f2ff 46%,#cf5767 46% 54%,#fff 54%)')+'"></i>'+(slot===15?label:''):'<canvas width="100" height="100" aria-hidden="true"></canvas>')+'</button>'
   }).join('')+'</div></div>'
  }).join('');
  if(tab===3||tab===6)list.insertAdjacentHTML('beforeend','<div class="growthHint">'+symbol('lock')+' Làm nhiệm vụ để mở thêm đồ, tích vàng để mua đồ hiệu ứng.</div>');
  repaint();previews()
 }
 $('.sheet').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const {h,t,slot,index}=b.dataset;
  if(h!==undefined){
   if(u.hero===+h)return;
   u.hero=+h;beforeAI=null;ai.textContent='Chibi từ ảnh AI';note.textContent='Ảnh chỉ xử lý trên máy bạn';
   if(!fitting.has(u.hero))fitting.set(u.hero,initialLook(u.hero));
   u.look=fitting.get(u.hero);
   point('front')
  }else if(t!==undefined){
   tab=+t;$('#firstOptions').scrollTop=0;
   zoom=false;point('front')
  }else if(slot!==undefined){
   u.look=choose(u.look,+slot,items(+slot)[+index]);fitting.set(u.hero,u.look);
   if(+slot===20&&+index)u.look[19]=0;
   if(+slot===19&&+index)u.look[20]=0;
   if(+slot===7&&u.look[19]===1)u.look[19]=0;
   if(+slot===7&&+index===6)point('turnR')
  }else return;
  show()
 };
 let beforeAI;
 const ai=$('#faceAI'),file=$('#faceFile'),note=$('.faceImport small');
 ai.onclick=()=>{
  if(beforeAI){u.look=beforeAI;beforeAI=null;fitting.set(u.hero,u.look);show();ai.textContent='Chibi từ ảnh AI';note.textContent='Đã hoàn tác';return}
  file.click()
 };
 file.onchange=async()=>{
  const src=file.files[0];if(!src)return;
  file.value='';ai.disabled=true;note.textContent='Đang nhận diện trên máy…';
  const hero=u.hero;
  try{
   const {suggest}=await import('./portrait-ai.js?v=af12944898a4'),traits=await suggest(src);
   if(stopped||hero!==u.hero)return;
   beforeAI=u.look.slice();Object.assign(u.look,traits);tab=2;zoom=false;point('front');show();
   ai.textContent='Hoàn tác AI';note.textContent='Đã tạo gợi ý. Bạn có thể chỉnh lại.'
  }catch(e){note.textContent=e.message?.startsWith('Ảnh')?e.message:'Thử ảnh rõ mặt, nhìn thẳng nhé.'}
  finally{ai.disabled=false}
 };
 $('#returnGate').onclick=()=>{done();back()};
 $('#choosePin').onclick=()=>{
  u.name=name.value.replace(/[<>\x00-\x1f]/g,'').trim();
  if(!u.name){$('.warn').textContent='Đặt tên nhân vật trước nhé!';name.focus();return}
  u.looks={[u.hero]:u.look};
  done();next(u)
 };
 name.oninput=()=>$('.warn').textContent='';
 name.onkeydown=e=>{if(e.key==='Enter')name.blur()};
 show();v.view(0,0,false)
}

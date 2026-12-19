import {photoBook} from './dish-reward.js?v=f5ec3b22d9bd';
import {cleanLook} from './closet.js?v=f5ec3b22d9bd';
import * as T from './three.module.min.js?v=f5ec3b22d9bd';
import {group,studio,pi,ivory,brass,peach,green} from './models.js?v=f5ec3b22d9bd';
import {software} from './render.js?v=f5ec3b22d9bd';
import {names} from './art.js?v=f5ec3b22d9bd';
import {options,offer} from './closet.js?v=f5ec3b22d9bd';
const backgrounds=[
 ['Kẹo bông','#f4abd2','#fff1d6','#a13261'],['Biển xanh','#77d1ff','#c8fff6','#086590'],
 ['Đêm sao','#221458','#925ba6','#442483'],['Bơ sữa','#80d2a1','#f4ffbe','#156049']
];
export function snapshot(canvas,hero,look,bg,item,label){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const [,a,b,tone]=backgrounds[bg];
 const gradient=c.createLinearGradient(0,0,0,h);
 gradient.addColorStop(0,a);gradient.addColorStop(1,b);
 c.fillStyle=gradient;c.fillRect(0,0,w,h);
 c.save();c.scale(w/900,h/1125);
 for(let i=0;i<75;i++){
  const x=449+426*Math.sin(i*2.22),y=60+(i*247)%938,r=4+2*(i%14);
  c.fillStyle=i%5?'#ffffff38':'#ffffffcc';c.beginPath();
  if(i%5)c.arc(x,y,r,0,pi*2);
  else for(let k=0;k<8;k++){const d=k%2?.27:1;c.lineTo(x+d*r*Math.cos(k*pi/4),y+1.5*d*r*Math.sin(k*pi/4))}
  c.fill()
 }
 c.fillStyle='#fff7dc';c.beginPath();c.ellipse(450,892,405,92,0,0,pi*2);c.fill();
 c.fillStyle='#ffffff';c.beginPath();c.ellipse(450,870,405,94,0,0,pi*2);c.fill();
 c.fillStyle=bg===2?'white':tone;c.textAlign='center';c.font='44px Nunito, sans-serif';c.fillText(names[hero]+'  ×  '+label,450,1047,780);
 c.fillStyle=bg===2?'white':tone;c.font='34px Nunito, sans-serif';c.fillText('✦   3 ANH EM   ✦',450,77);
 c.strokeStyle='#fffaf1';c.lineWidth=16;c.beginPath();c.roundRect(14,14,872,1097,52);c.stroke();c.restore();
 const frame=document.createElement('canvas'),renderer=software(frame,true,1050000);
 renderer.setSize(w,h);
 const scene=new T.Scene(),S=studio(),cam=new T.OrthographicCamera(-1.32,1.32,1.65,-1.65,.02,30);
 cam.position.set(0,1.96,6);cam.lookAt(0,1.00,0);
 const lamp=new T.DirectionalLight(0xffedd3,2.13);lamp.position.set(3,7,6);
 scene.add(lamp,new T.HemisphereLight(0xffffff,0xffdfda,2.07));
 const model=S.chef(scene,hero,look,'',true);
 model.a.position.set(-.395,.048,-.06);model.a.rotation.y=.225;
 model.a.scale.multiplyScalar(Math.min(1.09,1.17/model.a.scale.y));
 const prop=group(scene,.62,.05,.21);
 const {box,ball,cyl,ring,bar}=S;
 S.shade(prop,0,.009,0,1.1,.73);
 cyl(prop,0,.189,0,.29,.378,0xffba55,.358);cyl(prop,0,.39,0,.387,.077,ivory);
 ring(prop,0,.355,0,.379,.021,brass,true);
 if(item?.kind){
  const dish=S.meal(prop,item,true),pizza=item.kind==='pizza';
  dish.scale.setScalar(pizza?1.25:1.52);dish.position.y=pizza?.833:.443;dish.rotation.x=pizza?.91:0
 }else if(item==='gift'){
  box(prop,0,.712,0,.565,.55,.54,peach,.048);box(prop,0,.907,0,.62,.149,.596,0xff7182,.026);
  box(prop,0,.727,0,.098,.57,.605,brass);
  for(const u of [-1,1])ring(prop,u*.105,1.08,.049,.115,.036,brass)
 }else if(item==='flower'){
  cyl(prop,0,.682,0,.209,.5,0xff8544,.109);
  for(let i=-1;i<=1;i++){
   const x=i*.238,y=1.252-Math.abs(i)*.131;
   bar(prop,[0,.73,0],[x,y,0],.023,green);
   for(let k=0;k<7;k++)ball(prop,x+.111*Math.sin(.898*k),y+.111*Math.cos(.898*k),.017,.079,.082,.052,[ivory,peach,ivory][1+i]);
   ball(prop,x,y,.091,.085,.085,.055,brass)
  }
 }else{
  for(let i=-1;i<=1;i++){
   const x=i*.233,y=1.474-i*i*.37;
   bar(prop,[0,.43,0],[x,y,0],.008,ivory);
   ball(prop,x,y,0,.237,.307,.214,[peach,brass,0x44bdfb][1+i]);
   ball(prop,x-.105,y+.121,.17,.04,.072,.018,ivory)
  }
 }
 S.batch(prop);renderer.render(scene,cam);c.drawImage(frame,0,0,w,h);S.dispose(scene);renderer.dispose()
}
export function photo({panel,user,dish,look=user.look,hero=user.hero}){
 const objects=[...(dish?[['Món vừa làm',dish]]:[]),...photoBook(user).map(o=>[o.name,o.d]),['Hoa tươi','flower'],['Quà xinh','gift'],['Bóng bay','balloon']];
 const l=cleanLook(look);
 let bg=0,obj=0;
 panel('Góc ảnh 3 Anh Em','<section class="photo10"><img width="900" height="1125" alt="Ảnh kỷ niệm"><div><label>Đạo cụ<select id="prop10"></select></label><label>Phông nền<select id="bg10"></select></label><label>Biểu cảm<select id="face10"></select></label><label>Tư thế<select id="pose10"></select></label><a class="yellow primary" download="3-Anh-Em.png">Tải ảnh PNG</a><small>Bạn cũng có thể nhấn giữ ảnh để lưu.</small><button class="blue primary" data-act="groupPhoto">Chụp cùng bạn bè</button></div></section>','photo',true);
 const root=document.querySelector('.photo10'),canvas=document.createElement('canvas'),link=root.querySelector('a'),image=root.querySelector('img');
 canvas.width=900;canvas.height=1125;
 const modal=root.closest('dialog');
 let url,seq=0;
 const release=()=>{if(url){const last=url;setTimeout(()=>URL.revokeObjectURL(last),30000);url=null}};
 const observer=new MutationObserver(()=>{if(!root.isConnected||!modal.open){seq++;release();observer.disconnect()}});
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']});
 function draw(){
  const [name,item]=objects[obj];
  snapshot(canvas,hero,l,bg,item,dish&&obj===0?(dish.kind==='pizza'?'Pizza':'Trà sữa'):name);
  const n=++seq;
  link.removeAttribute('href');link.textContent='Đang tạo ảnh…';
  canvas.toBlob(blob=>{
   if(n!==seq)return;
   release();url=blob?URL.createObjectURL(blob):canvas.toDataURL('image/png');
   image.src=url;link.href=url;link.textContent='Tải ảnh PNG'
  },'image/png')
 }
 function select(id,choices,set,val=0,slot){
  const el=root.querySelector('#'+id);
  choices.forEach((s,i)=>{if(!slot||offer(user,slot,i).owned)el.add(new Option(s,String(i)))});
  el.value=String(val);el.onchange=()=>{set(+el.value);draw()}
 }
 select('prop10',objects.map(a=>a[0]),i=>obj=i);
 select('bg10',backgrounds.map(a=>a[0]),i=>bg=i);
 for(const [id,n] of [['face10',37],['pose10',38]])select(id,options[n-7].list,i=>{l[n]=i;if(n===37)l[40]=0},l[n],n);
 draw()
}

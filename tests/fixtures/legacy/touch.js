import {title,route,valid,progress,take,pearls,garnishes,syrups} from '../../../public/shop.js';
import {earned,rewardFor,put,sauces,flavors,bases} from '../../../public/recipes.js';

export const stickers=['heart','cat','bear','flower','bow','sun','cloud','berrybits','mint'];
export const liquid=k=>['milk','sugar','kettle','water','tea','shaker'].includes(k)||sauces.includes(k)||flavors.includes(k)||k.startsWith('syrup');
export const label=k=>({
 shaker:'Bình lắc',kettle:'Nước nóng',tea:'Trà sữa',spoon:'Muỗng',ball:'Bột',straw0:'Trơn',straw1:'Sọc',straw2:'Nơ',straw3:'Hoa',
 classic:'Cán thường',thin:'Cán mỏng',stuffed:'Viền phô mai',green:'Bina',charcoal:'Than tre',rainbow:'Cầu vồng',
 milk:'Sữa',sugar:'Đường',black:'Trà đen'
}[k]||title[k]||(k.startsWith('syrup')?'Siro '+syrups[+k.slice(5)-1]:k.startsWith('ink')?'Sốt vẽ':k.startsWith('tint')?'Màu ống':k.startsWith('print')?'Hoa văn':''));
export function racks(j){
 const d=j.d;
 switch(j.step){
  case 'stock':return [['flour','water','yeast','salt']];
  case 'roll':return [bases.slice(0,3),bases.slice(3)];
  case 'fill':return [['tomato','cheese','pepperoni','mushroom'],['white','bbq','chicken','ham','pineapple'],['pesto','pepper','basil','cherry'],['curry','chili','corn','olive','onion'],garnishes.slice(9,13),garnishes.slice(13,17),garnishes.slice(17,21),garnishes.slice(21,25),garnishes.slice(25)];
  case 'spread':return [[d.sauce,'cheese']];
  case 'decorate':{
   const items=j.items.filter(k=>garnishes.includes(k));
   return [...Array.from({length:Math.ceil(items.length/4)},(_,i)=>items.slice(i*4,i*4+4)),['ink0','ink1','ink2','ink3'],['ink4','ink5','ink6','ink7']]
  }
  case 'cup':return [['cup','leaf0','leaf1','leaf2','leaf3']];
  case 'water':return [['kettle']];
  case 'steep':return [['spoon']];
  case 'mix':return [['milk','berry','pearl','ice','sugar'],['matcha','redbean','taro','jelly'],['cocoa','oreo','peach','pudding'],['black','honey','cream','caramel'],['melon','blue','coconut','coffee'],['berrybits','mint','mango','stars'],['galaxy','crystal'],syrups.map((_,i)=>'syrup'+(i+1))];
  case 'pour':return [['tea']];
  case 'decant':return [['shaker']];
  case 'finish':return [['straw0','straw1','straw2','straw3'],stickers.slice(0,5),stickers.slice(5),['tint0','tint1','tint2'],['tint3','tint4','tint5'],['print0','print1','print2','print3','print4','print5']];
  default:return []
 }
}
export const bounded=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
export const over=(p,x,y,w,h)=>((p.x-x)/w)**2+((p.y-y)/h)**2<=1;
export const tips={
 stock:'Kéo từng hũ và chai nước vào tô bột.',
 knead:'Ấn lên khối bột rồi đẩy qua lại nhiều lần.',
 roll:'Kéo cây cán lên bột, giữ và lăn tới lui.',
 fill:'Kéo sốt, phô mai và nhân xuống khay gỗ.',
 spread:'Kéo chai sốt lên đế, di qua lại rồi rắc phô mai.',
 decorate:'Kéo từng miếng nhân lên bánh. Đổi kệ để vẽ sốt.',
 bake:'Đẩy cả xẻng bánh vào lò rồi kéo ra khi chín.',
 cup:'Kéo ly từ kệ xuống đế lót, rồi thêm lá trà.',
 water:'Kéo ấm đến miệng ly và nghiêng để rót đầy.',
 steep:'Kéo muỗng vào ly, khuấy tròn hai vòng.',
 mix:'Kéo và giữ chai trên ly để rót sữa. Thêm vị và topping.',
 pour:'Kéo ly đến miệng bình, giữ để rót hết trà.',
 shake:'Nắm bình và lắc lên xuống nhiều lần.',
 decant:'Giữ bình lắc nghiêng trên miệng ly để rót trà.',
 finish:'Kéo ống hút vào ly. Đổi kệ để lấy hình dán.',
 ready:'Kéo món tới vị khách bạn muốn phục vụ.'
};
// Input is expressed in countertop coordinates, independent of the device pixel ratio.
// A gesture can never continue into the next step, even if the next tool is under the cursor.
export function controls({job,station,user,save,notify,sound,update,done,sale}){
 let drag=null,page=0;
 const rows=()=>{
  const j=job(),lists=racks(j).filter(a=>a.length),order=user.shelves?.[j.step];
  if(!order&&j.target?.d&&!j.sort){
   const d=j.target.d,priority=({
    roll:[d.base],fill:[d.sauce,'cheese',...(d.pieces||[]).map(p=>p.k)],
    mix:[d.flavor,'milk',...(d.extras||[]),'ice','sugar'],finish:['straw'+d.strawKind],
    decorate:(d.pieces||[]).map(p=>p.k)
   })[j.step];
   if(priority){
    const pos=k=>priority.includes(k)?priority.indexOf(k):999;
    const sorted=lists.flat().sort((a,b)=>pos(a)-pos(b));
    return lists.map(l=>sorted.splice(0,l.length))
   }
  }
  if(!order)return lists;
  const keys=lists.flat().sort((a,b)=>(order.includes(a)?order.indexOf(a):100)-(order.includes(b)?order.indexOf(b):100));
  return lists.map(l=>keys.splice(0,l.length))
 };
 let arranging='';
 function arrange(key){
  if(!key||key==='target')return;
  if(key==='prev'||key==='next'){next(key==='next'?1:-1);return}
  if(!arranging){arranging=key;notify('Đã cầm '+label(key)+'. Chạm món khác để đổi chỗ.');return}
  const a=rows().flat(),i=a.indexOf(arranging),b=a.indexOf(key);
  if(i!==-1&&b!==-1){
   [a[i],a[b]]=[a[b],a[i]];
   user.shelves??={};user.shelves[job().step]=a;save?.();update();sound()
  }
  arranging=''
 }
 const row=()=>rows()[page]||[];
 const next=direction=>{
  const n=rows().length;
  if(n<2)return;
  page=(page+direction+n)%n;sound();drag=null;update()
 };
 const complete=()=>{
  const j=job(),was=j.step;
  if(!progress(j,station()))return;
  drag=null;page=0;j.amount=0;done(was)
 };
 const allowed=()=>job()&&route(job())[0]===station();
 function start(p,key){
  if(!allowed())return;
  const j=job(),s=j.step;
  if(key==='prev'||key==='next'){next(key==='next'?1:-1);return}
  if(key&&key!=='target'&&!row().includes(key))return;
  if(!key){if(rows().length>1&&p.y<.49)drag={p,from:p,key:'rail'};return}
  if(j.sort){arrange(key);return}
  if(key==='target'&&s==='steep'&&j.spoon)key='spoon';
  if(key==='target'&&s==='roll'&&j.d.base)key=j.d.base;
  if(key==='target'&&s==='spread'&&!j.sauced&&j.amount)key=j.d.sauce;
  if(!earned(rewardFor(key),user)){notify(rewardFor(key).label+' để mở '+label(key));return}
  if((s==='stock'||s==='cup')&&j.items.includes(key))return;
  if(s==='cup'&&key!=='cup'&&!j.items.includes('cup')){notify('Lấy ly rỗng trước.');return}
  if(s==='spread'&&key==='cheese'&&!j.sauced){notify('Phết sốt lên đế trước nhé.');return}
  if(s==='bake'&&j.oven&&!j.cooked){notify('Chờ viền bánh vàng rồi kéo ra.');return}
  drag={p,from:p,key,attached:s==='steep'&&j.spoon||s==='roll'&&key===j.d.base,initial:j.amount||0,depth:0,inside:false,turned:0,wait:0};
  if(s==='decorate'&&key==='target'){
   const {x,y}=coords(p);
   drag.piece=j.d.pieces.findLast(o=>Math.hypot(o.x-x,o.y-y)<40)
  }
  sound(375,.05,495);update(false)
 }
 function coords(p){return {x:(p.x-.5)/p.rx*240,y:(p.y-.65)/p.ry*240}}
 function move(p){
  if(!drag||!allowed())return;
  const j=job(),d=j.d,s=j.step,a=drag,k=a.key,old=a.p;
  a.p=p;
  if(k==='rail')return;
  const dx=p.x-old.x,dy=p.y-old.y;
  const inside=over(p,.5,.64,p.rx*1.16,p.ry*1.48);
  a.inside=inside;
  if(k!=='target'&&!a.piece){
   if(s==='roll'&&inside){if(!a.attached){if(d.base!==k)j.amount=0;take(j,k,user);a.attached=true}}
   if(s==='steep'&&inside)j.spoon=a.attached=true;
   if(s==='spread'&&inside&&k===d.sauce){
    j.amount=bounded((j.amount||0)+Math.min(.183,Math.hypot(dx,dy))*1.65);
    if(j.amount>=.999&&!j.sauced){j.sauced=true;sound(710);update()}
   }
   if(s==='decorate'&&inside&&k.startsWith('ink')){
    const {x,y}=coords(p);
    if(Math.hypot(x,y)<237){
     if(!a.line&&d.lines.length<50){a.line={ink:+k.slice(3),w:15,pts:[]};d.lines.push(a.line)}
     if(a.line&&a.line.pts.length<180){a.line.pts.push([x,y]);if(a.line.pts.length===1)a.line.pts.push([x+.1,y]);update()}
    }
   }
  }
  if((s==='knead'&&k==='target'||s==='roll'&&a.attached||s==='shake'&&k==='target')&&over(p,.5,.61,.43,.36)){
   const dist=s==='knead'?Math.hypot(dx,dy):Math.abs(dy);
   j.amount=bounded((j.amount||0)+Math.min(.24,dist)/1.38);
   if(j.amount>=1){complete();return}
  }
  if(s==='steep'&&a.attached){
   const r=q=>Math.hypot((q.x-.5)/p.rx,(q.y-.60)/p.ry);
   const angle=q=>Math.atan2((q.y-.60)/p.ry,(q.x-.5)/p.rx);
   if(r(old)>.18&&r(p)>.18&&r(p)<2.25&&r(old)<2.25){
    const t=angle(p)-angle(old),da=Math.atan2(Math.sin(t),Math.cos(t));
    if(Math.abs(da)<1.8)j.turn=(j.turn||0)+da;
    j.amount=bounded(Math.abs(j.turn||0)/(Math.PI*3.88));
    if(j.amount>=1){complete();return}
   }
  }
  if(s==='bake'&&k==='target'){
   a.depth=bounded((j.oven?1:0)+(a.from.y-p.y)/.295);
   if(!j.oven&&a.depth>.91){j.oven=true;j.heat=0;drag=null;update();sound(160,.33,480);return}
   if(j.cooked&&a.depth<.12){j.d.bake=j.heat>6?2:j.heat>4?1:0;complete();return}
  }
 }
 function tick(dt){
  if(!allowed())return;
  const j=job(),s=j.step;
  if(s==='bake'&&j.oven&&!drag){
   j.heat=Math.min(7,j.heat+dt);j.amount=bounded(j.heat/3);
   if(!j.cooked&&j.heat>=3){j.cooked=true;sound(950,.3,1430);update()}
  }
  if(!drag||!drag.inside)return;
  const k=drag.key;
  if(s==='water'&&k==='kettle'||s==='pour'&&k==='tea'||s==='decant'&&k==='shaker'){
   j.amount=bounded((j.amount||0)+dt*.81);
   if(j.amount>=1)complete()
  }else if(s==='mix'&&['milk','sugar','ice'].includes(k)){
   drag.wait+=dt;
   while(drag.wait>.083){j.d[k]=bounded(j.d[k]+5,0,100);drag.wait-=.083;drag.poured=true}
  }else if(s==='spread'&&k==='cheese'){
   drag.wait+=dt;
   while(drag.wait>.08){j.d.cheese=bounded(j.d.cheese+5,0,100);drag.wait-=.08}
  }
 }
 function end(p){
  if(!drag||!allowed())return;
  const a=drag,k=a.key,j=job(),d=j.d,s=j.step;drag=null;
  const dx=p.x-a.from.x,dy=p.y-a.from.y;
  if(a.from.y<.47&&Math.abs(dx)>.16&&Math.abs(dy)<.1&&rows().length>1){next(dx<0?1:-1);return}
  if(k==='rail')return;
  if(k==='target'){
   if(s==='ready'&&p.y<.5&&dy<-.115){
    j.guest=bounded(Math.floor(p.x*4),0,3);sale();return
   }
   if(s==='decorate'&&a.piece){
    const {x,y}=coords(p);
    if(Math.hypot(x,y)<234)Object.assign(a.piece,{x,y});
    else if(p.y<.45)d.pieces.splice(d.pieces.indexOf(a.piece),1)
   }else if(['fill','decorate','mix','finish'].includes(s)&&dy>.075&&p.y>.764){
    if(valid(j)){complete();return}
    notify(tips[s])
   }
   update();return
  }
  if(!a.inside){update();return}
  if(s==='water'&&k==='kettle'||s==='pour'&&k==='tea'||s==='decant'&&k==='shaker'){
   j.amount=bounded(Math.max(j.amount||0,a.initial+.26));if(j.amount>=1){complete();return}
  }else if(s==='stock'||s==='cup'||s==='fill'){
   if(s==='fill'&&j.items.includes(k))notify('Trên khay đã có '+label(k).toLowerCase());
   else if(!j.items.includes(k))take(j,k,user);
   if(s!=='fill'&&valid(j)){complete();return}
  }else if(s==='spread'&&k==='cheese'&&j.sauced){
   d.cheese=Math.max(10,d.cheese);complete();return
  }else if(s==='decorate'&&!k.startsWith('ink')){
   const {x,y}=coords(p);
   if(!put(d,k,x,y))notify('Đặt miếng nhân vào trong viền bánh.')
  }else if(s==='mix'){
   if(['milk','ice','sugar'].includes(k)){if(!a.poured)d[k]=Math.min(100,d[k]+5)}
   else if(k.startsWith('syrup'))d.syrup=+k.slice(5);
   else if(flavors.includes(k)||pearls.includes(k))take(j,k,user)
  }else if(s==='finish'){
   if(!cupStyle(j,d,k)&&stickers.includes(k)&&d.stickers.length<40)d.stickers.push({k,x:bounded((p.x-.5)/p.rx*180,-145,145),y:bounded(465+(p.y-.65)/p.ry*160,260,607),size:1.28,a:0})
  }
  sound(610,.1,850);update()
 }
 return {start,move,end,tick,rows,row,next,complete,get page(){return page},get drag(){return drag},
  cancel(){drag=null},reset(){drag=null;arranging='';page=0}}
}

export function cupStyle(j,d,k){
 if(k.startsWith('straw')){j.style=true;d.strawKind=+k.slice(5)}
 else if(k.startsWith('tint'))d.straw=+k.slice(4);
 else if(k.startsWith('print'))d.pattern=+k.slice(5);
 else return false;
 return true
}

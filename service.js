import {fresh,put} from './recipes.js?v=c1b8dbe4458e';
import {title,leaves} from './shop.js?v=c1b8dbe4458e';
// Reference dishes are built separately from the empty work in progress.
const pizzas=[
 ['Xúc xích mặt trời','tomato','pepperoni'],
 ['Nấm tuyết','white','mushroom'],
 ['Hawaii','tomato','ham','pineapple'],
 ['Gà nướng BBQ','bbq','chicken','onion'],
 ['Vườn xanh','pesto','pepper','basil'],
 ['Cá hồi sốt kem','white','fish','broccoli'],
 ['Đảo trứng','curry','egg','corn'],
 ['Bò cay','chili','beef','pepper'],
 ['Thịt xông khói','tomato','bacon','olive'],
 ['Mèo mùa xuân','pesto','cherry','flower','cat'],
 ['Mực nướng','bbq','squid','corn'],
 ['Thư tình','white','heart','bow','basil']
];
const drinks=[
 ['Dâu trân châu','berry','pearl'],
 ['Matcha đậu đỏ','matcha','redbean'],
 ['Khoai môn thạch dừa','taro','jelly'],
 ['Ca cao bánh quy','cocoa','oreo'],
 ['Đào bánh flan','peach','pudding'],
 ['Hồng trà kem sữa','black','cream','pearl'],
 ['Kẹo dâu','berry','berrybits','cream'],
 ['Dưa lưới mát lạnh','melon','mint','jelly'],
 ['Cà phê caramen','coffee','caramel','pudding'],
 ['Dừa bánh quy','coconut','oreo','pearl'],
 ['Việt quất bạc hà','blue','mint','cream'],
 ['Ô long mật ong','honey','pearl','redbean']
];
export const card=(kind,count)=>{
 const pizza=kind==='pizza',i=count%12;
 const [name,flavor,...add]=(pizza?pizzas:drinks)[i];
 const d=fresh(kind);
 if(pizza){
  Object.assign(d,{sauce:flavor,base:['classic','thin','stuffed','classic','green','charcoal'][i%6],cheese:[55,80,45][i%3],bake:[1,0,2][i%3]});
  add.forEach((k,j)=>{
   const n=[5,3,1][j],r=[157,81,0][j];
   for(let t=0;t<n;t++){const a=t*2*Math.PI/n-Math.PI/2;put(d,k,Math.cos(a)*r,Math.sin(a)*r)}
  })
 }else{
  Object.assign(d,{flavor,tea:[0,1,2,0,3,0,3,1,0,2,1,2][i],extras:add,amount:Object.fromEntries(add.map(k=>[k,1])),milk:[50,65,40][i%3],sugar:[30,45,60][i%3],ice:[30,50,10][i%3],strawKind:i%4,pattern:i%6,straw:i%6,syrup:i>5?i%5+1:0});
  if(i>=3)d.stickers=[{k:['cat','heart','flower'][i%3],x:0,y:436,size:1.28,a:0}]
 }
 return {id:i,name,kind,needs:[flavor,...add],guest:(count+(pizza?0:1))%4,d}
};
export const menu=['pizza','tea'].flatMap(k=>Array.from({length:12},(_,i)=>card(k,i)));
export function review(d,o,guest){
 const ref=o.d,pizza=d.kind==='pizza';
 if(guest!==o.guest)return {stars:1,reply:'Ơ, món của bạn bên cạnh mà! Lần tới gọi tên mình nhé.'};
 const have=pizza?[d.sauce,...d.pieces.map(p=>p.k)]:[d.flavor,...d.extras];
 const missing=o.needs.filter(k=>!have.includes(k));
 const notes=[];
 if(missing.length)notes.push('Mình còn thiếu '+missing.map(k=>title[k]).join(', ').toLowerCase()+' nha.');
 if(have.some(k=>!o.needs.includes(k)))notes.push('Lần sau làm đúng những vị trong hình nha.');
 if(pizza){
  if(ref.base!==d.base)notes.push('Mình muốn '+title[ref.base].toLowerCase()+' cơ.');
  if(Math.abs(ref.cheese-d.cheese)>25)notes.push('Mình thích khoảng '+ref.cheese+'% phô mai.');
  if(ref.bake!==d.bake)notes.push('Nướng '+['mềm','vàng','giòn'][ref.bake]+' là vừa ngon nha.');
  const candidates=d.pieces.slice();
  let hits=0;
  for(const p of ref.pieces){
   const i=candidates.findIndex(q=>q.k===p.k&&Math.hypot(q.x-p.x,q.y-p.y)<91);
   if(i!==-1){hits++;candidates.splice(i,1)}
  }
  if(hits<ref.pieces.length*.68||d.pieces.length>ref.pieces.length+2)notes.push('Xếp nhân sát mẫu thêm xíu nữa là xinh!');
 }else{
  if(ref.tea!==d.tea)notes.push('Lần tới pha bằng '+leaves[ref.tea].toLowerCase()+' nhé.');
  for(const [k,n] of [['milk','sữa'],['ice','đá'],['sugar','đường']])if(Math.abs(d[k]-ref[k])>20)notes.push('Mình thích '+ref[k]+'% '+n+' thôi.');
  if(ref.extras.some(k=>d.amount[k]>1)||d.syrup!==ref.syrup)notes.push('Cho đúng siro và mỗi topping một phần nhé.');
  if(['pattern','strawKind','straw'].some(k=>d[k]!==ref[k])||ref.stickers[0]?.k!==d.stickers[0]?.k)notes.push('Trang trí ly giống mẫu thêm chút nha.')
 }
 const stars=Math.max(1,5-Math.ceil(notes.length*.84)-missing.length);
 return {stars,reply:notes.length?notes.slice(0,2).join(' '):['Đúng y hình! Cho mình xin chữ ký đầu bếp với!','Ngon đến mức mình quên cả chụp hình rồi!','Cho mình đặt bàn ngày mai luôn nhé.','Đúng gu của mình. Tặng bạn năm ngôi sao!'][guest]}
}
export const talk=['Chào bếp trưởng!','Để tớ lo pizza nhé!','Tớ pha trà cho cả nhóm!','Ê, vụng thế mà dễ thương ghê!','Xin lỗi nha, tớ lỡ tay…','Không sao, cùng làm lại nào!','Cứu tớ với, bột dính tay rồi!','Lại đây xem món tớ làm nè!','Đập tay nào!','Ôm một cái nè!','Mời cậu nếm thử!','Ngon lắm, tặng cậu 5 sao!','Hơi ngọt xíu, 4 sao nhé!','Cho tớ một pizza nha!','Tớ gọi trà sữa!','Tớ làm khách nhé!'];
export const greetings=['Chào bạn, dùng gì nào?','Nhắc lại giúp mình nhé!','Đói quá ăn luôn cái đĩa ha?','Xin lỗi vì để bạn chờ!','Tặng bạn một cái ôm!','Bí mật của quán là gì?'];
export function reply(o,v){
 return ['Hôm nay cho mình '+o.name.toLowerCase()+' nhé! Mình có mang ảnh đây.',
 'Nhớ '+o.needs.map(k=>title[k]).join(' và ').toLowerCase()+' nha. Mình thích '+(o.kind==='tea'?o.d.sugar+'% đường.':o.d.pieces.length+' miếng nhân xếp như hình.'),
 'Suỵt, đĩa giòn quá, mình ăn mất một góc rồi đó!',
 'Không sao đâu! Nhìn bạn làm cũng vui mà.',
 'Ôm lại nè! Chúc quán đắt khách!',
 o.kind==='pizza'?'Lúc xếp nhân, kéo miếng nào đặt sai lên kệ để cất lại.':'Có thể đong ít một bằng cách nhấc chai lên ngay khi vừa chạm ly.'][v]
}
export const arrangement=[2,1,0,0,1,3,0,4,0,0,5,0,6,0,0,0,0,6];
export const furnishings=['Trống','Bàn','Ghế →','Ghế ←','Ghế ↑','Ghế ↓','Cây'];

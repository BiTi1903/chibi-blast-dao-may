import {fresh,foods,bases,sauces,flavors,teaTops,pizzaTops,earned,rewardFor} from './recipes.js?v=b5fda7cd0f41';
export const places={
 flour:['Kệ bột',-1.04,-2.62,0],bench:['Bàn bánh',-2.61,-2.62,0],oven:['Lò nướng',-4.18,-2.62,0],
 cold:['Tủ nhân bánh',-4.92,-.15,Math.PI/2],
 cups:['Kệ ly & trà',1.04,-2.62,0],brew:['Bình ủ trà',2.61,-2.62,0],shake:['Quầy lắc',4.18,-2.62,0],
 milk:['Tủ sữa & topping',4.92,-.15,-Math.PI/2],serve:['Quầy giao món',0,3.26,Math.PI]
};
export const crusts=bases,leaves=['Hồng trà','Lục trà','Ô long','Trà lài'];
export const garnishes=[...pizzaTops,'shrimp','goldstar','crown'];
export const pearls=[...teaTops,'mango','stars','crystal'];
export const syrups=['Dâu','Xoài','Sô-cô-la','Nho','Bạc hà'];
export const title={...foods,flour:'Bột mì',water:'Nước ấm',yeast:'Men nở',salt:'Muối',cheese:'Phô mai',cup:'Ly rỗng',milk:'Sữa tươi',ice:'Đá viên',sugar:'Nước đường',...Object.fromEntries(leaves.map((s,i)=>['leaf'+i,s]))};
const menus={
 pizza:[['Pizza xúc xích','pepperoni','tomato'],['Pizza nấm','mushroom','white'],['Pizza Hawaii','ham','pineapple','tomato'],['Pizza gà BBQ','chicken','bbq'],['Pizza vườn xanh','pepper','basil','pesto']],
 tea:[['Trà sữa dâu','berry','pearl'],['Matcha đậu đỏ','matcha','redbean'],['Trà sữa khoai môn','taro','jelly'],['Ca cao bánh quy','cocoa','oreo'],['Trà sữa đào','peach','pudding']]
};
export function ticket(kind,index){
 const list=menus[kind], [name,...needs]=list[index%list.length];
 return {name,needs,guest:(index+(kind==='pizza'?0:1))%4}
}
export function begin(kind){
 const d=fresh(kind);
 if(kind==='pizza')Object.assign(d,{base:'',sauce:'',cheese:0});
 else Object.assign(d,{flavor:'',tea:-1,milk:0,sugar:0,ice:0});
 return {kind,d,items:[],step:kind==='pizza'?'stock':'cup',guest:-1,style:false}
}
export function route(j){
 if(!j)return [];
 switch(j.step){
  case 'stock':return ['flour','Lấy bột, nước, men và muối'];
  case 'knead':return ['bench','Nhào bột'];
  case 'roll':return ['bench','Cán đế bánh'];
  case 'fill':return ['cold','Lấy sốt, phô mai và nhân'];
  case 'spread':return ['bench','Phết sốt và rắc phô mai'];
  case 'decorate':return ['bench','Xếp nhân và trang trí'];
  case 'bake':return ['oven','Nướng trong lò đá'];
  case 'cup':return ['cups','Lấy ly và chọn lá trà'];
  case 'water':return ['brew','Rót nước nóng'];
  case 'steep':return ['brew','Khuấy và ủ trà'];
  case 'mix':return ['milk','Đong sữa, chọn vị và topping'];
  case 'pour':return ['shake','Rót vào bình lắc'];
  case 'shake':return ['shake','Lắc đều trà sữa'];
  case 'decant':return ['shake','Rót trà ra ly'];
  case 'finish':return ['shake','Cắm ống hút và trang trí'];
  case 'ready':return ['serve','Giao món cho khách'];
  default:return []
 }
}
export function valid(j){
 const {d,items,step}=j;
 switch(step){
  case 'stock':return ['flour','water','yeast','salt'].every(k=>items.includes(k));
  case 'roll':return !!d.base;
  case 'fill':return !!d.sauce&&items.includes('cheese')&&items.some(k=>garnishes.includes(k));
  case 'spread':return d.cheese>0;
  case 'decorate':return !!d.pieces.length;
  case 'cup':return items.includes('cup')&&d.tea>=0;
  case 'mix':return d.milk>0&&!!d.flavor;
  case 'finish':return j.style;
  default:return true
 }
}
const transitions={stock:'knead',knead:'roll',roll:'fill',fill:'spread',spread:'decorate',decorate:'bake',bake:'ready',cup:'water',water:'steep',steep:'mix',mix:'pour',pour:'shake',shake:'decant',decant:'finish',finish:'ready'};
export function progress(j,station){
 if(route(j)[0]!==station||!valid(j)||!transitions[j.step])return false;
 j.step=transitions[j.step];return true
}
export function take(j,k,user){
 if(!earned(rewardFor(k),user))return false;
 const {d,step,items}=j;
 const toggle=()=>{const i=items.indexOf(k);if(i<0)items.push(k);else items.splice(i,1)};
 if(step==='stock'&&['flour','water','yeast','salt'].includes(k))toggle();
 else if(step==='roll'&&bases.includes(k))d.base=k;
 else if(step==='fill'&&sauces.includes(k))d.sauce=k;
 else if(step==='fill'&&(k==='cheese'||garnishes.includes(k))){
  toggle();if(!items.includes(k))d.pieces=d.pieces.filter(p=>p.k!==k)
 }else if(step==='cup'&&k==='cup')toggle();
 else if(step==='cup'&&/^leaf[0-3]$/.test(k))d.tea=Number(k.slice(4));
 else if(step==='mix'&&flavors.includes(k))d.flavor=k;
 else if(step==='mix'&&pearls.includes(k)){
  const q=(d.amount[k]||0)+1;d.amount[k]=q%4;
  if(q===1)d.extras.push(k);
  if(q===4)d.extras=d.extras.filter(v=>v!==k)
 }else return false;
 return true
}
export function outcome(j,order){
 if(j?.step!=='ready')return null;
 const d=j.d,have=d.kind==='pizza'?[d.sauce,...d.pieces.map(p=>p.k)]:[d.flavor,...d.extras];
 const matched=order.needs.every(k=>have.includes(k))&&j.guest===order.guest;
 return {matched,coins:matched?120:65}
}
export const previewReady=j=>!!j&&['decorate','bake','finish','ready'].includes(j.step);
export const tasks={stock:'Mang đến bàn bánh',knead:'Nhào bột',roll:'Cán đế bánh',fill:'Mang về bàn bánh',spread:'Phết sốt & phủ phô mai',decorate:'Mang đến lò',bake:'Nướng bánh',cup:'Đến bình ủ trà',water:'Rót nước nóng',steep:'Khuấy và ủ trà',mix:'Đến quầy lắc',pour:'Rót trà và sữa',shake:'Lắc trà sữa',decant:'Rót trà ra ly',finish:'Đậy nắp, mang đi',ready:'Giao món'};
export const stepList=kind=>kind==='pizza'?['stock','knead','roll','fill','spread','decorate','bake','ready']:['cup','water','steep','mix','pour','shake','decant','finish','ready'];

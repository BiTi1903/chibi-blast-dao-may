import {access,items,choose,selected} from './wardrobe.js';
import {cleanLook,options} from './closet.js';

// Each style uses existing slots so a player can dye or replace every layer.
export const sets=[
 ['Tinh Vân','#7754ca','#fdccff',5,6,5,8,3,4,4],
 ['Hải Ngọc','#0087b1','#a1ffea',7,9,2,8,7,3,2],
 ['Kim Ô','#7e3140','#ffcb56',1,6,7,4,0,2,3],
 ['Hoa Đào','#da5985','#ffefc0',4,1,15,8,2,1,5]
];
export function couture(base,i){
 const [,,,hair,shirt,skirt,trim,style,bang,eye]=sets[i];
 let out=base;
 for(const [slot,n] of Object.entries({7:style,8:hair,9:bang,10:1,11:eye,18:0,19:0,20:0,21:i+7,22:shirt,23:i+6,24:i===2?1:2,25:0,26:0,27:0,28:i+5,33:0,34:0,35:0,36:0,41:0,42:0,43:i+7,44:0,46:skirt,47:shirt,48:0,49:trim})){
  out=choose(out,+slot,items(+slot)[n])
 }
 return out
}
export function recover(user,base,raw){
 const previous=cleanLook(raw);
 let out=base;
 for(const {slot,group} of options){
  if([5,6,8].includes(group)||[12,13,15,39,40].includes(slot))continue;
  const entry=items(slot)[selected(previous,slot)];
  if(entry&&access(user,slot,entry).owned)out=choose(out,slot,entry)
 }
 return out
}
export function remix(user,base){
 let out=base;
 for(const slot of [7,8,9,19,21,22,23,24,28,46,47,48,49]){
  const available=items(slot).filter(item=>access(user,slot,item).owned);
  out=choose(out,slot,available[Math.floor(Math.random()*available.length)])
 }
 return out
}

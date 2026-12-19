import {options,offer,fits} from './closet.js?v=8f17b2a89840';
const outfits=[
['Tóc gốc','Đào tuyết','Xanh biển','Bạch kim xưa'],
['Không đội','Mầm non','Vòng thiên sứ','Vương miện cổ'],
['Không đeo','Ngọc trai nhỏ','Tim đào','Sao băng'],
['Không đeo','Mặt ngọc','Thạch anh','Mặt trời'],
['Bộ gốc','Băng giá','Mật ong','Tím xưa'],
['Giày gốc','Bạc hà xưa','Đỏ lửa','Ánh kim'],
['Không đeo','Dâu tím','Biển sâu','Cánh tiên']];


// The first seven positions are kept in the save format. Each now lives under
// its matching control, so changing an item clears only a conflicting layer.
const original=[8,19,25,26,22,47,27];
const shades={8:[0xf69494,0x5197d4,0xe1cebd],22:[0x24afd5,0xffae2c,0xb078ee],47:[0x59d3bf,0xe54544,0xffcd40]};
const overrides={19:[20,34,43],20:[19,34,43],34:[19,20,43],43:[19,20,34],25:[41],41:[25],26:[42],42:[26],27:[36],36:[27],37:[40]};
const thresholds={19:[1,6,3],27:[1,2,2]};
export function items(slot){
 const o=options[slot-7],old=original.indexOf(slot);
 const list=o.list.map((name,i)=>({name,i,key:slot,color:o.colors?.[i]}));
 if(old>=0)outfits[old].slice(1).forEach((name,n)=>{
  list.push({name,i:n+1,key:old,color:shades[slot]?.[n]})
 });
 return list
}
export function selected(look,slot){
 const old=original.indexOf(slot);
 return look[slot]||old<0||!look[old]?look[slot]:options[slot-7].list.length+look[old]-1
}
export function access(user,slot,item){
 const {i,key}=item;
 if(!fits(user.hero,key,i))return {owned:false,need:Infinity,left:Infinity};
 if(key===slot)return offer(user,slot,i);
 const need=thresholds[slot]?.[i-1]??(i*4+key%4);
 const owned=(user.owned?.[key]||0)>=i||user.look[key]===i||(user.tasksDone||0)>=need;
 return {owned,need,left:owned?0:need-(user.tasksDone||0)}
}
export function choose(look,slot,item){
 const copy=look.slice(),old=original.indexOf(slot);
 if(old>=0)copy[old]=0;
 copy[slot]=0;copy[item.key]=item.i;
 if(item.i){
  for(const other of overrides[slot]||[]){
   copy[other]=0;
   const previous=original.indexOf(other);
   if(previous>=0)copy[previous]=0
  }
  if(slot===28&&copy[6]===3)copy[6]=0;
  if(slot===27&&copy[6]===3)copy[28]=0
 }
 return copy
}

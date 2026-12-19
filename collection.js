import {access,items,choose,selected} from './wardrobe.js?v=3f74c932025c';
import {lookFor,options} from './closet.js?v=3f74c932025c';

export function recover(user,base,raw){
 const previous=lookFor(user.hero,raw);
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

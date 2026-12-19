import {lookFor,priceOf} from './closet.js?v=f5ec3b22d9bd';

// A set is a combination of existing item IDs. Owning the pieces also
// unlocks the whole set, including for players who bought them separately.
const designs=[
 ['Ngọc Lan','Dạ Yến',1,1,1],
 ['Ballet Hồng','Biển Xanh',0,0,0],
 ['Anh Đào','Tia Chớp',0,1,0],
 ['Dạ Hội','Champagne',1,0,1],
 ['Kẹo Bông','Matcha',0,0,1],
 ['Nữ Hoàng Băng','Hoàng Tử Sao',1,1,0]
];
export function outfitSet(user,index,base=user.look){
 const h=user.hero,[girl,boy,shoe,head,wing]=designs[index];
 const look=lookFor(h,base);
 // Keep skin, face, pose, proportions, pet and progress. Remove conflicting layers.
 for(const slot of [0,1,2,3,4,5,6,8,18,19,20,22,25,26,27,33,34,35,36,41,42,44,46,47,48,49])look[slot]=0;
 const parts={7:h?9:11,21:21+index*2+h,23:20+index*2+h,24:8+shoe*2+h,28:11+wing*2+h,43:13+head*2+h};
 const missing=[];
 let price=0;
 for(const [slot,id] of Object.entries(parts)){
  look[slot]=id;
  const key=slot+':'+id;
  if(!user.purchases?.includes(key)){missing.push(key);price+=priceOf(+slot,id)}
 }
 return {name:h?boy:girl,look,price,missing}
}
export function buySet(user,index,base){
 const pack=outfitSet(user,index,base);
 if(pack.price>user.coins)return null;
 user.coins-=pack.price;
 user.purchases=[...(user.purchases||[]),...pack.missing];
 user.look=pack.look;
 user.looks={[user.hero]:pack.look};
 return pack
}
export function wearingSet(l){
 const h=Number(l[21]%2===0),i=(l[21]-21-h)/2;
 if(!designs[i]||l[23]!==l[21]-1)return false;
 const [,,shoe,head,wing]=designs[i];
 return l[7]===(h?9:11)&&l[24]===8+shoe*2+h&&l[43]===13+head*2+h&&l[28]===11+wing*2+h
}
export const setCount=designs.length;

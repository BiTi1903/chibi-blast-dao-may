// Per-hero kitchen cosmetics. Keep the original character save array intact.
// Positive costs are gold, negative values are cumulative mission milestones.
export const handTabs=['Găng tay','Móng','Cổ tay','Huy hiệu','Hiệu ứng'];
const designs=[
 [
  ['Tay trần','Tay trần',0,0,0],
  ['Kem dâu','Sữa bạc hà',0xff95ad,0x4dbdb3,0],
  ['Mèo đào','Gấu bánh quy',0xffcbac,0xe99c54,-2],
  ['Thỏ việt quất','Cá voi con',0xb698ee,0x3b8cda,-5],
  ['Hồng ngọc','Biển ngọc',0xe24278,0x0e7d93,490],
  ['Cực quang','Thiên hà',0x8858d9,0x3e459f,870]
 ],[
  ['Tự nhiên','Tự nhiên',0xffe5d8,0xf4d2be,0],
  ['Hồng đào','Kẹo cam',0xff8095,0xff994b,-1],
  ['Sữa nho','Sóng xanh',0xb898ff,0x55bcec,-3],
  ['Mắt ngọc','Xanh băng',0x51edc8,0x8bedff,230],
  ['Ánh hồng','Hoàng kim',0xff4e91,0xfbc552,350]
 ],[
  ['Viền kem','Viền kem',0xffefd2,0xffefd2,0],
  ['Bèo dâu','Sọc san hô',0xff7697,0xfc7845,-1],
  ['Ngọc trai','Đá biển',0xffeac8,0x60cce2,-4],
  ['Nơ lụa','Đồng hồ',0xd62c6d,0x308cd8,390],
  ['Pha lê','La bàn',0x9f6eea,0x2547a2,580]
 ],[
  ['Để trống','Để trống',0xf3e2d4,0xf3e2d4,0],
  ['Chân mèo','Chân gấu',0xff83a3,0xb06b39,-2],
  ['Thỏ sữa','Gấu nâu',0xffefe1,0xeab67a,-3],
  ['Dâu tây','Cam mọng',0xf63859,0xff923a,-6],
  ['Tim ngọc','Sao chổi',0xef2e75,0x24a2df,360],
  ['Hoa pha lê','Vương miện',0xca89ff,0xffbb20,660]
 ],[
  ['Tắt','Tắt',0xcacdd6,0xcacdd6,0],
  ['Bụi phấn','Đom đóm',0xffc17c,0xe7fa65,-4],
  ['Sao đào','Sao biển',0xff83b3,0x69ebfe,450],
  ['Sương tím','Băng lam',0xda94ff,0x8cafff,690]
 ]
];
const catalogs=[0,1].map(h=>designs.map((row,s)=>row.map(([f,m,cf,cm,cost],i)=>({
 id:'hand:'+h+':'+s+':'+i,name:h?m:f,color:h?cm:cf,price:Math.max(0,cost),need:Math.max(0,-cost)
}))));
export const handCatalog=hero=>catalogs[hero===1?1:0];
export function handAccess(user,item){
 const done=Math.max(0,Number(user.tasksDone)||0);
 const owned=item.price?Array.isArray(user.purchases)&&user.purchases.includes(item.id):done>=item.need;
 return {owned,left:Math.max(0,item.need-done)}
}
// Only the cosmetic indices travel to peers, never wallet or account data.
export function handIndices(style){
 return designs.map((a,s)=>Array.isArray(style)&&Number.isInteger(style[s])&&style[s]>=0&&style[s]<a.length?style[s]:0)
}
export function wornHands(user){
 return handIndices(user.handStyle).map((i,s)=>handAccess(user,handCatalog(user.hero)[s][i]).owned?i:0)
}
export function purchaseHand(user,slot,index){
 const item=handCatalog(user.hero)[slot]?.[index];
 if(!item?.price||handAccess(user,item).owned||!Number.isFinite(user.coins)||user.coins<item.price)return false;
 user.coins-=item.price;
 user.purchases=[...(Array.isArray(user.purchases)?user.purchases:[]),item.id];
 return true
}
export function equipHands(user,style){
 const copy=handIndices(style);
 if(copy.some((i,s)=>!handAccess(user,handCatalog(user.hero)[s][i]).owned))return false;
 user.handStyle=copy;
 return true
}

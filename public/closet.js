// The first 13 positions are also understood by the original Cloud Island game.
export const features = {
  13:['Kiểu tóc','Gốc','Hai chùm','Mái lệch','Búi đôi','Tóc xù','Tóc bob','Tóc dài'],
  14:['Màu da','Đào','Sữa','Mật ong','Caramen','Ca cao','Nâu đậm'],
  15:['Dáng mắt','Long lanh','Nháy mắt','Cười tít','Tròn xoe','Lim dim'],
  17:['Miệng','Mỉm cười','Cười vui','Chúm chím','Mèo con','Ngạc nhiên'],
  18:['Kiểu áo','Áo thun','Yếm','Váy','Hoodie'],
  19:['Kính','Không','Tròn','Vuông','Trái tim'],
  20:['Phiên bản','Chibi','Siêu sao']
};
export const skin=['#ffd5b8','#ffead5','#edb581','#cb8864','#a76446','#774236'];
export const maxStyle=[3,3,3,3,3,3,3,4,9,9,9,3,3,6,5,4,9,4,3,3,1];
export const milestones=[
  'Tóc, da, mắt, miệng và trang phục cơ bản',
  'Mochi, kính tròn, đạn trái tim và phụ kiện bậc 1',
  'Dâu, kính vuông, đạn bong bóng và phụ kiện bậc 2',
  'Susu, kính trái tim, đạn tia chớp và phụ kiện bậc 3',
  'Bắp và phiên bản Siêu sao cho cả 4 nhân vật'
];
export const normalizeStyle=look=>maxStyle.map((max,i)=>Math.min(max,Math.max(0,look?.[i]|0)));
export const levelOf=user=>1+Math.floor(user.xp/100);
export function initCloset(user,count){
 const old=user.styles;
 user.styles=Array.from({length:count},(_,i)=>normalizeStyle(old?.[i]||user.look?.slice(0,7)));
 user.presets=user.styles.map((_,i)=>Array.from({length:3},(_,j)=>{
  const set=user.presets?.[i]?.[j];
  return set?normalizeStyle(set):null;
 }));
 // Remember equipped and saved items from before the level gates.
 if(!user.legacy){
  user.legacy={};
  if(old)for(const look of [...user.styles,...user.presets.flat()].filter(Boolean)){
   for(const slot of [7,11])if(look[slot])user.legacy[slot+'-'+look[slot]]=true;
  }
 }
}
export const tierLevels=[1,2,3,4];
export function requirement(user,slot,value){
 if(!value||user.legacy?.[slot+'-'+value])return 1;
 if(slot===7||slot===11||slot===19)return value+1;
 return slot===20?5:1;
}
export const neededLevel=(user,look)=>Math.max(...look.map((v,i)=>requirement(user,i,v)));
export function randomStyle(user){
 return user.look.map((v,slot)=>{
  if(slot<7||slot===20)return v;
  const available=Array.from({length:maxStyle[slot]+1},(_,i)=>i).filter(i=>requirement(user,slot,i)<=levelOf(user));
  return available[Math.floor(Math.random()*available.length)];
 });
}

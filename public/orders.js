// Menu order matches the four columns of the illustrated menu.
export const dishes=[
 ['Burger bò',65,'Vỏ bánh',['Mè vàng','Than tre','Rau bina'],'beef cherry basil egg bacon onion'],
 ['Mì ramen',70,'Nước dùng',['Miso','Cay','Sữa đậu'],'egg mushroom bacon corn onion basil'],
 ['Bánh kem',60,'Cốt bánh',['Dâu','Vani','Ca cao'],'berrybits cream heart flower oreo caramel'],
 ['Bánh mì',55,'Vỏ bánh',['Truyền thống','Than tre','Lá dứa'],'ham bacon basil cherry egg onion'],
 ['Pizza',75,'Sốt',['Cà chua','Kem sữa','Húng quế'],'pepperoni mushroom basil corn olive pepper'],
 ['Trà sữa',45,'Vị trà',['Truyền thống','Dâu','Matcha'],'pearl jelly berrybits cream pudding heart'],
 ['Sushi',85,'Cơm',['Trắng','Gạo tím','Trà xanh'],'fish egg squid ham basil onion'],
 ['Cơm chiên',60,'Cơm',['Trứng','Gấc','Rau củ'],'corn chicken broccoli egg ham cherry'],
 ['Kem ly',50,'Vị kem',['Dâu','Vani','Sô cô la'],'cream berrybits oreo caramel flower pudding'],
 ['Mì Ý',75,'Sốt',['Bò bằm','Kem sữa','Húng quế'],'beef basil cherry mushroom bacon pepper'],
 ['Pancake',55,'Bột bánh',['Bơ sữa','Ca cao','Trà xanh'],'caramel cream berrybits heart bear pudding'],
 ['Phở bò',70,'Nước dùng',['Thanh','Sa tế','Béo'],'beef basil onion chiliRing egg mushroom']
];
export const shelves=[
 ['Thịt cá','beef bacon ham chicken fish squid egg pepperoni'],
 ['Rau củ','basil mushroom broccoli chiliRing onion corn cherry pepper olive pineapple'],
 ['Đồ ngọt','berrybits cream oreo caramel pearl jelly pudding redbean'],
 ['Trang trí','heart bear flower bow cat cloud sun']
];
export const guests=['Bông','Mít','Na','Gạo','Cốm','Miu','Bơ','Cam','Sữa','Sóc','Mây','Đậu'];
export const blank=id=>({id,flavor:0,parts:[]});
export const locations=[
 [[-122,0],[0,0],[122,0],[-67,82],[67,82]],
 [[-111,-61],[14,-85],[122,-25],[-100,55],[40,55]],
 [[-118,-84],[5,-102],[122,-79],[-74,52],[72,52]],
 [[-157,0],[-50,0],[58,0],[163,0],[0,79]],
 [[-117,-26],[-18,-105],[103,-53],[-62,83],[78,62]],
 [[-63,-85],[62,-69],[-56,43],[54,54],[0,149]],
 [[-151,-42],[0,-42],[151,-42],[-80,76],[80,76]],
 [[-113,-30],[-16,-99],[112,-49],[-76,73],[71,64]],
 [[-104,-70],[0,-132],[108,-70],[-55,27],[56,28]],
 [[-112,-26],[0,-104],[117,-26],[-67,80],[68,80]],
 [[-127,-37],[0,-103],[119,-42],[-63,44],[64,44]],
 [[-111,-61],[14,-85],[122,-25],[-100,55],[40,55]]
];
export function makeOrder(id,number,random=Math.random){
 const meal=blank(id),keys=dishes[id][4].split(' ');
 meal.flavor=Math.floor(random()*3);
 const count=Math.min(5,3+Math.floor(number/4));
 for(let i=0;i<count;i++){
  const [x,y]=locations[id][i];
  const [k]=keys.splice(Math.floor(random()*keys.length),1);
  meal.parts.push({k,x,y,r:0,s:100})
 }
 return meal
}
export function review(model,plate,seconds){
 const base=model.id===plate.id,flavor=base&&model.flavor===plate.flavor;
 const pool=[...plate.parts];let exact=0,found=0;
 for(const part of model.parts){
  const sorted=pool.filter(x=>x.k===part.k).sort((a,b)=>distance(a)-distance(b));
  function distance(p){return Math.hypot(p.x-part.x,p.y-part.y)}
  if(!sorted.length)continue;
  found++;const item=sorted[0];
  pool.splice(pool.indexOf(item),1);
  if(distance(item)<=56&&Math.abs(item.s-part.s)<=27)exact++
 }
 const n=model.parts.length;
 const match=base?Math.max(0,Math.round(20+15*flavor+35*found/n+30*exact/n-10*pool.length)):0;
 const stars=match===100?5:match>=79?4:match>=58?3:match>=35?2:1;
 const comment=!base?'Ơ, mình gọi '+dishes[model.id][0]+' cơ mà!':
 !flavor?'Chưa đúng vị mình thích. Mình muốn '+dishes[model.id][3][model.flavor].toLowerCase()+'!':
 found<n?'Thiếu hoặc nhầm '+(n-found)+' nguyên liệu rồi.':
 pool.length?'Mình không gọi thêm '+pool.length+' phần này.':
 exact<n?'Đúng vị rồi! Xếp giống ảnh hơn chút nữa nhé.':
 seconds>65?'Đợi hơi lâu nhưng ngon lắm!':'Ngon quá, giống hệt ảnh luôn!';
 const bill=base?Math.round(dishes[model.id][1]*(.45+.55*match/100)):0;
 const tip=stars<4?0:(stars===5?20:8)+(seconds<45?10:0);
 return {stars,match,comment,bill,tip,total:bill+tip,found,exact,flavor,extra:pool.length}
}

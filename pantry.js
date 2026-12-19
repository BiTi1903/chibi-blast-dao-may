// Shared deterministic room actions. Recipe hints are never prerequisites.
export const stock=[
 ['Trà & sữa',{blackTea:'Hồng trà',greenTea:'Trà nhài',oolong:'Ô long',milk:'Sữa tươi',oat:'Sữa yến mạch',cream:'Kem béo',coffee:'Cà phê',soda:'Soda',water:'Nước lọc'}],
 ['Siro & quả',{sugar:'Nước đường',brown:'Đường đen',honey:'Mật ong',peach:'Đào',passion:'Chanh dây',strawberry:'Dâu',mango:'Xoài',lemon:'Cốt chanh',chocolate:'Sô cô la'}],
 ['Topping',{pearl:'Trân châu đen',whitePearl:'Trân châu trắng',jelly:'Thạch dừa',boba:'Hạt nổ',pudding:'Pudding',ice:'Đá viên',taro:'Khoai môn',matcha:'Matcha',cocoa:'Ca cao',oreo:'Vụn bánh',foam:'Kem mặn'}],
 ['Sốt & phô mai',{sauce:'Sốt cà chua',oil:'Dầu ô liu',pesto:'Sốt pesto',bbq:'Sốt BBQ',cheese:'Mozzarella',cheddar:'Cheddar',parmesan:'Parmesan',blue:'Phô mai xanh'}],
 ['Thịt & rau',{pepperoni:'Pepperoni',ham:'Jăm bông',bacon:'Ba chỉ hun khói',shrimp:'Tôm',chicken:'Gà',mushroom:'Nấm',corn:'Ngô',onion:'Hành tây',pepper:'Ớt chuông',tomato:'Cà chua',olive:'Ô liu',pineapple:'Dứa',basil:'Húng quế',chili:'Ớt',garlic:'Tỏi'}],
 ['Bánh kem',{strawberries:'Dâu tươi',kiwi:'Kiwi',berry:'Việt quất',sprinkles:'Cốm màu',almond:'Hạnh nhân',butter:'Bơ',icing:'Kem phủ'}]
];
// The room, picker and shelf editor use the same ordered set of bins.
export const rackKeys=['tea','sweet','cold','dairy','savory','cake'];
export function rackStock(index,orders){
 const ids=Object.keys(stock[index]?.[1]||{});
 const order=orders?.[index];
 return Array.isArray(order)?[...new Set([...order.filter(k=>ids.includes(k)),...ids])]:ids
}
export const ingredient=Object.assign({},...stock.map(q=>q[1]));
export const vessels={cup:['Ly','Thẳng','Bầu','Cao'],pizza:['Pizza','Đế mỏng','Đế dày','Viền phô mai'],cake:['Bánh kem','Vani','Ca cao','Trà xanh']};
export const drinks=Object.keys(ingredient).slice(0,18).concat(['sauce','pesto','bbq','oil']);
export const specials=[
 ['Hồng trà trân châu','cup',500,0,{pearl:50,brown:20,blackTea:150,milk:200,ice:60},['Cho trân châu đã luộc vào ly, rưới đường đen quanh thành.','Rót hồng trà đã ủ và sữa tươi, thêm đá.','Khuấy, đậy nắp và mang tới bàn.']],
 ['Pizza Margherita','pizza',30,0,{sauce:80,cheese:100,oil:5,basil:5},['Kéo viên bột đã ủ thành đế mỏng 30 cm.','Phết sốt chừa viền 1 cm, rải mozzarella và dầu ô liu.','Nướng vàng, thêm húng quế rồi cắt miếng.']],
 ['Bánh dâu tuyết','cake',22,0,{icing:80,strawberries:60,berry:20},['Chọn cốt vani đã nướng và để nguội.','Phủ kem, đặt dâu quanh viền.','Thêm việt quất ở giữa, cắt khi dùng.']],
 ['Sữa tươi đường đen','cup',500,1,{pearl:50,brown:40,milk:300,ice:80},['Chọn ly bầu, cho trân châu vào.','Rưới đường đen và thêm đá.','Rót sữa tươi nhẹ tay để giữ màu phân lớp.']],
 ['Pizza tôm tỏi','pizza',32,1,{sauce:60,cheese:80,shrimp:80,garlic:10,chili:5},['Chọn đế dày, dàn sốt và tỏi.','Đặt tôm, phô mai và ớt lên mặt.','Nướng, cắt bánh rồi đưa khách.']],
 ['Trà nhài chanh dây','cup',650,2,{greenTea:300,passion:50,jelly:60,sugar:20,ice:100},['Cho thạch dừa và đá vào ly cao.','Pha trà nhài đã ủ với chanh dây và nước đường.','Khuấy cho tan đều rồi đóng nắp.']],
 ['Pizza bốn phô mai','pizza',28,2,{cheese:70,cheddar:40,blue:20,parmesan:20,oil:5},['Chọn đế viền phô mai. Quét dầu mỏng.','Phủ mozzarella, cheddar và phô mai xanh.','Rắc parmesan, nướng cho mặt bánh vàng đều.']],
 ['Bánh rừng đêm','cake',24,1,{icing:60,chocolate:50,almond:20,strawberries:40},['Chọn cốt ca cao và phủ kem.','Rưới sô cô la lên mặt bánh.','Xếp dâu, rắc hạnh nhân.']],
 ['Trà sữa khoai môn','cup',500,1,{taro:60,oolong:150,milk:160,pearl:40,ice:50},['Cho khoai môn nghiền vào ly.','Thêm trà ô long và sữa, khuấy đều.','Thêm trân châu và đá.']],
 ['Pizza Pepperoni','pizza',34,0,{sauce:70,cheese:90,pepperoni:60,olive:15},['Chọn đế mỏng và phết sốt.','Rải phô mai rồi xếp từng lát pepperoni và ô liu.','Nướng đến khi viền vàng rồi cắt.']],
 ['Matcha dâu','cup',500,2,{strawberry:50,milk:200,matcha:10,water:80,ice:80},['Cho dâu và đá vào ly.','Rót sữa tươi để tạo tầng màu.','Cho matcha và nước vào sau cùng.']],
 ['Bánh vườn xanh','cake',20,2,{icing:60,kiwi:50,berry:20,sprinkles:10},['Chọn cốt trà xanh.','Phủ kem và xếp kiwi theo vòng tròn.','Thêm việt quất và cốm màu.']]
];
export const counters={bar:'cup',bakery:'cake',dough:'pizza'};
export const furniture={tea:'Trà & sữa',sweet:'Siro & quả',cold:'Topping',dairy:'Sốt & phô mai',savory:'Thịt & rau',oven:'Lò nướng',cake:'Bánh kem',bench:'Bàn bếp',bar:'Pha trà',bakery:'Làm bánh',dough:'Pizza',serve:'Giao món',table:'Bàn ăn',plant:'Cây',seat:'Ghế'};
export const pitch=1.25;
export const center=i=>({x:(i%9-4)*pitch,z:(Math.floor(i/9)-3.5)*pitch});
export function defaultLayout(){
 return ['tea sweet cold bench cake bench dairy savory oven'.split(' '),
 '. . . . . . . . .'.split(' '),
 '. table . . . . . table .'.split(' '),
 '. . . bakery bar dough . . .'.split(' '),
 '. . . . . . . . .'.split(' '),
 '. table . . . . . table .'.split(' '),
 '. . . . . . . . .'.split(' '),
 'plant . . serve serve . . . plant'.split(' ')].flat()
}
export const surface=k=>k==='table'?.77:k==='seat'?.51:k==='.'?0:1;
export function cell(x,z){
 return Math.max(0,Math.min(8,Math.round(x/pitch+4)))+9*Math.max(0,Math.min(7,Math.round(z/pitch+3.5)))
}
// Each station faces a reachable aisle, including after moving it to a side wall.
export function facing(layout,i){
 const from=center(i);
 const options=[[0,1],[1,0],[0,-1],[-1,0]];
 return options.map(([x,z],turn)=>{
  const j=i+x+9*z;
  const valid=Math.abs(i%9-j%9)<=1&&j>=0&&j<72;
  const open=valid&&layout[j]==='.';
  const chair=valid&&layout[i]==='table'&&layout[j]==='seat';
  return {turn,x,z,j,chair,score:chair?30:open?10-(x*from.x+z*from.z): -100}
 }).sort((a,b)=>b.score-a.score)[0]
}
export function startRoom(mode,now=0){
 const layout=defaultLayout();
 return {mode:mode==='serve'?'serve':'free',layout,items:[],next:1,tables:layout.map((k,i)=>k==='table'?{i,order:[0,1,2,3][[19,25,46,52].indexOf(i)],arrive:now+[19,25,46,52].indexOf(i)*3500}:null).filter(Boolean)}
}
export function judge(o,n){
 const [,kind,size,style,needs]=specials[n];
 if(o.kind!==kind)return {stars:1,coins:0,note:'Khách muốn món khác.'};
 const qty={};
 for(const p of o.parts)qty[p.id]=(qty[p.id]||0)+p.amount;
 const keys=Object.keys(needs),missing=keys.filter(k=>!qty[k]);
 const accuracy=keys.reduce((t,k)=>t+Math.min((qty[k]||0)/needs[k],needs[k]/(qty[k]||1)),0)/keys.length;
 const wrong=Object.keys(qty).filter(k=>!needs[k]).length;
 const ready=kind!=='pizza'||o.baked>=.7&&o.baked<=1.25;
 const stars=Math.max(1,Math.min(5,Math.round(accuracy*3+(ready?.9:0)+(size===o.size?.65:0)+(style===o.style?.45:0)-wrong*.6)));
 const good=!missing.length&&ready&&stars>=3;
 return {stars,coins:good?stars*38:0,note:missing.length?'Thiếu '+ingredient[missing[0]]:!ready?o.baked>1.25?'Hơi cháy rồi!':'Đế còn sống':wrong?'Khác vị đã gọi':stars===5?'Vừa miệng lắm!':'Chỉnh lại định lượng nhé!'}
}
function validLayout(a){
 if(!Array.isArray(a)||a.length!==72||a.some(k=>k!=='.'&&!Object.hasOwn(furniture,k))||!a.includes('table')||a.filter(q=>q==='table').length>8||a[40]!=='.')return false;
 const reached=new Set([40]);
 for(const i of reached)for(const j of [i-9,i+9,i-1,i+1])if(a[j]==='.'&&Math.abs(j%9-i%9)<=1)reached.add(j);
 return a.every((k,i)=>k==='.'?reached.has(i):k==='plant'||[i-9,i+9,i-1,i+1].some(j=>reached.has(j)&&Math.abs(j%9-i%9)<=1))
}
export function dishRadius(o){
 if(o.kind==='cup')return [.115,.126,.104][o.style]||.115;
 if(o.kind==='pizza'||o.kind==='cake')return (o.size||30)/100;
 return .072
}
export function carried(state,seat){return state.items.find(o=>o.by===seat)}
export function operate(s,seat,c,now){
 const held=carried(s,seat),id=c.id,o=s.items.find(a=>a.id===id&&a.by==null);
 const erase=obj=>s.items.splice(s.items.indexOf(obj),1);
 const between=(n,a,b)=>Math.max(a,Math.min(b,Number(n)||0));
 const point={x:+between(c.x,-5.53,5.53).toFixed(3),z:+between(c.z,-4.9,4.9).toFixed(3)};
 const error=msg=>({error:msg});
 const table=s.tables.find(t=>t.i===c.i&&now>=t.arrive);
 switch(c.type){
  case 'layout': {
   if(!validLayout(c.layout))return error('Giữ lối đi thông suốt, 1–8 bàn ăn và ô xuất phát trống.');
   if(s.tables.some(t=>t.rating&&c.layout[t.i]!=='table'))return error('Chờ khách ăn xong và nhặt vàng trước khi dời bàn.');
   if(s.items.some(o=>o.by==null&&c.layout[cell(o.x,o.z)]!==s.layout[cell(o.x,o.z)]))return error('Nhặt món trên ô cần dời trước.');
   s.layout=c.layout.slice();
   s.tables=s.layout.flatMap((k,i)=>k!=='table'?[]:[s.tables.find(t=>t.i===i)||{i,order:i%specials.length,arrive:now}]);
   return {}
  }
  case 'create':{
   if(held)return error('Hãy đặt đồ đang cầm xuống trước.');
   if(s.items.length>=64)return error('Bàn bếp đã đầy. Dọn bớt món nhé.');
   const kind=c.kind;
   if(!['cup','cake','pizza','part'].includes(kind))return error('Vật không hợp lệ.');
   if(kind==='part'&&!Object.hasOwn(ingredient,c.key))return error('Nguyên liệu không có sẵn.');
   const parts=kind==='part'?[{id:c.key,x:0,z:0,amount:Math.round(between(c.amount,1,drinks.includes(c.key)?900:120))}]:[];
   s.items.push({id:s.next++,kind,style:Math.floor(between(c.style,0,2)),size:Math.round(kind==='cup'?between(c.size,350,900):between(c.size,18,42)),color:Math.round(between(c.color,0,16777215)),parts,baked:0,by:seat,...point});return {}
  }
  case 'take':
   if(held||!o)return error('Vật này đã được nhặt.');
   if(o.kind==='spill'){erase(o);return {note:'Đã lau sạch.'}}
   o.by=seat;return {};
  case 'trash':
   if(!held)return error('Tay đang trống.');
   erase(held);return {};
  case 'place':
   if(!held)return error('Chọn món hoặc nguyên liệu trước.');
   {
    const i=cell(point.x,point.z),k=s.layout[i];
    if(k==='plant'||rackKeys.includes(k)||k==='oven')return error('Hãy đặt lên bàn trống.');
    if(k!=='.'){
     const r=dishRadius(held),mid=center(i),side=facing(s.layout,i);
     const room=(axis,dir)=>between(point[axis]-mid[axis],r-.52+Math.max(0,dir)*.20,.52-r+Math.min(0,dir)*.20);
     const counter=Object.hasOwn(counters,k);
     for(const axis of ['x','z'])point[axis]=mid[axis]+room(axis,counter?side[axis]:0);
    }
    if(s.items.some(a=>a.by==null&&a.kind!=='spill'&&Math.hypot(point.x-a.x,point.z-a.z)<dishRadius(held)+dishRadius(a)))return error('Chỗ này đã có món.');
    Object.assign(held,point,{by:null});return {}
   }
  case 'add':{
   if(!held||held.id!==id||!Object.hasOwn(vessels,held.kind))return error('Cầm đúng ly hoặc bánh trước.');
   if(held.lid)return error('Mở nắp ly trước khi thêm nguyên liệu.');
   if(!Object.hasOwn(ingredient,c.key)||!Number.isInteger(c.amount)||c.amount<1||c.amount>(drinks.includes(c.key)?900:120))return error('Kiểm tra lại nguyên liệu và lượng lấy.');
   if(held.parts.length>=48)return error('Món đã đầy.');
   const left=held.size-held.parts.reduce((total,p)=>total+p.amount,0);
   if(held.kind==='cup'&&c.amount>left)return error('Ly chỉ còn chỗ cho '+Math.max(0,left)+' ml.');
   const angle=held.parts.length*2.39996,r=held.kind==='cup'?0:dishRadius(held)*.51;
   held.parts.push({id:c.key,amount:c.amount,x:Math.sin(angle)*r,z:Math.cos(angle)*r});
   return {note:'Đã thêm '+ingredient[c.key]}
  }
  case 'apply':{
   if(!held||held.kind!=='part')return error('Hãy cầm một nguyên liệu.');
   const part=held.parts[0],pour=drinks.includes(part.id);
   let amount=pour?Math.min(part.amount,Math.max(1,Math.round(c.amount||part.amount))):part.amount;
   if(!Number.isFinite(amount))return error('Lượng chưa đúng.');
   let spill=amount,intoDish=false,dx=0,dz=0;
   if(o&&['cup','pizza','cake'].includes(o.kind)&&!o.lid&&o.parts.length<48){
    dx=point.x-o.x;dz=point.z-o.z;
    if(Math.hypot(dx,dz)<=dishRadius(o)){
     intoDish=true;
     spill=o.kind==='cup'?Math.max(0,amount+o.parts.reduce((t,a)=>t+a.amount,0)-o.size):0
    }
   }
   const willErase=part.amount===amount;
   if(spill&&s.items.length-(willErase?1:0)>=64)return error('Dọn bớt đồ trên sàn nhé.');
   part.amount-=amount;
   if(!part.amount)erase(held);
   if(intoDish){
    if(amount>spill)o.parts.push({id:part.id,amount:amount-spill,x:dx,z:dz});
    if(spill)point.x=between(point.x+.19,-5.5,5.5)
   }
   if(spill){
    s.items.push({id:s.next++,kind:pour?'spill':'part',parts:[{id:part.id,amount:spill,x:0,z:0}],...point,by:null})
   }
   return spill?{note:pour?'Đã đổ ra ngoài '+spill+' ml. Chạm để lau.':'Nguyên liệu rơi ra ngoài.'}:{}
  }
  case 'mix':case 'lid':case 'cut':case 'bake':{
   const dish=held||o;
   if(!dish||!['pizza','cake','cup'].includes(dish.kind))return error('Nhìn vào món cần chỉnh.');
   if((c.type==='mix'||c.type==='lid')!==(dish.kind==='cup')||c.type==='bake'&&dish.kind!=='pizza')
    return error('Dụng cụ không phù hợp với món.');
   if(c.type==='mix'&&dish.lid)return error('Mở nắp ly trước khi khuấy.');
   if(c.type==='mix')dish.mixed=!dish.mixed;
   if(c.type==='lid')dish.lid=!dish.lid;
   if(c.type==='cut')dish.cut=!dish.cut;
   if(c.type==='bake')dish.baked=Math.min(1.5,dish.baked+.25);
   return {}
  }
  case 'serve':{
   if(!held||!vessels[held.kind]||!held.parts.length)return error('Cầm món đã làm để giao.');
   if(s.mode==='free'){erase(held);return {finished:held}}
   if(!table||table.rating)return error('Chọn bàn đang chờ món.');
   table.rating=judge(held,table.order);table.meal=held;table.until=now+6000;erase(held);
   return {note:'Khách bàn '+(s.tables.indexOf(table)+1)+' đang ăn…'}
  }
  case 'collect':{
   if(!table?.rating||table.until>now)return error('Khách chưa ăn xong.');
   const result={...table.rating,finished:table.meal};
   table.arrive=now+5500;table.order=(table.order+5)%specials.length;
   delete table.rating;delete table.meal;delete table.until;
   return result
  }
 }
 return error('Thao tác không hợp lệ.')
}


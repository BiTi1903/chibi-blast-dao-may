// Kitchen progress uses the same local profile, PvP stats and mission counters as the arena.
export const rewards=[
 {wins:1,pizza:'shrimp',tea:'mango',label:'Thắng 1 trận bắn súng'},
 {wins:3,pizza:'goldstar',tea:'stars',label:'Thắng 3 trận bắn súng'},
 {wins:5,pizza:'rainbow',tea:'galaxy',label:'Thắng 5 trận bắn súng'},
 {duel:true,pizza:'crown',tea:'crystal',label:'Thắng 1 trận PvP cùng bạn bè'},
 {kills:5,pizza:'truffle',tea:'matchaGold',label:'Hạ 5 đối thủ PvP'},
 {missions:2,pizza:'bacon',tea:'cheeseFoam',label:'Hoàn thành 2 nhiệm vụ'}
];

export const foods={
 charcoal:'Than tre',green:'Rau bina',chili:'Sốt cay',bbq:'Sốt BBQ',curry:'Cà ri',truffle:'Sốt nấm Truffle',
 chicken:'Gà nướng',beef:'Bò viên',fish:'Cá hồi',squid:'Mực ống',egg:'Trứng',bacon:'Thịt xông khói',
 broccoli:'Bông cải',cherry:'Cà chua bi',carrot:'Cà rốt',heart:'Trái tim',flower:'Hoa nhỏ',bow:'Nơ hồng',bear:'Gấu con',sun:'Mặt trời',cat:'Mèo con',cloud:'Mây trắng',
 honey:'Trà mật ong',blue:'Trà việt quất',melon:'Trà dưa lưới',coffee:'Cà phê sữa',coconut:'Dừa tươi',grape:'Nước ép nho',lychee:'Trà vải',
 browntea:'Trà sữa đường đen',matchaBean:'Matcha đậu đỏ',matchaGold:'Matcha hoàng kim',
 bacxiu:'Bạc xỉu',latte:'Latte caramel',mocha:'Mocha sô-cô-la',
 orange:'Nước ép cam',watermelon:'Nước ép dưa hấu',mangoJuice:'Nước ép xoài',
 classic:'Đế truyền thống',thin:'Đế mỏng giòn',stuffed:'Viền phô mai',rainbow:'Đế cầu vồng',
 tomato:'Sốt cà chua',pesto:'Sốt húng quế',white:'Sốt kem tỏi',
 pepperoni:'Xúc xích',mushroom:'Nấm',basil:'Húng quế',pepper:'Ớt chuông',pineapple:'Dứa',olive:'Ô liu',corn:'Bắp ngọt',onion:'Hành tím',ham:'Thịt nguội',shrimp:'Tôm sú',goldstar:'Phô mai sao',crown:'Vương miện',
 black:'Trà sữa truyền thống',berry:'Trà sữa dâu',matcha:'Matcha Uji',taro:'Trà sữa khoai môn',cocoa:'Sô-cô-la',peach:'Trà đào cam sả',galaxy:'Trà ngân hà',
 pearl:'Trân châu đen',jelly:'Thạch dừa',pudding:'Bánh flan',cream:'Kem tươi',cheeseFoam:'Kem phô mai',berrybits:'Dâu cắt lát',oreo:'Vụn bánh Oreo',redbean:'Đậu đỏ',mint:'Lá bạc hà',caramel:'Sốt caramen',mango:'Hạt xoài nổ',stars:'Thạch sao',crystal:'Ngọc pha lê'
};

export const drinkCategories=[
 {id:'milktea',name:'Trà sữa',items:['black','browntea','taro','cocoa','berry','galaxy']},
 {id:'matcha',name:'Matcha',items:['matcha','matchaBean','matchaGold']},
 {id:'coffee',name:'Cà phê',items:['coffee','bacxiu','latte','mocha']},
 {id:'fruit',name:'Trà trái cây',items:['peach','lychee','melon','blue','honey','coconut']},
 {id:'juice',name:'Nước ép',items:['orange','watermelon','mangoJuice','grape']}
];

export const cupSizes=['S','M','L','XL'];
export const cupShapes=['Cổ điển','Bầu béo','Ly cao','Tai mèo','Thủy tinh'];
export const lidStyles=['Nắp cầu','Nắp phẳng','Nắp gấu'];
export const foamStyles=['Không','Kem tươi','Kem phô mai','Kem matcha','Bột ca cao'];
export const pizzaSizes=['Nhỏ 20cm','Vừa 28cm','Lớn 35cm'];
export const pizzaCuts=[4,6,8];

export const bases=['classic','thin','stuffed','green','charcoal','rainbow'];
export const sauces=['tomato','pesto','white','bbq','chili','curry','truffle'];
export const flavors=drinkCategories.flatMap(c=>c.items);
export const meat=['pepperoni','ham','bacon','chicken','beef','fish','squid','egg','shrimp'];
export const decor=['heart','flower','bear','cat','bow','sun','cloud','goldstar','crown'];
export const pizzaTops=['pepperoni','mushroom','basil','pepper','pineapple','olive','corn','onion','cherry','broccoli',...meat.filter(k=>k!=='shrimp'&&k!=='pepperoni'),...decor.slice(0,7)];
export const teaTops=['pearl','jelly','pudding','cream','cheeseFoam','berrybits','oreo','redbean','mint','caramel'];

export const rewardFor=k=>rewards.find(r=>r.pizza===k||r.tea===k);
export const earned=(r,p)=>{
 if(!r)return true;
 if(r.duel)return (p?.duelWins||0)>0;
 if(r.kills)return (p?.kills||0)>=r.kills;
 if(r.missions)return (p?.missionsDone||0)>=r.missions;
 return (p?.wins||0)>=(r.wins||0);
};

export function bakeLevel(cookTime=10, ovenTemp=210){
 const heat=(cookTime||10)*((ovenTemp||210)/210);
 if(heat<6.5)return {level:0,label:'Chưa chín tới (mềm)'};
 if(heat<10.5)return {level:0,label:'Nướng mềm béo'};
 if(heat<14.5)return {level:1,label:'Vàng thơm chuẩn vị'};
 if(heat<18.5)return {level:2,label:'Giòn rụm cạnh vàng'};
 return {level:3,label:'Cháy xém đậm vị!'};
}

export function matchReward(profile,sorted,self,online){
 const top=sorted[0],win=top.id===self.id&&self.k>0&&!sorted.slice(1).some(p=>p.k===self.k&&p.d===self.d);
 const before=rewards.map(r=>earned(r,profile));
 if(win){
  profile.wins=(profile.wins||0)+1;
  if(online)profile.duelWins=(profile.duelWins||0)+1;
 }
 const newly=[];
 rewards.forEach((r,i)=>{if(!before[i]&&earned(r,profile))newly.push(r)});
 return {win,newly};
}

export const fresh=kind=>kind==='pizza'?
 {kind,base:'classic',sauce:'tomato',pieces:[],lines:[],cheese:0,bake:1,cookTime:10,ovenTemp:210,size:1,cuts:2}:
 {kind,category:'milktea',flavor:'black',tea:0,milk:45,extras:[],amount:{},sugar:50,ice:50,straw:0,pattern:0,sticker:'',label:'',syrup:0,foam:0,strawKind:0,stickers:[],cupSize:1,cupShape:0,lid:0};

export const active=(dish,key)=>dish.kind==='pizza'?dish.base===key||dish.sauce===key||dish.pieces.some(p=>p.k===key):dish.flavor===key||dish.extras.includes(key);
export const copyDish=d=>JSON.parse(JSON.stringify(d));
export function put(d,k,x,y){
 if(d.kind!=='pizza'||Math.hypot(x,y)>232||d.pieces.length>=110)return false;
 d.pieces.push({k,x:Math.round(x),y:Math.round(y),a:Math.round((x*7+y*11)%360)});
 return true;
}
export function sprinkle(d,key){
 const size=({pepperoni:9,mushroom:6,basil:7,olive:9,corn:15,onion:6,pineapple:6,ham:7,shrimp:6,goldstar:7,crown:5})[key]||6;
 const seed=d.pieces.length*17.7+1;
 for(let i=0;i<size;i++){
  let place,score=-Infinity;
  for(let j=0;j<16;j++){
   const rad=210*Math.sqrt(((i*9+j*7+3)%31+1)/32);
   const a=seed+i*2.4+j*.87;
   const x=rad*Math.cos(a),y=rad*Math.sin(a);
   const nearest=d.pieces.reduce((v,p)=>Math.min(v,Math.hypot(p.x-x,p.y-y)*(p.k===key ? .74 : 1)),400);
   if(nearest>score){place=[x,y];score=nearest}
  }
  put(d,key,...place);
 }
}
export function change(d,key,profile){
 if(!foods[key]||!earned(rewardFor(key),profile))return false;
 if(d.kind==='pizza'){
  if(bases.includes(key))d.base=key;
  else if(sauces.includes(key))d.sauce=key;
  else if(pizzaTops.includes(key)||['shrimp','goldstar','crown'].includes(key)){
   if(active(d,key))d.pieces=d.pieces.filter(p=>p.k!==key);
   else sprinkle(d,key);
  }else return false;
 }else if(flavors.includes(key)){
  d.flavor=key;
  const cat=drinkCategories.find(c=>c.items.includes(key));
  if(cat)d.category=cat.id;
 }else if(teaTops.includes(key)||['mango','stars','crystal'].includes(key)){
  if(active(d,key))d.extras=d.extras.filter(k=>k!==key);else d.extras.push(key);
 }else return false;
 return true;
}

export const recipes=[
 ['Pizza xúc xích','pizza','pepperoni','basil','mushroom'],
 ['Pizza Hawaii','pizza','stuffed','ham','pineapple','corn'],
 ['Pizza vườn xanh','pizza','thin','pesto','mushroom','olive','pepper','onion'],
 ['Pizza sốt kem','pizza','white','stuffed','ham','mushroom','basil'],
 ['Trà sữa dâu','tea','berry','pearl','cream','berrybits'],
 ['Hồng trà đường đen','tea','browntea','pearl','caramel'],
 ['Matcha đậu đỏ','tea','matchaBean','redbean','cream','mint'],
 ['Khoai môn thạch dừa','tea','taro','jelly','pudding'],
 ['Pizza biển xanh','pizza','green','white','fish','squid','broccoli'],
 ['Pizza trái tim','pizza','charcoal','heart','corn','flower','bow'],
 ['Cà phê bánh quy','tea','coffee','oreo','cream'],
 ['Nước ép cam mật ong','tea','orange','mint','jelly']
];

export function sample(i){
 const [,kind,...ingredients]=recipes[i],d=fresh(kind);
 if(kind==='pizza')d.cheese=75;
 ingredients.forEach(k=>change(d,k,{wins:99,kills:99,missionsDone:99,duelWins:99}));
 return d;
}

export function surprise(kind,p){
 const d=fresh(kind),pick=a=>a[Math.floor(Math.random()*a.length)],allowed=a=>a.filter(k=>earned(rewardFor(k),p));
 const pool=kind==='pizza'?[...pizzaTops,'shrimp','goldstar','crown']:[...teaTops,'mango','stars','crystal'];
 if(kind==='pizza'){
  d.base=pick(allowed(bases));d.sauce=pick(allowed(sauces));d.cheese=pick([40,60,80,100]);
  d.cookTime=pick([8,10,12,15]);d.ovenTemp=pick([190,210,230]);d.size=pick([0,1,2]);
 }else{
  d.flavor=pick(allowed(flavors));
  const cat=drinkCategories.find(c=>c.items.includes(d.flavor));
  if(cat)d.category=cat.id;
  d.ice=pick([0,25,50,75,100]);d.sugar=pick([0,25,50,75,100]);
  d.cupSize=pick([0,1,2,3]);d.cupShape=pick([0,1,2,3,4]);d.foam=pick([0,1,2,3]);
 }
 const n=2+Math.floor(Math.random()*3);
 for(let i=0;i<n;i++){
  const choices=allowed(pool).filter(k=>!active(d,k));
  if(choices.length)change(d,pick(choices),p);
 }
 return d;
}

export function dishTitle(d){
 if(d.kind==='tea'){
  const base=foods[d.flavor]||'Đồ uống tự pha';
  const sz=cupSizes[d.cupSize??1];
  return base+(sz?' ('+sz+')':'');
 }
 if(d.base==='rainbow')return 'Pizza cầu vồng';
 const key=d.pieces.find(p=>rewardFor(p.k))?.k||d.pieces[0]?.k;
 return 'Pizza '+(key?foods[key]:foods[d.sauce]).toLowerCase();
}

export function makeMotif(i,ink,width){
 const tau=2*Math.PI;
 const patterns=[];
 const line=()=>{const l={ink,w:width,pts:[]};patterns.push(l);return (x,y)=>l.pts.push([Math.round(x),Math.round(y)])};
 if(i===0){const add=line();for(let a=0;a<=tau+.04;a+=.04)add(194*Math.sin(a)**3,-11*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))-20)}
 if(i===1){const add=line();for(let a=0;a<tau*3;a+=.055)add(11*a*Math.cos(a),11*a*Math.sin(a))}
 if(i===2)for(let u=-150;u<=150;u+=75){const v=Math.sqrt(213**2-u*u),x=line(),y=line();x(u,-v);x(u,v);y(-v,u);y(v,u)}
 if(i===3)for(let u=-126;u<=126;u+=84){const add=line();for(let x=-155;x<=155;x+=3)add(x,u+22*Math.sin(x/18))}
 return patterns;
}

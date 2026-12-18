// Kitchen progress uses the same local profile and win counters as the arena.
export const rewards=[
 {tasks:1,wins:1,pizza:'shrimp',tea:'mango',label:'1 nhiệm vụ hoặc thắng 1 trận'},
 {tasks:2,wins:3,pizza:'goldstar',tea:'stars',label:'2 nhiệm vụ hoặc thắng 3 trận'},
 {tasks:3,wins:5,pizza:'rainbow',tea:'galaxy',label:'3 nhiệm vụ hoặc thắng 5 trận'},
 {tasks:4,duel:true,pizza:'crown',tea:'crystal',label:'4 nhiệm vụ hoặc thắng 1 trận với bạn bè'}
];
export const foods={
 charcoal:'Than tre',green:'Rau bina',chili:'Sốt cay',bbq:'Sốt BBQ',curry:'Cà ri',
 chicken:'Gà nướng',beef:'Bò viên',fish:'Cá hồi',squid:'Mực ống',egg:'Trứng',bacon:'Thịt xông khói',
 broccoli:'Bông cải',cherry:'Cà chua bi',carrot:'Cà rốt',heart:'Trái tim',flower:'Hoa nhỏ',bow:'Nơ hồng',bear:'Gấu con',sun:'Mặt trời',cat:'Mèo con',cloud:'Mây trắng',
 honey:'Mật ong',blue:'Việt quất',melon:'Dưa lưới',coffee:'Cà phê',coconut:'Dừa',grape:'Nho tím',lychee:'Vải thiều',
 classic:'Đế truyền thống',thin:'Đế mỏng',stuffed:'Viền phô mai',rainbow:'Đế cầu vồng',
 tomato:'Sốt cà chua',pesto:'Sốt húng quế',white:'Sốt kem',
 pepperoni:'Xúc xích',mushroom:'Nấm',basil:'Húng quế',pepper:'Ớt chuông',pineapple:'Dứa',olive:'Ô liu',corn:'Bắp ngọt',onion:'Hành tím',ham:'Thịt nguội',shrimp:'Tôm sú',goldstar:'Phô mai sao',crown:'Vương miện',
 black:'Truyền thống',berry:'Dâu tây',matcha:'Matcha',taro:'Khoai môn',cocoa:'Ca cao',peach:'Đào',galaxy:'Trà ngân hà',
 pearl:'Trân châu',jelly:'Thạch dừa',pudding:'Bánh flan',cream:'Kem sữa',berrybits:'Dâu cắt lát',oreo:'Vụn bánh',redbean:'Đậu đỏ',mint:'Bạc hà',caramel:'Caramen',mango:'Hạt xoài nổ',stars:'Thạch sao',crystal:'Ngọc pha lê'
};
export const bases=['classic','thin','stuffed','green','charcoal','rainbow'],sauces=['tomato','pesto','white','bbq','chili','curry'],flavors=['black','berry','matcha','taro','cocoa','peach','blue','melon','coffee','coconut','honey','galaxy'];
export const meat=['pepperoni','ham','bacon','chicken','beef','fish','squid','egg','shrimp'];
export const decor=['heart','flower','bear','cat','bow','sun','cloud','goldstar','crown'];
export const pizzaTops=['pepperoni','mushroom','basil','pepper','pineapple','olive','corn','onion','cherry','broccoli',...meat.filter(k=>k!=='shrimp'&&k!=='pepperoni'),...decor.slice(0,7)];
export const teaTops=['pearl','jelly','pudding','cream','berrybits','oreo','redbean','mint','caramel'];
export const rewardFor=k=>rewards.find(r=>r.pizza===k||r.tea===k);
export const earned=(r,p)=>!r||(p.tasksDone||0)>=r.tasks||(r.duel?p.duelWins>0:p.wins>=r.wins);
export function matchReward(profile,sorted,self,online){
 const top=sorted[0],win=top.id===self.id&&self.k>0&&!sorted.slice(1).some(p=>p.k===self.k&&p.d===self.d);
 const newly=[];
 if(win){
  const before=rewards.map(r=>earned(r,profile));
  profile.wins++;
  if(online)profile.duelWins=(profile.duelWins||0)+1;
  rewards.forEach((r,i)=>{if(!before[i]&&earned(r,profile))newly.push(r)})
 }
 return {win,newly}
}
export const fresh=kind=>kind==='pizza'?{kind,base:'classic',sauce:'tomato',pieces:[],lines:[],cheese:80,bake:1}:{kind,flavor:'black',tea:0,milk:55,extras:[],amount:{},sugar:50,ice:50,straw:0,pattern:0,sticker:'',label:'',syrup:0,foam:0,strawKind:0,stickers:[]};
export const active=(dish,key)=>dish.kind==='pizza'?dish.base===key||dish.sauce===key||dish.pieces.some(p=>p.k===key):dish.flavor===key||dish.extras.includes(key);
export const copyDish=d=>JSON.parse(JSON.stringify(d));
export function put(d,k,x,y){
 if(d.kind!=='pizza'||Math.hypot(x,y)>232||d.pieces.length>=110)return false;
 d.pieces.push({k,x:Math.round(x),y:Math.round(y),a:Math.round((x*7+y*11)%360)});
 return true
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
  put(d,key,...place)
 }
}
export function change(d,key,profile){
 if(!foods[key]||!earned(rewardFor(key),profile))return false;
 if(d.kind==='pizza'){
  if(bases.includes(key))d.base=key;
  else if(sauces.includes(key))d.sauce=key;
  else if(pizzaTops.includes(key)||['shrimp','goldstar','crown'].includes(key)){
   if(active(d,key))d.pieces=d.pieces.filter(p=>p.k!==key);
   else sprinkle(d,key)
  }else return false
 }else if(flavors.includes(key))d.flavor=key;
 else if(teaTops.includes(key)||['mango','stars','crystal'].includes(key)){
  if(active(d,key))d.extras=d.extras.filter(k=>k!==key);else d.extras.push(key)
 }else return false;
 return true
}
export const recipes=[
 ['Pizza xúc xích','pizza','pepperoni','basil','mushroom'],
 ['Pizza Hawaii','pizza','stuffed','ham','pineapple','corn'],
 ['Pizza vườn xanh','pizza','thin','pesto','mushroom','olive','pepper','onion'],
 ['Pizza sốt kem','pizza','white','stuffed','ham','mushroom','basil'],
 ['Trà sữa dâu','tea','berry','pearl','cream','berrybits'],
 ['Hồng trà đường đen','tea','black','pearl','caramel'],
 ['Matcha đậu đỏ','tea','matcha','redbean','cream','mint'],
 ['Khoai môn thạch dừa','tea','taro','jelly','pudding'],
 ['Pizza biển xanh','pizza','green','white','fish','squid','broccoli'],
 ['Pizza trái tim','pizza','charcoal','heart','corn','flower','bow'],
 ['Cà phê bánh quy','tea','coffee','oreo','cream'],
 ['Dưa lưới bạc hà','tea','melon','mint','jelly']
];
export function sample(i){
 const [,kind,...ingredients]=recipes[i],d=fresh(kind);
 ingredients.forEach(k=>change(d,k,{}));return d
}
export function surprise(kind,p){
 const d=fresh(kind),pick=a=>a[Math.floor(Math.random()*a.length)],allowed=a=>a.filter(k=>earned(rewardFor(k),p));
 const pool=kind==='pizza'?[...pizzaTops,'shrimp','goldstar','crown']:[...teaTops,'mango','stars','crystal'];
 if(kind==='pizza'){d.base=pick(allowed(bases));d.sauce=pick(sauces)}
 else {d.flavor=pick(allowed(flavors));d.ice=pick([0,25,50,75,100]);d.sugar=pick([0,25,50,75,100])}
 const n=2+Math.floor(Math.random()*3);
 for(let i=0;i<n;i++)change(d,pick(allowed(pool).filter(k=>!active(d,k))),p);
 return d
}
export function dishTitle(d){
 if(d.kind==='tea')return d.flavor==='galaxy'?foods.galaxy:'Trà sữa '+foods[d.flavor].toLowerCase();
 if(d.base==='rainbow')return 'Pizza cầu vồng';
 const key=d.pieces.find(p=>rewardFor(p.k))?.k||d.pieces[0]?.k;
 return 'Pizza '+(key?foods[key]:foods[d.sauce]).toLowerCase()
}


export function makeMotif(i,ink,width){
  const tau=2*Math.PI;
  const patterns=[];
  const line=()=>{const l={ink,w:width,pts:[]};patterns.push(l);return (x,y)=>l.pts.push([Math.round(x),Math.round(y)])};
  if(i===0){const add=line();for(let a=0;a<=tau+.04;a+=.04)add(194*Math.sin(a)**3,-11*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))-20)}
  if(i===1){const add=line();for(let a=0;a<tau*3;a+=.055)add(11*a*Math.cos(a),11*a*Math.sin(a))}
  if(i===2)for(let u=-150;u<=150;u+=75){const v=Math.sqrt(213**2-u*u),x=line(),y=line();x(u,-v);x(u,v);y(-v,u);y(v,u)}
  if(i===3)for(let u=-126;u<=126;u+=84){const add=line();for(let x=-155;x<=155;x+=3)add(x,u+22*Math.sin(x/18))}
  return patterns
}

export const bloomMaps=[
 ['Đảo Dừa',15,13,'#167a7c','#ffdf9b','#f7ce85','#568373','#73d873','#ff9561'],
 ['Vườn Đào',17,13,'#a96682','#fff0c5','#ffdaba','#967e98','#ff91af','#ffe26d'],
 ['Hồ Băng',17,15,'#34609d','#d5faff','#b6ecfa','#598ccd','#65e4e3','#bba4ff'],
 ['Đồi Nấm',15,15,'#41714a','#dbeea0','#c5e385','#567264','#ff785d','#fff1ca'],
 ['Đêm Đèn Lồng',19,13,'#382756','#9880bc','#8971a8','#574480','#fb906a','#ffee85'],
 ['Thung Lũng Sao',19,15,'#1b485e','#79cebe','#67beae','#316181','#b696ed','#ffdb72'],
 ['Rừng Trúc',17,15,'#125655','#aadc9a','#93d4a9','#377654','#368556','#ffe994'],
 ['Suối Kẹo',19,13,'#a24b72','#ffc2d4','#ffcddf','#ae5782','#e065ba','#fff8aa'],
 ['Cổng Mây',19,15,'#4369ae','#d6edff','#bdd7ff','#6671c8','#9976eb','#ffedda'],
 ['Núi Lửa',17,15,'#762e43','#ffa672','#eb8860','#643651','#f75241','#ffd45a'],
 ['Mỏ Pha Lê',19,17,'#45296a','#cea9ee','#bc94e2','#7246a8','#5f7eef','#8dfafc'],
 ['Vịnh San Hô',21,15,'#065179','#64cace','#6bdcd7','#2a7796','#ff8274','#ffecb5'],
 ['Đền Cát',19,15,'#86522b','#f8cf85','#f4bf79','#ac6332','#469372','#f6f39e'],
 ['Rừng Đom Đóm',19,17,'#073b56','#5da9a0','#59a096','#2c6559','#4f8044','#e2ff65'],
 ['Phố Neon',21,15,'#251a59','#a697da','#9482c8','#4f3887','#e34bc2','#51fcef'],
 ['Lâu Đài Tuyết',19,17,'#255189','#c7f4ef','#a7dae9','#4c81b0','#7d89cf','#ffffff'],
 ['Đảo Kho Báu',21,17,'#186b64','#f0c982','#ffc885','#b4783c','#43ab57','#ffbc37'],
 ['Vũ Trụ Tím',21,17,'#2e1b50','#9589cb','#a696db','#523687','#8d44dc','#ffc8f9']
];
export const groups=['Vườn hoa','Kỳ quan','Mạo hiểm'];
export const newSeed=()=>1+Math.floor(Math.random()*2147483646);
export const CRATE=6,ICE=7,CRACK=8,MUD=9,FULL=10,SHIELD=11,RUSH=12,CLOAK=13,HEART=14,MAGNET=15,PIERCE=16;
export const bonus=k=>k>=3&&k<=5||k>=FULL&&k<=PIERCE;
const soft=k=>k===2||k>=CRATE&&k<=CRACK;
const rand=(seed,i)=>{
 let x=(seed+Math.imul(i+31,0x9e3779b1))|0;
 x=Math.imul(x^(x>>>16),0x7feb352d);
 x=Math.imul(x^(x>>>15),0x846ca68b);
 return (x^(x>>>16))>>>0
};
// Rows/columns of free passages connect every cluster of permanent walls.
// Random gaps, barriers and drops use the same seed for preview, host and guests.
function post(kind,x,y){
 switch(kind){
  case 0:return x%2&&y%2;
  case 1:return x%3===1&&y%3!==0;
  case 2:return y%3===1&&x%3!==0;
  case 3:return x%3&&y%3&&(x+y)%2;
  case 4:return x%4===2&&y%5!==0||x%4===1&&y%5===2;
  case 5:return x%4&&y%4&&(x%4===2||y%4===2);
  case 6:return x%5&&y%5&&x%5===y%5;
  case 7:return y%4===1&&x%5!==0||x%5===3&&y%4===2;
  default:return x%4&&y%4&&(x%4===1||y%4===3)
 }
}
export function bloomWorld(map,members,seed=newSeed()){
 const [,w,h]=bloomMaps[map];
 const ox=seed%5,oy=(seed>>>4)%5;
 const tiles=Array.from({length:w*h},(_,i)=>{
  const x=i%w,y=Math.floor(i/w);
  if(Math.min(x,w-1-x)+Math.min(y,h-1-y)<=3)return 0;
  const n=rand(seed,i);
  if(x&&y&&x<w-1&&y<h-1&&post(map%9,x+ox,y+oy)&&(map%9===5||n%10!==0))return 1;
  const lane=map<6?x===Math.floor(w/2)||y===Math.floor(h/2):
   map<12?(x+2*y+ox)%8===0:(x+y*3+oy)%11===0;
  if((n>>>8)%100<(lane?22:map<6?73:map<12?75:80)){
   const r=(n>>>16)%100;
   return r<26?CRATE:r<(map===2||map===15?58:map>=12?48:37)?ICE:2
  }
  return (n>>>24)%10<(map<6?1:2)?MUD:0
 });
 const p=members.map(({id,bot})=>({id,bot:!!bot,cell:[0,w*h-1,w-1,w*(h-1)][id],hp:2,range:2,cap:1,speed:0,move:0,safe:0,seq:0,full:0,shield:0,rush:0,cloak:0,magnet:0,pierce:0}));
 return {boom:map+1,seed,w,h,tiles,p,bombs:[],flames:[],time:150000,winner:null}
}
function next(g,i,d){
 const j=i+d;
 return j<0||j>=g.tiles.length||Math.abs(i%g.w-j%g.w)>1?-1:j
}
const directions=g=>[1,-1,g.w,-g.w];
export function blast(g,b){
 const cells=[b.cell];
 for(const d of directions(g)){
  let i=b.cell;
  for(let step=0;step<b.range;step++){
   i=next(g,i,d);
   if(i<0||g.tiles[i]===1)break;
   cells.push(i);
   if(!b.pierce&&soft(g.tiles[i])||g.bombs.some(q=>q.cell===i))break
  }
 }
 return cells
}
const open=(g,i)=>i>=0&&g.tiles[i]!==1&&!soft(g.tiles[i])&&!g.bombs.some(b=>b.cell===i);
function robot(g,p){
 const danger=new Set(g.flames.map(q=>q.cell));
 for(const b of g.bombs)for(const i of blast(g,b))danger.add(i);
 const unsafe=danger.has(p.cell),dirs=directions(g);
 const plan=[{i:p.cell,step:0}],seen=new Set([p.cell]);
 const foes=g.p.filter(q=>q!==p&&q.hp&&!q.cloak);
 const near=i=>foes.some(q=>q.cell===i);
 // Walk to the nearest refuge, bonus or wall that opens a new route.
 for(const {i,step} of plan){
  if(!danger.has(i)){
   if(unsafe||bonus(g.tiles[i])||near(i)||dirs.some(d=>near(next(g,i,d))||soft(g.tiles[next(g,i,d)]))){
    if(step)return step;
    if(!unsafe&&!p.move&&open(g,i))p.seq++;
    return 0
   }
  }
  for(const d of dirs){
   const j=next(g,i,d);
   if(seen.has(j)||!open(g,j)||!unsafe&&danger.has(j))continue;
   seen.add(j);plan.push({i:j,step:step||d})
  }
 }
 return 0
}
function take(g,p,i){
 const item=g.tiles[i];
 if(!bonus(item))return;
 g.tiles[i]=0;
 switch(item){
  case 3:p.range=Math.min(7,p.range+1);break;
  case 4:p.cap=Math.min(4,p.cap+1);break;
  case 5:p.speed=Math.min(3,p.speed+1);break;
  case FULL:p.full=1;break;
  case SHIELD:p.shield=1;break;
  case RUSH:p.rush=6000;break;
  case CLOAK:p.cloak=7000;break;
  case HEART:p.hp=Math.min(3,p.hp+1);break;
  case MAGNET:p.magnet=8000;break;
  case PIERCE:p.pierce=1;break
 }
}
function debris(g,i){
 const k=g.tiles[i];
 if(k===ICE)return CRACK;
 if(k===MUD)return k;
 if(!soft(k))return 0;
 const roll=rand(g.seed+193,i);
 if(k===2&&roll%10<4)return 0;
 return roll%100<(k===CRATE?74:39)?FULL+(roll>>>12)%7:3+(roll>>>12)%3
}
export function bloomTick(g,inputs,ms){
 if(g.winner!==null)return;
 g.time=Math.max(0,g.time-ms);
 g.flames=g.flames.filter(f=>(f.left-=ms)>0);
 for(const p of g.p){
  if(!p.hp)continue;
  p.move=Math.max(0,p.move-ms);p.safe=Math.max(0,p.safe-ms);
  for(const key of ['rush','cloak','magnet'])p[key]=Math.max(0,p[key]-ms);
  const [x=0,y=0,,,,,seq=0]=inputs[p.id]||[];
  const before=p.seq;
  const step=p.bot?(p.move?0:robot(g,p)):Math.abs(x)>Math.abs(y)?Math.sign(x):Math.sign(y)*g.w;
  if(!p.bot&&seq>p.seq)p.seq=seq;
  if(before!==p.seq&&open(g,p.cell)&&g.bombs.filter(b=>b.id===p.id).length<p.cap){
   g.bombs.push({cell:p.cell,id:p.id,range:p.full?Math.max(g.w,g.h):p.range,pierce:p.pierce,left:2090});
   p.full=p.pierce=0
  }
  if(!p.move&&step&&open(g,next(g,p.cell,step))){
   p.cell+=step;
   const delay=(p.bot?230:180)-30*p.speed;
   p.move=Math.max(65,delay*(p.rush?.55:1))+(g.tiles[p.cell]===MUD?150:0);
   take(g,p,p.cell)
  }
  if(p.magnet)for(const d of directions(g))take(g,p,next(g,p.cell,d))
 }
 const burning=new Set(g.flames.map(f=>f.cell));
 const queue=g.bombs.filter(b=>(b.left-=ms)<=0||burning.has(b.cell));
 const hit=new Set();
 for(const b of queue)for(const i of blast(g,b)){
  hit.add(i);
  const chain=g.bombs.find(q=>q.cell===i);
  if(chain&&!queue.includes(chain))queue.push(chain)
 }
 if(queue.length){
  g.bombs=g.bombs.filter(b=>!queue.includes(b));
  for(const i of hit){
   g.tiles[i]=debris(g,i);
   burning.add(i);g.flames.push({cell:i,left:440})
  }
 }
 for(const p of g.p)if(p.hp&&!p.safe&&burning.has(p.cell)){if(p.shield)p.shield=0;else p.hp--;p.safe=1550}
 const alive=g.p.filter(p=>p.hp>0).sort((a,b)=>b.hp-a.hp);
 if(alive.length<=1||!g.time){
  g.winner=alive.length&&alive[0].hp!==alive[1]?.hp?alive[0].id:-1;
  g.time=0
 }
}

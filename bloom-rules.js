// Interior dimensions. Solid posts only occupy odd/odd cells so the clearable
// floor is one connected component. Every spawn gets two open escape lanes.
export const bloomMaps=[
 ['Đảo Dừa',15,13,'#167a7c','#ffdf9b','#f7ce85','#568373','#73d873','#ff9561'],
 ['Vườn Đào',17,13,'#a96682','#fff0c5','#ffdaba','#967e98','#ff91af','#ffe26d'],
 ['Hồ Băng',17,15,'#34609d','#d5faff','#b6ecfa','#598ccd','#65e4e3','#bba4ff'],
 ['Đồi Nấm',15,15,'#41714a','#dbeea0','#c5e385','#567264','#ff785d','#fff1ca'],
 ['Đêm Đèn Lồng',19,13,'#382756','#9880bc','#8971a8','#574480','#fb906a','#ffee85'],
 ['Thung Lũng Sao',19,15,'#1b485e','#79cebe','#67beae','#316181','#b696ed','#ffdb72']
];
export function bloomWorld(map,members){
 const [,w,h]=bloomMaps[map];
 const tiles=Array.from({length:w*h},(_,i)=>{
  const x=Math.min(i%w,w-1-i%w),y=Math.min(Math.floor(i/w),h-1-Math.floor(i/w));
  if(x+y<=2)return 0;
  if(x%2&&y%2)return 1;
  const path=[x===3||y===4,x===4||x===y,y===3||x===5,x+y===5||x===4,x%4===2,y===4||x===6][map];
  return path||((x*37+y*17+x*y*7+map*11)%13)<4?0:2
 });
 const p=members.map(({id,bot})=>({id,bot:!!bot,cell:[0,w*h-1,w-1,w*(h-1)][id],hp:2,range:2,cap:1,speed:0,move:0,safe:0,seq:0}));
 return {boom:map+1,w,h,tiles,p,bombs:[],flames:[],time:150000,winner:null}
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
   if(g.tiles[i]===2||g.bombs.some(q=>q.cell===i))break
  }
 }
 return cells
}
const open=(g,i)=>i>=0&&g.tiles[i]!==1&&g.tiles[i]!==2&&!g.bombs.some(b=>b.cell===i);
function robot(g,p){
 const danger=new Set(g.flames.map(q=>q.cell));
 for(const b of g.bombs)for(const i of blast(g,b))danger.add(i);
 const unsafe=danger.has(p.cell),dirs=directions(g);
 const plan=[{i:p.cell,step:0}],seen=new Set([p.cell]);
 const foes=g.p.filter(q=>q!==p&&q.hp);
 const near=i=>foes.some(q=>q.cell===i);
 // Walk to the nearest refuge, bonus or wall that opens a new route.
 for(const {i,step} of plan){
  if(!danger.has(i)){
   if(unsafe||g.tiles[i]>2||near(i)||dirs.some(d=>near(next(g,i,d))||g.tiles[next(g,i,d)]===2)){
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
export function bloomTick(g,inputs,ms){
 if(g.winner!==null)return;
 g.time=Math.max(0,g.time-ms);
 g.flames=g.flames.filter(f=>(f.left-=ms)>0);
 for(const p of g.p){
  if(!p.hp)continue;
  p.move=Math.max(0,p.move-ms);p.safe=Math.max(0,p.safe-ms);
  const [x=0,y=0,,,,,seq=0]=inputs[p.id]||[];
  const before=p.seq;
  const step=p.bot?(p.move?0:robot(g,p)):Math.abs(x)>Math.abs(y)?Math.sign(x):Math.sign(y)*g.w;
  if(!p.bot&&seq>p.seq)p.seq=seq;
  if(before!==p.seq&&open(g,p.cell)&&g.bombs.filter(b=>b.id===p.id).length<p.cap)
   g.bombs.push({cell:p.cell,id:p.id,range:p.range,left:2090});
  if(!p.move&&step&&open(g,next(g,p.cell,step))){
   p.cell+=step;p.move=(p.bot?230:180)-30*p.speed;
   const item=g.tiles[p.cell];
   if(item===3)p.range=Math.min(7,p.range+1);
   if(item===4)p.cap=Math.min(4,p.cap+1);
   if(item===5)p.speed=Math.min(3,p.speed+1);
   if(item>=3)g.tiles[p.cell]=0
  }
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
   if(g.tiles[i]===2)g.tiles[i]=(i+g.boom)%4?3+(i*17+g.boom)%3:0;
   else g.tiles[i]=0;
   burning.add(i);g.flames.push({cell:i,left:440})
  }
 }
 for(const p of g.p)if(p.hp&&!p.safe&&burning.has(p.cell)){p.hp--;p.safe=1550}
 const alive=g.p.filter(p=>p.hp>0).sort((a,b)=>b.hp-a.hp);
 if(alive.length<=1||!g.time){
  g.winner=alive.length&&alive[0].hp!==alive[1]?.hp?alive[0].id:-1;
  g.time=0
 }
}

// A room code and level uniquely determine the paths and the opening in the boundary.
export const sizes=[11,15,19,21,21,23,23,25,25,27,29,31];
export const hardRaceLevel=3;
export function variant(code){
 let hash=0;
 for(const c of String(code))hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
 return 4+hash%(sizes.length-3)
}

// Build a twisting tree first. Test each new cross-link against distances
// from BOTH ends so loops do not accidentally turn into a sprint to the gate.
function challenging(n,rand,target,loopCount,minPath){
 const side=(n-1)/2,total=side*side,steps=[1,-1,side,-side];
 const near=Array.from({length:total},(_,i)=>steps.map(k=>i+k).filter(j=>
  j>=0&&j<total&&(Math.abs(j-i)===side||Math.floor(j/side)===Math.floor(i/side))));
 const x=i=>1+2*(i%side),z=i=>1+2*Math.floor(i/side);
 const rim=near.map((_,i)=>i).filter(i=>near[i].length<4);
 const fixed=target&&((Math.max(1,Math.min(n-2,target.z))-1)*side+Math.max(1,Math.min(n-2,target.x))-1)/2;
 let best=null;
 for(let trial=0;trial<32;trial++){
  const links=near.map(()=>[]),stack=[0];
  const connect=(a,b)=>{links[a].push(b);links[b].push(a)};
  while(stack.length){
   const a=stack.at(-1),choices=near[a].filter(b=>!links[b].length);
   if(!choices.length){stack.pop();continue}
   const b=choices[Math.floor(rand()*choices.length)];
   connect(a,b);stack.push(b)
  }
  function distances(root){
   const dist=new Int16Array(total).fill(-1),queue=[root];dist[root]=0;
   for(const a of queue)for(const b of links[a])if(dist[b]<0){dist[b]=dist[a]+1;queue.push(b)}
   return dist
  }
  let from=distances(0);
  const end=fixed??rim.reduce((a,b)=>from[a]>from[b]?a:b);
  if(best&&from[end]<=best.length)continue;
  let to=distances(end);
  const walls=[];
  for(let a=0;a<total;a++)for(const b of near[a])if(a<b&&!links[a].includes(b))walls.push([a,b]);
  // Prefer shortcuts between neighbouring branches that keep a long solution.
  // Random tie-breaking gives rooms with identical exits different junctions.
  for(let count=0;count<loopCount;count++){
   let score=-Infinity,pick;
   for(let i=0;i<walls.length;i++){
    const [a,b]=walls[i],length=Math.min(from[end],from[a]+1+to[b],from[b]+1+to[a]);
    const value=length*4+rand()+(links[a].length===1||links[b].length===1 ? .22 : 0);
    if(value>score){score=value;pick=i}
   }
   connect(...walls.splice(pick,1)[0]);from=distances(0);to=distances(end)
  }
  if(!best||from[end]>best.length)best={links,length:from[end]};
  if(best.length*2+1>=minPath)break
 }
 const grid=Array.from({length:n},()=>Array(n).fill(1));
 best.links.forEach((row,i)=>{
  grid[z(i)][x(i)]=0;
  for(const j of row)grid[(z(i)+z(j))/2][(x(i)+x(j))/2]=0
 });
 return grid
}

export function garden(seed,level=1,race=false){
 // The live referee uses the original level-3 perimeter. Keep its finish tile
 // and coordinate scale, with a unique, harder interior for every race.
 const fixed=race&&level===hardRaceLevel?garden(seed,level).gate:null;
 const hard=!!fixed||level>3;
 let state=0x5137ef;
 for(const c of String(seed)+'-'+level)state=Math.imul(state^c.charCodeAt(0),16777619)>>>0;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const n=sizes[level-1]||19;
 const difficulty=fixed?variant(seed):level;
 const loops=fixed?15+difficulty%5:Math.round(((n-1)/2)**2*.21)+difficulty;
 const grid=hard?challenging(n,rand,fixed,loops,fixed?67:67+(difficulty-4)*11):
  Array.from({length:n},()=>Array(n).fill(1));
 const start={x:1,z:1},steps=[[1,0],[0,1],[-1,0],[0,-1]];
 const free=(x,z)=>grid[z]?.[x]===0;
 if(!hard){
  // Resulting length of an aisle if this wall is removed.
  function span(x,z,dx,dz){
   let length=1;
   for(const s of [1,-1]){
    for(let d=1;free(x+dx*d*s,z+dz*d*s);d++)length++
   }
   return length
  }
  // Randomized Kruskal tree. Connect the odd-coordinate squares, allowing
  // progressively longer aisles only if shorter ones leave disconnected areas.
  const edgesToCut=[],parents=Array.from({length:n*n},(_,i)=>i);
  for(let z=1;z<n-1;z++)for(let x=1;x<n-1;x++){
   if(x%2&&z%2)grid[z][x]=0;
   if((x+z)%2)edgesToCut.push({x,z,dx:z%2,dz:x%2})
  }
  for(let i=edgesToCut.length-1;i>0;i--){
   const j=Math.floor(rand()*(i+1));
   [edgesToCut[i],edgesToCut[j]]=[edgesToCut[j],edgesToCut[i]]
  }
  function component(k){
   while(parents[k]!==k)k=parents[k];return k
  }
  let remaining=((n-1)/2)**2-1;
  for(let max=3;max<=n&&remaining;max+=2)for(const {x,z,dx,dz} of edgesToCut){
   if(free(x,z))continue;
   const a=component((z-dz)*n+x-dx),b=component((z+dz)*n+x+dx);
   if(a===b||span(x,z,dx,dz)>max)continue;
   parents[b]=a;grid[z][x]=0;remaining--
  }
  // Add loops, again favouring short paths.
  let count=Math.ceil(n/2);
  for(let max=3;max<=n&&count;max+=2)for(const {x,z,dx,dz} of edgesToCut){
   if(!count)break;
   if(free(x,z)||span(x,z,dx,dz)>max)continue;
   grid[z][x]=0;count--
  }
 }
 const cells=[];
 for(let z=0;z<n;z++)for(let x=0;x<n;x++)if(free(x,z))cells.push({x,z});
 const id=p=>p.z*n+p.x;
 const q=[start],dist={[id(start)]:0};
 for(const at of q)for(const [dx,dz] of steps){
  const t={x:at.x+dx,z:at.z+dz};
  if(free(t.x,t.z)&&!(id(t) in dist)){q.push(t);dist[id(t)]=dist[id(at)]+1}
 }
 // Cut one doorway through the perimeter at a distant junction. Its orientation
 // never depends on the camera. The finish line is inside this passage.
 const edges=cells.filter(({x,z})=>x===1||x===n-2||z===1||z===n-2);
 const end=fixed?{x:Math.max(1,Math.min(n-2,fixed.x)),z:Math.max(1,Math.min(n-2,fixed.z))}:edges.reduce((a,b)=>dist[id(a)]>dist[id(b)]?a:b);
 const [dx,dz]=fixed?[fixed.x-end.x,fixed.z-end.z]:steps.find(([dx,dz])=>[0,n-1].includes(end.x+dx)||[0,n-1].includes(end.z+dz));
 const gate={x:end.x+dx,z:end.z+dz};
 const gateYaw=Math.atan2(-dx,-dz);
 grid[gate.z][gate.x]=0;cells.push(gate);
 // Substeps prevent slipping straight through a hedge on slow devices.
 function walk(p,dx,dz){
  const valid=(x,z)=>[-.174,.174].every(u=>[-.174,.174].every(v=>free(Math.round(x+u),Math.round(z+v))));
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)*10));
  for(let i=0;i<count;i++){
   if(valid(p.x+dx/count,p.z))p.x+=dx/count;
   if(valid(p.x,p.z+dz/count))p.z+=dz/count
  }
 }
 // Trace the horizontal centre of the view to the first solid face. A face is
 // addressed by its wall tile plus the direction back to the open path.
 function wall(p){
  let x=Math.round(p.x),z=Math.round(p.z);
  const dx=-Math.sin(p.yaw),dz=-Math.cos(p.yaw),sx=Math.sign(dx),sz=Math.sign(dz);
  let tx=dx?(x+.5*sx-p.x)/dx:Infinity,tz=dz?(z+.5*sz-p.z)/dz:Infinity;
  while(Math.min(tx,tz)<=3){
   const alongX=tx<tz;
   if(alongX){x+=sx;tx+=Math.abs(1/dx)}
   else{z+=sz;tz+=Math.abs(1/dz)}
   if(!free(x,z)){
    if(grid[z]?.[x]!==1)return;
    return {x,z,side:alongX?(sx>0?3:1):(sz>0?2:0)}
   }
  }
 }
 function hit(jab,target){
  const x=jab.x/100,z=jab.z/100,dx=target.x-x,dz=target.z-z,r=Math.hypot(dx,dz),yaw=jab.yaw*Math.PI/180;
  if(r>1||(-Math.sin(yaw)*dx-Math.cos(yaw)*dz)<r*.4)return false;
  for(let i=0;i<=10;i++)if(!free(Math.round(x+dx*i/10),Math.round(z+dz*i/10)))return false;
  return true
 }
 return {start,gate,gateYaw,n,grid,cells,free,walk,wall,hit,escaped:p=>Math.hypot(p.x-gate.x,p.z-gate.z)<.44,rand}
}
export const timeCode=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0');
export const vanishMs=5000;
export const cleanPaint=text=>typeof text==='string'?
 [...text.normalize('NFC').replace(/[<>\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,'').trim()].slice(0,24).join('').trimEnd():'';

// Coordinates on the wire are hundredths of a tile. Action times use the
// race clock, so retries don't restart the five-second disappearance.
export function runner(m,t=Date.now()){
 if(!m||typeof m!=='object')return;
 const limit=(v,n)=>Math.max(0,Math.min(n,Number(v)|0));
 const position=o=>({x:limit(o.x,1800),z:limit(o.z,1800),yaw:(Number(o.yaw)|0)%360});
 const out={...position(m),ready:m.ready===true,level:Math.max(1,limit(m.level,3)),time:limit(m.time,86400000)};
 const fresh=(at,duration)=>Number.isSafeInteger(at)&&at<=t+250&&at>t-duration;
 if(fresh(m.vanish,vanishMs))out.vanish=Math.min(t,m.vanish);
 if(fresh(m.jab?.at,900)){
  const jab={...position(m.jab),at:Math.min(t,m.jab.at)};
  // A moving runner may have taken a step since throwing the punch.
  if(Math.hypot(out.x-jab.x,out.z-jab.z)<=30+(t-jab.at)*.2)out.jab=jab
 }
 if(Array.isArray(m.paint))out.paint=m.paint.slice(-4).map(o=>({
  text:cleanPaint(o?.text),ink:limit(o?.ink,4),x:limit(o?.x,18),z:limit(o?.z,18),side:limit(o?.side,3),
  at:Number.isSafeInteger(o?.at)?Math.min(t,o.at):0
 })).filter(o=>o.text);
 return out
}

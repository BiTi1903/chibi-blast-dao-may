// A seeded garden lets every member of a room use the same paths and exit.
export function garden(seed,level=1){
 let state=0x5137ef;
 for(const c of String(seed)+'-'+level)state=Math.imul(state^c.charCodeAt(0),16777619)>>>0;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const n=11+4*Math.min(2,Math.max(0,level-1)),grid=Array.from({length:n},()=>Array(n).fill(1));
 const start={x:1,z:1},stack=[start],steps=[[1,0],[0,1],[-1,0],[0,-1]];
 const free=(x,z)=>grid[z]?.[x]===0;
 grid[1][1]=0;
 while(stack.length){
  const {x,z}=stack.at(-1);
  const options=steps.filter(([dx,dz])=>grid[z+2*dz]?.[x+2*dx]===1);
  if(!options.length){stack.pop();continue}
  const [dx,dz]=options[Math.floor(rand()*options.length)];
  grid[z+dz][x+dx]=grid[z+2*dz][x+2*dx]=0;
  stack.push({x:x+2*dx,z:z+2*dz})
 }
 // Open a few loops to give runners shortcuts.
 for(let i=0;i<Math.ceil(n/(level+1));i++){
  const x=1+Math.floor(rand()*(n-2)),z=1+Math.floor(rand()*(n-2));
  if(!free(x,z)&&((free(x-1,z)&&free(x+1,z))!==(free(x,z-1)&&free(x,z+1))))grid[z][x]=0
 }
 const cells=[];
 for(let z=0;z<n;z++)for(let x=0;x<n;x++)if(free(x,z))cells.push({x,z});
 const id=p=>Math.round(p.z)*n+Math.round(p.x);
 function distances(p){
  const q=[{x:Math.round(p.x),z:Math.round(p.z)}],dist={[id(p)]:0};
  for(const at of q)for(const [dx,dz] of steps){
   const t={x:at.x+dx,z:at.z+dz};
   if(free(t.x,t.z)&&!(id(t) in dist)){q.push(t);dist[id(t)]=dist[id(at)]+1}
  }
  return dist
 }
 const dist=distances(start);
 const gate=cells.reduce((a,b)=>dist[id(a)]>dist[id(b)]?a:b);
 // Substeps prevent slipping straight through a hedge on slow devices.
 function walk(p,dx,dz){
  const valid=(x,z)=>[-.174,.174].every(u=>[-.174,.174].every(v=>free(Math.round(x+u),Math.round(z+v))));
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)*10));
  for(let i=0;i<count;i++){
   if(valid(p.x+dx/count,p.z))p.x+=dx/count;
   if(valid(p.x,p.z+dz/count))p.z+=dz/count
  }
 }
 const near=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)<.434;
 return {start,gate,n,grid,cells,free,walk,escaped:p=>near(p,gate),rand}
}
export const timeCode=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0');

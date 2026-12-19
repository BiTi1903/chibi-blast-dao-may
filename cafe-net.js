import {bases,sauces,pizzaTops,teaTops,flavors,fresh} from './recipes.js?v=02070958151f';
const tops=[...pizzaTops,'goldstar','shrimp','crown'];
const extras=[...teaTops,'stars','mango','crystal'];
const stamps=['heart','cat','bear','flower','bow','sun','cloud','berrybits','mint'];
const bound=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
const number=(v,b)=>Math.round(bound(v,0,b));
const choose=(key,keys,def=keys[0])=>keys.includes(key)?key:def;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
export const standing=(x,y)=>({x:clamp(x,7,93),y:clamp(y,62,88)});
export const stations=['pizza','tea'];
export const stationX=k=>k==='pizza'?24:76;
export const speed=63;
export function advance(at,target,dt){
 const dx=target.x-at.x,dy=(target.y-at.y)*.7,distance=Math.hypot(dx,dy);
 const t=distance?Math.min(1,speed*dt/distance):1;
 return {...standing(at.x+dx*t,at.y+dy*t/.7),dir:Math.abs(dx)<.01?at.dir:Math.sign(dx),arrived:t===1}
}
// Encode a separate, bounded preview. A very long sauce drawing is sampled across
// all strokes. The full precision original never leaves the player's recipe book.
export function pack(d){
 const pizza=d.kind==='pizza',items=pizza?d.pieces:d.stickers;
 const pieces=items.map(p=>[p.k,p.x,p.y,Math.round(p.a*1000)/1000,Math.round(100*(p.size||1))]);
 if(!pizza)return JSON.stringify({...d,stickers:pieces});
 const total=d.lines.reduce((n,l)=>n+l.pts.length,0),ratio=Math.min(1,1450/total);
 const lines=d.lines.map(l=>{
  const n=Math.max(2,Math.floor(l.pts.length*ratio));
  return [l.ink,l.w,Array.from({length:n},(_,i)=>l.pts[Math.round(i*(l.pts.length-1)/(n-1))])]
 });
 return JSON.stringify({...d,pieces,lines})
}
export function unpack(raw){
 if(typeof raw!=='string'||raw.length>25000)return null;
 try{
  const data=JSON.parse(raw);
  if(!stations.includes(data?.kind))return null;
  const d=fresh(data.kind),pizza=d.kind==='pizza';
  const items=(pizza?data.pieces:data.stickers).slice(0,pizza?110:40).map(([k,x,y,a,s])=>({
   k:choose(k,pizza?tops:stamps),x:bound(x,-240,240),y:bound(y,-240,640),a:bound(a,-720,720),size:bound(s,45,160)/100
  }));
  if(pizza){
   d.pieces=items;d.base=choose(data.base,bases);d.sauce=choose(data.sauce,sauces);
   d.bake=number(data.bake,2);d.cheese=number(data.cheese,100);
   d.lines=data.lines.slice(0,50).map(([ink,w,pts])=>({ink:number(ink,7),w:bound(w,5,35),
    pts:pts.slice(0,350).map(([x,y])=>[bound(x,-240,240),bound(y,-240,240)])}));
  }else{
   d.flavor=choose(data.flavor,flavors);d.sticker=choose(data.sticker,stamps,'');
   d.stickers=items;d.label=typeof data.label==='string'?data.label.slice(0,12):'';
   for(const [k,max] of Object.entries({tea:3,milk:100,sugar:100,ice:100,straw:5,pattern:5,syrup:5,strawKind:3}))d[k]=number(data[k],max);
   d.extras=extras.filter(k=>data.extras.includes(k));
   for(const k of d.extras)d.amount[k]=number(data.amount?.[k],3)||1;
  }
  return d
 }catch{return null}
}

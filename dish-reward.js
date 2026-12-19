import {fresh} from './recipes.js?v=f5ec3b22d9bd';
 const photoToppings=new Set(['pepperoni','mushroom','ham','pineapple','chicken','pepper','basil','olive','cherry','shrimp','goldstar','crown']);
function photoDish(dish){
 const k=dish.kind==='cup'?'tea':dish.kind;
 if(k!=='pizza'&&k!=='tea'||!Array.isArray(dish.parts))return null;
 const d=fresh(k);
 if(k==='pizza')d.pieces=dish.parts.filter(p=>photoToppings.has(p.id)).map(p=>({k:p.id,x:p.x*22000/dish.size,y:p.z*22000/dish.size,a:0}));
 else d.extras=dish.parts.filter(p=>['pearl','jelly','pudding','cream','oreo'].includes(p.id)).map(p=>p.id);
 return d
}
// The photo renderer accepts legacy pizza and tea props, not raw kitchen records.
export function photoBook(user){
 const props=[];
 for(const [i,dish] of (user.notebook||[]).entries()){
  const d=photoDish(dish);
  if(d)props.push({name:(d.kind==='tea'?'Trà sữa':'Pizza')+' · '+(i+1),d})
 }
 return props.concat(Array.isArray(user.book)?user.book:[])
}
export function applyDish(user,result,serveStreak=0){
  const dish=result.finished;
  user.sales??={pizza:0,tea:0};
  const {coins=0,stars=0}=result,k=dish.kind==='cup'?'tea':dish.kind;
  const prop=photoDish(dish);
  if(prop)user.latestDish=prop;
  user.notebook=[dish,...(user.notebook||[])].slice(0,16);
  let bonus=0;
  if(stars>=4){serveStreak++;if(serveStreak>=2)bonus=Math.min(100,(serveStreak-1)*25)}
  else if(stars>0)serveStreak=0;
  const totalCoins=coins+bonus;
  if(totalCoins){user.coins+=totalCoins;user.xp+=stars*5+(bonus?5:0);user.sales[k]=(user.sales[k]||0)+1;}
  const tasks={cook:1,[k]:1,serve:stars?1:0,happy:stars>=3?1:0};
  return {tasks,totalCoins,bonus,serveStreak,stars}
}

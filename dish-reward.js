import {fresh} from './recipes.js?v=b5fda7cd0f41';
 const photoToppings=new Set(['pepperoni','mushroom','ham','pineapple','chicken','pepper','basil','olive','cherry','shrimp','goldstar','crown']);
// A single reducer keeps offline play, server receipts and the on-screen reward in sync.
export function applyDish(user,result,serveStreak=0){
  const dish=result.finished;
  user.sales??={pizza:0,tea:0};
  const {coins=0,stars=0}=result,k=dish.kind==='cup'?'tea':dish.kind;
  if(k!=='cake'){
   const d=fresh(k);
   if(k==='pizza')d.pieces=dish.parts.filter(p=>photoToppings.has(p.id)).map(p=>({k:p.id,x:p.x*22000/dish.size,y:p.z*22000/dish.size,a:0}));
   else d.extras=dish.parts.filter(p=>['pearl','jelly','pudding','cream','oreo'].includes(p.id)).map(p=>p.id);
   user.latestDish=d
  }
  user.notebook=[dish,...(user.notebook||[])].slice(0,16);
  let bonus=0;
  if(stars>=4){serveStreak++;if(serveStreak>=2)bonus=Math.min(100,(serveStreak-1)*25)}
  else if(stars>0)serveStreak=0;
  const totalCoins=coins+bonus;
  if(totalCoins){user.coins+=totalCoins;user.xp+=stars*5+(bonus?5:0);user.sales[k]=(user.sales[k]||0)+1;}
  const tasks={cook:1,[k]:1,serve:stars?1:0,happy:stars>=3?1:0};
  return {tasks,totalCoins,bonus,serveStreak,stars}
}

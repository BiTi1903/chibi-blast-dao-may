import {sizes} from '../public/garden.js';
import {priceOf,fits} from '../public/closet.js';
import {handCatalog} from '../public/hand-fashion.js';
import {missions} from '../public/growth.js';

function cost(hero,key){
 if(typeof key!=='string')return 0;
 if(key.startsWith('hand:'))return handCatalog(hero).flat().find(q=>q.id===key)?.price||0;
 const [slot,index]=key.split(':').map(Number);
 return key===slot+':'+index&&fits(hero,slot,index)?priceOf(slot,index):0
}

// Kitchen payments have already been booked by the server. This checks the
// remaining client-side mini-games, inventory and debits in a versioned save.
// Local single-player scores are estimates, not server-observed events.
export function validEconomy(next,prev,elapsed=0){
 if(!['coins','xp','gems','tasksDone'].every(k=>Number.isSafeInteger(next[k]??0)&&(next[k]??0)>=0))return false;
 // A new record must be reachable with the XP earned in this save.
 // Prior records stay valid when opening an older account.
 for(const [field,time,unit] of [['colorBest','colorBestTime',8],['diffBest','diffBestTime',28],['mazeStages','mazeBestTime',25]]){
  const legacyMaze=field==='mazeStages'&&prev&&!('mazeStages' in prev)?
   sizes.filter((_,i)=>prev.gardenTimes?.['solo'+(i+1)]>0).length:0;
  const score=next[field]??legacyMaze,old=prev?.[field]??legacyMaze;
  if(!Number.isSafeInteger(score)||score<old)return false;
  if(score===old&&next[time]===prev?.[time])continue;
  if(score&&(!Number.isFinite(next[time])||next[time]<=0))return false;
  if(score>old&&(!prev||score-old>Math.floor((next.xp-prev.xp)/unit)))return false;
  if(field==='mazeStages'&&score>sizes.length)return false
 }
 const items=next.purchases??[];
 if(!Array.isArray(items)||new Set(items).size!==items.length)return false;
 const owned=new Set(prev?.purchases||[]);
 let debit=0;
 for(const key of items){
  if(owned.has(key))continue;
  const price=cost(next.hero,key);
  if(!price)return false;
  debit+=price
 }
 for(const key of owned)if(!items.includes(key))return false;
 for(const [slot,index] of next.look.entries()){
  if(priceOf(slot,index)&&prev?.look?.[slot]!==index&&!items.includes(slot+':'+index))return false
 }
 for(const [id,gun] of next.gun.entries()){
  if(!Array.isArray(gun)||gun.length!==3)return false;
  for(const [i,level] of gun.entries()){
   const old=prev?.gun?.[id]?.[i]||0;
   if(!Number.isInteger(level)||level<old||level>4)return false;
   for(let j=old+1;j<=level;j++)debit+=300*j
  }
 }
 if(!prev)return !debit&&!next.xp&&!next.coins&&!next.tasksDone&&(next.gems??30)===30;
 const gain=next.xp-prev.xp;
 if(gain<0||gain>3000+Math.max(0,elapsed)/10)return false;
 let gold=0,gems=0;
 const claimed=next.daily?.claimed||[];
 if(!Array.isArray(claimed)||new Set(claimed).size!==claimed.length||
   claimed.some(key=>!missions.some(([name])=>name===key)))return false;
 if(prev.daily?.date&&prev.daily.date===next.daily?.date&&
    prev.daily.claimed?.some(key=>!claimed.includes(key)))return false;
 const taskGain=(next.tasksDone??0)-(prev.tasksDone??0);
 if(taskGain<0||taskGain>missions.length*(2+Math.floor(Math.max(0,elapsed)/86400000)))return false;
 for(const [key,,amount,c,g] of missions){
  if(!claimed.includes(key)||next.daily.date===prev.daily?.date&&prev.daily?.claimed?.includes(key))continue;
  if(!(next.daily[key]>=amount))return false;
  gold+=c;gems+=g
 }
 const exchanged=(prev.gems??30)+gems-(next.gems??30);
 if(exchanged<0||exchanged%10!==0)return false;
 const reward=next.coins+debit-prev.coins-gold-exchanged*30;
 // The color game grants 8 XP per level. Other modes grant at most 9 gold per XP.
 const rate=Math.max(9,Math.min(10000,next.colorBest||0)+2);
 return reward<=gain*rate
}

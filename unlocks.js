import {handCatalog,handTabs,handAccess} from './hand-fashion.js?v=4a974fb72525';
import {options,fits} from './closet.js?v=4a974fb72525';
import {items,access} from './wardrobe.js?v=4a974fb72525';
import {foods,rewards,earned} from './recipes.js?v=4a974fb72525';
import {milestones,rank} from './growth.js?v=4a974fb72525';
import {symbol} from './symbols.js?v=4a974fb72525';

export function unlocked(user){
 const set=new Map();
 for(let k=1;k<rank(user);k++)set.set('rank'+k,['size','Chibi cấp '+(k+1),milestones[k]]);
 for(const o of [...options].sort((a,b)=>Number(b.slot===32)-Number(a.slot===32))){
  for(const item of items(o.slot)){
   const state=access(user,o.slot,item);
   if(!state.owned||state.price||!fits(user.hero,item.key,item.i))continue;
   const group=o.slot===32?'Pet':o.group===8?'Tạo dáng · '+o.name:'Tủ đồ · '+o.name;
   set.set(item.key+'-'+item.i,[['hair','face','skin','shirt','extra','size','pet','face','pose','extra'][o.group],group,item.name])
  }
 }
 for(const hero of user.hero==null?[0,1]:[user.hero]){
  handCatalog(hero).forEach((row,s)=>{
   for(const item of row)if(item.need&&handAccess(user,item).owned)set.set(item.id,['cook','Tay bếp · '+handTabs[s],item.name])
  })
 }
 for(const r of rewards)if(earned(r,user)){
  for(const k of [r.pizza,r.tea])set.set(k,['cook','Bếp 3 Anh Em',foods[k]])
 }
 return set
}
export function newItems(previous,current){
 return Array.from(current).filter(([key])=>!previous.has(key)).map(([,item])=>item)
}
export function showPrizes(list){
 // Use only trusted labels when replaying a previously saved reward list.
 const known=Array.from(unlocked({tasksDone:100,look:[]}).values());
 const safe=new Set(known.map(row=>JSON.stringify(row)));
 list=list.filter(row=>safe.has(JSON.stringify(row)));
 if(!list.length)return;
 const groups=new Map();
 for(const [icon,type,name] of list){
  if(!groups.has(type))groups.set(type,{icon,names:[]});
  groups.get(type).names.push(name)
 }
 const d=document.createElement('dialog');
 d.id='prizes';d.setAttribute('aria-labelledby','prizeTitle');
 d.innerHTML='<div class="prizeHeader">'+symbol('extra')+'<h2 id="prizeTitle">Vừa mở khóa!</h2><p>'+list.length+' phần thưởng mới</p></div><div class="prizeList">'+
  Array.from(groups,([type,{icon,names}])=>'<div>'+symbol(icon)+'<div><small>'+type+'</small><b>'+names.join(' • ')+'</b></div></div>').join('')+
  '</div><button class="yellow">Tuyệt quá! '+symbol('next')+'</button>';
 document.body.append(d);
 d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();
 d.showModal();d.querySelector('button').focus({preventScroll:true})
}

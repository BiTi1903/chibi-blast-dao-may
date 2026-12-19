import {valid,take,stepList,title} from './shop.js?v=304be214ad49';
import {earned,rewardFor,put} from './recipes.js?v=304be214ad49';
import {label,stickers} from './touch.js?v=304be214ad49';
import {thumb,renderFood,inks,straws} from './food-art.js?v=304be214ad49';
import {ic} from './art.js?v=304be214ad49';
const names={stock:'Lấy nguyên liệu',knead:'Nhào bột',roll:'Cán đế',fill:'Chọn nhân',spread:'Phết sốt',decorate:'Xếp nhân',bake:'Nướng bánh',cup:'Chọn trà',water:'Rót nước',steep:'Ủ trà',mix:'Pha vị',pour:'Rót vào bình',shake:'Lắc trà',decant:'Rót ra ly',finish:'Trang trí',ready:'Giao món'};
const tools={flour:'🌾',water:'💧',yeast:'🫙',salt:'🧂',cup:'🥛',milk:'🥛',ice:'🧊',sugar:'🍯',cheese:'🧀',kettle:'🫖',spoon:'🥄',tea:'🧋',shaker:'🥤',leaf0:'🍂',leaf1:'🍃',leaf2:'🌿',leaf3:'🌼'};
const nums=['①','②','③','④','⑤','⑥'];
export const stepText=(s,j)=>({knead:'Vuốt trên bột',roll:j.d.base?'Vuốt lên xuống':'Chọn đế',spread:j.sauced?'Thêm phô mai':'Tán đều sốt',steep:'Xoay tròn',shake:'Lắc lên xuống',bake:j.cooked?['Mềm','Vàng','Giòn'][j.heat>6?2:j.heat>4?1:0]:j.oven?'Đang nướng…':'Đưa bánh vào lò',stock:j.items.length+' / 4',cup:j.items.includes('cup')?'Chọn lá trà':'Lấy ly trước',fill:!j.d.sauce?'Chọn sốt':!j.items.includes('cheese')?'Thêm phô mai':!valid(j)?'Chọn nhân':'',decorate:(j.d.pieces?.length||0)+' miếng',mix:!j.d.flavor?'Chọn vị':!j.d.milk?'Thêm sữa':'',finish:!j.style?'Chọn ống hút':'',ready:j.free?'Trưng bày':'Giao cho khách'})[s]||'';
export function quickUse(j,k,user,api){
 const {step:s,d}=j;
 if(j.sort||!earned(rewardFor(k),user))return false;
 let finish=false;
 if(k==='nextStep'){
  if(!['fill','mix','decorate','finish'].includes(s)||!valid(j))return false;
  finish=true
 }else if(k==='serve'&&s==='ready'){api.sale();return true}
 else if(k==='bake'&&s==='bake'){
  if(!j.oven){j.oven=true;j.heat=0}
  else if(j.cooked){d.bake=j.heat>6?2:j.heat>4?1:0;finish=true}else return false
 }else if(k==='undo'&&['finish','decorate'].includes(s)){
  if(s==='finish')d.stickers.pop();else if(d.lines.length)d.lines.pop();else d.pieces.pop()
 }else if(k==='action'&&['knead','roll','shake','water','steep','decant','pour','spread'].includes(s)){
  if(s==='roll'&&!d.base)return false;
  if(s==='spread'&&j.sauced){
   if(d.cheese<1)return false;finish=true
  }else{
   j.amount=Math.min(1,(j.amount||0)+(['water','pour','decant'].includes(s)?.5:.25));
   if(s==='steep'){j.spoon=true;j.turn=j.amount*Math.PI*3.88}
   if(j.amount===1){if(s==='spread'){j.sauced=true;d.cheese=55}else finish=true}
  }
 }else if(!api.row().includes(k))return false;
 else if(s==='stock'||s==='cup'||s==='fill'||s==='roll'){
  if(s==='cup'&&k!=='cup'&&!j.items.includes('cup'))return false;
  if(s==='roll'&&k!==d.base)j.amount=0;
  if(!take(j,k,user))return false;
  finish=(s==='stock'||s==='cup')&&valid(j)
 }else if(s==='spread'){
  if(k===d.sauce&&!j.sauced){j.amount=1;j.sauced=true;d.cheese=55}
  else if(k==='cheese'&&j.sauced)d.cheese=Math.min(100,d.cheese+10);
  else return false
 }else if(s==='decorate'){
  const i=d.pieces.length,a=i*2*Math.PI/5-Math.PI/2,r=i<5?157:i%4===0?0:84;
  if(k.startsWith('ink')){
   if(d.lines.length>=50)return false;
   const n=d.lines.length%4;
   d.lines.push({ink:+k.slice(3),w:12,pts:Array.from({length:34},(_,t)=>[Math.cos(t*.196)*(63+n*42),Math.sin(t*.196)*(63+n*42)])})
  }else if(!put(d,k,r*Math.cos(a),r*Math.sin(a)))return false
 }else if(s==='mix'){
  if(['milk','ice','sugar'].includes(k))d[k]=Math.min(100,d[k]+10);
  else if(k.startsWith('syrup'))d.syrup=d.syrup===+k.slice(5)?0:+k.slice(5);
  else if(!take(j,k,user))return false
 }else if(s==='finish'){
  if(k.startsWith('straw')){j.style=true;d.strawKind=+k.slice(5)}
  else if(k.startsWith('tint'))d.straw=+k.slice(4);
  else if(k.startsWith('print'))d.pattern=+k.slice(5);
  else if(stickers.includes(k)&&d.stickers.length<40)d.stickers.push({k,x:0,y:436,size:1.15,a:0});
  else return false
 }else return false;
 if(finish)api.complete();else api.update();
 return true
}
function active(j,k){
 const d=j.d;
 return j.items.includes(k)||[d.sauce,d.flavor,d.base,'leaf'+d.tea,'syrup'+d.syrup,'tint'+d.straw,'print'+d.pattern,j.style?'straw'+d.strawKind:''].includes(k)||!!d.amount?.[k]||d.pieces?.some(p=>p.k===k)
}
function chip(k){
 const n=Number(k.match(/\d+$/)?.[0]||0);
 if(tools[k])return '<i>'+tools[k]+'</i>';
 if(/^(ink|tint|syrup)/.test(k)){
  const v=k.startsWith('ink')?inks[n]:k.startsWith('tint')?straws[n]:['','#fc5d6c','#ffba42','#7b4332','#9851cc','#79d6b5'][n];
  return '<i class="paint" style="background:'+v+'"></i>'
 }
 if(/^(straw|print)/.test(k))return '<i>'+nums[n]+'</i>';
 return '<canvas width="100" height="100" data-chip="'+k+'"></canvas>'
}
function recommend(d,k){
 return !!d&&[d.base,d.sauce,d.flavor,'leaf'+d.tea,'straw'+d.strawKind,'tint'+d.straw,'print'+d.pattern,'syrup'+d.syrup,...(d.extras||[]),...(d.pieces||[]).map(p=>p.k),...(d.stickers||[]).map(p=>p.k)].includes(k)
}
export function counterUI(root,input,job,user,api){
 let prior='',pane;
 const quick=k=>{
  const j=job();
  if(!j||j.sort||input.drag||!api.allowed())return;
  if(k==='left'||k==='right'){input.next(k==='left'?-1:1);return}
  if(!quickUse(j,k,user,api))return;
  api.sound(495,.12,765,.061,'triangle')
 };
 function draw(){
  const el=root.querySelector('#quickCook');if(!el)return;
  const j=job(),s=j.step,d=j.d,ref=j.target?.d;
  const signature=()=>[s,j.sort,input.page,d.milk,d.sugar,d.ice,d.cheese,...j.items,d.sauce,d.flavor,d.tea,d.base,d.syrup,d.strawKind,d.pattern,d.straw,j.sauced,j.oven,j.cooked,j.heat>4,j.heat>6,j.style,d.pieces?.length,d.lines?.length,d.stickers?.length,JSON.stringify(d.amount),!!d.milk,!!d.cheese,j.guest].join('|');
  const sig=signature();
  if(pane!==el||sig!==prior){
   pane=el;prior=sig;
   const list=stepList(j.kind),index=list.indexOf(s),pages=input.rows().length;
   const write=(k,t,cls='',off=false)=>'<button type="button" class="'+cls+'" data-quick="'+k+'" '+(off?'disabled':'')+'>'+t+'</button>';
   const selected=input.row();
   const choices=!['steep','water','pour','decant','bake','shake','knead','ready'].includes(s);
   const option=k=>{
    const lock=!earned(rewardFor(k),user),on=active(j,k),guide=recommend(ref,k);
    const caption=k.startsWith('straw')?['Trơn','Sọc','Nơ','Hoa'][+k.slice(5)]:label(k);
    return write(k,chip(k)+'<span>'+caption+'</span>'+(lock?ic('lock'):on?ic('check'):guide?ic('crown'):''),
     'ingredient'+(on?' taken':'')+(guide?' wanted':''),lock||(s==='cup'&&k!=='cup'&&!j.items.includes('cup'))||(s==='spread'&&k==='cheese'&&!j.sauced))
   };
   const range=(k,name)=>'<label class="measure">'+name+'<input type="range" min="0" max="100" step="5" data-measure="'+k+'" value="'+d[k]+'"><output>'+d[k]+'%</output></label>';
   const next=['fill','decorate','mix','finish'].includes(s);
   const action=({knead:'Nhào bột',shake:'Lắc',water:'Rót nước',steep:'Khuấy',pour:'Rót trà',decant:'Rót ra ly',roll:'Cán bánh',spread:j.sauced?'Phủ phô mai':'Phết sốt',bake:!j.oven?'Cho vào lò':j.cooked?'Lấy bánh':'Đang nướng…',ready:j.free?'Trưng bày':'Giao món'})[s];
   const footer=next?write('nextStep','Xong '+ic('check'),'cookCTA',!valid(j)):action?write(s==='ready'?'serve':s==='bake'?'bake':'action',action,'cookCTA',(s==='bake'&&j.oven&&!j.cooked)||(s==='roll'&&!d.base)||(s==='spread'&&j.sauced&&!d.cheese)):'';
   const refDetail=ref?(s==='mix'?'Sữa '+ref.milk+'% · Đá '+ref.ice+'% · Đường '+ref.sugar+'%':s==='spread'?'Phô mai '+ref.cheese+'%':s==='bake'?['Mềm','Vàng','Giòn'][ref.bake]:s==='fill'||s==='decorate'?[...new Set([s==='fill'?title[ref.sauce]:'',...ref.pieces.map(p=>title[p.k])])].filter(Boolean).join(' · '):s==='cup'?label('leaf'+ref.tea):s==='roll'?label(ref.base):j.target.name):'';
   el.innerHTML='<button data-k="plan" class="recipeTop">'+(ref?'<canvas width="180" height="180" data-ref></canvas>':'<span class="cookIcon cook'+(j.kind==='pizza'?0:1)+'"></span>')+'<span><strong>'+names[s]+'</strong><small>'+(refDetail||stepText(s,j)||'')+'</small></span><b>'+(index+1)+'/'+list.length+'</b></button>'+
    '<div class="recipeTrack">'+list.map((_,i)=>'<i class="'+(i<index?'done':i===index?'now':'')+'"></i>').join('')+'</div>'+
    '<div class="cookBody">'+(j.sort?'<strong>Chạm 2 món trên kệ để đổi chỗ</strong>':
     (choices?'<div class="pickGrid" style="--per:'+(selected.length===4?2:Math.min(3,selected.length))+'">'+selected.map(option).join('')+'</div>':'')+
     (s==='mix'?range('milk','Sữa')+range('ice','Đá')+range('sugar','Đường'):s==='spread'&&j.sauced?range('cheese','Phô mai'):'')+
     (!choices?'<div class="gestureMark" aria-hidden="true">'+({knead:'↔',shake:'↕',water:'🫖',pour:'🧋',decant:'🥤',steep:'↻',bake:'🍕',ready:'✓'})[s]+'</div>':'')+
     (ref&&stepText(s,j)?'<div class="subCue">'+stepText(s,j)+'</div>':''))+'</div>'+
    (j.sort?'':'<div class="cookBottom">'+(pages>1?'<div class="shelfPager">'+write('left',ic('prev'),'')+'<span>'+(input.page+1)+'/'+pages+'</span>'+write('right',ic('next'),'')+'</div>':'')+
     (s==='decorate'||s==='finish'?write('undo',ic('reload'),'cookUndo',!(d.pieces?.length||d.lines?.length||d.stickers?.length)):'')+footer+'</div>');
   if(ref)renderFood(el.querySelector('[data-ref]'),ref,true);
   for(const c of el.querySelectorAll('[data-chip]'))thumb(c,c.dataset.chip);
   for(const [key,txt] of [['left','Kệ trước'],['right','Kệ sau'],['undo','Bỏ phần trang trí cuối']])el.querySelector('[data-quick='+key+']')?.setAttribute('aria-label',txt);
   el.onclick=e=>{const b=e.target.closest('[data-quick]');if(b)quick(b.dataset.quick)};
   el.oninput=e=>{
    const k=e.target.dataset.measure;if(!k||input.drag)return;
    d[k]=Number(e.target.value);e.target.nextElementSibling.textContent=d[k]+'%';
    api.preview();
    const finish=el.querySelector('.cookCTA');if(finish)finish.disabled=s==='mix'?!valid(j):!d.cheese;
    prior=signature()
   }
  }
  if(input.drag)for(const slider of el.querySelectorAll('[data-measure]')){
   const k=slider.dataset.measure;slider.value=d[k];slider.nextElementSibling.textContent=d[k]+'%'
  }
 }
 return {draw,quick}
}

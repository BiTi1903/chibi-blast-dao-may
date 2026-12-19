import {photoBook} from './dish-reward.js?v=f5ec3b22d9bd';
import {cleanLook} from './closet.js?v=f5ec3b22d9bd';
import {offer,options} from './closet.js?v=f5ec3b22d9bd';
import {pack} from './cafe-net.js?v=f5ec3b22d9bd';
import {boothArt,freshStyle,stamp,themes,filters,stickerNames} from './booth-art.js?v=f5ec3b22d9bd';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const nonce=()=>crypto.randomUUID().replaceAll('-','').slice(0,16);
const icons={
 camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
 link:'<path d="M9 14l6-6m-5 0 3-3a4 4 0 1 1 6 6l-3 3m-2 2-3 3a4 4 0 1 1-6-6l3-3"/>',
 ready:'<path d="m4 13 5 5L20 6"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">'+icons[k]+'</svg>';
const button=(id,title,txt)=>'<button data-b="'+id+'" aria-label="'+title+'">'+(txt||title)+'</button>';
const select=(field,name)=>'<label>'+name+'<select data-s="'+field+'"></select></label>';
const slider=(field,name,min,max,step=1)=>'<label>'+name+'<input type="range" aria-label="'+name+'" data-slide="'+field+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>';
const buttons=(group,choices)=>choices.map((v,i)=>'<button data-'+group+'="'+i+'" style="--chip:'+v[1]+'">'+v[0]+'</button>').join('');
const tabs=['Nhân vật','Góc máy','Màu ảnh','Sticker'];
const faces=options[37-7],poses=options[38-7];
export function enterBooth({user,dish,room,info,people,me,panel,inviteOnline,toast,nudge,shoot,chime,tone,reopen,previous}){
 const modal=document.querySelector('#modal');
 const safeRoom=String(room||'').replace(/[^A-Z0-9]/gi,'').slice(0,12);
 panel('Phòng ảnh 3 Anh Em','<div id="booth">'+
 '<section class="boothPreview"><div class="boothInfo"><b id="bpCount"></b>'+button('invite','Mời bạn online hoặc chép liên kết',icon('link')+' Mời bạn · '+safeRoom)+'</div>'+
 '<div id="paper"><canvas width="672" height="504" aria-label="Xem trước ảnh nhóm 3D"></canvas><div id="focusSticker" hidden></div><div id="bpCountdown" role="status" hidden></div></div>'+
 '<div id="bpPeople"></div></section>'+
 '<section class="boothEdit"><div id="bpTabs">'+tabs.map((s,i)=>'<button data-tab="'+i+'">'+s+'</button>').join('')+'</div>'+
 '<div id="bpPanels"><div class="bpPanel" data-page="0"><div class="bpFields">'+select('face','Biểu cảm')+select('pose','Tư thế')+select('dish','Cầm món của mình')+'</div><small id="bpNote"></small></div>'+
 '<div class="bpPanel" data-page="1" hidden>'+slider('yaw','Xoay ngang',-30,30)+slider('pitch','Góc cao',-10,28)+slider('zoom','Thu phóng',75,145)+'<div class="bpLine"><label><input type="checkbox" id="bpNames" checked> Hiện tên</label>'+button('reset','Góc mặc định')+'</div></div>'+
 '<div class="bpPanel" data-page="2" hidden><b>Phông nền</b><div class="bpSwatches">'+buttons('bg',themes)+'</div><b>Filter</b><div class="bpSwatches">'+buttons('filter',filters)+'</div></div>'+
 '<div class="bpPanel" data-page="3" hidden><div id="stamps"></div><div id="bpAdjust" hidden>'+slider('size','Kích cỡ',.065,.36,.005)+slider('angle','Xoay hình',-180,180,5)+button('remove','Xóa sticker')+'</div><small id="bpStickerTip">Chạm để thêm. Kéo sticker trên ảnh để đặt lại.</small></div></div>'+
 '<div class="bpBottom"><span id="bpStatus" aria-live="polite"></span><div class="bpLine">'+button('ready','Sẵn sàng',icon('ready')+' Sẵn sàng')+button('snap','Chụp chung',icon('camera')+' Chụp chung')+'</div></div></section></div>','booth',true);
 modal.classList.add('groupDialog');modal.scrollTop=0;
 const root=modal.querySelector('#booth'),$=q=>root.querySelector(q),all=q=>root.querySelectorAll(q);
 const preview=$('canvas'),art=boothArt(),o=previous?.o||freshStyle();
 const pick=k=>$('[data-s="'+k+'"]'),by=k=>$('[data-b="'+k+'"]');
 const init=info(),entries=[['Tay trống','']];
 const addDish=(name,d)=>{
  if(!d)return 0;
  const raw=pack(d);
  const i=entries.findIndex(a=>a[1]===raw);if(i!==-1)return i;
  entries.push([name,raw]);return entries.length-1
 };
 const recent=addDish('Vừa làm · '+(dish?.kind==='pizza'?'Pizza':'Trà sữa'),dish);
 for(const rec of photoBook(user))addDish(rec.name,rec.d);
 const my={stamp:nonce(),ready:false,face:init.look[37]||0,pose:init.look[38]||0,mouth:true,dish:entries[recent][1]};
 if(previous){
  Object.assign(my,previous.my,{stamp:nonce(),ready:false});
  $('#bpNames').checked=o.names
 }
 let page=0,chosen=-1,raf=0,drag=null,closed=false,locked=false,requesting=false;
 let members=[],ack=false,allSet=false,roster='',lastRender='',timer,url,seen;
 function dispose(){
  if(closed)return;
  closed=true;observer.disconnect();clearInterval(timer);cancelAnimationFrame(raf);art.dispose();
  if(url){const old=url;setTimeout(()=>URL.revokeObjectURL(old),30000)}
 }
 const observer=new MutationObserver(()=>{if(!root.isConnected||!modal.open)dispose()});
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']});
 const active=()=>!closed&&root.isConnected&&modal.open;
 const send=()=>active()&&!locked?{...my,seen}:undefined;
 function paint(){
  if(raf||closed||locked)return;
  raf=requestAnimationFrame(()=>{
   raf=0;if(active()&&!locked)art.render(preview,members,o)
  })
 }
 function own(){
  return {id:me(),...info(),photo:my}
 }
 function refresh(list=people(),shot){
  if(!active()||locked)return;
  if(shot&&shot.id!==seen&&shot.group.some(p=>p.id===me()&&p.stamp===my.stamp)){capture(shot);return}
  const local=list.find(p=>p.id===me())?.photo;
  ack=local?.stamp===my.stamp&&local.ready===my.ready;
  const posing=[own(),...list.filter(p=>p.id!==me()&&p.photo?.stamp)].sort((a,b)=>a.id-b.id);
  members=posing.map(p=>{
   const item=p.photo,look=cleanLook(p.look);
   look[37]=item.face;look[38]=item.pose;if(!item.mouth)look[40]=0;
   return {id:p.id,name:p.name,hero:p.hero,look,dish:item.dish}
  });
  const key=JSON.stringify(members);
  if(lastRender!==key){lastRender=key;paint()}
  const status=list.map(p=>[p.id,p.name,p.photo?.ready,p.photo?.stamp]).join('|')+my.ready+my.stamp;
  if(roster!==status){
   roster=status;
   $('#bpCount').textContent='Trong ảnh · '+members.length+'/4';
   const row=$('#bpPeople');row.replaceChildren();
   for(let i=0;i<4;i++){
    const q=posing.find(a=>a.id===i),p=q||list.find(a=>a.id===i);
    const tag=document.createElement('span');tag.className=q?q.photo.ready?'ok':'here':'away';
    tag.textContent=!p?'＋':(q?.photo.ready?'✓ ':'')+(i===me()?'Bạn':p.name);
    tag.title=!p?'Trống':!q?'Chưa vào khung hình':q.photo.ready?'Đã sẵn sàng':'Đang chọn dáng';row.append(tag)
   }
  }
  const done=posing.filter(p=>p.photo.ready).length;
  allSet=posing.length>1&&done===posing.length&&ack;
  by('snap').disabled=!allSet||requesting;
  by('ready').disabled=requesting;
  by('ready').classList.toggle('green',my.ready);
  const txt=my.ready?'Đổi dáng':'Sẵn sàng';by('ready').setAttribute('aria-label',txt);
  if(by('ready').textContent.trim()!==txt)by('ready').innerHTML=icon('ready')+' '+txt;
  const state=requesting?'Đang đồng bộ ảnh…':posing.length<2?'Mời bạn vào Ảnh nhóm bằng mã '+room+'.':!ack?'Đang đồng bộ…':allSet?'Dùng góc máy và sticker của người bấm chụp.':done+'/'+posing.length+' sẵn sàng · Cả nhóm sẽ nhận cùng một ảnh.';
  if($('#bpStatus').textContent!==state)$('#bpStatus').textContent=state
 }
 function change(){
  my.stamp=nonce();refresh();nudge()
 }
 function populate(k,opt,id){
  opt.list.forEach((title,i)=>{if(offer(user,opt.slot,i).owned)pick(k).add(new Option(title,String(i)))});
  pick(k).value=String(id)
 }
 populate('pose',poses,my.pose);populate('face',faces,my.face);
 entries.forEach(([name],i)=>pick('dish').add(new Option(name,String(i))));
 pick('dish').value=String(Math.max(0,entries.findIndex(a=>a[1]===my.dish)));
 $('#bpNote').textContent=entries.length===1?'Làm món trong Bếp 3 Anh Em hoặc lưu công thức vào Sổ món để cầm khi chụp.':'Bạn có thể cầm món vừa làm hoặc một món trong Sổ món.';
 stickerNames.forEach((s,i)=>{
  const b=document.createElement('button');b.dataset.stamp=i;b.setAttribute('aria-label',s);
  const c=document.createElement('canvas');c.width=c.height=108;c.getContext('2d').drawImage(stamp(i),0,0,108,108);b.append(c);$('#stamps').append(b)
 });
 function reflect(){
  for(const el of all('[data-tab]'))el.setAttribute('aria-pressed',Number(el.dataset.tab)===page);
  for(const el of all('[data-page]'))el.hidden=Number(el.dataset.page)!==page;
  for(const field of ['filter','bg'])for(const el of all('[data-'+field+']'))el.setAttribute('aria-pressed',Number(el.dataset[field])===o[field]);
  const decal=o.stickers[chosen],sel=$('#focusSticker');
  sel.hidden=page!==3||!decal;$('#bpAdjust').hidden=!decal;$('#bpStickerTip').hidden=!!decal;
  if(decal){sel.style.left=decal.x*100+'%';sel.style.top=decal.y*100+'%';sel.style.height=decal.size*100+'%';sel.style.rotate=decal.angle+'deg'}
  for(const el of all('[data-slide]')){
   const key=el.dataset.slide;el.value=key in o?o[key]:decal?.[key]??0
  }
 }
 root.onchange=e=>{
  if(locked||requesting)return;
  const el=e.target,k=el.dataset.s;
  if(k){
   if(k==='dish')my.dish=entries[Number(el.value)][1];
   else{my[k]=Number(el.value);if(k==='face')my.mouth=false}
   my.ready=false;change()
  }else if(el.id==='bpNames'){o.names=el.checked;paint()}
 };
 root.oninput=e=>{
  const key=e.target.dataset.slide;if(!key||locked||requesting)return;
  const target=key in o?o:o.stickers[chosen];
  if(target){target[key]=Number(e.target.value);paint();reflect()}
 };
 root.onclick=async e=>{
  if(locked||requesting)return;
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;tone();
  if('tab' in d){page=Number(d.tab);reflect();$('#bpPanels').scrollTop=0;return}
  if('stamp' in d){
   if(o.stickers.length>=16){toast('Mỗi ảnh gắn được 16 sticker.');return}
   const n=o.stickers.length;
   o.stickers.push({id:Number(d.stamp),x:[.21,.79,.39,.61][n%4],y:[.17,.85,.32,.68][Math.floor(n/4)],size:.17,angle:n%2?12:-12});chosen=n
  }
  if('bg' in d)o.bg=Number(d.bg);
  if('filter' in d)o.filter=Number(d.filter);
  if(d.b==='remove'&&chosen!==-1){o.stickers.splice(chosen,1);chosen=-1}
  if(d.b==='reset')Object.assign(o,{yaw:0,pitch:6,zoom:100});
  if(d.b==='invite'){inviteOnline();return}
  if(d.b==='ready'){my.ready=!my.ready;change();return}
  if(d.b==='snap'&&allSet){
   requesting=true;refresh();
   try{
    const stamps=Object.fromEntries(people().filter(p=>p.photo?.stamp).map(p=>[p.id,p.photo.stamp]));
    const r=await shoot({stamps,style:o});
    if(active())refresh(r.players,r.shot)
   }catch(err){if(active()&&!locked)toast(err.status?err.message:'Chưa chụp được. Hãy thử lại nhé!')}
   finally{requesting=false;refresh()}
   return
  }
  reflect();paint()
 };
 const xy=e=>{const r=preview.getBoundingClientRect();return [(e.clientX-r.left)/Math.max(1,r.width),(e.clientY-r.top)/Math.max(1,r.height)]};
 preview.onpointerdown=e=>{
  if(!e.isPrimary||locked||requesting)return;
  const [x,y]=xy(e);preview.setPointerCapture(e.pointerId);
  chosen=o.stickers.findLastIndex(s=>Math.hypot((x-s.x)*4/3,y-s.y)<Math.max(.083,s.size*.55));
  const sticker=o.stickers[chosen];
  if(sticker)page=3;
  drag={id:e.pointerId,x,y,yaw:o.yaw,pitch:o.pitch,sticker,dx:x-(sticker?.x||0),dy:y-(sticker?.y||0)};reflect()
 };
 preview.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id||locked||requesting)return;
  const [x,y]=xy(e);
  if(drag.sticker){
   drag.sticker.x=clamp(x-drag.dx,.025,.975);drag.sticker.y=clamp(y-drag.dy,.025,.975)
  }else{
   o.yaw=clamp(Math.round(drag.yaw+(x-drag.x)*69),-30,30);
   o.pitch=clamp(Math.round(drag.pitch+(y-drag.y)*46),-10,28)
  }
  reflect();paint()
 };
 preview.onlostpointercapture=()=>{drag=null};
 function capture(shot){
  locked=true;seen=shot.id;cancelAnimationFrame(raf);raf=0;
  const count=$('#bpCountdown'),paper=$('#paper'),status=$('#bpStatus');
  $('#focusSticker').hidden=true;count.hidden=false;
  status.textContent='Cả nhóm nhìn vào ống kính nhé!';
  root.classList.add('shooting');
  const until=performance.now()+shot.at-shot.now;
  art.render(preview,shot.group,shot.style);
  function countdown(){
   const seconds=clamp(Math.ceil((until-performance.now())/1000),0,3);
   if(seconds){
    if(count.textContent!==String(seconds)){count.textContent=seconds;tone(600,.08,800)}
    return
   }
   clearInterval(timer);count.textContent='♥';chime();
   const out=document.createElement('canvas');out.width=1440;out.height=1080;
   art.render(out,shot.group,shot.style);
   out.toBlob(blob=>{
    if(!active())return;
    url=blob?URL.createObjectURL(blob):out.toDataURL('image/png');
    root.classList.remove('shooting');root.classList.add('printed');
    const photo=new Image();photo.alt='Ảnh chụp chung của nhóm';photo.src=url;
    paper.replaceChildren(photo);
    $('#bpCount').textContent='Đã chụp · '+shot.group.length+' người';
    by('invite').hidden=true;
    $('.boothEdit').innerHTML='<div id="bpResult"><b>Ảnh của chúng mình</b><span>1440 × 1080 px · Có thể nhấn giữ ảnh để lưu.</span><a download="Anh-3-nhom-'+room+'.png">Tải ảnh nhóm PNG</a><button>Chụp lại</button></div>';
    $('#bpResult a').href=url;
    $('#bpResult button').onclick=()=>{dispose();reopen({my,o})};
    nudge()
   },'image/png')
  }
  timer=setInterval(countdown,100);countdown()
 }
 reflect();refresh();nudge();
 return {send,active,refresh,dispose}
}

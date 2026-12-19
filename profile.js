import {deviceFields} from './preferences.js?v=f5ec3b22d9bd';
import {installButton,bindInstall} from './mobile.js?v=f5ec3b22d9bd';
import {symbol} from './symbols.js?v=f5ec3b22d9bd';
import {player} from './player.js?v=f5ec3b22d9bd';
function creator(){return import('./creator.js?v=f5ec3b22d9bd')}
function welcome(root){
 for(const [n,c] of [...root.children].entries()){
  const image=new Image();
  image.onload=()=>c.getContext('2d').drawImage(image,0,0);
  image.src='art/welcome-'+n+'.webp'
 }
}
const read=(k,def=null)=>{try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}};
const remove=k=>{try{localStorage.removeItem(k)}catch{}};
export let firstVisit=false;
let loginName='',preferencesKey='';
function progressData(user){
 const data={...user};
 for(const key of deviceFields)delete data[key];
 return data
}
let session='',rev=0,dirty=false,status='',inFlight,timer,last='',cacheKey='',conflict=false,serverRev=0,expired=false;
export function roomHeaders(op){
 return (op==='create'||op==='join'||op==='duel'||op==='pantry'||op==='plaza'||op==='roomChat')?{'X-Game-Session':session}:{}
}
async function api(op,payload={}){
 const body=JSON.stringify({op,...payload});
 const auth=op==='save'||op==='backup'?{'X-Game-Session':session}:{};
 const response=await fetch('https://chibi-blast-dao-may.lebaothien19032003.workers.dev/api/profile',{credentials:'omit',referrerPolicy:'no-referrer',method:'POST',headers:{'Content-Type':'application/json',...auth},body,
  redirect:'error',cache:'no-store',signal:AbortSignal.timeout(16000),keepalive:op==='save'&&new Blob([body]).size<60000});
 const r=await response.json();
 if(!response.ok)throw Object.assign(new Error(r.error),{status:response.status,rev:r.rev});
 if(['new','load'].includes(op)&&(!r.session||!r.data))throw Error('Missing game service');
 return r
}
const pinBox=(id,label)=>`<label class="pinLabel" for="${id}">${label}</label><div class="keyField">
 <input id="${id}" type="password" inputmode="numeric" pattern="[0-9]{6}" autocomplete="off" maxlength="6" autocapitalize="off" spellcheck="false" placeholder="○ ○ ○ ○ ○ ○">
 <button type="button" data-show="${id}" aria-label="Hiện mã" title="Hiện mã">${symbol("show")}</button></div>`;
function activate(r){
 session=r.session;rev=r.rev;status='Đã lưu trên máy chủ';
 cacheKey='anh3.d1.pending.'+session.split('.')[0].slice(0,24);
 const pending=read(cacheKey);
 let data=r.data;
 if(pending?.data&&pending.data.hero===data.hero){
  if(pending.rev===r.rev){data=pending.data;dirty=true;status='Đang lưu tiếp tiến độ trên máy này…'}
  else if(JSON.stringify(progressData(data))===JSON.stringify(progressData(pending.data)))remove(cacheKey);
  else{conflict=true;serverRev=r.rev;rev=pending.rev;data=pending.data;dirty=true;status='Máy chủ có bản mới hơn.'}
 }
 preferencesKey=cacheKey+'.device';
 last=JSON.stringify(progressData(data));
 const prefs=read(preferencesKey,{});
 const u=player(data);
 for(const key of deviceFields)if(prefs[key]!==undefined)u[key]=prefs[key];
 return u
}
export const offline=location.hostname==='appassets.androidplatform.net'||new URL(location.href).searchParams.has('may');
if(offline)document.body.classList.add('offline3');
const localKey='anh3.d1.local.v1';
export function resume(){
 return new Promise((resolve,reject)=>{
  const root=document.querySelector('#gate'),brand=document.querySelector('#brand');
  const $=s=>root.querySelector(s);
  if(offline){
   const old=read(localKey);
   if(old){root.remove();resolve(player(old));return}
   const create=async()=>{
    const {createPlayer}=await creator();
    createPlayer(root,null,()=>{root.querySelector('#firstName')?.focus()},u=>{
     firstVisit=true;u.heroNames={[u.hero]:u.name};root.remove();resolve(player(u))
    });
    $('#choosePin').textContent='Vào chơi';
    $('#returnGate').hidden=true;
    $('.firstTitle span').textContent='3 Anh Em'
   };
   create().catch(reject);return
  }
  const invite=new URL(location.href).searchParams.has('phong')||new URL(location.href).searchParams.has('bep')||new URL(location.href).searchParams.has('dau');
  let busy=false;
  function screen(mode='load',draft=null){
   const start=mode==='load';
   const pin='<label class="pinLabel" for="accountName">'+(start?'Tên tài khoản':'Tên đăng nhập · Có thể đổi tại đây')+'</label><input id="accountName" autocomplete="username" placeholder="Nhập tên tài khoản" minlength="3" maxlength="24" autocapitalize="off" spellcheck="false">';
   root.className='entering'+(start?'':' shortHero');
   root.innerHTML=`<section class="welcome">
    <div class="intro">
     <div id="mark"></div>
     <div class="pair${start?' triple':' single'}" role="img" aria-label="${start?'Ba nhân vật, một nam và hai nữ':'Nhân vật bạn chọn'}">${'<canvas width="480" height="500"></canvas>'.repeat(start?3:1)}</div>
    </div>
    <form class="sheet" novalidate>

      <h1>${start?'Chào bạn!':'Tạo tài khoản'}</h1>
      ${start&&invite?'<p class="subtitle">Đăng nhập để vào phòng</p>':''}
      ${pin}
      ${pinBox('gamePass','Mật khẩu 6 số')}
      ${start?'':pinBox('repeatPass','Nhập lại mật khẩu')}
      ${start?'<div class="loginOptions"><label><input id="rememberName" type="checkbox"> Nhớ tên</label><button id="forgot" type="button">Quên mật khẩu?</button></div>':''}
      <p role="alert" class="warn"></p>
      <button type="submit" class="sun">${symbol(start?'enter':'lock')}${start?'Vào chơi':'Tạo tài khoản'} </button>
      ${start?'<button type="button" id="createGame" class="sea">'+symbol('add')+' Tạo tài khoản</button><div class="gateLinks"><button type="button" id="playLocal">Chơi trên máy</button>'+installButton+'</div>':'<button type="button" id="goBack">'+symbol('prev')+' Quay lại</button>'}
    </form></section>`;
   $('#mark').append(brand);
   if(start){welcome($('.pair'));bindInstall(root);$('#playLocal').onclick=()=>location.assign(location.pathname+'?may=1')}else import('./doll.js?v=f5ec3b22d9bd').then(({portrait3d})=>{if($('canvas'))portrait3d($('canvas'),draft?.hero||0,draft?.look||player().look)}).catch(()=>{});
   async function edit(){
    if(busy)return;
    busy=true;
    try{
     const {createPlayer}=await creator();
     createPlayer(root,draft,()=>screen(),u=>screen('new',u))
    }catch{warn('Không tải được phòng tạo nhân vật. Hãy thử lại.')}
    finally{busy=false}
   }
   if(!start&&draft?.name)$('#accountName').value=draft.name;
   if(start){
    const name=read('anh3.lastName','');
    $('#rememberName').checked=!!name;$('#accountName').value=name;
    $('#rememberName').onchange=()=>{if(!$('#rememberName').checked)remove('anh3.lastName')};
    $('#forgot').onclick=()=>recovery(api,$('#accountName').value.trim());
    $('#createGame').onclick=edit
   }
   else $('#goBack').onclick=edit;
   for(const b of root.querySelectorAll('[data-show]')){
    const input=$('#'+b.dataset.show);
    b.onclick=()=>{
     input.type=input.type==='text'?'password':'text';b.innerHTML=symbol(input.type==='text'?'hide':'show');b.title=(input.type==='text'?'Ẩn ':'Hiện ')+(b.dataset.show.endsWith('Pass')?'mật khẩu':'mã');b.setAttribute('aria-label',b.title)
    };
    input.oninput=()=>{input.value=input.value.replace(/[^0-9]/g,'').slice(0,6);$('.warn').textContent=''}
   }
   const warn=message=>{$('.warn').textContent=message};
   $('form').onsubmit=async e=>{
    e.preventDefault();if(busy)return;
    const account=$('#accountName').value.trim();
    if(account.length<3){warn('Tên tài khoản cần ít nhất 3 ký tự.');$('#accountName').focus();return}
    const password=$('#gamePass').value;
    if(!/^\d{6}$/.test(password)){warn('Mật khẩu cần đúng 6 chữ số.');$('#gamePass').focus();return}
    if(!start&&password!==$('#repeatPass').value){warn('Hai mật khẩu chưa giống nhau.');$('#repeatPass').focus();return}
    const payload={password,account};
    if(draft){draft.heroNames={[draft.hero]:draft.name};payload.data=progressData(draft)}
    busy=true;warn('');
    const button=$('.sun'),text=button.innerHTML;button.textContent='Đang kết nối…';
    for(const b of root.querySelectorAll('button,input'))b.disabled=true;
    try{
     const r=await api(start?'load':'new',payload);
     firstVisit=!start&&!invite;loginName=account;
     if(start&&$('#rememberName').checked)try{localStorage.setItem('anh3.lastName',JSON.stringify(account))}catch{}
     const user=activate(r);
     document.querySelector('#tools').before(brand);
     root.remove();resolve(user)
    }catch(error){
     warn(error.status?error.message:'Không kết nối được với máy chủ lưu game. Hãy thử lại.');

     button.innerHTML=text;
     for(const b of root.querySelectorAll('button,input'))b.disabled=false;
     busy=false
    }
   }
  }
  screen()
 })
}
export function playerCloud({user,toast,panel,act}){
 const badge=document.querySelector('#cardLink');
 if(offline){
  const save=()=>{try{localStorage.setItem(localKey,JSON.stringify(user));badge.textContent='✓ Trên máy'}catch{toast('Không đủ chỗ lưu trên máy.')}};
  return {save,actions:{account:()=>panel('Chơi trên máy','<p>Tiến độ lưu trên thiết bị này. Xóa dữ liệu ứng dụng sẽ xóa tiến độ.</p>'+(location.hostname==='appassets.androidplatform.net'?'':act('online','Đăng nhập online','blue primary'))+act('close','Đóng','yellow primary')),online:()=>location.assign(location.pathname)}}
 }
 let rejected=false;
 function update(msg){
  status=msg;
  badge.textContent=conflict?'! Kiểm tra lưu':dirty?'● Chờ lưu':'✓ Đã lưu';
  badge.title='Tiến độ và tài khoản';
  const el=document.querySelector('#syncNote');if(el)el.textContent=msg
 }
 function cache(){
  try{localStorage.setItem(cacheKey,JSON.stringify({rev,data:progressData(user)}))}
  catch{toast('Không thể lưu tạm trên máy.')}
 }
 function save(){
  const prefs=Object.fromEntries(deviceFields.map(k=>[k,user[k]]));
  try{localStorage.setItem(preferencesKey,JSON.stringify(prefs))}catch{toast('Không lưu được cài đặt máy này.')}
  const data=JSON.stringify(progressData(user));if(data===last)return;
  last=data;dirty=true;
  if(conflict){cache();if(!rejected)update('Máy khác có bản mới. Chọn bản muốn giữ trước khi tiếp tục.');return}
  cache();update('Đang lưu…');clearTimeout(timer);timer=setTimeout(upload,500)
 }
 async function upload(){
  clearTimeout(timer);
  if(!dirty||conflict||expired)return;
  if(inFlight)return inFlight;
  const snap=last;
  inFlight=api('save',{data:JSON.parse(snap),rev}).then(r=>{
   rev=r.rev;dirty=last!==snap;
   if(dirty)cache();else remove(cacheKey);
   update(dirty?'Đang lưu…':'Đã lưu trên máy chủ')
  }).catch(e=>{
   conflict=e.status===409||e.status===422;
   if(e.status===422)rejected=true;
   if(conflict)serverRev=e.rev;
   if(e.status===401)expired=true;
   update(e.status===422?'Vàng hoặc vật phẩm đã thay đổi. Dùng tiến độ máy chủ để tiếp tục. Cài đặt máy này vẫn được giữ.':conflict?'Máy khác đã lưu bản mới. Chọn bản muốn giữ.':e.status?e.message:'Đã lưu tạm. Đang chờ kết nối.');
   if(!e.status||e.status>=500)timer=setTimeout(upload,16000)
  }).finally(()=>{inFlight=null;if(!conflict&&last!==snap)timer=setTimeout(upload,500)});
  return inFlight
 }
 async function flush(){
  save();await inFlight;if(dirty)await upload()
 }
 function account(){
  panel('Tiến độ của bạn','<div class="cardForm"><p id="syncNote"></p><p>Tiến độ tự lưu theo tài khoản. Giữ kín mật khẩu, chỉ gửi mã phòng cho bạn bè.</p>'+
   (expired?act('reenter','Đăng nhập lại','yellow primary'):conflict?(rejected?'':act('chooseLocal','Thử lưu lại tiến độ máy này','yellow primary'))+act('chooseRemote','Dùng tiến độ máy chủ','blue primary'):act('flush','Lưu ngay','yellow primary'))+
   act('backup','Lấy mã khôi phục','light primary')+act('signout','Đăng xuất','light primary')+'</div>','account');
  update(status)
 }
 window.addEventListener('online',upload);
 window.addEventListener('pagehide',()=>{save();upload()});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){save();upload()}});
 update(status);if(conflict)setTimeout(account,50);if(dirty&&!conflict)timer=setTimeout(upload,650);
 return {save,
  async beforePayment(){
   await flush();
   if(conflict||expired)throw Object.assign(Error('Kiểm tra lưu trong Tài khoản rồi mở lại bếp.'),{status:412});
   if(dirty)throw Error('Đang chờ lưu');
   return rev
  },
  confirmPayment(next){rev=Math.max(rev,next)},
  actions:{account,backup:()=>recovery(api,loginName,true),reenter:()=>location.reload(),flush:async()=>{await flush();account()},
  signout:async()=>{await flush();if(dirty){account();toast('Chờ lưu xong trước khi thoát nhé.');return}location.reload()},
  chooseLocal:async()=>{
   if(!confirm('Dùng tiến độ trên máy này thay cho bản đã lưu trên máy chủ?'))return;
   if(!serverRev){toast('Hãy tải lại trang để xác thực.');return}
   rev=serverRev;conflict=false;cache();await flush();account()
  },
  chooseRemote:()=>{if(confirm('Bỏ bản chưa đồng bộ trên máy này và tải lại từ máy chủ?')){remove(cacheKey);last=JSON.stringify(progressData(user));dirty=false;location.reload()}}
 }}
}

async function recovery(api,account,backup=false){
 const {openRecovery}=await import('./recovery.js?v=f5ec3b22d9bd');
 openRecovery(api,account,backup)
}

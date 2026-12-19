import {symbol} from './symbols.js?v=304be214ad49';
export const androidApp=/Anh3Android\//.test(navigator.userAgent);
const homeScreen=androidApp||navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isMobile=apple||/Android|Mobile|Mobi/i.test(navigator.userAgent);
const platform=apple?'ios':/Android/.test(navigator.userAgent)?'android':'ios';
const logo='<img width="62" height="62" src="app/anh3-180.png" alt="3 Anh Em">';
const share='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9H4v12h16V9h-3M12 14V2m-5 5 5-5 5 5"/></svg>';
const down='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16v4h16v-4M12 2v13m-5-5 5 5 5-5"/></svg>';
export const installButton=homeScreen?'':'<button type="button" id="installGame">'+down+'Tải / Cài game</button>';
document.documentElement.classList.toggle('asApp',homeScreen);

function markInstallSeen(){try{sessionStorage.setItem('anh3.installSeen','1')}catch{}}
function hasSeenInstall(){try{return sessionStorage.getItem('anh3.installSeen')==='1'}catch{return false}}

function showInstall(){
 if(document.querySelector('#installGuide'))return;
 markInstallSeen();
 const d=document.createElement('dialog');d.id='installGuide';d.setAttribute('aria-labelledby','installHeading');
 d.innerHTML='<div class="installTop">'+logo+'<div><small>3 ANH EM</small><h2 id="installHeading">Tải &amp; Cài 3 Anh Em</h2></div><button aria-label="Đóng" class="exit">×</button></div>'+
 '<div class="installBody"><div class="devices"><button data-device="android">Android (APK)</button><button data-device="ios">iPhone / iPad</button></div>'+
 '<div id="mobileHow"></div><p class="phoneNote">Bản web và ứng dụng Android hỗ trợ chơi online cùng bạn bè. Nhấn nút bên dưới để chơi ngay trên trình duyệt.</p><button class="playNow">Chơi ngay trên web '+symbol('next')+'</button></div>';
 document.body.append(d);
 function select(device){
  for(const b of d.querySelectorAll('[data-device]'))b.setAttribute('aria-pressed',String(b.dataset.device===device));
  d.querySelector('#mobileHow').innerHTML=device==='ios'?
   '<p class="phoneNote" style="margin:.75em 0 .25em">iPhone / iPad cài trực tiếp qua <b>Safari</b> thành app toàn màn hình (không cần file APK):</p><ol><li>Mở trang này trong trình duyệt <b>Safari</b>.</li><li>Nhấn nút <b>Chia sẻ</b> '+share+' ở thanh dưới cùng (hoặc menu <b>•••</b>).</li><li>Chọn <b>Thêm vào MH chính</b>, bật <b>Mở dưới dạng ứng dụng web</b> (nếu có), rồi nhấn <b>Thêm</b>.</li></ol>':
   '<div id="androidApk"></div><ol><li>Nhấn nút <b>Tải 3 Anh Em.apk</b> ở trên rồi mở file <b>.apk</b> vừa tải để cài ứng dụng.</li><li>Hoặc cài nhanh bản web: mở bằng <b>Chrome</b> → nhấn <b>⋮</b> → chọn <b>Cài đặt ứng dụng</b> / <b>Thêm vào màn hình chính</b>.</li><li>Mở biểu tượng <b>3 Anh Em</b> để chơi toàn màn hình.</li></ol>';
  if(device==='android'){
   // Only offer a native APK that is actually published on this server.
   const target=d.querySelector('#androidApk');
   fetch('./3%20Anh%20Em.apk',{method:'HEAD',cache:'no-store'}).then(r=>{
    if(r.ok && /application\/(vnd\.android\.package-archive|octet-stream)/i.test(r.headers.get('content-type')||'') && target.isConnected){
     target.innerHTML='<a class="apkGet" href="./3%20Anh%20Em.apk" download="3 Anh Em.apk">'+down+' Tải 3 Anh Em.apk · Android</a>';
    }
   }).catch(()=>{})
  }
 }
 select(platform);
 d.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.device)select(b.dataset.device);else d.close()
 };
 d.onclose=()=>d.remove();d.showModal()
}
export function bindInstall(root){
 const b=root.querySelector('#installGame');if(!b)return;
 b.onclick=showInstall;
 if(new URLSearchParams(location.search).get('cai')==='1'){
  const url=new URL(location.href);url.searchParams.delete('cai');
  history.replaceState(null,'',url.pathname+url.search);showInstall()
 }
}
function autoPromptMobile(){
 if(isMobile && !homeScreen && !hasSeenInstall() && new URLSearchParams(location.search).get('cai')!=='1'){
  showInstall();
 }
}
if(document.readyState==='loading')window.addEventListener('DOMContentLoaded',()=>setTimeout(autoPromptMobile,120),{once:true});
else setTimeout(autoPromptMobile,120);

export async function shareRoom(link,copy){
 if(androidApp){location.href='anh3://share'+new URL(link,location.href).search;return}
 if(navigator.share){
  try{await navigator.share({title:'3 Anh Em',text:'Vào 3 Anh Em chơi cùng mình nhé!',url:link});return}
  catch(e){if(e.name==='AbortError')return}
 }
 await copy(link)
}
window.anh3Back=()=>{
 const d=Array.from(document.querySelectorAll('dialog[open]')).at(-1);
 if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();return true}
 const chat=document.querySelector('#gameChat:not([hidden]) .gcClose');
 if(chat){chat.click();return true}
 const b=document.querySelector('#returnGate,#goBack,#duels:not([hidden]) [data-pvp=back],#battle:not([hidden]) [data-act=pause],#maze:not([hidden]) [data-m=exit]');
 if(b){b.click();return true}
 if(document.querySelector('#kitchen:not([hidden])')){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return true}
 return false
};
if('serviceWorker' in navigator && window.top===window.self&&!androidApp){
 const register=()=>navigator.serviceWorker.register('./sw.js?v=304be214ad49',{updateViaCache:'none'}).catch(()=>{});
 if(document.readyState==='complete')register();
 else window.addEventListener('load',register,{once:true})
}

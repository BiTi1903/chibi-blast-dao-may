import {symbol} from './symbols.js?v=island3d1';
export const androidApp=/Anh3Android\//.test(navigator.userAgent);
const homeScreen=androidApp||navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const platform=apple?'ios':/Android/.test(navigator.userAgent)?'android':'ios';
const logo='<img width="62" height="62" src="app/anh3-180.png" alt="Anh 3">';
const share='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9H4v12h16V9h-3M12 14V2m-5 5 5-5 5 5"/></svg>';
const down='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16v4h16v-4M12 2v13m-5-5 5 5 5-5"/></svg>';
export const installButton=homeScreen?'':'<button type="button" id="installGame">'+down+'Cài game</button>';
document.documentElement.classList.toggle('asApp',homeScreen);

function showInstall(){
 if(document.querySelector('#installGuide'))return;
 const d=document.createElement('dialog');d.id='installGuide';d.setAttribute('aria-labelledby','installHeading');
 d.innerHTML='<div class="installTop">'+logo+'<div><small>ĐẢO 3ANHEM</small><h2 id="installHeading">Cài Anh 3</h2></div><button aria-label="Đóng" class="exit">×</button></div>'+
 '<div class="installBody"><div class="devices"><button data-device="ios">iPhone / iPad</button><button data-device="android">Android</button></div>'+
 '<div id="mobileHow"></div><p class="phoneNote">Bản web cần mạng. APK 3D cần kết nối mạng.</p><button class="playNow">Vào màn hình chơi '+symbol('next')+'</button></div>';
 document.body.append(d);
 function select(device){
  for(const b of d.querySelectorAll('[data-device]'))b.setAttribute('aria-pressed',String(b.dataset.device===device));
  d.querySelector('#mobileHow').innerHTML=device==='ios'?
   '<ol><li>Mở trang này trong <b>Safari</b>.</li><li>Nhấn nút <b>Chia sẻ</b> '+share+'. Nếu chưa thấy, mở menu <b>•••</b>.</li><li>Chọn <b>Thêm vào MH chính</b>. Bật <b>Mở dưới dạng ứng dụng web</b> nếu có, rồi nhấn <b>Thêm</b>.</li></ol>':
   '<div id="androidApk"></div><ol><li>Mở trang này trong <b>Chrome</b>.</li><li>Nhấn menu <b>⋮</b> và chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</li><li>Mở biểu tượng <b>Anh 3</b> để chơi.</li></ol>'
  if(device==='android'){
   // Only offer a native APK that is actually published on this server.
   const target=d.querySelector('#androidApk');
   fetch('./anh-3-3d.apk',{method:'HEAD',cache:'no-store'}).then(r=>{
    if(r.ok && /application\/vnd\.android\.package-archive/i.test(r.headers.get('content-type')||'') && target.isConnected){
     target.innerHTML='<a class="apkGet" href="./anh-3-3d.apk" download="Anh-3-3D.apk">'+down+' Tải APK 3D · Chơi online</a>';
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
export async function shareRoom(link,copy){
 if(androidApp){location.href='anh3://share'+new URL(link).search;return}
 if(navigator.share){
  try{await navigator.share({title:'Anh 3',text:'Vào Đảo 3anhem chơi cùng mình nhé!',url:link});return}
  catch(e){if(e.name==='AbortError')return}
 }
 await copy(link)
}
window.anh3Back=()=>{
 const d=Array.from(document.querySelectorAll('dialog[open]')).at(-1);
 if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();return true}
 const b=document.querySelector('#returnGate,#goBack,#duels:not([hidden]) [data-pvp=back],#battle:not([hidden]) [data-act=pause],#maze:not([hidden]) [data-m=exit]');
 if(b){b.click();return true}
 if(document.querySelector('#kitchen:not([hidden])')){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return true}
 return false
};
if('serviceWorker' in navigator && window.top===window.self&&!androidApp){
 const register=()=>navigator.serviceWorker.register('./sw.js?v=island3d1',{updateViaCache:'none'}).catch(()=>{});
 if(document.readyState==='complete')register();
 else window.addEventListener('load',register,{once:true})
}

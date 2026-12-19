const switches={sound:'Âm thanh',assist:'Ngắm tự động',largeTouch:'Nút lớn',leftHand:'Bắn bên trái',mazeGuide:'Chỉ đường khi chơi đơn',colorAssist:'Tìm màu · Tăng tương phản'};
const sliders={
 fxVolume:['Hiệu ứng',85],musicVolume:['Nhạc nền',70],
 sensitivity:['Độ nhạy ngắm',50],controlSize:['Cỡ nút bắn',50],mazeLight:['Độ sáng',45]
};
export const deviceFields=[...Object.keys(switches),...Object.keys(sliders),'graphics','thirdKitchen','mazeMusic','gunView'];
export function controlsLayout(user){
 document.body.classList.toggle('leftHand',!!user.leftHand);
 document.body.style.setProperty('--aim-scale',String(.70+(user.controlSize??50)*.006))
}

export function preferences({user,act,panel,modal,save,tone,mix}){
 const quality=['auto','speed','detail'].map((v,i)=>{
  const on=(user.graphics||'auto')===v;
  return `<button data-act="graphics" data-id="${i}" aria-pressed="${on}" class="${on?'blue':'light'}">${['Tự động','Mượt','Nét'][i]}</button>`
 }).join('');
 function option(k){
  if(switches[k])return '<div class="row">'+switches[k]+act(k,user[k]?'Bật':'Tắt',user[k]?'blue':'flat')+'</div>';
  const [title,start]=sliders[k],v=user[k]??start;
  return `<label class="row">${title}<input type="range" min="0" max="100" data-volume="${k}" value="${v}"><output>${v}</output></label>`
 }
 const sections=[['Âm thanh','sound','fxVolume','musicVolume'],['Điều khiển súng','assist','largeTouch','leftHand','sensitivity','controlSize'],['Mê cung','mazeGuide','mazeLight'],['Trợ năng','colorAssist']];
 const list=sections.map(([title,...keys])=>'<section><h3>'+title+'</h3>'+keys.map(option).join('')+'</section>').join('');
 const views=['Pixel','3D'].map((name,i)=>{
  const active=(user.gunView==='3d')===!!i;
  return `<button data-act="chooseView" data-id="${i}" aria-pressed="${active}" class="${active?'blue':'light'}">${name}</button>`
 }).join('');
 const scroll=modal.querySelector('.preferences')?modal.scrollTop:0;
 panel('Cài đặt','<div class="preferences"><div class="quality"><b>Đấu súng</b><div>'+views+'</div><b>Chất lượng hình ảnh</b><div>'+quality+'</div></div>'+list+'</div>'+act('help','Cách chơi','light primary'),'settings');
 modal.scrollTop=scroll;
 for(const el of modal.querySelectorAll('[data-volume]')){
  el.oninput=()=>{
   user[el.dataset.volume]=Number(el.value);
   el.nextElementSibling.value=el.value;
   if(el.dataset.volume.endsWith('Volume'))mix()
  };
  el.onchange=()=>{controlsLayout(user);save();tone()}
 }
}

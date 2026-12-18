export const powers = [
  ['Mưa sao', 'Bắn một chùm 7 ngôi sao xuyên qua đội hình địch theo hướng ngắm.', 'star', 8],
  ['Bão điện', 'Bắn nhanh gấp đôi với đạn vô hạn trong 3 giây.', 'bolt', 12],
  ['Khiên trăng', 'Chặn sát thương trong 3 giây, kể cả khi đang bắn.', 'shield', 11],
  ['Gầm vang', 'Hồi 35 máu và gây 32 sát thương lên đối thủ trong bán kính 190.', 'heart', 13]
];
export const pets = ['Không có', 'Mochi', 'Dâu', 'Susu', 'Bắp'];
export const palette = [
  ['Gốc', '', 0], ['Dâu', '#ff4085', 338], ['Đào', '#ff7546', 15],
  ['Mật ong', '#ffc62f', 43], ['Bạc hà', '#39dfa3', 158], ['Biển', '#29c9fa', 194],
  ['Lưu ly', '#647aff', 231], ['Nho', '#aa62f6', 269], ['Hồng phấn', '#ffadcf', 334],
  ['Băng', '#b3f9ff', 181]
];
export const trails = ['Sao nhỏ', 'Trái tim', 'Bong bóng', 'Tia chớp'];
export const cheeks = ['Tự nhiên', 'Má hồng', 'Ánh sao', 'Trái tim'];
export const bindings = {
  up:'KeyW', left:'KeyA', down:'KeyS', right:'KeyD',
  shoot:'Space', reload:'KeyR', dash:'ShiftLeft', burst:'KeyE'
};
export const keyTitles = {
  up:'Đi lên',left:'Sang trái',down:'Đi xuống',right:'Sang phải',
  shoot:'Bắn',reload:'Nạp đạn',dash:'Lướt',burst:'Kỹ năng'
};
export function keyLabel(code) {
  if (code === 'Space') return 'Space';
  if (code === 'ShiftLeft') return 'Shift';
  if (code === 'ShiftRight') return 'Shift P';
  return code.replace(/^(Key|Digit)/,'');
}
export const initialRules = {duration:90,goal:10,difficulty:1,bots:3};
export const settingsDefaults = {
  effects:true, shake:false, numbers:true, aimLine:true, lefty:false,
  volume:70, stickSize:100, touch:'auto', autoFire:false
};
export function petIcon(index) {
  if (!index) return '';
  return '<span aria-hidden="true" class="cloudPet p'+index+'"></span>';
}
export function decorate(root,count=16){
  if (!root || document.body.classList.contains('calm')) return;
  const parts = document.createDocumentFragment();
  for (let i=0; i<count; i++){
    const particle = document.createElement('i');
    const angle = Math.PI*2*i/count;
    const radius = 42 + Math.random()*110;
    particle.className='popStar';
    particle.style.setProperty('--dx',Math.cos(angle)*radius+'px');
    particle.style.setProperty('--dy',Math.sin(angle)*radius+'px');
    particle.style.background=['#ffd129','#ff75ae','#ffffff','#67eeff'][i%4];
    parts.append(particle);
    setTimeout(()=>particle.remove(),850);
  }
  root.append(parts);
}
export function sky(){
  const layer=document.querySelector('#weather');
  for (let i=0;i<32;i++){
    const bit=document.createElement('i');
    bit.className=i<19?'petal':'twinkle';
    bit.style.left=(i*71%100)+'%';
    bit.style.top=(i<19?-6:(i*47%62+12))+'%';
    bit.style.setProperty('--size',(.45+i%5*.16)+'em');
    bit.style.animationDuration=(i<19?10+i%8:2+i%3)+'s';
    bit.style.animationDelay=(-i*1.87)+'s';
    layer.append(bit);
  }
}

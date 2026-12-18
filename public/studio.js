import {spin} from './view.js';
import {features,levelOf,skin,milestones,neededLevel,normalizeStyle,randomStyle,requirement} from './closet.js';
import {drawBlaster} from './doll.js';
import {ic, drawHero, names, colors} from './art.js';
import {pets, palette, trails, cheeks, powers, bindings, keyLabel, keyTitles, petIcon, decorate, initialRules} from './cloud.js';

const $ = selector => document.querySelector(selector);
const button = (action, text, cls='', value='', disabled=false) =>
  `<button data-tool="${action}" data-value="${value}" class="${cls}" ${disabled?'disabled':''}>${text}</button>`;
const pick = (action, title, value, selected) =>
  button(action, title, 'chip'+(selected===value?' on':''), value);
const group = (title, content) => `<section class="field"><h3>${title}</h3><div class="picks">${content}</div></section>`;
const parts = [[8,'Tóc'],[9,'Áo'],[10,'Súng']];
const labs = ['Tạo hình','Phối màu','Thú cưng','Bộ đồ','Lên cấp'];
const menus = ['Trải nghiệm','Bàn phím','Cảm ứng'];
const difficulties = ['Dễ','Vừa','Khó'];

export function studio({user, panel, close, save, refresh, chime, toast, tone, esc, owner, setMatch, arenaNames, getMatch}) {
  let draft, page, waiting, match;
  const modal = $('#modal');
  function applySettings(){
    document.body.classList.toggle('calm', !user.effects);
    $('#battle').classList.toggle('lefty',user.lefty);
    $('#battle').dataset.touch=user.touch;
    $('#battle').dataset.pov=user.pov||'3rd';
    const bp=$('#battlePov');if(bp)bp.textContent=user.pov==='1st'?'👁 1P':'👁 3P';
    $('#battle').style.setProperty('--stickScale',user.stickSize/100);
  }
  function showStyle(index=0) {
    draft=[...user.look];
    showLab(index);
  }
  function shadeRow([idx, title]){
    const list=idx===14?skin.map((color,i)=>[features[14][i+1],color]):palette;
    const swatches = list.map(([name, color],i)=>{
      const current = draft[idx]===i;
      return `<button class="swatch ${current?'active':''}" data-tool="shade" data-value="${idx},${i}"
        title="${name}" aria-label="${title} · ${name}" aria-pressed="${current}" style="--swatch:${color||'white'}">${current?ic('check'):i?'':'×'}</button>`;
    });
    return group(title+'<small>'+list[draft[idx]][0]+'</small>',swatches.join(''));
  }
  function paintStyle(){
    const lab=$('#studioView');
    drawHero(lab.querySelector('canvas'), user.hero,draft);
    spin(user.hero,draft);
    lab.querySelector('.studioPal').innerHTML=petIcon(draft[7]);
    lab.style.setProperty('--accent',palette[draft[10]][1]||colors[user.hero]);
    lab.querySelector('.studioFX').dataset.trail=draft[11];
    const motif=['★','♥','●','ϟ'][draft[11]];
    const weapon=lab.querySelector('.miniGun');weapon.hidden=page!==1||!!draft[20];
    const ctx=weapon.getContext('2d');ctx.setTransform(4,0,0,4,0,60);ctx.clearRect(0,-15,50,30);drawBlaster(ctx,user.hero,draft);
    lab.querySelector('.studioFX').innerHTML=(page===1?[0,1,2,3,4]:[]).map(i=>`<i style="--i:${i}">${motif}</i>`).join('');
  }
  function choice(tool,slot,name,value){
    const level=requirement(user,slot,value);
    return pick(tool,name+(level>levelOf(user)?' · C'+level:''),value,draft[slot])
  }
  function feature(slot){
    const [label,...values]=features[slot];
    return group(label,values.map((s,i)=>choice('trait'+slot,slot,s,i)).join(''))
  }
  function labOptions(){
    if(page===0)return feature(20)+(draft[20]?'<p class="note">Siêu sao có tạo hình riêng. Bạn vẫn có thể phối màu, thêm phụ kiện hoặc trở lại Chibi để sửa từng nét.</p>':
      feature(13)+shadeRow([14,'Màu da'])+feature(15)+feature(17)+feature(19));
    if(page===1)return (draft[20]?'':feature(18)+shadeRow([16,'Màu mắt']))+parts.map(shadeRow).join('')+
      group('Gò má',cheeks.map((s,i)=>pick('cheek',s,i,draft[12])).join(''))+
      group('Vệt đạn',trails.map((s,i)=>choice('trail',11,s,i)).join(''));
    if(page===2)return '<div class="petGrid">'+pets.slice(1).map((s,i)=>{
      const need=requirement(user,7,i+1);
      return button('pet',petIcon(i+1)+s+(need>levelOf(user)?'<small>'+ic('lock')+' Cấp '+need+'</small>':''),'opt'+(draft[7]===i+1?' selected':''),i+1)
      }).join('')+'</div>'+pick('pet','Đi một mình',0,draft[7])+
      '<p class="note">Chạm để xem trước. Thú cưng đi cùng bạn ở sảnh, trong trận và cả khi vào bếp.</p>';
    if(page===4)return '<div class="journey"><strong>Cấp '+levelOf(user)+' · '+user.xp%100+'/100 XP</strong><progress value="'+user.xp%100+'" max="100"></progress>'+
      milestones.map((s,i)=>'<div class="'+(i<levelOf(user)?'reached':'')+'">'+ic(i<levelOf(user)?'check':'lock')+'<span><b>Cấp '+(i+1)+'</b> '+s+'</span></div>').join('')+
      '</div><p class="note">Mỗi trận được ít nhất 60 XP. Phục vụ một món được 15 XP. Phụ kiện mở bán theo cấp, mua bằng xu.</p>';
    return '<div class="saves">'+[0,1,2].map(i=>{
      const saved=user.presets[user.hero][i];
      return `<div class="saveRow">
        <canvas width="160" height="164" data-outfit="${i}"></canvas>
        <div>Bộ ${i+1}<small>${saved?pets[saved[7]]:'Trống'}</small></div>
        ${button('store',saved?'Ghi đè':'Lưu','light',i)}
        ${button('restore','Thử','blue',i,!saved)}
      </div>`;
    }).join('')+'</div><p class="note">Mỗi nhân vật lưu được 3 bộ, gồm cả phụ kiện và thú cưng. Bấm Lưu để giữ bộ đang xem.</p>';
  }
  function updateLab(){
    paintStyle();
    $('#styleOptions').innerHTML=labOptions();
    const need=neededLevel(user,draft);
    const locked=need>levelOf(user);
    const apply=modal.querySelector('[data-tool=apply]');
    apply.disabled=locked;
    apply.innerHTML=locked?ic('lock')+' Cần cấp '+need:ic('check')+' Trang bị';
    modal.querySelectorAll('[data-tool=store]').forEach(b=>b.disabled=locked);
    modal.querySelectorAll('[data-outfit]').forEach(c=>{
      const saved=user.presets[user.hero][c.dataset.outfit];
      if(saved)drawHero(c,user.hero,saved);
    });
  }
  function showLab(tab) {
    page=tab;
    panel('Phong cách · '+esc(names[user.hero]),`
      <div class="subNav">${labs.map((s,i)=>pick('lab',s,i,page)).join('')}</div>
      <div class="studio">
        <div id="studioView">
          <div class="stageLight"></div>
          <canvas width="720" height="740"></canvas><div class="spin"></div>
          <canvas class="miniGun" width="200" height="120" aria-label="Màu súng khi vào trận"></canvas><div class="studioFX" aria-hidden="true"></div><div class="studioPal"></div>
          <div class="tryTools">${button('resetStyle','Mặc định','light')}${button('surprise','Ngẫu nhiên','blue')}</div>
        </div>
        <div id="styleOptions"></div>
      </div>
      <div class="studioFoot">
        <button data-act="dress" class="light">${ic('bag')} Phụ kiện</button>
        ${button('apply', ic('check')+' Trang bị','yellow')}
      </div>`,'style',true);
    updateLab();
  }
  function toggle(field, label){
    return `<div class="setting"><span>${label}</span>
      <button data-tool="toggle" data-value="${field}" role="switch" aria-label="${label}" aria-checked="${!!user[field]}"><i></i></button>
    </div>`;
  }
  function range(field,label,min,max,step){
    return `<label class="setting slider">${label}<input type="range" data-pref="${field}" value="${user[field]}" min="${min}" max="${max}" step="${step}"><output>${user[field]}%</output></label>`;
  }
  function prefs(tab=0){
    page=tab;
    waiting=null;
    const controls = Object.keys(bindings).map(key=>`<div class="setting">${keyTitles[key]}${button('bind',keyLabel(user.keys[key]),'key',key)}</div>`).join('');
    const toggleAim = toggle('assist','Tự ngắm khi bắn bằng phím');
    const content = [
      group('Góc nhìn',['3rd','1st'].map((v,i)=>pick('pov',['Thứ 3 (Toàn cảnh)','Thứ 1 (Nhập vai)'][i],v,user.pov||'3rd')).join(''))+
      toggle('sound','Âm thanh')+range('volume','Âm lượng',0,100,5)+
      toggle('threeD','Mô hình 3D ở sảnh và trong bếp')+toggle('effects','Cánh hoa và hiệu ứng phép thuật')+toggle('shake','Rung màn hình khi trúng đạn')+
      toggle('numbers','Số sát thương và hồi máu')+toggle('aimLine','Đường ngắm')+toggleAim+
      toggle('autoFire','Tự bắn khi thấy đối thủ')+
      '<p class="note">Thiết lập và tiến độ được lưu theo tài khoản trên thiết bị này.</p>',
      '<div class="keyGrid">'+controls+'</div><p class="note" id="bindingHint">Chọn hành động rồi nhấn phím mới. Phím mũi tên luôn dùng được để đi.</p>'+
      button('resetKeys','Khôi phục phím mặc định','light primary'),
      group('Hiển thị cần điều khiển',['auto','on','off'].map((v,i)=>pick('touch',['Tự động','Luôn hiện','Ẩn'][i],v,user.touch)).join(''))+
      toggle('lefty','Đổi bên hai cần điều khiển')+range('stickSize','Cỡ cần',75,130,5)+
      '<div class="touchDemo"><b>Đi</b><b>Ngắm</b></div><p class="note">Kéo để di chuyển và nhắm. Giữ giữa cần ngắm để tự chọn mục tiêu. Chạm nút kỹ năng để thi triển.</p>'
    ][tab];
    panel('Cài đặt',`<div class="subNav">${menus.map((s,i)=>pick('prefs',s,i,page)).join('')}</div>
      <div class="settingsList">${content}</div>
      <button class="blue primary" data-act="close">Xong</button>`,'settings',true);
    updateDemo();
  }
  function updateDemo(){
    const demo=$('.touchDemo');
    if(!demo)return;
    demo.style.flexDirection=user.lefty?'row-reverse':'row';
    demo.style.fontSize=user.stickSize+'%';
    demo.style.opacity=user.touch==='off'?.3:1;
  }
  function showRules() {
    const {arena, rules}=match;
    const editable=owner();
    const choices=(name,options,labels=options)=>options.map((v,i)=>pick(name,labels[i],v,rules[name])).join('');
    const scenes=arenaNames.map((name,i)=>button('map',name+(arena===i?ic('check'):''),'scene scene'+i+(arena===i?' selected':''),i,!editable)).join('');
    panel('Thiết lập trận đấu',`<div class="scenes">${scenes}</div>
      <fieldset class="matchOptions" ${editable?'':'disabled'}>
        ${group('Thời gian',choices('duration',[60,90,120],['60 giây','90 giây','120 giây']))}
        ${group('Mốc hạ gục',choices('goal',[5,10,15]))}
        ${group('Chế độ đấu / Bot tập luyện',choices('bots',[0,1,2,3],['0 (PvP thuần)','1 máy','2 máy','3 máy']))}
        ${group('Độ khó của bot',choices('difficulty',[0,1,2],difficulties))}
      </fieldset>
      ${editable?'<div class="studioFoot">'+button('resetRules','Mặc định','light')+button('useRules','Áp dụng','yellow')+'</div>':'<p class="note">Chủ phòng chọn bản đồ và luật đấu.</p>'}`,'maps',true);
  }
  function ability(){
    const title=esc(names[user.hero]);
    const [name,desc,icon,cooldown]=powers[user.hero];
    panel(title+' · '+name,`<div class="powerInfo">${ic(icon)}<p>${desc}</p></div>
      <p class="note">Phím ${keyLabel(user.keys.burst)} · Hồi sau ${cooldown} giây</p>
      <button class="primary blue" data-act="characters">Chọn nhân vật</button>
      <button class="primary light" data-act="controls">Đổi phím</button>`,'power');
  }
  modal.addEventListener('input',e=>{
    const key=e.target.dataset.pref;
    if(!key)return;
    user[key]=Number(e.target.value);
    e.target.nextElementSibling.value=user[key]+'%';
    applySettings();updateDemo();save();
  });
  document.addEventListener('keydown',e=>{
    if(!waiting||!modal.open||!$('#bindingHint'))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.code==='Escape'){prefs(1);return}
    if(e.altKey||e.metaKey||e.ctrlKey||!/^(Key[A-Z]|Digit[0-9]|ShiftLeft|ShiftRight|Space)$/.test(e.code)){
      $('#bindingHint').textContent='Chọn một chữ cái, số, Shift hoặc Space. Nhấn Esc để hủy.';
      return;
    }
    const prev=Object.keys(bindings).find(k=>user.keys[k]===e.code);
    if(prev)user.keys[prev]=user.keys[waiting];
    user.keys[waiting]=e.code;
    save();prefs(1);tone();
  },true);
  modal.addEventListener('click',e=>{
    const el=e.target.closest('[data-tool]');
    if(!el||el.disabled)return;
    const {tool, value}=el.dataset;
    const n=Number(value);
    if(tool==='lab'){showLab(n);return}
    if(tool==='prefs'){prefs(n);return}
    if(tool==='toggle'){
      user[value]=!user[value];save();applySettings();refresh();prefs(page);tone();return;
    }
    if(tool==='touch'){user.touch=value;save();applySettings();prefs(2);return}
    if(tool==='resetKeys'){user.keys={...bindings};save();prefs(1);return}
    if(tool==='bind'){
      if(waiting)prefs(1);
      waiting=value;
      modal.querySelector('[data-value="'+value+'"]').textContent='…';
      $('#bindingHint').textContent='Nhấn phím mới cho “'+keyTitles[value]+'” hoặc Esc để hủy.';
      return;
    }
    if(tool==='pov'){user.pov=value;applySettings();save();prefs(0);tone();return}
    if(tool==='useRules'){if(owner())setMatch(match);return}
    if(tool==='resetRules'){match={arena:3,rules:{...initialRules}};showRules();return}
    if(tool==='map'||Object.hasOwn(initialRules,tool)){
      if(!owner())return;
      if(tool==='map')match.arena=n;
      else match.rules[tool]=n;
      showRules();tone();return;
    }
    if(tool==='apply'){
      if(neededLevel(user,draft)>levelOf(user))return;
      user.look=[...draft];save();close();refresh();chime();
      decorate($('#hero'));toast('Đã lưu phong cách của '+names[user.hero]+'!');return;
    }
    if(tool==='shade'){
      const [field,color]=value.split(',').map(Number);
      draft[field]=color;
    }
    if(tool==='pet')draft[7]=n;
    if(tool==='trail')draft[11]=n;
    if(tool==='cheek')draft[12]=n;
    if(tool.startsWith('trait'))draft[Number(tool.slice(5))]=n;
    if(tool==='resetStyle')draft=normalizeStyle();
    if(tool==='surprise')draft=randomStyle({...user,look:draft});
    if(tool==='store'){
      if(neededLevel(user,draft)>levelOf(user))return;
      user.presets[user.hero][n]=[...draft];save();toast('Đã lưu bộ '+(n+1));
    }
    if(tool==='restore')draft=[...user.presets[user.hero][n]];
    updateLab();tone();decorate($('#studioView'),7);
  });
  applySettings();
  return {showStyle, prefs, ability, maps(){match=structuredClone(getMatch());showRules()}};
}

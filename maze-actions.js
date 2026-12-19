import * as T from './three.module.min.js?v=f5ec3b22d9bd';
import {cleanPaint,vanishMs} from './garden.js?v=f5ec3b22d9bd';

const palette=['#fff483','#77ffe0','#ff92b8','#e5aaff','#fffef6'];
const inkNames=['Vàng','Ngọc','Hồng','Tím','Trắng'];
const fist='<path fill="#ffcd8d" d="M7 18c-2-1-3-6-2-9a3 3 0 0 1 5-2c0-5 6-5 6-1 2-4 6-2 6 1 3-2 5 0 5 3v7l-5 7H10Z"/><path d="M10 7v6m6-7v6m6-5v5"/><path fill="#fff0ca" d="M10 18c-6-3-4-7-1-7h8c4 0 3 5 0 5h-3l2 3"/><path fill="#fff8ea" d="M9 23h14v5H9z"/>';
const ghost='<path fill="#e1ddff" d="M5 15a11 11 0 0 1 22 0v12l-5-3-6 4-6-4-5 3z"/><path d="M12 12v4m8-4v4"/><path stroke="white" d="M3 6v5M1 8h5m21-6v5m-2-3h5"/>';
const can='<path fill="#fff8dc" d="M6 13h15v15H6zM9 13V9h9v4m-7-4V5h5v4"/><path fill="#ff89ab" d="M6 16h15v8H6z"/><path stroke="#fffac8" d="m21 5 6-3m-5 5h7m-8 2 6 3"/>';
const icon=shape=>'<svg viewBox="0 0 32 32" aria-hidden="true" stroke="#272449" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2">'+shape+'</svg>';
const faceId=o=>[o.x,o.z,o.side].join('/');

// Give each visible mark its own disposable texture. Only four marks per runner
// are retained; replacing a line of text never grows the shared material cache.
function decal(o,scene,unit){
 const c=document.createElement('canvas');c.width=640;c.height=200;
 const g=c.getContext('2d'),ink=palette[o.ink];
 g.translate(320,100);g.rotate(-.042);
 g.fillStyle=ink;
 for(let i=0;i<62;i++){
  const x=293*Math.sin(i*3.781),y=64*Math.cos(i*5.568),r=1+i%6;
  g.globalAlpha=.3+i%7*.094;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
 }
 g.globalAlpha=1;g.lineJoin='round';g.lineCap='round';
 g.strokeStyle=ink;g.lineWidth=7;
 g.beginPath();g.moveTo(-220,58);g.quadraticCurveTo(38,42,205,55);g.stroke();
 for(const x of [-180,-146,42,138,165]){
  g.lineWidth=4;g.beginPath();g.moveTo(x,55);g.lineTo(x,67+Math.abs(x)%17);g.stroke()
 }
 g.font='bold italic 90px Nunito, sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.strokeStyle='#19204c';g.lineWidth=16;g.strokeText(o.text,0,-5,550);
 g.fillText(o.text,0,-5,550);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(new T.PlaneGeometry(2.08,.65),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 mesh.rotation.y=o.side*Math.PI/2;
 mesh.position.set(unit*o.x,1.08,unit*o.z);
 mesh.translateZ(unit*.5+.173);
 mesh.name='maze-spray';
 scene.add(mesh);
 return mesh
}

export function mazeActions({world,scene,unit,root,actor,submit,tone,toast}){
 root.insertAdjacentHTML('beforeend',`
  <div class="mHaze" hidden></div>
  <div id="mActions" role="group" aria-label="Tương tác khi đua" hidden>
   <button data-skill="paint" title="Viết lên tường · G">${icon(can)}<span>Xịt sơn</span></button>
   <button data-skill="hide" aria-label="Tàng hình 5 giây" title="Tàng hình 5 giây · Q">${icon(ghost)}<span>Ẩn 5s</span></button>
   <button data-skill="punch" title="Đấm vui · F">${icon(fist)}<span>Đấm</span></button>
  </div>
  <dialog id="mPaint">
   <form>
    <h2>Xịt sơn lên tường</h2>
    <input type="text" maxlength="24" aria-label="Chữ muốn xịt" placeholder="Viết tối đa 24 ký tự" required autocomplete="off">
    <div class="mInks">${palette.map((c,i)=>'<button type="button" data-ink="'+i+'" aria-label="'+inkNames[i]+'" aria-pressed="'+(i===0)+'" style="--ink-color:'+c+'"></button>').join('')}</div>
    <p></p>
    <div><button type="button" class="light">Hủy</button><button type="submit" class="yellow">Xịt sơn</button></div>
   </form>
  </dialog>`);
 const $=q=>root.querySelector(q),buttons=$('#mActions'),panel=$('#mPaint'),input=panel.querySelector('input');
 const hide=$('[data-skill=hide]'),hit=$('[data-skill=punch]'),haze=$('.mHaze');
 let now=0,vanish=0,jab,ink=0,own=[],bump=0;
 const struck=new Map(),marks=new Map();
 const active=()=>now<vanish+vanishMs&&!!vanish;
 const send=()=>({
  ...(active()?{vanish}:{}),
  ...(jab&&now<jab.at+900?{jab}:{}),
  ...(own.length?{paint:own}:{})
 });
 function ability(id){
  if(buttons.hidden||panel.open||document.querySelector('dialog[open]'))return;
  const p=actor();
  if(id==='hide'&&!hide.disabled){
   vanish=Math.floor(now);tone(520,.33,1440);submit()
  }else if(id==='punch'&&!hit.disabled){
   jab={at:Math.floor(now),x:Math.round(p.x*100),z:Math.round(p.z*100),yaw:Math.round(p.yaw*180/Math.PI)%360};
   tone(245,.135,70,.045,'triangle');submit()
  }else if(id==='paint'){
   panel.querySelector('p').textContent=world.wall(p)?'Giữ lại 4 hình gần nhất của bạn trong lượt đua.':'Đến gần và nhìn thẳng vào tường để xịt.';
   panel.showModal();input.focus();input.select()
  }
 }
 buttons.onclick=e=>ability(e.target.closest('button')?.dataset.skill);
 panel.querySelector('.light').onclick=()=>panel.close();
 panel.querySelector('.mInks').onclick=e=>{
  const choice=e.target.closest('[data-ink]');if(!choice)return;
  ink=Number(choice.dataset.ink);
  for(const b of panel.querySelectorAll('[data-ink]'))b.setAttribute('aria-pressed',String(b===choice))
 };
 panel.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  const wall=world.wall(actor()),text=cleanPaint(input.value);
  if(!text){input.focus();return}
  panel.close();
  if(!wall){toast('Đến gần tường rồi bấm Xịt sơn. Chữ của bạn vẫn được giữ.');return}
  own=own.filter(o=>faceId(o)!==faceId(wall)).slice(-3);
  own.push({...wall,text,ink,at:Math.floor(now)});
  tone(1550,.25,280,.023,'sawtooth');submit()
 };
 function receive(peers){
  const visible=new Map();
  for(const item of [...own,...peers.flatMap(q=>q.maze.paint||[])]){
   if(world.grid[item.z]?.[item.x]!==1)continue;
   const key=faceId(item);
   if(!visible.has(key)||visible.get(key).at<item.at)visible.set(key,item)
  }
  for(const [key,mark] of marks){
   const current=visible.get(key);
   if(current&&mark.text===current.text&&mark.ink===current.ink)continue;
   const mesh=mark.mesh;
   mesh.removeFromParent();mesh.material.map.dispose();mesh.material.dispose();mesh.geometry.dispose();marks.delete(key)
  }
  for(const [key,item] of visible)if(!marks.has(key))marks.set(key,{...item,mesh:decal(item,scene,unit)});
  for(const peer of peers){
   const punch=peer.maze.jab;
   if(!punch||now-punch.at>900||punch.at<=(struck.get(peer.id)||0))continue;
   struck.set(peer.id,punch.at);
   if(now-bump<700||active()||!world.hit(punch,actor()))continue;
   // A playful nudge, with no damage or stun. Keep collisions and finish checks.
   const angle=punch.yaw*Math.PI/180;
   world.walk(actor(),-.12*Math.sin(angle),-.12*Math.cos(angle));
   bump=now;tone(260,.12,600);toast(peer.name+' vừa đấm yêu bạn!')
  }
 }
 function tick(time,playing){
  now=time;
  buttons.toggleAttribute('hidden',!playing);
  if(!playing&&panel.open)panel.close();
  const unseen=active(),left=vanish+(unseen?vanishMs:13000)-now;
  const label=left<=0?'Ẩn 5s':(unseen?'Ẩn ':'Hồi ')+Math.ceil(left/1000)+'s';
  if(hide.lastElementChild.textContent!==label)hide.lastElementChild.textContent=label;
  const tired=!!jab&&now<jab.at+1050;
  if(hide.disabled!==(left>0))hide.disabled=left>0;
  if(hit.disabled!==tired)hit.disabled=tired;
  const cooldown=tired?'Hồi '+(Math.ceil((jab.at+1050-now)/100)/10).toFixed(1)+'s':'Đấm';
  if(hit.lastElementChild.textContent!==cooldown)hit.lastElementChild.textContent=cooldown;
  const dim=unseen&&playing;
  haze.toggleAttribute('hidden',!dim);
  for(const o of marks.values())o.mesh.scale.x=Math.min(1,Math.max(.05,(now-o.at)/300));
 }
 const swing=at=>at&&now-at>=0&&now-at<420?Math.sin((now-at)/420*Math.PI):0;
 return {
  tick,receive,send,ability,active,swing,localSwing:()=>swing(jab?.at),
  shake:()=>now-bump<400?.07*Math.sin((now-bump)*.031)*(1-(now-bump)/400):0,
  reset(){own=[];vanish=bump=0;jab=undefined;struck.clear();receive([])}
 }
}

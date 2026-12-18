import {nightScore} from './score.js';
import {rendererFor} from './render.js';
import * as T from './three.module.min.js';
import {garden,timeCode} from './garden.js';
import {studio,group,pi,ivory,wood,honey,brass,peach,green,red} from './models.js';
import {hands} from './hands.js';
import {ic} from './art.js';
const V=(...a)=>new T.Vector3(...a);
const unit=2.43,lemon=0xffdc49,sage=0x49ac54;
export const gardens=[
 ['Rừng đom đóm',0x19485b,0x47b6a1,0x385484],
 ['Trăng tím',0x412d72,0x9871cf,0x514674],
 ['Đêm cực quang',0x143760,0x4aa8c0,0x365878]
];
const clock=()=>performance.now();
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

function gardenScene(scene,S,world,level,players){
 const [,leaf,crown,floor]=gardens[level-1];
 const {box,cyl,ring,bar,ball,shade,glow,flat,tex,label}=S;
 const {n,grid,gate,rand}=world;
 const sx=world.free(2,1)?1:0,sz=1-sx;
 let corridor=1;
 while(world.free(1+sx*corridor,1+sz*corridor))corridor++;
 const land=group(scene),sky=group(scene),chunks=new Map();
 scene.background=new T.Color([0x0c1838,0x20133c,0x061633][level-1]);
 scene.fog=new T.FogExp2([0x12254e,0x291842,0x122852][level-1],.049);
 const sun=new T.DirectionalLight(0xabceff,1.52);sun.position.set(-7,11,-4);
 scene.add(new T.HemisphereLight(0xbedbff,0xbb87d6,1.46),sun);
 const center=(n-1)*unit/2;
 box(land,center,-.142,center,n*unit,.23,n*unit,0x1f2e50);
 const moon=group(scene);
 moon.rotation.y=world.free(2,1)?pi/2:0;
 ball(moon,.4,5.45,12,.84,.84,.84,glow(0xffeba8),18);
 for(let j=0;j<28;j++){
  const s=rand()*.046+.022;
  ball(moon,rand()*9-4.5,3.1+rand()*4,11,s,s,s,glow(0xfff2bf),6)
 }
 for(let i=0;i<104;i++){
  const t=rand()*pi*2,r=10+rand()*4,s=.021+rand()*.052;
  ball(moon,r*Math.cos(t),5+rand()*11,r*Math.sin(t),s,s,s,glow(i%2?0xffffcb:0xc7e7ff),5)
 }
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
  const u=x*unit,v=z*unit,chunk=(z>>2)*16+(x>>2);
  if(!chunks.has(chunk))chunks.set(chunk,group(scene));
  const walls=chunks.get(chunk);
  if(!grid[z][x]){
   box(land,u,-.036,v,unit-.032,.076,unit-.032,(x+z)%2?floor:new T.Color(floor).lerp(new T.Color(crown),.12),.026);
   for(let k=0;k<6;k++)ball(land,u+(rand()-.5)*2,.005,v+(rand()-.5)*2,.055,.006,.035,rand()>.5?0xf4c377:0xffefb8,6);
   continue
  }
  const edge=x===0||z===0||x===n-1||z===n-1;
  const h=edge?2.89:2.145+rand()*.26;
  box(walls,u,.219,v,unit,.45,unit,0x193062,.114);
  box(walls,u,h/2+.17,v,unit+.056,h-.12,unit+.056,(x+z)%2?leaf:new T.Color(leaf).multiplyScalar(.85),.23);
  box(walls,u,h+.107,v,unit+.089,.46,unit+.089,crown,.196);
  if(edge&&rand()<.47){
   const height=h+rand()*2.78;
   cyl(walls,u,h+.63,v,.146,3.07,wood);
   ball(walls,u,h+1.78,v,1.23,1.46,1.23,leaf,9);
   ball(walls,u,height+1.03,v,1,1,1,crown,8)
  }
  for(let t=0;t<4;t++){
   const dx=Math.round(Math.sin(t*pi/2)),dz=Math.round(Math.cos(t*pi/2));
   if(!world.free(x+dx,z+dz))continue;
   const hgroup=group(walls,u+dx*unit*.5,0,v+dz*unit*.5);
   hgroup.rotation.y=t*pi/2;
   box(hgroup,0,.112,.053,unit,.211,.14,0x2e2c4e,.053);
   box(hgroup,0,.225,.043,unit,.076,.186,glow([0x5beaba,0xf490ee,0x6ce6ff][level-1]),.032);
   if((x===1+sx*corridor&&z===1+sz*corridor&&dx===-sx&&dz===-sz)||
      (x+dx+z+dz>3&&(x*17+z*13+t*5)%11===1)){
    const i=x+z*3+t,who=players[x===1+sx*corridor&&z===1+sz*corridor?0:i%players.length]||'Anh 3';
    const words=[who+' ơi, cố lên!',who+' đã ghé qua','Đợi '+who+' nhé!',who+' • Đi tiếp nào'][i%4];
    box(hgroup,0,1.29,.15,1.66,.411,.061,0x382253,.03);
    for(const u of [-1,1])box(hgroup,0,1.29+u*.209,.18,1.57,.022,.036,glow(0xffd576));
    label(hgroup,0,1.29,.194,1.56,.289,words,'#ffefac');
    for(const u of [-1,1])ball(hgroup,.778*u,1.29,.192,.033,.033,.024,glow(0xffdf7b))
   }else if((x+z+t)%3===0){
    bar(hgroup,[0,1.91,0],[0,1.91,.29],.036,wood);
    cyl(hgroup,0,1.84,.26,.105,.079,brass,.166,8);
    cyl(hgroup,0,1.654,.26,.109,.31,glow(0xffde85),.104,8);
    cyl(hgroup,0,1.494,.26,.127,.056,brass,.072,8);
    ball(hgroup,0,1.65,.354,.058,.131,.05,glow(0xfff9d7))
   }
   for(let i=0;i<10;i++){
    const k=(i-4.5)*.219,y=.42+rand()*(h-.64);
    ball(hgroup,k,y,-.007,.144,.177,.075,[crown,leaf,leaf][i%3],6).rotation.z=rand()*2;
    if(i===4&&rand()>.37){
     const c=[0xff6780,ivory,0xbfa2ff,lemon][Math.floor(4*rand())];
     for(let b=0;b<5;b++)ball(hgroup,k+.104*Math.cos(b*2*pi/5),y+.097*Math.sin(b*2*pi/5),.094,.083,.083,.036,c,7);
     ball(hgroup,k,y,.139,.059,.056,.028,brass,7)
    }
   }
  }
 }
 for(const g of chunks.values())S.batch(g);S.batch(land);S.batch(sky);
 const fireflies=group(scene);
 for(let i=0;i<world.cells.length;i++){
  const cell=world.cells[i];if(i%2===0)continue;
  ball(fireflies,cell.x*unit+rand()-.5,rand()*1.8+.25,cell.z*unit+rand()-.5,.028,.03,.028,glow([0xffea80,0xffb2ef,0x86ffe7][level-1]),6)
 }
 const portal=group(scene,gate.x*unit,0,gate.z*unit);
 for(const u of [-1,1]){
  cyl(portal,u*.827,1.02,0,.105,2.17,wood);
  for(const y of [.19,1.9,2.06])cyl(portal,u*.827,y,0,.14,.105,brass);
  ball(portal,u*.827,2.24,0,.148,.171,.148,lemon)
 }
 ring(portal,0,1.026,0,.868,.119,brass);ring(portal,0,1.026,0,.73,.056,glow(0xffefd6));
 const veil=ball(portal,0,1.012,0,.708,.722,.036,glow(0x30dc9a));
 const banner=label(portal,0,2.3,0,1.91,.411,'CỔNG RA','#fff9cf','#452e72');
 const sparkle=group(portal);
 for(let i=0;i<14;i++){const t=i*pi/7;ball(sparkle,.6*Math.sin(t),1+.6*Math.cos(t),.087,.038,.049,.034,glow(0xfffcc4))}
 return {portal,veil,sparkle,moon,fireflies}
}
export function startMaze({root,audio,earn,user,me,people,code,save,onLeave,tone,chime,toast,initial,live,submit}){
 const score=nightScore(audio),race=!!live(),title=()=>gardens[level-1][0];
 root.innerHTML='<canvas class="mazeView"></canvas><div class="mHeader"><button data-m="exit">'+ic('door')+' Về sảnh</button><strong id="mTime">0:00</strong><button data-act="invite">'+ic('users')+' Mời bạn</button></div>'+
 '<div id="mTask"></div><button id="mMusic" data-m="music"></button><div id="mFriends"></div><div class="mStick"><i></i></div><div id="mGuide"></div><div id="countIn" hidden></div><section id="mWin" hidden></section>';
 const $=q=>root.querySelector(q),canvas=$('.mazeView'),renderer=rendererFor(canvas);
 const camera=new T.PerspectiveCamera(72,1,.028,115);camera.rotation.order='YXZ';
 function musicLabel(){
  const b=$('#mMusic'),on=user.sound&&user.mazeMusic!==false;
  b.innerHTML=ic(on?'sound':'mute')+' Nhạc';b.setAttribute('aria-pressed',String(on))
 }
 musicLabel();
 const S=studio(),scene=new T.Scene(),friends=new Map(),keys=new Set(),stick=$('.mStick');
 let level=live()?.map||initial||people().find(a=>a.maze)?.maze?.level||1,world,art,p,start,elapsed,frame,prior=clock(),stamp=0,bob=0,won=false,look;
 let stickId=null,joy={x:0,y:0},room=code(),arms,ready=false,crossed=false,now=0;
 const listeners=new AbortController();
 const listen=(el,name,cb)=>el.addEventListener(name,cb,{signal:listeners.signal});
 function resize(){
  const w=root.clientWidth,h=root.clientHeight;
  camera.aspect=w/h;camera.fov=w<h?84:71;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(1080000/(w*h))));renderer.setSize(w,h,false)
 }
 function spawn(){
  p={...world.start,yaw:world.free(2,1)?-pi/2:pi,pitch:-.113};
  start=elapsed=0;won=crossed=false;keys.clear();look=null;joy={x:0,y:0};
 }
 function begin(){
  S.clear(scene);friends.clear();camera.clear();
  world=garden(room||'CHIBI',level);art=gardenScene(scene,S,world,level,people().map(p=>p.name));
  scene.add(camera);arms=hands(S,camera,user);
  spawn();stamp=-500;bob=0;
  $('#mWin').hidden=true;$('#mGuide').hidden=false;$('#mTask').hidden=false;
  $('#mTask').textContent=(race?'Đua '+live().seats+' người · ':'')+title();
  $('#mGuide').textContent='Tìm cổng xanh · Kéo để nhìn quanh';
  resize()
 }
 function syncFriends(){
  const peers=people().filter(a=>a.id!==me()&&a.maze?.level===level&&Number.isFinite(a.maze.x));
  for(const [id,f] of friends)if(!peers.some(a=>a.id===id&&a.name===f.name&&JSON.stringify(a.look)===f.key)){S.clear(f.model.a);f.model.a.removeFromParent();friends.delete(id)}
  const peersBox=$('#mFriends');peersBox.replaceChildren();
  for(const q of peers){
   const c=q.maze;
   if(!friends.has(q.id)){
    const model=S.chef(scene,q.hero,q.look,'',true);
    S.label(model.a,0,2.159,0,1.36,.28,q.name,'#fff','#196464');
    friends.set(q.id,{model,name:q.name,key:JSON.stringify(q.look)})
   }
   const f=friends.get(q.id);f.goal={x:c.x/100,z:c.z/100};
   f.model.a.rotation.y=c.yaw*pi/180+pi;
   const b=document.createElement('span');b.textContent=q.name+(race?'':c.time?' · '+timeCode(c.time):'');peersBox.append(b)
  }
 }
 function finish(result){
  won=true;score.hush();keys.clear();chime();
  const win=!result||result.winner===me(),coins=win?(race?210:80+10*level):25;
  user.coins+=coins;user.xp+=win?25:5;
  user.exits=(user.exits||0)+Number(win);if(win)earn({garden:1,gardens:1});
  user.gardenTimes??={};
  const scope=race?'duel'+level:'solo'+level;
  if(win)user.gardenTimes[scope]=Math.min(user.gardenTimes[scope]||Infinity,Math.max(1,Math.round(elapsed)));
  save();$('#mGuide').hidden=true;$('#mTask').hidden=true;
  const screen=$('#mWin');screen.hidden=false;
  screen.innerHTML='<div><span>'+title()+'</span><h2>'+(win?race?'Bạn về nhất!':'Đã thoát mê cung!':'Bạn về sau')+'</h2><h3></h3><b>'+ic('coin')+' +'+coins+' xu · +'+(win?25:5)+' XP</b>'+
   (race?'':'<button data-m="next" class="yellow primary">'+(level===gardens.length?'Chơi từ đầu':'Vườn tiếp theo')+'</button>')+'<button data-m="exit" class="light primary">Về sảnh</button></div>';
  screen.querySelector('h3').textContent=result?(people().find(p=>p.id===result.winner)?.name||'Đối thủ')+' về đích sau '+(result.ms/1000).toFixed(2)+' giây':timeCode(elapsed)+' · Kỷ lục '+timeCode(user.gardenTimes[scope])
 }
 function tick(t){
  frame=requestAnimationFrame(tick);
  const dt=clamp((t-prior)/1000,0,.112);prior=t;
  if(!room&&code()){room=code();begin();toast('Đã mở vườn chung cho cả phòng.')}
  const paused=!!document.querySelector('dialog[open]'),round=live();
  if(paused)keys.clear();
  let run=!paused&&!won&&!crossed;
  if(race&&round){
   const count=$('#countIn');now=round.now+performance.now()-round.received;
   if(round.winner!==null&&!won){elapsed=round.ms;finish(round)}
   if(!round.start){
    if(start)spawn();
    count.hidden=false;run=false;
    const total=people().length,full=total===round.seats;
    const nReady=people().filter(p=>p.id===me()?ready:p.maze?.ready).length;
    const phase=[total,nReady,ready].join('-');
    if(count.dataset.state!==phase){
     count.dataset.state=phase;
     count.innerHTML='<b>Đua '+total+'/'+round.seats+' · '+code()+'</b><span>'+nReady+'/'+round.seats+' sẵn sàng · Ai đến cổng trước sẽ thắng.</span>'+(full?ready?'<span>Đang chờ các bạn…</span>':'<button class="yellow" data-m="ready">Sẵn sàng</button>':'<button class="yellow" data-act="invite">Mời thêm '+(round.seats-total)+' bạn</button>')
    }
   }else{
    start=round.start;count.dataset.state='';
    const n=Math.ceil((start-now)/1000);count.hidden=n<=0;
    if(n>0){count.textContent=String(n);run=false}
    else if(!won)elapsed=Math.max(0,now-start);
    $('#mGuide').textContent=crossed?'Đang xác nhận về đích…':'Ai tới cổng trước sẽ thắng!'
   }
  }
  const down=k=>+keys.has(k);
  const forward=down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown')-joy.y;
  const side=down('KeyD')-down('KeyA')+joy.x,dist=Math.hypot(forward,side);
  if(run){
   p.yaw+=(down('ArrowLeft')-down('ArrowRight'))*dt*2.22;
   if(dist>.08){
    if(!start)start=t;
    const speed=dt*1.916/Math.max(.55,dist);
    world.walk(p,(side*Math.cos(p.yaw)-forward*Math.sin(p.yaw))*speed,-(forward*Math.cos(p.yaw)+side*Math.sin(p.yaw))*speed);
    bob+=dt*11
   }
   if(!race)elapsed=start?t-start:0;
   if(world.escaped(p)){
    if(race){crossed=true;submit()}else finish()
   }
  }
  if(t-stamp>170){stamp=t;syncFriends();$('#mTime').textContent=timeCode(elapsed)}
  if(won)return;
  if(!won&&!race&&elapsed>4800)$('#mGuide').hidden=true;
  score.pulse(run&&user.sound&&user.mazeMusic!==false,level,Math.hypot(p.x-world.gate.x,p.z-world.gate.z));
  camera.position.set(p.x*unit,1.413+Math.sin(bob)*.037,p.z*unit);
  art.moon.position.copy(camera.position);
  art.fireflies.position.set(Math.cos(t*.001)*.17,Math.sin(t*.002)*.12,Math.sin(t*.001)*.17);
  camera.rotation.set(p.pitch,p.yaw,0,'YXZ');
  for(let i=0;i<2;i++){
   const u=i?1:-1,x=u*Math.min(.475,camera.aspect*.407);
   arms.pose(i,x,-.36+Math.sin(bob)*.032*u,-.66,[x*1.24,-.669,-.348],.737,.64)
  }
  art.portal.rotation.y=Math.atan2(p.x-world.gate.x,p.z-world.gate.z);
  art.sparkle.rotation.y=.08*Math.sin(t*.003);
  for(const f of friends.values()){
   const a=f.model.a,g=f.goal;
   const d=Math.hypot(a.position.x-g.x*unit,a.position.z-g.z*unit);
   a.position.lerp(V(g.x*unit,0,g.z*unit),Math.min(1,dt*10));
   a.visible=Math.hypot(a.position.x-camera.position.x,a.position.z-camera.position.z)>1.42;
   f.model.move(d>.15?Math.sin(t*.013)*.51:null)
  }
  renderer.render(scene,camera)
 }
 listen(window,'resize',resize);
 listen(window,'keydown',e=>{
  if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='Escape'){onLeave();return}

  if(e.code.startsWith('Arrow'))e.preventDefault();keys.add(e.code)
 });
 listen(window,'keyup',e=>keys.delete(e.code));listen(window,'blur',()=>{keys.clear();releaseStick();look=null;score.hush()});
 listen(canvas,'pointerdown',e=>{if(won||look)return;canvas.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:p.yaw,pitch:p.pitch}});
 listen(canvas,'pointermove',e=>{
  if(e.pointerId!==look?.id)return;
  p.yaw=look.yaw-(e.clientX-look.x)/Math.min(296,root.clientWidth*.36);
  p.pitch=clamp(look.pitch-(e.clientY-look.y)/Math.min(395,root.clientHeight*.65),-.94,.53)
 });
 listen(canvas,'lostpointercapture',e=>{if(look?.id===e.pointerId)look=null});
 function move(e){
  if(stickId!==e.pointerId||!stick.hasPointerCapture(e.pointerId))return;
  const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const m=Math.max(r.width*.316,Math.hypot(x,y));joy={x:x/m,y:y/m};
  stick.firstElementChild.style.translate=joy.x*70+'% '+joy.y*70+'%'
 }
 listen(stick,'pointerdown',e=>{if(stickId!==null)return;stickId=e.pointerId;stick.setPointerCapture(e.pointerId);move(e)});
 listen(stick,'pointermove',move);listen(stick,'lostpointercapture',e=>{if(e.pointerId===stickId)releaseStick()});
 function releaseStick(){stickId=null;joy={x:0,y:0};stick.firstElementChild.style.translate=''}
 listen(window,'orientationchange',()=>{releaseStick();look=null});
 listen(root,'click',e=>{
  const b=e.target.closest('[data-m]');if(!b)return;
  tone();if(b.dataset.m==='exit')onLeave();
  if(b.dataset.m==='music'){
   if(!user.sound){user.sound=true;user.mazeMusic=true;tone()}else user.mazeMusic=user.mazeMusic===false;
   if(user.mazeMusic)audio()?.resume();else score.hush();
   musicLabel();save()
  }
  if(b.dataset.m==='ready'){ready=true;submit()}
  if(b.dataset.m==='next'&&won){level=level%gardens.length+1;begin()}
 });
 begin();frame=requestAnimationFrame(tick);
 return {racing:race,send:()=>({x:Math.round(p.x*100),z:Math.round(p.z*100),level,yaw:Math.round(p.yaw*180/pi)%360,ready,time:won?Math.round(elapsed):0}),
  stop(){score.stop();cancelAnimationFrame(frame);listeners.abort();S.dispose(scene);renderer.dispose();renderer.forceContextLoss();root.replaceChildren()}}
}

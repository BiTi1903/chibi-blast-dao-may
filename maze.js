import {nightScore} from './score.js?v=f5ec3b22d9bd';
import {gameSurface,followPose} from './render.js?v=f5ec3b22d9bd';
import * as T from './three.module.min.js?v=f5ec3b22d9bd';
import {garden,timeCode,vanishMs,variant} from './garden.js?v=f5ec3b22d9bd';
import {mazeActions} from './maze-actions.js?v=f5ec3b22d9bd';
import {studio,group,pi,ivory,wood,brass} from './models.js?v=f5ec3b22d9bd';
import {hands} from './hands.js?v=f5ec3b22d9bd';
import {ic} from './art.js?v=f5ec3b22d9bd';
const unit=2.43,lemon=0xffdc49;
export const gardens=[
 ['Rừng đom đóm',0x19485b,0x47b6a1,0x385484],
 ['Trăng tím',0x412d72,0x9871cf,0x514674],
 ['Đêm cực quang',0x143760,0x4aa8c0,0x365878],
 ['Hồ san hô',0x643658,0xf68d93,0x533f70],
 ['Đồi hổ phách',0x604632,0xeeb966,0x604c54],
 ['Khe ngọc bích',0x095954,0x4bdeb7,0x2e5669],
 ['Vườn mây',0x41478c,0xada5fc,0x485587],
 ['Rừng sao băng',0x174583,0x6fcbff,0x334076],
 ['Ngõ hoa đào',0x793757,0xf496cf,0x623d64],
 ['Đảo lửa',0x6e303c,0xff8352,0x55384f],
 ['Đầm nguyệt thực',0x383163,0xa576ed,0x39375e],
 ['Vực vô tận',0x103353,0x30dacb,0x243461]
];
const clock=()=>performance.now();
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

// The two leaves swing outward into the thickness of the perimeter hedge.
function exitGate(scene,S,world,leaf,crown){
 const {box,cyl,bar,ball,glow,flat,tex,label}=S;
 const gate=group(scene,world.gate.x*unit,0,world.gate.z*unit);
 gate.rotation.y=world.gateYaw;
 const wall=group(gate),doors=[],lights=group(gate);
 const gold=glow(0xffe197),mint=glow(0x7affcd),jade=0x13766b;
 const sky=tex('garden-sunrise',384,512,(ctx,w,h)=>{
  const dawn=ctx.createLinearGradient(0,0,0,h);
  dawn.addColorStop(0,'#12b2a4');dawn.addColorStop(.47,'#a5ffcc');dawn.addColorStop(.72,'#fff8b1');dawn.addColorStop(1,'#2fd5b9');
  ctx.fillStyle=dawn;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#ffffd8';ctx.beginPath();ctx.arc(w*.45,h*.41,68,0,pi*2);ctx.fill();
  for(let i=0;i<3;i++){
   ctx.fillStyle=['#85e7b6','#40ceaa','#1daf97'][i];
   ctx.beginPath();ctx.moveTo(0,h);
   for(let x=0;x<=w;x+=2)ctx.lineTo(x,h*(.57+.12*i)+35*Math.cos(x*.013+i*3));
   ctx.lineTo(w,h);ctx.fill()
  }
  ctx.fillStyle='#efffc6';ctx.beginPath();ctx.moveTo(w*.62,h*.77);
  ctx.bezierCurveTo(w*.2,h*.9,w*.42,h*.94,0,h);
  ctx.lineTo(w*.8,h);ctx.quadraticCurveTo(w*.38,h*.9,w*.62,h*.77);ctx.fill()
 });
 flat(gate,0,1.31,-1.2,unit,2.66,sky);
 const path=tex('garden-threshold',160,160,(ctx,w,h)=>{
  const glow=ctx.createLinearGradient(0,0,0,h);
  glow.addColorStop(0,'#36dab5');glow.addColorStop(1,'rgba(53,251,198,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
 });
 flat(gate,0,.017,0,1.58,unit,path,true,true);
 box(wall,0,2.59,0,unit+.08,.72,unit,leaf,.11);
 box(wall,0,2.997,0,unit+.09,.46,unit+.09,crown,.17);
 box(wall,0,2.48,1.225,unit,.56,.26,jade,.084);
 box(wall,0,2.79,1.22,unit+.25,.12,.4,brass,.046);
 box(wall,0,2.22,1.26,unit,.071,.29,mint,.03);
 label(wall,0,2.477,1.364,1.41,.461,'CỔNG RA','#fffbcb','transparent');
 for(const u of [-1,1]){
  box(wall,u*1.02,1.15,0,.4,2.3,unit,leaf,.068);
  box(wall,u*1.03,1.095,1.22,.416,2.19,.36,jade,.06);
  box(wall,u*.827,1.1,1.34,.048,2.16,.085,mint,.02);
  for(const y of [.15,2.078])box(wall,u*1.035,y,1.24,.51,.224,.46,brass,.064);
  for(const y of [.365,1.897])box(wall,u*1.035,y,1.24,.453,.074,.402,gold,.025);
  const lamp=group(wall,u*1.04,1.356,1.49);
  for(const y of [-.215,.215])cyl(lamp,0,y,0,.165,.084,brass,.155,6);
  cyl(lamp,0,0,0,.132,.41,gold,.132,6);
  ball(lamp,0,0,.119,.058,.134,.043,glow(0xffffee),8);
  for(const y of [.54,.73,.92,2.495]){
   const scale=y>2?.16:.075;
   box(wall,u*(y>2?.922:1.03),y,1.418,scale,scale,.032,gold).rotation.z=pi/4
  }
  const door=group(gate,u*.82,0,.96);doors.push(door);
  box(door,-u*.41,1.09,0,.816,2.17,.078,0x076459,.022);
  for(let i=0;i<5;i++)box(door,-u*(.092+i*.158),1.09,.05,.142,2.12,.04,0x168c72,.014);
  for(const y of [.19,.73,1.98])box(door,-u*.41,y,.087,.806,.078,.066,brass,.016);
  for(const x of [.081,.737])box(door,-u*x,1.09,.085,.051,2.16,.06,brass,.014);
  box(door,-u*.41,1.37,.11,.384,.384,.04,mint,.025).rotation.z=pi/4;
  ball(door,-u*.643,.91,.136,.077,.077,.081,brass);
  S.batch(door)
 }
 for(const u of [-1,1])for(let i=0;i<3;i++){
  const z=1.25+i*.46;
  bar(wall,[0,.035,z],[u*.34,.035,z+.21],.031,mint)
 }
 for(let i=0;i<18;i++){
  const star=group(lights,.69*Math.sin(i*2.4),.5,i%3*.36);
  for(const v of [0,1])ball(star,0,0,0,v?.047:.009,v?.009:.071,.01,i%2?gold:glow(0xffffe8),6)
 }
 S.batch(wall);
 return (distance,t)=>{
  gate.visible=distance<10;
  if(!gate.visible)return;
  const open=clamp((3.1-distance)/1.75,0,1);
  doors[0].rotation.y=open*pi*.486;doors[1].rotation.y=-doors[0].rotation.y;
  for(const [i,star] of lights.children.entries()){
   const a=(t*.00036+i*.447)%1;
   star.position.y=.08+2.08*a;
   star.scale.setScalar(Math.sin(a*pi)*(.77+.33*Math.sin(i+t*.005)))
  }
 }
}
function gardenScene(scene,S,world,level,players,race,light){
 const [,leaf,crown,floor]=gardens[level-1];
 const palette=(level-1)%3;
 const accent=level<=3?[0x5beaba,0xf490ee,0x6ce6ff][palette]:crown;
 const {box,cyl,bar,ball,glow,label}=S;
 const {n,grid,rand}=world;
 const sx=world.free(2,1)?1:0,sz=1-sx;
 let corridor=1;
 while(world.free(1+sx*corridor,1+sz*corridor))corridor++;
 const land=group(scene),tiles=Array.from({length:n},()=>Array(n));
 scene.background=new T.Color([0x0c1838,0x20133c,0x061633][palette]);
 scene.fog=new T.FogExp2([0x12254e,0x291842,0x122852][palette],.049);
 const sun=new T.DirectionalLight(0xabceff,1.52*light);sun.position.set(-7,11,-4);
 scene.add(new T.HemisphereLight(0xbedbff,0xbb87d6,1.46*light),sun);
 const center=(n-1)*unit/2;
 box(land,center,-.142,center,n*unit,.23,n*unit,0x1f2e50);
 const moon=group(scene);
 // These dots are only a few pixels across. Keep their 3D parallax while
 // reducing each star to eight triangles inside the shared sky batch.
 const spark=new T.OctahedronGeometry(1);spark.shared=true;
 function star(parent,x,y,z,s,color){
  S.mesh(parent,spark,glow(color),x,y,z).scale.setScalar(s)
 }
 moon.rotation.y=world.free(2,1)?pi/2:0;
 ball(moon,.4,5.45,12,.84,.84,.84,glow(0xffeba8),18);
 for(let j=0;j<28;j++){
  const s=rand()*.046+.022;
  star(moon,rand()*9-4.5,3.1+rand()*4,11,s,0xfff2bf)
 }
 for(let i=0;i<104;i++){
  const t=rand()*pi*2,r=10+rand()*4,s=.021+rand()*.052;
  star(moon,r*Math.cos(t),5+rand()*11,r*Math.sin(t),s,i%2?0xffffcb:0xc7e7ff)
 }
 S.batch(moon,true);
 // Only keep detailed geometry for recent sight lines. A stable tile seed
 // keeps flowers, lamps and wall signs in the same place when revisiting.
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
  const u=x*unit,v=z*unit;
  const edge=x===0||z===0||x===n-1||z===n-1;
  const h=edge?2.89:2.145+rand()*.26;
  tiles[z][x]={x,z,h,seed:Math.floor(rand()*4294967296)};
  if(!grid[z][x])continue;
  box(land,u,h/2,v,unit-.16,h,unit-.16,leaf);
  box(land,u,h+.107,v,unit-.04,.385,unit-.04,crown);
  if(edge&&rand()<.47){
   const height=h+rand()*2.78;
   cyl(land,u,h+.63,v,.146,3.07,wood);
   ball(land,u,h+1.78,v,1.23,1.46,1.23,leaf,9);
   ball(land,u,height+1.03,v,1,1,1,crown,8)
  }
 }
 function detail({x,z,h,seed}){
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const u=x*unit,v=z*unit,walls=group(scene);
  if(!grid[z][x]){
   box(walls,u,-.036,v,unit-.032,.076,unit-.032,(x+z)%2?floor:new T.Color(floor).lerp(new T.Color(crown),.12),.026);
   for(let k=0;k<6;k++)box(walls,u+(rand()-.5)*2,.005,v+(rand()-.5)*2,.095,.009,.054,rand()>.5?0xf4c377:0xffefb8).rotation.y=k*2.4;
   S.batch(walls);S.batch(walls,true);return walls
  }
  box(walls,u,.219,v,unit,.45,unit,0x193062,.114);
  box(walls,u,h/2+.17,v,unit+.056,h-.12,unit+.056,(x+z)%2?leaf:new T.Color(leaf).multiplyScalar(.85),.23);
  box(walls,u,h+.107,v,unit+.089,.46,unit+.089,crown,.196);
  for(let t=0;t<4;t++){
   const dx=Math.round(Math.sin(t*pi/2)),dz=Math.round(Math.cos(t*pi/2));
   if(!world.free(x+dx,z+dz))continue;
   const hgroup=group(walls,u+dx*unit*.5,0,v+dz*unit*.5);
   hgroup.rotation.y=t*pi/2;
   box(hgroup,0,.112,.053,unit,.211,.14,0x2e2c4e,.053);
   box(hgroup,0,.225,.043,unit,.076,.186,glow(accent),.032);
   if(!race&&((x===1+sx*corridor&&z===1+sz*corridor&&dx===-sx&&dz===-sz)||
      (x+dx+z+dz>3&&(x*17+z*13+t*5)%11===1))){
    const i=x+z*3+t,who=players[x===1+sx*corridor&&z===1+sz*corridor?0:i%players.length]||'3 Anh Em';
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
  S.batch(walls);S.batch(walls,true);return walls
 }
 const cache=new Map();
 S.batch(land);
 // Sample sight lines only when moving. Include the adjacent tiles so foliage
 // at the edges of an opening doesn't pop in when turning a corner.
 const rays=Array.from({length:72},(_,i)=>[Math.sin(i*pi/36)*.125,Math.cos(i*pi/36)*.125]);
 let lastX=-1,lastZ=-1;
 function visibility(x,z){
  if(Math.hypot(x-lastX,z-lastZ)<.11)return;
  lastX=x;lastZ=z;
  const visible=new Set();
  for(const tile of cache.values())tile.visible=false;
  for(const [dx,dz] of rays){
   let px=-1,pz=-1;
   for(let d=0;d<80;d++){
    const u=Math.round(x+dx*d),v=Math.round(z+dz*d);
    if(u===px&&v===pz)continue;
    if(!world.free(u,v))break;
    px=u;pz=v;
    for(let j=Math.max(0,v-1);j<=Math.min(v+1,n-1);j++){
     for(let k=Math.max(0,u-1);k<=Math.min(u+1,n-1);k++)visible.add(tiles[j][k])
    }
   }
  }
  for(const cell of visible){
   const tile=cache.get(cell)||detail(cell);
   tile.visible=true;cache.delete(cell);cache.set(cell,tile)
  }
  while(cache.size>Math.max(88,visible.size)){
   const [cell,tile]=cache.entries().next().value;
   S.clear(tile);tile.removeFromParent();cache.delete(cell)
  }
 }
 const fireflies=group(scene);
 for(let i=0;i<world.cells.length;i++){
  const cell=world.cells[i];if(i%2===0)continue;
  star(fireflies,cell.x*unit+rand()-.5,rand()*1.8+.25,cell.z*unit+rand()-.5,.033,[0xffea80,0xffb2ef,0x86ffe7][palette])
 }
 S.batch(fireflies,true);spark.dispose();
 const animateGate=exitGate(scene,S,world,leaf,crown);
 return {animateGate,moon,fireflies,visibility}
}
// Draw the actual solo layout in small batches, only while the picker is open.
const previews=new Map();
export function previewGardens(modal){
 const tiles=Array.from(modal.querySelectorAll('.gardenChoice .hedge10'));
 function draw(index){
  const tile=tiles[index];
  if(!tile?.isConnected||!modal.open)return;
  if(!previews.has(index)){
   const {grid,n}=garden('CHIBI',index+1);
   let path='';
   for(let row=0;row<n;row++)for(let col=0;col<n;col++){
    if(grid[row][col])path+='M'+col+' '+row+'h1v1h-1Z'
   }
   previews.set(index,'<svg aria-hidden="true" viewBox="0 0 '+n+' '+n+'" shape-rendering="crispEdges"><path fill="#fff9d9" d="'+path+'"/></svg>')
  }
  tile.querySelector('i').innerHTML=previews.get(index);
  if(index+1<tiles.length)requestAnimationFrame(()=>draw(index+1))
 }
 requestAnimationFrame(()=>draw(0))
}
export function startMaze({root,audio,earn,user,me,people,code,save,onLeave,tone,chime,toast,initial,live,submit}){
 const score=nightScore(audio),race=!!live(),theme=()=>race?variant(code()):level,title=()=>gardens[theme()-1][0];
 root.innerHTML='<canvas class="mazeView"></canvas><div class="mHeader"><button data-m="exit">'+ic('door')+' Về sảnh</button><strong id="mTime">0:00</strong><button data-act="invite">'+ic('users')+' Mời bạn</button></div>'+
 '<div id="mTask"></div><button id="mMusic" data-m="music"></button><div id="mFriends"></div><div class="mStick"><i></i></div><div id="mGuide"></div><div id="countIn" hidden></div><section id="mWin" hidden></section>';
 const $=q=>root.querySelector(q),canvas=$('.mazeView'),{renderer,size}=gameSurface(canvas);
 const camera=new T.PerspectiveCamera(72,1,.028,115);camera.rotation.order='YXZ';
 function musicLabel(){
  const b=$('#mMusic'),on=user.sound&&user.mazeMusic!==false;
  b.innerHTML=ic(on?'sound':'mute')+' Nhạc';b.setAttribute('aria-pressed',String(on))
 }
 musicLabel();
 const brightness=.55+(user.mazeLight??45)*.01;
 const S=studio({compact:true}),scene=new T.Scene(),friends=new Map(),keys=new Set(),stick=$('.mStick');
 let guide;
 let level=live()?.map||initial||people().find(a=>a.maze)?.maze?.level||1,world,art,p,start,elapsed,frame,prior=clock(),stamp=0,bob=0,won=false,look;
 let stickId=null,joy={x:0,y:0},room=code(),arms,actions,ready=false,crossed=false,now=0;
 const listeners=new AbortController();
 const listen=(el,name,cb)=>el.addEventListener(name,cb,{signal:listeners.signal});
 function resize(){
  const w=root.clientWidth,h=root.clientHeight;
  camera.aspect=w/h;camera.fov=w<h?84:71;camera.updateProjectionMatrix();
  size(w,h)
 }
 function spawn(){
  p={...world.start,yaw:world.free(2,1)?-pi/2:pi,pitch:-.113};
  actions?.reset();start=elapsed=0;won=crossed=false;keys.clear();look=null;joy={x:0,y:0};
 }
 function begin(){
  S.clear(scene);friends.clear();camera.clear();
  world=garden(race?room:'CHIBI',level,race);art=gardenScene(scene,S,world,theme(),people().map(p=>p.name),race,brightness);
  guide=!race&&user.mazeGuide?exitDirections(world):null;
  scene.add(camera);arms=hands(S,camera,user);
  if(race)actions=mazeActions({world,scene,unit,root,actor:()=>p,submit,tone,toast});
  spawn();stamp=-500;bob=0;
  $('#mWin').hidden=true;$('#mGuide').hidden=false;$('#mTask').hidden=false;
  $('[data-act=invite]').hidden=!race&&level>3;
  $('#mTask').textContent=(race?'Đua · Khó · ':level+' · ')+title();
  $('#mGuide').textContent='Tìm cổng xanh · Kéo để nhìn quanh';
  resize()
 }
 function syncFriends(){
  const peers=people().filter(a=>a.id!==me()&&a.maze?.level===level&&Number.isFinite(a.maze.x));
  for(const [id,f] of friends)if(!peers.some(a=>a.id===id&&a.name===f.name&&JSON.stringify(a.look)===f.key)){S.clear(f.model.a);f.model.a.removeFromParent();friends.delete(id)}
  if(!crossed&&!won)actions?.receive(peers);
  const peersBox=$('#mFriends');
  const labels=peers.map(q=>q.name+(race?'':q.maze.time?' · '+timeCode(q.maze.time):''));
  const tag=JSON.stringify(labels);
  if(peersBox.dataset.tag!==tag){
   peersBox.dataset.tag=tag;
   peersBox.replaceChildren(...labels.map(text=>{const b=document.createElement('span');b.textContent=text;return b}))
  }
  for(const q of peers){
   const c=q.maze;
   if(!friends.has(q.id)){
    const model=S.chef(scene,q.hero,q.look,'',true,false,null,'maze');
    S.label(model.a,0,2.159,0,1.36,.28,q.name,'#fff','#196464');
    model.a.position.set(c.x*unit/100,0,c.z*unit/100);
    model.a.rotation.y=c.yaw*pi/180+pi;
    friends.set(q.id,{model,name:q.name,key:JSON.stringify(q.look)})
   }
   const f=friends.get(q.id);f.goal={x:c.x/100,z:c.z/100};
   f.vanish=c.vanish;f.jab=c.jab?.at;
   f.yaw=c.yaw*pi/180+pi;
  }
 }
 function finish(result){
  won=true;score.hush();keys.clear();chime();
  const win=!result||result.winner===me(),coins=win?(race?210:80+10*level):25;
  user.coins+=coins;user.xp+=win?25:5;
  user.exits=(user.exits||0)+Number(win);if(win)earn({garden:1,gardens:1});
  user.gardenTimes??={};
  const scope=race?'duel'+level:'solo'+level;
  if(win){
   user.gardenTimes[scope]=Math.min(user.gardenTimes[scope]||Infinity,Math.max(1,Math.round(elapsed)));
   const solos=gardens.map((_,i)=>user.gardenTimes['solo'+(i+1)]).filter(v=>Number.isFinite(v)&&v>0);
   user.mazeStages=solos.length;
   user.mazeBestTime=solos.length?Math.round((solos.reduce((a,b)=>a+b,0)/1000)*10)/10:0;
  }
  save();$('#mGuide').hidden=true;$('#mTask').hidden=true;
  const screen=$('#mWin');screen.hidden=false;
  screen.innerHTML='<div><span>'+title()+'</span><h2>'+(win?race?'Bạn về nhất!':'Đã thoát mê cung!':'Bạn về sau')+'</h2><h3></h3><b>'+ic('coin')+' +'+coins+' vàng · +'+(win?25:5)+' XP</b>'+
   (race?'':'<button data-m="next" class="yellow primary">'+(level===(room?3:gardens.length)?'Chơi từ đầu':'Vườn tiếp theo')+'</button>')+'<button data-m="exit" class="light primary">Về sảnh</button></div>';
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
    const waiting=now<start;count.hidden=!waiting;
    if(waiting){count.textContent='Chuẩn bị xuất phát…';run=false;elapsed=0}
    else if(!won)elapsed=Math.max(0,now-start);
    const hint=crossed?'Đang xác nhận về đích…':'Ai tới cổng trước sẽ thắng!';
    if($('#mGuide').textContent!==hint)$('#mGuide').textContent=hint
   }
  }
  actions?.tick(now,!!start&&now>=start&&!won&&!crossed);
  const down=k=>+keys.has(k);
  const forward=down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown')-joy.y;
  const side=down('KeyD')-down('KeyA')+joy.x,dist=Math.hypot(forward,side);
  if(run){
   if(!race&&!start)start=t;
   p.yaw+=(down('ArrowLeft')-down('ArrowRight'))*dt*2.22;
   if(dist>.08){
    const speed=dt*1.916/Math.max(.55,dist);
    world.walk(p,(side*Math.cos(p.yaw)-forward*Math.sin(p.yaw))*speed,-(forward*Math.cos(p.yaw)+side*Math.sin(p.yaw))*speed);
    bob+=dt*11
   }
   if(!race)elapsed=start?t-start:0;
   if(world.escaped(p)){
    if(race){crossed=true;submit()}else finish()
   }
  }
  if(t-stamp>170){stamp=t;syncFriends();$('#mTime').textContent='⏱ '+timeCode(elapsed)}
  if(won||document.hidden||paused)return;
  if(guide&&!won){
   const hint=guide(p);if($('#mGuide').textContent!==hint)$('#mGuide').textContent=hint
  }else if(!crossed&&elapsed>4800)$('#mGuide').hidden=true;
  if(crossed)$('#mGuide').hidden=false;
  score.pulse(run&&user.sound&&user.mazeMusic!==false,Math.min(level,5),Math.hypot(p.x-world.gate.x,p.z-world.gate.z));
  camera.position.set(p.x*unit,1.413+Math.sin(bob)*.037,p.z*unit);
  art.moon.position.copy(camera.position);
  art.fireflies.position.set(Math.cos(t*.001)*.17,Math.sin(t*.002)*.12,Math.sin(t*.001)*.17);
  camera.rotation.set(p.pitch,p.yaw,actions?.shake()||0,'YXZ');
  const swing=actions?.localSwing()||0;
  for(let i=0;i<2;i++){
   const u=i?1:-1,x=u*Math.min(.475,camera.aspect*.407);
   const jab=i?swing:0;
   arms.arms[i].root.visible=!actions?.active();
   arms.pose(i,x*(1-.78*jab),-.36+Math.sin(bob)*.032*u+.29*jab,-.66-.17*jab,[x*1.24,-.669,-.348],.737+.22*jab,.64+1.71*jab)
  }
  art.visibility(p.x,p.z);
  art.animateGate(Math.hypot(p.x-world.gate.x,p.z-world.gate.z),t);
  for(const f of friends.values()){
   const a=f.model.a,g=f.goal;
   followPose(a,g.x*unit,g.z*unit,f.yaw,dt);
   a.visible=!(f.vanish&&now<f.vanish+vanishMs)&&Math.hypot(a.position.x-camera.position.x,a.position.z-camera.position.z)>1.18;
   f.model.ride(a.position.x,a.position.z,a.rotation.y,dt,a.position.distanceTo(camera.position));
   const punch=actions?.swing(f.jab);
   if(punch)f.model.limbs[1].rotation.set(-punch*1.55,0,0)
  }
  size(root.clientWidth,root.clientHeight,dt);renderer.render(scene,camera)
 }
 listen(window,'resize',resize);
 listen(window,'keydown',e=>{
  if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='Escape'){onLeave();return}
  const skill={KeyF:'punch',KeyQ:'hide',KeyG:'paint'}[e.code];
  if(skill&&actions){e.preventDefault();if(!e.repeat)actions.ability(skill);return}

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
  if(b.dataset.m==='next'&&won){level=level%(room?3:gardens.length)+1;begin()}
 });
 begin();frame=requestAnimationFrame(tick);
 return {racing:race,send:()=>({x:Math.round(p.x*100),z:Math.round(p.z*100),level,yaw:Math.round(p.yaw*180/pi)%360,ready,time:won?Math.round(elapsed):0,...actions?.send()}),
  stop(){score.stop();cancelAnimationFrame(frame);listeners.abort();S.dispose(scene);renderer.dispose();renderer.forceContextLoss();root.replaceChildren()}}
}

// Trace the route once per maze, then look up the next tile as the camera turns.
function exitDirections({gate,n,free}){
 const queue=[gate],next=new Map([[gate.z*n+gate.x,gate]]);
 for(const cell of queue){
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=cell.x+dx,z=cell.z+dz,key=z*n+x;
   if(!free(x,z)||next.has(key))continue;
   next.set(key,cell);queue.push({x,z})
  }
 }
 return p=>{
  const target=next.get(Math.round(p.z)*n+Math.round(p.x))||gate;
  const angle=Math.atan2(p.x-target.x,p.z-target.z)-p.yaw;
  return ['↑','↖','←','↙','↓','↘','→','↗'][Math.round(angle*4/Math.PI)&7]+' · Lối ra'
 }
}

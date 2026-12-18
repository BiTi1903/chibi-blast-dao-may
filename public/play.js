import {drawBlaster} from './doll.js';
import {sprite,colors,names,ic,companions} from './art.js';
import {powers,bindings,initialRules,keyLabel,palette} from './cloud.js';
export const arenaNames=['Đảo Nắng','Bến Cảng','Trạm Gió','Đảo Mây'];
export const gunStats=([d=0,s=0,m=0]=[])=>({damage:18+2*d,delay:.2-.018*s,mag:16+4*m});
const $=q=>document.querySelector(q),canvas=$('#arena'),ctx=canvas.getContext('2d'),W=1320,H=760,R=25;
const maps=[
 [[202,155,156,62],[962,543,156,62],[202,543,156,62],[962,155,156,62],[421,285,72,182],[827,285,72,182],[566,120,188,60],[566,580,188,60],[112,345,64,64],[1144,345,64,64],[624,343,72,72]],
 [[305,120,76,180],[939,460,76,180],[305,460,76,180],[939,120,76,180],[513,258,294,64],[513,438,294,64],[113,355,90,70],[1117,355,90,70],[614,100,92,64],[614,596,92,64]],
 [[172,209,76,162],[1072,389,76,162],[172,484,206,66],[942,210,206,66],[495,176,88,161],[737,423,88,161],[683,155,158,66],[479,539,158,66],[365,340,68,68],[887,352,68,68],[626,346,68,68]],
 [[204,162,145,66],[971,532,145,66],[204,532,145,66],[971,162,145,66],[444,243,72,148],[804,369,72,148],[509,518,148,66],[663,176,148,66],[613,337,94,86],[123,343,72,72],[1125,345,72,72]]
];
const spawns=[[98,114],[1222,646],[1222,114],[98,646]];
let opts,game,blocks,anim,paused,prev,view,elapsed,fx=[],pressed={},mouse={},ctrl=[],local,latest,timer,lastPaint,report=[],sounds={},keyFire=false,tap=false;
const thumbnails=new WeakMap();
let rules,keys,shake=0;
let commands=[0,0];
const seen=new WeakMap();
const movement=new WeakMap();
const skillTime=[0,3,3,0];
const dashDelay=3.5;
const difficulty=[
 {speed:97,delay:.56,spread:.68,damage:9},
 {speed:129,delay:.41,spread:.46,damage:12},
 {speed:168,delay:.31,spread:.29,damage:14}
];
const bulletColor=p=>palette[p.look?.[10]]?.[1]||colors[p.hero];
const effects=()=>opts.user.effects!==false;
function showPowerButtons(){
 const [name,,symbol]=powers[local.hero];
 for(const [id,label,icon] of [['reload','Nạp đạn','reload'],['dash','Lướt','dash'],['burst',name,symbol]]){
  const el=$('#'+id);
  el.innerHTML=ic(icon)+'<small>'+label+'</small><kbd>'+keyLabel(keys[id])+'</kbd><b></b>';
 }
 $('#entry').innerHTML='<strong>'+arenaNames[opts.arena]+'</strong><span>'+rules.goal+' hạ gục · '+rules.duration+' giây</span>';
}
function updatePower(id,remaining,max){
 const el=$('#'+id);
 el.classList.toggle('charging',remaining>0);
 el.style.setProperty('--rest',Math.max(0,remaining/max*360)+'deg');
 const txt=remaining>0?Math.ceil(remaining)+'':'';
 if(el.lastElementChild.textContent!==txt)el.lastElementChild.textContent=txt;
}

const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const norm=(x,y)=>{const d=Math.hypot(x,y)||1;return [x/d,y/d]};
function rectHit(x,y,pad=0){return blocks.some(([l,t,w,h])=>x>l-pad&&x<l+w+pad&&y>t-pad&&y<t+h+pad)}
function clear(a,b,r=4){const steps=Math.ceil(distance(a,b)/14);for(let i=1;i<steps;i++)if(rectHit(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps,r))return false;return true}
function move(p,x,y,dt){
 const speed=(p.dashTime>0?846:p.bot?difficulty[rules.difficulty].speed:231)*dt;
 const [u,v]=p.dashTime>0?[p.dashX,p.dashY]:norm(x,y);
 if(x||y)movement.set(p,performance.now());
 const xx=clamp(p.x+u*speed,43,W-43),yy=clamp(p.y+v*speed,57,H-41);
 if(!rectHit(xx,p.y,R))p.x=xx;if(!rectHit(p.x,yy,R))p.y=yy;
}
function createPlayer(data,i){
 const [x,y]=spawns[i];
 return {...data,x,y,dashTime:0,dashCD:0,skillCD:0,active:0,flash:0,dir:x<W/2?1:-1,health:100,inv:0,k:0,d:0,ammo:gunStats(data.gun).mag,reload:0,dead:0,wait:0,hurt:0}
}
function spawn(p){
 const others=game.p.filter(q=>q!==p&&!q.dead);
 const s=spawns.map(([x,y])=>({x,y})).sort((a,b)=>Math.min(...others.map(q=>distance(b,q)))-Math.min(...others.map(q=>distance(a,q))));
 Object.assign(p,s[0],{inv:1.4,dashTime:0,active:0,health:100,ammo:gunStats(p.gun).mag,dead:0,reload:0,hurt:0,wait:0})
}
function target(p,visible=true){
 return game.p.filter(q=>q.id!==p.id&&!q.dead&&(!visible||clear(p,q))).sort((a,b)=>distance(a,p)-distance(b,p))[0]
}
const decisions=new WeakMap();
function botControl(p){
 let ai=decisions.get(p);
 if(!ai||ai.at-game.time>.12){ai={at:game.time,input:decide(p)};decisions.set(p,ai)}
 return ai.input
}
function decide(p){
 const enemy=target(p)||target(p,false);if(!enemy)return [0,0,0,0,0,0];
 const dist=distance(p,enemy),a=Math.atan2(enemy.y-p.y,enemy.x-p.x),open=clear(p,enemy);
 let dx,dy;
 if(!open){
  const corners=blocks.flatMap(([l,t,w,h])=>[[l-34,t-34],[l+w+34,t-34],[l-34,t+h+34],[l+w+34,t+h+34]]).map(([x,y])=>({x,y})).filter(q=>distance(q,p)>15&&clear(p,q,24));
  const grade=q=>distance(q,p)*.7+distance(q,enemy)+(clear(q,enemy)?0:840);
  const dest=corners.sort((a,b)=>grade(a)-grade(b))[0]||enemy;dx=dest.x-p.x;dy=dest.y-p.y;
 }else{
  const step=dist>400?1:dist<200?-1:0,strafe=Math.sin(game.time*1.47+p.id*2);
  dx=Math.cos(a)*step-Math.sin(a)*strafe;dy=Math.sin(a)*step+Math.cos(a)*strafe
 }
 const shot=a+(Math.random()-.5)*difficulty[rules.difficulty].spread;
 return [dx,dy,Math.cos(shot),Math.sin(shot),+(open&&dist<675),0]
}
function controls(){
 const held=(key,arrow)=>Number(!!(pressed[keys[key]]||pressed[arrow]));
 let dx=held('right','ArrowRight')-held('left','ArrowLeft');
 let dy=held('down','ArrowDown')-held('up','ArrowUp');
 if(sticks.move.active){dx=sticks.move.x;dy=sticks.move.y}
 if(!local||local.dead||$('dialog').open)return [0,0,0,0,0,0,...commands];
 let aim=mouse.x!=null?[mouse.x-local.x,mouse.y-local.y]:[local.dir,0],fire=mouse.down||pressed[keys.shoot]||tap;
 if(sticks.aim.active){aim=[sticks.aim.x,sticks.aim.y];fire=true}
 if(!fire&&opts.user.autoFire){
  const q=target(local);
  if(q){aim=[q.x-local.x,q.y-local.y];fire=true}
 }
 if((pressed[keys.shoot]&&opts.user.assist)||(sticks.aim.active&&Math.hypot(...aim)<.22)||(!fire&&mouse.x==null&&!sticks.aim.active&&opts.user.assist)){
  const q=target(local)||target(local,false);if(q)aim=[q.x-local.x,q.y-local.y]
 }
 return [...norm(dx,dy),...norm(...aim),+!!fire,+(!!pressed[keys.reload]||keyFire),...commands]
}
export function localInput(){const result=controls();tap=false;keyFire=false;return result}
export function reload(){keyFire=true}
function trigger(index) {
 if(!game||paused||local.dead||game.time>rules.duration||$('dialog').open)return;
 commands[index]=(commands[index]+1)%65536;
}
export function dash(){trigger(0)}
export function burst(){trigger(1)}
function ring(p,color,radius){
 if(effects())fx.push({type:'ring',x:p.x,y:p.y,radius,color,life:.38,total:.38});
}
function floatText(p,text,color){
 if(opts.user.numbers!==false)fx.push({type:'text',text,x:p.x+Math.random()*30-15,y:p.y-40,color,life:.72});
}
function emit(p,c,num=10){if(!effects())return;for(let i=0;i<num;i++){const a=Math.random()*6.28,s=40+Math.random()*135;fx.push({x:p.x,y:p.y,dx:s*Math.cos(a),dy:s*Math.sin(a),life:.3+Math.random()*.25,color:c})}}
function shotSound(){if(performance.now()-(sounds.last||0)>70){opts.tone(340,.088,60,.06,'triangle');sounds.last=performance.now()}}
function launchShot(p,angle,power=false){
 const speed=power?675:795;
 const dx=Math.cos(angle),dy=Math.sin(angle);
 game.b.push({x:p.x+dx*21,y:p.y+dy*21,dx:dx*speed,dy:dy*speed,
  from:p.id,life:1.28,power,hits:power?[]:undefined});
 p.flash=.085;
}
function hit(p,from,amount){
 if(p.dead||p.inv||p.dashTime>0||(p.hero===2&&p.active>0))return;
 p.health=Math.max(0,p.health-amount);
 p.hurt=.13;
 floatText(p,'−'+amount,p===local?'#ffa1b5':'#fff185');
 emit(p,bulletColor(from),6);
 if(p===local){
  if(opts.user.shake)shake=.16;
  opts.tone(158,.12,45,.055,'triangle');
 }
 if(p.health>0)return;
 p.dead=2.5;p.d++;from.k++;
 ring(p,colors[p.hero],80);emit(p,colors[p.hero],25);
 report.push({s:from.name+'  ✦  '+p.name,t:performance.now()});
 if(from===local)opts.tone(520,.2,1240);
 if(from.k>=rules.goal)game.time=0;
}
function heal(p,amount){
 const restored=Math.min(100-p.health,amount);
 if(!restored)return;
 p.health+=restored;emit(p,'#68ffb1');floatText(p,'+'+restored,'#84ffae');
 if(p===local)opts.tone(680,.22,1190);
}
function cast(p,ax,ay) {
 p.skillCD=powers[p.hero][3];
 p.active=skillTime[p.hero];
 emit(p,colors[p.hero],18);
 ring(p,colors[p.hero],p.hero===3?190:75);
 if(p.hero===0){
  const angle=Math.atan2(ay,ax||(!ay?p.dir:0));
  for(let i=-3;i<=3;i++)launchShot(p,angle+i*.14,true);
 }
 if(p.hero===1){p.reload=0;p.ammo=gunStats(p.gun).mag}
 if(p.hero===3){
  heal(p,35);
  for(const enemy of game.p){
   if(enemy!==p&&distance(enemy,p)<=190)hit(enemy,p,32);
  }
 }
 if(p===local)opts.tone(350,.36,1480,.065,'triangle');
}
function useCommands(p,input) {
 const [x,y,ax,ay,,,moveId=0,powerId=0]=input;
 const [lastMove,lastPower]=seen.get(p)||[0,0];
 seen.set(p,[moveId,powerId]);
 if(moveId!==lastMove&&moveId&&!p.dashCD){
  [p.dashX,p.dashY]=x||y?norm(x,y):norm(ax||(!ay?p.dir:0),ay);
  p.dashCD=dashDelay;p.dashTime=.17;
  ring(p,'#75efff',57);
  if(p===local)opts.tone(780,.19,130,.06,'triangle');
 }
 if(powerId!==lastPower&&powerId&&!p.skillCD)cast(p,ax,ay)
}
function step(dt){
 game.time-=dt;
 if(opts.owner&&game.p.length>1){
  for(const p of game.p)if(p!==local&&!p.bot&&!opts.getPlayers().some(q=>p.id===q.id)){
   p.bot=true;p.name=names[p.hero]+' BOT';
  }
 }
 if(game.time>rules.duration)return;
 for(let p of game.p){
  const g=gunStats(p.gun);p.hurt=Math.max(0,p.hurt-dt);p.inv=Math.max(0,p.inv-dt);p.wait-=dt;
  for(const name of ['active','skillCD','dashTime','dashCD','flash'])p[name]=Math.max(0,p[name]-dt);
  const input=p.bot?botControl(p):p===local?ctrl:opts.getPlayers().find(q=>p.id===q.id)?.ctrl||[0,0,0,0,0,0];
  if(p.dead>0){p.dead-=dt;if(p.dead<=0)spawn(p);continue}
  const [x,y,ax,ay,fire,load]=input;
  if(!p.bot)useCommands(p,input);
  if(p.dashTime>0)emit(p,bulletColor(p),2);
  const rapid=p.hero===1&&p.active>0;
  move(p,x,y,dt);if(Math.abs(ax)>.02)p.dir=Math.sign(ax);
  if(p.reload>0){p.reload-=dt;if(p.reload<=0){p.reload=0;p.ammo=g.mag}continue}
  if(!rapid&&((load&&p.ammo<g.mag)||p.ammo===0)){p.reload=1.2;continue}
  if(fire&&p.wait<=0&&(ax||ay)){
   p.wait=p.bot?difficulty[rules.difficulty].delay:g.delay*(rapid?.5:1);
   if(!rapid)p.ammo--;
   p.inv=0;
   launchShot(p,Math.atan2(ay,ax));
   if(p===local)shotSound()
  }
 }
 keyFire=false;
 for(const m of game.med){
  if(m.cd>0){m.cd-=dt;continue}
  const p=game.p.find(p=>!p.dead&&p.health<100&&distance(p,m)<39);
  if(p){heal(p,35);m.cd=14}
 }
 for(const b of game.b){
  b.life-=dt;b.x+=b.dx*dt;b.y+=b.dy*dt;
  if(b.x<18||b.x>W-18||b.y<24||b.y>H-22||rectHit(b.x,b.y,3)){b.life=0;emit(b,'#ffcf48',3);continue}
  const from=game.p.find(p=>p.id===b.from);
  const q=game.p.find(p=>p.id!==b.from&&!p.dead&&!p.inv&&!b.hits?.includes(p.id)&&distance(p,b)<R+(b.power?13:7));
  if(!q||!from)continue;
  if(b.power)b.hits.push(q.id);
  else b.life=0;
  const damage=from.bot?difficulty[rules.difficulty].damage:gunStats(from.gun).damage;
  hit(q,from,b.power?24:damage);
 }
 game.b=game.b.filter(b=>b.life>0);
 if(game.time<=0)game.time=0
}
export function gameFrame(){
 if(!game)return null;
 return JSON.parse(JSON.stringify({time:game.time,p:game.p,b:game.b,med:game.med},(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v))
}
export function receiveFrame(f){
 if(!opts||!game||opts.owner||!Array.isArray(f?.p)||!Array.isArray(f.b)||!Array.isArray(f.med)||!f.p.find(p=>p?.id===opts.me))return;
 if(f.p.length>4||!Number.isFinite(f.time)||!f.p.every(p=>p&&Number.isInteger(p.hero)&&p.hero>=0&&p.hero<4&&Number.isInteger(p.id)&&typeof p.name==='string'&&p.name.length<=32&&Array.isArray(p.look)&&Array.isArray(p.gun)&&['x','y','health','ammo','k','d','dead','dir'].every(key=>Number.isFinite(p[key]))))return;
 for(const p of f.p){
  const old=game.p.find(q=>p.id===q.id);
  if(old&&old.health>p.health){
   emit(p,'#ffd950');floatText(p,'−'+(old.health-p.health),'#fff185');
   if(p.id===opts.me&&opts.user.shake)shake=.16;
  }
  if(old&&!old.dead&&p.dead)ring(p,colors[p.hero],80);
  if(old&&old.dead===0&&p.health>old.health)floatText(p,'+'+(p.health-old.health),'#84ffae');
  if(old&&p.skillCD>old.skillCD)ring(p,colors[p.hero],p.hero===3?190:75);
  if(old&&p.dashCD>old.dashCD)ring(p,'#75efff',57);
  if(old&&distance(old,p)>1)movement.set(p,performance.now());
  if(old&&p.id===opts.me&&old.ammo>p.ammo)shotSound();
  if(old&&!old.dead&&!p.dead&&distance(old,p)<90){p.tx=p.x;p.ty=p.y;p.x=old.x;p.y=old.y}
 }
 game=f;local=game.p.find(q=>q.id===opts.me);latest=performance.now()
}
function simulateGuest(dt){
 const lag=performance.now()-latest;
 for(const p of game.p){
  if(p.tx!=null){const moving=p===local&&(ctrl[0]||ctrl[1]);const alpha=1-Math.exp(-dt*(moving?3:17));p.x+=(p.tx-p.x)*alpha;p.y+=(p.ty-p.y)*alpha}
  if(p.hurt)p.hurt=Math.max(0,p.hurt-dt)
 }
 if(lag<220&&game.time<=rules.duration){
  if(!local.dead){move(local,ctrl[0],ctrl[1],dt);if(ctrl[2])local.dir=Math.sign(ctrl[2])}
  for(const b of game.b){b.x+=b.dx*dt;b.y+=b.dy*dt}
 }
}
function box(x,y,w,h,r,fill,stroke,l=2){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke()}
}
function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function label(s,x,y,size,c='#fff',outline='#0a2043'){
 ctx.font=size+'px Nunito';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle=outline;ctx.lineWidth=5;ctx.strokeText(s,x,y,174);ctx.fillStyle=c;ctx.fillText(s,x,y,174)
}
let floor;
function makeFloor(){
 floor=document.createElement('canvas');floor.width=W;floor.height=H;const g=floor.getContext('2d');
 g.beginPath();g.roundRect(8,8,W-16,H-16,38);g.clip();g.fillStyle=['#f1d59d','#bed6e3','#8bd39c','#fbe1ec'][opts.arena];g.fillRect(0,0,W,H);
 for(let i=0;i<W;i+=88)for(let j=0;j<H;j+=76){g.strokeStyle='#584a3121';g.strokeRect(i,j,88,76);g.fillStyle=(i/88+j/76)%2?'#fff1':'#352f3a04';g.fillRect(i+2,j+2,84,72)}
 g.lineWidth=6;g.strokeStyle='#fff7';g.beginPath();g.arc(W/2,H/2,138,0,Math.PI*2);g.moveTo(W/2,0);g.lineTo(W/2,H);g.stroke();
 for(let x of [12,W-12])for(let y=40;y<H-30;y+=24){g.fillStyle=y%48===40?'#20426c':'#ffe35c';g.fillRect(x-6,y,12,24)}
 for(let y of [14,H-14])for(let x=32;x<W-40;x+=40){g.fillStyle=x%80===32?'#fff':'#f9ad3d';g.fillRect(x,y-6,40,12)}
 // Inset lane markings, beach pebbles and palm fronds.
 const style=['#bf8c4855','#53688866','#39895266','#db7f9c59'][opts.arena];
 for(let i=0;i<185;i++){
  const x=(i*331)%W,y=(i*i*57+i*137)%H;
  g.fillStyle=i%2?style:'#ffffff55';g.beginPath();g.ellipse(x,y,i%3+1,1.4,i*.57,0,Math.PI*2);g.fill()
 }
 for(let [x,y] of spawns){
  g.save();g.translate(x,y);g.lineWidth=3;g.strokeStyle='#fff9';
  g.setLineDash([14,8]);g.beginPath();g.arc(0,0,53,0,Math.PI*2);g.stroke();g.restore()
 }
 function leaves(x,y,flip,down,shadow){
  g.save();g.translate(x,y);g.scale(flip,down);
  for(let i=0;i<7;i++){
   g.save();g.rotate(i*.29-.1);g.scale(.84+.17*Math.sin(i*5),.87);
   const leaf=new Path2D('M0 0Q54 -37 121 8Q89 -1 73 6L82 -7L63 7L41 10L51 0L32 11Z');
   g.fillStyle=shadow?'#273e5760':i%2?'#319954':'#58bd45';g.fill(leaf);
   if(!shadow){g.fillStyle=i%2?'#83dc42':'#a0e546';g.fill(new Path2D('M0 0Q54 -37 121 8Q61 -13 0 0Z'))}
   g.restore()
  }
  g.restore()
 }
 for(const [x,y,flip,down] of [[7,8,1,1],[1313,8,-1,1],[7,752,1,-1],[1313,752,-1,-1]]){
  leaves(x+flip*18,y+down*24,flip,down,true);leaves(x,y,flip,down,false)
 }
 if(opts.arena===3){
  const gradient=g.createLinearGradient(0,0,0,H);
  gradient.addColorStop(0,'#faebff');gradient.addColorStop(1,'#ffdfd6');
  g.fillStyle=gradient;g.fillRect(0,0,W,H);
  g.strokeStyle='#da89ab40';g.lineWidth=2;
  for(let x=-H;x<W+H;x+=100){
   g.beginPath();g.moveTo(x,0);g.lineTo(x-H,H);g.moveTo(x,0);g.lineTo(x+H,H);g.stroke()
  }
  g.save();g.translate(W/2,H/2);g.strokeStyle='#fffaf1';g.lineWidth=8;
  for(let r of [114,132,146,292]){
   g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()
  }
  for(let i=0;i<8;i++){
   g.rotate(Math.PI/4);g.fillStyle='#fac0d560';
   const petal=new Path2D('M0 92C-190 192 -24 249 0 270C24 249 190 192 0 92Z');
   g.fill(petal);g.stroke(petal)
  }
  g.restore();
  for(let i=0;i<114;i++){
   const x=(i*317)%W,y=(i*137+i*i*321)%H;
   g.fillStyle=i%2?'#ffa3bb96':'#fffffff5';
   g.beginPath();g.ellipse(x,y,3,7,i*5,0,Math.PI*2);g.fill()
  }
  for(let x of [8,W-8]){
   for(let y=20;y<H;y+=38){
    g.fillStyle='#eca3c6';g.beginPath();g.arc(x,y,22,0,Math.PI*2);g.fill();
    g.fillStyle='white';g.beginPath();g.arc(x,y-5,21,0,Math.PI*2);g.fill()
   }
  }
  g.lineWidth=9;g.strokeStyle='#fff';g.beginPath();g.roundRect(24,15,W-48,H-30,36);g.stroke();
  g.lineWidth=3;g.strokeStyle='#faac6b';g.stroke();
 }
 for(let [x,y,w,h] of blocks){g.fillStyle='#54436238';g.beginPath();g.roundRect(x+4,y+2,w+6,h+9,9);g.fill()}
}
function obstacle([x,y,w,h],i){
 const crate=Math.abs(w-h)<28,blue=i%4===1||i%4===2;
 if(opts.arena===3){
  const rim=crate?'#af5377':blue?'#5c55ab':'#397e9b';
  const shade=crate?'#f493af':blue?'#aaa3f9':'#5de0dd';
  const surface=ctx.createLinearGradient(x,y-18,x,y+h);
  surface.addColorStop(0,'#fffdf8');surface.addColorStop(1,shade);
  box(x,y-5,w,h+6,16,shade,rim,3);
  box(x,y-18,w,h,16,surface,rim,3);
  box(x+6,y-12,w-12,h-12,11,'#ffffff33','#fff9',3);
  const cx=x+w/2,cy=y-18+h/2;
  if(crate){
   box(cx-7,y-17,14,h-2,2,'#ffb949');
   box(x+1,cy-7,w-2,14,2,'#ffb949');
   for(const side of [-1,1])dot(cx+11*side,cy-4,11,'#fff6cc');
   dot(cx,cy,8,'#ff628b')
  }else{
   for(const side of [-1,1]){
    const ox=w>h?w*.32:0,oy=w>h?0:h*.32;
    dot(cx+ox*side,cy+oy*side,6,rim);
    dot(cx+ox*side,cy+oy*side-2,5,'#fff6bc');
   }
   label('★',cx,cy,31,'#fff7ab',rim);
  }
  return;
 }
 const top=crate?'#fbc271':blue?'#65ceef':'#ff9862',base=crate?'#a4633a':blue?'#286498':'#c44439',rim=crate?'#874123':blue?'#1e487c':'#963635';
 box(x,y-7,w,h+7,7,base,rim,3);box(x,y-19,w,h,7,top,rim,3);
 ctx.lineWidth=4;ctx.strokeStyle=base;ctx.beginPath();
 if(crate){
  ctx.rect(x+7,y-12,w-14,h-14);ctx.moveTo(x+9,y-10);ctx.lineTo(x+w-9,y+h-28);ctx.moveTo(x+w-9,y-10);ctx.lineTo(x+9,y+h-28)
 }else for(let z=12;z<Math.max(w,h)-8;z+=14){
  if(w>h){ctx.moveTo(x+z,y-12);ctx.lineTo(x+z,y+h-26)}
  else{ctx.moveTo(x+7,y+z-19);ctx.lineTo(x+w-7,y+z-19)}
 }
 ctx.globalAlpha=.57;ctx.stroke();ctx.globalAlpha=1;box(x+6,y-17,w-12,4,2,'#fff7');
 if(!crate){rect(x+w-25,y+h-13,17,8,'#ffeb80');rect(x+9,y+h-12,5,7,'#fff7')}
}
function renderPlayer(p,now){
 if(p.dead)return;const my=p.id===opts.me;
 const x=p.x,y=p.y;
 ctx.save();ctx.translate(x,y);ctx.scale(p.dir,1);ctx.beginPath();ctx.ellipse(0,17,31,11,0,0,Math.PI*2);ctx.fillStyle='#30224e47';ctx.fill();
 if(my){
  ctx.lineWidth=3;ctx.strokeStyle='#0788ae';ctx.fillStyle='#5be7ed66';
  ctx.beginPath();ctx.ellipse(0,16,39,14,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
 }
 if(p.inv||p.active){
  const color=p.inv?'#26caff':colors[p.hero];
  const radius=48+Math.sin(now*.008)*2;
  dot(0,-17,radius,color+'52');
  ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();
  ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();
  ctx.arc(0,-17,radius-4,3.5,5);ctx.stroke()
 }
 if(p.look[7]&&p.look[7]<=4){
  const idx=p.look[7]-1;
  ctx.drawImage(companions,idx%2*627,Math.floor(idx/2)*627,627,627,-62,-30+Math.sin(now*.005)*4,36,36)
 }
 if(p.dashTime>0&&effects()){
  ctx.save();ctx.globalAlpha=.32;
  ctx.drawImage(sprite(p.hero,p.look),-49-p.dashX*25*p.dir,-72-p.dashY*25,98,101);
  ctx.restore()
 }
 const moving=now-(movement.get(p)??-1000)<90;
 if(moving&&effects()){ctx.translate(0,-Math.abs(Math.sin(now*.015))*5);ctx.rotate(Math.sin(now*.015)*.048)}
 if(p.flash>0&&effects())ctx.translate(-3,0);

 const full=sprite(p.hero,p.look);
 let actor=thumbnails.get(full);
 if(!actor){
  actor=document.createElement('canvas');actor.width=196;actor.height=202;
  const small=actor.getContext('2d');small.imageSmoothingQuality='high';small.drawImage(full,0,0,196,202);thumbnails.set(full,actor)
 }
 ctx.imageSmoothingQuality='high';ctx.drawImage(actor,-51,-75,102,105);
 if(!p.look[20])drawBlaster(ctx,p.hero,p.look);
 if(p.hurt)dot(0,-9,26,'#ff392968');ctx.restore();
 box(x-32,y-65,64,9,4,'#102445');box(x-30,y-63,60*p.health/100,5,2,my?'#6cff4a':'#ff4f61');
 label((my?'▼ ':'')+p.name,x,y-78,16,my?'#fff284':'white')
}
function hud(selector,value){
 const el=$(selector);if(el.textContent!==value)el.textContent=value
}
function particles(dt){
 for(const e of fx){
  e.life-=dt;
  if(e.life<=0)continue;
  ctx.save();
  if(e.type==='text'){
   e.y-=dt*72;
   ctx.globalAlpha=Math.min(1,e.life*5);
   label(e.text,e.x,e.y,22,e.color);
  }else if(e.type==='ring'){
   const progress=1-e.life/e.total;
   ctx.globalAlpha=1-progress;
   ctx.beginPath();ctx.arc(e.x,e.y,e.radius*Math.sqrt(progress),0,Math.PI*2);
   ctx.strokeStyle=e.color;ctx.lineWidth=12-9*progress;ctx.stroke();
   ctx.lineWidth=2;ctx.strokeStyle='white';ctx.stroke()
  }else{
   e.x+=e.dx*dt;e.y+=e.dy*dt;e.dy+=dt*210;
   const r=15*e.life;
   ctx.translate(e.x,e.y);ctx.rotate(e.life*9);
   ctx.fillStyle=e.color;ctx.strokeStyle='#ffffffcc';ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(0,-r*1.45);
   ctx.lineTo(r,0);ctx.lineTo(0,r*1.45);ctx.closePath();ctx.fill();ctx.stroke();
  }
  ctx.restore()
 }
 fx=fx.filter(e=>e.life>0);
}
function drawShot(b){
 const shooter=game.p.find(p=>p.id===b.from);
 if(!shooter)return;
 const color=bulletColor(shooter);
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.dy,b.dx));
 const trail=shooter.look?.[11]||0;
 if(effects()){
  const gradient=ctx.createLinearGradient(-52,0,0,0);
  gradient.addColorStop(0,color+'00');gradient.addColorStop(1,color);
  ctx.fillStyle=gradient;ctx.beginPath();ctx.moveTo(-52,0);ctx.lineTo(0,-9);
  ctx.lineTo(0,9);ctx.closePath();ctx.fill();
  dot(-25,0,3,'white');
  ctx.shadowBlur=8;ctx.shadowColor=color;
 }
 if(b.power||effects()){
  ctx.rotate(-Math.atan2(b.dy,b.dx));
  label(b.power?'★':['★','♥','●','ϟ'][trail],0,1,b.power?31:20,'#fff8b5',color);
 }else {dot(0,0,8,color);dot(0,0,4,'#fff')}
 ctx.restore();
}
function aimLine(){
 if(!opts.user.aimLine||local.dead||game.time>rules.duration||!ctrl[2]&&!ctrl[3])return;
 const a=ctrl[2],b=ctrl[3];
 let len=40;
 while(len<242&&!rectHit(local.x+a*len,local.y+b*len)&&local.x+a*len>16&&local.x+a*len<W-16&&local.y+b*len>16&&local.y+b*len<H-16)len+=4;
 ctx.save();ctx.translate(local.x,local.y);ctx.rotate(Math.atan2(b,a));
 ctx.strokeStyle='#3b3980aa';ctx.lineWidth=4;ctx.setLineDash([7,6]);ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(34,0);ctx.lineTo(len,0);ctx.stroke();
 ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();ctx.setLineDash([]);
 dot(len,0,6,'#fff');dot(len,0,4,'#ed427f');ctx.restore()
}
function paint(dt,now){
 const dpr=Math.min(2,window.devicePixelRatio||1),w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 ctx.imageSmoothingQuality="low";
 const fpv=opts.user?.pov==='1st';
 const baseZoom=w/h<1.08?Math.min(w/645,h/800):Math.min(w/1355,h/814);
 const zoom=fpv?baseZoom*1.45:baseZoom;
 const lookX=fpv?local.x+(local.dir||1)*85:local.x;
 const ax=fpv?(w/(zoom*2)-lookX):(w/zoom>W?(w/zoom-W)/2:-clamp(local.x-w/(zoom*2),-16,W-w/zoom+16));
 const ay=fpv?(h/(zoom*2)-local.y):(h/zoom-H)/2+15;
 view={ax,ay,zoom};ctx.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*zoom*ax,dpr*zoom*ay);
 rect(-ax,-ay,w/zoom,h/zoom,opts.arena===3?'#93ceff':'#24bdde');
 if(shake>0){ctx.translate(Math.sin(now)*shake*32,Math.cos(now)*shake*31);shake-=dt}
 for(let i=0;i<100;i++)box((i*97-500+now*.02)%2200-350,(i*149)%1700-460,23+i%4*7,4,3,'#b2ffff6e');
 box(1,9,W-2,H-2,45,'#1783b0','#abfeff',7);ctx.drawImage(floor,0,0);
 for(const m of game.med)if(m.cd<=0){
  const y=m.y+Math.sin(now*.004)*3;box(m.x-19,y-17,38,37,9,'#25bc94','#0a605d',3);rect(m.x-4,y-12,8,24,'white');rect(m.x-12,y-4,24,8,'white')
 }
 blocks.forEach(obstacle);
 aimLine();
 for(const b of game.b)drawShot(b);
 for(const p of game.p){
  if(!fpv||p!==local)renderPlayer(p,now);
  if(!p.dead&&p!==local&&(p.x+ax<0||p.x+ax>w/zoom)){
   const edge=p.x+ax<0?1:-1;
   const x=(edge>0?18:w/zoom-18)-ax;
   dot(x,p.y,13,'#132951');dot(x,p.y,9,colors[p.hero]);
  }
 }
 particles(dt);
 if(typeof window!=='undefined'&&window.WebGLRenderingContext){
  if(fpv&&!arena3d&&!arena3dLoading){
   arena3dLoading=true;
   import('./arena3d.js').then(m=>{arena3d=m.createArena3D()}).catch(()=>{});
  }
  arena3d?.sync({
   show:fpv,arena:opts.arena,blocks,W,H,game,local,
   aimAngle:Math.atan2(ctrl[3]||0,ctrl[2]||1),
   dt,now,fired:!!(ctrl[4]||tap)
  });
 }
 const secs=Math.min(rules.duration,Math.ceil(game.time));
 const txt=game.time>rules.duration?Math.ceil(game.time-rules.duration):local.dead?'Hồi sinh sau '+Math.ceil(local.dead):'';
 $('#entry').hidden=game.time<=rules.duration;
 updatePower('dash',local.dashCD,dashDelay);
 updatePower('burst',local.skillCD,powers[local.hero][3]);
 updatePower('reload',local.reload,1.2);
 hud('#count',txt);
 hud('#time',Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')+' · '+local.k+'/'+rules.goal);
 hud('#health','♥  '+local.health+' / 100');
 hud('#ammo',local.hero===1&&local.active>0?'∞ Bão điện':local.reload>0?'Đang nạp…':local.ammo+' / '+gunStats(local.gun).mag);
 report=report.filter(r=>now-r.t<3000);hud('#feed',report.slice(-3).map(r=>r.s).join('\n'))
}
let arena3d=null,arena3dLoading=false;
// Advance combat independently of screen redraws, including slow or hidden tabs.
function tick(){
 if(!game||paused)return;
 const now=performance.now(),dt=Math.max(0,(now-prev)/1000);prev=now;
 ctrl=controls();
 if(opts.owner){
  elapsed+=Math.min(dt,2);
  if(dt>2)game.time=Math.max(0,game.time-(dt-2));
  while(elapsed>=1/60&&game.time>0){step(1/60);elapsed-=1/60;tap=false}
 }else simulateGuest(Math.min(dt,.08));
 if(game.time<=0){const f=gameFrame();stopGame();opts.end(f)}
}
function loop(now){
 if(!game)return;
 anim=requestAnimationFrame(loop);
 if(!paused)paint(Math.min(.2,Math.max(0,now-lastPaint)/1000),now);
 lastPaint=now
}
function resetInput(){tap=false;pressed={};mouse={};keyFire=false;Object.values(sticks).forEach(s=>{s.active=false;s.el.firstElementChild.style.transform=''})}
export function stopGame(){clearInterval(timer);cancelAnimationFrame(anim);game=null;arena3d?.dispose();resetInput()}
export function pauseGame(value){paused=value;prev=performance.now();resetInput()}
export function startGame(config){
 stopGame();opts=config;const list=[...config.members];
 rules={...initialRules,...opts.rules};keys={...bindings,...opts.user.keys};
 commands=[0,0];shake=0;ctrl=[0,0,1,0,0,0,0,0];view=null;
 if(list.length===1)for(let i=1;i<=rules.bots;i++){const h=(list[0].hero+i)%4;list.push({id:i,bot:true,name:names[h]+' BOT',hero:h,look:[],gun:[0,0,0]})}
 blocks=maps[config.arena];makeFloor();game={p:list.map(createPlayer),time:rules.duration+3,b:[],med:[{x:287,y:345,cd:0},{x:1033,y:415,cd:0}]};
 local=game.p.find(q=>q.id===opts.me);showPowerButtons();elapsed=0;lastPaint=prev=latest=performance.now();timer=setInterval(tick,16);fx=[];report=[];paused=false;anim=requestAnimationFrame(loop)
}
const sticks={};
for(let id of ['move','aim']){
 const el=$(id==='move'?'#touchMove':'#touchAim'),s=sticks[id]={el};
 const drag=e=>{const r=el.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.36),dy=(e.clientY-r.top-r.height/2)/(r.height*.36),d=Math.max(1,Math.hypot(dx,dy));s.x=dx/d;s.y=dy/d;el.firstElementChild.style.transform='translate('+s.x*68+'%,'+s.y*68+'%)'};
 el.onpointerdown=e=>{s.active=true;s.id=e.pointerId;el.setPointerCapture(e.pointerId);drag(e)};
 el.onpointermove=e=>{if(s.active&&s.id===e.pointerId)drag(e)};
 el.onlostpointercapture=e=>{if(e.pointerId===s.id){s.active=false;el.firstElementChild.style.transform=''}}
}
canvas.onpointermove=e=>{if(view){mouse.x=e.clientX/view.zoom-view.ax;mouse.y=e.clientY/view.zoom-view.ay}};
canvas.onpointerdown=e=>{canvas.onpointermove(e);mouse.down=true;tap=true;canvas.setPointerCapture(e.pointerId)};
canvas.onlostpointercapture=()=>mouse.down=false;
window.addEventListener('blur',resetInput);
window.addEventListener('keydown',e=>{if(game&&!$('dialog').open){if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code===keys.shoot)tap=true;
 if(!e.repeat&&e.code===keys.dash)dash();
 if(!e.repeat&&e.code===keys.burst)burst();
 if(!e.repeat&&e.code===keys.reload)reload();
 if(e.code==='Space'||e.code.startsWith('Arrow')||Object.values(keys).includes(e.code))e.preventDefault();
 pressed[e.code]=true}});
window.addEventListener('keyup',e=>pressed[e.code]=false);

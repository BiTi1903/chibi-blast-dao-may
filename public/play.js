import {createArena3D} from './arena3d.js';
import {nightScore} from './score.js';
import {pixelHero,pixelFloor} from './pixel.js';
import {colors,defaults as names} from './art.js';
export const arenaNames=['3 Anh Em','Bến Cảng','Trạm Gió','Vườn Đào','Băng Trôi','Đồi Kẹo','Đêm Sao','Suối Cát'];
const palettes=[
 ['#f1d59d','#65ceef','#ff9862','#24bdde'],['#bed6e3','#60bcf1','#e8ae47','#2796be'],
 ['#8bd39c','#70cdab','#ff9572','#5abfa3'],['#ffd3dc','#e681ad','#9a85d9','#f28aa2'],
 ['#ceeffb','#6e9bf9','#8de4e2','#53a4dd'],['#e6d1ff','#f77bab','#82d4e5','#a175cf'],
 ['#6073a9','#6ebce3','#bd84f4','#304977'],['#ffe096','#81ba66','#ef995d','#22bca5']
];
export const maxHealth=10,bulletSpeed=414;
export function miniMap(i){
 const [floor,c1,c2]=palettes[i];
 return '<svg aria-hidden="true" viewBox="0 0 1320 760"><rect width="1320" height="760" rx="65" fill="'+floor+'"/>'+maps[i].map(([x,y,w,h],k)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(k%2?c2:c1)+'" rx="14" stroke="#183654" stroke-width="12"/>').join('')+spawns.map(([x,y],k)=>'<circle cx="'+x+'" cy="'+y+'" r="30" fill="'+(k?'#ef476f':'#139d5f')+'" stroke="#fff" stroke-width="10"/>').join('')+'</svg>'
}
export const gunStats=([d=0,s=0,m=0]=[])=>({damage:2,reload:(12-d)/10,delay:.2-.018*s,mag:16+4*m});
const $=q=>document.querySelector(q),canvas=$('#arena'),ctx=canvas.getContext('2d'),W=1320,H=760,R=25;
const maps=[
 [[202,155,156,62],[962,543,156,62],[202,543,156,62],[962,155,156,62],[421,285,72,182],[827,285,72,182],[566,120,188,60],[566,580,188,60],[112,345,64,64],[1144,345,64,64],[624,343,72,72]],
 [[305,120,76,180],[939,460,76,180],[305,460,76,180],[939,120,76,180],[513,258,294,64],[513,438,294,64],[113,355,90,70],[1117,355,90,70],[614,100,92,64],[614,596,92,64]],
 [[172,209,76,162],[1072,389,76,162],[172,484,206,66],[942,210,206,66],[495,176,88,161],[737,423,88,161],[683,155,158,66],[479,539,158,66],[365,340,68,68],[887,352,68,68],[626,346,68,68]],
 [[180,130,160,64],[980,566,160,64],[180,566,160,64],[980,130,160,64],[385,208,70,147],[865,405,70,147],[565,311,190,138],[460,498,140,58],[720,204,140,58],[117,313,72,126],[1131,321,72,126]],
 [[264,110,84,84],[972,566,84,84],[264,566,84,84],[972,110,84,84],[453,110,69,220],[798,430,69,220],[610,329,100,102],[430,521,158,68],[732,171,158,68],[166,390,122,64],[1032,306,122,64]],
 [[216,188,225,63],[879,509,225,63],[216,509,225,63],[879,188,225,63],[538,92,64,160],[718,508,64,160],[515,338,290,84],[350,343,69,74],[901,343,69,74]],
 [[215,166,84,91],[1021,503,84,91],[352,351,164,62],[804,347,164,62],[552,143,216,64],[552,553,216,64],[628,314,64,132],[191,453,74,135],[1055,172,74,135],[406,119,61,102],[853,539,61,102]],
 [[184,229,190,61],[946,470,190,61],[184,470,190,61],[946,229,190,61],[477,170,78,136],[765,454,78,136],[438,481,181,64],[701,215,181,64],[628,348,64,64],[120,349,70,70],[1130,341,70,70]]
];
const spawns=[[98,114],[1222,646],[1222,114],[98,646]];
let opts,game,blocks,anim,paused,prev,view,elapsed,fx=[],pressed={},mouse={},ctrl=[],local,latest,timer,lastPaint,report=[],sounds={},keyFire=false,tap=false,aimTap=false;
let beat,arena3d,angle=0,third=false;
function pov(){
 if(!arena3d)return;
 third=!third;
 opts.user.pov=third?'3rd':'1st';
 updateView()
}
function updateView(){
 const b=arena3d.toggle;
 b.lastChild.textContent=third?'Góc 3':'Góc 1';
 b.title=third?'Góc nhìn thứ ba · V để đổi':'Góc nhìn thứ nhất · V để đổi';
 b.setAttribute('aria-label',third?'Chuyển sang góc nhìn thứ nhất':'Chuyển sang góc nhìn thứ ba')
}
function mount3D(){
 if(!canvas.isConnected)return;
 const screen=document.createElement('canvas'),toggle=document.createElement('button');
 screen.id='arena3d';screen.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
 screen.setAttribute('aria-hidden','true');
 canvas.before(screen);canvas.style.position='relative';
 toggle.type='button';toggle.className='glass';toggle.id='goPov';
 toggle.style.cssText='gap:5px;font-size:14px;padding:0 9px;min-height:39px;position:absolute;right:0;top:calc(100% + 9px)';
 toggle.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M2 12 Q12 -3 22 12 Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg><span></span>';
 toggle.onclick=()=>{pov();toggle.blur()};
 $('#hud').append(toggle);
 $('#feed').style.top='calc(var(--notch,0px) + 106px)';
 try{
  const renderer=createArena3D(screen,{arena:opts.arena,W,H,blocks,local,mods:opts.user.gunMods});
  arena3d={...renderer,screen,toggle};
  updateView();
  screen.addEventListener('webglcontextlost',()=>{if(arena3d?.screen===screen)fallback()},{once:true})
 }catch(e){screen.remove();toggle.remove();fallback(e)}
}
function unmount3D(){
 const old=arena3d;arena3d=null;
 if(old){old.toggle.remove();old.screen.remove();old.dispose()}
 if(canvas.isConnected){canvas.style.position='';$('#feed').style.top=''}
}
function fallback(error){
 if(error)console.warn('Không thể dựng đấu trường 3D',error);
 unmount3D();makeFloor();resetInput()
}
let boostId=0;
export function boost(){
 if(game&&!paused&&game.time<=90&&!local.dead&&!local.sprint&&local.boosts>0&&local.used===boostId)boostId++
}
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const norm=(x,y)=>{const d=Math.hypot(x,y)||1;return [x/d,y/d]};
function rectHit(x,y,pad=0){return blocks.some(([l,t,w,h])=>x>l-pad&&x<l+w+pad&&y>t-pad&&y<t+h+pad)}
function clear(a,b,r=4){const steps=Math.ceil(distance(a,b)/14);for(let i=1;i<steps;i++)if(rectHit(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps,r))return false;return true}
function move(p,x,y,dt){
 const speed=(p.bot?148+opts.arena*5:231)*(p.sprint>0?1.65:1);
 const length=Math.hypot(x,y),amount=p.bot?1:Math.min(1,length),[u,v]=norm(x,y);
 const alpha=1-Math.exp(-dt*(length?16:22));
 p.vx=(p.vx||0)*(1-alpha)+u*amount*speed*alpha;
 p.vy=(p.vy||0)*(1-alpha)+v*amount*speed*alpha;
 const xx=clamp(p.x+p.vx*dt,43,W-43),yy=clamp(p.y+p.vy*dt,57,H-41);
 if(!rectHit(xx,p.y,R))p.x=xx;else p.vx=0;
 if(!rectHit(p.x,yy,R))p.y=yy;else p.vy=0;
}
function createPlayer(data,i){
 const [x,y]=spawns[i];
 return {...data,x,y,used:0,aimX:x<W/2?1:-1,aimY:0,dir:x<W/2?1:-1,health:maxHealth,boosts:2,sprint:0,vx:0,vy:0,inv:0,k:0,d:0,ammo:gunStats(data.gun).mag,reload:0,dead:0,wait:0,hurt:0}
}
function spawn(p){
 const others=game.p.filter(q=>q!==p&&!q.dead);
 const s=spawns.map(([x,y])=>({x,y})).sort((a,b)=>Math.min(...others.map(q=>distance(b,q)))-Math.min(...others.map(q=>distance(a,q))));
 if(p===local&&arena3d)angle=s[0].x<W/2?0:Math.PI;
 Object.assign(p,s[0],{inv:1.4,health:maxHealth,boosts:2,sprint:0,vx:0,vy:0,ammo:gunStats(p.gun).mag,dead:0,reload:0,hurt:0,wait:0})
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
 const shot=a+(Math.random()-.5)*(.39-opts.arena*.022);
 return [dx,dy,Math.cos(shot),Math.sin(shot),+(open&&dist<675),0]
}
// yaw=0 looks along +X. Positive stick Y is backwards, right is +Z.
export function relativeMove(x,y,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return [-y*c-x*s,x*c-y*s]
}
function walkAndAim(dt,dx,dy,fire,thumb,centered){
 const steering=thumb&&!centered?sticks.aim.x:0;
 const keys=(+!!pressed.ArrowRight)-(+!!pressed.ArrowLeft);
 angle+=clamp(dt,0,.1)*(steering*3.16+keys*2.6);
 if(fire&&opts.user.assist!==false&&!steering&&!keys&&mouse.drag==null){
  // Only assist a visible opponent near the reticle. Never spin the player
  // towards an enemy behind them or through a crate.
  let best=.61,offset=0;
  for(const q of game.p){
   if(q===local||q.dead||!clear(local,q))continue;
   const lead=Math.min(.38,distance(q,local)/bulletSpeed);
   const aim=Math.atan2(q.y-local.y+(q.vy||0)*lead,q.x-local.x+(q.vx||0)*lead);
   const delta=Math.atan2(Math.sin(aim-angle),Math.cos(aim-angle));
   if(Math.abs(delta)<best){best=Math.abs(delta);offset=delta}
  }
  angle+=offset*(1-Math.exp(-Math.min(dt,.12)*17))
 }
 return [...relativeMove(dx,dy,angle),Math.cos(angle),Math.sin(angle),+!!fire,+(!!pressed.KeyR||keyFire),boostId]
}
function controls(dt=0){
 let dx=(+!!(pressed.KeyD||!arena3d&&pressed.ArrowRight))-(+!!(pressed.KeyA||!arena3d&&pressed.ArrowLeft)),dy=(+!!(pressed.KeyS||pressed.ArrowDown))-(+!!(pressed.KeyW||pressed.ArrowUp));
 if(sticks.move.active){dx=sticks.move.x;dy=sticks.move.y;if(Math.hypot(dx,dy)<.08)dx=dy=0}
 if(!local||local.dead||$('dialog').open)return [0,0,0,0,0,0];
 let aim=mouse.x!=null?[mouse.x-local.x,mouse.y-local.y]:[local.dir,0],fire=mouse.down||pressed.Space||tap;
 const thumb=sticks.aim.active||aimTap;
 const centered=thumb&&Math.hypot(sticks.aim.x,sticks.aim.y)<.44;
 if(arena3d)return walkAndAim(dt,dx,dy,fire||thumb,thumb,centered);
 if(thumb){
  aim=centered?[local.aimX||local.dir,local.aimY||0]:[sticks.aim.x,sticks.aim.y];
  fire=true
 }
 if((pressed.Space||centered)&&opts.user.assist!==false){
  const q=target(local)||target(local,false);
  if(q){
   const lead=Math.min(.38,distance(q,local)/bulletSpeed);
   aim=[q.x-local.x+(q.vx||0)*lead,q.y-local.y+(q.vy||0)*lead]
  }
 }
 return [dx,dy,...norm(...aim),+!!fire,+(!!pressed.KeyR||keyFire),boostId]
}
export function localInput(){const result=controls();tap=aimTap=false;keyFire=false;return result}
export function reload(){keyFire=true}
function emit(p,c,num=10){for(let i=0;i<num;i++){const a=Math.random()*6.28,s=40+Math.random()*135;fx.push({x:p.x,y:p.y,dx:s*Math.cos(a),dy:s*Math.sin(a),life:.3+Math.random()*.25,color:c})}}
function shotSound(){if(performance.now()-(sounds.last||0)>70){opts.tone(340,.088,60,.06,'triangle');sounds.last=performance.now()}}
// Travel in short steps so wall corners and rebounds work at low frame rates too.
export function advanceShot(b,dt,walls){
 const hit=(x,y)=>x<18||x>W-18||y<24||y>H-22||walls.some(([l,t,w,h])=>x>l-3&&x<l+w+3&&y>t-3&&y<t+h+3);
 b.life-=dt;
 const steps=Math.max(1,Math.ceil(Math.hypot(b.dx,b.dy)*dt/4));
 for(let j=0;j<steps&&b.life>0;j++){
  const nx=b.x+b.dx*dt/steps,ny=b.y+b.dy*dt/steps;
  if(!hit(nx,ny)){b.x=nx;b.y=ny;continue}
  if(b.bounces){b.life=0;break}
  const horizontal=hit(nx,b.y),vertical=hit(b.x,ny);
  if(horizontal||!vertical)b.dx=-b.dx;
  if(vertical||!horizontal)b.dy=-b.dy;
  b.bounces=1
 }
}
function step(dt){
 game.time-=dt;
 if(opts.owner&&game.p.length>1){
  for(const p of game.p)if(p!==local&&!p.bot&&!opts.getPlayers().some(q=>p.id===q.id)){
   p.bot=true;p.name=names[p.hero]+' BOT';
  }
 }
 if(game.time>90)return;
 for(let p of game.p){
  const g=gunStats(p.gun);p.hurt=Math.max(0,p.hurt-dt);p.inv=Math.max(0,p.inv-dt);p.wait-=dt;
  if(p.dead>0){p.dead-=dt;if(p.dead<=0)spawn(p);continue}
  const [x,y,ax,ay,fire,load,request]=p.bot?botControl(p):p===local?ctrl:opts.getPlayers().find(q=>p.id===q.id)?.ctrl||[0,0,0,0,0,0];
  p.sprint=Math.max(0,p.sprint-dt);
  if(request>p.used){
   p.used=request;
   if(!p.sprint&&p.boosts>0){p.boosts--;p.sprint=2;emit(p,'#fff66b',12);if(p===local)opts.tone(440,.21,1170)}
  }
  move(p,x,y,dt);if(Math.abs(ax)>.02)p.dir=Math.sign(ax);
  if(ax||ay)[p.aimX,p.aimY]=norm(ax,ay);
  if(p.reload>0){p.reload-=dt;if(p.reload<=0){p.reload=0;p.ammo=g.mag}continue}
  if((load&&p.ammo<g.mag)||p.ammo===0){p.reload=g.reload;continue}
  if(fire&&p.wait<=0&&(ax||ay)){
   p.wait=p.bot ? .38-opts.arena*.012 : g.delay;p.ammo--;p.inv=0;
   const [nx,ny]=norm(ax,ay);const b={x:p.x+nx*21,y:p.y+ny*21,dx:nx*bulletSpeed,dy:ny*bulletSpeed,from:p.id,life:2.6,bounces:0};game.b.push(b);
   if(p===local)shotSound()
  }
 }
 keyFire=false;
 for(const m of game.med){
  if(m.cd>0){m.cd-=dt;continue}
  const p=game.p.find(p=>!p.dead&&p.health<maxHealth&&distance(p,m)<39);
  if(p){p.health=Math.min(maxHealth,p.health+2);m.cd=14;emit(p,'#68ffb1');if(p===local)opts.tone(680,.22,1190)}
 }
 for(const b of game.b){
  const prior=b.bounces;
  advanceShot(b,dt,blocks);
  if(b.bounces!==prior||b.life<=0)emit(b,'#ffcf48',5);
  if(b.life<=0)continue;
  const from=game.p.find(p=>p.id===b.from);
  const q=game.p.find(p=>p.id!==b.from&&!p.dead&&!p.inv&&distance(p,b)<R+7);
  if(!q||!from)continue;
  b.life=0;q.health=Math.max(0,q.health-2);q.hurt=.13;emit(b,'#fff09b',5);
  if(from===local)opts.tone(1050,.06,600,.06);
  if(q===local)opts.tone(158,.12,45,.07,'square');
  if(q.health===0){
   q.dead=2.5;q.d++;from.k++;emit(q,colors[q.hero],23);report.push({s:from.name+'  ✦  '+q.name,t:performance.now()});
   if(from===local)opts.tone(520,.2,1240);
   if(from.k>=10)game.time=0
  }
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
 if(f.b.length>96||!f.b.every(b=>b&&[b.x,b.y,b.dx,b.dy,b.life].every(Number.isFinite)&&Math.hypot(b.dx,b.dy)<bulletSpeed+1))return;
 if(f.med.length>8||!f.med.every(m=>m&&[m.x,m.y,m.cd].every(Number.isFinite)))return;
 if(f.p.length>4||!Number.isFinite(f.time)||!f.p.every(p=>p&&Number.isInteger(p.hero)&&p.hero>=0&&p.hero<4&&Number.isInteger(p.id)&&p.id>=0&&p.id<4&&p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H&&typeof p.name==='string'&&p.name.length<=32&&Array.isArray(p.look)&&Array.isArray(p.gun)&&['x','y','health','ammo','k','d','dead','dir'].every(key=>Number.isFinite(p[key]))))return;
 for(const p of f.p){
  if(!Number.isFinite(p.aimX))p.aimX=p.dir||1;
  if(!Number.isFinite(p.aimY))p.aimY=0;
  const old=game.p.find(q=>p.id===q.id);
  if(old?.dead&&!p.dead&&p.id===opts.me&&arena3d)angle=p.x<W/2?0:Math.PI;
  if(old&&old.health>p.health)emit(p,'#ffd950');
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
 if(lag<220&&game.time<=90){
  if(!local.dead){move(local,ctrl[0],ctrl[1],dt);if(ctrl[2])local.dir=Math.sign(ctrl[2])}
  for(const b of game.b)advanceShot(b,dt,blocks);game.b=game.b.filter(b=>b.life>0)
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
let floor,radarBox=null,radarKey='';
function makeFloor(){floor=pixelFloor(blocks,palettes[opts.arena],opts.arena)}
function renderPlayer(p){
 if(p.dead)return;
 const my=p.id===opts.me,{x,y}=p;
 pixelHero(ctx,p,performance.now(),colors[p.hero]);
 rect(x-34,y-71,68,10,'#241b45');
 rect(x-32,y-69,64*p.health/maxHealth,6,my?'#76ff88':'#ff586d');
 label((my?'▼ ':'')+p.name,x,y-84,18,my?'#fff284':'white')
}
function hud(selector,value){
 const el=$(selector);if(el.textContent!==value)el.textContent=value
}
function radar(){
 const key=innerWidth+'x'+innerHeight;
 if(!radarBox||radarKey!==key){
  const b=$('#health').getBoundingClientRect();
  radarBox={left:b.left||12,bottom:Math.max(b.bottom,innerHeight>innerWidth?58:42)};radarKey=key
 }
 const width=clamp(innerWidth*.126,95,167),height=width*H/W;
 const x=radarBox.left+3,y=radarBox.bottom+13,s=width/W;
 box(x-3,y-3,width+6,height+6,9,'#0e2856cd','#fdfffece',2);
 for(const [l,t,w,h] of blocks)rect(x+l*s,y+t*s,w*s,h*s,'#a2c0db');
 for(const m of game.med)if(m.cd<=0)dot(x+m.x*s,y+m.y*s,2.5,'#62f79c');
 for(const p of game.p)if(!p.dead&&p!==local){
  dot(x+p.x*s,y+p.y*s,3.8,'#561837');
  dot(x+p.x*s,y+p.y*s,2.9,'#ff647d')
 }
 ctx.save();ctx.translate(x+local.x*s,y+local.y*s);ctx.rotate(angle);
 ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-5,-5);ctx.lineTo(-3,0);ctx.lineTo(-5,5);ctx.closePath();
 ctx.lineWidth=2;ctx.strokeStyle='#142349';ctx.stroke();ctx.fillStyle='#ffe35a';ctx.fill();ctx.restore()
}
function overlay3D({w,h,dt,now,dpr}){
 const hit=arena3d.sync({w,h,dt,now,game,local,third,angle,fx});
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 let aimed=false;
 for(const p of game.p){
  if(p===local||p.dead||!clear(local,p))continue;
  const mark=arena3d.marker(p);
  if(!mark)continue;
  const {x,y}=mark;
  const d=distance(local,p),size=clamp(140-d*.18,43,95);
  if(Math.abs((p.x-local.x)*Math.sin(angle)-(p.y-local.y)*Math.cos(angle))<R+7)aimed=true;
  label(p.name,x,y-11,clamp(size*.19,12,17));
  box(x-size*.5,y,size,7,4,'#19274d','#19274d',3);
  box(x-size*.5,y,size*clamp(p.health/maxHealth,0,1),7,4,p.inv?'#63faff':p.hurt?'#ffd334':'#ff5075')
 }
 if(!local.dead&&hit&&game.time<=90){
  ctx.save();ctx.translate(hit.x,hit.y);
  for(let i=0;i<4;i++){
   ctx.rotate(Math.PI/2);
   box(-1.4,7,2.8,7,1.4,aimed?'#ffca41':'#fff','#16254bcc',1.6)
  }
  dot(0,0,3,'#16254b');dot(0,0,2,aimed?'#ff6059':'#fff');ctx.restore()
 }
 radar();
 if(game.time>90){
  const touch=getComputedStyle(sticks.move.el).display!=='none';
  label(arenaNames[opts.arena],w*.5,h*.325,clamp(w*.038,20,30),'#ffe678');
  label(touch?'Vuốt để ngắm':'WASD đi · Kéo ngắm',w*.5,h*.62,16);
  label(touch?'Giữ nút đỏ để bắn':'Giữ chuột trái để bắn',w*.5,h*.62+22,16)
 }
 if(local.hurt){ctx.strokeStyle='#ff2c5cab';ctx.lineWidth=23;ctx.strokeRect(0,0,w,h)}
 for(const e of fx){e.life-=dt;e.x+=e.dx*dt;e.y+=e.dy*dt}fx=fx.filter(e=>e.life>0)
}
function paint(dt,now){
 hud('#health','♥  '+local.health+' / '+maxHealth);
 const w=innerWidth,h=innerHeight,dpr=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2100000/(w*h)));
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 if(arena3d){
  try{overlay3D({w,h,dt,now,dpr})}catch(e){fallback(e)}
 }
 if(!arena3d)pixelView(dpr,w,h,dt,now);
 const secs=Math.min(90,Math.ceil(game.time));
 beat?.pulse(!paused&&opts.user.sound&&game.time>0,2,Math.min(local.health,secs/3));
 const txt=game.time>90?Math.ceil(game.time-90):local.dead?'Hồi sinh sau '+Math.ceil(local.dead):'';
 hud('#count',txt);
 hud('#time',Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')+' · '+local.k+'/10');
 hud('#boost span',local.sprint>0?local.sprint.toFixed(1)+'s':local.boosts+'/2');
 $('#boost').disabled=!!(local.dead||!local.boosts||local.sprint||game.time>90);
 $('#boost').classList.toggle('sprinting',!!local.sprint);
 hud('#ammo',local.reload>0?'Đang nạp…':local.ammo+' / '+gunStats(local.gun).mag);
 report=report.filter(r=>now-r.t<3000);hud('#feed',report.slice(-3).map(r=>r.s).join('\n'))
}
function pixelView(dpr,w,h,dt,now){
 ctx.imageSmoothingQuality="low";const portrait=w/h<1.08;
 const zoom=portrait?Math.min(w/560,(h-Math.min(315,h*.36))/H):Math.min(w/1355,h/814);
 const ax=w/zoom>W?(w/zoom-W)/2:-clamp(local.x-w/(zoom*2),-16,W-w/zoom+16),ay=portrait?Math.max(68/zoom,((h-Math.min(h*.14,130))/zoom-H)/2):(h/zoom-H)/2+15;
 view={ax,ay,zoom};ctx.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*zoom*ax,dpr*zoom*ay);
 rect(-ax,-ay,w/zoom,h/zoom,palettes[opts.arena][3]);
 for(let i=0;i<100;i++)box((i*97-500+now*.02)%2200-350,(i*149)%1700-460,23+i%4*7,4,3,'#b2ffff6e');
 box(1,9,W-2,H-2,45,'#1783b0','#abfeff',7);ctx.imageSmoothingEnabled=false;ctx.drawImage(floor,0,0,W,H);
 for(const m of game.med)if(m.cd<=0){
  const y=m.y+Math.sin(now*.004)*3;rect(m.x-22,y-21,44,42,'#11374e');rect(m.x-18,y-17,36,34,'#0cad83');rect(m.x-4,y-12,8,24,'white');rect(m.x-12,y-4,24,8,'white')
 }
 if(sticks.aim.active&&!local.dead&&ctrl?.length&&game.time<=90){
  const [,,ux,uy]=ctrl;
  ctx.save();ctx.lineWidth=4;ctx.lineCap='round';ctx.strokeStyle='#ffffffcd';ctx.setLineDash([7,9]);
  let length=30;
  while(length<250&&!rectHit(local.x+ux*length,local.y+uy*length,4)&&local.x+ux*length>16&&local.x+ux*length<W-16&&local.y+uy*length>20&&local.y+uy*length<H-20)length+=5;
  ctx.beginPath();ctx.moveTo(local.x+ux*28,local.y+uy*28);ctx.lineTo(local.x+ux*length,local.y+uy*length);ctx.stroke();
  if(length>45)dot(local.x+ux*length,local.y+uy*length,6,'#fff578');
  ctx.restore()
 }
 for(const b of game.b){
  const c=colors[game.p.find(p=>p.id===b.from)?.hero||0];
  for(let j=4;j>0;j--)rect(b.x-b.dx*j*.012-4,b.y-b.dy*j*.012-4,9,9,c);
  rect(b.x-8,b.y-8,16,16,'#312751');rect(b.x-5,b.y-5,10,10,'#ffec6e');rect(b.x-3,b.y-5,5,5,'white')
 }
 for(const p of game.p){
  renderPlayer(p);
  if(!p.dead&&p!==local&&(p.x+ax<0||p.x+ax>w/zoom)){
   const edge=p.x+ax<0?1:-1;
   const x=(edge>0?18:w/zoom-18)-ax;
   dot(x,p.y,13,'#132951');dot(x,p.y,9,colors[p.hero]);
  }
 }
 for(let e of fx){e.life-=dt;e.x+=e.dx*dt;e.y+=e.dy*dt;rect(e.x,e.y,7,7,e.color)}fx=fx.filter(e=>e.life>0);
 if(local.hurt){ctx.strokeStyle='#ff2c5cab';ctx.lineWidth=22;ctx.strokeRect(-ax,-ay,w/zoom,h/zoom)}
}
// Advance combat independently of screen redraws, including slow or hidden tabs.
function tick(){
 if(!game||paused)return;
 const now=performance.now(),dt=Math.max(0,(now-prev)/1000);prev=now;
 ctrl=controls(dt);
 if(opts.owner){
  elapsed+=Math.min(dt,2);
  if(dt>2)game.time=Math.max(0,game.time-(dt-2));
  while(elapsed>=1/60&&game.time>0){step(1/60);elapsed-=1/60;tap=aimTap=false}
 }else simulateGuest(Math.min(dt,.08));
 if(game.time<=0){const f=gameFrame();stopGame();opts.end(f)}
}
function loop(now){
 if(!game)return;
 anim=requestAnimationFrame(loop);
 if(!paused)paint(Math.min(.2,Math.max(0,now-lastPaint)/1000),now);
 lastPaint=now
}
function resetInput(){aimTap=tap=false;pressed={};mouse={};keyFire=false;Object.values(sticks).forEach(s=>{s.active=false;s.el.firstElementChild.style.transform=''})}
export function stopGame(){radarKey='';beat?.stop();beat=null;clearInterval(timer);cancelAnimationFrame(anim);game=null;unmount3D();resetInput()}
export function pauseGame(value){paused=value;if(value)beat?.hush();prev=performance.now();resetInput()}
export function startGame(config){
 stopGame();boostId=0;opts=config;if(opts.audio)beat=nightScore(opts.audio,true);const list=[...config.members];
 if(list.length===1)for(let i=1;i<4;i++){const h=(list[0].hero+i)%4;list.push({id:i,bot:true,name:names[h]+' BOT',hero:h,look:[],gun:[0,0,0]})}
 blocks=maps[config.arena];game={p:list.map(createPlayer),time:93,b:[],med:[{x:287,y:345,cd:0},{x:1033,y:415,cd:0}]};
 local=game.p.find(q=>q.id===opts.me);angle=local.dir>0?0:Math.PI;third=opts.user.pov==='3rd';
 floor=view=null;mount3D();if(!arena3d&&!floor)makeFloor();
 elapsed=0;lastPaint=prev=latest=performance.now();timer=setInterval(tick,16);fx=[];report=[];paused=false;anim=requestAnimationFrame(loop)
}
const sticks={};
for(let id of ['move','aim']){
 const el=$(id==='move'?'#touchMove':'#touchAim'),s=sticks[id]={el};
 const drag=e=>{
  if(id==='aim'&&arena3d){
   const dx=e.clientX-(s.lastX??e.clientX);s.lastX=e.clientX;
   angle+=dx*3.4/Math.max(320,Math.min(innerWidth,innerHeight))
  }
  const r=el.getBoundingClientRect(),dx=(e.clientX-(s.origin?.x??(r.left+r.width/2)))/(r.width*.36),dy=(e.clientY-(s.origin?.y??(r.top+r.height/2)))/(r.height*.36),d=Math.max(1,Math.hypot(dx,dy));s.x=dx/d;s.y=dy/d;el.firstElementChild.style.transform='translate('+s.x*68+'%,'+s.y*68+'%)'
 };
 el.onpointerdown=e=>{
  if(s.active)return;
  s.active=true;s.id=e.pointerId;el.setPointerCapture(e.pointerId);
  if(id==='aim'){
   aimTap=true;s.x=s.y=0;s.origin={x:e.clientX,y:e.clientY};s.lastX=e.clientX
  }else drag(e)
 };
 el.onpointermove=e=>{if(s.active&&s.id===e.pointerId)drag(e)};
 el.onlostpointercapture=e=>{if(e.pointerId===s.id){s.active=false;s.lastX=null;el.firstElementChild.style.transform=''}}
}
canvas.onpointermove=e=>{
 if(arena3d){
  if(mouse.id!==e.pointerId||paused)return;
  const dx=e.clientX-mouse.last;mouse.last=e.clientX;
  if(Math.abs(e.clientX-mouse.start)>3)mouse.drag=true;
  angle+=dx*3.8/Math.max(320,Math.min(innerWidth,innerHeight))
 }else if(view){mouse.x=e.clientX/view.zoom-view.ax;mouse.y=e.clientY/view.zoom-view.ay}
};
canvas.onpointerdown=e=>{
 if(paused||mouse.id!=null)return;
 if(arena3d){
  mouse={id:e.pointerId,start:e.clientX,last:e.clientX,down:e.pointerType==='mouse'&&e.button===0};
  if(mouse.down)tap=true
 }else{canvas.onpointermove(e);mouse.down=true;tap=true}
 canvas.setPointerCapture(e.pointerId)
};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onlostpointercapture=e=>{
 if(mouse.id===e.pointerId)mouse={};else mouse.down=false
};
window.addEventListener('blur',resetInput);
window.addEventListener('orientationchange',resetInput);
window.addEventListener('keydown',e=>{if(game&&!$('dialog').open){if(!e.repeat&&e.code==='KeyV')pov();if(!e.repeat&&e.code.startsWith('Shift'))boost();if(e.code==='Space')tap=true;if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();pressed[e.code]=true}});
window.addEventListener('keyup',e=>pressed[e.code]=false);

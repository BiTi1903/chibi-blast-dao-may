import {pickups,effects} from './bloom-items.js?v=f5ec3b22d9bd';
export {guide} from './bloom-items.js?v=f5ec3b22d9bd';
export {newSeed} from './bloom-rules.js?v=f5ec3b22d9bd';
import {bloomWorld,bloomTick,bloomMaps,groups,CRATE,ICE,CRACK,MUD} from './bloom-rules.js?v=f5ec3b22d9bd';
import {portrait3d} from './doll.js?v=f5ec3b22d9bd';

const colors=['#21f6b8','#ff7581','#ffc545','#9daaff'];
const names=['Mơ','Thỏ','Mít','Đậu'];
function circle(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function tile(c,x,y,w,h,r,color){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function paintBoard(canvas,g,tileSize){
 const [,,,sea,sand,alt,rock,bush,petal]=bloomMaps[g.boom-1];
 canvas.width=tileSize*g.w;canvas.height=tileSize*g.h;
 const c=canvas.getContext('2d');
 c.scale(tileSize,tileSize);
 for(let i=0;i<g.tiles.length;i++){
  const x=i%g.w,y=Math.floor(i/g.w);
  c.fillStyle=(x+y)%2?sand:alt;c.fillRect(x,y,1,1);
  if(i%3===1){
   circle(c,x+.25,y+.68,.034,'#46303929');
   circle(c,x+.34,y+.61,.022,'#46303929')
  }
 }
 for(const [i,k] of g.tiles.entries()){
  if(!k)continue;
  c.save();c.translate(i%g.w+.5,Math.floor(i/g.w)+.5);
  if(k!==MUD)tile(c,-.44,-.26,.93,.75,.26,'#37204035');
  if(k===1){
   tile(c,-.47,-.39,.94,.82,.17,'#293350');
   tile(c,-.47,-.53,.94,.81,.17,rock);
   tile(c,-.43,-.49,.86,.59,.14,'#d8ffff67');
   tile(c,-.35,-.44,.51,.075,.04,'#ffffff99');
   c.rotate(.785);tile(c,-.2,-.19,.2,.2,.04,'#fff8')
  }else if(k===CRATE){
   tile(c,-.46,-.46,.92,.94,.14,'#803f24');
   tile(c,-.4,-.42,.8,.76,.1,'#f5a440');
   tile(c,-.31,-.32,.62,.57,.05,'#ac5721');
   for(const angle of [-.78,.78]){
    c.save();c.rotate(angle);tile(c,-.43,-.09,.86,.14,.04,'#ffcd6a');c.restore()
   }
  }else if(k===ICE||k===CRACK){
   tile(c,-.45,-.44,.9,.92,.16,'#1877ba');
   tile(c,-.42,-.48,.84,.82,.14,'#9fefff');
   tile(c,-.35,-.4,.53,.12,.05,'#fff');
   if(k===CRACK){
    c.strokeStyle='#235293';c.lineWidth=.09;c.beginPath();c.moveTo(.2,-.47);
    c.lineTo(-.16,-.08);c.lineTo(.12,.01);c.lineTo(-.2,.34);c.stroke()
   }else{
    c.rotate(.8);tile(c,-.18,-.18,.36,.36,.04,'#43bffc')
   }
  }else if(k===MUD){
   c.fillStyle='#8d5129b0';c.beginPath();c.ellipse(-.03,.08,.46,.29,-.2,0,Math.PI*2);c.fill();
   circle(c,-.23,.03,.05,'#ffd698');circle(c,.12,.14,.07,'#734233')
  }else if(k===2){
   tile(c,-.44,-.33,.88,.75,.22,sea);
   for(let n=0;n<5;n++){
    const a=n*Math.PI*.4;
    circle(c,.23*Math.sin(a),-.09+.23*Math.cos(a),.245,bush)
   }
   c.rotate(i*.35);
   for(let n=0;n<5;n++){
    c.rotate(Math.PI*.4);
    circle(c,0,-.19,.122,petal);circle(c,-.024,-.228,.039,'#fffa')
   }
   circle(c,0,0,.127,'#f99c37');circle(c,-.025,-.037,.085,'#fff590')
  }else if(pickups[k]){
   tile(c,-.44,-.48,.88,.88,.18,'#fff');
   tile(c,-.38,-.42,.76,.76,.14,pickups[k][1]);
   c.textAlign='center';c.fillStyle='#fff';c.font='bold .6px sans-serif';
   c.fillText(pickups[k][0],0,.1)
  }
  c.restore()
 }
}
export function mapMenu(act,page){
 const tabs=groups.map((label,i)=>act('bloomSet',label,i===page?'blue':'light',i));
 return '<div class="bloomTabs">'+tabs.join('')+'</div><div class="bloomMaps">'+bloomMaps.map(([label,w,h,sea],i)=>
  Math.floor(i/6)!==page?'':act('bloomStart','<canvas aria-hidden="true" style="--sea:'+sea+'"></canvas><span>'+label+'<small>'+w+' × '+h+'</small></span>','light',i)).join('')+'</div>'
}
export function drawPreviews(root,seed){
 root.querySelectorAll('.bloomMaps canvas').forEach(canvas=>paintBoard(canvas,bloomWorld(+canvas.parentNode.dataset.id,[],seed),8))
}
export function bloomGame(){
 let game,stop,paused=false,sequence=0,dx=0,dy=0;
 // A portrait screen rotates the board clockwise, never the labels or controls.
 const localInput=()=>innerWidth<innerHeight?[dy,-dx,0,0,0,0,sequence]:[dx,dy,0,0,0,0,sequence];
 function startGame({members,me,owner,getPlayers,end,tone,map,seed}){
  const team=members.slice();
  if(team.length===1)for(let i=1;i<4;i++)team.push({id:i,name:names[i],hero:i%2,look:[],bot:true});
  game=bloomWorld(map,team,seed);
  const root=document.getElementById('battle'),board=document.createElement('canvas'),ctx=board.getContext('2d');
  board.id='bloomBoard';board.setAttribute('aria-label',bloomMaps[map][0]);root.classList.add('bloom');root.append(board);
  const hp=root.querySelector('#health'),timer=root.querySelector('#time');
  const button=document.createElement('button');button.id='bloomDrop';button.ariaLabel='Đặt bom';
  button.innerHTML='<svg viewBox="0 0 64 64"><path d="M34 23q-1-19 18-11" stroke="#402840" stroke-width="5" fill="none"/><circle fill="#302b58" cx="29" cy="37" r="21"/><circle fill="#8076bc" cx="22" cy="30" r="7"/><path fill="#fff5cb" d="M51 0l3 9 9 4-9 3-3 9-4-9-9-3 9-4z"/></svg>';
  root.append(button);
  const joy=root.querySelector('#touchMove'),knob=joy.querySelector('i');
  const abort=new AbortController();
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal});
  const keys=new Set();
  let pointer=null,frame,cache='',boardSize=0,last=performance.now(),elapsed=0;
  function release(){
   keys.clear();dx=dy=0;pointer=null;joy.style.translate='';knob.style.transform=''
  }
  function steer(e){
   if(pointer?.id!==e.pointerId)return;
   const x=e.clientX-pointer.x,y=e.clientY-pointer.y,d=Math.max(1,Math.hypot(x,y));
   dx=d>7?x/d:0;dy=d>7?y/d:0;
   knob.style.transform='translate('+dx*66+'%,'+dy*66+'%)'
  }
  on(board,'pointerdown',e=>{
   if(pointer||e.clientX>innerWidth/3)return;
   const r=joy.getBoundingClientRect();
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
   joy.style.translate=(pointer.x-r.left-r.width/2)+'px '+(pointer.y-r.top-r.height/2)+'px';
   board.setPointerCapture(e.pointerId)
  });
  on(board,'pointermove',steer);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])on(board,event,e=>{if(pointer?.id===e.pointerId)release()});
  on(button,'pointerdown',e=>{e.preventDefault();sequence++;tone()});
  on(button,'click',e=>{if(e.detail===0)sequence++});
  on(window,'keydown',e=>{
   if(document.querySelector('dialog[open]')||e.target.closest?.('input,textarea,button'))return;
   if(e.code==='Space'){e.preventDefault();if(!e.repeat)sequence++;return}
   keys.add(e.code);keyboard()
  });
  function keyboard(){
   const held=(a,b)=>+(keys.has(a)||keys.has(b));
   dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');dy=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
  }
  on(window,'keyup',e=>{if(keys.delete(e.code))keyboard()});
  on(window,'resize',release);on(window,'blur',release);on(document,'visibilitychange',release);
  const portraits=new Map(),positions=new Map();
  for(const p of team){
   const c=document.createElement('canvas');c.width=c.height=100;
   portrait3d(c,p.hero,p.look||[],false,true);portraits.set(p.id,c)
  }
  const bg=document.createElement('canvas');
  const [title,cols,rows,sea,,,rock,bush,petal]=bloomMaps[map];
  root.style.setProperty('--sea',sea);
  let oldTime,oldStatus;
  const scene=document.createElement('canvas');
  function coast(W,H,ratio,top){
   scene.width=Math.round(W*ratio);scene.height=Math.round(H*ratio);
   const c=scene.getContext('2d');c.scale(ratio,ratio);
   const r=Math.min(W,H);
   for(let i=1;i<35;i++){
    const x=W*(.5+.49*Math.sin(i*34)),y=H*(.5+.46*Math.cos(i*15));
    circle(c,x,y,r*.007*(1+i%3),'#ffffff15');
    circle(c,x-1,y-2,r*.003*(1+i%3),'#ffffff55')
   }
   for(const [x,y,angle] of [[0,.29*H,-.21],[W,.24*H,3.26],[0,.81*H,-.64],[W,.78*H,3.88]]){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r*.16,r*.16);
    for(let j=-3;j<=3;j++){
     c.save();c.rotate(j*.42);
     c.fillStyle=j%2?rock:bush;
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.36,-.33,1,.03);
     c.quadraticCurveTo(.46,.27,0,0);c.fill();
     c.fillStyle='#fff3';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.36,-.33,1,.03);c.fill();c.restore()
    }
    for(let i=0;i<6;i++)circle(c,.15*Math.sin(i*1.047),.15*Math.cos(i*1.047),.113,petal);
    circle(c,0,0,.14,'#ffcd54');c.restore()
   }
   if(W<H&&top>128){
    c.textAlign='center';c.fillStyle='#fffbdf';c.font='bold 19px Nunito';c.fillText(title,W*.5,(top+54)/2)
   }
  }
  function draw(now,dt){
   const g=game,W=innerWidth,H=innerHeight,portrait=W<H;
   const w=portrait?rows:cols,h=portrait?cols:rows;
   const size=Math.min((W-(portrait?18:150))/w,(H-(portrait?176:65))/h);
   const k=Math.max(5,Math.floor(size)),ox=Math.round((W-k*w)/2),oy=Math.round((H-k*h+(portrait?-42:42))/2);
   const ratio=Math.min(1.7,devicePixelRatio||1),unit=Math.ceil(k*ratio);
   if(board.width!==Math.round(W*ratio)||board.height!==Math.round(H*ratio)){board.width=Math.round(W*ratio);board.height=Math.round(H*ratio);coast(W,H,ratio,oy)}
   ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);ctx.drawImage(scene,0,0,W,H);
   const tag=g.tiles.join('');
   if(cache!==tag||boardSize!==unit){paintBoard(bg,g,unit);cache=tag;boardSize=unit}
   tile(ctx,ox-6,oy-5,w*k+12,h*k+13,9,'#252442');tile(ctx,ox-5,oy-5,w*k+10,h*k+10,8,'#ffe7aa');
   ctx.save();
   if(portrait){ctx.translate(ox+w*k,oy);ctx.rotate(Math.PI/2)}
   ctx.drawImage(bg,portrait?0:ox,portrait?0:oy,cols*k,rows*k);ctx.restore();
   const x=i=>ox+((portrait?rows-1-Math.floor(i/cols):i%cols)+.5)*k;
   const y=i=>oy+((portrait?i%cols:Math.floor(i/cols))+.5)*k;
   for(const b of g.bombs){
    const u=x(b.cell),v=y(b.cell),r=k*(.35+.035*Math.sin(b.left*.022));
    circle(ctx,u,v+k*.095,r,'#46254270');
    circle(ctx,u,v,r,b.left<600?'#d33056':b.range>7?'#eb1c66':b.pierce?'#903bc1':'#282745');
    circle(ctx,u-r*.28,v-r*.29,.33*r,'#ffffff90');
    circle(ctx,u+r*.56,v-r,.15*k,'#ff7435');
    circle(ctx,u+r*.56,v-r,.085*k,'#fff982')
   }
   for(const b of g.flames){
    const u=x(b.cell),v=y(b.cell),r=k*.61*Math.min(1,b.left/190);
    circle(ctx,u,v,r,'#ff5525db');circle(ctx,u,v,r*.8,'#ffba37');circle(ctx,u,v,r*.49,'#ffffb7')
   }
   for(const p of g.p){
    if(!p.hp||p.cloak&&p.id!==me)continue;
    const a=positions.get(p.id)||[p.cell%cols,Math.floor(p.cell/cols)],s=1-Math.exp(-dt/48);
    a[0]+=(p.cell%cols-a[0])*s;a[1]+=(Math.floor(p.cell/cols)-a[1])*s;positions.set(p.id,a);
    const u=ox+((portrait?rows-1-a[1]:a[0])+.5)*k,v=oy+((portrait?a[0]:a[1])+.5)*k;
    circle(ctx,u,v+k*.15,k*.45,'#31244175');circle(ctx,u,v+k*.12,k*.39,colors[p.id]);
    const r=k*1.63;
    if(p.shield){
     circle(ctx,u,v-k*.27,k*.79,'#5bdbff69');
     ctx.strokeStyle='#e6ffff';ctx.lineWidth=1.6;ctx.stroke()
    }
    if(p.rush)for(let j=0;j<3;j++)circle(ctx,u-k*(.17+.32*j),v+k*.1,k*.09,'#ffdf38');
    ctx.globalAlpha=p.cloak?.42:p.safe?.66+.26*Math.sin(now*.021):1;
    ctx.drawImage(portraits.get(p.id),u-r/2,v-r*.82-(p.move?Math.sin(now*.02)*k*.075:0),r,r);
    ctx.globalAlpha=1;
    const label=team.find(q=>q.id===p.id)?.name||'';
    ctx.font='bold '+Math.max(12,Math.min(16,k*.44))+'px Nunito';ctx.textAlign='center';
    const len=Math.min(ctx.measureText(label).width+10,Math.max(65,k*3.5)),left=Math.max(3,Math.min(W-len-3,u-len/2));
    // Keep a name clear of the timer, chat and pause controls on short screens.
    const above=v-k*1.1-16;
    const labelY=above<Math.max(58,H*.02+46)?v+k*.56:above;
    tile(ctx,left,labelY,len,17,6,'#251c43db');ctx.fillStyle=p.id===me?'#ffed82':'white';ctx.fillText(label,left+len*.5,labelY+13,len-4);
    const lives=Math.max(2,p.hp);
    for(let j=0;j<lives;j++)tile(ctx,u+(j-lives/2)*k*.42+1,labelY+18,k*.42-2,4,2,j<p.hp?colors[p.id]:'#4b324c')
   }
   const self=g.p.find(p=>p.id===me),seconds=Math.ceil(g.time/1000);
   if(self?.hp){
    const active=Object.keys(effects).filter(key=>self[key]);
    const cols=portrait?3:1;
    active.forEach((key,i)=>{
     const [glyph,bg]=pickups[effects[key]],row=Math.floor(i/cols);
     const count=Math.min(cols,active.length-row*cols);
     const left=portrait?W*.5+(i%cols-count*.5)*46:10;
     const top=portrait?H-87+row*26:61+row*23;
     tile(ctx,left,top,44,21,7,bg);ctx.fillStyle='#fff';ctx.font='bold 13px Nunito';ctx.textAlign='center';
     ctx.fillText(glyph+(self[key]>1?' '+Math.ceil(self[key]/1000)+'s':''),left+22,top+15,40)
    })
   }
   const txt=self?.hp?'♥ '+self.hp+'  ✦ '+self.range+'  ✹ '+self.cap:'Xem trận';
   if(oldStatus!==txt){hp.textContent=txt;oldStatus=txt}
   if(oldTime!==seconds){timer.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');oldTime=seconds}
  }
  function loop(now){
   const dt=Math.max(0,Math.min(250,now-last));last=now;
   if(paused){frame=requestAnimationFrame(loop);return}
   if(owner){
    const inputs=Object.fromEntries(getPlayers().map(p=>[p.id,p.ctrl]));inputs[me]=localInput();
    elapsed+=dt;
    while(elapsed>=40){bloomTick(game,inputs,40);elapsed-=40}
   }
   draw(now,dt);
   if(game.winner!==null){stop();end(game);return}
   frame=requestAnimationFrame(loop)
  }
  stop=()=>{cancelAnimationFrame(frame);abort.abort();release();root.classList.remove('bloom');root.style.removeProperty('--sea');board.remove();button.remove()};
  frame=requestAnimationFrame(loop)
 }
 return {startGame,stopGame:()=>stop?.(),pauseGame:v=>{paused=v},localInput,gameFrame:()=>game,
  receiveFrame(g){
   if(!game||g?.boom!==game.boom||g.seed!==game.seed||g.w!==game.w||g.h!==game.h||g.time>game.time||!Array.isArray(g.tiles)||g.tiles.length!==game.w*game.h||!Array.isArray(g.p)||!Array.isArray(g.bombs)||!Array.isArray(g.flames))return;
   if(g.p.every(p=>Number.isInteger(p?.id)&&game.p.some(q=>q.id===p.id)))game=g
  }}
}

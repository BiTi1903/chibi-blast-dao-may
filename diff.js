// Spot the Difference (Tìm điểm khác biệt) with progressive difficulty across levels.

const THEMES=[
 {name:'Bãi biển 3 Anh Em',sky:['#1e96ff','#a8eeff'],ground:'#f5d69b',sea:'#22c5e6',accent:'#ff6b8b',night:false},
 {name:'Tiệm Bánh Ngọt',sky:['#ff9ac2','#fff0d4'],ground:'#f6d2b8',sea:'#ff8da6',accent:'#ffd23f',night:false},
 {name:'Rừng Đom Đóm',sky:['#112255','#32658e'],ground:'#205957',sea:'#184266',accent:'#7bffc7',night:true},
 {name:'Hoàng Hôn Cảng Biển',sky:['#e85a6a','#ffcf87'],ground:'#d9a773',sea:'#37689e',accent:'#ffe259',night:false},
 {name:'Đồi Kẹo Tím',sky:['#7a4be8','#f6c2ff'],ground:'#d7b7ff',sea:'#9c73f2',accent:'#5cf7ff',night:false},
 {name:'Đêm Cực Quang',sky:['#0a153a','#1e5c78'],ground:'#1c3d59',sea:'#102a4f',accent:'#8dfcff',night:true}
];

function mulberry32(seed){
 let a=seed>>>0;
 return ()=>{
  a|=0;a=a+0x6D2B79F5|0;
  let t=Math.imul(a^a>>>15,1|a);
  t=t+Math.imul(t^t>>>7,61|t)^t;
  return ((t^t>>>14)>>>0)/4294967296
 }
}

const PALETTE=['#ff5c8a','#ffbe2e','#38d9a9','#4dabf7','#b197fc','#ff8754','#fff3a0','#f06595','#63e6be','#ffd43b'];
const KINDS=['house','tree','star','balloon','flower','cloud','boat','lantern','cup','gem','umbrella','crab'];

function buildLevel(level){
 const rng=mulberry32(level*7919+31337);
 const theme=THEMES[(level-1)%THEMES.length];
 const diffCount=Math.min(8,2+Math.ceil(level*.85));
 const totalProps=Math.min(26,10+level*2);
 const props=[];
 const W=560,H=420;
 // Generate well-spaced props so differences are always fair and clickable.
 for(let i=0;i<totalProps*5&&props.length<totalProps;i++){
  const kind=KINDS[Math.floor(rng()*KINDS.length)];
  let x=52+rng()*(W-104);
  let y=kind==='cloud'||kind==='star'||kind==='balloon'?44+rng()*125:
   kind==='boat'?185+rng()*46:235+rng()*142;
  if(props.some(p=>Math.hypot(p.x-x,p.y-y)<(level>=5?46:58)))continue;
  const baseScale=(level>=6?.76:level>=3?.88:1)*(0.85+rng()*0.32);
  const color=PALETTE[Math.floor(rng()*PALETTE.length)];
  const options=PALETTE.filter(c=>[1,3,5].some(i=>Math.abs(parseInt(c.slice(i,i+2),16)-parseInt(color.slice(i,i+2),16))>=95));
  const altColor=options[Math.floor(rng()*options.length)]||'#21375a';
  props.push({id:props.length,kind,x,y,scale:baseScale,color,altColor,flip:rng()>.5?1:-1,rot:(rng()-.5)*.28,extra:rng()>.5})
 }
 // Pick distinct indices for differences with varied mutation types.
 const chosen=[];
 const pool=props.map((_,i)=>i);
 while(chosen.length<diffCount&&pool.length){
  const idx=pool.splice(Math.floor(rng()*pool.length),1)[0];
  const p=props[idx];
  const modes=level>=4?['hide','color','scale','flip','extra']:['hide','color','extra'];
  const r=Math.max(24,34*p.scale);
  if(chosen.some(d=>Math.hypot(d.x-p.x,d.y-p.y)<r+d.r+20))continue;
  let mode=modes[chosen.length%modes.length];
  if(mode==='flip'&&!['boat','house','balloon'].includes(p.kind))mode='scale';
  if(mode==='flip'&&!p.extra)mode='extra';
  chosen.push({propIndex:idx,mode,x:p.x,y:p.y,r,found:false})
 }
 const timeLimit=Math.max(42,80-Math.min(35,(level-1)*4));
 const hints=level>=5?2:3;
 return {level,theme,props,diffs:chosen,W,H,timeLimit,hints}
}

function drawProp(ctx,p,mut){
 if(mut==='hide')return;
 ctx.save();
 ctx.translate(p.x,p.y);
 const sc=p.scale*(mut==='scale'?.72:1);
 ctx.scale(sc*(mut==='flip'?-p.flip:p.flip),sc);
 ctx.rotate(p.rot);
 const col=mut==='color'?p.altColor:p.color;
 const extra=mut==='extra'?!p.extra:p.extra;
 ctx.lineJoin='round';ctx.lineCap='round';
 const stroke='#1d2445';
 switch(p.kind){
  case 'house':
   ctx.fillStyle='#fff6e0';ctx.strokeStyle=stroke;ctx.lineWidth=3;
   ctx.beginPath();ctx.roundRect(-24,-10,48,34,6);ctx.fill();ctx.stroke();
   ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-30,-8);ctx.lineTo(0,-34);ctx.lineTo(30,-8);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#784429';ctx.beginPath();ctx.roundRect(-8,6,16,18,4);ctx.fill();ctx.stroke();
   if(extra){ctx.fillStyle='#7de8ff';ctx.fillRect(10,-2,9,9);ctx.strokeRect(10,-2,9,9)}
   break;
  case 'tree':
   ctx.fillStyle='#8c4f32';ctx.strokeStyle=stroke;ctx.lineWidth=3;
   ctx.fillRect(-6,0,12,26);ctx.strokeRect(-6,0,12,26);
   ctx.fillStyle=col;
   ctx.beginPath();ctx.arc(0,-12,20,0,Math.PI*2);ctx.arc(-13,-2,13,0,Math.PI*2);ctx.arc(13,-2,13,0,Math.PI*2);ctx.fill();ctx.stroke();
   if(extra){ctx.fillStyle='#ff4f79';ctx.beginPath();ctx.arc(-6,-14,4,0,Math.PI*2);ctx.arc(7,-6,4,0,Math.PI*2);ctx.fill()}
   break;
  case 'star':
   ctx.fillStyle=col;ctx.strokeStyle=stroke;ctx.lineWidth=2.5;
   ctx.beginPath();
   for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?8:19;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
   ctx.closePath();ctx.fill();ctx.stroke();
   if(extra){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-4,-3,3,0,Math.PI*2);ctx.fill()}
   break;
  case 'balloon':
   ctx.strokeStyle='#ffffffaa';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,18);ctx.quadraticCurveTo(6,28,-2,38);ctx.stroke();
   ctx.fillStyle=col;ctx.strokeStyle=stroke;ctx.lineWidth=3;
   ctx.beginPath();ctx.ellipse(0,0,16,20,0,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.fillStyle='#ffffff88';ctx.beginPath();ctx.ellipse(-5,-6,4,7,-.3,0,Math.PI*2);ctx.fill();
   if(extra){ctx.fillStyle='#ffe866';ctx.beginPath();ctx.arc(0,2,4,0,Math.PI*2);ctx.fill()}
   break;
  case 'flower':
   ctx.strokeStyle='#2f9e5b';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,2);ctx.lineTo(0,22);ctx.stroke();
   ctx.fillStyle=col;ctx.strokeStyle=stroke;ctx.lineWidth=2.2;
   for(let k=0;k<(extra?6:5);k++){const a=k*Math.PI*2/(extra?6:5);ctx.beginPath();ctx.arc(Math.cos(a)*10,Math.sin(a)*10,7,0,Math.PI*2);ctx.fill();ctx.stroke()}
   ctx.fillStyle='#ffe047';ctx.beginPath();ctx.arc(0,0,6.5,0,Math.PI*2);ctx.fill();ctx.stroke();
   break;
  case 'cloud':
   ctx.fillStyle=mut==='color'?'#ff93b5':'#ffffff';ctx.strokeStyle='#7cb7e8';ctx.lineWidth=2.5;
   ctx.beginPath();ctx.arc(-14,4,13,0,Math.PI*2);ctx.arc(0,-4,17,0,Math.PI*2);ctx.arc(16,4,12,0,Math.PI*2);ctx.fill();ctx.stroke();
   if(extra){ctx.fillStyle='#ffd43b';ctx.beginPath();ctx.arc(16,-14,7,0,Math.PI*2);ctx.fill()}
   break;
  case 'boat':
   ctx.fillStyle=col;ctx.strokeStyle=stroke;ctx.lineWidth=3;
   ctx.beginPath();ctx.moveTo(-24,4);ctx.lineTo(24,4);ctx.lineTo(16,18);ctx.lineTo(-16,18);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(18,2);ctx.lineTo(0,2);ctx.closePath();ctx.fill();ctx.stroke();
   if(extra){ctx.fillStyle='#ff5470';ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(-12,-17);ctx.lineTo(0,-12);ctx.closePath();ctx.fill()}
   break;
  case 'lantern':
   ctx.fillStyle=col;ctx.strokeStyle=stroke;ctx.lineWidth=2.8;
   ctx.beginPath();ctx.roundRect(-13,-16,26,30,10);ctx.fill();ctx.stroke();
   ctx.fillStyle='#ffd43b';ctx.fillRect(-8,-20,16,5);ctx.fillRect(-8,13,16,5);
   if(extra){ctx.fillStyle='#fff9db';ctx.beginPath();ctx.arc(0,-1,6,0,Math.PI*2);ctx.fill()}
   break;
  case 'cup':
   ctx.fillStyle=col;ctx.strokeStyle=stroke;ctx.lineWidth=3;
   ctx.beginPath();ctx.moveTo(-14,-14);ctx.lineTo(14,-14);ctx.lineTo(10,16);ctx.lineTo(-10,16);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#fff6e6';ctx.beginPath();ctx.arc(0,-14,13,Math.PI,0);ctx.fill();ctx.stroke();
   if(extra){ctx.strokeStyle='#ff4f79';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(4,-14);ctx.lineTo(9,-28);ctx.stroke()}
   break;
  case 'gem':
   ctx.fillStyle=col;ctx.strokeStyle=stroke;ctx.lineWidth=2.6;
   ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(16,-3);ctx.lineTo(0,19);ctx.lineTo(-16,-3);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#ffffff88';ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(8,-3);ctx.lineTo(0,0);ctx.closePath();ctx.fill();
   if(extra){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-16,-3);ctx.lineTo(16,-3);ctx.stroke()}
   break;
  case 'umbrella':
   ctx.strokeStyle='#7a4424';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(0,22);ctx.stroke();
   ctx.fillStyle=col;ctx.strokeStyle=stroke;ctx.lineWidth=3;
   ctx.beginPath();ctx.arc(0,0,24,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke();
   if(extra){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,10,Math.PI,0);ctx.closePath();ctx.fill()}
   break;
  default:
   ctx.fillStyle=col;ctx.strokeStyle=stroke;ctx.lineWidth=2.8;
   ctx.beginPath();ctx.ellipse(0,2,16,12,0,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-6,-7,4,0,Math.PI*2);ctx.arc(6,-7,4,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.fillStyle='#111';ctx.beginPath();ctx.arc(-6,-7,1.8,0,Math.PI*2);ctx.arc(6,-7,1.8,0,Math.PI*2);ctx.fill();
   if(extra){ctx.strokeStyle=col;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(-22,-10);ctx.moveTo(14,0);ctx.lineTo(22,-10);ctx.stroke()}
   break
 }
 ctx.restore()
}

function paintScene(canvas,data,isRight,hintIdx){
 const {W,H,theme,props,diffs}=data;
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,W,H);
 const sky=ctx.createLinearGradient(0,0,0,H*.56);
 sky.addColorStop(0,theme.sky[0]);sky.addColorStop(1,theme.sky[1]);
 ctx.fillStyle=sky;ctx.fillRect(0,0,W,H*.56);
 // Sun or moon
 ctx.fillStyle=theme.night?'#fff4b8':'#ffe56b';
 ctx.beginPath();ctx.arc(W*.82,66,30,0,Math.PI*2);ctx.fill();
 // Sea strip
 ctx.fillStyle=theme.sea;ctx.fillRect(0,H*.43,W,H*.15);
 // Rolling island hills
 ctx.fillStyle=theme.ground;
 ctx.beginPath();ctx.moveTo(0,H*.55);ctx.quadraticCurveTo(W*.3,H*.47,W*.6,H*.54);ctx.quadraticCurveTo(W*.84,H*.58,W,H*.52);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();
 // Decorative horizon waves
 ctx.strokeStyle='#ffffff44';ctx.lineWidth=3;
 for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(30+i*112,H*.49+(i%2)*9);ctx.lineTo(78+i*112,H*.49+(i%2)*9);ctx.stroke()}
 const diffMap=new Map(diffs.map(d=>[d.propIndex,d]));
 for(const p of props){
  const d=diffMap.get(p.id);
  drawProp(ctx,p,isRight&&d?d.mode:null)
 }
 // Found circles
 for(const d of diffs){
  if(!d.found)continue;
  ctx.save();
  ctx.strokeStyle='#22f089';ctx.lineWidth=4.5;
  ctx.shadowColor='#0d2b45';ctx.shadowBlur=6;
  ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='#ffffff';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(d.x,d.y,d.r-4,0,Math.PI*2);ctx.stroke();
  ctx.restore()
 }
 if(hintIdx>=0&&diffs[hintIdx]&&!diffs[hintIdx].found){
  const d=diffs[hintIdx];
  ctx.save();
  ctx.strokeStyle='#ffe047';ctx.lineWidth=4;ctx.setLineDash([7,6]);
  ctx.beginPath();ctx.arc(d.x,d.y,d.r+6,0,Math.PI*2);ctx.stroke();
  ctx.restore()
 }
}

function fmtSec(sec){
 const s=Math.max(0,Number(sec)||0);
 if(s>=60){const m=Math.floor(s/60),r=(s-m*60).toFixed(1).padStart(4,'0');return m+'p '+r+'s'}
 return s.toFixed(1)+'s'
}

export function bootDiff({user,save,toast,tone,chime,onBack}){
 const root=document.querySelector('#diffGame');
 let level=1,data=null,timeLeft=60,hintsLeft=3,hintIdx=-1,timer=0,ended=false,active=false;
 let diffStageStart=0,colorMistakes=0,colorRunStart=0,colorCleared=0,colorTotalSec=0;
 let pausedAt=document.hidden?performance.now():null,pausedMs=0,deadline=0;
 const clock=()=>(pausedAt??performance.now())-pausedMs;
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pausedAt??=performance.now();
  else if(pausedAt!==null){pausedMs+=performance.now()-pausedAt;pausedAt=null}
 });
 function updateTime(){
  timeLeft=Math.max(0,(deadline-clock())/1000);
  const label='⏱ '+Math.ceil(timeLeft)+'s',el=root.querySelector('.diffTime');
  if(el&&el.textContent!==label)el.textContent=label;
  return timeLeft>0
 }

 function stop(){
  active=false;clearInterval(timer);timer=0;
  if(root){root.hidden=true;root.replaceChildren()}
 }

 function draw(){
  if(!data||!root)return;
  const c1=root.querySelector('#diffLeft'),c2=root.querySelector('#diffRight');
  if(!c1||!c2)return;
  paintScene(c1,data,false,hintIdx);
  paintScene(c2,data,true,hintIdx);
  const found=data.diffs.filter(d=>d.found).length;
  root.querySelector('.diffProg').textContent='✓ '+found+' / '+data.diffs.length;
  root.querySelector('.diffTime').textContent='⏱ '+Math.max(0,Math.ceil(timeLeft))+'s';
  const hb=root.querySelector('[data-diff=hint]');
  if(hb){hb.textContent='💡 Gợi ý ('+hintsLeft+')';hb.disabled=hintsLeft<=0||ended}
 }

 function win(){
  ended=true;clearInterval(timer);chime();
  const stageSec=Math.max(0.1,Math.round(((clock()-diffStageStart)/1000)*10)/10);
  const coins=80+level*35,xp=20+level*8;
  user.coins=(user.coins||0)+coins;
  user.xp=(user.xp||0)+xp;
  user.diffTimes??={};
  user.diffTimes[level]=Math.min(user.diffTimes[level]||Infinity,stageSec);
  const clearedStages=Object.keys(user.diffTimes).length;
  user.diffBest=Math.max(user.diffBest||0,level,clearedStages);
  user.diffBestTime=Math.round(Object.values(user.diffTimes).reduce((a,b)=>a+Number(b||0),0)*10)/10;
  save();
  const ov=root.querySelector('.diffOverlay');
  ov.hidden=false;
  ov.innerHTML='<div class="diffCard"><h3>🎉 Hoàn thành Màn '+level+'!</h3><p>'+data.theme.name+' · Hoàn thành trong <b>'+fmtSec(stageSec)+'</b><br>Tổng kỷ lục: <b>'+user.diffBest+' ải</b> · '+fmtSec(user.diffBestTime)+'</p><b>+'+coins+' vàng · +'+xp+' XP</b><div class="diffBtns"><button type="button" class="yellow" data-diff="next">Màn '+(level+1)+' ›</button><button type="button" class="light" data-diff="exit">Về sảnh</button></div></div>'
 }

 function lose(){
  ended=true;clearInterval(timer);tone(240,.22,120,.06,'sawtooth');
  const ov=root.querySelector('.diffOverlay');
  ov.hidden=false;
  ov.innerHTML='<div class="diffCard"><h3>⏰ Hết giờ rồi!</h3><p>Bạn đã tìm được '+data.diffs.filter(d=>d.found).length+'/'+data.diffs.length+' điểm ở Màn '+level+'.</p><div class="diffBtns"><button type="button" class="yellow" data-diff="retry">Chơi lại Màn '+level+'</button><button type="button" class="light" data-diff="exit">Về sảnh</button></div></div>'
 }

 function handleTap(canvas,e){
  if(ended||!data)return;
  if(!updateTime())return lose();
  const r=canvas.getBoundingClientRect(),scale=Math.min(canvas.clientWidth/data.W,canvas.clientHeight/data.H);
  const x=data.W/2+(e.clientX-r.left-r.width/2)/scale;
  const y=data.H/2+(e.clientY-r.top-r.height/2)/scale;
  if(x<0||x>data.W||y<0||y>data.H)return;
  const hit=data.diffs.filter(d=>Math.hypot(d.x-x,d.y-y)<=d.r+10)
   .sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
  if(hit?.found)return;
  if(hit){
   hit.found=true;hintIdx=-1;tone(720,.09,1120);draw();
   if(data.diffs.every(d=>d.found))win()
  }else{
   deadline-=3000;updateTime();tone(220,.09,140,.05,'square');
   canvas.classList.remove('missShake');void canvas.offsetWidth;canvas.classList.add('missShake');
   draw();if(timeLeft<=0)lose()
  }
 }

 function start(lv=level){
  level=lv;data=buildLevel(level);timeLeft=data.timeLimit;hintsLeft=data.hints;hintIdx=-1;ended=false;active=true;
  diffStageStart=clock();deadline=diffStageStart+timeLeft*1000;
  document.querySelector('#lobby').hidden=true;
  root.hidden=false;
  const bestNote=user.diffBest?('Kỷ lục: '+user.diffBest+' ải'+(user.diffBestTime?' · '+fmtSec(user.diffBestTime):'')):'Kỷ lục: 0 ải';
  root.innerHTML='<header class="diffBar"><button type="button" class="light" data-diff="exit">‹ Sảnh</button><div class="diffTitle"><b>Màn '+level+' · '+data.theme.name+'</b><small>'+bestNote+'</small></div><span class="diffProg"></span><span class="diffTime"></span><button type="button" class="yellow" data-diff="hint"></button></header>'+
   '<div class="diffBoard"><figure><canvas id="diffLeft" width="560" height="420" aria-label="Hình trái"></canvas><figcaption>Ảnh gốc</figcaption></figure><figure><canvas id="diffRight" width="560" height="420" aria-label="Hình phải"></canvas><figcaption>Tìm điểm khác biệt</figcaption></figure></div>'+
   '<div class="diffOverlay" hidden></div>';
  root.querySelector('#diffLeft').onpointerdown=e=>handleTap(e.currentTarget,e);
  root.querySelector('#diffRight').onpointerdown=e=>handleTap(e.currentTarget,e);
  root.onclick=e=>{
   const b=e.target.closest('[data-diff]');if(!b)return;
   tone();const k=b.dataset.diff;
   if(k==='exit'){stop();onBack()}
   else if(k==='next')start(level+1);
   else if(k==='retry')start(level);
   else if(k==='hint'&&hintsLeft>0&&!ended){
    const idx=data.diffs.findIndex(d=>!d.found);
    if(idx>=0){hintsLeft--;hintIdx=idx;draw()}
   }
  };
  clearInterval(timer);
  timer=setInterval(()=>{
   if(!active||ended||document.hidden)return;
   if(!updateTime())lose()
  },250);
  draw()
 }

 function startColor(lv=1){
  level=lv;ended=false;active=true;
  if(lv===1){colorMistakes=0;colorRunStart=clock();colorCleared=0;colorTotalSec=0}
  document.querySelector('#lobby').hidden=true;
  root.hidden=false;
  const grid=Math.min(8,level===1?2:level<=3?3:level<=5?4:level<=8?5:level<=12?6:level<=16?7:8);
  const delta=Math.max(user.colorAssist?11:2.6,28-level*1.9);
  const hue=Math.floor(Math.random()*360);
  const sat=58+Math.floor(Math.random()*28);
  const light=42+Math.floor(Math.random()*20);
  const odd=Math.floor(Math.random()*grid*grid);
  const baseCol=`hsl(${hue} ${sat}% ${light}%)`;
  const oddLight=light>54?light-delta:light+delta;
  const oddHue=(hue+(level>=7?Math.round(delta*.4):0))%360;
  const oddCol=`hsl(${oddHue} ${sat}% ${oddLight}%)`;
  timeLeft=Math.max(8,16-Math.min(7,Math.floor(level/4)));deadline=clock()+timeLeft*1000;
  const livesLabel=()=>'❤️'.repeat(Math.max(0,2-colorMistakes))+'🖤'.repeat(Math.min(2,colorMistakes))+' Sai '+colorMistakes+'/2';
  const bestNote=user.colorBest?('Kỷ lục: '+user.colorBest+' ải'+(user.colorBestTime?' · '+fmtSec(user.colorBestTime):'')):'Kỷ lục: 0 ải';
  root.innerHTML='<header class="diffBar"><button type="button" class="light" data-diff="exit">‹ Sảnh</button><div class="diffTitle"><b>🎨 Tìm Màu · Màn '+level+' ('+grid+'×'+grid+')</b><small>'+bestNote+'</small></div><span class="diffProg">'+livesLabel()+'</span><span class="diffTime">⏱ '+Math.ceil(timeLeft)+'s</span><button type="button" class="light" data-diff="toSpot">🔍 Tìm điểm</button></header>'+
   '<div class="colorStage"><div class="colorGrid" style="--n:'+grid+'">'+
   Array.from({length:grid*grid},(_,i)=>'<button type="button" class="colorTile" data-tile="'+i+'" style="background:'+(i===odd?oddCol:baseCol)+'" aria-label="Ô màu '+(i+1)+'"></button>').join('')+
   '</div></div><div class="diffOverlay" hidden></div>';
  root.onclick=e=>{
   const b=e.target.closest('[data-diff]');
   if(b){
    tone();const k=b.dataset.diff;
    if(k==='exit'){stop();onBack()}
    else if(k==='toSpot')start(Math.max(1,(user.diffBest||0)+1));
    else if(k==='retryColor')startColor(1);
    return
   }
   const tile=e.target.closest('[data-tile]');
   if(!tile||ended)return;
   if(!updateTime())return loseColor(odd,'time');
   const idx=+tile.dataset.tile;
   if(idx===odd){
    clearInterval(timer);
    colorCleared=level;
    colorTotalSec=Math.max(0.1,Math.round(((clock()-colorRunStart)/1000)*10)/10);
    const coins=15+level*8;
    user.coins=(user.coins||0)+coins;
    user.xp=(user.xp||0)+8;
    if(level>(user.colorBest||0)||(level===user.colorBest&&(!user.colorBestTime||colorTotalSec<user.colorBestTime))){
     user.colorBest=level;
     user.colorBestTime=colorTotalSec;
    }
    save();
    tone(520+Math.min(500,level*35),.09,920+Math.min(400,level*25));
    startColor(level+1)
   }else{
    colorMistakes++;
    tone(210,.08,130,.05,'square');
    tile.classList.remove('missShake');void tile.offsetWidth;tile.classList.add('missShake');
    const prog=root.querySelector('.diffProg');
    if(prog)prog.textContent=livesLabel();
    if(colorMistakes>=2){loseColor(odd,'mistakes');return}
    toast('Sai 1/2! Sai thêm 1 lần nữa là thua nhé.')
   }
  };
  clearInterval(timer);
  timer=setInterval(()=>{
   if(!active||ended||document.hidden)return;
   if(!updateTime())loseColor(odd,'time')
  },200)
 }

 function loseColor(odd,reason='time'){
  ended=true;clearInterval(timer);tone(240,.22,120,.06,'sawtooth');
  root.querySelector('[data-tile="'+odd+'"]')?.classList.add('revealOdd');
  const ov=root.querySelector('.diffOverlay');
  ov.hidden=false;
  const heading=reason==='mistakes'?'❌ Sai 2 lần ở Màn '+level+'!':'⏰ Hết giờ ở Màn '+level+'!';
  const runSummary=colorCleared>0?'Vượt <b>'+colorCleared+' ải</b> trong <b>'+fmtSec(colorTotalSec)+'</b>':'Chưa vượt qua ải nào';
  const bestSummary=(user.colorBest||0)+' ải'+(user.colorBestTime?' · '+fmtSec(user.colorBestTime):'');
  ov.innerHTML='<div class="diffCard"><h3>'+heading+'</h3><p>'+runSummary+'<br>Kỷ lục Tìm màu: <b>'+bestSummary+'</b></p><div class="diffBtns"><button type="button" class="yellow" data-diff="retryColor">Chơi lại từ Màn 1</button><button type="button" class="light" data-diff="exit">Về sảnh</button></div></div>'
 }

 return {
  open(){start(Math.max(1,(user.diffBest||0)+1))},
  openColor(){startColor(1)},
  active:()=>active,
  back(){stop();onBack()},
  stop
 }
}

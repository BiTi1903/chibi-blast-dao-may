import {unit,shotY,coverHeight,themes} from './arena-config.js?v=f5ec3b22d9bd';
import {skyline,blasterIcon,fighterIcon,flashSprite,ink,oval} from './arcade-art.js?v=f5ec3b22d9bd';

export function arcadeMode(user){
 return user.gunView!=='3d'
}

// Coordinates in the playfield use 28 units per metre. The camera looks
// along +X at yaw zero. Match the 3D sight line, field of view and pitch.
export function arcadeCamera(){
 let cx,cy,cs,sn,cp,sp,f,x0,y0;
 function set(w,h,local,angle,pitch,sprint){
  cx=local.x;cy=local.y;cs=Math.cos(angle);sn=Math.sin(angle);
  cp=Math.cos(pitch);sp=Math.sin(pitch);x0=w/2;y0=h/2;
  const half=Math.min(47*Math.PI/180,Math.max(32.5*Math.PI/180,Math.atan(.9*h/w)));
  f=y0/Math.tan(half+(sprint?Math.PI/72:0));
  return {horizon:y0+f*sp/cp,f}
 }
 function point(x,y,height,out={}){
  const dx=x-cx,dy=y-cy,z=dx*cs+dy*sn,up=(height-shotY)/unit;
  out.z=z*cp+up*sp;
  out.x=f*(dy*cs-dx*sn);out.y=f*(z*sp-up*cp);
  return out
 }
 function project(x,y,height){
  const p=point(x,y,height);
  return p.z<1?null:{x:x0+p.x/p.z,y:y0+p.y/p.z,scale:f/p.z}
 }
 // Clip each quad before perspective division, including during turns
 // beside cover. Reuse the same vertices across the entire frame.
 const v=[{},{},{},{}];
 function quad(g,coords,color){
  for(let i=0;i<4;i++)point(coords[3*i],coords[3*i+1],coords[3*i+2],v[i]);
  if(v.every(p=>p.z<1)||v.every(p=>p.x<-x0*p.z)||v.every(p=>p.x>x0*p.z)||
    v.every(p=>p.y<-y0*p.z)||v.every(p=>p.y>y0*p.z))return false;
  g.beginPath();
  let a=v[3];
  for(const b of v){
   if((a.z<1)!==(b.z<1)){
    const t=(1-a.z)/(b.z-a.z);
    g.lineTo(x0+a.x+t*(b.x-a.x),y0+a.y+t*(b.y-a.y))
   }
   if(b.z>=1)g.lineTo(x0+b.x/b.z,y0+b.y/b.z);
   a=b
  }
  g.closePath();g.fillStyle=color;g.fill();return true
 }
 return {set,project,quad}
}

function geometry(W,H,blocks,palette){
 const ground=[],faces=[];
 function floor(x,y,w,h,color){
  ground.push([[x,y,0,x+w,y,0,x+w,y+h,0,x,y+h,0],color])
 }
 floor(0,0,W,H,palette[2]);
 for(let x=0;x<W;x+=88)floor(x,0,1.7,H,'#644f7d24');
 for(let y=0;y<H;y+=88)floor(0,y,W,1.7,'#644f7d24');
 for(const side of [0,1]){
  floor(0,side?H-42:38,W,4,'#fff8');
  floor(side?W-42:38,0,4,H,'#fff8');
  for(let j=0;j<12;j++)floor(55+j*110,side?H-58:50,44,8,'#fffc')
 }
 // Inlaid lane markers and the runner under each energy wall.
 for(let y=98;y<H;y+=176)for(let x=44;x<W;x+=176){
  floor(x,y,11,2,'#fffb');floor(x+4,y-4,2,10,'#fffb')
 }
 function side(x,y,dx,dy,nx,ny,height,color,rail=false){
  const layers=[];
  function panel(u,v,w,h,paint,slant=0){
   const X=x+u*dx,Y=y+u*dy,Z=v*height,T=(v+h)*height;
   layers.push([[X,Y,Z,X+w*dx,Y+w*dy,Z,X+(w+slant)*dx,Y+(w+slant)*dy,T,X+slant*dx,Y+slant*dy,T],paint])
  }
  panel(0,0,1,1,color);
  if(!rail){
   panel(.035,.08,.93,.84,'#10295638');
   panel(.052,.13,.896,.76,color);
   panel(.055,.16,.89,.17,'#16365935');
   panel(.07,.79,.86,.044,'#fff7');
   const size=Math.min(.135,10/Math.hypot(dx,dy));
   for(const u of [.5-size*1.5,.5+size*.15]){
    panel(u,.38,size,.13,'#fff4c7',size*.68);
    panel(u+size*.68,.51,size,.13,'#fff4c7',-size*.68)
   }
   for(const u of [.018,.93])panel(u,0,.052,1,'#182b552d');
   for(const u of [.05,.82]){
    panel(u,.72,.13,.15,'#203465');
    for(let i=0;i<3;i++)panel(u+.015+i*.04,.745,.023,.087,'#8dfafa');
    panel(u,.08,.125,.09,'#20294f');
    panel(u+.02,.10,.085,.034,'#ffbf42')
   }
   for(let i=0;i<4;i++)panel(.305+i*.1,.19,.055,.04,'#21356b66',.01);
   if(dy)panel(0,0,1,1,'#172c5736')
  }
  if(rail){
   panel(.05,.19,.9,.54,'#192a5c42');
   panel(.04,.7,.92,.07,'#87f7ff');
   panel(.02,.05,.04,.9,'#12225190');
   panel(.42,.38,.19,.12,'#fff7ad')
  }
  panel(0,0,1,.08,'#12234b80');
  panel(0,.93,1,.07,rail?'#fff7bf':'#ffffffb5');
  faces.push({x,y,dx,dy,nx,ny,layers})
 }
 blocks.forEach(([x,y,w,h],i)=>{
  const c=ink(palette[3+i%2]),t=coverHeight(i);
  floor(x-6,y-4,w+22,h+22,'#45246429');
  floor(x-2,y-2,w+10,h+10,'#23194640');
  side(x,y,w,0,0,-1,t,c);side(x,y+h,w,0,0,1,t,c);
  side(x,y,0,h,-1,0,t,c);side(x+w,y,0,h,1,0,t,c)
 });
 for(let i=0;i<12;i++){
  const c=i%2?ink(palette[5]):ink(palette[3]);
  side(i*W/12,0,W/12,0,0,1,.93,c,true);side(i*W/12,H,W/12,0,0,-1,.93,c,true);
  side(0,i*H/12,0,H/12,1,0,.93,c,true);side(W,i*H/12,0,H/12,-1,0,.93,c,true)
 }
 return {ground,faces}
}

// Keep only the selected panorama and weapon, including across rematches.
let kit;
export function preparePixel(arena,player,mods={}){
 const key=[arena,player.hero,mods.scope,mods.muzzle,mods.charm,mods.laser].join(':');
 if(kit?.key!==key){
  kit={key,sky:skyline(themes[arena],arena),gun:blasterIcon(player,mods),flash:kit?.flash||flashSprite()}
 }
 return kit
}
export function createArcade(output,{arena,W,H,blocks,local,mods,visible,quality}){
 const camera=arcadeCamera(),theme=themes[arena];
 const {sky,gun,flash}=preparePixel(arena,local,mods);
 const buffer=document.createElement('canvas'),g=buffer.getContext('2d',{alpha:false});
 const budget=quality==='speed'?96000:quality==='detail'?390000:210000;
 let gradient,skyHeight;
 const {ground,faces}=geometry(W,H,blocks,theme);
 const icons=[],queue=[];
 const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let walk=0,lastAmmo=local.ammo,kick=0;
 function sync({w,h,angle,pitch,game,local,dt,fx,now}){
  const ratio=Math.min(.83,Math.sqrt(budget/(w*h)));
  const bw=Math.round(w*ratio),bh=Math.round(h*ratio);
  if(buffer.width!==bw||buffer.height!==bh){
   buffer.width=bw;buffer.height=bh;g.imageSmoothingEnabled=false;
   g.setTransform(bw/w,0,0,bh/h,0,0);gradient=null
  }
  const {horizon,f}=camera.set(w,h,local,angle,pitch,local.sprint&&!reduce);
  const span=Math.max(w,3.6*f),tile=span/960,start=horizon-189*tile;
  if(horizon>0){
   // Translate the cached sky with pitch. The world buffer never includes HUD text.
   if(!gradient||skyHeight!==tile){
    skyHeight=tile;gradient=g.createLinearGradient(0,0,0,189*tile);
    gradient.addColorStop(0,theme[0]);gradient.addColorStop(1,theme[1])
   }
   const offset=((angle/Math.PI%1)+1)%1*span;
   g.save();g.translate(0,start);g.fillStyle=gradient;g.fillRect(0,-start,w,horizon+1);
   g.drawImage(sky,-offset,0,span+1,tile*224);
   g.drawImage(sky,span-offset,0,span+1,tile*224);g.restore()
  }
  const water=Math.max(0,Math.min(h,Math.floor(horizon+tile*34)));
  g.fillStyle=arena===6?'#353684':'#299aba';g.fillRect(0,water,w,h-water+1);
  if(!reduce&&quality!=='speed'){
   for(let i=1;i<=16;i++){
    const x=(w*(i*.397+now*.000014))%w,y=horizon-((i*43+now*.014)%240);
    g.fillStyle=arena===3?'#ffb1de':'#ffffffba';g.fillRect(x,y,3,3);
    if(i%4===0)g.fillRect(x-2,y+1,7,1)
   }
  }
  for(const [v,c] of ground)camera.quad(g,v,c);
  queue.length=0;
  for(const face of faces){
   const dx=local.x-face.x,dy=local.y-face.y;
   if(dx*face.nx+dy*face.ny<=0)continue;
   face.depth=Math.hypot(dx-Math.min(face.dx,Math.max(0,dx)),dy-Math.min(face.dy,Math.max(0,dy)));
   queue.push(face)
  }
  function add(item,kind,height){
   const at=camera.project(item.x,item.y,height);
   if(!at||at.x<-w||at.x>2*w)return;
   queue.push({item,kind,at,depth:Math.hypot(item.x-local.x,item.y-local.y)})
  }
  for(const p of game.p)if(p!==local&&!p.dead&&visible(local,p))add(p,'player',1.22);
  for(const p of game.med)if(p.cd<=0&&visible(local,p))add(p,'med',.68);
  for(const b of game.b)add(b,'shot',b.height??shotY);
  for(let i=0;i<Math.min(14,fx.length);i++)add(fx[i],'spark',fx[i].height??1.35);
  queue.sort((a,b)=>b.depth-a.depth);
  for(const entry of queue){
   if(entry.layers){
    // The first quad bounds every inset. Reject the whole wall before drawing its details.
    const layers=entry.layers;
    if(!camera.quad(g,layers[0][0],layers[0][1]))continue;
    for(let i=1;i<layers.length;i++)camera.quad(g,layers[i][0],layers[i][1]);
    continue
   }
   const {item:p,at:{x,y,scale},kind}=entry;
   const meter=scale/unit;
   if(kind==='player'||kind==='med'){
    const base=camera.project(p.x,p.y,0);
    if(base)oval(g,base.x,base.y,.76*meter,.16*meter,'#36194850');
    if(kind==='player'){
     const size=meter*2.65;
     const sprite=icons[p.id]??=fighterIcon(p);
     const hop=reduce?0:Math.sin(now*.016)*Math.min(.045,Math.hypot(p.vx||0,p.vy||0)/4600)*meter;
     g.save();g.translate(x,y+hop);g.scale(p.dir<0?-1:1,1);
     if(p.hurt)oval(g,0,0,size*.5,size*.5,'#fff890aa');
     if(p.inv)oval(g,0,0,size*.48,size*.52,'#53faff66');
     g.drawImage(sprite,-size*.5,-size*.5,size,size);g.restore()
    }else{
     const r=meter*.48;
     g.fillStyle='#087361';g.fillRect(x-r,y-r,r*2,r*2);
     g.fillStyle='#26d69a';g.fillRect(x-r*.91,y-r*.92,r*1.82,r*1.66);
     g.fillStyle='#fff';g.fillRect(x-r*.61,y-r*.29,r*1.22,.42*r);g.fillRect(x-r*.21,y-r*.69,r*.42,1.22*r)
    }
   }else{
    const r=Math.min(32,Math.max(1.8,meter*(kind==='shot'?.14:.065)));
    const color=p.color||(p.from===local.id?'#10ddff':'#ff5013');
    g.fillStyle=color;
    if(kind==='shot'){
     if(!reduce&&quality==='detail'){
      const tail=camera.project(p.x-p.dx*.055,p.y-p.dy*.055,(p.height??shotY)-(p.rise||0)*.055);
      if(tail){
       for(let j=1;j<=6;j++){
        g.globalAlpha=(7-j)*.09;
        const side=r*(1.6-j*.16);
        g.fillRect(x+(tail.x-x)*j/6-side/2,y+(tail.y-y)*j/6-side/2,side,side)
       }
      }
     }
     g.globalAlpha=.32;g.fillRect(x-2*r,y-2*r,4*r,4*r);g.globalAlpha=1;
     g.fillRect(x-r*1.6,y-r*.45,r*3.2,r*.9);g.fillRect(x-r*.45,y-r*1.6,r*.9,3.2*r)
    }
    g.fillRect(x-r,y-r,r*2,r*2);
    if(kind==='shot'){g.fillStyle='#fffbc9';g.fillRect(x-r/2,y-r/2,r,r)}
   }
  }
  if(!local.dead){
   const speed=reduce?0:Math.min(1,Math.hypot(local.vx||0,local.vy||0)/215);
   walk+=dt*speed*10;
   if(local.ammo<lastAmmo)kick=1;
   const reload=local.reload?Math.sin(Math.min(Math.PI,local.reload*2.6)):0;
   const scale=Math.min(w/258,h/316);
   g.save();g.translate(w*.5+(w<h?-58:14)*scale,h-121*scale);
   g.scale(scale,scale);g.translate(Math.sin(walk*.5)*speed*4,Math.sin(walk)*speed*3+reload*58);
   if(kick>.24&&!reduce)g.drawImage(flash,10-41*kick,22-41*kick,82*kick,82*kick);
   g.rotate(reload*.38);g.translate(0,reduce?0:-kick*8);
   g.drawImage(gun,0,0);
   if(!reduce&&quality!=='speed'){
    const pulse=.48+.4*Math.sin(now*.006);
    g.fillStyle='#ffffff';g.globalAlpha=pulse;
    g.fillRect(113,83,1,7);g.fillRect(110,86,7,1);
    if(mods?.scope!==false)g.fillRect(79,39,3,2)
   }
   g.restore()
  }
  output.imageSmoothingEnabled=false;
  output.drawImage(buffer,0,0,w,h);
  lastAmmo=local.ammo;kick=Math.max(0,kick-8*dt);
  return {x:w/2,y:h/2}
 }
 return {sync,marker:p=>camera.project(p.x,p.y,2.89),dispose(){}}
}

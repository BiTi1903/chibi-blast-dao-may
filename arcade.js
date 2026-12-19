import {unit,shotY,coverHeight,themes} from './arena-config.js?v=97f96977b541';
import {skyline,blasterIcon,fighterIcon,ink,oval} from './arcade-art.js?v=97f96977b541';

export function arcadeMode(user){
 return user.gunView?user.gunView==='arcade':user.graphics!=='detail'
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
    v.every(p=>p.y<-y0*p.z)||v.every(p=>p.y>y0*p.z))return;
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
  g.closePath();g.fillStyle=color;g.fill()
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
   if(dy)panel(0,0,1,1,'#172c5736')
  }
  panel(0,0,1,.08,'#12234b80');
  panel(0,.93,1,.07,rail?'#fff7bf':'#ffffffb5');
  faces.push({x,y,dx,dy,nx,ny,layers})
 }
 blocks.forEach(([x,y,w,h],i)=>{
  const c=ink(palette[3+i%2]),t=coverHeight(i);
  floor(x-6,y-4,w+16,h+16,'#45246429');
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

export function createArcade(g,{arena,W,H,blocks,local,mods,visible}){
 const camera=arcadeCamera(),theme=themes[arena],sky=skyline(theme,arena===6);
 const {ground,faces}=geometry(W,H,blocks,theme);
 const gun=blasterIcon(local,mods),icons=[],queue=[];
 const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let walk=0,lastAmmo=local.ammo,kick=0;
 function sync({w,h,angle,pitch,game,local,dt,fx,now}){
  const {horizon,f}=camera.set(w,h,local,angle,pitch,local.sprint&&!reduce);
  const span=Math.max(w,3.4*f),start=horizon-282*span/1440;
  if(horizon>0){
   const blue=g.createLinearGradient(0,start,0,horizon);
   blue.addColorStop(0,theme[0]);blue.addColorStop(1,theme[1]);
   g.fillStyle=blue;g.fillRect(0,0,w,horizon);
   const offset=((angle/Math.PI%1)+1)%1*span;
   g.drawImage(sky,-offset,start,span,span*320/1440);
   g.drawImage(sky,span-offset,start,span,span*320/1440)
  }
  const water=Math.min(h,Math.floor(horizon+span*37/1440));
  g.fillStyle=arena===6?'#3f478e':'#42cee2';g.fillRect(0,water,w,h-water+1);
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
    for(const [v,c] of entry.layers)camera.quad(g,v,c);
    continue
   }
   const {item:p,at:{x,y,scale},kind}=entry;
   const meter=scale/unit;
   if(kind==='player'||kind==='med'){
    const base=camera.project(p.x,p.y,0);
    if(base)oval(g,base.x,base.y,.76*meter,.16*meter,'#36194850');
    if(kind==='player'){
     const size=meter*2.65;
     const sprite=icons[p.hero]??=fighterIcon(p.hero);
     const hop=reduce?0:Math.sin(now*.016)*Math.min(.045,Math.hypot(p.vx||0,p.vy||0)/4600)*meter;
     g.save();g.translate(x,y+hop);g.scale(p.dir<0?-1:1,1);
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
    oval(g,x,y,r,r,p.color||(p.from===local.id?'#10ddff':'#ff5013'));
    if(kind==='shot')oval(g,x,y,r*.55,r*.55,'#fffbc9')
   }
  }
  if(!local.dead){
   const speed=reduce?0:Math.min(1,Math.hypot(local.vx||0,local.vy||0)/215);
   walk+=dt*speed*10;
   if(local.ammo<lastAmmo)kick=1;
   const reload=local.reload?Math.sin(Math.min(Math.PI,local.reload*2.6)):0;
   const scale=Math.min(w/510,h/830);
   g.save();g.translate(w*.5,h*.5);g.scale(scale,scale);
   g.translate((w<h?-42:36)+Math.sin(walk*.5)*speed*9,h/(2*scale)-320+Math.sin(walk)*speed*6+reload*135);
   if(kick>.51)oval(g,35,40,54*kick,48*kick,'#ffde59db');
   g.rotate(reload*.38);g.translate(0,reduce?0:-kick*22);
   g.drawImage(gun,0,0);g.restore()
  }
  lastAmmo=local.ammo;kick=Math.max(0,kick-8*dt);
  return {x:w/2,y:h/2}
 }
 return {sync,marker:p=>camera.project(p.x,p.y,2.89),dispose(){}}
}

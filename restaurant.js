import * as T from './three.module.min.js?v=island3d1';
import {studio,group} from './models.js?v=island3d1';
import {rendererFor} from './render.js?v=island3d1';
import {hand,animateHand,food,height,radius,liquid,tint,utensil} from './pantry-art.js?v=island3d1';
import {pitch,center,surface,cell,carried,stock,furniture,specials} from './pantry.js?v=island3d1';
import {initialLook} from './player.js?v=island3d1';

const cream=0xffefd7,coral=0xf67351,dark=0x4a2927,mint=0x2f998d,oak=0xd98e54,gold=0xffbb38;
const vec=(...a)=>new T.Vector3(...a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const racks=['tea','sweet','cold','dairy','savory','cake'];
function roomArt(scene,S){
 const {box,cyl,ball,flat,label,batch}=S;
 const shop=group(scene);
 box(shop,0,-.13,0,11.4,.25,10.2,0xc78353);
 for(let row=0;row<8;row++)for(let col=0;col<9;col++){
  const {x,z}=center(row*9+col);
  box(shop,x,-.025,z,1.242,.05,1.242,(col+row)%2?0xf8d9ac:0xffebc9)
 }
 const windowTex=S.tex('bay',768,384,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#54c5f1');sky.addColorStop(.58,'#e6faff');sky.addColorStop(1,'#55cebf');
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<45;i++){
   g.fillStyle=i<24?'#ffffffb5':i%2?'#68c98a':'#57ba8f';g.beginPath();
   g.arc(i*37%w,i<24?90+Math.sin(i*.6)*28:340+Math.sin(i)*28,26+i,0,Math.PI*2);g.fill()
  }
 });
 for(let n=0;n<4;n++){
  const wall=group(shop);wall.rotation.y=n*Math.PI/2;
  const d=n%2?5.63:5.05,w=n%2?10.2:11.4;
  box(wall,0,2.1,-d,w,4.2,.1,cream);
  box(wall,0,.48,-d+.07,w,1,.08,mint);
  for(let i=-1;i<=1;i++){
   const x=i*w*.31;
   box(wall,x,2.3,-d+.08,w*.30,2.58,.15,oak,.064);
   flat(wall,x,2.3,-d+.165,w*.28,2.32,windowTex);
   box(wall,x,2.3,-d+.18,.07,2.4,.065,cream);
   box(wall,x,1.09,-d+.18,w*.303,.11,.32,oak);
   for(let j=-4;j<=4;j++){
    const x1=x+j*w*.032;
    box(wall,x1,3.45,-d+.35,w*.032,.49,.16,j%2?cream:coral,.045).rotation.x=-.7;
    ball(wall,x1,3.23,-d+.48,w*.016,.13,.08,j%2?cream:coral)
   }
  }
 }
 box(shop,0,4.21,0,11.6,.2,10.4,0xffdfba);
 for(const z of [-2.15,2.15])for(const x of [-3,0,3]){
  cyl(shop,x,3.76,z,.024,.85,dark);cyl(shop,x,3.27,z,.13,.32,mint,.39);
  ball(shop,x,3.12,z,.175,.17,.175,S.glow(0xffec99))
 }
 box(shop,0,2.38,-4.7,3.12,.85,.2,0x145c5b,.095);
 label(shop,0,2.39,-4.59,2.86,.58,'BẾP ĐẢO MÂY','#fff9db');
 batch(shop)
}
function buildFurniture(layout,parent,S){
 const {box,cyl,ball,label,batch,plant,shade}=S;
 layout.forEach((k,i)=>{
  if(k==='.')return;
  const {x,z}=center(i),g=group(parent,x,0,z);
  shade(g,0,.01,0,1.85,1.62);
  if(k==='plant'){plant(g,0,0,0,1.55);return}
  if(k==='table'||k==='seat'){
   const h=surface(k);
   cyl(g,0,.064,0,.34,.1,dark);cyl(g,0,h/2,0,.074,h-.09,oak);
   box(g,0,h-.08,0,1.12,.145,1.08,oak,.07);
   box(g,0,h-.025,0,1.09,.05,1.05,k==='seat'?mint:0xffcb83,.023);
   if(k==='table'){
    box(g,0,h+.002,0,.36,.005,1.05,coral);
    for(const side of [-1,1])box(g,side*.142,h+.006,0,.014,.003,1.04,cream);
    label(g,0,h-.08,.552,.42,.14,'Bàn '+(layout.slice(0,i+1).filter(k=>k==='table').length),'#fff','#54403a')
   }
   return
  }
  if(z>2)g.rotation.y=Math.PI;
  const accent=k==='oven'?dark:k==='serve'?coral:mint;
  box(g,0,.46,0,1.22,.9,1.16,accent,.05);
  for(const side of [-1,1]){
   box(g,side*.286,.47,.588,.54,.71,.035,k==='oven'?0x27242c:0x66bca8,.016);
   box(g,side*.144,.72,.618,.164,.037,.044,gold,.017)
  }
  box(g,0,.91,0,1.244,.09,1.236,oak,.025);
  box(g,0,.969,0,1.246,.062,1.24,cream,.025);
  if(k==='bench'||k==='serve')return;
  label(g,0,1.86,-.43,1.1,.28,furniture[k],'#fff7e8','#235452');
  for(const side of [-1,1])box(g,side*.52,1.4,-.46,.05,.86,.055,oak);
  if(k==='oven'){
   box(g,0,1.36,-.19,1.06,.72,.66,dark,.085);
   box(g,0,1.34,.146,.93,.46,.04,0x983b2b,.018);
   for(let j=-3;j<=3;j++)ball(g,j*.111,1.23,.168,.075,.082+.04*Math.sin(j),.025,j%2?gold:coral);
   box(g,0,1.61,.212,.69,.058,.06,cream,.02);return
  }
  const ids=Object.keys(stock[racks.indexOf(k)][1]);
  for(let row=0;row<3;row++){
   const y=1.04+row*.214,z=.3-row*.26;
   box(g,0,y-.025,z,1.18,.07,.268,oak);
   for(let col=0;col<5;col++){
    const id=ids[(row*5+col)%ids.length],x=(col-2)*.22;
    if(liquid(id)){
     cyl(g,x,y+.114,z,.073,.217,tint(id),.07,10);cyl(g,x,y+.244,z,.052,.07,cream,.049,10);
     cyl(g,x,y+.115,z,.074,.062,cream,.074,10)
    }else{
     box(g,x,y+.058,z,.206,.11,.212,cream,.018);
     for(let j=0;j<5;j++)ball(g,x+Math.cos(j*2.4)*.058,y+.116,z+Math.sin(j*2.4)*.06,.044,.04,.045,tint(id),6)
    }
   }
  }
 });
 batch(parent)
}
export function restaurant({root,user,read,aim,tap,head}){
 const canvas=root.querySelector('.panorama'),renderer=rendererFor(canvas),S=studio(),scene=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.026,36);
 scene.background=new T.Color(0x98e9ef);scene.add(cam);
 const sun=new T.DirectionalLight(0xffefd6,1.92);sun.position.set(-5,9,4);
 scene.add(sun,new T.HemisphereLight(0xfff9f0,0xf7dfd2,2.04));
 roomArt(scene,S);
 const fixed=group(scene),models=new Map(),patrons=new Map(),actors=new Map(),arms=[hand(-1,user.look),hand(1,user.look)];
 const gesture=group(cam),tool={knife:utensil('knife'),spoon:utensil('spoon')};
 gesture.add(...arms,...Object.values(tool));
 const marker=S.ring(scene,0,0,0,.058,.009,S.glow(0xffcc48));
 marker.rotation.x=Math.PI/2;
 const pour=S.cyl(scene,0,0,0,.013,1,0xffffff),ray=new T.Raycaster();
 const own=read().me,at={x:0,z:1.05,yaw:0},keys=new Set(),stick={x:0,y:0};
 let yaw=0,pitchAngle=.43,third=!!user.thirdKitchen,last=0,frame=0,drag,prev='',width=0,heightPx=0,walk=0,grip=0,pouring=0,anim='',start=0;
 const events=new AbortController(),on=(el,k,handler)=>el.addEventListener(k,handler,{signal:events.signal});
 const drop=g=>{g.removeFromParent();S.clear(g)};
 function refresh(state){
  if(state.layout.join()!==prev){prev=state.layout.join();S.clear(fixed);buildFurniture(state.layout,fixed,S)}
  const ids=new Set();
  function add(o,key,pos,host){
   ids.add(key);let m=models.get(key);
   const tag=JSON.stringify([o.kind,o.parts,o.style,o.color,o.size,o.baked,o.mixed,o.cut,o.lid]);
   if(!m||tag!==m.tag){
    if(m)drop(m.g);
    const g=food(o);scene.add(g);
    m={g,tag,y:pos.y+(host==null?.21:0),vy:0,host};models.set(key,m)
   }
   const g=m.g;
   if(host===own&&!third){
    if(g.parent!==gesture)gesture.add(g);
    const s=Math.min(.76,.175/radius(o),cam.aspect*.14/radius(o));
    g.scale.setScalar(s);
    g.position.set(Math.min(.142,cam.aspect*.12),-.154-height(o)*s*.48,-.5);
    g.rotation.set(.3,0,pouring?.98:0);return
   }
   if(host!=null&&actors.has(host)){
    const a=actors.get(host).model.a;
    if(g.parent!==a)a.add(g);
    g.scale.setScalar(.82);g.position.set(.34,.63,.49);g.rotation.set(.1,0,0);return
   }
   if(g.parent!==scene){scene.add(g);g.scale.setScalar(1);g.rotation.set(0,0,0);m.y=pos.y+.27;m.vy=0}
   m.vy-=9.8*dt;m.y+=m.vy*dt;
   if(m.y<pos.y){m.y=pos.y;m.vy=m.vy<-.7?-m.vy*.18:0}
   g.position.set(pos.x,m.y,pos.z)
  }
  for(const o of state.items)add(o,o.id,{x:o.x,y:surface(state.layout[cell(o.x,o.z)]),z:o.z},o.by);
  const live=new Set();
  if(state.mode==='serve')for(const [n,t] of state.tables.entries()){
   const pos=center(t.i),elapsed=(now-t.arrive)/1000;
   if(elapsed<0)continue;
   live.add(t.i);
   const paid=t.rating&&now>=t.until;
   let p=patrons.get(t.i);
   if(!p){
    const g=group(scene,pos.x,0,pos.z),seat=group(g),cash=group(g);
    const h=t.order%2,look=initialLook(h);look[8]=2+n;look[22]=n+2;look[37]=6;
    const actor=S.chef(seat,h,look,'',true);actor.a.scale.multiplyScalar(.8);
    const sign=Math.abs(pos.z)>3?Math.sign(pos.z):-1;
    seat.position.set(0,0,sign*.76);seat.rotation.y=sign===1?Math.PI:0;
    S.cyl(seat,0,.22,0,.28,.44,mint);
    for(let j=0;j<5;j++)S.cyl(cash,.09*Math.sin(j),.81+j*.036,.08,.118,.036,gold);
    const bubble=head(n,t);p={g,seat,cash,bubble,actor};patrons.set(t.i,p)
   }
   p.cash.visible=!!paid;p.seat.visible=!paid;
   p.actor.a.position.z=-Math.max(0,1-elapsed)*1.15;
   p.actor.a.position.y=.22+.014*Math.sin(last*.004+t.i);
   p.actor.a.rotation.x=t.rating?.18+.12*Math.sin(last*.006):0;
   if(t.meal&&!paid)add(t.meal,'meal'+t.i,{...pos,y:.78},null);
   const q=vec(pos.x,paid?1.16:1.97,pos.z+p.seat.position.z).project(cam),el=p.bubble;
   const status=paid?'paid':t.rating?'eating':'waiting';
   if(el.dataset.status!==status||el.dataset.order!=t.order){
    el.dataset.status=status;el.dataset.order=t.order;head(n,t,el,status)
   }
   el.hidden=q.z>=1||q.z<0||Math.abs(q.x)>1||Math.abs(q.y)>1;
   if(!el.hidden)el.style.transform='translate(-50%,-90%) translate('+clamp((q.x+1)*width/2,36,width-36)+'px,'+clamp((1-q.y)*heightPx/2,100,heightPx-45)+'px)'
  }
  for(const [i,p] of patrons)if(!live.has(i)){drop(p.g);p.bubble.remove();patrons.delete(i)}
  for(const [id,m] of models)if(!ids.has(id)){drop(m.g);models.delete(id)}
 }
 let dt=0,now=0;
 function pick(x=0,y=0){
  const {state}=read();ray.setFromCamera({x,y},cam);
  const {origin,direction}=ray.ray;
  let best=Infinity,result=null;
  function hit(h,check){
   if(direction.y>=-.02)return;
   const d=(h-origin.y)/direction.y;
   if(d<=0||d>best)return;
   const p=ray.ray.at(d,vec()),i=cell(p.x,p.z);
   if(Math.abs(p.x)>5.6||Math.abs(p.z)>5||Math.hypot(p.x-at.x,p.z-at.z)>3.25)return;
   const test=check(p,i);
   if(test){result={x:p.x,y:h,z:p.z,i,k:state.layout[i],...test};best=d}
  }
  for(const h of [0,.51,.77,1])hit(h,(p,i)=>surface(state.layout[i])===h?{}:null);
  for(const o of state.items){
   if(o.by!=null)continue;
   const base=surface(state.layout[cell(o.x,o.z)]);
   const over=(p)=>Math.hypot(p.x-o.x,p.z-o.z)<=radius(o)?{id:o.id,obj:o}:null;
   for(const f of [0,.2,.4,.6,.8,1])hit(base+height(o)*f,over)
  }
  return result
 }
 function target(e){
  const r=canvas.getBoundingClientRect();
  return pick(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height)
 }
 on(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitchAngle}});
 on(canvas,'pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  yaw=drag.yaw-(e.clientX-drag.x)*.006;
  pitchAngle=clamp(drag.pitchAngle+(e.clientY-drag.y)*.005,-.35,1.42)
 });
 on(canvas,'pointerup',e=>{
  if(e.pointerId!==drag?.id)return;
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)tap(target(e));drag=null
 });
 const joy=root.querySelector('.pad3d');
 function steer(e){
  const r=joy.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.36),y=(e.clientY-r.top-r.height/2)/(r.height*.36),l=Math.max(1,Math.hypot(x,y));
  stick.x=x/l;stick.y=y/l;joy.firstChild.style.transform='translate('+stick.x*65+'%,'+stick.y*65+'%)'
 }
 on(joy,'pointerdown',e=>{joy.setPointerCapture(e.pointerId);steer(e)});
 on(joy,'pointermove',e=>{if(joy.hasPointerCapture(e.pointerId))steer(e)});
 on(joy,'lostpointercapture',()=>{stick.x=stick.y=0;joy.firstChild.style.transform=''});
 on(window,'keydown',e=>{if(!document.querySelector('dialog[open]')){keys.add(e.code);if(e.code==='KeyE'&&!e.repeat)tap(pick())}});
 on(window,'keyup',e=>keys.delete(e.code));on(window,'blur',()=>keys.clear());
 function free(x,z,state){
  if(Math.abs(x)>5.38||Math.abs(z)>4.76)return false;
  for(const a of [-.16,.16])for(const b of [-.16,.16])if(state.layout[cell(x+a,z+b)]!=='.')return false;
  return true
 }
 function loop(ts){
  frame=requestAnimationFrame(loop);
  if(document.hidden||document.querySelector('#modal[open]')){keys.clear();return}
  if(ts-last<(renderer.cpu?75:21))return;
  dt=Math.min(.075,(ts-last)/1000);last=ts;
  const r=read(),{players,state}=r;now=r.now;
  if(canvas.clientWidth!==width||canvas.clientHeight!==heightPx){
   width=canvas.clientWidth;heightPx=canvas.clientHeight;
   cam.aspect=width/heightPx;cam.fov=cam.aspect<1?76:63;cam.updateProjectionMatrix();
   renderer.setPixelRatio(Math.min(1.4,devicePixelRatio||1,Math.sqrt(1050000/(width*heightPx))));renderer.setSize(width,heightPx,false)
  }
  const key=k=>Number(keys.has(k));
  yaw+=(key('ArrowLeft')-key('ArrowRight'))*dt*2;
  pitchAngle=clamp(pitchAngle+dt*(key('ArrowDown')-key('ArrowUp')),-.35,1.42);
  const f=key('KeyW')-key('KeyS')-stick.y,u=key('KeyD')-key('KeyA')+stick.x;
  const speed=2.55*dt/Math.max(1,Math.hypot(f,u)),sin=Math.sin(yaw),cos=Math.cos(yaw);
  const x=at.x+(cos*u-sin*f)*speed,z=at.z-(sin*u+cos*f)*speed;
  if(!free(at.x,at.z,state)){at.x=0;at.z=.9}
  if(free(x,at.z,state))at.x=x;
  if(free(at.x,z,state))at.z=z;
  at.yaw=yaw%(Math.PI*2);walk+=dt*8;
  const sway=Math.min(1,Math.hypot(f,u))*Math.sin(walk);
  const dist=third?Math.min(2.12,(5.38-Math.sign(sin)*at.x)/(Math.abs(sin)||1),(4.76-Math.sign(cos)*at.z)/(Math.abs(cos)||1)):0;
  const angle=third?clamp(pitchAngle+.03,.33,1.16):pitchAngle;
  cam.position.set(at.x+dist*sin,1.63+dist*.52+sway*.026,at.z+dist*cos);
  cam.rotation.set(-angle,yaw,0,'YXZ');cam.updateMatrixWorld();
  for(const p of players){
   let a=actors.get(p.id);
   if(!a||a.name!==p.name){
    if(a)drop(a.model.a);
    const model=S.chef(scene,p.hero,p.look,p.id===own?'':p.name,true);
    model.a.scale.multiplyScalar(.81);a={name:p.name,model};actors.set(p.id,a)
   }
   const body=a.model.a,local=p.id===own,q=local?at:p;
   body.visible=!local||third&&dist>.7;
   if(!body.visible)continue;
   body.position.lerp(vec(q.x,0,q.z),local?1:Math.min(1,dt*9));body.rotation.y=q.yaw+Math.PI;
   a.model.move(local?sway*.35:0,!!carried(state,p.id),ts/1000)
  }
  for(const [id,a] of actors)if(!players.some(q=>q.id===id)){drop(a.model.a);actors.delete(id)}
  const held=carried(state,own);
  gesture.visible=!third;
  refresh(state);
  const o=pick();
  marker.visible=!!o;if(o)marker.position.set(o.x,o.y+.012,o.z);
  aim(o);
  const m=held&&models.get(held.id)?.g;
  grip+=((held?1:0)-grip)*Math.min(1,dt*12);
  const elapsed=(ts-start)/1000;
  if(elapsed>1.2)anim='';
  for(const [i,a] of arms.entries()){
   const side=i?1:-1,hold=!!m&&(i||held.kind!=='part'),s=Math.min(.78,cam.aspect*.81);
   a.scale.setScalar(s);animateHand(a,hold?grip:.07,ts/1000);
   a.position.set(side*.246*Math.min(1,cam.aspect),-.201+.008*sway,-.354);
   if(hold){
    const scale=m.scale.x;
    a.position.set(m.position.x+side*(radius(held)*scale+.053*s),m.position.y+height(held)*scale*.42,m.position.z+.098*s)
   }
   if(!i&&anim)a.position.set(-.05+.067*Math.cos(elapsed*17),-.11+.03*Math.sin(elapsed*17),-.38);
   a.rotation.z=hold&&pouring?.77:0
  }
  for(const [name,g] of Object.entries(tool)){
   g.visible=anim===name;
   g.position.copy(arms[0].position).add(vec(.066,0,-.067));g.rotation.x=name==='spoon'?-1.25:-.46
  }
  pour.visible=!!(pouring&&o&&m&&!third);
  if(pour.visible){
   const a=m.localToWorld(vec(0,height(held),0)),b=vec(o.x,o.y,o.z);
   pour.position.lerpVectors(a,b,.5);pour.scale.y=a.distanceTo(b);pour.quaternion.setFromUnitVectors(vec(0,1,0),b.sub(a).normalize());
   pour.material=S.mat(tint(held.parts[0].id))
  }
  renderer.render(scene,cam)
 }
 frame=requestAnimationFrame(loop);
 return {at,pick,third:()=>third,toggle:()=>third=!third,pouring:v=>pouring=v,action:k=>{anim=k;start=performance.now()},
  stop(){events.abort();cancelAnimationFrame(frame);S.dispose(scene);renderer.dispose();renderer.forceContextLoss()}}
}

export {tint};
import {software} from './render.js?v=island3d1';
export function preview(canvas,o){
 const r=software(canvas,true,75000),scene=new T.Scene(),S=studio();
 const g=food(o);scene.add(g);g.rotation.y=-.44;
 const size=Math.max(radius(o)*1.13,height(o)*.8,.085);
 const cam=new T.OrthographicCamera(-size*1.18,size*1.18,size,-size,.01,20);
 cam.position.set(0,height(o)*.5+(o.kind==='cup'||o.kind==='part'?1:4.2),3);
 cam.lookAt(0,height(o)*.5,0);
 r.setSize(canvas.width,canvas.height);r.render(scene,cam);
 S.dispose(scene);r.dispose()
}
const samples=new Map();
export function paintMeal(canvas,n){
 if(!samples.has(n)){
  const [,kind,size,style,needs]=specials[n];
  const c=document.createElement('canvas');c.width=172;c.height=150;
  const parts=[];
  for(const [id,total] of Object.entries(needs)){
   const count=kind==='cup'||['icing','oil','cheese','sauce','blue','cheddar','parmesan','chocolate'].includes(id)?1:6;
   for(let j=0;j<count;j++){
    const a=j*Math.PI/3+parts.length*.06+id.length*1.3,r=count===1?0:size*(id==='berry'?.003:.006);
    parts.push({id,x:Math.cos(a)*r,z:Math.sin(a)*r,amount:total/count})
   }
  }
  preview(c,{kind,size,style,color:[0xff798e,0x489ff1,0x78ab35][n%3],parts,baked:1,lid:true});samples.set(n,c)
 }
 canvas.getContext('2d').drawImage(samples.get(n),0,0,canvas.width,canvas.height)
}


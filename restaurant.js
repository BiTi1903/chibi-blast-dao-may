import {kitchenCamera} from './kitchen-camera.js?v=b749693653f9';
import {actionDuration,performGesture} from './kitchen-actions.js?v=b749693653f9';
import {sticker} from './stickers.js?v=b749693653f9';
import {handCatalog,wornHands,handIndices} from './hand-fashion.js?v=b749693653f9';
import * as T from './three.module.min.js?v=b749693653f9';
import {studio,group} from './models.js?v=b749693653f9';
import {gameSurface,followPose,lowPower} from './render.js?v=b749693653f9';
import {hand,animateHand,food,height,radius,liquid,tint,utensil,displayRack,rackSilhouette,worktop,spoutOf} from './pantry-art.js?v=b749693653f9';
import {center,facing,surface,cell,carried,rackKeys,rackStock,ingredient,counters,furniture,specials} from './pantry.js?v=b749693653f9';
import {initialLook} from './player.js?v=b749693653f9';

const cream=0xffefd7,coral=0xf67351,dark=0x4a2927,mint=0x2f998d,oak=0xd98e54,gold=0xffbb38;
const vec=(...a)=>new T.Vector3(...a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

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
 box(shop,0,2.825,-4.7,3.12,.612,.2,0x145c5b,.095);
 label(shop,0,2.825,-4.59,2.86,.5,'BẾP 3 ANH EM','#fff9db');
 batch(shop);batch(shop,true)
}
function buildFurniture(layout,parent,S,orders,racks,shelves){
 shelves.length=racks.length=0;
 const {box,cyl,label,batch,plant,shade}=S;
 layout.forEach((k,i)=>{
  if(k==='.')return;
  const {x,z}=center(i),g=group(parent,x,0,z);
  shade(g,0,.01,0,1.85,1.62);
  const face=facing(layout,i);
  g.rotation.y=face.turn*Math.PI/2;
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

  // Build interaction volumes at the actual depth of each tier and sign.
  // Empty space in front of a high shelf must not steal a neighbouring tap.
  const hit=(offset,depth,bottom,top)=>{
   const u=x+face.x*offset,v=z+face.z*offset,w=face.x?depth:.6,d=face.z?depth:.6;
   racks.push({i,box:new T.Box3(vec(u-w,bottom,v-d),vec(u+w,top,v+d))})
  };
  const accent=({oven:dark,serve:coral,bakery:0xd66183,dough:0xd67f46,sweet:0xbd5b6a,cold:0x4685a5,cake:0xd66183,savory:0x59884b,dairy:0xc46336})[k]||mint;
  box(g,0,.46,0,1.22,.9,1.16,accent,.05);
  for(const side of [-1,1]){
   box(g,side*.286,.47,.588,.54,.71,.035,k==='oven'?0x27242c:new T.Color(accent).lerp(new T.Color(cream),.24),.016);
   box(g,side*.144,.72,.618,.164,.037,.044,gold,.017)
  }
  box(g,0,.91,0,1.244,.09,1.236,oak,.025);
  box(g,0,.969,0,1.246,.062,1.24,cream,.025);
  if(Object.hasOwn(counters,k)){
   worktop(group(g,0,1,0),k);
   hit(-.438,.15,1,k==='dough'?1.18:1.42);
   label(g,0,.49,.624,.83,.208,furniture[k],'#392f30','#ffedcd');
   return
  }
  if(k==='bench'||k==='serve')return;
  const signY=k==='oven'?1.95:2.19;
  for(const side of [-1,1])box(g,side*.5,(signY+1)/2,-.556,.046,signY-1,.062,oak);
  box(g,0,signY,-.439,1.205,.306,.086,accent,.037);
  label(g,0,signY,-.39,1.085,.207,furniture[k],'#fffcee');
  hit(-.439,.046,signY-.153,signY+.153);
  if(k==='oven'){
   hit(-.124,.445,1,1.725);
   box(g,0,1.362,-.124,1.137,.724,.875,0xbfd1d1,.057);
   box(g,0,1.344,.315,1.065,.588,.041,0x453439,.02);
   box(g,0,1.31,.34,.967,.38,.017,0x99391d);
   for(let j=0;j<2;j++){
    box(g,0,1.155+j*.146,.351,.89,.016,.024,0xe7bea1);
    box(g,0,1.269+j*.14,.351,.89,.019,.025,S.glow(j?gold:coral))
   }
   box(g,0,1.53,.39,.96,.043,.059,cream,.02);
   for(const side of [-1,1])cyl(g,.413*side,1.604,.355,.037,.044,gold).rotation.x=Math.PI/2;
   return
  }
  const keys=rackStock(rackKeys.indexOf(k),orders);
  const near=group(g),far=group(g);
  displayRack(near,k,keys,ingredient,hit);
  rackSilhouette(far,k,keys);
  near.visible=false;
  shelves.push({near,far,x,z})
 });
 batch(parent);batch(parent,true)
}
export function restaurant({root,user,read,aim,tap,head}){
 const canvas=root.querySelector('.panorama'),{renderer,size}=gameSurface(canvas,{smooth:true,minScale:.83}),S=studio({compact:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.055,26);
 scene.background=new T.Color(0x98e9ef);scene.add(cam);
 const sun=new T.DirectionalLight(0xffefd6,1.92);sun.position.set(-5,9,4);
 scene.add(sun,new T.HemisphereLight(0xfff9f0,0xf7dfd2,2.04));
 roomArt(scene,S);
 const economy=lowPower();
 const tickets=root.querySelector('.panOrders');
 let ticketEdge=0,ticketBottom=0;
 const ticketObserver=new ResizeObserver(()=>{const r=tickets.getBoundingClientRect();ticketEdge=r.right;ticketBottom=r.bottom});
 ticketObserver.observe(tickets);
 const racks=[],shelves=[],fixed=group(scene),models=new Map(),patrons=new Map(),actors=new Map(),arms=[];
 let worn='';
 const gesture=group(cam),tool={knife:utensil('knife'),spoon:utensil('spoon')};
 gesture.add(...Object.values(tool));
 const marker=S.ring(scene,0,0,0,.058,.009,S.glow(0xffcc48));
 marker.rotation.x=Math.PI/2;
 const pour=S.cyl(scene,0,0,0,.013,1,0xffffff),ray=new T.Raycaster();
 const rackPoint=vec(),own=read().me,at={x:[0,-.42,.42,0][own],z:[.75,1.14,1.14,1.57][own],yaw:0},keys=new Set(),stick={x:0,y:0};
 let outside=false,heading=Math.PI;
 let yaw=0,pitchAngle=.43,third=!!user.thirdKitchen,last=0,frame=0,drag,prev='',width=0,heightPx=0,walk=0,grip=0,pouring=0,anim='',start=0;
 const events=new AbortController(),on=(el,k,handler)=>el.addEventListener(k,handler,{signal:events.signal});
 const drop=g=>{g.removeFromParent();S.clear(g)};
 function refresh(state){
  const orderKey=user.stockOrder?Object.values(user.stockOrder).map(a=>a.join(',')).join('|'):'';
  const layoutKey=state.layout.join()+'|'+orderKey;
  if(layoutKey!==prev){
   prev=layoutKey;
   for(const p of patrons.values()){drop(p.g);p.bubble.remove()}
   patrons.clear();S.clear(fixed);buildFurniture(state.layout,fixed,S,user.stockOrder,racks,shelves)}
  const ids=new Set();
  function add(o,key,pos,host){
   ids.add(key);let m=models.get(key);
   const lastPart=o.parts?.at(-1);
   const tag=key+'|'+(o.id??'')+'|'+o.kind+'|'+o.style+'|'+o.color+'|'+o.size+'|'+o.baked+'|'+o.mixed+'|'+o.cut+'|'+o.lid+'|'+(o.parts?.length||0)+'|'+(lastPart?lastPart.id+':'+lastPart.amount:'');
   if(!m||tag!==m.tag){
    if(m)drop(m.g);
    const g=food(o);scene.add(g);
    m={g,tag,y:m?.y??(pos.y+(host==null?.21:0)),vy:m?.vy??0};models.set(key,m)
   }
   const g=m.g;
   if(host===own&&!outside){
    if(g.parent!==gesture)gesture.add(g);
    const small=o.kind==='part'&&height(o)<.16;
    const s=Math.min(small?.94:.68,.152/radius(o),cam.aspect*.146/radius(o));
    g.scale.setScalar(s);
    g.position.set(small?Math.min(.157,cam.aspect*.159):o.kind==='part'?Math.min(.124,cam.aspect*.09):0,-.139-height(o)*s*.46,-.491);
    g.rotation.set(small?.85:.3,0,0);
    if(pouring&&o.kind==='part'&&liquid(o.parts[0].id)){
     // Rotate around the cook's grasp, not the base of the carton.
     g.rotation.set(-.2,0,1.84);
     g.position.set(Math.min(.12,cam.aspect*.16),.067,-.49)
       .sub(vec(0,height(o)*s*.49,0).applyQuaternion(g.quaternion))
    }
    return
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
    const side=facing(state.layout,t.i),distance=side.chair?1.25:.92;
    seat.position.set(side.x*distance,0,side.z*distance);seat.rotation.y=side.turn*Math.PI/2+Math.PI;
    if(!side.chair)S.cyl(seat,0,.22,0,.28,.44,mint);
    for(let j=0;j<5;j++)S.cyl(cash,.09*Math.sin(j),.81+j*.036,.08,.118,.036,gold);
    const bubble=head(n,t);p={g,seat,cash,bubble,actor};patrons.set(t.i,p)
   }
   p.cash.visible=!!paid;p.seat.visible=!paid;
   p.actor.a.position.z=-Math.max(0,1-elapsed)*1.15;
   p.actor.a.position.y=.22+.014*Math.sin(last*.004+t.i);
   p.actor.a.rotation.x=t.rating?.18+.12*Math.sin(last*.006):0;
   if(t.meal&&!paid)add(t.meal,'meal'+t.i,{...pos,y:.78},null);
   const q=vec(pos.x+(paid?0:p.seat.position.x),paid?1.16:1.97,pos.z+(paid?0:p.seat.position.z)).project(cam),el=p.bubble;
   const status=paid?'paid':t.rating?'eating':'waiting';
   if(el.dataset.status!==status||el.dataset.order!=t.order){
    el.dataset.status=status;el.dataset.order=t.order;head(n,t,el,status)
   }
   el.hidden=q.z>=1||q.z<0||Math.abs(q.x)>1||Math.abs(q.y)>1;
   if(!el.hidden){
    const x=clamp((q.x+1)*width/2,40,width-40);
    const top=x<ticketEdge+40?ticketBottom+64:114;
    el.style.transform='translate(-50%,-90%) translate('+x+'px,'+clamp((1-q.y)*heightPx/2,top,heightPx-60)+'px)'
   }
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
  // A tap on the upper shelves can be nearly horizontal, above the worktop plane.
  if(!carried(state,own))for(const rack of racks){
   const p=ray.ray.intersectBox(rack.box,rackPoint);
   if(!p||Math.hypot(p.x-at.x,p.z-at.z)>3.25)continue;
   const d=origin.distanceTo(p);
   if(d<best&&(!result?.obj||result.i!==rack.i)){
    best=d;result={x:p.x,y:p.y,z:p.z,i:rack.i,k:state.layout[rack.i]}
   }
  }
  return result
 }
 function target(e){
  const r=canvas.getBoundingClientRect();
  return pick(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height)
 }
 // The left third is a floating stick, but a short tap still picks up a dish.
 const joy=root.querySelector('.pad3d');
 let origin=null;
 function resetStick(){
  origin=null;stick.x=stick.y=0;
  joy.firstChild.style.transform='';joy.style.translate=''
 }
 function steer(e){
  const x=e.clientX-origin.x,y=e.clientY-origin.y,d=Math.hypot(x,y);
  if(d<8&&!origin.moved)return;
  origin.moved=true;
  const radius=Math.max(origin.radius,d);
  stick.x=x/radius;stick.y=y/radius;
  joy.firstChild.style.transform='translate('+stick.x*65+'%,'+stick.y*65+'%)'
 }
 for(const el of [canvas,joy]){
  on(el,'pointerdown',e=>{
   const r=canvas.getBoundingClientRect();
   if(el===joy||e.clientX-r.left<r.width/3){
    if(origin)return;
    const b=joy.getBoundingClientRect(),x=el===joy?b.left+b.width/2:e.clientX,y=el===joy?b.top+b.height/2:e.clientY;
    origin={id:e.pointerId,x,y,radius:Math.max(1,b.width*.36),moved:el===joy};
    joy.style.translate=(x-b.left-b.width/2)+'px '+(y-b.top-b.height/2)+'px';
    steer(e)
   }else{
    if(drag)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitchAngle}
   }
   el.setPointerCapture(e.pointerId)
  });
  on(el,'pointermove',e=>{
   if(e.pointerId===origin?.id)return steer(e);
   if(e.pointerId!==drag?.id)return;
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
   yaw=drag.yaw-(e.clientX-drag.x)*.006;
   pitchAngle=clamp(drag.pitchAngle+(e.clientY-drag.y)*.005,-.35,1.42)
  });
  on(el,'pointerup',e=>{
   if(e.pointerId===origin?.id){
    steer(e);const pickItem=!origin.moved;
    resetStick();if(pickItem)tap(target(e))
   }else if(e.pointerId===drag?.id){
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)tap(target(e));
    drag=null
   }
  });
  for(const event of ['pointercancel','lostpointercapture'])on(el,event,e=>{
   if(e.pointerId===origin?.id)resetStick();
   if(e.pointerId===drag?.id)drag=null
  })
 }
 on(window,'orientationchange',()=>{drag=null;resetStick()});
 on(window,'keydown',e=>{if(!document.querySelector('dialog[open]')){keys.add(e.code);if(e.code==='KeyE'&&!e.repeat)tap(pick())}});
 on(window,'keyup',e=>keys.delete(e.code));on(window,'blur',()=>{keys.clear();drag=null;resetStick()});
 function free(x,z,state){
  if(Math.abs(x)>5.38||Math.abs(z)>4.76)return false;
  for(const a of [-.16,.16])for(const b of [-.16,.16])if(state.layout[cell(x+a,z+b)]!=='.')return false;
  return true
 }
 function loop(ts){
  frame=requestAnimationFrame(loop);
  if(document.hidden||document.querySelector('dialog[open]')){keys.clear();drag=null;if(origin)resetStick();return}
  if(ts-last<(renderer.cpu?45:economy?30:0))return;
  const cw=canvas.clientWidth,ch=canvas.clientHeight;
  if(!cw||!ch)return;
  dt=Math.min(.075,(ts-last)/1000);last=ts;
  const r=read(),{players,state}=r;now=r.now;
  if(cw!==width||ch!==heightPx){
   width=cw;heightPx=ch;
   cam.aspect=width/heightPx;cam.fov=cam.aspect<1?76:63;cam.updateProjectionMatrix();
  }
  size(cw,ch,economy?dt/2:dt);
  const key=k=>Number(keys.has(k));
  yaw+=(key('ArrowLeft')-key('ArrowRight'))*dt*2;
  pitchAngle=clamp(pitchAngle+dt*(key('ArrowDown')-key('ArrowUp')),-.35,1.42);
  const f=key('KeyW')-key('KeyS')-stick.y,u=key('KeyD')-key('KeyA')+stick.x;
  const speed=2.55*dt/Math.max(1,Math.hypot(f,u)),sin=Math.sin(yaw),cos=Math.cos(yaw);
  const x=at.x+(cos*u-sin*f)*speed,z=at.z-(sin*u+cos*f)*speed;
  if(!free(at.x,at.z,state)){at.x=0;at.z=.625}
  if(free(x,at.z,state))at.x=x;
  if(free(at.x,z,state))at.z=z;
  const current=p=>p&&now>=p.at&&now-p.at<actionDuration?p:null;
  const selfPose=current(r.pose);
  outside=third||!!selfPose;
  if(!outside)heading=yaw;
  else if(selfPose)heading=yaw+Math.PI;
  else if(Math.hypot(f,u)>.08){
   const delta=yaw+Math.atan2(-u,f)-heading;
   heading+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*16))
  }
  at.yaw=heading%(Math.PI*2);walk+=dt*8;
  const sway=Math.min(1,Math.hypot(f,u))*Math.sin(walk);
  const eye=kitchenCamera(at,yaw,pitchAngle,outside);
  cam.position.set(eye.x,eye.y+(outside?0:sway*.018),eye.z);
  cam.rotation.set(-eye.angle,yaw,0,'YXZ');cam.updateMatrixWorld();
  const style=wornHands(user),keyStyle=style.join();
  if(worn!==keyStyle){
   worn=keyStyle;arms.forEach(drop);arms.length=0;
   for(const side of [-1,1])arms.push(hand(side,user.look,user.hero,style));
   gesture.add(...arms)
  }
  for(const p of players){
   if(p.id===own&&!outside&&!actors.has(own))continue;
   let a=actors.get(p.id);
   const indices=p.id===own?style:handIndices(p.handStyle),outfit=indices.join();
   if(!a||a.name!==p.name||a.outfit!==outfit||a.appearance!==p.look.join()){
    if(a){a.mood?.remove();drop(a.model.a)}
    const palette=indices.map((n,i)=>handCatalog(p.hero)[i][n].color);
    const model=S.chef(scene,p.hero,p.look,p.id===own?'':p.name,true,false,{indices,palette},'kitchen');
    model.a.position.set(p.x,0,p.z);model.a.rotation.y=p.yaw+Math.PI;
    model.a.scale.multiplyScalar(.81);a={name:p.name,model,outfit,appearance:p.look.join()};actors.set(p.id,a)
   }
   const body=a.model.a,local=p.id===own,q=local?at:p;
   const pose=local?selfPose:current(p.pose);
   if(!pose&&a.mood){a.mood.remove();a.mood=null}
   body.visible=!local||outside;
   if(!body.visible)continue;
   if(local){body.position.set(q.x,0,q.z);body.rotation.y=q.yaw+Math.PI}
   else followPose(body,q.x,q.z,q.yaw+Math.PI,dt);
   a.model.ride(body.position.x,body.position.z,body.rotation.y,dt,pose?0:body.position.distanceTo(cam.position),!!carried(state,p.id));
   a.model.animate?.(ts/1000);
   performGesture(a.model,pose?.kind,pose?now-pose.at:0);
   if(pose){
    if(!a.mood){a.mood=document.createElement('div');a.mood.className='kitchenMood';root.append(a.mood)}
    const el=a.mood;
    if(el.dataset.kind!==pose.kind){
     el.dataset.kind=pose.kind;
     el.innerHTML=pose.kind==='kiss'?'<svg viewBox="0 0 48 48"><path fill="#ff487d" stroke="#fff" stroke-width="3" d="M24 43C-18 14 13-6 24 11 36-6 66 14 24 43Z"/></svg>':sticker(pose.kind)
    }
    const pt=vec(body.position.x,body.scale.y*2.17,body.position.z).project(cam);
    el.hidden=pt.z>1||pt.z<-1;
    el.style.transform='translate('+((1+pt.x)*width*.5-24)+'px,'+((1-pt.y)*heightPx*.5-32)+'px)'
   }
  }
  for(const [id,a] of actors)if(!players.some(q=>q.id===id)){a.mood?.remove();drop(a.model.a);actors.delete(id)}
  const held=carried(state,own);
  gesture.visible=!outside;
  refresh(state);
  const o=pick();
  marker.visible=!!o;if(o)marker.position.set(o.x,o.y+.012,o.z);
  aim(o);
  const m=held&&models.get(held.id)?.g;
  grip+=((held?1:0)-grip)*Math.min(1,dt*12);
  const elapsed=(ts-start)/1000;
  if(elapsed>1.2)anim='';
  for(const [i,a] of arms.entries()){
   const side=i?1:-1,hold=!!m&&(i||held.kind!=='part'),s=Math.min(.85,cam.aspect*1.04);
   a.scale.setScalar(s);animateHand(a,hold?grip:.07,ts/1000);
   a.position.set(side*.229*Math.min(1,cam.aspect),-.175+.008*sway,-.377);
   if(hold){
    const scale=m.scale.x;
    const small=held.kind==='part'&&height(held)<.16;
    a.position.set(m.position.x+side*(radius(held)*scale+.049*s),m.position.y+height(held)*scale*.37-(small?.039*s:0),m.position.z+.104*s)
    if(pouring){
     const pivot=vec(0,height(held)*scale*.49,0).applyQuaternion(m.quaternion).add(m.position);
     a.position.copy(pivot).add(vec(.049*s,-radius(held)*scale-.047*s,.101*s))
    }
   }
   if(!i&&anim){
    a.position.set(-.058+.058*Math.cos(elapsed*17),-.119+.025*Math.sin(elapsed*17),-.38);
    animateHand(a,1,ts/1000)
   }
   a.rotation.z=hold&&pouring?-.46:0
  }
  for(const [name,g] of Object.entries(tool)){
   g.visible=anim===name;
   g.position.copy(arms[0].position).add(vec(.066,0,-.067));g.rotation.x=name==='spoon'?-1.25:-.46
  }
  pour.visible=!!(pouring&&o&&m&&!outside&&held.kind==='part'&&liquid(held.parts[0].id));
  if(pour.visible){
   const a=m.localToWorld(spoutOf(held.parts[0].id)),b=vec(o.x,o.y,o.z);
   pour.position.lerpVectors(a,b,.5);pour.scale.y=a.distanceTo(b);pour.quaternion.setFromUnitVectors(vec(0,1,0),b.sub(a).normalize());
   pour.material=S.mat(tint(held.parts[0].id))
  }
  const range=renderer.cpu||economy?2.35:user.graphics==='detail'?4.7:3.5;
  for(const rack of shelves){
   const cutoff=range+(rack.near.visible?.32:0);
   rack.near.visible=(rack.x-at.x)**2+(rack.z-at.z)**2<cutoff**2;
   rack.far.visible=!rack.near.visible
  }
  renderer.render(scene,cam)
 }
 frame=requestAnimationFrame(loop);
 return {at,pick,third:()=>third,toggle(){
   if(!third){heading=yaw+Math.PI;pitchAngle=.43}
   return third=!third
  },
  snapshot(){
   const visible=marker.visible;
   try{
    marker.visible=false;renderer.render(scene,cam);
    return canvas.toDataURL('image/png')
   }finally{marker.visible=visible}
  },pouring:v=>pouring=v,action:k=>{anim=k;start=performance.now()},
  stop(){ticketObserver.disconnect();events.abort();cancelAnimationFrame(frame);S.dispose(scene);renderer.dispose();renderer.forceContextLoss()}}
}

export {tint};
import {software} from './render.js?v=b749693653f9';
export function preview(canvas,o){
 const r=software(canvas,true,154000),scene=new T.Scene(),S=studio();
 const g=food(o);scene.add(g);g.rotation.y=-.44;
 const size=Math.max(radius(o)*1.13,height(o)*.72,.068);
 const cam=new T.OrthographicCamera(-size*1.18,size*1.18,size,-size,.01,20);
 cam.position.set(0,height(o)*.5+(o.kind==='cup'||o.kind==='part'&&height(o)>.2?1:4.2),3);
 cam.lookAt(0,height(o)*.5,0);
 canvas.dataset.previewWidth??=canvas.width;
 canvas.dataset.previewHeight??=canvas.height;
 r.setSize(+canvas.dataset.previewWidth,+canvas.dataset.previewHeight);r.render(scene,cam);
 S.dispose(scene);r.dispose()
}
const icons=new Map();
export function paintStock(canvas,id){
 if(!Object.hasOwn(ingredient,id))return;
 if(!icons.has(id)){
  const c=document.createElement('canvas');c.width=120;c.height=96;
  preview(c,{kind:'part',parts:[{id,amount:liquid(id)?650:40}]});
  icons.set(id,c)
 }
 canvas.getContext('2d').drawImage(icons.get(id),0,0,canvas.width,canvas.height)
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


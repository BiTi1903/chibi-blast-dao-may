import {roomArt,buildFurniture} from './restaurant-furniture.js?v=f5ec3b22d9bd';
import {kitchenCamera} from './kitchen-camera.js?v=f5ec3b22d9bd';
import {actionDuration,performGesture} from './kitchen-actions.js?v=f5ec3b22d9bd';
import {sticker} from './stickers.js?v=f5ec3b22d9bd';
import {handCatalog,wornHands,handIndices} from './hand-fashion.js?v=f5ec3b22d9bd';
import * as T from './three.module.min.js?v=f5ec3b22d9bd';
import {studio,group} from './models.js?v=f5ec3b22d9bd';
import {gameSurface,followPose,lowPower} from './render.js?v=f5ec3b22d9bd';
import {hand,animateHand,food,height,radius,liquid,tint,utensil,spoutOf} from './pantry-art.js?v=f5ec3b22d9bd';
import {center,facing,surface,cell,carried,ingredient,specials} from './pantry.js?v=f5ec3b22d9bd';
import {initialLook} from './player.js?v=f5ec3b22d9bd';

const mint=0x2f998d,gold=0xffbb38;
const vec=(...a)=>new T.Vector3(...a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

export function restaurant({root,user,read,aim,tap,head}){
 const canvas=root.querySelector('.panorama'),{renderer,size}=gameSurface(canvas,{budget:600000,minScale:.6}),S=studio({compact:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.055,26);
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
 const gesture=group(cam),tool={};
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
 let dt=0,now=0,activeUntil=0;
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
  if(!last||keys.size||drag||origin||anim||pouring)activeUntil=ts+1200;
  const r=read();
  const idle=ts>activeUntil&&user.graphics!=='detail'&&r.players.length===1;
  if(ts-last<(idle?64:renderer.cpu?45:economy?30:0))return;
  const cw=canvas.clientWidth,ch=canvas.clientHeight;
  if(!cw||!ch)return;
  dt=Math.min(.075,(ts-last)/1000);last=ts;
  const {players,state}=r;now=r.now;
  if(cw!==width||ch!==heightPx){
   width=cw;heightPx=ch;
   cam.aspect=width/heightPx;cam.fov=cam.aspect<1?76:63;cam.updateProjectionMatrix();
  }
  size(cw,ch,idle?0:economy?dt/2:dt);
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
  marker.visible=!!o;
  if(o){
   const target=o.obj;
   marker.position.set(target?.x??o.x,o.y+.012,target?.z??o.z);
   marker.scale.setScalar((target?Math.max(.065,radius(target)+.018):held?.085:.058)*(1+.05*Math.sin(ts*.007)))
  }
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
   a.rotation.z=hold&&pouring?-.46:hold?0:side*(.08+.025*sway+.015*Math.sin(ts*.003))
  }
  if((anim==='knife'||anim==='spoon')&&!tool[anim]){
   tool[anim]=utensil(anim);gesture.add(tool[anim])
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
  let loaded=false;
  for(const rack of shelves){
   const cutoff=range+(rack.near.visible?.32:0);
   const close=(rack.x-at.x)**2+(rack.z-at.z)**2<cutoff**2;
   if(close&&rack.load&&!loaded&&width){
    rack.load();rack.load=null;loaded=true
   }
   rack.near.visible=close&&!rack.load;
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
import {software} from './render.js?v=f5ec3b22d9bd';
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


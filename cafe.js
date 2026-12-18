import {arrangement,talk} from './service.js?v=island3d1';
import {counter} from './counter.js?v=island3d1';
import {hands} from './hands.js?v=island3d1';
import {rendererFor} from './render.js?v=island3d1';
import * as T from './three.module.min.js?v=island3d1';
import {studio,group,pi,oat,ivory,honey,navy,wood,brass,red,green,teaColors} from './models.js?v=island3d1';
import {buildShop} from './interior.js?v=island3d1';
import {places,route} from './shop.js?v=island3d1';
import {defaults as names} from './art.js?v=island3d1';
import {unpack} from './cafe-net.js?v=island3d1';

const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const lerp=(a,b,t)=>a+(b-a)*t;
const image=async src=>{const i=new Image();i.src=src;await i.decode();return i};
const P=(...a)=>new T.Vector3(...a);
export async function openShop({root,user,me,others,job,free=false,save,arrived,leave,change,interact,done,sale,notify,sound,active}){
 const canvas=root.querySelector('#shopView');
 const [coast,icons]=await Promise.all([image('art/coast.webp'),image('art/cook.webp'),document.fonts.load('18px Nunito')]);
 if(!active())return;
 const renderer=rendererFor(canvas);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.025,42);
 scene.background=new T.Color(0x9adffe);scene.add(cam);cam.rotation.order='YXZ';
 const sun=new T.DirectionalLight(0xffecd1,1.81);sun.position.set(5,9,5);
 const rim=new T.DirectionalLight(0xfff2de,.94);rim.position.set(-5,5,-3);
 scene.add(new T.HemisphereLight(0xfff9f1,0xffd1b4,1.96),sun,rim);
 const S=studio(),{box,cyl,shade,ring,ball,bar,batch,glow}=S;
 const {targets,flames}=buildShop(scene,S,coast,icons,[user.followName?user.heroNames?.[user.hero]||user.name:user.name,...others().map(o=>o.name)]);
 const guests=[],peers=new Map();
 if(!free)for(let i=0;i<4;i++){
  const c=S.chef(scene,i,[],names[i],true);c.a.position.set((i-1.5)*1.355,0,4.27);
  c.a.rotation.y=pi;c.a.scale.setScalar(1.075);guests.push(c)
 }
 const self={x:[0,-.7,.7,1.22][me()],z:1.951,yaw:0,pitch:-.098};
 const keys=new Set(),cursor=new T.Vector2(),ray=new T.Raycaster();
 const carried=group(cam),held=group(carried),arms=hands(S,carried,user);
 const bench=counter({root,job,station:()=>work,user,save,done,sale,notify,sound,coast});
 const highlight=group(scene);ring(highlight,0,0,0,.355,.021,glow(0xffb02c),true);
 ring(highlight,0,.001,0,.274,.011,glow(0xfff8b3),true);
 let frame=0,last=0,bob=0,stopped=false,path=null,work='',width=0,height=0,narrow=false,gesture=null,stick={x:0,y:0};
 let dirty=true,walking=false,justNow=0;
 const blocked=()=>!!document.querySelector('dialog[open]')||!active();
 const applySize=()=>{
  width=canvas.clientWidth;height=canvas.clientHeight;narrow=width<=760&&height>width;
  const pixelRatio=Math.min(window.devicePixelRatio||1,1.55,Math.sqrt(1500000/(width*height)));
  renderer.setPixelRatio(pixelRatio);renderer.setSize(width,height,false);
  cam.aspect=width/height;cam.updateProjectionMatrix();dirty=true
 };
 const control=new AbortController();
 const listen=(el,evt,f)=>el.addEventListener(evt,f,{signal:control.signal});
 listen(window,'resize',applySize);applySize();
 const sizes=new ResizeObserver(applySize);sizes.observe(canvas);
 const at=(x,z)=>({x:clamp(x,-3.73,3.73),z:clamp(z,-1.606,2.151)});
 function go(k){
  if(!places[k])return;
  const [,x,z,yaw]=places[k],distance=k==='serve'?1.28:1.32;
  const dest=at(x+Math.sin(yaw)*distance,z+Math.cos(yaw)*distance);
  keys.clear();unfocus(false);
  const dist=Math.hypot(dest.x-self.x,dest.z-self.z);
  path={...dest,k,yaw,pitch:-.27,travel:Math.min(.8,Math.max(.29,dist/6)),time:0,from:{...self}};
  root.dataset.moving=k;change(k);dirty=true
 }
 function unfocus(notify=true){
  path=null;delete root.dataset.moving;
  if(work){work='';bench.cancel();self.pitch=-.18;leave();refresh()}
  if(notify)change('');dirty=true
 }
 function nearest(){
  return Object.keys(places).sort((a,b)=>distance(a)-distance(b))[0]
 }
 function distance(k){
  const [,x,z]=places[k];return Math.hypot(x-self.x,z-self.z)
 }
 function pointerRay(e){
  const r=canvas.getBoundingClientRect();
  cursor.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
  ray.setFromCamera(cursor,cam);return ray.ray
 }
 function tap(e){
  const r=pointerRay(e),hits=[];
  for(const [k,[,x,z,yaw]] of Object.entries(places)){
   const point=r.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(P(Math.sin(yaw),0,Math.cos(yaw)),P(x,0,z)),P());
   if(!point||point.y<.08||point.y>2.7)continue;
   const du=Math.hypot(point.x-x,point.z-z);
   if(du<(k==='serve'?3.33:k==='milk'||k==='cold'?1.42:.797))hits.push([r.origin.distanceTo(point),k])
  }
  if(hits.length){interact(hits.sort((a,b)=>a[0]-b[0])[0][1]);return}
  const q=r.intersectPlane(new T.Plane(P(0,1,0),0),P());if(!q)return;
  const dest=at(q.x,q.z);path={...dest,k:'',yaw:self.yaw,pitch:self.pitch,time:0,travel:Math.max(.2,Math.hypot(dest.x-self.x,dest.z-self.z)/3.8),from:{...self}};
  dirty=true
 }
 listen(canvas,'pointerdown',e=>{
  if(blocked()||gesture)return;
  canvas.setPointerCapture(e.pointerId);
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:self.yaw,pitch:self.pitch,moved:false};
  if(work)bench.down(e)
 });
 listen(canvas,'pointermove',e=>{
  if(work&&!gesture){canvas.style.cursor=bench.hover(e)?'grab':'default';return}
  if(gesture?.id!==e.pointerId)return;
  if(work){if(!blocked())bench.move(e);return}
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(Math.hypot(dx,dy)<5&&!gesture.moved)return;
  if(path&&root.classList.contains('duelKitchen'))return;
  gesture.moved=true;if(path)unfocus();
  self.yaw=gesture.yaw-dx/Math.min(width*.33,318);self.pitch=clamp(gesture.pitch-dy/Math.min(height*.51,410),-1.21,.65);dirty=true
 });
 listen(canvas,'pointerup',e=>{
  if(gesture?.id!==e.pointerId)return;
  if(!blocked()){if(work)bench.up(e);else if(!gesture.moved)tap(e)}
  gesture=null
 });
 listen(canvas,'lostpointercapture',e=>{if(gesture?.id===e.pointerId){bench.cancel();gesture=null}});
 const joy=root.querySelector('#joy');let joyId=null;
 const setJoy=e=>{
  if(e.pointerId!==joyId||!joy.hasPointerCapture(e.pointerId))return;
  const r=joy.getBoundingClientRect(),dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2;
  const d=Math.max(r.width*.34,Math.hypot(dx,dy));
  stick={x:dx/d,y:dy/d};joy.firstElementChild.style.transform='translate('+stick.x*67+'%,'+stick.y*67+'%)'
 };
 listen(joy,'pointerdown',e=>{if(joyId!==null)return;joyId=e.pointerId;joy.setPointerCapture(e.pointerId);setJoy(e)});listen(joy,'pointermove',setJoy);
 function clearStick(){joyId=null;stick={x:0,y:0};joy.firstElementChild.style.transform=''}
 listen(joy,'lostpointercapture',e=>{if(joyId===e.pointerId)clearStick()});
 listen(window,'orientationchange',()=>{clearStick();gesture=null;bench.cancel()});
 listen(window,'keydown',e=>{
  if(root.classList.contains('duelKitchen')||blocked()||['INPUT','TEXTAREA'].includes(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='KeyE'&&!e.repeat){if(!work)interact(distance(nearest())<1.94?nearest():route(job())[0]||'flour');return}
  if(e.code==='KeyQ'&&!e.repeat){if(work||path)unfocus();else {self.yaw+=pi;dirty=true}return}
  if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
   e.preventDefault();if(work||path)unfocus();keys.add(e.code)
  }
 });
 listen(window,'keyup',e=>keys.delete(e.code));listen(window,'blur',()=>{keys.clear();clearStick();gesture=null;bench.cancel()});
 function refresh(){
  dirty=true;gesture=null;canvas.style.cursor='';
  bench.refresh();S.clear(held);
  const j=job(),step=j?.step,d=j?.d;
  const filled=j&&(step!=='stock'&&step!=='cup'||j.items.length);
  held.visible=!!filled;
  if(filled){
   box(held,0,-.059,0,.87,.066,.626,wood,.025);box(held,0,-.02,0,.835,.019,.589,honey);
   if(['decorate','bake','ready','finish'].includes(step)){
    const m=S.meal(held,d,step==='ready',false,j.style);m.scale.setScalar(.671)
   }else if(j.kind==='tea'){
    const g=S.cup(held,-.095,0,0,1.22);
    if(!['cup','water'].includes(step))cyl(g,0,.302,0,.114,.01,teaColors[d.flavor]||0xb66636);
    if(d.flavor)S.bottle(held,.178,0,-.025,.36,teaColors[d.flavor])
   }else if(step==='stock'){
    j.items.forEach((item,i)=>{
     if(item==='water'){S.bottle(held,-.272+i*.18,0,0,.411,0x72cfec);return}
     cyl(held,-.272+i*.18,.099,0,.081,.198,ivory);cyl(held,-.272+i*.18,.208,0,.086,.034,({flour:red,salt:green,yeast:honey})[item])
    })
   }else{
    ball(held,0,.063,0,.253,.069,.219,0xffe4a7);
    if(d.sauce)S.bottle(held,.258,0,-.06,.31,red)
   }
   batch(held)
  }
 }
 const furniture=group(scene);
 let decorKey='';
 function refurnish(plan){
  if(decorKey===plan.join())return;
  decorKey=plan.join();S.clear(furniture);
  plan.forEach((type,i)=>{
   if(!type)return;
   const x=(i%6-2.5)*.975,z=Math.floor(i/6)*.84-.31,g=group(furniture,x,0,z);
   shade(g,0,.005,0,.58,.45);
   if(type===6){S.plant(g,0,0,0,1.15,ivory);return}
   if(type===1){
    cyl(g,0,.078,0,.24,.05,green);cyl(g,0,.41,0,.062,.72,green);
    cyl(g,0,.768,0,.42,.1,wood);cyl(g,0,.839,0,.426,.048,honey);
    ring(g,0,.861,0,.392,.011,brass,true);
    S.plant(g,0,.867,-.12,.373,ivory);
    cyl(g,.21,.875,.117,.124,.019,ivory);
    S.cup(g,.21,.891,.117,.52);return
   }
   g.rotation.y=[0,0,pi/2,-pi/2,pi,0][type];
   const seat=x<0?0xe26245:0x248e83;
   for(const u of [-1,1])for(const v of [-1,1])bar(g,[.192*u,0,.192*v],[.148*u,.433,.148*v],.033,wood);
   cyl(g,0,.433,0,.3,.098,wood);
   cyl(g,0,.507,0,.282,.068,seat);
   box(g,0,.713,-.245,.472,.43,.101,seat,.044);
   box(g,0,.891,-.248,.49,.078,.138,honey,.034)
  });batch(furniture);dirty=true
 }
 function sync(){
  if(stopped)return;
  const friends=others();refurnish(friends.find(p=>p.id===0)?.cafe.layout||user.layout||arrangement);
  for(const [id,a] of peers)if(!friends.some(p=>p.id===id)){
   S.clear(a.root);a.root.removeFromParent();peers.delete(id);dirty=true
  }
  for(const p of friends){
   const {cafe:c}=p,line=c.say&&(c.say.to===4||c.say.to===me())?talk[c.say.line]:'',key=[p.name,p.hero,...p.look,line].join();
   const last=peers.get(p.id);
   if(last?.key!==key){
    if(last){S.clear(last.root);last.root.removeFromParent()}
    const root=group(scene,c.x/100-5,0,c.y/50-14.6);
    const look=p.look.slice();
    if(line){
     const reaction=({3:[4,5],4:[7,0],5:[6,4],8:[2,1],9:[6,4],11:[2,9]})[c.say.line]||[6,2];
     look[37]=reaction[0];look[38]=reaction[1];look[40]=0
    }
    const chef=S.chef(root,p.hero,look),badge=group(root,0,2.077,0);
    S.label(badge,0,0,0,1.35,.281,p.name,'#ffffff','#036661');
    if(line){
     S.label(badge,0,.32,0,2.45,.3,line,'#502b22','#fff5bd');
     const k=[4,5,9,11].includes(c.say.line)?'heart':'goldstar';
     for(const u of [-1,1])S.flat(badge,.73*u,-.184,0,.27,.27,S.icon(k))
    }
    const table=group(chef.a,0,.945,.514);
    peers.set(p.id,{root,key,chef,table,badge});dirty=true
   }
   const q=peers.get(p.id);q.goal={x:c.x/100-5,z:c.y/50-14.6,yaw:(c.yaw||0)*pi/180};
   if(q.hash!==c.dish+c.stage){
    S.clear(q.table);
    const d=unpack(c.dish);if(d)S.meal(q.table,d,c.stage==='done').scale.setScalar(.61);
    q.hash=c.dish+c.stage;dirty=true
   }
  }
 }
 const ticker=setInterval(sync,280);sync();
 function tick(t){
  if(stopped)return;frame=requestAnimationFrame(tick);
  const dt=Math.min(.22,(t-last)/1000||.016);last=t;
  walking=false;
  if(!blocked()){
   if(path){
    const a=path.from,f=Math.min(1,(path.time+=dt)/path.travel),k=f*f*(3-2*f);
    self.x=lerp(a.x,path.x,k);self.z=lerp(a.z,path.z,k);
    self.yaw=a.yaw+angle(path.yaw-a.yaw)*k;self.pitch=lerp(a.pitch,path.pitch,k);
    walking=true;
    if(f>=1){work=path.k;path=null;delete root.dataset.moving;if(work){arrived(work);refresh()}else change('')}
   }
   const k=n=>+keys.has(n);
   const forward=k('KeyW')-k('KeyS')+k('ArrowUp')-k('ArrowDown')-stick.y;
   const side=k('KeyD')-k('KeyA')+stick.x,turn=k('ArrowLeft')-k('ArrowRight');
   if(forward||side||turn){
    if(path||work)unfocus();
    self.yaw+=turn*dt*2.31;
    const v=dt*3.16/Math.max(1,Math.hypot(side,forward));
    Object.assign(self,at(self.x+(Math.cos(self.yaw)*side-Math.sin(self.yaw)*forward)*v,self.z-(Math.cos(self.yaw)*forward+Math.sin(self.yaw)*side)*v));
    walking=true
   }
  }else keys.clear();
  if(work){bench.frame(renderer,t,dt,blocked());return}
  const a=route(job())[0];
  const fac=Math.min(1,dt*11.4);
  if(!dirty&&!gesture&&!walking&&t-justNow<(peers.size?42:110))return;
  justNow=t;dirty=false;
  const pos=P(self.x,1.696,self.z),pitch=self.pitch;
  if(walking)bob+=dt*12;
  cam.position.copy(pos);if(walking)cam.position.y+=Math.sin(bob)*.027;
  cam.rotation.set(pitch,self.yaw,0,'YXZ');
  cam.fov=narrow?91:Math.max(72,Math.min(86,2*Math.atan(1.29*height/width)*180/pi));
  cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
  const carry=held.visible;
  carried.position.set(0,(narrow?-.355:-.269)+(walking?Math.cos(bob)*.012:0),narrow?-.91:-.718);
  carried.rotation.set(.226,0,0);carried.scale.setScalar(narrow?.684:.64);
  for(let i=0;i<2;i++){
   const u=i?1:-1;
   arms.pose(i,u*(carry?.427:narrow?.463:.696),carry?-.054:-.123,.096+(carry?0:Math.cos(bob)*u*.024),[u*(narrow?.601:.88),-.453,.622],1.19,carry?.94:.36,carry?.87:.45)
  }
  for(let i=0;i<flames.length;i++)flames[i].scale.y=.76+.44*Math.sin(t*.016+i*2.9);
  guests.forEach((g,i)=>{
   g.a.position.x=(1.5-i)*1.355;
   g.a.position.z=4.36;
   g.top.rotation.z=Math.sin(t*.00134+i*3)*.072;g.top.rotation.y=Math.sin(t*.00127+i*1.6)*.21});
  for(const q of peers.values()){
   const u=q.goal;if(!u)continue;
   const d=Math.hypot(u.x-q.root.position.x,u.z-q.root.position.z);
   const step=d>.081?Math.sin(t*.012)*.42:0;
   q.root.position.lerp(P(u.x,0,u.z),fac);
   q.chef.a.rotation.y+=angle(u.yaw+pi-q.chef.a.rotation.y)*fac;
   q.badge.lookAt(cam.position);q.chef.move(d>.081?step:null,q.table.children.length>0);
   const dist=q.root.position.distanceTo(cam.position);
   q.root.visible=dist>1.84
  }
  if(a){
   const [,x,z,yaw]=places[a];highlight.position.set(x+Math.sin(yaw)*1.055,.019,z+Math.cos(yaw)*1.055);
   highlight.scale.setScalar(.91+Math.sin(t*.005)*.09)
  }
  highlight.visible=!!a;
  renderer.render(scene,cam)
 }
 refresh();frame=requestAnimationFrame(tick);
 return {go,unfocus,refresh,self,held:bench.held,
  stop(){stopped=true;sizes.disconnect();control.abort();cancelAnimationFrame(frame);clearInterval(ticker);bench.dispose();S.dispose(scene);renderer.dispose();renderer.forceContextLoss()}
 }
}

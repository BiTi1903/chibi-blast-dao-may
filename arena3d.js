// The camera, chibis, cover and impacts all share play.js's X/Z simulation.
// Planar coordinates use 28 game units per metre. Heights are in metres.
import * as T from './three.module.min.js?v=3f74c932025c';
import {studio, group} from './models.js?v=3f74c932025c';
import {gameSurface,lowPower} from './render.js?v=3f74c932025c';
import {initialLook} from './player.js?v=3f74c932025c';
import {lookFor, skinOf} from './closet.js?v=3f74c932025c';

export const unit=1/28,shotY=1.63;
export const coverHeight=index=>2.28+(index%3)*.21;
const pi=Math.PI;
const cream=0xfff5d8, navy=0x183259, gold=0xffbc30, cyan=0x5bffff;
const themes=[
 // zenith, haze, ground, cover, alternating cover, railing, distant islands
 ['#148aff','#b9f4ff','#f3d3a0',0x0baed7,0xff7153,0x1374a2,0x4abda4],
 ['#0471cd','#ffebca','#a6c5d1',0x2a82cc,0xf29d34,0x294671,0x4085a2],
 ['#159fd1','#ecfff5','#9ee095',0x1ca790,0xf7724d,0x339179,0x57b981],
 ['#9575ee','#ffe0db','#ffcfdb',0xea7196,0x9661d0,0x983e75,0xbc83be],
 ['#257adc','#cef8ff','#c8ebff',0x657ee8,0x20c5dd,0x3e88c7,0x88bcf2],
 ['#c861eb','#ffd5f9','#e0cbff',0xeb519c,0x21b9cf,0x903b89,0xb279e7],
 ['#0d1445','#837ccf','#555691',0x3b61bc,0xae4ace,0x242459,0x373475],
 ['#ed7f54','#fff2ac','#ffda86',0x0fa594,0xe26937,0xba5933,0xdb7f49]
];

// Bake contact shadows into the floor once so phones don't render a second
// shadow pass, and the software fallback sees exactly the same cover.
function court(S,scene,palette,W,H,blocks){
 const floor=S.tex('court',1320,760,(g,w,h)=>{
  g.scale(w/W,h/H);
  g.fillStyle=palette[2];g.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=66)for(let x=0;x<W;x+=66){
   g.fillStyle=(x+y)%132?'#fff1':'#29194409';g.fillRect(x,y,66,66);
   g.strokeStyle='#fff3';g.lineWidth=1.2;g.strokeRect(x+1,y+1,64,64)
  }
  for(let i=0;i<2200;i++){
   g.fillStyle=i%2?'#fff4':'#49366012';
   g.fillRect(i*83.7%W,i*i*.53%H,2+i%5,1+i%2)
  }
  g.strokeStyle='#fffce492';g.lineWidth=4;g.beginPath();g.roundRect(45,52,W-90,H-98,65);g.stroke();
  g.beginPath();g.arc(W/2,H/2,113,0,2*pi);g.stroke();
  g.setLineDash([12,12]);g.beginPath();g.moveTo(W/2,52);g.lineTo(W/2,H-46);g.stroke();g.setLineDash([]);
  for(const [x,y,w,h] of blocks){
   g.fillStyle='#37244424';g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);
   g.lineTo(x+w+35,y+20);g.lineTo(x+w+35,y+h+20);g.lineTo(x+35,y+h+20);
   g.lineTo(x,y+h);g.closePath();g.fill();
   g.shadowColor='#2b23497a';g.shadowBlur=20;g.fillRect(x,y,w,h);g.shadowBlur=0
  }
 });
 S.flat(scene,W*unit/2,0,H*unit/2,W*unit,H*unit,floor,true)
}

function cover(S,scene,i,blocks,palette,W,H){
 const {box,cyl,batch}=S,solid=group(scene);
 const edge=palette[5],stripe=i===6?cyan:cream;
 // Rails line up with the projectile collision planes.
 const fw=(W-36)*unit,fh=(H-46)*unit;
 for(const side of [-1,1]){
  for(const cross of [false,true]){
   const fence=group(solid,W*unit/2+(cross?side*(fw/2+.13):0),0,(H/2+1)*unit+(cross?0:side*(fh/2+.13)));
   if(cross)fence.rotation.y=pi/2;
   const width=cross?fh:fw;
   box(fence,0,.46,0,width+.5,.92,.26,edge);
   box(fence,0,.91,0,width+.5,.12,.36,stripe);
   box(fence,0,.27,0,width+.5,.06,.3,palette[3]);
   for(let n=0;n<=10;n++){
    const x=(n/10-.5)*width;
    box(fence,x,.57,0,.34,1.14,.42,edge);
    box(fence,x,1.14,0,.39,.16,.46,gold)
   }
  }
 }
 const logo=S.tex('badge',128,128,g=>{
  g.fillStyle='#192f58';g.beginPath();g.arc(64,64,63,0,pi*2);g.fill();
  g.lineWidth=5;g.strokeStyle='#fff7df';g.stroke();g.fillStyle='#ffcf38';g.beginPath();
  for(let k=0;k<10;k++){
   const a=k*pi/5,r=k%2?23:50;g.lineTo(64+r*Math.sin(a),65-r*Math.cos(a))
  }
  g.fill()
 });
 blocks.forEach(([x,y,bw,bh],index)=>{
  const w=bw*unit,d=bh*unit,h=coverHeight(index);
  const crate=group(solid,(x+bw/2)*unit,0,(y+bh/2)*unit);
  const tint=palette[3+index%2],dark=new T.Color(tint).multiplyScalar(.48);
  box(crate,0,h/2,0,w,h,d,tint,.12);
  box(crate,0,.14,0,w+.07,.28,d+.07,dark,.05);
  box(crate,0,h-.11,0,w+.06,.15,d+.06,dark);
  box(crate,0,h+.06,0,w+.1,.22,d+.1,stripe,.08);
  for(let k=0;k<4;k++){
   const length=k%2?d:w,depth=k%2?w:d;
   const side=group(crate);side.rotation.y=k*pi/2;
   for(const sign of [-1,1]){
    box(side,sign*(length/2-.2),h/2,depth/2,.15,h-.3,.07,dark);
    for(const y of [.43,h-.43])cyl(side,sign*(length/2-.2),y,depth/2+.04,.061,.07,stripe,.061,6).rotation.x=pi/2;
    for(let rib=.85;rib<length/2-.43;rib+=.46)box(side,sign*rib,h*.51,depth/2,.13,h*.57,.054,dark)
   }
   S.flat(side,0,h*.51,depth/2+.012,1.04,1.04,logo)
  }
  batch(crate)
 });
 batch(solid)
}

function panorama(S,scene,camera,i,palette,W,H,animate){
 const {box,ball,cyl,bar,batch}=S;
 const night=i===6,sky=S.tex('sky',8,512,g=>{
  const grad=g.createLinearGradient(0,0,0,255);
  grad.addColorStop(0,palette[0]);grad.addColorStop(.94,palette[1]);
  g.fillStyle=grad;g.fillRect(0,0,8,512)
 });
 const backdrop=S.flat(camera,0,0,-96,1,1,sky);
 backdrop.material.fog=false;
 const world=group(scene,W*unit/2,0,H*unit/2);
 const sea=i===7?0xf2b973:night?0x323784:0x33cde2;
 box(world,0,-.56,0,146,.52,146,sea);
 // Small folded diamond fronds have a readable crest and tapered tip at
 // horizon scale. Each uses eight triangles and joins the sector batch.
 const frond=new T.BufferGeometry();
 frond.setAttribute('position',new T.Float32BufferAttribute([
  0,0,0, 1.24,.22,-.47, 2.92,-.32,0, 1.24,.22,.47,
  1.2,.48,0, 1.2,.08,0
 ],3));
 frond.setIndex([4,1,0,4,2,1,4,3,2,4,0,3,5,0,1,5,1,2,5,2,3,5,3,0]);
 frond.computeVertexNormals();frond.shared=true;
 function palm(parent,x,y,z){
  const tree=group(parent,x,y,z);
  cyl(tree,0,2.8,0,.18,5.6,0xb16c43,.35,8).rotation.z=.1;
  for(let k=0;k<8;k++){
   const leaf=group(tree,-.28,5.6,0);leaf.rotation.y=k*pi/4;
   const color=[0x38b966,0x1b9f75,0x86d845][k%3];
   S.mesh(leaf,frond,color,0,0,0).rotation.z=k%2*.26;
   if(k%3===0)ball(leaf,.33,-.14,0,.31,.36,.29,0x945039,7)
  }
 }
 function tower(tree){
  cyl(tree,0,3.5,0,.87,7,cream,1.4,12);
  for(const y of [1,3,5])cyl(tree,0,y,0,1.4-(y+.42)*.075,.96,0xe45753,1.41-(y-.5)*.075,12);
  cyl(tree,0,7,0,1.16,.21,navy);cyl(tree,0,7.52,0,.71,1,gold);
  cyl(tree,0,8.4,0,.01,.83,0xe45753,1.1,8);
  if(i===2){
   const rotor=group(scene);tree.getWorldPosition(rotor.position);rotor.position.y+=6.23;
   rotor.rotation.y=tree.rotation.y;rotor.translateZ(1.5);
   const hub=group(rotor);
   for(let k=0;k<4;k++){
    const fin=group(hub);fin.rotation.z=pi*k/2;
    box(fin,0,1.69,0,.33,3.6,.12,cream);box(fin,0,3,0,.39,.5,.14,0xea634e)
   }
   ball(hub,0,0,.08,.42,.42,.42,gold);batch(hub);
   animate.push(t=>hub.rotation.z=t*.65)
  }
 }
 const sectors=Array.from({length:5},()=>group(world));
 for(let j=0;j<20;j++){
  const sector=sectors[Math.floor(j/4)];
  const t=j*pi/10,cs=Math.cos(t),sn=Math.sin(t);
  const hill=group(sector,48*cs,-3,42*sn);
  ball(hill,0,0,0,10,5+(j*7)%9,9,palette[6],9);
  const cloud=group(sector,39*cs,10+j%4*3,37*sn);
  cloud.rotation.y=-t;
  for(let k=-1;k<=1;k++){
   if(night){
    const star=group(cloud,0,k*2,3.7*k);
    box(star,0,0,0,.1,.9,.09,cream);box(star,0,0,0,.1,.1,.7,cream)
   }else ball(cloud,0,0,k*2.1,2.7,k?1.21:2.04,2.34,0xffffff,9)
  }
  const isle=group(sector,31*cs,0,21*sn);
  isle.rotation.y=Math.atan2(-cs,-sn);
  ball(isle,0,-.6,0,5.2,1.58,4,i===4?cream:palette[6],9);
  const prop=group(isle,0,.55,0);prop.scale.setScalar(.78+j%3*.18);
  if(i<=2&&j%5===0)tower(prop);
  else if(i===4){
   for(let k=-1;k<=1;k++)cyl(prop,k*1.42,1,0,.01,10-4*Math.abs(k),k?0x73ddff:0xe3fbff,1.7,5).rotation.z=-k*.34
  }else if(i===5){
   cyl(prop,0,2,0,.15,4,cream);
   for(let k=0;k<3;k++)ball(prop,0,4,k*.36,1.74-k*.46,1.74-k*.46,.58,[palette[3+j%2],cream,gold][k])
  }else if(i===3||i===2){
   cyl(prop,0,2,0,.22,4,0x78434e,.43,7);
   for(let k=-1;k<=1;k++)ball(prop,k*1.66,4.7-k*k,0,2.1,2.13,2.1,i===3?(k?0xfe8aa6:0xffc9da):(k?0x43ba68:0x87df54),9)
  }else if(night||i===1){
   for(let k=-1;k<=1;k++){
    const y=3+(j+k+1)%4*1.92;
    box(prop,k*2.2,y/2,0,2,y,2,k?palette[5]:palette[3]);
    for(let row=1;row<y;row++)box(prop,k*2.2,row,1.02,1.7,.28,.1,night&&row%2===0?cyan:gold)
   }
  }else palm(prop,0,0,0)
 }
 sectors.forEach(batch);frond.dispose();
 if(!night)for(let k=0;k<8;k++){
  const t=k*pi/4+.26,boat=group(world,Math.cos(t)*27,.05,Math.sin(t)*17);
  boat.rotation.y=-t;box(boat,0,.23,0,1,.52,3.3,cream,.17);
  bar(boat,[0,.36,0],[0,3.39,0],.046,navy);
  const sail=cyl(boat,0,2,0,.05,2.61,k%2?gold:0xff5150,1.16,4);sail.scale.x*=.28
 }
 batch(world);
 return backdrop
}

// Local view model is small enough to stay inside the player's collision
// radius. Both hands, power cell and sight move together under recoil.
function blaster(S,parent,hero,skin,mods={}){
 const {box,ball,bar,cyl,ring,glow}=S;
 const cfg={scope:true,muzzle:true,laser:true,charm:true,...mods};
 const gun=group(parent),body=group(gun),color=[0xfa4683,0x2172dd,0x8656f2,0x18b580][hero];
 const tube=(z,r,length,c)=>{const b=cyl(body,0,0,z,r,length,c,r,20);b.rotation.x=pi/2};
 tube(-.28,.091,.44,navy);tube(-.53,.106,.1,gold);tube(-.465,.11,.035,navy);
 box(body,0,0,-.1,.23,.215,.56,color,.047);
 box(body,0,-.054,-.1,.221,.142,.594,navy,.04);
 for(const side of [-1,1]){
  box(body,.115*side,.018,-.09,.024,.095,.44,cream,.011);
  for(let j=0;j<3;j++)box(body,.128*side,.02,-.09+j*.065,.02,.072,.033,color).rotation.x=.33
 }
 if(cfg.scope){
  box(body,0,.119,-.156,.132,.048,.24,navy,.016);
  ring(body,0,.196,-.168,.066,.016,gold);
  ring(body,0,.196,-.156,.054,.006,glow(cyan));
  ring(body,0,.196,-.22,.058,.012,navy);
  box(body,0,.196,-.162,.017,.017,.017,glow(0xff4258));
  bar(body,[-.056,.196,-.162],[.056,.196,-.162],.003,glow(cyan));
  bar(body,[0,.145,-.162],[0,.245,-.162],.003,glow(cyan))
 }else{
  box(body,0,.115,-.156,.09,.036,.16,navy,.012);
  box(body,0,.142,-.16,.018,.018,.018,glow(0xff4848))
 }
 if(cfg.muzzle){
  tube(-.66,.078,.22,navy);
  tube(-.75,.088,.055,gold);
  ring(body,0,0,-.62,.083,.011,glow(cyan));
  ring(body,0,0,-.7,.083,.011,glow(0xffd95c))
 }
 if(cfg.laser){
  box(body,.136,-.025,-.34,.048,.048,.18,navy,.012);
  ball(body,.136,-.025,-.435,.018,.018,.018,glow(0xff3858),10);
  const beam=cyl(body,.136,-.025,-2.1,.0045,3.3,glow(0xff4769),.0045,8);
  beam.rotation.x=pi/2;beam.material=new T.MeshBasicMaterial({color:0xff4769,transparent:true,opacity:.34,depthWrite:false})
 }
 ring(body,0,.011,.198,.078,.02,cream);
 ball(body,0,.01,.199,.069,.069,.037,navy);
 ball(body,0,.01,.224,.057,.057,.026,glow(cyan));
 for(let j=0;j<3;j++)box(body,0,.013,.252,.009,.057,.008,navy).rotation.z=(j-1)*pi/3;
 box(body,0,-.168,.078,.125,.19,.12,navy,.022);
 for(const side of [-1,1]){
  const hand=group(body,side*.058,-.148,side>0?.097:-.31);
  bar(hand,[0,-.018,0],[side*.27,-.52,.38],.079,color);
  bar(hand,[0,-.018,0],[side*.07,-.109,.091],.089,cream);
  ball(hand,0,0,0,.087,.088,.099,skin);
  ball(hand,-.066*side,.02,.063,.062,.039,.041,skin);
  for(let j=0;j<3;j++)ball(hand,side*.032,.032,.046-j*.046,.048,.052,.027,skin)
 }
 S.batch(body);S.batch(body,true);
 let charm=null;
 if(cfg.charm){
  charm=group(gun,-.135,-.045,-.24);
  bar(charm,[0,0,0],[0,-.082,0],.006,gold);
  S.jewel(charm,0,-.112,0,.042,hero===1?1:2,[],true)
 }
 const burst=group(gun,0,0,cfg.muzzle?-.82:-.62);
 for(let k=0;k<4;k++)ball(burst,0,0,0,.032,.235,.048,glow(k%2?0xffda46:0xfffce1),8).rotation.z=k*pi/4;
 ring(burst,0,0,.02,.12,.018,glow(cyan));
 return {gun,burst,charm}
}

function fighter(S,scene,p){
 const root=group(scene),look=p.look?.length?lookFor(p.hero%2,p.look):initialLook(p.hero%2);
 if(p.bot&&!p.look?.length){
  look[8]=[4,2,5,7][p.hero];look[22]=[1,2,5,3][p.hero];
  look[7]=[2,0,3,5][p.hero];look[19]=[2,1,3,0][p.hero]
 }
 look[38]=0;
 const actor=S.chef(root,p.hero,look,'',true,false,null,'arena');
 // Keep the eye line and health bar at a consistent playable height.
 actor.a.scale.multiplyScalar(1.31/actor.a.scale.y);
 const grip=group(root,-.29,1.07,.14),hand=group(grip,0,-.121,.48);
 S.box(hand,0,.015,.12,.24,.24,.89,navy,.055);
 S.box(hand,0,.06,.1,.25,.214,.75,p.hero%2?0x3097eb:0xff5f97,.04);
 S.box(hand,0,.048,.49,.27,.28,.13,gold,.045);
 S.ring(hand,0,.22,.18,.085,.02,gold);
 S.ring(hand,0,.22,.18,.066,.01,S.glow(cyan));
 S.ring(hand,0,.048,.58,.082,.015,S.glow(cyan));
 S.batch(hand);S.batch(hand,true);
 const shield=S.ring(root,0,.062,0,.74,.043,S.glow(cyan),true,24);
 const flash=S.ball(hand,0,.044,.66,.16,.16,.36,S.glow(0xffee73),8);
 let ammo=p.ammo,kick=0,turn=null,load=0;
 return (q,dt,t,viewer,inView=true)=>{
  root.visible=inView&&!q.dead&&Math.hypot(viewer.x-q.x,viewer.y-q.y)>24;
  if(!root.visible)return;
  root.position.set(q.x*unit,0,q.y*unit);
  const yaw=Math.atan2(q.aimX??q.dir,q.aimY||0);
  turn??=yaw;
  const delta=yaw-turn;
  turn+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*22));
  root.rotation.y=turn;
  const pos=root.position;
  const pose=actor.ride(pos.x,pos.z,turn,dt,Math.hypot(viewer.x-q.x,viewer.y-q.y)*unit,true,q.pitch||0);
  load+=((q.reload?1:0)-load)*(1-Math.exp(-dt*15));
  actor.limbs[1].rotation.set(-1.26-pose.pitch*.66+.46*load,.42,0,'YXZ');
  actor.limbs[3].rotation.set(-1.23-pose.pitch*.6+.35*load,-1.14,.16,'YXZ');
  grip.position.y=1.07+pose.rise;
  grip.rotation.set(-pose.pitch+load*.52-kick*.16,0,load*.55);
  if(ammo>q.ammo)kick=1;
  ammo=q.ammo;flash.visible=kick>.52;
  kick=Math.max(0,kick-dt*8);
  shield.visible=!!(q.inv||q.sprint||q.hurt);
  shield.material=S.glow(q.hurt?0xff5844:q.inv?cyan:gold)
 }
}

function medpack(S,scene){
 const pack=group(scene);
 S.box(pack,0,0,0,1,.87,.72,0x10ba83,.15);
 S.box(pack,0,.46,0,.47,.17,.19,cream,.047);
 for(const side of [-1,1]){
  S.box(pack,0,0,side*.368,.57,.17,.034,cream);
  S.box(pack,0,0,side*.368,.17,.57,.038,cream);
  S.box(pack,side*.5,0,0,.038,.17,.51,cream);
  S.box(pack,side*.5,0,0,.034,.54,.17,cream)
 }
 S.batch(pack);return pack
}

export function createArena3D(canvas,{arena,W,H,blocks,local,mods,cpu=false}){
 const S=studio({compact:true}),scene=new T.Scene(),palette=themes[arena];
 const camera=new T.PerspectiveCamera(67,1,.035,112);
 const {renderer,size}=gameSurface(canvas,{cpu,pixelLimit:135000,budget:850000,dpr:1.35,minScale:.65});
 const fighters=new Map(),bullets=[],particles=[],packs=[],animate=[];
 const projected=new T.Vector3(),clip=new T.Matrix4(),frustum=new T.Frustum();
 const bounds=new T.Sphere(new T.Vector3(),2.5),economy=lowPower();

 const night=arena===6;
 scene.add(camera);
 scene.background=new T.Color(palette[1]);
 scene.fog=new T.Fog(palette[1],17,72);
 const light=new T.DirectionalLight(night?0xe7cfff:0xfff1dd,2.15);
 light.position.set(-16,27,-10);
 const rim=new T.DirectionalLight(night?0x66c9ff:0xc2ecff,.85);
 rim.position.set(18,14,16);
 scene.add(light,rim,new T.HemisphereLight(night?0xbbbaff:0xf9fcff,night?0xec7cee:0xffe5f5,1.85));
 court(S,scene,palette,W,H,blocks);cover(S,scene,arena,blocks,palette,W,H);
 const sky=panorama(S,scene,camera,arena,palette,W,H,animate);
 const {gun,burst,charm}=blaster(S,camera,local.hero,skinOf(local.look),mods);
 const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let width,height,fov,recoil=0,lastAmmo=local.ammo,walk=0,pace=0;
 function resize(w,h,sprint,dt){
  size(w,h,dt);
  const a=w/h,angle=Math.min(94,Math.max(65,2*Math.atan(.9/a)*180/pi))+(sprint&&!reduce?5:0);
  if(width===w&&height===h&&fov===angle)return;
  width=w;height=h;fov=angle;
  camera.aspect=a;camera.fov=fov;camera.updateProjectionMatrix();
  const span=2*Math.tan(fov*pi/360);
  sky.scale.set(97*span*a,97*span,1)
 }
 function project(x,y,z){
  const v=projected.set(x,y,z).project(camera);
  if(v.z<-1||v.z>1||Math.abs(v.x)>1.2||Math.abs(v.y)>1.2)return null;
  return {x:(1+v.x)*width/2,y:(1-v.y)*height/2}
 }
 function sync({w,h,game,local,angle,pitch=0,dt,now,fx}){
  resize(w,h,local.sprint,dt);
  const t=now/1000;
  const x=local.x*unit,z=local.y*unit;
  pace+=((Math.min(1,Math.hypot(local.vx,local.vy)/215)||0)-pace)*(1-Math.exp(-dt*14));
  const speed=reduce?0:pace;
  walk+=dt*speed*11;
  const bob=Math.sin(walk)*speed*.024;
  camera.position.set(x,shotY+bob,z);
  if(local.ammo<lastAmmo)recoil=1;
  lastAmmo=local.ammo;
  camera.rotation.set(pitch,-pi/2-angle,0,'YXZ');
  const reload=local.reload?Math.sin(Math.min(pi,local.reload*2.65)):0;
  const portrait=Math.min(1,w/h);
  gun.visible=!local.dead;
  gun.position.set(.173*portrait+.014*Math.sin(walk*.5)*speed,-.149-(1-portrait)*.077+bob*.42-.046*reload,-.362+recoil*.042);
  gun.scale.setScalar(.41*(.6+.4*portrait));
  gun.rotation.set(.085+recoil*.15-reload*.16,.25*portrait,.06+reload*.76+Math.sin(walk*.5)*speed*.035);
  if(charm){
   charm.rotation.z=Math.sin(t*4.2+walk*.5)*(.12+speed*.2)+recoil*.35;
   charm.rotation.x=recoil*.42
  }
  burst.visible=recoil>.46;burst.rotation.z=t*9;
  recoil=Math.max(0,recoil-dt*7.5);
  camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const [id,show] of fighters)if(!game.p.some(p=>p.id===id))show({dead:true});
  for(const p of game.p){
   if(p===local)continue;
   bounds.center.set(p.x*unit,1,p.y*unit);
   const visible=!p.dead&&frustum.intersectsSphere(bounds);
   if(!fighters.has(p.id)){
    if(!visible)continue;
    fighters.set(p.id,fighter(S,scene,p))
   }
   fighters.get(p.id)(p,dt,t,local,visible)
  }
  for(let j=0;j<Math.max(packs.length,game.med.length);j++){
   const m=game.med[j];
   if(m)bounds.center.set(m.x*unit,.78,m.y*unit);
   if(!m||m.cd>0||!frustum.intersectsSphere(bounds)){
    if(packs[j])packs[j].visible=false;
    continue
   }
   const pack=packs[j]??=medpack(S,scene);pack.visible=true;
   pack.position.set(m.x*unit,.78+.12*Math.sin(t*3+j),m.y*unit);pack.rotation.y=t*1.9+j
  }
  for(let j=0;j<Math.max(bullets.length,game.b.length);j++){
   const b=game.b[j];
   if(b)bounds.center.set(b.x*unit,b.height??shotY,b.y*unit);
   if(!b||!frustum.intersectsSphere(bounds)){
    if(bullets[j])bullets[j].visible=false;
    continue
   }
   const bullet=bullets[j]??=group(scene);bullet.visible=true;
   if(!bullet.children.length){
    S.ball(bullet,0,0,0,.15,.15,.26,S.glow(0xfffbe0),10);
    S.ball(bullet,0,0,-.36,.095,.095,.55,S.glow(b.from===local.id?cyan:0xff621f),8)
   }
   bullet.children[1].material=S.glow(b.from===local.id?cyan:0xff621f);
   const by=b.height??shotY,vy=b.rise||0,vh=Math.max(1,Math.hypot(b.dx,b.dy)*unit);
   bullet.position.set(b.x*unit,by,b.y*unit);
   bullet.rotation.set(-Math.atan2(vy,vh),Math.atan2(b.dx,b.dy),0,'YXZ')
  }
  const count=Math.min(fx.length,reduce?4:renderer.cpu||economy?10:24);
  for(let j=0;j<Math.max(particles.length,count);j++){
   const particle=particles[j]??=S.box(scene,0,0,0,.09,.09,.09,cream);
   if(!(particle.visible=j<count))continue;
   const e=fx[j],r=.26*e.life;
   particle.scale.set(r,r*1.6,r);particle.material=S.glow(e.color);
   particle.rotation.set(t*5,j,t*10);
   particle.position.set(e.x*unit,(e.height??shotY)+(j%5-2)*(.52-e.life),e.y*unit)
  }
  if(!reduce)for(const update of animate)update(t);
  renderer.render(scene,camera);
  return {x:w/2,y:h/2}
 }
 function dispose(){
  S.dispose(scene);renderer.dispose();renderer.forceContextLoss()
 }
 return {sync,dispose,marker:p=>project(p.x*unit,2.89,p.y*unit)}
}

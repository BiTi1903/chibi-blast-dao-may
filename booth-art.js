import * as T from './three.module.min.js?v=6c22d16aa352';
import {studio,group,pi,ivory} from './models.js?v=6c22d16aa352';
import {rendererFor,software} from './render.js?v=6c22d16aa352';
import {unpack} from './cafe-net.js?v=6c22d16aa352';
import {skinOf} from './closet.js?v=6c22d16aa352';

export const themes=[
 ['Mây đào','#ffaecd','#ffe9dd','#fff3cf','#d4638d','#b13e75'],
 ['Bờ biển','#69cbfd','#e4fcff','#ffe4ac','#159bb2','#2364a3'],
 ['Tiệm bánh 3 Anh Em','#ffaf79','#fff7dd','#ffe1bd','#e7684b','#a03b23'],
 ['Đêm sao','#392a7c','#a193eb','#d4c5ff','#6154b5','#402a86'],
 ['Đồng hoa','#76dbcf','#fef5af','#bbeb91','#439964','#196e66']
];
export const filters=[
 ['Gốc','#ffffff',0],['Kẹo dâu','#ff82c6',.162],['Kem bơ','#ffcc73',.17],
 ['Mơ tím','#b499ff',.19],['Bạc hà','#7dfbd7',.15],['Phim xưa','#d4aa7b',.25]
];
export const stickerNames=['Tim hồng','Ngôi sao','Cúc trắng','Nơ lụa','Mèo cam','Thỏ hồng','Anh đào','Cầu vồng','Lấp lánh','Trà sữa','Mây cười','Vương miện'];
export const freshStyle=()=>({yaw:0,pitch:6,zoom:100,bg:0,filter:0,names:true,stickers:[]});
const tau=2*pi;
function oval(c,x,y,w,h,color,r=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fill()
}
function rect(c,x,y,w,h,r,col){
 c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function star(c,x,y,r,col,n=4,thin=.33){
 c.fillStyle=col;c.beginPath();
 for(let i=0;i<n*2;i++){const a=pi*i/n,s=i%2?thin*r:r;c.lineTo(x+Math.sin(a)*s,y-Math.cos(a)*s)}
 c.closePath();c.fill()
}
function cloud(c,x,y,r,col){
 for(const [u,v,k] of [[0,0,.85],[-.84,.23,.57],[.84,.24,.59],[0,.44,.66]])oval(c,x+u*r,y+v*r,r*k,r*k,col)
}
function petals(c,x,y,r,col){
 for(let i=0;i<5;i++){const a=tau*i/5;oval(c,x+r*.56*Math.sin(a),y-r*.56*Math.cos(a),r*.42,r*.43,col)}
 oval(c,x,y,.35*r,.35*r,'#ffb626')
}
function smile(c,x,y,r=1){
 const ink='#563045';
 for(const u of [-1,1]){
  oval(c,x+u*13*r,y,3*r,4.7*r,ink);
  oval(c,x+u*20*r,y+6*r,4.7*r,2.65*r,'#ff8492')
 }
 c.strokeStyle=ink;c.lineWidth=r*2.5;c.beginPath();c.arc(x,y+2*r,r*5,.18,pi-.18);c.stroke()
}
function motif(c,i){
 const gold='#ffb722',red='#ef3869',pink='#ff81a5',berry='#c22f65',cream='#fff3cd',ink='#4b2e4a';
 c.lineJoin=c.lineCap='round';
 if(i===0){
  c.fillStyle=red;c.beginPath();c.moveTo(0,39);c.bezierCurveTo(-85,-13,-25,-57,0,-21);c.bezierCurveTo(28,-57,82,-14,0,39);c.fill();
  oval(c,-22,-18,5,10,'white',.68);star(c,18,-12,12,cream)
 }else if(i===1){star(c,0,0,43,gold,5,.58);smile(c,0,-3,.87)}
 else if(i===2){petals(c,0,0,41,'#fff8f4');smile(c,0,0,.77)}
 else if(i===3){
  for(const u of [-1,1]){
   c.save();c.scale(u,1);c.fillStyle=berry;c.beginPath();c.moveTo(2,0);c.lineTo(32,28);c.lineTo(19,28);c.lineTo(15,39);c.fill();
   oval(c,22,-6,17,23,pink,-.24);oval(c,22,0,14,7,red,.36);c.restore()
  }
  rect(c,-12,-16,24,27,9,red);star(c,-4,-8,7,cream)
 }else if(i===4||i===5){
  for(const u of [-1,1]){
   oval(c,u*21,-17,i===4?12:10,i===4?16:25,i===4?gold:'#ffd5e6',u*.23);
   oval(c,u*21,-18,5,i===4?9:16,pink,u*.23)
  }
  oval(c,0,7,37,29,i===4?'#ffbb55':'#ffdaea');smile(c,0,8,1.17)
 }else if(i===6){
  for(const u of [-1,1]){
   c.beginPath();c.moveTo(6,-25);c.quadraticCurveTo(0,-6,u*18,16);c.strokeStyle='#428953';c.lineWidth=5;c.stroke();
   oval(c,18*u,16,18,18,red);oval(c,18*u-5,10,5,3,'white',-.71)
  }
  oval(c,-11,-24,18,8,'#60bd56',.28)
 }else if(i===7){
  ['#ff5b87',gold,'#a1ee6b','#60cbe7','#a585ff'].forEach((v,i)=>{
   c.strokeStyle=v;c.lineWidth=7;c.beginPath();c.arc(0,10,37-i*6,pi,tau);c.stroke()
  });for(const u of [-1,1])cloud(c,u*28,14,10,'white')
 }else if(i===8){
  star(c,-7,-4,35,gold);star(c,21,18,17,pink);star(c,21,-25,12,'#4cc6dc')
 }else if(i===9){
  c.fillStyle=ink;c.fillRect(5,-39,7,24);rect(c,-22,-18,44,56,10,'#f4ab7f');rect(c,-26,-23,52,9,4,red);
  for(let i=0;i<7;i++)oval(c,-15+i*5,25+i%2*6,4,4,ink);smile(c,0,1,.75)
 }else if(i===10){cloud(c,0,-3,27,'#dcfaff');smile(c,0,2)}
 else{
  c.fillStyle=gold;c.beginPath();for(const [x,y] of [[-33,23],[-39,-20],[-17,-4],[0,-33],[17,-4],[39,-20],[33,23]])c.lineTo(x,y);c.fill();
  for(let u=-1;u<=1;u++)oval(c,u*38,u?-20:-32,6,6,red);
  rect(c,-30,12,60,6,3,cream);star(c,0,-4,11,red)
 }
}
const stamps=new Map();
export function stamp(id){
 if(stamps.has(id))return stamps.get(id);
 const m=document.createElement('canvas');m.width=m.height=360;
 const c=m.getContext('2d');c.translate(180,180);c.scale(3.6,3.6);motif(c,id);
 const a=document.createElement('canvas');a.width=a.height=360;
 const ctx=a.getContext('2d');
 for(let i=0;i<36;i++)ctx.drawImage(m,14*Math.sin(i*pi/18),14*Math.cos(i*pi/18));
 ctx.globalCompositeOperation='source-in';ctx.fillStyle='white';ctx.fillRect(0,0,360,360);ctx.globalCompositeOperation='source-over';ctx.drawImage(m,0,0);
 stamps.set(id,a);return a
}
function backdrop(c,index,ground){
 const [,sky,horizon,land,accent]=themes[index];
 const night=index===3;
 const grad=c.createLinearGradient(0,0,0,668);grad.addColorStop(0,sky);grad.addColorStop(1,horizon);c.fillStyle=grad;c.fillRect(0,0,1200,900);
 for(let i=0;i<62;i++){
  const x=i*231.39%1200,y=i*173.1%632;
  if(i%3)oval(c,x,y,i%17+2,i%17+2,'#ffffff26');else star(c,x,y,5+i%12,'#fffbdccc')
 }
 if(index===2){
  for(let i=0;i<16;i++){
   const col=i%2?'#fff3d9':'#fe6e65';
   rect(c,i*75,-25,76,126,32,col);rect(c,i*75,0,76,57,0,col)
  }
  for(let i=-1;i<8;i++)rect(c,23+170*i,161,147,427,72,'#ffffff5e');
  for(let i=0;i<23;i++)rect(c,i*55,607,55,201,4,i%2?'#ffad69':'#ffba79')
 }else{
  if(index===1||index===3)oval(c,946,143,76,76,night?'#fff1bb':'#fff8bb');
  for(const [x,y,r] of [[53,172,135],[254,233,77],[1170,233,167],[937,296,85],[666,249,47]]){
   cloud(c,x,y,r,night?'#c1a8ff44':'#fffaf889')
  }
  for(let i=-1;i<8;i++)oval(c,214*i,620+(i%3)*58,228,205,night?'#7974d7':index===4?'#92d45d':index===1?'#67dfde':'#ffb9d2');
  if(index===1)for(let i=0;i<10;i++)rect(c,i*111,547+Math.sin(i*4)*48,95,8,4,'#e1ffff91')
 }
 rect(c,-100,654,1400,260,0,land);
 for(let i=0;i<16;i++)for(let j=0;j<4;j++)if((i+j)%2)rect(c,80*i,656+73*j,80,73,0,'#ffffff20');
 oval(c,600,ground+17,610,94,accent);oval(c,600,ground,612,93,'#fff7ea');
 for(let i=0;i<24;i++){
  const x=48+i*48,y=838+Math.sin(i*.89)*16;
  if(i%3===1)petals(c,x,y,14+i%4*2,i%2?accent:'white');else star(c,x,y,9+i%7,i%2?'white':accent)
 }
 if(index!==2){
  c.lineWidth=5;c.strokeStyle='#fffae7';c.beginPath();c.moveTo(0,14);c.quadraticCurveTo(600,171,1200,14);c.stroke();
  for(let i=0;i<17;i++){
   const x=39+70*i,y=14+314*(x/1200)*(1-x/1200);
   oval(c,x,y+9,10,13,i%3===0?'#ffda56':i%3===1?'#fffad6':'#ff6699')
  }
 }
}
function finish(c,o){
 const [,tint,amount]=filters[o.filter];
 if(o.filter){
  c.save();c.globalAlpha=amount;c.fillStyle=tint;c.fillRect(0,0,1200,900);
  c.globalCompositeOperation=o.filter===5?'multiply':'screen';c.globalAlpha=amount*.81;c.fillRect(0,0,1200,900);c.restore();
  for(let i=0;i<26;i++){
   const x=41+i*131.2%1115,y=92+(i*237)%669;
   if(x<168||x>1030||y<219||y>644)star(c,x,y,8+i%12,'#ffffffcc')
  }
 }
 c.lineWidth=18;c.strokeStyle='#fffcf7';c.beginPath();c.roundRect(13,13,1174,874,41);c.stroke()
}
function hold(actor,s,d,look){
 if(!d)return;
 // Keep the gesturing arm free. Rotate the opposite hand and fit the plate or cup to its palm.
 const hand=actor.limbs[1];hand.rotation.set(-.66,0,.12);
 const palm=new T.Vector3(-.062,-.24,.075).applyEuler(hand.rotation).add(hand.position);
 const pizza=d.kind==='pizza',holder=group(actor.a,palm.x+.048,palm.y-.074,palm.z+.184);
 const skin=skinOf(look);
 const meal=s.meal(holder,d,true);
 if(pizza){
  meal.scale.setScalar(.84);meal.rotation.x=.78;meal.position.set(.123,-.019,.105);
  s.ball(holder,-.16,-.074,.234,.072,.05,.052,skin).rotation.z=.55;
  s.ball(holder,-.132,-.121,.258,.061,.038,.041,skin).rotation.z=.51;
 }else{
  meal.scale.setScalar(.706);meal.position.set(.035,-.153,.061);meal.rotation.z=.19;
  s.ball(holder,-.113,.016,.085,.084,.106,.085,skin);
  for(let k=0;k<3;k++)s.ball(holder,-.071,.063-.051*k,.159,.081,.038,.036,skin).rotation.z=.16;
 }
 return holder
}
export function boothArt({cpu=false}={}){
 const raw=document.createElement('canvas'),base=document.createElement('canvas'),scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,1.5,-1.5,.02,40);
 const s=studio(),sun=new T.DirectionalLight(0xfff7de,2.22);
 sun.position.set(-3,6,4);scene.add(new T.HemisphereLight(0xffffff,0xffdfd3,2.13),sun);
 const lineup=group(scene);let actors=[],hash='',key='',dim=0;
 const renderer=cpu?software(raw,true,1600000):rendererFor(raw,true);
 function render(canvas,groupMembers,o){
  const w=canvas.width,h=canvas.height,f=w/1200,n=groupMembers.length;
  const sig=JSON.stringify(groupMembers);
  if(sig!==hash){
   s.clear(lineup);hash=sig;key='';
   actors=groupMembers.map((p,i)=>{
    const model=s.chef(lineup,p.hero,p.look,'',true),a=model.a;
    const u=i-(n-1)*.5;
    a.position.set(u*1.305,0,-.08*Math.abs(u));
    a.rotation.y=-u*.115;
    hold(model,s,unpack(p.dish),p.look);return a
   })
  }
  const next=[o.bg,o.filter,o.pitch,o.zoom,o.yaw,w,o.names].join(':');
  if(next!==key){
   if(dim!==w){dim=w;renderer.setPixelRatio(1);renderer.setSize(w,h,false);base.width=w;base.height=h}
   const yaw=o.yaw*pi/180,pitch=o.pitch*pi/180;
   const span=Math.max(3.93,n*1.305+.32)*100/o.zoom;
   cam.left=-span*.5;cam.right=span*.5;cam.top=span*.375;cam.bottom=-cam.top;
   const focus=new T.Vector3(0,1.082,0);
   cam.position.set(9*Math.sin(yaw)*Math.cos(pitch),focus.y+9*Math.sin(pitch),9*Math.cos(yaw)*Math.cos(pitch));
   cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld();
   renderer.render(scene,cam);
   const c=base.getContext('2d');c.setTransform(f,0,0,f,0,0);backdrop(c,o.bg,Math.min(768,450+1.082*1200/span));c.drawImage(raw,0,0,1200,900);
   if(o.names)groupMembers.forEach((p,i)=>{
    const pt=new T.Vector3().copy(actors[i].position).project(cam);
    const x=Math.max(125,Math.min(1075,600+pt.x*600)),y=Math.min(799,Math.max(660,450-pt.y*450+38));
    c.font='bold 32px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';
    const width=Math.min(219,Math.max(110,c.measureText(p.name).width+40));
    rect(c,x-width/2,y-26,width,51,26,'#fffaf0');
    rect(c,x-width/2+4,y-22,width-8,43,22,['#ce3876','#246daf','#8051bb','#087964'][p.id]);c.fillStyle='#fff';c.fillText(p.name,x,y+1,width-24)
   });
   finish(c,o);key=next
  }
  const ctx=canvas.getContext('2d');ctx.drawImage(base,0,0,w,h);
  for(const a of o.stickers){
   const size=a.size*h;
   ctx.save();ctx.translate(a.x*w,a.y*h);ctx.rotate(a.angle*pi/180);ctx.shadowColor='#72305642';ctx.shadowOffsetY=.005*w;ctx.shadowBlur=.005*w;
   ctx.drawImage(stamp(a.id),-size/2,-size/2,size,size);ctx.restore()
  }
 }
 return {render,dispose(){s.dispose(scene);renderer.dispose();renderer.forceContextLoss()}}
}

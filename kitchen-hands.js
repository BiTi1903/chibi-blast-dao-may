import {handIndices,handCatalog} from './hand-fashion.js?v=8f17b2a89840';
import * as T from './three.module.min.js?v=8f17b2a89840';
import {Batch,berry,emblem,pi,tau,ivory,gold,mix} from './kitchen-geometry.js?v=8f17b2a89840';
import {skinOf,fabrics} from './closet.js?v=8f17b2a89840';

const {sin,cos,max,min}=Math;

// A wrist-space rig. Each finger has articulated proximal and distal sections.
// Reflect the complete rig once for the left hand so the thumb stays medial.
function joint(parent,x=0,y=0,z=0){
 const node=new T.Group();node.position.set(x,y,z);parent.add(node);return node
}
function twinkle(b,c,r){
 for(let i=0;i<2;i++)b.ball(c,0,0,0,r*.26,r,r*.22,0,0,i*pi/2);
 b.ball(ivory,0,0,r*.12,r*.31)
}
function medallion(b,h,badge,c){
 const ink=0x542b31;
 if(badge===1){
  b.ball(c,0,-.007,0,.016,.012,.007);
  for(let j=0;j<4;j++)b.ball(c,(j-1.5)*.011,j===0||j===3?.005:.013,0,.005,.006,.004)
 }else if(badge===2){
  for(const s of [-1,1]){
   b.ball(c,s*(h?.015:.009),.015,0,h?.009:.006,h?.009:.016,.005,0,0,-s*.22);
   b.ball(0xff9a97,s*(h?.015:.01),.016,.004,h?.006:.003,h?.005:.011,.003,0,0,-s*.22)
  }
  b.ball(c,0,-.002,.002,.021,.017,.007,0,0,0,16);
  for(const s of [-1,1]){
   b.ball(ink,s*.008,0,.009,.002,.003,.002);
   b.ball(0xff9292,s*.013,-.005,.008,.004,.002,.0015)
  }
  b.ball(ink,0,-.004,.009,.002,.0014,.002)
 }else if(badge===3){
  if(h){
   b.ball(c,0,0,0,.019,.019,.009);
   b.ball(ivory,-.009,.007,.008,.002,.005,.001,0,0,-.55);
   b.ball(0x51be4d,.006,.018,.004,.011,.005,.003,0,0,.4)
  }else berry(b.at(0,.016,0,0,.63,0,pi),c)
 }else if(badge===4&&!h){
  for(const s of [-1,1])b.ball(c,s*.007,0,0,.012,.019,.008,0,0,-s*.63);
  b.ball(ivory,-.009,.007,.007,.002,.004,.001,0,0,-.4)
 }else if(badge===5&&h){
  for(let i=-1;i<=1;i++){
   b.ball(c,i*.014,0,0,.007,i?.014:.022,.006,0,0,-i*.37);
   b.ball(ivory,i*.017,i?.011:.02,0,.004)
  }
  b.cube(gold,0,-.013,0,.046,.008,.008);b.ball(0x25bef4,0,-.007,.004,.006)
 }else if(badge===5){
  for(let i=0;i<6;i++)b.ball(i%2?c:ivory,.014*cos(i*pi/3),.014*sin(i*pi/3),0,.009,.009,.006);
  b.ball(gold,0,0,.006,.009)
 }else if(badge===4)twinkle(b,c,.024)
}
function bracelet(b,sleeve,h,type,c){
 const top=b.at(-.009,.052,.031,0,1,-pi/2,.13);
 if(!type){emblem(top.at(0,0,0,0,.51),0xb47754);return}
 sleeve.disk(c,0,.03,0,.052,.03,.051);
 for(const y of [.014,.045])sleeve.hoop(type>2?gold:ivory,0,y,0,.052,.003);
 if(type===1&&!h||type===2){
  for(let i=0;i<16;i++){
   const a=tau*i/16;
   sleeve.ball(type===1||i%2?ivory:c,.053*cos(a),.026,.053*sin(a),.011,type===1?.017:.011,.011)
  }
 }else if(type===3&&!h){
  for(const s of [-1,1]){
   top.ball(c,.018*s,0,0,.021,.017,.01,0,0,s*.21);
   top.ball(0xff90ac,.016*s,0,.009,.009,.004,.002,0,0,s*.21);
   top.cube(c,.016*s,-.014,0,.012,.024,.009,0,0,s*.52)
  }
  top.ball(gold,0,0,.009,.011)
 }else if(type>=3){
  top.disk(gold,0,0,.002,.022,.009,.022,18,pi/2);
  top.disk(h?0x173957:0xb5fff7,0,0,.008,.018,.005,.018,18,pi/2);
  if(type===3){
   top.cube(ivory,.003,.004,.011,.003,.014,.002,0,0,-.52);
   top.cube(ivory,-.005,0,.011,.012,.003,.002)
  }else twinkle(top.at(0,0,.011),h?0x60ebff:c,.016)
 }
}
const rigs=new WeakMap();
export function hand(side=1,look,hero=0,style){
 const root=new T.Group(),mirror=joint(root),arm=joint(mirror),palm=joint(arm),digits=[],glints=[];
 mirror.scale.x=side<0?-1:1;
 const slots=handIndices(style),[mitt,polish,cuff,badge,fx]=slots;
 const [fabric,paint,trim,pin,shine]=slots.map((i,s)=>handCatalog(hero)[s][i].color);
 const skin=skinOf(look),cloth=mitt?fabric:fabrics[look?.[22]]||0x187d97;
 const back=mitt?fabric:skin,tipColor=mitt>1?mix(back,ivory,.28):skin;
 const nail=polish?paint:mitt>1?mix(back,ivory,.63):mix(skin,0xffdfd6,.57);
 const edge=mix(cloth,0x142541,.34),b=new Batch();
 const sleeve=b.at(0,0,0,0,1,pi/2);
 sleeve.lathe(cloth,[[.034,.044],[.055,.05],[.06,.067],[.056,.083],[.061,.097],[.089,.365],[0,.365]],20);
 sleeve.disk(ivory,0,.027,0,.052,.04,.046,24);
 sleeve.hoop(edge,0,.009,0,.046,.003);
 sleeve.hoop(gold,0,.019,0,.049,.002);
 sleeve.hoop(edge,0,.047,0,.052,.004);
 sleeve.hoop(mix(cloth,ivory,.32),0,.067,0,.06,.0025);
 for(let i=0;i<20;i++)sleeve.at(0,.033,0,tau*i/20).ball(0xefdcbc,0,0,.049,.0015,.011,.0015);
 b.disk(back,0,0,-.008,.036,.065,.035,18,pi/2);
 bracelet(b,sleeve,hero,cuff,trim);
 b.finish(arm);
 const pad=new Batch();
 pad.ball(back,0,0,-.052,.051,.03,.064,0,0,0,20);
 pad.ball(back,-.023,-.009,-.045,.026,.023,.042,0,.19,0,16);
 pad.ball(back,.02,-.004,-.05,.027,.022,.049,0,-.16,0,16);
 if(mitt){
  for(let j=0;j<8;j++){
   const a=j*pi/4;
   pad.ball(mitt>3?gold:ivory,.035*cos(a),.021,-.05+.035*sin(a),.0032)
  }
  if(mitt>=2){
   pad.ball(mix(back,ivory,.54),0,-.026,-.046,.026,.007,.024);
   for(let i=-1;i<=1;i++)pad.ball(ivory,i*.019,-.024,-.072,.008,.005,.009)
  }
 }
 const crest=pad.at(0,.029,-.051,0,1,-pi/2);
 if(badge)medallion(crest,hero,badge,pin);
 else if(mitt===1)emblem(crest.at(0,0,0,0,.64),edge);
 else if(mitt===2||mitt===3)medallion(crest,hero,mitt-1,mitt===2?hero?0x964736:0xfa6792:ivory);
 else if(mitt>=4)medallion(crest,hero,mitt,hero?gold:0xffbce7);
 function polishTip(n,r,l){
  n.ball(nail,0,r*.84,-l*.3,r*.68,.003,r*.78,-.3,0,0,12);
  if(polish){
   n.ball(ivory,-r*.24,r*1.03,-l*.29,.0016,.001,.003,-.2);
   if(polish>=3)n.ball(gold,.004,r*.995,-l*.24,.002)
  }
 }
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.024,z=-.085+[0,-.005,-.001,.009][i],r=[.014,.0145,.0138,.0126][i];
  const length=[.058,.064,.059,.049][i];
  pad.ball(back,x*.94,0,z+.016,r*1.21,r*1.37,.031,0,(1.5-i)*.1,0,12);
  const base=joint(palm,x,0,z),tip=joint(base,0,0,-length*.49);
  const proximal=new Batch(),distal=new Batch();
  proximal.ball(back,0,0,-length*.21,r,r*1.07,length*.43,0,0,0,14);
  proximal.ball(tipColor,0,0,-length*.47,r*.96,r,length*.246,0,0,0,12);
  distal.ball(tipColor,0,0,-length*.178,r*.98,r,length*.39,0,0,0,14);
  polishTip(distal,r,length);
  proximal.finish(base);distal.finish(tip);
  digits.push({base,tip})
 }
 pad.finish(palm);
 const thumb=joint(palm,-.029,-.005,-.033),thumbTip=joint(thumb,0,0,-.037);
 const a=new Batch(),end=new Batch();
 a.ball(back,0,0,-.018,.019,.019,.035,0,0,0,14);
 end.ball(tipColor,0,0,-.012,.016,.017,.027,0,0,0,14);
 polishTip(end.at(0,0,0,0,1,0,.83),.016,.069);
 a.finish(thumb);end.finish(thumbTip);
 if(fx||mitt>3){
  for(let i=0;i<(fx===3?6:4);i++){
   const glint=joint(palm),star=new Batch();
   twinkle(star.at(0,0,0,0,1,-pi*.28),i%2?ivory:fx?shine:gold,fx===1?.0065:.011);
   star.finish(glint);glint.children[0].material.emissive.setHex(i%2?0xffefda:fx?shine:gold);
   glints.push(glint)
  }
 }
 rigs.set(root,{arm,palm,digits,thumb,thumbTip,glints});animateHand(root,0,0);
 return root
}
export function animateHand(group,grip=0,time=0){
 const rig=rigs.get(group);if(!rig)return;
 const {arm,palm,digits,thumb,thumbTip,glints}=rig,q=min(1,max(0,grip));
 const relax=sin(time*2.24)*.022*(1-q);
 for(const [i,node] of glints.entries()){
  const a=time*1.18+i*tau/glints.length;
  node.position.set(.057*cos(a),.042+.012*sin(a*3),-.05+.079*sin(a));
  node.rotation.y=a*.8;node.scale.setScalar(.16+.86*Math.pow(.5+.5*sin(time*4.6+i*7),2))
 }
 arm.rotation.set(.32,.36,-.31,'YXZ');
 palm.rotation.set(.29-.27*q+relax,.22-.27*q,.29-1.33*q,'YXZ');
 for(const [i,{base,tip}] of digits.entries()){
  const f=min(1,max(0,q*1.13-i*.036));
  base.rotation.set(-.065-i*.045-f*(.38+i*.045)+relax,(1.5-i)*(.166-.138*f),0,'YXZ');
  tip.rotation.x=-.18-i*.04-f*.62+relax
 }
 thumb.rotation.set(-.29-q*.87,.95-q*.16,-.07-q*.23,'YXZ');
 thumbTip.rotation.set(-.19-q*.16,-.31-q*.13,.08,'YXZ')
}

// Handle centre at the origin, tip or bowl at z = -.31. The blade edge
// faces down. Tip the spoon forward around X to dip it into a glass.
export function utensil(type='spoon'){
 const group=new T.Group(),b=new Batch(),knife=type==='knife';
 const steel=0xb9d9e8,shade=0x6787a4,tone=knife?0xda5354:0x16a593;
 const handle=b.at(0,0,0,0,1,-pi/2);
 handle.lathe(tone,[[0,-.084],[.014,-.083],[.019,-.078],[.02,-.064],[.016,.035],[.018,.067],[.018,.075],[0,.075]],14);
 handle.hoop(gold,0,-.068,0,.019,.0024,16);
 handle.hoop(gold,0,.066,0,.018,.0024,16);
 handle.disk(steel,0,.079,0,.015,.01,.018,14);
 for(const x of [-.018,.018])for(const z of [-.038,.041])b.ball(ivory,x,0,z,.0015,.0045,.0045);
 if(knife){
  const profile=new T.Shape();
  profile.moveTo(.082,.011);profile.lineTo(.27,.011);
  profile.quadraticCurveTo(.309,.011,.31,-.003);
  profile.quadraticCurveTo(.289,-.055,.169,-.055);
  profile.lineTo(.103,-.055);profile.quadraticCurveTo(.098,-.055,.098,-.043);
  profile.lineTo(.098,-.021);profile.quadraticCurveTo(.097,-.011,.082,-.011);profile.closePath();
  const blade=new T.ExtrudeGeometry(profile,{bevelThickness:.0015,bevelSize:.0015,bevelSegments:1,curveSegments:9,depth:.005});
  b.shape(blade,steel,-.0025,0,0,1,1,1,0,pi/2);
  for(const sign of [-1,1]){
   b.ball(0xf3ffff,sign*.004,-.046,-.165,.001,.004,.062);
   for(let j=0;j<6;j++)b.ball(shade,sign*.004,-.022,-.12-j*.026,.0008,.01,.006,-.17)
  }
 }else{
  b.disk(steel,0,.001,-.177,.008,.19,.0056,12,pi/2);
  b.ball(0xe5faff,0,.007,-.177,.002,.0015,.088);
  const bowl=new T.LatheGeometry([[0,-.012],[.015,-.01],[.027,-.003],[.033,.004],[.034,.008],[.032,.009],[.024,.001],[.014,-.005],[0,-.006]].map(p=>new T.Vector2(...p)),20);
  b.shape(bowl,steel,0,0,-.31,1,1,1.48);
  b.ball(shade,0,-.006,-.31,.013,.0017,.02);
  b.ball(0xf2ffff,-.023,.001,-.31,.002,.002,.015)
 }
 b.finish(group);
 return group
}

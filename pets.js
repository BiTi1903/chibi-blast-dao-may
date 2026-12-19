// Dimensions are in the same units as the chef. The outer transform is owned
// by the scene, so petting and playing never displace the equipped companion.
import * as T from './three.module.min.js?v=97f96977b541';

const cream=0xfff7df,coral=0xff7890,gold=0xffb42c,ink=0x39203b,white=0xfffaff;
const coats=[0,cream,0xff9939,0xeff8ff,0xf74068,0xffca31,0x39d3c2,0x51489b];
const irises=[0,0xa35a59,0x15837a,0x576cd4,0xb94273,0x2680a4,0x068790,0xbc5cc9];
const sides=[-1,1];

export function animatePet(root,now=performance.now()){
 root?.getObjectByName('pet')?.animate?.(now/1000)
}
export function petAction(root,action='pet'){
 return root?.getObjectByName('pet')?.react?.(action)??false
}

// A beveled four-point glint. Opaque geometry also works in the CPU renderer.
function star(color){
 const face=[],vertices=[];
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,r=i%2?.24:1;
  vertices.push(Math.cos(a)*r*.73,Math.sin(a)*r,0);
  face.push(8,i,(i+1)%8,9,(i+1)%8,i)
 }
 vertices.push(0,0,.24,0,0,-.24);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geo.setIndex(face);geo.computeVertexNormals();
 return new T.Mesh(geo,color)
}

export function makePet(parent,id,{group,ball,bar,cyl,ring,glow,jewel,batch,mesh},stage=0){
 const pet=group(parent);
 pet.name='pet';
 if(!coats[id])return pet;
 const mochi=id===1,cat=id===2,bunny=id===3,berry=id===4,fish=id===5,dragon=id===6,fox=id===7;
 const coat=coats[id],accent=fox?0x9cbcff:dragon?0x147888:fish?0xf6811d:cat?0xc6581f:coral;
 const body=group(pet),eyes=group(body),happy=group(body),parts=[];
 const height=mochi?.14:.158;
 const orb=(p,x,y,z,r,c,n=8)=>ball(p,x,y,z,r,r,r,c,n);
 // All hinges are batched separately before the chef body is batched.
 function hinge(x,y,z,side,angle,speed,amount,axis='z'){
  const part=group(body,x,y,z);
  parts.push({part,axis,side,angle,speed,amount});
  return part
 }
 function blossom(x,y,z,scale){
  const b=group(body,x,y,z);b.scale.setScalar(scale);
  for(let k=0;k<5;k++){
   const a=k*Math.PI*.4;
   ball(b,.03*Math.sin(a),.03*Math.cos(a),0,.017,.026,.014,white,8).rotation.z=-a
  }
  orb(b,0,0,.016,.021,gold)
 }
 // Keep flat markings tangent to the face, even when viewed from the side.
 function mark(x,y,a,b,c,tilt=0){
  const z=.164*Math.sqrt(Math.max(0,1-(x/.186)**2-(y/height)**2));
  const spot=ball(body,x,y,z,a,b,.006,c,10);
  const normal=new T.Vector3(x/.186**2,y/height**2,z/.164**2).normalize();
  spot.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);
  spot.rotateZ(tilt)
 }
 ball(body,0,0,0,.186,height,.164,coat,24);
 if(fish||dragon||fox||berry){
  const a=berry?0:1.88;
  const geo=new T.SphereGeometry(1,32,10,0,2*Math.PI,a,berry?.893:Math.PI-a);
  if(berry)geo.rotateX(Math.PI/2);
  mesh(body,geo,berry?0xffc9bf:cream,0,0,0).scale.set(.188,.16,.166)
 }
 if(mochi){
  const halo=hinge(0,.218,0,1,-.19,1.7,.09);
  halo.rotation.x=.28;
  ring(halo,0,0,0,.107,.013,gold,true,24);
  orb(halo,.1,0,.008,.019,0xffee97);
  blossom(-.099,.105,.087,.86)
 }
 if(cat){
  for(let j=-1;j<=1;j++)mark(j*.043,.129,.013,j?.032:.042,accent,j*.25)
  const tail=hinge(.113,-.105,-.07,1,-.18,2,.17);
  for(let i=0;i<12;i++){
   const t=i/11;
   orb(tail,.096*Math.sin(Math.PI*t*.79),.168*t,-.024,.025+t*.009,i>8?cream:i%4<2?coat:accent,10)
  }
 }
 if(bunny){
  orb(body,0,-.088,-.15,.066,white,14);
  const bow=group(body,-.076,.126,.082);bow.rotation.z=.38;
  for(const s of sides)ball(bow,s*.032,0,0,.034,.026,.018,0x52aee4,10).rotation.z=s*.27;
  jewel(bow,0,0,.018,.019,6,[],false)
 }
 if(berry){
  for(let j=-2;j<=2;j++){
   const leaf=group(body,0,.132,0);
   leaf.rotation.z=j*.59;
   ball(leaf,0,.055,0,.032,.068,.025,j%2?0x2bb465:0x68ce44,10)
  }
  blossom(.079,.133,.069,.87);
  for(let i=0;i<5;i++){
   const x=(i-2)*.048;
   mark(x,.13-2*x*x,.006,.012,0xffde71,-x*3)
  }
 }
 if(fish){
  for(let j=0;j<10;j++){
   const a=(j-4.5)*.34;
   const tip=group(body,.175*Math.sin(a),.15*Math.cos(a),-.012);
   tip.rotation.z=-a;
   cyl(tip,0,.014,0,.004,.057,accent,.023,7)
  }
  for(const s of sides)ball(body,s*.054,.009,-.189,.052,.087,.038,accent,10).rotation.y=s*.63
 }
 if(dragon){
  for(let j=0;j<5;j++){
   const a=j*.44;
   ball(body,0,.153*Math.cos(a),-.154*Math.sin(a),.037,.048,.044,accent,10)
  }
  const tail=hinge(0,-.097,-.081,1,-.13,2.3,.45,'y');
  for(let j=0;j<9;j++){
   const t=j/8;
   orb(tail,.079*t*t,-.045*Math.sin(t*Math.PI),-.162*t,.064-.039*t,j===8?gold:coat)
  }
 }
 if(fox){
  const tiara=star(glow(0xffed87));body.add(tiara);
  tiara.scale.setScalar(.036);tiara.position.set(0,.102,.129);tiara.rotation.x=-.69;
  for(let j=-1;j<=1;j++){
   const tail=hinge(.046*j,-.098,-.108,1,-j*.94,1.9,.13);
   tail.rotation.x=-.62;
   ball(tail,0,.104,0,.068,.145,.06,0x8873d2,12);
   ball(tail,0,.211,0,.05,.08,.044,0xc8cdff,10)
  }
 }
 for(const s of sides){
  if(cat||fox){
   const ear=hinge(s*.096,.091,-.005,s,-.3,3,.067);
   const length=fox?.18:.15;
   cyl(ear,0,.063,0,.009,length,coat,.086,4).rotation.y=Math.PI/4;
   cyl(ear,0,.074,.031,.004,length*.7,fox?0xcab4ff:0xff9979,.055,4).rotation.y=Math.PI/4;
   orb(ear,0,.063+length/2,0,.01,fox?gold:coat);
   ball(body,s*.038,-.047,.153,.05,.034,.018,cream);
   for(const d of [-1,1]){
    if(cat){
     bar(body,[s*.14,-.023,.116],[s*.209,-.026+d*.021,.115],.004,ink);
     mark(s*.155,.045+d*.019,.023,.009,accent,-s*.23)
    }else{
     ball(body,s*.146,-.05+d*.022,.06,.068,.023,.035,0xc8cdff,10).rotation.z=s*(.39+d*.14);
     mark(s*(.123+d*.011),.072-d*.009,.006,.006,gold)
    }
   }
  }
  if(bunny){
   const ear=hinge(s*.073,.102,-.008,s,-.21,2,.06);
   ball(ear,0,.087,0,.052,.121,.044,coat,16);
   ball(ear,0,.097,.026,.03,.092,.022,0xffacbd,12)
  }
  if(dragon){
   const horn=hinge(s*.088,.116,0,s,-.29,2.2,.04);
   bar(horn,[0,0,0],[0,.097,0],.021,gold);
   orb(horn,0,.096,0,.021,gold);
   bar(horn,[0,.037,0],[s*.041,.063,0],.014,gold);
   orb(horn,s*.041,.063,0,.014,gold);
   for(let j=0;j<3;j++){
    ball(body,s*.164,.027+j*.034,-.013,.076,.023,.035,j===1?0x91efe5:accent,10).rotation.z=s*(.2+j*.29)
   }
  }
  if(berry||dragon||mochi){
   const wing=hinge(s*.124,0,-.058,s,-.1,mochi?4:7,.42,'y');
   for(let j=0;j<3;j++){
    const feather=group(wing);
    feather.rotation.z=s*(.77-j*.56);
    const r=berry?.106-j*.015:dragon?.098-j*.01:.083-j*.016;
    ball(feather,s*r,.006,0,r,.037,.026,mochi?0xffbacd:berry?0x91e9ff:0x168db7,10);
    ball(feather,s*r,.006,.013,r*.83,.027,.019,dragon?0x5edcca:white,10)
   }
  }
  if(fish){
   const fin=hinge(s*.15,-.041,.016,s,-.3,7,.25);
   for(let j=-1;j<=1;j++)
    ball(fin,s*.048,j*.018,0,.054,.019,.03,j?accent:0xffa536,10).rotation.z=s*j*.44;
   for(let j=0;j<3;j++)mark(s*(.119-j*.021),.061+j*.017,.011,.011,accent)
  }else{
   const paw=hinge(s*.084,-.117,.044,s,.26,3.1,.12);
   ball(paw,0,-.023,0,.05,.045,.054,cat||fox?cream:coat);
   ball(paw,0,-.031,.047,.022,.014,.008,dragon?accent:coral,8)
  }

  // Each glossy eye has a dark rim, iris, pupil and two reflected lights.
  const eye=group(eyes,s*.069,.012,.151);
  eye.rotation.y=s*.34;
  ball(eye,0,0,0,.034,.044,.015,ink,16);
  ball(eye,0,-.006,.006,.029,.035,.011,irises[id],14);
  ball(eye,0,.004,.011,.021,.031,.009,ink);
  orb(eye,-.01,.02,.018,.011,white,10);orb(eye,.013,-.014,.017,.005,white);
  const lid=group(happy,s*.069,.008,.154);
  lid.rotation.y=s*.34;
  for(const d of sides)ball(lid,d*.014,0,.005,.022,.006,.005,ink,10).rotation.z=-d*.43;
  const blush=group(body,s*.112,-.026,.128);
  blush.rotation.y=s*.59;
  ball(blush,0,0,0,.029,.014,.008,fox?0xff9ec4:coral,10);
  for(const d of sides)orb(blush,d*.008,.003,.008,.003,cream)
 }
 if(fish)ring(body,0,-.034,.162,.02,.01,0xeb6228,false,16);
 else if(cat||bunny||fox){
  orb(body,0,-.032,cat||fox?.171:.163,.011,cat||fox?ink:coral);
  for(const s of sides)ball(body,.012*s,-.045,cat||fox?.172:.159,.015,.004,.004,ink,8).rotation.z=s*.22
 }else{
  ball(body,0,-.034,.161,.022,.016,.009,ink);
  ball(body,0,-.041,.166,.014,.008,.005,coral,8)
 }
 if(!fish){
  const ribbon=fox?0x8873d2:berry?0x1eaa64:bunny?0x52aee4:dragon?0x147888:cat?0x1aa495:0xff8cae;
  ball(body,0,-.122,.006,.128,.036,.115,ribbon,16);
  jewel(body,0,-.128,.126,.025,[0,2,5,6,2,0,1,3][id],[],false)
 }
 pet.scale.setScalar(1+.165*stage);
 if(stage>=1){
  ring(body,0,-.103,0,.145,.011,gold,true,18);
  jewel(body,0,-.112,.159,.032,1+id%5,[],false)
 }
 if(stage>=2){
  for(const s of sides){
   const wing=group(body,.124*s,.004,-.081);
   for(let j=0;j<3;j++)ball(wing,s*(.084-j*.012),.046-j*.042,0,.094-j*.009,.034,.026,j===1?0xabefff:cream,10).rotation.z=s*(.64-j*.24);
   parts.push({part:wing,axis:'y',side:s,angle:.26,speed:5,amount:.39})
  }
 }
 if(stage>=3){
  const band=group(body,0,.258,0);
  ring(band,0,0,0,.079,.013,gold,true,16);
  for(let i=0;i<6;i++){
   const t=i*Math.PI/3,x=.08*Math.sin(t),z=.08*Math.cos(t);
   cyl(band,x,.024,z,.004,.062,gold,.036,6);
   ball(band,x,.056,z,.012,.015,.012,i%2?coral:white,8)
  }
  jewel(band,0,.012,.094,.024,3,[],false);batch(band)
 }
 for(const {part} of parts)batch(part);
 batch(eyes);batch(happy);batch(body);
 const simple=globalThis.document?.body?.dataset?.graphics==='speed'||globalThis.navigator?.hardwareConcurrency<=4;
 const sparks=Array.from({length:simple?4:6+stage*2},(_,i)=>{
  const glint=star(glow([0xffe983,white,0x79fff8][i%3]));
  pet.add(glint);return glint
 });
 const hearts=sides.map(s=>{
  const heart=group(pet);
  for(const d of sides)ball(heart,.009*d,0,0,.012,.022,.013,0xff407d,10).rotation.z=-d*.61;
  orb(heart,-.012,.008,.011,.004,white);
  batch(heart);return heart
 });
 let action='',start=0;
 pet.animated=true;
 pet.react=kind=>{
  if(!['pet','play'].includes(kind))return false;
  start=performance.now()/1000;action=kind;return true
 };
 pet.animate=t=>{
  const progress=Math.max(0,Math.min(1,(t-start)/1.35));
  if(progress===1)action='';
  const playing=action==='play',loving=action==='pet';
  const pulse=Math.sin(Math.PI*progress),hop=playing?pulse:0,love=loving?pulse:0;
  const breath=Math.sin(t*(2.4+id*.12)+id);
  body.position.y=.014*breath+(.075+.018*stage)*hop-.017*love;
  body.rotation.z=.042*Math.sin(t*1.88)+love*.23+.16*hop;
  body.rotation.y=playing?Math.PI*2*progress*progress*(3-2*progress):0;
  body.rotation.x=love*.14*Math.sin(progress*10);
  const squash=.018*breath-.09*love+.04*hop;
  body.scale.set(1-squash*.55,1+squash,1-squash*.55);
  eyes.visible=!(love>.28||(t+id*.31)%3.7<.106);
  happy.visible=!eyes.visible;
  for(const {part,axis,side,angle,speed,amount} of parts){
   part.rotation[axis]=side*(angle+amount*(1+hop)*Math.sin(t*speed+hop*6+love*4))
  }
  for(const [i,glint] of sparks.entries()){
   const a=i*2*Math.PI/sparks.length+t*.36;
   const r=.261+hop*.046+.016*stage+.07*love;
   glint.position.set(r*Math.cos(a),.027+r*.9*Math.sin(a),.045+.094*Math.sin(a*3));
   if(loving){
    glint.position.x=r*Math.pow(Math.sin(a),3);
    glint.position.y=.16+r*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;
    glint.position.z=.23
   }
   glint.rotation.z=t*(.95+.16*stage)+i;
   glint.scale.setScalar(.007+(.023+.021*hop+.006*stage)*(.5+.5*Math.sin(t*4.9+i*2)))
  }
  for(const [i,h] of hearts.entries()){
   h.visible=loving;
   if(loving){
    h.position.set((i?1:-1)*(.1+.107*progress),.098+progress*(.18+i*.065),.189);
    h.scale.setScalar(love*(1.4+.3*i));h.rotation.z=(i?1:-1)*.27
   }
  }
 };
 pet.animate(0);return pet
}

import * as T from './three.js';
import {drawDoll} from './doll.js';
import {skin} from './closet.js';
import {palette} from './cloud.js';
const pi=Math.PI;
const sphere=new T.SphereGeometry(1,28,20),tiny=new T.SphereGeometry(1,12,9);
const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,28);
const cap=new T.SphereGeometry(1,36,20,0,pi*2,0,1.28);
const front=new T.SphereGeometry(1,40,28,0,pi);
const pos=front.attributes.position;
for(let i=0;i<pos.count;i++)front.attributes.uv.setXY(i,(360+pos.getX(i)*204)/720,1-(304-pos.getY(i)*191)/740);
const materials=new Map(),base=new Set([sphere,tiny,cube,cylinder,cap,front]);
function mat(c){
 if(typeof c!=='string')return c;
 if(!materials.has(c))materials.set(c,new T.MeshPhongMaterial({color:c,shininess:27,specular:0x292232}));
 return materials.get(c)
}
function add(parent,object,x=0,y=0,z=0){
 parent.add(object);object.position.set(x,y,z);return object
}
const group=(...args)=>add(args[0],new T.Group(),...args.slice(1));
function mesh(p,geo,col,x,y,z,w=1,h=1,d=1){
 const obj=add(p,new T.Mesh(geo,mat(col)),x,y,z);
 obj.scale.set(w,h,d);return obj
}
const ball=(p,col,x,y,z,w,h=w,d=w)=>mesh(p,w<.23?tiny:sphere,col,x,y,z,w,h,d);
const box=(p,col,x,y,z,w,h,d)=>mesh(p,cube,col,x,y,z,w,h,d);
const cyl=(p,col,x,y,z,r,h,d=r)=>mesh(p,cylinder,col,x,y,z,r,h,d);
function ring(p,c,x,y,z,r,t){
 return mesh(p,new T.TorusGeometry(r,t,8,28),c,x,y,z)
}
function tex(c){
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function tuft(p,color,pts,r){
 const curve=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));
 const path=new T.TubeGeometry(curve,13,1,10,false),attr=path.attributes.position;
 for(let i=0;i<attr.count;i++){
  const t=Math.floor(i/11)/13;
  const center=curve.getPointAt(t),v=new T.Vector3().fromBufferAttribute(attr,i);
  v.sub(center).multiplyScalar(r*(.06+.96*Math.pow(Math.sin(Math.pow(t,.83)*pi),.68))).add(center);
  attr.setXYZ(i,v.x,v.y,v.z)
 }
 path.computeVertexNormals();return mesh(p,path,color)
}
function star(p,x,y,z,r,c){
 const path=new T.Shape();
 for(let i=0;i<10;i++){
  const a=pi*.5+i*pi/5,d=r*(i%2?.56:1);
  path[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d)
 }
 path.closePath();return mesh(p,new T.ExtrudeGeometry(path,{depth:.035,bevelSize:r*.1,bevelThickness:.025,bevelSegments:2}),c,x,y,z)
}
const white='#fff8ee',gold='#ffbf23',brown='#492b5c';
function character(v,h,mini=false){
 const p=new T.Group(),cut=v[13]||h+1;
 const hair=palette[v[8]]?.[1]||['','#ffa7b3','#4db1fa','#f6eadd'][v[0]]||['#ff6294','#419bf9','#ae79fa','#ffad32'][h];
 const fabric=palette[v[9]]?.[1]||['','#58dffc','#ffc52f','#8650da'][v[4]]||['#f94879','#3779ee','#8754e9','#16ae89'][h];
 const flesh=skin[v[14]]||skin[0],shoes=[white,'#38dfa3','#ff4f36',gold][v[5]||0];
 const hd=group(p,0,2.82,0);
 hd.scale.setScalar(mini?1.04:1.07);
 if(!mini)hd.rotation.x=-.015;
 const c=document.createElement('canvas');c.width=720;c.height=740;
 drawDoll(c.getContext('2d'),h,v,'texture');
 const decal=new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 ball(hd,flesh,0,0,0,1.34,1.2,1.18);
 mesh(hd,front,decal,0,0,0,1.318,1.184,1.178);
 ball(hd,hair,0,.15,-.36,1.422,1.24,1.17);
 mesh(hd,cap,hair,0,.018,0,1.432,1.379,1.346);
 for(const s of [-1,1]){
  ball(hd,flesh,s*1.24,-.27,.035,.204,.24,.161);
  ball(hd,'#eb9075',s*1.319,-.27,.16,.087,.128,.045);
  if(v[2])ball(hd,[null,white,'#fc165f',gold][v[2]],1.34*s,-.52,.135,.099);
  if([1,3,5,6].includes(cut)){
   const l=ball(hd,hair,s*1.15,.07,.543,.248,.78,.319);
   l.rotation.z=s*.18;
   tuft(hd,hair,[[s*1.04,.87,.56],[s*1.18,.09,.574],[s*1.17,-.49,.51],[s*1.01,-.79,.49]],.21)
  }
  if(cut===1){
   ball(hd,fabric,s*1.28,.5,-.25,.31);
   ball(hd,hair,s*1.54,.21,-.24,.486,.65,.55).rotation.z=s*.19;
   tuft(hd,hair,[[s*1.43,.76,-.24],[s*1.6,.16,-.11],[s*1.76,-.32,-.17],[s*2.05,-.28,-.09]],.333);
   tuft(hd,hair,[[s*1.37,.41,-.22],[s*1.49,-.26,-.24],[s*1.5,-.66,-.16],[s*1.79,-.8,-.14]],.28)
  }
  if(cut===3)ball(hd,hair,s*1.046,.793,-.323,.583,.55,.55);
  if(cut===5||cut===6)ball(hd,hair,.74*s,cut===5?-.09:-.55,-.508,.682,cut===5?.97:1.57,.64);
  if(cut===4)for(let i=0;i<3;i++)
   tuft(hd,hair,[[s*.63,.65,-.01],[s*1.19,.57-i*.24,.09],[s*(1.64-i*.07),.91-i*.39,0]],.35);
 }
 if(cut===3){
  for(let i=-2;i<=2;i++){
   const x=i*.406;ball(hd,hair,x,.745-.035*i*i,1.01-.077*i*i,.29,.52,.278).rotation.z=-i*.09
  }
 }else if(cut===6){
  for(let s of [-1,1])tuft(hd,hair,[[0,1.18,.59],[s*.44,.777,1.037],[s*.85,.527,.96],[s*1.218,.23,.72]],.307)
 }else{
  const flip=cut===2?-1:1;
  tuft(hd,hair,[[-.38*flip,1.262,.3],[.12*flip,1.02,.812],[.27*flip,.636,1.133],[-.07*flip,.138,1.238]],.293);
  tuft(hd,hair,[[.07*flip,1.211,.565],[-.26*flip,.817,1.071],[-.44*flip,.498,1.098],[-.94*flip,.238,.907]],.302);
  tuft(hd,hair,[[-.04*flip,1.096,.337],[-.708*flip,.865,.836],[-.979*flip,.495,.748],[-1.135*flip,.02,.631]],.274);
  tuft(hd,hair,[[.016*flip,1.266,.336],[.57*flip,.898,.818],[.83*flip,.554,.916],[1.106*flip,.055,.74]],.319)
 }
 if(!mini){
  for(const s of [-1,1]){
   const gloss=new T.Color(hair).lerp(new T.Color('#fff8fe'),.49);
   const bright='#'+gloss.getHexString();
   if(cut===1){
    ball(hd,bright,s*1.684,.556,.196,.105,.046,.05).rotation.z=-s*.43;
    ball(hd,bright,s*1.827,.476,.16,.044)
   }
  }
  if(!v[1])tuft(hd,hair,[[0,1.209,0],[-.1,1.54,.04],[.04,1.67,.07],[.31,1.57,.14]],.091);
  if(v[1]===1){
   cyl(hd,'#44a339',0,1.442,0,.037,.38);
   for(let s of [-1,1])ball(hd,'#91dc36',s*.18,1.606,0,.24,.084,.135).rotation.z=.42*s
  }
  if(v[1]===2)ring(hd,gold,0,1.555,0,.75,.061).rotation.x=pi/2;
  if(v[1]===3){
   cyl(hd,gold,0,1.396,0,.498,.25);
   for(let i=0;i<7;i++)mesh(hd,new T.ConeGeometry(.22,.31,6),gold,.399*Math.cos(i*2*pi/7),1.64,.399*Math.sin(i*2*pi/7));
   ball(hd,'#fe356e',0,1.428,.514,.116)
  }
  if(v[0]===1)for(let s of [-1,1])ball(hd,fabric,-.81+s*.123,.724,1.107,.17,.145,.094);
  if(v[0]===2)for(let y of [.662,.786])box(hd,'#5de8ff',-.8,y,1.055,.39,.046,.075).rotation.z=.25;
  if(v[0]===3)star(hd,-.76,.743,1.059,.24,gold);
  if(v[6])for(let s of [-1,1]){
   if(v[6]===3)for(let i=0;i<3;i++)ball(p,'#fff2ad',s*(.887-i*.059),1.43-i*.193,-.39,.667-i*.083,.192,.099).rotation.z=s*(.81-i*.23);
   else box(p,v[6]===1?'#aa57df':'#28b3ea',.21*s,1.17,-.48,.51,.76,.373)
  }
 }
 const fit=v[18];
 ball(p,fit===1?white:fabric,0,1.143,0,.642,.623,.49);
 if(!fit||fit===3){
  mesh(p,new T.CylinderGeometry(.567,.679,.342,32),fabric,0,.946,0,1,1,.76);
  cyl(p,white,0,.815,0,.681,.043,.523)
 }
 if(fit===1)box(p,fabric,0,1.04,.382,.7,.548,.172);
 if(fit===2)mesh(p,new T.CylinderGeometry(.52,.785,.5,32),fabric,0,.908,0,1,1,.795);
 if(fit===3)ring(p,fabric,0,1.533,0,.501,.192).rotation.x=pi/2;
 const arms=[];
 for(const s of [-1,1]){
  if(fit===1)box(p,fabric,.308*s,1.343,.376,.111,.48,.115);
  if(fit===3)cyl(p,white,.15*s,1.34,.46,.02,.323);
  const a=group(p,s*.473,1.435,0);a.rotation.z=s*.46;arms.push(a);
  ball(a,flesh,0,-.446,.024,.16,.334,.194);
  ball(a,fit===1?white:fabric,0,-.179,0,.215,.309,.253);
  ball(a,flesh,0,-.651,.063,.18,.204,.187);
  ball(a,flesh,-s*.084,-.602,.187,.077,.087,.077);
  ball(p,flesh,s*.3,.485,0,.188,.379,.205);
  ball(p,brown,s*.281,.694,.007,.302,.27,.33);
  cyl(p,white,s*.303,.311,0,.199,.216);
  ball(p,shoes,s*.324,.181,.087,.291,.192,.367);
  ball(p,fabric,s*.322,.089,.094,.301,.091,.36);
  ball(p,white,s*.326,.232,.252,.222,.112,.196)
 }
 if(v[3])ring(p,gold,0,1.558,.12,.436,.029).rotation.x=1.16;
 star(p,0,1.125,.49,.152,[white,'#4de5fe','#f370fd',gold][v[3]||0]);
 p.userData={head:hd,arms};return p
}
function shadow(parent,x,z,w,d){
 const a=document.createElement('canvas');a.width=a.height=96;
 const g=a.getContext('2d'),f=g.createRadialGradient(48,48,0,48,48,48);
 f.addColorStop(0,'#46253887');f.addColorStop(.55,'#52243844');f.addColorStop(1,'#47142100');g.fillStyle=f;g.fillRect(0,0,96,96);
 const s=mesh(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex(a),transparent:true,depthWrite:false}),x,.018,z);
 s.rotation.x=-pi/2
}
function restaurant(scene,w,h,data){
 const portrait=h>w*.84,angle=portrait?.699:.644;
 const view=portrait?11.5:15;
 const height=view*h/w,sz=Math.min(view/11.5,height/10);
 const camera=new T.OrthographicCamera(-view/2,view/2,height/2,-height/2,.01,140);
 camera.position.set(0,40*Math.sin(angle),40*Math.cos(angle));camera.lookAt(0,0,0);
 const project=(x,y,lift)=>[view*(x/100-.5),(height*(y/100-.5)+lift*Math.cos(angle))/Math.sin(angle)];
 const origin=project(50,27,0)[1];
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const g=canvas.getContext('2d');
 g.fillStyle='#eca870';g.fillRect(0,0,128,128);g.fillStyle='#f9dabc';g.fillRect(0,0,64,64);g.fillRect(64,64,64,64);
 g.strokeStyle='#90543636';g.lineWidth=2;g.strokeRect(0,0,64,64);g.strokeRect(64,64,64,64);
 const tile=tex(canvas);tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(9,12);
 const floor=mesh(scene,new T.PlaneGeometry(20,31),new T.MeshLambertMaterial({map:tile}),0,0,origin+15.5);
 floor.rotation.x=-pi/2;
 const wall=group(scene,0,0,origin);
 box(wall,'#ffa67a',0,4,-.24,24,8,.4);
 box(wall,'#ad5532',0,.45,0,20,.9,.21);box(wall,'#ffdc96',0,.96,.03,20,.123,.267);
 for(let x=-7;x<8;x+=.5)box(wall,'#e49c49',x,.419,.098,.435,.85,.134);
 for(const s of [-1,1]){
  const a=group(wall,s*view*.326,0,0);
  box(a,white,0,2.94,.019,3.19,3.144,.15);
  box(a,'#7bdfff',0,2.94,.117,2.9,2.878,.095);
  for(let i=0;i<3;i++)ball(a,white,-.927+i*.384,2.493+i%2*.163,.183,.362,.314,.095);
  box(a,white,0,2.94,.23,.128,2.914,.128);box(a,white,0,2.94,.23,2.914,.118,.14);
  box(a,'#a95135',0,1.404,.22,3.45,.204,.65);
  for(let i=0;i<4;i++){
   const red=i%2?'#fb5f72':white;
   const x=(i-1.5)*.85;
   box(a,red,x,4.36,.466,.853,.156,1.1).rotation.x=.31;
   ball(a,red,x,4.1,.984,.42,.266,.133)
  }
  const pot=(x,z,scale)=>{
   const p=group(scene,x,0,z);p.scale.setScalar(scale);
   mesh(p,new T.CylinderGeometry(.39,.251,.565,16),'#f87562',0,.282,0);
   cyl(p,white,0,.552,0,.405,.107);shadow(p,0,0,1.38,1.3);
   for(let i=0;i<7;i++){
    const r=i*2.4;
    ball(p,i%2?'#54be74':'#8dd250',Math.sin(r)*.276,.83+i*.064,Math.cos(r)*.226,.163,.523,.189).rotation.z=-Math.sin(r)*.8
   }
  };
  pot(s*(view/2-.52),origin+1.13,.92);pot(s*(view/2-.519),height*.74,.91)
 }
 for(let j=0;j<15;j++){
  const u=j/14;
  const light=ball(wall,j%2?'#ffe666':'#fffbd5',(u-.5)*view,portrait?6.06-Math.sin(u*pi)*.96:2.87-Math.sin(u*pi)*.39,.33,.102);
  light.scale.multiplyScalar(portrait?1:.8)
 }
 const actors=[],pieces=[];
 for(let i=0;i<6;i++){
  const chair=i<3,p=group(scene);p.scale.setScalar(sz);
  const update=()=>{
   const [x,y]=data.layout[i];
   const [wx,wz]=project(x,y,(chair?1.14:1.22)*sz);
   p.position.set(wx,0,wz)
  };
  update();pieces.push(update);
  const seat=i%3,trim=['#df5265','#5f9fda','#8c72d1'][seat];
  const width=chair?1.84:2.93,depth=chair?1.7:1.84;
  shadow(p,0,.09,width*1.53,depth*1.79);
  for(const x of [-1,1])for(const z of [-1,1]){
   cyl(p,'#904524',x*width*.364,.523,z*depth*.36,.102,1.05)
  }
  if(chair){
   box(p,'#aa4b28',0,.89,0,width,.23,depth);
   ball(p,trim,0,1.075,0,1.098,.25,1.015);
   box(p,'#a0492c',0,1.621,-.755,1.913,1.471,.275);
   ball(p,trim,0,1.946,-.654,1.15,.864,.282);
   const guest=data.tables?.[i];
   if(guest){
    const ch=character(guest.look,guest.person%4,true);p.add(ch);
    ch.scale.setScalar(.57);ch.position.set(0,1.22,.48);
    ch.userData.head.rotation.x=-.42;
    actors.push(ch)
   }
  }else{
   cyl(p,'#b05829',0,1.064,0,1.666,.329,1.36);
   cyl(p,'#ffce7e',0,1.247,0,1.705,.19,1.403);
   cyl(p,'#fff5dc',0,1.354,0,1.531,.044,1.235);
   cyl(p,trim,0,1.398,0,.812,.07,.742);
   cyl(p,white,0,1.447,0,.743,.066,.663);
   for(const s of [-1,1]){box(p,'#aca3af',s*1.056,1.417,0,.081,.07,.74);ball(p,'#d7d9df',s*1.056,1.426,-.34,.136,.046,.207)}
  }
 }
 return {camera,actors,move(){pieces.forEach(update=>update())}}
}
export function theater(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 const output=renderer.domElement;output.className='live3d';output.setAttribute('aria-hidden','true');
 const scene=new T.Scene();
 let view,camera,actors=[],owner,mode='',sig='',raf=0,drag,start=0,angle=.13,blocked=false,prev=0;
 function clear(){
  cancelAnimationFrame(raf);owner?.classList.remove('view3d');
  output.remove();scene.traverse(o=>{
   if(o.geometry&&!base.has(o.geometry))o.geometry.dispose();
   if(o.material?.map){o.material.map.dispose();o.material.dispose()}
  });
  scene.clear();actors=[];owner=null;mode='';sig=''
 }
 function lights(){
  scene.add(new T.HemisphereLight(0xfffaff,0xffdccf,1.78));
  add(scene,new T.DirectionalLight(0xffeedf,1.02),-.5,.6,5);
  add(scene,new T.DirectionalLight(0xfff2db,1.54),-4,7,4);
  add(scene,new T.DirectionalLight(0xb4dbff,.71),6,2,2);
  add(scene,new T.DirectionalLight(0xffdeed,2.83),1,4,-4)
 }
 function frame(t){
  if(!owner?.isConnected||owner.closest('[hidden]')){clear();return}
  raf=requestAnimationFrame(frame);
  const calm=document.body.classList.contains('calm');
  if(!drag&&t-prev<(mode==='shop'?74:35))return;
  prev=t;
  if(document.hidden)return;
  const s=calm?0:t*.001;
  actors.forEach((p,i)=>{
   if(mode==='dish'){
    p.rotation.y=angle+.38*s;
    p.position.y=Math.sin(s*2.2)*.06;
    return;
   }
   p.userData.head.rotation.y=.071*Math.sin(1.72*s+i);
   p.userData.head.rotation.z=.052*Math.sin(1.49*s+i+.63);
   if(mode!=='shop'){
    p.rotation.y=angle+.093*Math.sin(s);
    p.position.y=Math.sin(s*2.6)*.032;
    p.userData.arms[1].rotation.z=.51+.09*Math.sin(s*2.7)+Math.max(0,Math.sin(s*.9)-.74)*6
   }
  });
  renderer.render(scene,camera)
 }
 function dishModel(data){
  const g=new T.Group();
  const src=document.getElementById('platter');
  if(data.kind==='pizza'){
   const sc=[0.86,1,1.08][data.dish?.size??1]||1;
   g.scale.setScalar(sc);
   cyl(g,'#c6783b',0,0,0,2.35,.16);
   cyl(g,'#f2be7a',0,.09,0,2.2,.08);
   const rimCol=data.dish?.base==='charcoal'?'#4a4454':data.dish?.base==='green'?'#7ab849':'#e09138';
   ring(g,rimCol,0,.22,0,1.88,.22).rotation.x=pi/2;
   if(src){
    const flat=document.createElement('canvas');flat.width=flat.height=512;
    flat.getContext('2d').drawImage(src,90,90,720,720,0,0,512,512);
    const topMat=new T.MeshLambertMaterial({map:tex(flat),transparent:true});
    const disc=mesh(g,new T.CylinderGeometry(1.86,1.86,.12,48),topMat,0,.22,0);
    disc.rotation.y=-pi/2;
   }
   shadow(g,0,0,5.2,5.2);
  }else{
   const sc=[0.84,0.96,1.05,1.12][data.dish?.cupSize??1]||0.96;
   g.scale.setScalar(sc);
   const shape=data.dish?.cupShape||0;
   const rTop=shape===1?1.18:shape===2?.88:1.05;
   const rBot=shape===1?.86:shape===2?.72:.76;
   const hCup=shape===2?2.85:2.35;
   cyl(g,'#eef8fc',0,-.05,0,1.32,.09);
   const drinkCols={
    black:'#d4955c',browntea:'#a35a2a',taro:'#b484f0',cocoa:'#8e533c',berry:'#f584a8',galaxy:'#9577ff',
    matcha:'#84c454',matchaBean:'#72b548',matchaGold:'#b7db50',coffee:'#8f5939',bacxiu:'#e3c9a4',latte:'#c98f56',
    mocha:'#6f3e28',peach:'#ff9f54',lychee:'#ffbed0',melon:'#a8df65',blue:'#8a7cf0',honey:'#f7b334',coconut:'#f6efe0',
    orange:'#ff9624',watermelon:'#ff4d6d',mangoJuice:'#ffc11c',grape:'#984cd9'
   };
   const col=drinkCols[data.dish?.flavor]||'#d4955c';
   const cupGeo=new T.CylinderGeometry(rTop,rBot,hCup,36,1,false);
   mesh(g,cupGeo,new T.MeshPhongMaterial({color:col,shininess:60,transparent:true,opacity:.92}),0,hCup/2,0);
   const glassGeo=new T.CylinderGeometry(rTop+.06,rBot+.05,hCup+.08,36,1,true);
   mesh(g,glassGeo,new T.MeshPhongMaterial({color:'#ffffff',shininess:120,transparent:true,opacity:.24,side:T.DoubleSide}),0,hCup/2,0);
   // Pearls / toppings at bottom
   if(data.dish?.extras?.length){
    for(let i=0;i<14;i++){
     const a=i*2.39,rr=.18+(i%4)*.15;
     ball(g,'#3b222c',Math.cos(a)*rr,.24+(i%3)*.16,Math.sin(a)*rr,.14);
    }
   }
   // Cream / foam
   if(data.dish?.foam>0||data.dish?.extras?.includes('cream')||data.dish?.extras?.includes('cheeseFoam')){
    const fc=data.dish?.foam===2||data.dish?.extras?.includes('cheeseFoam')?'#fff0b5':data.dish?.foam===3?'#9ad964':'#fff8ea';
    ball(g,fc,0,hCup+.14,0,rTop*.84,.36,rTop*.84);
    ball(g,fc,0,hCup+.42,0,rTop*.55,.32,rTop*.55);
   }
   // Lid
   if((data.dish?.lid||0)!==1){
    const dome=new T.SphereGeometry(rTop+.04,28,16,0,pi*2,0,pi/2);
    mesh(g,dome,new T.MeshPhongMaterial({color:'#eefcff',shininess:110,transparent:true,opacity:.35}),0,hCup+.02,0);
    if(data.dish?.lid===2){
     for(const s of [-1,1])ball(g,'#eefcff',s*.62,hCup+.78,0,.28);
    }
   }
   ring(g,'#e8f8ff',0,hCup+.04,0,rTop+.06,.07).rotation.x=pi/2;
   // Straw
   const stCols=['#1ac6cf','#ff538d','#9659ed','#f58e10','#3ec96d','#26345e'];
   const straw=cyl(g,stCols[data.dish?.straw||0]||'#1ac6cf',.3,hCup+.65,0,.11,1.65);
   straw.rotation.z=-.24;
   shadow(g,0,0,3.2,3.2);
  }
  return g;
 }
 function render(el,type,data){
  if(!el||!el.isConnected||!el.clientWidth||!el.clientHeight){if(owner)clear();return}
  const w=el.clientWidth,h=el.clientHeight;
  const key=[w,h,type,data.hero,...(data.look||[]),data.serial].join();
  if(owner===el&&key===sig){if(mode==='shop')view.move();return}
  clear();lights();sig=key;owner=el;mode=type;
  el.append(output);el.classList.add('view3d');
  const ratio=Math.min(window.devicePixelRatio||1,1.85,1150/Math.max(w,h));
  renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
  if(type==='shop'){
   view=restaurant(scene,w,h,data);camera=view.camera;actors=view.actors
  }else if(type==='dish'){
   const model=dishModel(data);scene.add(model);actors=[model];
   const size=5.2;
   camera=new T.OrthographicCamera(-size*w/h/2,size*w/h/2,size/2,-size/2,.01,60);
   camera.position.set(0,data.kind==='pizza'?6.2:3.2,9.5);
   camera.lookAt(0,data.kind==='pizza'?.2:1.25,0);
  }else{
   const actor=character(data.look,data.hero);scene.add(actor);actors=[actor];
   const size=Math.max(4.76,4.37*h/w)*(type==='editor'?1.11:1);
   camera=new T.OrthographicCamera(-size*w/h/2,size*w/h/2,size/2,-size/2,.01,60);
   camera.position.set(0,3.18,14);camera.lookAt(0,type==='editor'?1.966:2.18,0);
   shadow(scene,0,0,2.405,2.116)
  }
  renderer.render(scene,camera);raf=requestAnimationFrame(frame)
 }
 output.addEventListener('pointerdown',e=>{
  if(mode==='shop')return;
  drag={x:e.clientX};start=angle;blocked=false;output.setPointerCapture(e.pointerId)
 });
 output.addEventListener('pointermove',e=>{
  if(!drag)return;
  const delta=e.clientX-drag.x;
  if(Math.abs(delta)>5)blocked=true;
  if(blocked)angle=start+delta*.015
 });
 output.addEventListener('lostpointercapture',()=>drag=null);
 output.addEventListener('click',e=>{if(blocked){e.preventDefault();e.stopPropagation();blocked=false}});
 return {render,clear}
}

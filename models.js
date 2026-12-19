import {gait} from './locomotion.js?v=af12944898a4';
import {makePet,animatePet} from './pets.js?v=af12944898a4';
import {adorn} from './finery.js?v=af12944898a4';
import {hairPaint,fabrics,eyes,makeup,heightOf,skinOf,lookFor} from './closet.js?v=af12944898a4';
import * as T from './three.module.min.js?v=af12944898a4';
import {RoundedBoxGeometry} from './rounded.js?v=af12944898a4';
import {inks,straws,thumb} from './food-art.js?v=af12944898a4';
import {places} from './shop.js?v=af12944898a4';
export const pi=Math.PI;
export const wood=0xab542c,oat=0xffefd2,honey=0xeaa05a,ivory=0xfffaf1,brass=0xf4ae43,red=0xe9442b,espresso=0x492b28,navy=0x24414c,green=0x168780,peach=0xff8292;
export const teaColors={black:0xde975b,berry:0xf57998,matcha:0x88ab45,taro:0xb492ed,peach:0xffa744,cocoa:0x744434,melon:0x77ce89,coconut:0xffefd2,honey:0xffad16,coffee:0x9b5536,blue:0x7d89ee,galaxy:0x7455ed};
export const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g};
const V=(x,y,z)=>new T.Vector3(x,y,z);
export function studio({compact=false}={}){
 const materials=new Map(),geos=new Map(),textures=new Map(),dynamicLabels=[];
 function cached(map,key,make){if(!map.has(key)){const obj=make();obj.shared=true;map.set(key,obj)}return map.get(key)}
 const satinSpec=new T.Color(0x3a3448);
 const mat=c=>c.isMaterial?c:cached(materials,c.isColor?c.getHex():c,()=>new T.MeshPhongMaterial({color:c,shininess:22,specular:satinSpec}));
 const glow=c=>cached(materials,'g'+c,()=>new T.MeshBasicMaterial({color:c}));
 function mesh(p,geo,c,x,y,z){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);p.add(m);return m}
 const geo=(key,make)=>cached(geos,key,make);
 function box(p,x,y,z,w,h,d,c,r=0){
  if(compact&&r<.035)r=0;
  const a=r?geo([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)):geo('cube',()=>new T.BoxGeometry());
  const m=mesh(p,a,c,x,y,z);if(!r)m.scale.set(w,h,d);return m
 }
 function cyl(p,x,y,z,r,h,c,b=r,n=28){
  if(compact)n=Math.min(n,10);
  const ratio=b/r,shape=geo('c'+n+'-'+ratio,()=>new T.CylinderGeometry(1,ratio,1,n));
  const m=mesh(p,shape,c,x,y,z);m.scale.set(r,h,r);return m
 }
 function ball(p,x,y,z,a,b,d,c,seg=18){
  if(compact)seg=Math.min(seg,Math.max(a,b,d)>.4?10:7);
  const m=mesh(p,geo('b'+seg,()=>new T.SphereGeometry(1,seg,Math.max(compact?4:8,seg*.7|0))),c,x,y,z);m.scale.set(a,b,d);return m
 }
 function ring(p,x,y,z,r,t,c,flat=false,n=32){
  if(compact)n=Math.min(n,14);
  const m=mesh(p,geo('r'+n+'-'+(t/r),()=>new T.TorusGeometry(1,t/r,compact?4:8,n)),c,x,y,z);
  m.scale.setScalar(r);if(flat)m.rotation.x=-pi/2;return m
 }
 function bar(p,start,end,r,c){
  const a=V(...start),b=V(...end),mid=a.clone().lerp(b,.5);
  const m=cyl(p,...mid.toArray(),r,a.distanceTo(b),c,r,10);
  m.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize());return m
 }
 function tex(key,w,h,paint,ephemeral=false){
  if(ephemeral&&!textures.has(key)){
   dynamicLabels.push(key);
   if(dynamicLabels.length>48){
    const old=dynamicLabels.shift(),t=textures.get(old);
    if(t){
     for(const [mk,mv] of materials)if(mv.map===t){mv.dispose();materials.delete(mk)}
     t.dispose();textures.delete(old)
    }
   }
  }
  return cached(textures,key,()=>{
   const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h,c);
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=compact?1:4;return t
  })
 }
 function flat(p,x,y,z,w,h,t,lay=false,transparent=false){
  const m=mesh(p,geo('rect',()=>new T.PlaneGeometry()),cached(materials,t.uuid+transparent,()=>new T.MeshBasicMaterial({map:t,transparent,alphaTest:transparent?.005:.45,depthWrite:!transparent})),x,y,z);
  m.scale.set(w,h,1);if(lay)m.rotation.x=-pi/2;return m
 }
 function label(p,x,y,z,w,h,txt,fg='#fff4d9',bg=null){
  const W=768,H=Math.max(64,Math.round(W*h/w));
  return flat(p,x,y,z,w,h,tex([txt,fg,bg,H].join('_'),W,H,(g,w,h)=>{
   if(bg){g.fillStyle=bg;g.beginPath();g.roundRect(0,0,w,h,h*.45);g.fill()}
   g.font=(h*(bg?.62:.82))+'px Nunito, sans-serif';g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w*.5,h*.535,w*(bg?.88:.98))
  },true),false,true)
 }
 function shade(p,x,y,z,w,d=w){
  return flat(p,x,y,z,w,d,tex('shadow',128,128,g=>{
   const a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#45180583');a.addColorStop(.5,'#61220548');a.addColorStop(1,'#61220500');g.fillStyle=a;g.fillRect(0,0,128,128)
  }),true,true)
 }
 // Merge opaque static meshes into one vertex-colored geometry. Animated pieces and sign textures remain separate.
 function batch(p,unlit=false){
  p.updateWorldMatrix(true,true);
  const inverse=p.matrixWorld.clone().invert(),all=[];let n=0,vertices=0;
  p.traverse(m=>{if(m.isMesh&&(unlit===true?m.material.isMeshBasicMaterial:m.material.isMeshLambertMaterial||m.material.isMeshPhongMaterial)&&!m.material.map&&!m.material.transparent&&!m.material.vertexColors&&!m.material.flatShading){
   all.push(m);vertices+=m.geometry.attributes.position.count;n+=(m.geometry.index||m.geometry.attributes.position).count
  }});
  if(!n)return;
  // Preserve shared vertices of indexed primitives when merging static geometry.
  const indices=vertices>65535?new Uint32Array(n):new Uint16Array(n);
  const a=new Float32Array(vertices*9),v=V(0,0,0);let offset=0,cursor=0;
  for(const m of all){
   const matrix=new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld);
   const normal=new T.Matrix3().getNormalMatrix(matrix),g=m.geometry,c=m.material.color;
   const total=(g.index||g.attributes.position).count;
   const base=offset/9;
   for(let i=0;i<total;i++)indices[cursor++]=base+(g.index?g.index.getX(i):i);
   for(let k=0;k<g.attributes.position.count;k++){
    v.fromBufferAttribute(g.attributes.position,k).applyMatrix4(matrix).toArray(a,offset);
    v.fromBufferAttribute(g.attributes.normal,k).applyNormalMatrix(normal).toArray(a,offset+3);
    c.toArray(a,offset+6);offset+=9
   }
   m.removeFromParent();if(!g.shared)g.dispose()
  }
  const b=new T.BufferGeometry(),data=new T.InterleavedBuffer(a,9);
  ['position','normal','color'].forEach((key,i)=>b.setAttribute(key,new T.InterleavedBufferAttribute(data,3,i*3)));
  b.setIndex(new T.BufferAttribute(indices,1));
  if(unlit===true)return mesh(p,b,cached(materials,'emissiveBatch',()=>new T.MeshBasicMaterial({vertexColors:true})),0,0,0);
  mesh(p,b,cached(materials,'batch',()=>compact?new T.MeshLambertMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,shininess:22,specular:satinSpec})),0,0,0)
 }
 function clear(p){
  p.traverse(o=>{if(o.isMesh){if(!o.geometry.shared)o.geometry.dispose();if(!o.material.shared){o.material.map?.dispose();o.material.dispose()}}});p.clear()
 }
 function dispose(p){clear(p);dynamicLabels.length=0;for(const cache of [materials,textures,geos]){cache.forEach(t=>t.dispose());cache.clear()}}
 function plant(p,x,y,z,s=1,c=ivory){
  const a=group(p,x,y,z);a.scale.setScalar(s);shade(a,0,.008,0,.72);
  cyl(a,0,.16,0,.21,.32,c,.155);cyl(a,0,.316,0,.22,.066,c);
  cyl(a,0,.355,0,.18,.01,espresso);
  for(let k=0;k<14;k++){
   const f=group(a);f.rotation.y=k*2.4;const b=group(f,0,.337,0);b.rotation.z=.32+(k%5)*.24;
   const h=.72-((k*7)%5)*.083;ball(b,0,h*.46,0,.112,h*.51,.045,[0x46882c,0x91bb39,0x299953,0x55aa37][k%4],8)
  }
  return a
 }
 function bottle(p,x,y,z,h,c,key=''){
  const b=group(p,x,y,z);b.scale.setScalar(h);
  shade(b,0,.005,0,.65);cyl(b,0,.33,0,.193,.64,c);ball(b,0,.63,0,.194,.12,.194,c);cyl(b,0,.815,0,.082,.22,c);
  cyl(b,0,.944,0,.104,.108,brass);cyl(b,0,.35,0,.195,.29,oat);
  if(key)label(b,0,.355,.199,.29,.17,key,'#713e32');
  else ball(b,0,.35,.195,.067,.083,.009,c)
 }
 function cup(p,x,y,z,s=1){
  const b=group(p,x,y,z);b.scale.setScalar(s);
  cyl(b,0,.15,0,.121,.3,ivory,.09);ring(b,0,.298,0,.121,.008,oat,true);
  cyl(b,0,.299,0,.111,.004,0xdeb996);cyl(b,0,.15,0,.116,.1,green,.104);
  ball(b,0,.15,.11,.033,.036,.008,oat);return b
 }
 const metal=l=>[0xffc145,0xc6e3ff,0xf39485,0xfff5e6,0x46345a][l?.[45]]||brass;
 function jewel(p,x,y,z,r,id,l,shine=true){
  const g=group(p,x,y,z),hue=[0,0x45dafa,0xff3475,0xa052fc,0x10ce89,0xffa52d,0xb0ecff][id]||0x47e5ff;
  ring(g,0,0,-r*.18,r*.94,r*.19,metal(l),false,20);
  for(const [px,py] of [[-.72,.72],[.72,.72],[-.72,-.72],[.72,-.72]])ball(g,px*r,py*r,r*.08,r*.17,r*.17,r*.17,metal(l),8);
  const stone=mesh(g,geo('crystal',()=>new T.OctahedronGeometry(1)),cached(materials,'jewel'+id,()=>new T.MeshPhongMaterial({color:hue,emissive:new T.Color(hue).multiplyScalar(.42),specular:0xffffff,shininess:180,flatShading:true})),0,0,0);
  stone.scale.set(r,r*(id===4?1.48:1.1),r*.82);stone.rotation.set(.17,.27,.17);
  ball(g,-r*.26,r*.3,.71*r,.21*r,.25*r,.09*r,glow(0xffffff),10);
  ball(g,r*.24,-r*.24,.64*r,.11*r,.11*r,.06*r,glow(0xfff4d6),8);
  if(shine){
   const glint=star(g,.68*r,.78*r,.72*r,r*.98,0xfffef7);
   glint.rotation.z=-.21
  }
  return g
 }
 const orb=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c);
 function petModel(parent,pet){
  return makePet(parent,pet,{group,ball,bar,cyl,ring,glow,jewel,batch,mesh})
 }
 function star(p,x,y,z,r,c){
  const g=group(p,x,y,z);
  const shape=geo('glint',()=>{
   const outline=new T.Shape();
   outline.moveTo(0,1);
   for(const [x,y] of [[-.17,.18],[-.78,0],[-.17,-.18],[0,-1],[.17,-.18],[.78,0],[.17,.18]])outline.lineTo(x,y);
   outline.closePath();
   const geometry=new T.ShapeGeometry(outline);
   // Explicit reverse faces for the CPU renderer, in the same draw call.
   const indices=Array.from(geometry.index.array);
   geometry.setIndex(indices.concat(indices.slice().reverse()));
   return geometry
  });
  mesh(g,shape,glow(c),0,0,0).scale.setScalar(r);
  g.userData.twinkle=true;
  return g
 }
 function chef(parent,hero,look=[],name='',customer=false,armed=false,hands=null,rig=null){
  const rigged=!!rig,arenaKit=rig==='arena';
  if(hero===0||hero===1)look=lookFor(hero,look);
  const hue=[0xff5297,0x4462c6,0xaa55de,0xffad29][hero]||0xde567f;
  const color=hairPaint[look[8]]||[hue,0xf69494,0x5197d4,0xe1cebd][look[0]||0]||hue;
  const base=[0xd93667,0x2780cc,0x9a4acd,0x169872][hero],apron=fabrics[look[22]]||[base,0x24afd5,0xffae2c,0xb078ee][look[4]||0]||base;
  const skin=skinOf(look),a=group(parent),top=group(a,0,1.306,0),limbs=[],knees=[];
  const [style,,bang,eyesKind,iris,shape,nose,lip,,blush,brow,glasses,cap,clip,coat,,skirt,shoes,ear,neck,pack,wings]=Array.from({length:22},(_,i)=>look[i+7]||0);
  const [earType,mouth,stud,pendant,tiara,bracelet]=[39,40,41,42,43,44].map(i=>look[i]||0);
  const expression=look[37]||0,pose=look[38]||0;
  const [prank,funHat,costume,silly]=[33,34,35,36].map(i=>look[i]||0);
  const wide=[1,.79,.91,1.11,1.23][look[30]]||1,head=[1,.87,1.085,1.16][look[31]]||1;
  a.scale.set(wide,heightOf(look),1);top.scale.set(head*([1,1.08,.91,.911,1.08][shape]||1)/Math.sqrt(wide),head*([1,.93,1.085,.91,1.042][shape]||1)/Math.sqrt(heightOf(look)),head);
  const bottom=fabrics[look[46]],trim=fabrics[look[49]]||ivory,print=look[48]||0;
  const growth=look[50]||0;
  a.scale.multiplyScalar(1+growth*.052);
  if(growth){
   for(let i=0;i<growth;i++){
    const glint=star(a,[-.59,.61,.53][i],[1.52,1.17,1.74][i],.07,.092,[0xffe469,0xffa2db,0x85ecff][i]);
    glint.rotation.z=.24+i*.16
   }
  }
  const boot=fabrics[look[47]]||[0,0x59d3bf,red,brass][look[5]]||[navy,0xba6544,peach,0xb27644,ivory,brass,0xd9589c,0x1b5496,ivory,0x222743][shoes]||navy;
  const badge=(p,x,y,z,w,k)=>flat(p,x,y,z,w,w,icon(k));

  const cloth=coat||customer?apron:ivory;
  for(const u of [-1,1]){
   const leg=group(a,.132*u,.47,0);limbs.push(leg);
   const sock=skirt===2?(bottom||0x3364a2):skirt===4?ivory:skin;
   const shin=group(leg,0,-.185,0);knees.push(shin);
   cyl(leg,0,-.108,0,.092,.209,sock);
   cyl(shin,0,-.067,0,.086,.199,sock);
   if(skirt!==2)cyl(shin,0,-.074,0,.092,.109,trim);
   if(skirt===0||skirt===2||skirt===4){
    const denim=bottom||(skirt===2?0x4568a4:navy);
    cyl(leg,0,-.096,0,.129,.142,denim,.119);
    cyl(leg,0,-.16,0,.121,.021,new T.Color(denim).lerp(new T.Color(trim),.19))
   }
   if(skirt===4)for(let i=0;i<3;i++)cyl(leg,0,-.129-i*.057,0,.086,.026,bottom||peach);
   box(shin,0,-.183,.045,.232,.152,.315,boot,.061);
   box(shin,0,-.249,.045,.239,.054,.326,trim,.022);
   box(shin,0,-.121,.104,.135,.03,.052,trim,.012);
   if(shoes===1)cyl(shin,0,-.087,0,.112,.194,boot);
   if(shoes===2||shoes===3||shoes===4)badge(shin,0,-.144,.203,.14,shoes===2?'bow':shoes===3?'bear':'heart');
   const arm=group(a,u*.267,.868,0);limbs.push(arm);
   bar(arm,[0,0,0],[u*.064,-.21,.065],.104,cloth);
   if(look[49]||coat===0)bar(arm,[u*.044,-.144,.044],[u*.057,-.186,.058],.11,trim);
   const glove=hands?.indices[0]?hands.palette[0]:skin;
   ball(arm,.062*u,-.24,.075,.097,.099,.096,glove);
   if(hands){
    const {indices,palette}=hands;
    ball(arm,.009*u,-.252,.128,.049,.047,.045,glove);
    bar(arm,[u*.045,-.146,.045],[u*.056,-.183,.056],.108,palette[2]);
    if(indices[3])star(arm,.079*u,-.243,.17,.049,palette[3]);
    if(indices[4]||indices[0]>3)star(arm,.16*u,-.207,.118,.042,indices[4]?palette[4]:brass)
   }
   if(coat===5)for(let i=0;i<3;i++)cyl(arm,.024*u,-.05*i,.02,.106,.019,trim);
   if(coat===6)orb(arm,0,-.029,0,.137,peach)
  }
  cyl(a,0,.71,0,.239,.424,cloth,.276,22);
  cyl(a,0,.433,0,.267,.142,bottom||(skirt===2?0x4568a4:navy),.255);
  if([1,3,5].includes(skirt)||coat===6)for(let i=0;i<(skirt===3?3:1);i++){
   const y=.465+i*.062,r=.386-i*.037;
   cyl(a,0,y,0,.248,.199,bottom||(skirt===5?peach:apron),r,26);cyl(a,0,y-.091,0,r,.021,trim)
  }
  if(!customer||coat===3){
   box(a,0,.641,.243,.397,.4,.104,customer?(bottom||0x5577bd):apron,.042);
   box(a,0,.561,.301,.227,.11,.027,oat,.011);
   for(let u of [-1,1])bar(a,[.175*u,.905,.124],[.133*u,.711,.286],.031,apron)
  }
  if(coat===1||coat===4)for(let u of [-1,1])bar(a,[.194*u,.888,.18],[0,.7,.298],.033,trim);
  if(coat===2){ring(a,0,.869,0,.26,.07,apron,true);for(let u of [-1,1])bar(a,[.1*u,.862,.272],[.066*u,.652,.299],.012,trim)}
  if(coat===4||coat===5)for(let i=0;i<4;i++)orb(a,0,.758-.078*i,.303,.021,brass);
  if(look[49]||coat===0){
   if(customer)cyl(a,0,.521,0,.276,.034,trim,.284,22)
  }
  if(print&&print!==7){
   const z=(!customer||coat===3)?.326:coat>=11?.316:.274;
   if(print===4){
    if(!customer||coat===3){
     for(let y of [.68,.742])box(a,0,y,z,.339,.03,.017,trim,.008)
    }else for(let y of [.621,.711])cyl(a,0,y,0,.318-y*.08,.038,trim,.322-y*.08,28)
   }else{
    const small=coat===4||coat===5;
    badge(a,small?-.114:0,.642,z+.006,small?.124:.202,['','heart','stars','flower','','bear','bow'][print])
   }
  }
  if(bracelet)for(const u of [-1,1]){
   const g=group(limbs[u<0?1:3],.05*u,-.185,.058);g.rotation.z=u*.28;
   ring(g,0,0,0,.107,.016,metal(look),true);
   for(let k=-1;k<2;k++)jewel(g,k*.059,0,.115-Math.abs(k)*.021,k?.019:.036,bracelet,look,k===0)
  }
  if(pendant){
   for(let i=0;i<=20;i++){
    const t=(i-10)/10;
    orb(a,t*.236,.668+t*t*.212,.36-.096*t*t,.016+(i%2)*.005,i%2?metal(look):ivory)
   }
   const front=costume?.509:.389;
   jewel(a,0,.612,front,.078,pendant,look);
   if(pendant===2)badge(a,0,.621,front+.063,.116,'heart');
   if(pendant>=4)for(let u of [-1,1])jewel(a,.117*u,.702,front,.038,pendant===6?u+3:pendant,look)
  }
  const chain=pendant?0:neck||[0,1,6,4][look[3]];
  if(chain){
   for(const u of [-1,1])bar(a,[u*.172,.916,.244],[0,.734,.325],.013,brass);
   if(chain===5)box(a,0,.681,.337,.07,.221,.027,navy);
   else if(chain===6)jewel(a,0,.705,.357,.062,3,look);
   else if(chain===1)orb(a,0,.719,.338,.051,0x29dbea);
   else badge(a,0,.725,.359,.189,['','','bow','heart','sun'][chain]||'heart')
  }
  const bag=pack||look[6];
  if(bag&&silly!==2){
   box(a,0,.69,-.319,.47,.49,.219,(!pack&&[0,0xa75fee,0x358cc5,ivory][bag])||[apron,0x89402b,0xb16d36,ivory,red,green][bag]||apron,.087);
   for(const u of [-1,1])bar(a,[u*.224,.931,.11],[u*.232,.65,-.354],.039,wood);
   if(bag>1)badge(a,0,.68,-.436,.312,['','','bear','cat','berrybits','goldstar'][bag]).rotation.y=pi
  }
  const wing=wings||(look[6]===3?1:0);
  if(wing&&wing<5)for(const u of [-1,1])for(let i=0;i<4;i++){
   const c=wing===4?[red,brass,green,0x9369ea][i]:[0,ivory,0xad86f8,0x423667][wing];
   ball(a,u*(.334+i*.054),.644+i*.086,-.252,.099,.231,.063,c).rotation.z=-u*(.73+i*.052)
  }
  ball(top,0,.04,-.055,.461,.441,.433,color,28);
  ball(top,0,.22,.16,.32,.075,.28,new T.Color(color).lerp(new T.Color(ivory),.28),18);
  ball(top,0,-.036,.081,.413,.366,.379,skin,28);
  for(let i=-2;i<=2;i++)ball(top,.118*i,-.026,-.346+.015*i*i,.107,style===3?.544:.227,.098,color);
  if(style===6){
   ball(top,0,.27,-.453,.14,.155,.135,peach);
   ball(top,0,.123,-.592,.178,.416,.194,color).rotation.x=-.32;
   ball(top,0,.395,-.457,.158,.163,.16,color)
  }
  const eyeGlow=new T.Color(eyes[iris]||espresso).lerp(new T.Color(0xffffff),.46);
  for(const u of [-1,1]){
   const x=u*.155,eyec=eyes[iris]||espresso;
   if(eyesKind===3||expression===6||([2,4].includes(expression)&&u===1))mesh(top,new T.TorusGeometry(.053,.012,8,16,pi),espresso,x,-.056,.446);
   else{
    const sy=eyesKind===2?.068:eyesKind===4?.037:eyesKind===5?.107:.089;
    if([4,5,12,13,14,15].includes(look[15]))ball(top,x,-.044,.425,.074,sy+.006,.028,ivory,20);
    ball(top,x,-.04,.428,.071,sy+.004,.031,espresso,20);
    ball(top,x,-.044,.449,.059,sy*.9,.018,eyec,20);
    ball(top,x,-.044-sy*.36,.458,.038,sy*.34,.012,eyeGlow,14);
    ball(top,x,-.042,.461,.034,sy*.62,.012,0x22142b,16);
    ball(top,x-.018,-.038+sy*.44,.475,.02,.022,.009,glow(0xffffff),10);
    ball(top,x+.022,-.048-sy*.26,.474,.011,.011,.007,glow(0xfffcee),8);
    if(eyesKind===1||eyesKind===5)orb(top,x+.016,-.042+sy*.15,.476,.01,glow(0xffffff))
   }
   ball(top,x,.079,.418,.061,.011,.019,espresso).rotation.z=u*([-.17,0,.4,-.41][brow]||0);
   if(blush<3)ball(top,u*.247,-.13,.37,.065,.028,.016,blush===1?0xfb8852:0xff8885);
   if(blush===2)for(let i=0;i<3;i++)orb(top,u*(.206+i*.033),-.128-(i%2)*.024,.403-i*.016,.01,wood);
   if(blush===3||blush===4)badge(top,u*.252,-.132,.414,.091,blush===3?'heart':'goldstar');
   if(glasses&&!prank){
    const rim=[0,espresso,brass,peach,navy][glasses];
    ring(top,x,-.036,.487,.112,.011,rim);if(glasses===4)ball(top,x,-.036,.482,.112,.106,.013,navy);
    box(top,0,-.024,.478,.092,.012,.017,rim)
   }
   const locks=style===1||style===3;
   ball(top,u*.389,locks?-.049:.04,.155,.096,style===3?.392:locks?.288:.199,.129,color).rotation.z=u*.12;
   if(style===2||!style&&hero===2)ball(top,u*.43,.169,-.13,.194,style===2?.191:.256,.19,color);
   if(style===7){
    for(let i=0;i<6;i++){
     const lock=ball(top,u*(.422+.045*Math.sin(i*1.6)),.083-i*.106,.133+i*.015,.081,.106,.097,color);
     lock.rotation.z=(i%2?1:-1)*u*.56
    }
    badge(top,u*.462,-.365,.319,.135,'bow')
   }
   if(style===5)for(let i=0;i<5;i++)orb(top,u*(.389+.024*Math.cos(i)),.306-i*.124,.117,.126,color);
   if(earType){
    const point=earType>=3,rx=point?.141:earType===2?.104:.073,ry=point?.075:.098;
    const pin=group(top,.422*u,-.098,.197);pin.rotation.z=u*(point?[.42,.85,.1][earType-3]:.12);
    ball(pin,0,0,0,rx,ry,.069,skin);
    ball(pin,0,0,.051,rx*.67,ry*.67,.029,earType===4?0xf487ac:0xe68773);
    if(point)cyl(pin,u*.119,0,0,.005,.19,skin,.073,8).rotation.z=-u*pi/2
   }
   if(stud){
    const x=u*.436,drop=.237+(stud%3)*.033;
    orb(top,x,-.13,.302,.032,ivory);
    bar(top,[x,-.134,.303],[x,-drop,.322],.008,metal(look));
    jewel(top,x,-drop,.332,.052,stud,look);
    if(stud>=3)orb(top,x,-drop-.076,.322,.024,stud===5?ivory:metal(look));
    if(stud===6)jewel(top,x,-.179,.333,.029,1,look)
   }
   const gem=stud?0:ear||[0,1,4,5][look[2]];
   if(gem){const ex=u*.394;orb(top,ex,-.129,.277,.022,brass);bar(top,[ex,-.144,.28],[ex,-.198,.267],.008,brass);
    if(gem===1)orb(top,ex,-.211,.266,.041,ivory);else if(gem===2)ring(top,ex,-.204,.276,.05,.012,brass);
    else badge(top,ex,-.213,.28,.119,gem===4?'heart':gem===5?'goldstar':'berrybits')
   }
   if(cap===2||!cap&&!look[1]&&hero===3)cyl(top,u*.262,.37,-.045,.01,.26,hero?0x226c79:navy,.16,4).rotation.z=-u*.26;
   if(cap===3){ball(top,u*.217,.504,0,.098,.29,.093,ivory).rotation.z=-u*.18;ball(top,u*.217,.54,.061,.057,.193,.047,peach).rotation.z=-u*.18}
  }
  if(hero===1&&style===0&&!cap&&!funHat&&!tiara){
   for(const s of [-1,1])ball(top,s*.048,.425,.046,.063,.124,.072,color).rotation.z=-s*.74
  }
  const count=bang===3?7:5;
  for(let i=0;i<count;i++){
   const x=(i-(count-1)/2)*(.689/count);
   const m=ball(top,x,.229+(bang===4?.032*Math.cos(i*3):0),.361-.034*(x/.134)**2,.525/count,bang===2?.092+Math.abs(x)*.291:.127,.077,color,16);
   m.rotation.z=bang===0?-.44:bang===2?Math.sign(x)*.58:bang===5?.81:0;
   ball(top,x-.026,.249,.432-.031*(x/.134)**2,.023,.012,.008,new T.Color(color).lerp(new T.Color(ivory),.23))
  }
  if(clip&&clip<=5)badge(top,.29,.189,.385,.212,['','flower','bow','goldstar','heart','berrybits'][clip]);
  if(nose!==3)ball(top,0,-.093,.465,nose===1?.033:.019,nose===1?.022:.015,.013,nose===2?peach:new T.Color(skin).multiplyScalar(.78));
  const lipstick=lip?(makeup[lip]||espresso):([4,5,12,13,14,15].includes(look[15])?0xff998d:espresso);
  if(mouth>0&&mouth<7){
   const c=lip?lipstick:espresso;
   if(mouth===1||mouth===2||mouth===6){
    const n=mouth===2?2:1;
    for(let i=0;i<n;i++)mesh(top,new T.TorusGeometry(n===2?.035:.057,.013,8,16,pi),c,(i-(n-1)*.5)*.071,-.166,.447).rotation.z=mouth===6?0:pi
   }else if(mouth===4){
    for(const u of [-1,1])ball(top,u*.024,-.17,.461,.042,.026,.019,lip?c:0xc13657).rotation.z=u*.42;
    ball(top,0,-.19,.461,.046,.021,.021,lip?c:0xd73964)
   }else{
    ball(top,0,-.179,.439,.089,.045,.031,c);
    if(mouth===3)for(const u of [-1,1])box(top,u*.021,-.186,.472,.038,.061,.026,ivory,.007);
    else ball(top,0,-.169,.457,.078,.031,.02,ivory)
   }
  }else if(mouth===7||expression===1||expression===4){
   ball(top,0,-.168,.447,.079,.049,.021,0x6f2430);
   const tongue=group(top,0,-.173,.47);tongue.rotation.z=expression===4?.42:-.08;
   ball(tongue,0,-.044,.002,.052,.065,.018,0xff5877);
   bar(tongue,[0,-.017,.02],[0,-.06,.022],.004,0xbc3457);
   ball(tongue,.024,-.07,.018,.011,.006,.003,0xffadc0)
  }else if(expression===3){
   for(const u of [-1,1])ball(top,u*.019,-.171,.461,.034,.022,.025,lip?lipstick:0xe74672).rotation.z=u*.43;
   badge(top,.13,-.182,.535,.104,'heart')
  }else if(expression===5)ball(top,0,-.182,.44,.038,.048,.014,espresso);
  else if(expression===6){ball(top,0,-.164,.446,.086,.069,.018,0x892e40);ball(top,0,-.189,.459,.056,.035,.009,0xff6988)}
  else if(expression===7){
   for(const u of [-1,1])ball(top,.221*u,-.146,.335,.123,.097,.068,skin);
   ball(top,0,-.179,.445,.055,.011,.013,lipstick)
  }else{
   mesh(top,new T.TorusGeometry(.045,lip?.017:.01,8,18,pi),lipstick,0,-.16,.443).rotation.z=pi;
   if(lip)ball(top,0,-.195,.445,.033,.016,.012,lipstick)
  }
  if(prank===1){
   for(const u of [-1,1]){
    ring(top,.154*u,-.037,.516,.118,.018,navy);
    box(top,.153*u,.093,.512,.218,.041,.044,espresso,.018).rotation.z=.18*u;
    ball(top,.071*u,-.181,.521,.101,.045,.048,espresso).rotation.z=-.255*u
   }
   bar(top,[-.046,-.034,.515],[.046,-.034,.515],.021,navy);
   ball(top,0,-.088,.553,.077,.093,.095,0xf78154)
  }else if(prank===2)for(const u of [-1,1]){
   orb(top,.15*u,-.031,.524,.134,ivory);
   orb(top,.107*u,-.031+u*.046,.641,.05,navy)
  }else if(prank===3){
   orb(top,0,-.091,.48,.048,peach);
   for(const u of [-1,1])for(let i=-1;i<=1;i++)bar(top,[.112*u,-.135+i*.02,.47],[.398*u,-.135+i*.088,.47],.007,navy)
  }
  if(tiara&&tiara<=6){

   ring(top,0,.377,0,.39,.023,metal(look),true);
   for(let i=-3;i<4;i++){
    const x=.122*i,z=.435-.019*i*i,y=.373+(.14-.04*Math.abs(i))*(tiara>2?1.32:.88);
    bar(top,[x,.339,z],[x,y,z],.017,metal(look));
    jewel(top,x,y,z,i?.047:.079,tiara===6?i+4:tiara,look,i%2===0);
    if(i<3)bar(top,[x,.334,z],[x+.122,.334,.435-.019*(i+1)**2],.016,metal(look))
   }
  }else if(funHat===1){
   const pan=group(top,0,.46,.012);pan.rotation.set(.29,0,-.13);
   cyl(pan,0,0,0,.31,.068,navy,.265);ring(pan,0,.041,0,.307,.027,navy,true);
   bar(pan,[.246,0,.01],[.64,.075,0],.049,espresso);
   for(let u=0;u<6;u++)ball(pan,.107*Math.sin(u),.036,.11*Math.cos(u),.134,.031,.125,ivory);
   ball(pan,0,.072,.01,.097,.074,.104,0xffad0a)
  }else if(funHat===2){
   box(top,0,.459,0,.59,.137,.395,ivory,.043);
   for(const u of [-1,1])bar(top,[u*.23,.519,-.071],[u*.28,.752,-.069],.02,navy);
   for(let i=0;i<4;i++)orb(top,.14-i*.074,.461,.199,.016,i===3?red:green)
  }else if(funHat===3){
   bar(top,[0,.408,0],[0,.621,0],.023,green);
   for(const u of [-1,1])ball(top,.118*u,.641,0,.162,.077,.079,0x8acb42).rotation.z=.47*u
  }else if(!cap&&!look[1]&&!tiara&&!customer){
   cyl(top,0,.431,0,.29,.136,ivory,.255);
   for(let j=-1;j<2;j++)ball(top,.177*j,.526-j*j*.032,0,.181,.144,.225,ivory);
   cyl(top,0,.392,0,.281,.048,apron)
  }else if(cap===1||!cap&&!look[1]&&hero===3){
   cyl(top,0,.362,0,.344,.09,apron,.369);
   ball(top,.04,.439,0,.406,.126,.395,apron,24).rotation.z=-.113;
   orb(top,.027,.565,0,.032,brass);orb(top,.205,.41,.323,.036,brass)
  }else if(cap===4||!cap&&look[1]===3){
   cyl(top,0,.401,0,.289,.107,brass);
   for(let i=0;i<7;i++)cyl(top,.221*Math.cos(i*.897),.506,.221*Math.sin(i*.897),.007,.181,brass,.102,5)
  }else if(cap===5||!cap&&look[1]===2)ring(top,0,.575,0,.314,.029,brass,true);
  else if(cap===6){cyl(top,0,.429,0,.221,.164,oat);orb(top,0,.56,0,.072,red)}
  else if(!cap&&look[1]===1)for(const u of [-1,1])ball(top,.072*u,.527,0,.046,.121,.046,0x8cd832).rotation.z=-.76*u;
  if(costume===1){
   box(a,0,.629,.309,.652,.578,.146,0xbd5a24,.067);
   box(a,0,.629,.389,.587,.51,.079,0xffdda1,.039);
   for(const u of [-1,1]){
    ball(a,.153*u,.848,.336,.205,.132,.097,0xb55228);
    ball(a,.152*u,.845,.383,.18,.104,.066,0xffdda1);
    orb(a,.102*u,.654,.427,.024,espresso);ball(a,.171*u,.597,.43,.05,.025,.01,peach)
   }
   mesh(a,new T.TorusGeometry(.046,.01,8,16,pi),espresso,0,.599,.441).rotation.z=pi
  }else if(costume===2){
   ring(a,0,.514,0,.387,.131,brass,true);
   orb(a,0,.68,.434,.146,brass);ball(a,0,.635,.581,.121,.043,.081,0xff691f);
   for(const u of [-1,1])orb(a,.076*u,.706,.542,.023,espresso)
  }else if(costume===3){
   box(a,0,.63,0,.613,.52,.66,red,.049);
   box(a,0,.638,.343,.1,.55,.02,brass);box(a,0,.637,.343,.625,.099,.023,brass);
   for(const u of [-1,1])ring(a,u*.096,.662,.38,.08,.029,brass)
  }
  if(silly===1)for(const foot of [limbs[0],limbs[2]]){
   ball(foot,0,-.352,.09,.132,.124,.199,0xff761c);
   for(const u of [-1,1]){
    orb(foot,.087*u,-.319,.222,.048,ivory);orb(foot,.087*u,-.314,.256,.023,navy);
    ball(foot,.056*u,-.312,-.122,.053,.082,.081,red).rotation.z=-.34*u
   }
   ring(foot,0,-.377,.289,.039,.014,red)
  }else if(silly===2){
   box(a,0,.74,-.324,.473,.424,.202,ivory,.051);
   box(a,0,.953,-.322,.505,.069,.24,ivory,.032);
   box(a,.149,.841,-.433,.107,.047,.028,brass,.012);
   cyl(a,0,.384,-.488,.131,.217,ivory,.163);
   cyl(a,0,.541,-.502,.235,.18,ivory,.105);
   cyl(a,0,.635,-.502,.201,.019,0x53cbd8);
   ring(a,0,.652,-.502,.222,.039,ivory,true);
   for(const u of [-1,1])bar(a,[.214*u,.888,.169],[.239*u,.642,-.331],.033,0x89d4ed)
  }else if(silly===3){
   let q=[0,.429,-.187];for(let i=0;i<=24;i++){
    const next=[.081*Math.cos(i*.47),.475+.081*Math.sin(i*.47),-.273-i*.013];bar(a,q,next,.029,peach);q=next
   }
  }
  if(look[32])petModel(a,look[32]).position.set(.67,.434,.064);
  if(name)label(a,0,2.128,0,1.28,.252,name,'#ffffff','#203d48');
  // Align each limb to its resting pose. Locomotion temporarily replaces the pose.
  const effects=group(a),arm=limbs[3];
  if(pose===1)for(const u of [-1,1]){
   bar(effects,[.51,1.01,.041],[.52+.063*u,1.156,.096],.028,skin);
   orb(effects,.52+.063*u,1.156,.096,.029,skin)
  }
  if(pose===4)badge(effects,0,.858,.389,.216,'heart');
  if(pose===9)for(const u of [-1,1])badge(effects,u*.6,1.13+u*.13,.29,.165,'goldstar');
  if(pose===10){badge(effects,0,1.92,.22,.28,'heart');star(effects,-.42,1.76,.26,.07,0xffd76b);star(effects,.42,1.76,.26,.07,0xff99da)}
  if(pose===11){badge(effects,.34,1.16,.44,.2,'heart');star(effects,.48,1.34,.42,.065,0xfff3a0)}
  if(pose===12){for(const u of [-1,1])star(effects,u*.52,1.42,.24,.08,0x8df8ff);ring(effects,0,1.88,0,.32,.015,glow(0xffe985),true,24)}
  if(pose===13){for(const u of [-1,1])star(effects,u*.44,1.56,.26,.075,0xffdf66)}
  if(expression===8)for(const u of [-1,1])star(top,u*.152,-.02,.485,.072,0xffe454);
  if(expression===9)for(const u of [-1,1])badge(top,u*.155,-.02,.495,.14,'heart');
  if(expression===10)star(top,.25,-.1,.47,.058,0xfff08a);
  if(expression===11)for(const u of [-1,1])ball(top,u*.22,-.135,.41,.075,.042,.03,0xff6b95);
  if(armed){
   const gun=group(limbs[1],-.061,-.196,.117);gun.rotation.z=.2;
   const tint=hero===1?0x00bdef:0xf961a6;
   box(gun,-.016,.025,.008,.119,.22,.105,navy,.018);
   box(gun,-.167,.134,0,.526,.158,.161,navy,.04);
   box(gun,-.101,.156,.026,.417,.156,.157,tint,.038);
   box(gun,-.408,.154,.003,.082,.19,.181,brass,.02);
   box(gun,-.198,.271,0,.176,.089,.094,ivory,.032);
   box(gun,-.218,.27,.05,.076,.062,.025,0x1a6baa,.006);
   for(const x of [-.21,-.15,-.09])box(gun,x,.163,.111,.033,.072,.015,ivory,.006);
   orb(gun,-.005,.15,.107,.044,brass)
  }
  const poses=[
   [],[.16,0,0,-.32,0,.18,-.16,1.92],[.17,.18,-.22,-1.37,-.39,-.18,.19,1.37],
   [-.19,0,-.26,-1.34,-1.45,-.43,.26,1.34],[.12,.13,-1.11,.85,0,-.13,-1.11,-.85],
   [.41,.45,-.36,-1.85,0,-.39,-1.79,-.54],[-.92,.52,-.13,-2.23,-.39,-.48,-.34,2.23],
   [.12,-.28,-.53,-.96,-.93,.4,-.23,.64],[.74,0,-1.24,-.14,0,0,-1.24,.14],[0,.21,-.24,-.98,-.91,-.27,-.13,2.07],
   [.08,.12,-.18,-2.55,.08,-.12,-.18,2.55],[.14,.16,-.35,-.52,-.2,-.14,-1.22,.72],
   [-.35,.22,-.25,-1.55,-.35,-.22,-.25,1.55],[.12,-.15,-.85,.55,-.15,.18,-.15,2.2]
  ];
  function move(stride=null,busy=false,time=performance.now()/1000){
   if(animated&&time!==null)animate(time);
   const still=stride===null&&!busy;
   const angles=still?poses[pose]||[]:[];
   limbs.forEach((m,i)=>m.rotation.set(still?angles[2*i]||0:(i===0||i===3?1:-1)*(stride||0)-(busy&&i%2?.47:0),0,angles[2*i+1]||0));
   if(still&&pose===1)arm.rotation.set(-.42,0,1.98);
   top.rotation.z=still?([0,.179,-.14,.26,-.155,-.37,.17,-.21,.24,-.19,.12,-.16,.08,-.18][pose]||0):0;
   top.rotation.x=still&&pose===5?.41:0;
   effects.visible=still
  }
  const fabricMotion=adorn(look,a,top,limbs,{group,bar,ball,ring,cyl,box,glow,jewel,batch,star,color,apron,trim,bottom,boot,gold:metal(look)});
  const animated=!!(fabricMotion||look[32]);
  function animate(time){
   fabricMotion?.(time);
   if(look[32])animatePet(a,time*1000)
  }
  if(arenaKit){
   // Team headset, padded cuffs and utility belt share the rig's opaque
   // batches. Preserve hats, jewellery and custom facial accessories.
   const accent=hero%2?0x5ff6ec:0xffcd52,band=0x233050;
   if(!ear&&!earType&&!silly){
    for(const u of [-1,1]){
     const pad=group(top,.433*u,-.017,.045);
     pad.rotation.z=pi/2;
     cyl(pad,0,0,0,.149,.112,band,.149,10);
     cyl(pad,0,-.061*u,0,.111,.041,accent,.111,10);
     cyl(pad,0,-.086*u,0,.064,.018,band,.064,8);
     bar(top,[.46*u,.053,.07],[.368*u,.318,.038],.034,band)
    }
    bar(top,[.46,-.094,.085],[.378,-.192,.332],.014,band);
    ball(top,.356,-.192,.344,.052,.026,.029,band)
   }
   for(const u of [-1,1]){
    const arm=limbs[u<0?1:3];
    bar(arm,[u*.034,-.126,.038],[u*.052,-.196,.059],.109,band);
    bar(arm,[u*.047,-.172,.052],[u*.054,-.191,.059],.112,accent);
    if(!pack)box(a,u*.201,.685,-.184,.076,.445,.116,band)
   }
   cyl(a,0,.49,0,.283,.079,band,.283,12);
   box(a,0,.491,.285,.129,.083,.045,accent);
   for(const u of [-1,1])box(a,.214*u,.491,.208,.113,.116,.074,band);
   if(!bag){
    box(a,0,.683,-.283,.414,.456,.222,band,.065);
    box(a,0,.67,-.398,.323,.252,.049,apron);
    box(a,0,.729,-.426,.244,.031,.015,accent)
   }
  }
  if(rigged){
   knees.forEach(batch);
   batch(top,true)
  }
  [top,...limbs,effects].forEach(batch);batch(a);move(null,false,null);
  const actor={a,top,limbs,move,animate,animated};
  if(rigged){
   // Rigid joint hierarchy. Clothing travels with the same joint as its body part.
   const close=group(a),spine=group(close,0,.5,0),torso=group(spine,0,-.5,0);
   for(const node of [...a.children])if(node!==close){
    (node===limbs[0]||node===limbs[2]?close:torso).add(node)
   }
   // A small silhouette at distance keeps the player's colour, hair and facing.
   const far=group(a),boots=[];
   box(far,0,.69,0,.54,.56,.44,cloth);
   ball(far,0,1.31,-.035,.48,.465,.46,color,8);
   ball(far,0,1.24,.138,.416,.333,.334,skin,8);
   box(far,0,1.525,.256,.72,.144,.242,color);
   if(arenaKit){
    box(far,0,.5,0,.58,.084,.47,navy);
    box(far,0,.69,-.29,.425,.42,.215,navy)
   }
   for(const u of [-1,1]){
    box(far,.16*u,1.26,.446,.093,.124,.04,espresso);
    box(far,.317*u,.708,0,.132,.341,.19,cloth);
    if(style===1||style===2)ball(far,.45*u,1.466,0,.161,.19,.18,color,6);
    const foot=group(far,.13*u,.45,0);
    box(foot,0,-.154,0,.19,.29,.19,bottom||navy);
    box(foot,0,-.36,.04,.23,.15,.31,boot);batch(foot);boots.push(foot)
   }
   batch(far);far.visible=false;
   const stride=gait();
   actor.ride=(x,z,yaw,dt,distance,busy=false,aim=0)=>{
    const p=stride(x,z,yaw,dt,a.scale.y,busy,aim);
    far.visible=distance>(far.visible?8:9)*a.scale.y;
    close.visible=!far.visible;
    if(!far.visible){
     move(.51*p.swing,false);
     spine.position.y=.5+p.rise;
     spine.rotation.set(p.lean-p.pitch*.23,-p.swing*.13,p.roll);
     top.rotation.set(-p.lean-p.pitch*.38,p.swing*.09,-p.roll*.68);
    }
    for(let i=0;i<2;i++){
     const sign=i===0?1:-1,leg=far.visible?boots[i]:limbs[2*i];
     const bend=Math.max(0,sign*p.lift)*.77;
     leg.rotation.set(sign*p.swing*.54-bend*.47,0,-sign*p.strafe*.46);
     if(!far.visible){
      knees[i].rotation.x=bend;
      limbs[i*2+1].rotation.x=-sign*p.swing*.49*(1-p.carry)-p.carry*.96
     }
    }
    return p
   };
  }
  shade(a,0,.01,0,1.26,.82);
  return actor
 }
 function meal(p,d,ready=false,underway=false,withStraw=true){
  const a=group(p);
  if(d.kind==='pizza'){
   cyl(a,0,.012,0,.442,.022,ready?ivory:0xd39757,.422,48);
   const crust={thin:0xe9b35c,green:0x93b63d,charcoal:0x655355,stuffed:0xeb993a,rainbow:0xf8879d}[d.base]||0xf3ae56;
   cyl(a,0,.04,0,.39,.046,crust,.38,52);ring(a,0,.063,0,.368,.036,crust,true,56);
   for(let i=0;i<44;i++){
    const t=i*2.4,r=.36+.012*Math.sin(i*5);
    ball(a,r*Math.sin(t),.097,r*Math.cos(t),.004+i%3*.002,.002,.006,ready?0xb25729:0xffcc7f,6)
   }
   if(d.base==='rainbow')for(let i=0;i<36;i++)ball(a,.37*Math.sin(i*pi/18),.064,.37*Math.cos(i*pi/18),.039,.036,.041,[red,brass,0x57cc87,0x9775ff][i%4]);
   if(d.sauce&&!underway){
    cyl(a,0,.069,0,.344,.016,({pesto:0x589031,white:oat,bbq:0x8b361e,curry:brass})[d.sauce]||red,.34,52);
    if(d.cheese)cyl(a,0,.082,0,.324,.017,ready?0xffb419:0xffdf78,.316,52);
    for(let i=0;i<d.cheese;i++){
     const t=i*2.4,r=.294*Math.sqrt((i*7%103)/103);
     ball(a,Math.sin(t)*r,.091,Math.cos(t)*r,.013+i%3*.006,.004,.011,[0xffc92e,0xffa324,0xffed98][i%3],6)
    }
    for(const item of d.pieces){
     const b=group(a,item.x*.00128,.099,item.y*.00128);
     b.rotation.y=-item.a*pi/180;b.scale.setScalar(item.size||1);
     if(item.k==='pepperoni'||item.k==='cherry'){
      cyl(b,0,.005,0,.044,.012,item.k==='pepperoni'?0xb82a16:red);
      for(let i=0;i<4;i++)ball(b,.022*Math.sin(i*1.57),.012,.022*Math.cos(i*1.57),.006,.002,.007,0xff9762,6)
     }else if(item.k==='olive')ring(b,0,.008,0,.023,.009,espresso,true,12);
     else if(item.k==='basil'){ball(b,0,.01,0,.027,.008,.052,0x52ae24);box(b,0,.017,0,.003,.003,.064,0xb8dd34)}
     else{
      cyl(b,0,.003,0,.03,.012,brass);
      flat(b,0,.013,0,.126,.126,icon(item.k),true)
     }
    }
    for(const l of d.lines){
     const pts=l.pts.map(([x,y])=>V(x*.00128,.121,y*.00128));
     const points=pts.filter((v,i)=>!i||v.distanceToSquared(pts[i-1])>1e-9);
     if(points.length>1)mesh(a,new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.min(points.length*2,150),l.w*.00062,6,false),inks[l.ink],0,0,0)
    }
   }
  }else{
   const color=new T.Color(teaColors[d.flavor]||0xaa6227).lerp(new T.Color([0x8e501c,0x647e18,0xb96c1b,0xdb9a30][d.tea]),.13).lerp(new T.Color(0xffecd4),Math.max(0,d.milk-40)*.0048);
   cyl(a,0,.302,0,.232,.595,color,.173,48);ring(a,0,.014,0,.172,.01,ivory,true);
   cyl(a,0,.586,0,.23,.028,oat);
   if(d.syrup)cyl(a,0,.069,0,.188,.11,[0,0xdd2646,brass,espresso,0x894aca,green][d.syrup],.176);
   const bits=d.extras.filter(k=>!['cream','mint','caramel','oreo'].includes(k)).flatMap(k=>Array(d.amount[k]||1).fill(k));
   if(bits.length)for(let j=0;j<Math.min(65,18+bits.length*13);j++){
    const angle=j*2.395,y=.045+(j%5)*.039,r=.173+y*.103;
    const c={pearl:0x331d24,redbean:0x8d251b,pudding:brass,mango:0xff7811,berrybits:red,stars:0xffed22,crystal:0x66e5ff}[bits[j%bits.length]]||ivory;
    ball(a,r*Math.sin(angle),y,r*Math.cos(angle),.022,.022,.022,c,8)
   }
   for(let i=0;i<d.ice/10;i++){const t=i*2.4;box(a,.175*Math.sin(t),.521-i%3*.082,.175*Math.cos(t),.074,.073,.07,0xdffbff,.012).rotation.z=i}
   for(let i=0;i<d.sugar/8;i++){
    const t=i*2.37,y=.26+.19*(i%4)/4,r=.174+y*.101;
    ball(a,Math.sin(t)*r,y,Math.cos(t)*r,.005,.006,.005,0xfffbc4,6)
   }
   for(const t of [-.85,.87])bar(a,[.188*Math.sin(t),.176,.188*Math.cos(t)],[.229*Math.sin(t),.558,.229*Math.cos(t)],.008,0xffebd4);
   ring(a,0,.602,0,.243,.023,ivory,true);
   ball(a,0,.616,0,.219,.056,.221,oat);
   if(d.extras.includes('cream'))for(let i=0;i<4;i++)ball(a,0,.649+i*.048,0,.205-i*.04,.056,.203-i*.04,ivory);
   if(d.extras.includes('mint'))for(let i=-1;i<2;i++)ball(a,-.076+i*.04,.787,.048,.048,.089,.034,0x4f9328).rotation.z=-i*.62;
   if(d.extras.includes('oreo'))for(let i=0;i<22;i++)ball(a,.158*Math.sin(i*2.4),.694+i%4*.022,.148*Math.cos(i*2.4),.016,.021,.019,espresso,7);
   if(d.extras.includes('caramel'))ring(a,0,.689,0,.143,.019,0xa7511a,true);
   if(withStraw){
    const tube=group(a,.075,.596,0);tube.rotation.z=-.26;
    cyl(tube,0,.183,0,.023,.39,straws[d.straw]);
    if(d.strawKind===1)for(let i=0;i<6;i++)cyl(tube,0,i*.06+.04,0,.024,.02,ivory);
    if(d.strawKind>1)flat(tube,0,.29,.026,.13,.13,icon(d.strawKind===2?'bow':'flower'));
   }
   if(d.pattern)for(let i=0;i<24;i++){
    const t=i*2.4,h=.243+i%4*.085,r=.175+h*.098;
    if([2,3,4].includes(d.pattern))flat(a,r*Math.sin(t),h,r*Math.cos(t),.056,.056,icon(['','','heart','stars','flower'][d.pattern])).rotation.y=t;
    else ball(a,r*Math.sin(t),h,r*Math.cos(t),.012,d.pattern===1?.012:.043,.012,ivory,7)
   }
   if(d.sticker)flat(a,0,.379,.229,.222,.222,icon(d.sticker));
   if(d.label)label(a,0,.24,.219,.32,.086,d.label,'#6b372d','#fff4d5');
   for(const st of d.stickers){
    const t=st.x*.0054,y=.595-(st.y-244)*.00129,r=.195+y*.1;
    const decal=flat(a,Math.sin(t)*r,y,Math.cos(t)*r,.113*st.size,.113*st.size,icon(st.k));decal.rotation.y=t;decal.rotateZ(-st.a)
   }
  }
  batch(a);return a
 }
 function icon(k){return tex('food-'+k,176,176,(g,w,h,c)=>thumb(c,k))}
 return {mesh,jewel,metal,box,ball,ring,bar,cyl,plant,bottle,cup,tex,flat,label,shade,chef,meal,mat,glow,batch,clear,dispose,icon,petModel}
}

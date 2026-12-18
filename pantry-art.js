import * as T from './three.module.min.js?v=island3d1';
import {RoundedBoxGeometry} from './rounded.js?v=island3d1';
import {skinOf,fabrics} from './closet.js?v=island3d1';

// The counters, the grip and the raycast all use these same world units.
// Food is rooted at the centre of its footprint, with the counter at y = 0.
const liquids={
 water:0x9cdef7,blackTea:0x924526,greenTea:0xb7bf46,oolong:0xc47529,milk:0xfff7dc,
 oat:0xf4deb0,cream:0xfff2cc,sugar:0xffe6a3,brown:0x7f381f,honey:0xf69c12,
 peach:0xff9374,passion:0xffb721,strawberry:0xeb3859,mango:0xffac12,coffee:0x693327,
 chocolate:0x6b3420,soda:0x8fe4e2,lemon:0xffdd41,oil:0xffc826,sauce:0xe83919,pesto:0x53862c,bbq:0x72291a
};
const solids={
 pearl:0x341d25,whitePearl:0xffefd5,jelly:0xa6ece1,pudding:0xffcc60,ice:0xbceeff,
 taro:0x9e71cc,matcha:0x78a52c,cocoa:0x713020,boba:0xfc7842,oreo:0x352323,foam:0xfffcef,
 cheese:0xffecae,cheddar:0xffb62c,parmesan:0xffefbb,blue:0x5375a9,pepperoni:0xdb3418,
 ham:0xf68d84,bacon:0xa32e20,shrimp:0xff875f,chicken:0xca6c28,mushroom:0xdcaa76,
 corn:0xffca10,onion:0xbe528b,pepper:0x42b440,tomato:0xff3c22,olive:0x372633,
 pineapple:0xffd640,basil:0x409530,chili:0xe4221c,garlic:0xfff3d8,strawberries:0xf83143,
 kiwi:0x9bc936,berry:0x3c4595,sprinkles:0xfa689d,almond:0xd78b46,butter:0xffea86,icing:0xfff7f3
};
export const liquid=id=>Object.hasOwn(liquids,id);
export const tint=id=>liquid(id)?liquids[id]:Object.hasOwn(solids,id)?solids[id]:0xffe8c5;
const pi=Math.PI,tau=2*pi,ivory=0xfff9e8,gold=0xffba3a,mint=0x2ebba3;
const {sin,cos,max,min}=Math;
const mix=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),f).getHex();
const portion=o=>o.parts?.[0]||{id:'',amount:1};
const size=o=>Math.max(1,Number(o.size)||(o.kind==='cup'?500:30));
export function radius(o){
 switch(o.kind){
  case 'cup':return [.115,.126,.104][o.style]||.115;
  case 'pizza':case 'cake':return size(o)/100;
  case 'spill':return min(.34,.055+.011*Math.sqrt(portion(o).amount||1));
  default:return liquid(portion(o).id)?.072:.058
 }
}
export function height(o){
 switch(o.kind){
  case 'cup':return (.28+(size(o)-350)/4000)*([1,.9,1.12][o.style]||1);
  case 'pizza':return [.032,.055,.044][o.style]||.032;
  case 'cake':return .088+size(o)*.0028;
  case 'spill':return .004;
  default:return liquid(portion(o).id)?.297:.042
 }
}

// Store one indexed geometry per solid or transparent batch. Reuse a small
// palette of unit primitives, never arbitrary radii or player colour as keys.
const primitive=new Map();
function cached(key,make){
 if(!primitive.has(key))primitive.set(key,make());
 return primitive.get(key)
}
const v=new T.Vector3(),m=new T.Matrix4(),norm=new T.Matrix3(),hue=new T.Color(),rot=new T.Quaternion(),pos=new T.Vector3(),sc=new T.Vector3(),angles=new T.Euler();
function place(x,y,z,w,h,d,rx,ry,rz){
 return m.compose(pos.set(x,y,z),rot.setFromEuler(angles.set(rx,ry,rz,'YXZ')),sc.set(w,h,d))
}
// RoundedBoxGeometry provides triangles with repeated positions & normals.
// Join those once for all ice cubes, toppings and measuring marks.
function bevel(){
 const {position,normal}=new RoundedBoxGeometry(1,1,1,1,.16).attributes;
 const seen=new Map(),p=[],n=[],indices=[];
 for(let i=0;i<position.count;i++){
  const value=v.fromBufferAttribute(position,i).toArray(),key=value.map(x=>x.toFixed(5)).join();
  if(!seen.has(key)){
   seen.set(key,p.length/3);p.push(...value);n.push(...v.fromBufferAttribute(normal,i).toArray())
  }
  indices.push(seen.get(key))
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(indices);
 return g
}
class Batch{
 constructor(data={p:[],n:[],c:[],i:[]},world=new T.Matrix4()){this.data=data;this.world=world}
 at(x,y,z,yaw=0,s=1,rx=0,rz=0){
  return new Batch(this.data,new T.Matrix4().multiplyMatrices(this.world,place(x,y,z,s,s,s,rx,yaw,rz)))
 }
 shape(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const {p,n,c:rgb,i}=this.data,{position,normal}=g.attributes,base=p.length/3;
  place(x,y,z,w,h,d,rx,ry,rz).premultiply(this.world);
  norm.getNormalMatrix(m);hue.set(c);
  for(let j=0;j<position.count;j++){
   v.fromBufferAttribute(position,j).applyMatrix4(m);p.push(v.x,v.y,v.z);
   v.fromBufferAttribute(normal,j).applyNormalMatrix(norm);n.push(v.x,v.y,v.z);
   rgb.push(hue.r,hue.g,hue.b)
  }
  if(g.index)for(const k of g.index.array)i.push(k+base);
  else for(let j=0;j<position.count;j++)i.push(base+j)
 }
 ball(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,N=8){
  this.shape(cached('s'+N,()=>new T.SphereGeometry(1,N,max(4,N>>1))),c,x,y,z,w,h,d,rx,ry,rz)
 }
 cube(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  this.shape(cached('b',bevel),c,x,y,z,w,h,d,rx,ry,rz)
 }
 disk(c,x,y,z,r,h,rb=r,N=24,rx=0,rz=0){
  const g=rb===r?cached('d'+N,()=>new T.CylinderGeometry(1,1,1,N)):new T.CylinderGeometry(1,rb/r,1,N);
  this.shape(g,c,x,y,z,r,h,r,rx,0,rz)
 }
 hoop(c,x,y,z,r,t,N=24,arc=tau,rx=-pi/2){
  this.shape(new T.TorusGeometry(r,t,6,N,arc),c,x,y,z,1,1,1,rx)
 }
 lathe(c,profile,N=32){
  this.shape(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),N),c,0,0,0)
 }
 finish(parent,glass=false){
  const {p,n,c,i}=this.data;
  if(!p.length)return;
  const geom=new T.BufferGeometry();
  for(const [name,data] of [['position',p],['normal',n],['color',c]])geom.setAttribute(name,new T.Float32BufferAttribute(data,3));
  geom.setIndex(i);
  const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:glass?90:26,specular:glass?0xffffff:0x161213});
  if(glass)Object.assign(mat,{transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
  const mesh=new T.Mesh(geom,mat);mesh.castShadow=!glass;mesh.receiveShadow=true;parent.add(mesh)
 }
}

function leaf(b,c){
 b.ball(c,0,.006,0,.022,.006,.043,.12,0,0,12);
 b.ball(mix(c,0xf6ed96,.36),0,.011,0,.0018,.002,.041,.12)
}
function berry(b,c){
 b.lathe(c,[[0,0],[.021,.003],[.029,.011],[.03,.021],[.018,.048],[.007,.059],[0,.06]],12);
 for(let i=0;i<14;i++){
  const a=i*2.4,r=.029-i*.001;
  b.ball(0xffde83,r*cos(a),.016+i*.0026,r*sin(a),.0022,.0028,.0022)
 }
 for(let i=0;i<4;i++)leaf(b.at(.018*cos(i*1.57),.003,.018*sin(i*1.57),pi/2-i*1.57,.56),0x49a534)
}
function swirl(b,c){
 for(let i=0;i<13;i++){
  const a=i*.9,r=.021-i*.00155;
  b.ball(i%3?c:mix(c,gold,.1),r*cos(a),.013+i*.0038,r*sin(a),.019-i*.00075)
 }
 b.disk(c,0,.069,0,.001,.022,.01,10)
}
function ingredient(b,id){
 const c=tint(id),light=mix(c,ivory,.55),shade=mix(c,0x240e1c,.45);
 switch(id){
  case 'pepperoni':case 'tomato':case 'kiwi':{
   const kiwi=id==='kiwi',tomato=id==='tomato';
   b.disk(kiwi?0x93613a:shade,0,.005,0,.042,.01);
   b.disk(c,0,.011,0,.039,.004);
   if(kiwi||tomato)b.ball(kiwi?ivory:0xffbd6f,0,.013,0,.013,.0016,.013);
   for(let i=0;i<(kiwi?13:7);i++){
    const a=i*tau/(kiwi?13:7),r=kiwi?.02:tomato?.022:.012+(i%3)*.009;
    b.ball(kiwi?0x433121:tomato?0xff8d52:0xffb27b,r*cos(a),.013,r*sin(a),kiwi?.002:tomato?.009:.004,.0014,kiwi?.004:.005,0,-a)
   }
   break
  }
  case 'shrimp':
   b.hoop(ivory,0,.012,0,.024,.011,14,pi*1.45);
   for(let i=0;i<6;i++){
    const a=.1+i*.76;
    b.ball(c,.024*cos(a),.012,-.024*sin(a),.016-i*.001,.015-i*.0008,.009,0,a)
   }
   for(const s of [-1,1])b.ball(0xf34c39,.009,.01,.024+s*.005,.017,.006,.006,0,.34*s);
   break;
  case 'bacon':
   for(let i=-1;i<2;i++)b.cube(i?c:0xffc08e,i*.01,.008,0,.012,.011,.079,0,0,i*.17);
   break;
  case 'ham':case 'butter':case 'pineapple':case 'chicken':
   b.cube(c,0,.014,0,.055,.027,.045);
   b.cube(light,.01,.028,0,.014,.004,.034,.07,.4);
   break;
  case 'mushroom':
   b.cube(ivory,0,.012,.012,.026,.022,.044);
   b.ball(shade,0,.013,-.012,.041,.012,.021);
   b.ball(c,0,.02,-.017,.041,.016,.022);
   b.ball(light,-.012,.034,-.018,.014,.004,.006);
   break;
  case 'chili':case 'olive':case 'onion':case 'pepper':{
   const r={olive:.017,chili:.018,onion:.042,pepper:.035}[id];
   const arc=id==='onion'?pi*1.45:id==='pepper'?pi*1.7:tau;
   b.hoop(c,0,.009,0,r,.008,16,arc);
   b.hoop(id==='onion'?ivory:light,0,.016,0,r,.002,16,arc);
   break
  }
  case 'garlic':case 'almond':
   b.ball(c,0,.011,0,.014,.011,.028);
   b.ball(light,-.003,.021,0,.003,.001,.02);break;
  case 'basil':leaf(b,c);break;
  case 'strawberries':berry(b,c);break;
  case 'cream':case 'foam':case 'icing':swirl(b,c);break;
  case 'pearl':case 'whitePearl':case 'boba':case 'berry':
   b.ball(c,0,.018,0,.019,.019,.019,0,0,0,10);
   b.ball(light,-.009,.034,.004,.005,.002,.004,0,0,.46);break;
  case 'pudding':
   b.disk(c,0,.019,0,.032,.038,.041,14);
   b.disk(0xb8742a,0,.04,0,.031,.005,.032,14);break;
  case 'ice':case 'jelly':
   b.cube(c,0,.024,0,.045,.045,.045,.12,0,.09);
   b.cube(0xeaffff,.007,.046,.007,.018,.004,.019,.12,.2,.1);break;
  case 'sprinkles':case 'corn':case 'oreo':case 'cheese':case 'cheddar':case 'parmesan':case 'blue':
   for(let i=0;i<8;i++){
    const a=i*2.4,r=.011*Math.sqrt(i),spr=id==='sprinkles';
    const color=spr?[0xff488f,0xffbe16,0x18bfbb,0x7284fe][i%4]:i%3?c:light;
    b.ball(color,r*cos(a),.006,r*sin(a),spr?.003:.008,spr?.003:.007,id==='cheese'?.021:.01,0,a*.8,0,6)
   }
   break;
  default:
   b.ball(c,0,.012,0,.045,.015,.042);
   for(let i=0;i<5;i++)b.ball(i%2?c:light,.029*cos(i*2.4),.008,.032*sin(i*2.4),.009)
 }
}

// Embossed island-bunny mark for the bottles, cups and jacket cuff.
function emblem(b,c){
 b.ball(c,0,0,0,.031,.031,.005,0,0,0,16);
 for(const s of [-1,1]){
  b.ball(ivory,s*.008,.011,.005,.005,.014,.004,0,0,-s*.18);
  b.ball(0xffb4a5,s*.008,.013,.008,.002,.008,.001,0,0,-s*.18)
 }
 b.ball(ivory,0,-.006,.005,.020,.016,.006,0,0,0,14);
 for(const s of [-1,1]){
  b.ball(0x452131,s*.008,-.005,.011,.002,.003,.0015);
  b.ball(0xff998c,s*.012,-.01,.0105,.003,.002,.0015)
 }
 b.ball(0xa74a49,0,-.009,.011,.002,.0015,.0015)
}
function bottle(b,g,id,amount){
 const c=tint(id),h=.055+.14*min(1,amount/130);
 g.lathe(0xb8efff,[[0,0],[.062,0],[.071,.012],[.071,.187],[.067,.202],[.029,.23],[.028,.266]],20);
 b.disk(c,0,.008+h/2,0,.068,h,.068,20);
 b.disk(ivory,0,.096,0,.072,.08,.072,20);
 for(const y of [.062,.132])b.hoop(c,0,y,0,.072,.003,20);
 emblem(b.at(0,.097,.073),mix(c,0x3b182e,.2));
 b.disk(c,0,.244,0,.03,.037,.031,20);
 b.hoop(ivory,0,.26,0,.031,.004,20);
 b.disk(ivory,0,.277,0,.013,.037,.026,16);
 b.disk(0x452432,0,.296,0,.009,.002,.009,16);
 b.ball(0xe7fbff,-.044,.166,.053,.004,.027,.005)
}
function cup(b,g,o,r,h,parts){
 const band=o.color??mint,rounded=o.style===1;
 const bottom=r*(rounded?.9:o.style===2?.84:.72);
 const width=y=>bottom+(r-bottom)*y/h;
 const profile=[[0,.001],[bottom*.88,.001],[bottom,.014]];
 if(rounded)profile.push([width(.042),.042]);
 profile.push([r,h],[r-.003,h],[bottom-.004,.014],[0,.014]);
 g.lathe(mix(band,0xf9ffff,.83),profile);
 b.hoop(0xc5eff5,0,.008,0,bottom*.957,.006);
 b.hoop(band,0,h,0,r,.0065);
 b.hoop(ivory,0,h+.003,0,r,.004);
 const wet=parts.filter(p=>liquid(p.id)),dry=parts.filter(p=>!liquid(p.id));
 const amount=p=>max(1,p.amount||0);
 const volume=parts.reduce((n,p)=>n+amount(p),0);
 const top=.014+(h-.028)*min(1,volume/size(o));
 const py=h*.53,pr=width(py);
 // Thin colour band leaves the ingredient layers and exact fill level visible.
 b.disk(band,0,py,0,width(py+.014)+.002,.028,width(py-.014)+.002,32);
 b.hoop(mix(band,ivory,.42),0,py+.014,0,width(py+.014)+.002,.0025);
 emblem(b.at(0,py,pr+.004,0,1.52),mix(band,0x331c43,.34));
 for(let i=1;i<9;i++){
  const y=h*i/10;
  b.at(0,y,0,1.12).cube(ivory,0,0,width(y)+.001,i%2?.012:.023,.003,.002)
 }
 const dryMix=['matcha','taro','cocoa','oreo'];
 const flavour=parts.filter(p=>liquid(p.id)||dryMix.includes(p.id));
 if(wet.length){
  const total=flavour.reduce((n,p)=>n+amount(p),0);
  const layers=o.mixed?[{id:'mixed',amount:total,color:flavour.reduce((c,p)=>c.add(new T.Color(tint(p.id)).multiplyScalar(amount(p)/total)),new T.Color(0)).getHex()}]:flavour;
  let base=.014;
  for(const p of layers){
   const next=min(top,base+(top-.014)*amount(p)/total),c=p.color??tint(p.id);
   b.disk(c,0,(base+next)/2,0,width(next)-.009,max(.001,next-base),width(base)-.009,32);
   b.hoop(mix(c,ivory,.35),0,next,0,width(next)-.01,.0027);
   base=next
  }
  for(let i=0;i<12;i++){
   const a=i*2.4,n=width(top)*(.62+(i%3)*.08);
   b.ball(ivory,n*cos(a),top,n*sin(a),.002+i%4*.001,.003,.002+i%4*.001,0,0,0,6)
  }
 }
 let floor=.014;
 for(const p of dry){
  if(wet.length&&dryMix.includes(p.id))continue;
  const floats=['foam','icing','ice','berry','sprinkles'].includes(p.id);
  const count=min(16,max(1,Math.ceil(amount(p)/(p.id==='ice'?11:4))));
  const y=floats?max(.014,top-.012):floor;
  if(p.id==='foam'||p.id==='icing'){
   b.disk(tint(p.id),0,y+.009,0,width(y)-.007,.018);
   if(!o.lid)swirl(b.at(p.x||0,y+.01,p.z||0,0,1.25),tint(p.id))
  }else if(p.id==='pudding'){
   ingredient(b.at(p.x||0,y,p.z||0),p.id)
  }else{
   for(let j=0;j<count;j++){
    const a=j*tau/count+floor*5,loose=!wet.length||floats;
    const s=p.id==='ice'?.93:min(.94,10/count);
    const dy=min(h-.026,y+(j%3)*.006),rj=width(dy)-(loose?.034:.016);
    const d=loose?rj*Math.sqrt((j+.5)/count):rj;
    const x=(p.x||0)+d*cos(a),z=(p.z||0)+d*sin(a),k=min(1,rj/max(.001,Math.hypot(x,z)));
    ingredient(b.at(x*k,dy,z*k,a,s),p.id)
   }
  }
  if(!floats)floor=min(h-.04,floor+.034)
 }
 // Specular marks are geometry so a transparent cup stays readable on a bright counter.
 const slope=Math.atan2(r-bottom,h);
 for(const [a,y,length] of [[-.84,.74,.145],[-.84,.34,.055],[.81,.82,.068]]){
  b.at(0,h*y,0,a).ball(0xeaffff,0,0,width(h*y)+.001,.004,h*length,.002,slope)
 }
 if(o.lid){
  g.lathe(0xe1ffff,[[r,h],[r-.008,h+.014],[r-.035,h+.033],[.02,h+.038]]);
  b.disk(band,0,h+.008,0,r+.005,.013,r+.006,32);
  b.hoop(ivory,0,h+.015,0,r+.003,.003);
  const straw=b.at(0,h+.01,0,0,1,.07,-.18);
  straw.disk(band,0,.07,0,.012,.17,.012,12);
  for(let i=0;i<5;i++)straw.disk(ivory,0,.04+i*.024,0,.0123,.01,.0123,12);
  straw.disk(0x543245,0,.155,0,.008,.001,.008,12)
 }
}
function bakeColor(color,t){
 return mix(color,0x491d1a,max(0,min(.92,(t-1)*1.75)))
}
function crust(b,o,r,h,t){
 const ring=o.style===2?.034:o.style===1?.027:.017;
 const c=bakeColor(mix(0xffecc1,0xdb711d,min(1,t)),t);
 b.lathe(c,[[0,.002],[r-.035,.002],[r-.009,.01],[r-.004,h-.009],[r-.04,h],[0,h]],40);
 b.hoop(c,0,h-ring*.23,0,r-ring,ring,42);
 if(o.style===2)b.hoop(0xffe5a5,0,h+.005,0,r-.008,.008,42);
 for(let i=0;i<27;i++){
  const a=i*2.4,d=r-ring+sin(i*1.72)*ring*.46,q=ring*(.16+i%4*.06);
  b.ball(mix(c,i%3?0x863813:ivory,.21+.42*min(t,1)),d*cos(a),h+ring*.65,d*sin(a),q,q*.56,q*1.5,0,-a)
 }
}
function cake(b,o,r,h,t){
 const sponge=bakeColor(mix([0xffd68c,0x693626,0x86b739][o.style]||0xffd68c,0x8f4424,min(1,t)*.26),t);
 const icing=o.color??0xffb2ba;
 b.disk(sponge,0,h*.47,0,r-.006,h*.94,r-.006,40);
 for(const y of [.3,.65]){
  b.disk(ivory,0,h*y,0,r-.003,h*.15,r-.003,40);
  b.disk(icing,0,h*y,0,r-.002,h*.048,r-.002,40)
 }
 b.disk(icing,0,h-.013,0,r-.001,.024,r-.001,40);
 b.hoop(icing,0,h-.014,0,r-.011,.013,42);
 for(let i=0;i<26;i++){
  const a=i*tau/26,d=r-.01;
  b.ball(icing,d*cos(a),h-.023,d*sin(a),.014,.018+.008*(i%3),.014);
  b.ball(i%2?ivory:mix(icing,ivory,.36),(r-.023)*cos(a),h,(r-.023)*sin(a),.013,.012,.014)
 }
}
function bake(b,o,r,h,parts){
 const t=o.baked||0;
 if(o.kind==='cake')cake(b,o,r,h,t);else crust(b,o,r,h,t);
 const points=[];
 for(const [i,p] of parts.entries()){
  const {id}=p,x=p.x||0,z=p.z||0,q=min(1.6,max(.44,Math.cbrt((p.amount||1)/18)));
  const spread=liquid(id)||['cheese','blue','cheddar','parmesan','icing'].includes(id);
  let bottom=h;
  for(const pt of points)if(Math.hypot(pt.x-x,pt.z-z)<pt.r)bottom=max(bottom,pt.y);
  const c=bakeColor(tint(id),t);
  if(spread){
   const d=max(.019,min(r*.86-Math.hypot(x,z),.024*Math.sqrt(p.amount||1)+.014));
   const thick=liquid(id)?.006:.012;
   b.ball(c,x,bottom+.002,z,d,thick,d,0,0,0,20);
   for(let j=0;j<8;j++){
    const a=j*2.4+i,dist=d*(j%2?.88:.56);
    const browned=!liquid(id)&&t>.6&&j%3===1;
    b.ball(mix(c,browned?0xc05b17:ivory,browned?.55:.1),x+dist*cos(a),bottom+.004,z+dist*sin(a),d*.178,thick*.83,d*.165)
   }
   points.push({x,z,r:d,y:bottom+thick+.002})
  }else{
   ingredient(b.at(x,bottom,z,i*2.39,q),id);
   points.push({x,z,r:q*.032,y:bottom+.017*q})
  }
 }
 if(o.cut){
  for(let i=0;i<8;i++){
   const slice=b.at(0,h,0,i*pi/4);
   const ring=o.kind==='cake'?.012:o.style===2?.034:o.style===1?.027:.017;
   const level=points.reduce((y,pt)=>pt.r>.07?max(y,pt.y):y,h);
   slice.cube(0x8e5025,0,.001,r*.49,.004,.006,r*.98);
   slice.cube(0x8e5025,0,level-h,(r-ring)*.5,.004,.004,r-ring);
   slice.ball(0x8e5025,0,ring*.069,r-ring,.002,ring*.75,ring*1.05)
  }
 }
}
export function food(o){
 const group=new T.Group(),b=new Batch(),g=new Batch(),r=radius(o),h=height(o),parts=o.parts||[];
 switch(o.kind){
  case 'cup':cup(b,g,o,r,h,parts);break;
  case 'pizza':case 'cake':bake(b,o,r,h,parts);break;
  case 'spill':{
   const c=tint(portion(o).id);
   b.ball(c,0,.002,0,r,.002,r*.76,0,0,0,18);
   for(let j=0;j<10;j++){
    const a=j*2.4,d=r*(.62+j%3*.23),s=r*(.24-.066*(j%3));
    b.ball(c,d*cos(a),.002,d*sin(a),s,.002,s*.84);
    b.ball(mix(c,ivory,.58),d*cos(a)-s*.3,.004,d*sin(a),s*.25,.001,s*.13)
   }
   break
  }
  default:{
   const {id,amount}=portion(o);
   if(liquid(id))bottle(b,g,id,amount||1);
   else{
    const count=['pearl','whitePearl','boba','berry','garlic','almond'].includes(id)?5:1;
    for(let i=0;i<count;i++){
     const a=tau*i/count,d=count===1?0:.027;
     ingredient(b.at(d*cos(a),0,d*sin(a),a,count===1?1.24:.92),id)
    }
   }
  }
 }
 b.finish(group);g.finish(group,true);
 return group
}

// A wrist-space rig. Each finger has articulated proximal and distal sections.
// Reflect the complete rig once for the left hand so the thumb stays medial.
function joint(parent,x=0,y=0,z=0){
 const node=new T.Group();node.position.set(x,y,z);parent.add(node);return node
}
const rigs=new WeakMap();
export function hand(side=1,look){
 const root=new T.Group(),mirror=joint(root),arm=joint(mirror),palm=joint(arm),digits=[];
 mirror.scale.x=side<0?-1:1;
 const skin=skinOf(look),cloth=fabrics[look?.[22]]||0x187d97;
 const nail=mix(skin,0xffd8d2,.56),edge=mix(cloth,0x142541,.38);
 const b=new Batch();
 // Ribbed folded cuff, piping and two-tone enamel badge.
 const sleeve=b.at(0,0,0,0,1,pi/2);
 sleeve.lathe(cloth,[[.033,.044],[.052,.05],[.057,.067],[.052,.083],[.059,.097],[.073,.237],[0,.237]],20);
 sleeve.disk(ivory,0,.027,0,.049,.04,.045,24);
 sleeve.hoop(edge,0,.009,0,.045,.003);
 sleeve.hoop(gold,0,.019,0,.046,.002);
 sleeve.hoop(edge,0,.047,0,.049,.004);
 sleeve.hoop(mix(cloth,ivory,.32),0,.067,0,.057,.0025);
 for(let i=0;i<20;i++)sleeve.at(0,.033,0,tau*i/20).ball(0xefdcbc,0,0,.047,.0015,.011,.0015);
 b.disk(skin,0,0,-.008,.031,.065,.033,18,pi/2);
 emblem(b.at(-.012,.046,.031,0,.53,-pi/2,.22),edge);
 b.finish(arm);
 const pad=new Batch();
 pad.ball(skin,0,0,-.054,.044,.023,.063,0,0,0,20);
 pad.ball(skin,-.021,-.009,-.045,.024,.019,.04,0,.19,0,16);
 pad.ball(skin,.018,-.004,-.05,.025,.019,.047,0,-.16,0,16);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.021,z=-.094+[0,-.004,.001,.011][i],r=[.0117,.0118,.011,.0099][i];
  const length=[.073,.082,.075,.062][i];
  pad.ball(skin,x*.92,.001,z+.016,r*1.24,r*1.37,.032,0,(1.5-i)*.1,0,12);
  const base=joint(palm,x,0,z),tip=joint(base,0,0,-length*.5);
  const proximal=new Batch(),distal=new Batch();
  proximal.ball(skin,0,0,-length*.23,r,r*1.05,length*.39,0,0,0,12);
  proximal.ball(skin,0,0,-length*.48,r*.96,r,length*.14,0,0,0,12);
  distal.ball(skin,0,0,-length*.19,r*.95,r*.97,length*.34,0,0,0,12);
  distal.ball(nail,0,r*.79,-length*.355,r*.63,.002,r*.87,-.23,0,0,10);
  proximal.finish(base);distal.finish(tip);
  digits.push({base,tip})
 }
 pad.finish(palm);
 const thumb=joint(palm,-.026,-.004,-.035),thumbTip=joint(thumb,0,0,-.041);
 const a=new Batch(),end=new Batch();
 a.ball(skin,0,0,-.019,.016,.016,.037,0,0,0,14);
 end.ball(skin,0,0,-.014,.013,.014,.026,0,0,0,14);
 end.ball(nail,-.009,.007,-.025,.006,.002,.01,-.18,-.22,.85,10);
 a.finish(thumb);end.finish(thumbTip);
 rigs.set(root,{arm,palm,digits,thumb,thumbTip});animateHand(root,0,0);
 return root
}
export function animateHand(group,grip=0,time=0){
 const rig=rigs.get(group);if(!rig)return;
 const {arm,palm,digits,thumb,thumbTip}=rig,q=min(1,max(0,grip));
 const relax=sin(time*2.24)*.022*(1-q);
 arm.rotation.set(.26,.36,-.38,'YXZ');
 palm.rotation.set(.245-.225*q+relax,.22-.27*q,.41-1.35*q,'YXZ');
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

import * as T from './three.module.min.js?v=3f74c932025c';
import {group} from './models.js?v=3f74c932025c';
import {displayRack,shelfRows,rackSilhouette,worktop} from './pantry-art.js?v=3f74c932025c';
import {center,facing,surface,rackKeys,rackStock,ingredient,counters,furniture} from './pantry.js?v=3f74c932025c';

const cream=0xffefd7,coral=0xf67351,dark=0x4a2927,mint=0x2f998d,oak=0xd98e54,gold=0xffbb38;
const vec=(...a)=>new T.Vector3(...a);

export function roomArt(scene,S){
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
export function buildFurniture(layout,parent,S,orders,racks,shelves){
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
  const rows=shelfRows(k,keys,hit);
  rackSilhouette(far,k,keys);
  near.visible=false;
  shelves.push({near,far,x,z,load:()=>displayRack(near,k,rows,ingredient)})
 });
 batch(parent);batch(parent,true)
}

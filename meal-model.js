import * as T from './three.module.min.js?v=3f74c932025c';
import {inks,straws,cupFillings} from './food-art.js?v=3f74c932025c';

export function mealModel({V,box,cyl,mesh,bar,flat,ball,batch,label,ring,group,icon,teaColors,pi,brass,espresso,green,ivory,oat,red}){
 return function meal(p,d,ready=false,underway=false,withStraw=true){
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
   const bits=cupFillings(d);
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
}

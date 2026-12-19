// Top and bottom IDs are independent. Both follow the same rig as everyday clothes.
const palette=[
 [0xfff8ef,0xf4c884,0xffc0b5],[0x1b203d,0xffecbf,0xfc5486],
 [0xffa5c7,0xffebf2,0xc04371],[0x285acf,0xfff6eb,0x62f2d3],
 [0xe75779,0xffead7,0xffb676],[0x202438,0xff5625,0xbff4ff],
 [0x402063,0xffd279,0xc185ff],[0xf9dbb8,0x7c4741,0xfffcec],
 [0xa99aff,0xffecfb,0xff88ad],[0x218673,0xdfff90,0xfffbe7],
 [0x9edcff,0xfffeff,0x38cdff],[0x292358,0xffdc70,0x9fd3ff]
];
export function collectionOutfit(look,body,head,limbs,kit){
 const {group,ball,bar,ring,box,cyl,jewel,star}=kit;
 const pair=[-1,1],coat=look[21]-21,lower=look[23]-20;
 const {sin,cos,PI}=Math;
 if(coat>=0){
  const [base,edge,detail]=palette[coat],formal=[1,7,11].includes(coat);
  const bow=(p,x,y,z,c,r)=>{
   for(const s of pair)ball(p,x+s*r,y,z,r*1.18,r*.78,r*.58,c,10).rotation.z=s*.26;
   ball(p,x,y,z+.016,r*.58,r*.61,r*.52,edge,10)
  };
  cyl(body,0,.717,0,.261,.427,base,.29,24);
  ring(body,0,.528,0,.288,.022,edge,true);
  for(const s of pair){
   const arm=limbs[s<0?1:3];
   const puff=coat%2===0;
   ball(arm,s*.02,-.048,.012,.135,puff?.122:.14,.141,puff?edge:base,12);
   cyl(arm,s*.025,-.144,.03,.119,.058,base,.11,14);
   ring(arm,s*.025,-.166,.03,.113,.012,edge,true,16);
  }
  if(coat%2===0){
   for(const s of pair){
    bar(body,[s*.175,.865,.195],[0,.682,.268],.024,edge);
    bar(body,[s*.062,.681,.27],[s*.084,.56,.276],.012,detail)
   }
   bow(body,0,.672,.286,detail,coat===2?.09:.054);
   for(let i=-3;i<=3;i++)ball(body,i*.047,.769+i*i*.008,.271-i*i*.004,.014,.014,.014,edge,8);
   if(coat===0){
    // A folded chapel veil, with a pearl band and blossoms above the bangs.
    for(let j=-3;j<=3;j++){
     ball(head,.115*j,-.158,-.408+.011*j*j,.139,.585-.019*j*j,.092,j%2?0xfffafb:0xdbe6ff,12).rotation.z=j*.081;
     ball(head,.101*j,.444-.009*j*j,.239,.032,.028,.03,base,10)
    }
    for(const s of pair)for(let j=0;j<5;j++){
     const t=j*2*PI/5;
     ball(head,s*.36+.048*sin(t),.326+.048*cos(t),.255,.041,.042,.036,detail,10)
    }
   }else if(coat===4||coat===10){
    for(const s of pair)star(body,.13*s,.625,.273,.042,edge)
   }else if(coat===8)for(const s of pair)bow(limbs[s<0?1:3],0,-.114,.147,detail,.044);
  }else if(formal){
   box(body,0,.755,.258,.163,.255,.041,0xfff7ec,.014);
   for(const s of pair){
    bar(body,[.154*s,.878,.207],[0,.598,.295],.038,edge);
    box(body,s*.162,.795,.239,.095,.069,.024,base).rotation.z=s*.46
   }
   bow(body,0,.807,.305,coat===1?base:edge,.062);
   for(let j=0;j<3;j++)ball(body,0,.571+j*.055,.298,.015,.015,.016,edge);
   jewel(body,.146,.735,.258,.036,coat===1?2:5,look,false)
  }else{
   ring(body,0,.859,0,.26,coat===9?.075:.039,edge,true);
   box(body,0,.694,.277,.027,.324,.018,edge);
   for(const s of pair){
    box(body,.14*s,.623,.25,.121,.064,.045,detail,.014).rotation.z=s*.22;
    if(coat===3||coat===5)bar(body,[.2*s,.858,.199],[.054*s,.718,.27],.027,edge);
    else bar(body,[.084*s,.827,.277],[.074*s,.674,.286],.011,detail)
   }
   star(body,.133,.767,.262,.063,detail)
  }
 }
 if(lower>=0){
  const [base,edge,detail]=palette[lower];
  cyl(body,0,.466,0,.29,.122,base,.287,24);
  if(lower%2===0){
   const long=[0,6,10].includes(lower),layers=long?3:lower===2?3:2;
   const step=long?.115:.069;
   for(let j=0;j<layers;j++){
    const r=.368+j*.052,y=.544-step*(j+1);
    cyl(body,0,y+step*.52,0,r-.079,step*1.16,j%2&&lower===2?edge:base,r,32);
    ring(body,0,y,0,r,.013,j===layers-1?detail:edge,true,32);
    for(let i=0;i<14;i++){
     const t=(i+.5*j)*PI/7;
     ball(body,sin(t)*r,y,cos(t)*r,.066,.028,.023,edge,8).rotation.y=t
    }
   }
   if(long)for(let i=0;i<8;i++){
    const t=i*PI/4;
    ball(body,.436*sin(t),.278,.436*cos(t),.023,.037,.023,detail,8)
   }
  }else for(const s of pair){
   const leg=limbs[s<0?0:2],loose=lower===5||lower===9;
   cyl(leg,0,-.15,0,.143,.333,base,loose?.147:.118,14);
   ring(leg,0,-.291,0,loose?.15:.122,.015,edge,true,14);
   if(loose)box(leg,.091*s,-.163,.092,.146,.135,.102,edge,.025);
   else bar(leg,[s*.126,-.024,.053],[s*.105,-.282,.057],.012,edge)
  }
 }
}

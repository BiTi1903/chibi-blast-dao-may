import {wearingSet} from './outfit-sets.js?v=3f74c932025c';
import {collectionOutfit} from './wedding.js?v=3f74c932025c';
import {priceOf} from './closet.js?v=3f74c932025c';

// Extra cuts use the same coordinates, dye channels and material cache as the base
// doll. Batch moving groups separately so skating, flapping and twinkling survive
// the static-body merge on both the WebGL and the software renderer.
export function adorn(look,a,top,limbs,kit){
 const {group,bar,ball,ring,cyl,box,glow,jewel,batch,star,color,apron,trim,bottom,boot,gold}=kit;
 const style=look[7],cap=look[19],clip=look[20],coat=look[21],skirt=look[23],shoes=look[24],wings=look[28],crown=look[43],print=look[48];
 const {sin,cos,PI}=Math;
 const milk=0xfff6db,rose=0xf84771,foam=0xb2fff5,blue=0x1a336e,ice=0x42cdfd,ink=0x30274f;
 const sides=[-1,1],motion=[];
 function glint(p,x,y,z,size,c=milk){
  star(p,x,y,z,size,c)
 }
 function dial(p,x,y,z,r){
  const d=group(p,x,y,z);
  ring(d,0,0,0,r*.78,r*.19,gold,false,16);
  for(let j=0;j<8;j++){
   const t=j*PI/4;
   box(d,sin(t)*r,cos(t)*r,0,r*.39,r*.5,r*.34,gold).rotation.z=-t
  }
  for(const t of [0,PI/3,2*PI/3])box(d,0,0,0,r*.11,r*1.5,r*.19,milk).rotation.z=t;
  jewel(d,0,0,.018,r*.36,5,look,false);
  batch(d);
  motion.push(t=>{d.rotation.z=(x<0?-1:1)*t})
 }
 function petal(p,x,y,z,w,h,c,angle){
  const m=ball(p,x,y,z,w,h,.026,c,10);
  m.rotation.z=angle;
  return m
 }
 // Hair silhouettes are distinct from the hairline: the selected bangs still
 // show through under headpieces.
 if(style===4){
  for(let i=0;i<5;i++){
   const t=i/4;
   ball(top,t*.427-.169,.399-.058*t,.187-.008*i,.084,.233,.109,color).rotation.z=-1.04;
   ball(top,t*.427-.152,.426-.068*t,.274-.006*i,.016,.113,.022,trim).rotation.z=-1.04
  }
 }
 if(style===8){
  for(let i=-3;i<=3;i++){
   const clump=group(top,.095*i,.401-.013*i*i,.027);
   clump.rotation.set(-.54,0,-.15*i);
   cyl(clump,0,.037,0,.005,.367,color,.116,7);
   cyl(clump,0,.134,0,.005,.175,ice,.06,7)
  }
  for(const u of sides)glint(top,u*.255,.507,.03,.044,foam)
 }
 if(style===9){
  // Low knot and two silk streamers.
  cyl(top,0,.193,-.036,.474,.091,blue,.49,36);
  for(const y of [.147,.233])ring(top,0,y,-.036,.487,.009,ice,true);
  jewel(top,0,.199,.463,.048,1,look);
  for(const u of sides)petal(top,.43+u*.064,.126,-.215,.073,.224,u>0?ice:blue,u*.44)
 }
 if(style===10||style===11){
  for(const u of sides){
   const tress=group(top,u*.427,.196,-.094);
   if(style===10){
    for(let j=0;j<9;j++){
     const x=u*(.066+.066*cos(j*1.06)),z=.071*sin(j*1.06);
     const curl=ball(tress,x,-.078*j,z,.118-j*.006,.097,.104,color);
     curl.rotation.z=-u*.67;
     if(j===0||j===6)ring(tress,x,-.078*j,z,.109-j*.005,.013,gold,true,18)
    }
    glint(tress,u*.136,.083,.129,.054,0xffdf79);
    jewel(tress,u*.05,-.683,.066,.046,5,look)
   }else{
    ball(tress,0,.118,0,.153,.167,.174,color,16);
    ring(tress,0,.084,0,.163,.021,gold,true,22);
    for(let j=-1;j<=1;j++){
     const drop=.151+.071*(1-j*j);
     bar(tress,[u*j*.088,.102,.144],[u*j*.088,-drop,.223],.008,gold);
     jewel(tress,u*j*.088,-drop,.223,j?.027:.046,j?2:3,look,j===0)
    }
   }
   batch(tress);
   motion.push(t=>{tress.rotation.z=u*.067*sin(t*2.7+u*.4)})
  }
 }
 if(clip===6||clip===7){
  if(clip===6){
   for(const u of sides)cyl(top,.284+.026*u,.209+.04*u,.394,.002,.136,gold,.049,3).rotation.z=-.54+(u===1?0:PI)
  }else jewel(top,.312,.183,.387,.059,1,look);
  glint(top,.211,.23,.44,.056,foam);
  glint(top,.35,.132,.408,.04,0xffdf7a)
 }
 if(cap===7){
  ball(top,0,.334,-.058,.447,.225,.436,0x6b3724,24);
  for(const u of sides){
   ball(top,u*.43,.147,0,.09,.226,.146,0x6b3724);
   ring(top,u*.125,.301,.345,.108,.026,gold);
   ball(top,u*.125,.301,.348,.102,.103,.061,blue);
   glint(top,u*.125-.026,.333,.411,.043,foam)
  }
 }
 if(print===7){
  for(const u of sides)for(let j=0;j<3;j++){
   const h=.665-j*.034;
   bar(a,[u*.015,h-.024,.317],[u*(.147-j*.032),h+.051,.301],.013,j===0?gold:trim)
  }
  glint(a,0,.628,.333,.063)
 }
 // Keep the centre available for custom prints and pendants.
 if(coat>=21||skirt>=20)collectionOutfit(look,a,top,limbs,kit);
 if(coat>=11&&coat<=20){
  const tint=[rose,0x824526,0x228e88,ink,0x703ed5,blue,0x2b1d68,0x1d3b8a,0xc92a54,0xedf6ff][coat-11]||blue;
  const accent=[milk,gold,0x85f7c6,0x5dffeb,0xffd783,ice,0xffa8e8,0xffdf72,0xffc745,0x4ef6ff][coat-11]||ice;
  const gem=[2,5,4,1,3,1,3,1,2,1][coat-11]||1;
  cyl(a,0,.523,0,.285,.073,tint,.29);
  ring(a,0,.549,0,.282,.011,accent,true);
  for(const u of sides){
   const sleeve=group(limbs[u<0?1:3],.033*u,-.101,.03);
   sleeve.rotation.z=u*.27;
   const x=u*.165;
   if(coat===11){
    ball(sleeve,0,0,0,.134,.128,.13,rose);
    for(let j=-2;j<=2;j++)ball(sleeve,j*.047,-.056,.115-.015*j*j,.032,.033,.035,trim,8);
    for(let j=0;j<5;j++)ball(a,u*(.197-.029*j),.811-.053*j,.233+.012*j,.038,.036,.041,trim,8);
    petal(a,.079*u,.522,.317,.039,.086,rose,u*-1.23)
   }else if(coat===12){
    bar(a,[x,.849,.221],[.053*u,.541,.283],.031,tint);
    for(let j=0;j<3;j++)ball(a,u*.194,.756-j*.089,.213,.023,.023,.021,gold);
    cyl(sleeve,0,-.067,0,.12,.064,tint);
    dial(sleeve,0,-.066,.118,.061)
   }else if(coat===13){
    for(let j=0;j<3;j++){
     const leaf=petal(sleeve,(.029+j*.02)*u,.014-j*.018,.079,.061,.138,[tint,accent,trim][j],u*(.51+j*.49));
     leaf.rotation.x=.17
    }
    for(let j=0;j<3;j++)petal(a,(.052+j*.043)*u,.521+.026*j,.311-j*.016,.02,.069,j===1?tint:accent,-u*(.71+.18*j))
   }else if(coat===14){
    for(let j=0;j<2;j++){
     const y=.768-j*.117;
     bar(a,[.205*u,y+.051,.177],[.035*u,y-.019,.265],j?.016:.028,j?glow(accent):tint);
     cyl(sleeve,0,-.064+j*.068,0,.117,.04,j?tint:glow(accent))
    }
    box(a,0,.689,.27,.019,.272,.016,trim)
   }else if(coat===15){
    for(let j=-1;j<=1;j++)petal(sleeve,u*j*.039,0,.058,.062,.149,j?tint:accent,u*.44*j);
    for(let j=0;j<5;j++){
     const x=u*(.206-j*.038);
     ball(a,x,.626+.178*(x/.206)**2,.321-.096*(x/.206)**2,.017,.016,.015,j%2?accent:trim)
    }
    ring(a,u*.219,.53,.21,.048,.011,accent)
   }else if(coat===16){
    for(let j=0;j<3;j++){
     const plate=box(sleeve,0,.058-j*.071,0,.259-j*.02,.092,.241,[tint,trim,ice][j],.032);
     plate.rotation.z=u*.077
    }
    for(let j=0;j<2;j++)bar(a,[x,.839-.059*j,.212],[.015*u,.72-.059*j,.267],.024,j?tint:accent)
   }else if(coat===17||coat===19){
    for(let j=-1;j<=1;j++){
     const fl=petal(sleeve,u*j*.045,.02,.06,.075,.175,j===0?glow(accent):tint,u*.42*j);
     fl.rotation.x=.2
    }
    for(let j=0;j<4;j++)jewel(a,u*(.18-j*.04),.78-j*.05,.24+j*.018,.026,coat===19?5:3,look,j%2===0);
    ring(sleeve,0,-.04,0,.135,.014,glow(accent),true,20);
    glint(a,u*.22,.82,.18,.062,accent)
   }else{
    box(sleeve,0,.04,0,.28,.12,.26,tint,.04);
    ring(sleeve,0,.09,0,.145,.016,glow(accent),true,20);
    bar(a,[x,.84,.21],[.02*u,.56,.28],.026,glow(accent));
    jewel(a,u*.21,.81,.18,.044,coat===20?1:5,look);
    const cape=box(a,u*.12,.52,-.26,.24,.58,.045,tint,.02);
    cape.rotation.y=u*.18;cape.rotation.x=.14;
    glint(a,u*.22,.44,-.29,.055,accent)
   }
   glint(sleeve,u*.074,-.038,.143,.051,accent)
  }
  jewel(a,0,.523,.319,.056,gem,look);
  if(!print&&!look[42]&&!look[26])jewel(a,0,.683,.299,.056,gem,look)
 }
 if([10,12,14,16,18].includes(skirt)){
  const idx=(skirt-10)/2;
  const tint=[rose,0x188477,0x5d37ab,0x271968,0xc9254c][idx],accent=[milk,0x82f4ee,0xffdc80,0xffa6ee,0xffd654][idx];
  const fabric=bottom||apron;
  cyl(a,0,.399,0,.247,.224,fabric,.414,32);
  ring(a,0,.289,0,.412,.019,skirt>=16?glow(accent):accent,true);
  for(let j=0;j<12;j++){
   const pleat=group(a);
   pleat.rotation.y=j*PI/6;
   if(skirt===10){
    ball(pleat,0,.329,.372,.114,.074,.044,j%2?milk:trim);
    ball(pleat,0,.42,.325,.034,.043,.025,rose);
    petal(pleat,0,.452,.339,.013,.028,0x2a9560,.63)
   }else if(skirt===12){
    const leaf=petal(pleat,0,.388,.356,.099,.158,j%2?accent:tint,j%2?.13:-.13);
    leaf.rotation.x=-.642;
    ball(pleat,0,.303,.449,.019,.027,.019,trim)
   }else if(skirt===14){
    const pleatFront=box(pleat,0,.377,.373,.141,.166,.026,j%2?tint:fabric,.011);
    pleatFront.rotation.x=-.61;
    ring(pleat,0,.367,.395,.041,.01,gold,false,12)
   }else{
    const petalLayer=petal(pleat,0,.375,.385,.118,.195,j%2?tint:fabric,j%2?.14:-.14);
    petalLayer.rotation.x=-.62;
    if(j%3===0)jewel(pleat,0,.33,.445,.032,skirt===18?5:3,look,false)
   }
   if(j%2===0)glint(pleat,0,.281,.455,.048,accent)
  }
 }
 if([11,13,15,17,19].includes(skirt)){
  const tint=skirt===11?0x593125:skirt===13?ink:skirt===17?0x1b347a:skirt===19?0xeef7ff:blue;
  const accent=skirt===11?gold:skirt===13?0x5dffeb:skirt===17?0xffdf72:skirt===19?0x4ef6ff:ice;
  for(const u of sides){
   const leg=limbs[u<0?0:2];
   cyl(leg,0,-.138,0,.125,.267,bottom||tint,.109);
   cyl(leg,0,-.228,0,.117,.063,skirt>=17?glow(accent):accent,.114);
   if(skirt===11){
    box(leg,u*.079,-.114,.102,.123,.116,.068,tint,.021);
    box(leg,u*.079,-.083,.143,.122,.056,.022,trim,.009);
    ball(leg,u*.079,-.102,.161,.016,.016,.012,gold)
   }else if(skirt===13){
    for(let j=0;j<2;j++)bar(leg,[u*(.066+.028*j),0,.101],[u*(.044+.028*j),-.212,.103],.013,j?trim:glow(accent))
   }else{
    box(leg,0,-.153,.102,.162,.131,.061,skirt===17?gold:trim,.029);
    jewel(leg,0,-.149,.15,.046,skirt===17?5:1,look,skirt>=17)
   }
   glint(leg,u*.102,-.22,.067,.045,accent)
  }
 }
 if(shoes>=6)for(const u of sides){
  const leg=limbs[u<0?0:2];
  const accent=[0xffb8ee,0x5dffeb,ice,0xffdc36,0xb6f2ff,0xffe169][shoes-6]||ice;
  if(shoes===6||shoes===8||shoes===10){
   for(const v of sides)bar(leg,[.071*v,-.232,.058],[-.062*v,-.346,.139],.011,shoes===10?glow(accent):accent);
   if(shoes===6||shoes===10)for(const v of sides)petal(leg,.043*v,-.328,.182,.029,.057,shoes===10?glow(accent):trim,-v*1.06);
   jewel(leg,0,-.337,.196,.038,shoes===6?2:1,look)
  }else{
   cyl(leg,0,-.287,0,.111,.153,shoes===11?gold:boot);
   for(let i=0;i<3;i++)box(leg,0,-.239-i*.045,.112,.142,.023,.025,i===1?glow(accent):trim);
   if(shoes===7||shoes===11){
    cyl(leg,.106*u,-.29,-.035,.062,.131,shoes===11?gold:blue,.059,10);
    const jet=cyl(leg,.106*u,-.386,-.035,.043,.098,glow(accent),.002,7);
    motion.push(t=>{jet.scale.y=.089+.036*sin(t*13);jet.position.y=-.355-jet.scale.y*.5})
   }else for(let j=0;j<2;j++)petal(leg,.097*u,-.306+j*.039,.083,.03,.096,accent,-u*.617)
  }
  glint(leg,.069*u,-.329,.177,.048,accent)
 }
 // Wing pivots remain on the back. Feather size and flap speed vary by material.
 if(wings>=9)for(const u of sides){
  const hinge=group(a,u*.14,.679,-.315),hue=[foam,0xffad56,0xf8bbff,0x88eaff,0xffca48,0x88f4ff][wings-9]||foam;
  if(wings===9){
   for(let j=0;j<2;j++){
    const vane=group(hinge);
    vane.rotation.z=u*(j?-1.883:-.883);
    const h=j?.298:.384;
    ball(vane,0,h,0,.126,h,.053,0x1986bd);
    ball(vane,0,h,.029,.107,h*.953,.039,hue);
    bar(vane,[0,.047,.065],[0,h*1.883,.061],.009,gold);
    for(const v of sides)bar(vane,[0,h,.065],[.077*v,h*1.577,.061],.007,0x3ea9bf);
    jewel(vane,0,h*1.591,.066,.036,4,look)
   }
  }else if(wings===10){
   for(let j=0;j<4;j++){
    const r=.646-.062*j;
    const beam=group(hinge,.221*u,.04,0);
    beam.rotation.z=u*(j*.297-1.72);
    box(beam,0,r*.5,0,.139,r,.068,j%2?0x714c49:blue,.029);
    box(beam,0,r*.5,.035,.077,r*.837,.038,gold,.014);
    glint(beam,0,r,.064,.044,hue)
   }
   dial(hinge,u*.353,.103,.083,.159);
   dial(hinge,u*.541,-.021,.087,.087)
  }else if(wings===11){
   for(let i=0;i<8;i++){
    const start=u*(.22+i*.072),height=.62-.043*i;
    bar(hinge,[start,-.083,.006],[start,height,.01],.009,i%2?gold:milk);
    petal(hinge,start,height,.011,.059,.146,i%2?0x9264f5:hue,-u*.67);
    jewel(hinge,start,-.083,.01,.027,i%2?2:3,look,false)
   }
   bar(hinge,[0,-.083,.01],[u*.736,-.083,.01],.029,gold);
   bar(hinge,[0,-.083,.01],[u*.22,.62,.01],.029,gold)
  }else if(wings===12){
   for(let j=0;j<5;j++){
    const blade=group(hinge,.177*u,0,j*.024);
    blade.rotation.z=u*(-.601-j*.311);
    const h=.782-j*.07;
    cyl(blade,0,h*.483,0,.001,h,j%2?blue:ice,.159,5);
    cyl(blade,0,h*.532,.052,.001,h*.942,j%2?ice:milk,.086,5);
    glint(blade,0,h*.934,.044,.059,hue)
   }
  }else if(wings===13){
   for(let j=0;j<6;j++){
    const plume=group(hinge,.18*u,.04,j*.02);
    plume.rotation.z=u*(-.48-j*.26);
    const h=.92-j*.085;
    petal(plume,0,h*.5,0,.15,h*.52,j%2?0xff3d67:0xff9a2e,0);
    petal(plume,0,h*.55,.035,.085,h*.45,glow(0xffe166),0);
    glint(plume,0,h*.96,.045,.065,0xfff3a8)
   }
   jewel(hinge,u*.22,.12,.06,.065,5,look)
  }else{
   for(let j=0;j<6;j++){
    const ray=group(hinge,.17*u,.04,j*.02);
    ray.rotation.z=u*(-.52-j*.25);
    const h=.94-j*.08;
    cyl(ray,0,h*.48,0,.003,h,j%2?0x4c29a8:0x1b6ed6,.165,6);
    cyl(ray,0,h*.52,.045,.002,h*.92,glow(j%2?0xe58cff:0x5cf7ff),.08,6);
    glint(ray,0,h*.95,.05,.066,0xffffff)
   }
   jewel(hinge,u*.22,.12,.06,.065,3,look)
  }
  batch(hinge);batch(hinge,true);
  motion.push(t=>{
   hinge.rotation.y=u*(.235+.217*cos(t*(wings===9?5.9:2.5)));
   hinge.rotation.z=u*.065*sin(t*2.5)
  })
 }
 if(crown>=11){
  if(crown===11){
   for(const u of sides){
    const ear=group(top,u*.31,.34,.073);
    ear.rotation.z=-u*.31;
    cyl(ear,0,.066,0,.016,.358,milk,.169,4).rotation.y=PI*.25;
    cyl(ear,0,.066,.061,.009,.264,rose,.102,4).rotation.y=PI*.25;
    jewel(ear,0,-.031,.136,.049,2,look);
    glint(ear,0,.249,.015,.054,milk)
   }
  }else if(crown===12){
   for(const u of sides){
    bar(top,[.183*u,.266,.13],[.377*u,.547,.107],.039,ice);
    for(let i=0;i<3;i++){
     const x=u*(.266+.07*i),y=.38+.079*i;
     cyl(top,x,y+.066,.109,.003,.197,i===1?foam:0x77e2ff,.047,6).rotation.z=u*(.32-i*.214);
     if(i===1)bar(top,[x,y,.106],[x+u*.128,y+.016,.106],.022,foam);
     glint(top,x,y+.161,.114,.046,milk)
    }
    jewel(top,.233*u,.342,.322,.061,1,look)
   }
  }else if(crown===13){
   ring(top,0,.303,-.016,.428,.024,gold,true);
   for(const u of sides)for(let i=0;i<6;i++){
    const x=u*(.047+.068*i),y=.321+.013*i,z=.439-.008*i*i;
    petal(top,x,y,z,.052,.111,i%2?0xffc32c:milk,u*.57);
    if(i%2)glint(top,x,y+.084,z+.04,.047,0xffef85)
   }
   jewel(top,0,.322,.467,.081,3,look)
  }else if(crown===14){
   // Upper arch only to avoid a hoop crossing the avatar's cheeks.
   for(let i=0;i<16;i++){
    const t=PI*i/16,next=t+PI/16;
    bar(top,[.487*cos(t),.485*sin(t),-.046],[.487*cos(next),.485*sin(next),-.046],.051,ink)
   }
   for(const u of sides){
    const ear=group(top,.475*u,.017,-.008);
    ear.rotation.y=u*1.17;
    ball(ear,0,0,0,.183,.209,.128,ink);
    ring(ear,0,0,.116,.139,.023,glow(ice));
    for(let j=-2;j<=2;j++){
     const meter=box(ear,j*.039,0,.131,.027,.116,.016,glow(j%2?foam:0xff61d5));
     motion.push(t=>{meter.scale.y=.091+.053*sin(6.7*t+j*1.2)})
    }
    glint(ear,.105,.11,.14,.046,foam)
   }
  }else if(crown===15){
   const halo=group(top,0,.58,0);
   ring(halo,0,0,0,.38,.022,glow(0xfff4a8),true,32);
   ring(halo,0,.02,0,.43,.01,glow(foam),true,32);
   for(let j=0;j<6;j++){
    const ang=j*PI/3;
    jewel(halo,.39*cos(ang),.01,.39*sin(ang),.038,j%2?1:2,look,j%2===0)
   }
   motion.push(t=>{halo.rotation.y=t*.9;halo.position.y=.58+.035*sin(t*2.4)})
  }else{
   ring(top,0,.37,0,.42,.028,gold,true,32);
   for(let i=-3;i<=3;i++){
    const x=.13*i,z=.44-.019*i*i,y=.54-.035*Math.abs(i);
    bar(top,[x,.36,z],[x,y,z],.022,gold);
    jewel(top,x,y+.02,z,i===0?.092:.052,i===0?5:1,look);
    glint(top,x,y+.08,z+.03,.055,0xfff3a3)
   }
  }
 }
 if(look[41]>=7)for(const u of sides){
  const drop=group(top,u*.44,-.24,.32);
  ring(drop,0,-.04,0,.06,.009,glow(look[41]===7?foam:0xffdf7a),false,16);
  glint(drop,u*.05,-.09,.04,.065,look[41]===7?0xff9ef0:foam)
 }
 if(look[42]>=7){
  const collar=group(a,0,.85,.24);
  for(let j=-2;j<=2;j++)jewel(collar,j*.085,-.045+.012*j*j,.06-.012*j*j,j===0?.056:.034,look[42]===7?1:3,look,j%2===0);
  glint(collar,0,-.06,.12,.072,0xfff6b8)
 }
 if(look[44]>=7)for(const u of sides){
  const wrist=limbs[u<0?1:3];
  ring(wrist,0,-.22,0,.115,.014,glow(look[44]===7?0xffdf78:foam),true,20);
  glint(wrist,u*.11,-.22,.08,.055,look[44]===7?0xffb8f0:foam)
 }
 // A small plume follows the avatar, fading to zero at either end of
 // its path. Never stack effects when multiple premium pieces are worn.
 if([7,21,23,24,28,41,42,43,44].some(slot=>priceOf(slot,look[slot]))){
  const complete=wearingSet(look);
  const tint=coat===14||coat===16||coat===20||wings===12||wings===14?foam:coat===19||wings===13?0xff9e54:0xffe282;
  for(let i=0;i<8;i++){
   const u=i%2?1:-1;
   const mote=star(a,0,0,0,(complete?.074:.042)+.016*(i%3),complete?[0xffe980,0xffb7dc,0xb9ffff,milk][i%4]:i%3?tint:milk);
   mote.userData.twinkle=false;
   const drift=t=>{
    const phase=(t*.52+.135*i)%1;
    if(complete){
     const angle=t*1.25+i*PI/4;
     mote.position.set(.72*cos(angle),.09+1.9*phase,.54*sin(angle));
     mote.rotation.z=i+t*.86;
     mote.scale.setScalar(.01+sin(phase*PI)*(.63+.45*cos(5*t+i)));
     return
    }
    mote.position.set(u*(.33+.23*phase+.04*sin(phase*8+i)),.16+.92*phase,.32+.08*cos(phase*5+i));
    mote.rotation.z=t*1.1+i;
    mote.scale.setScalar(.001+sin(phase*PI)**2)
   };
   drift(0);motion.push(drift)
  }
 }
 const pulse=[];
 a.traverse(o=>{
  if(o.userData.twinkle)pulse.push([o,o.rotation.z])
 });
 if(!motion.length&&!pulse.length)return null;
 return time=>{
  for(const play of motion)play(time);
  pulse.forEach(([o,angle],i)=>{
   const t=time*(3.7+i%3*.55)+i*2.4;
   o.rotation.z=angle+.384*sin(t*.57);
   o.scale.setScalar(.29+.924*(.5+.5*cos(t))**2)
  })
 }
}

import * as T from './three.module.min.js?v=island3d2';
import {pi,group,red,oat,ivory,brass,espresso,navy,peach,green,wood,honey} from './models.js?v=island3d2';
import {places} from './shop.js?v=island3d2';

export function buildShop(scene,S,background,icons,chefs=["3 Anh Em"]){
 const {box,ball,ring,bar,cyl,plant,bottle,cup,tex,flat,label,shade,glow,batch}=S;
 const world=group(scene),flames=[],targets={};
 const lightWood=0xffc674,coral=0xf75942,mint=0x4ab79d,gold=0xffc351;
 const disk=(g,x,y,z,r,h,c)=>{const m=cyl(g,x,y,z,r,h,c,r,36);m.rotation.x=pi/2;return m};
 const layer=(x,y,z,a)=>{const g=group(world,x,y,z);g.rotation.y=a;return g};
 const sky=tex('sky',1672,940,(g,w,h)=>g.drawImage(background,0,0,w,h));
 const tiling=(key,cols,rows,c1,c2,line)=>{
  return tex(key,cols*96,rows*96,(g,w,h)=>{
   g.fillStyle=line;g.fillRect(0,0,w,h);
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const s=g.createLinearGradient(0,96*y,0,96*y+96);
    s.addColorStop(0,'#fff6de');s.addColorStop(.044,(x+y)%2?c1:c2);s.addColorStop(.97,(x+y)%2?c1:c2);s.addColorStop(1,'#d39369');
    g.fillStyle=s;g.beginPath();g.roundRect(x*96+1,y*96+1,94,94,5);g.fill()
   }
   const v=g.createLinearGradient(0,0,0,h);
   v.addColorStop(0,'#4c201898');v.addColorStop(.18,'#79341d0f');v.addColorStop(.72,'#fff79b10');v.addColorStop(1,'#78251860');g.fillStyle=v;g.fillRect(0,0,w,h)
  })
 };
 const tiles=tiling('tiles',24,21,'#ffddac','#fcaf6c','#d78a56');
 flat(world,0,0,0,11.2,10.6,tiles,true);
 flat(world,0,0,-3.41,11.2,5.6,sky);
 box(world,0,4.7,1.6,11.9,.24,11.4,oat);
 for(let z=-3;z<7;z+=1.85)box(world,0,4.38,z,11.8,.37,.18,wood,.024);
 for(let u of [-1,1]){
  const w=layer(u*5.6,0,1.7,-u*pi/2);
  flat(w,0,1.98,-.55,13.9,7.8,sky);
  box(w,0,.47,0,10.8,.95,.19,mint);
  box(w,0,1.015,.03,10.8,.14,.31,lightWood,.038);
  box(w,0,4.09,0,10.9,.9,.2,green);
  for(let i=-5.1;i<=5.3;i+=1.7){
   box(w,i,2.32,0,.115,4.63,.2,ivory);box(w,i,2.31,.082,.038,4.65,.06,lightWood);
   if(i>-.5)plant(w,i-.3,1.08,.09,.65)
  }
  box(w,0,3.05,0,10.85,.086,.19,ivory);
  for(let z=-2.2;z<6;z+=2.2)box(world,u*5.19,.005,z-.3,.16,.01,2,wood);
  for(let x=0;x<12;x++){
   const g=layer(-5+x*.91,.002,0,0);
   box(g,0,0,0,.89,.001,.006,honey)
  }
 }
 // Open beachfront at the customer end.
 const sea=layer(0,0,6.88,pi);
 flat(sea,0,2.51,-.5,13.4,7.57,sky);
 box(sea,0,.37,0,11.3,.74,.28,mint);
 for(let u of [-1,1]){
  box(sea,u*3.38,2.3,0,.24,4.6,.31,lightWood);
  for(let j=0;j<7;j++){
   const g=group(sea,u*4.55,2.73,0);g.rotation.y=j*2.4;ball(g,1,0,0,1.25,.18,.48,j%2?0x489837:0x75b63a).rotation.z=-.23
  }
  bar(sea,[u*4.78,.7,0],[u*4.55,2.75,0],.156,wood)
 }
 box(world,0,2.29,-3.355,11.6,4.6,.15,oat);
 flat(world,0,1.68,-3.267,11.2,3.39,tiling('wall',40,12,'#ffe6b7','#fff3d9','#ebbe89'));
 const signIcons=[0,1].map(i=>tex('food'+i,384,384,(g,w,h)=>g.drawImage(icons,i*icons.width/2,0,icons.width/2,icons.height/2,0,0,w,h)));
 for(let i=0;i<2;i++){
  const u=i?1:-1,x=u*2.63,c=i?green:red,bright=i?mint:coral;
  const g=layer(x,0,-3.22,0);
  box(g,0,3.86,0,5.02,1.52,.26,c);
  box(g,0,3.14,.25,4.99,.96,.45,wood,.1);
  box(g,0,3.16,.5,4.89,.866,.14,c,.085);
  box(g,0,3.156,.577,4.67,.694,.04,bright,.065);
  for(let e of [-1,1])for(let j=-1;j<=1;j++)ball(g,e*2.145,3.18+j*.23,.616,.055,.055,.056,glow(0xffef99));
  label(g,.274,3.18,.62,i?2.54:2.19,.66,(i?'Trà sữa • ':'Pizza • ')+chefs[i%chefs.length]);
  flat(g,-1.411,3.205,.655,.89,.89,signIcons[i],false,true).rotation.z=.12;
  for(let j=0;j<17;j++){
   const k=(j-8)*.291,shade=j%2?oat:bright;
   box(g,k,2.712,.393,.294,.1,.964,shade,.022).rotation.x=.25;
   box(g,k,2.489,.832,.298,.223,.116,shade,.051);
   ball(g,k,2.428,.835,.147,.108,.061,shade)
  }
  for(const k of [-2.43,2.43])box(g,k,1.57,.04,.138,3.13,.21,honey,.02);
  box(g,0,1.969,.19,4.68,.098,.38,wood,.021);
  box(g,0,1.999,.39,4.67,.045,.043,lightWood,.009);
  for(let k=-2;k<2.3;k+=.425){
   if(Math.abs(k)<.14)continue;
   if(Math.abs(k+1.15)<.14||Math.abs(k-1.37)<.15)plant(g,k,2.022,.179,.44);
   else if(k<.13&&i)cup(g,k,2.022,.172,.89);
   else bottle(g,k,2.022,.151,.294+.105*(.5+Math.sin(k*5)/2),[peach,red,gold,0x8dc53f,0xa87bcb][Math.abs(Math.floor(k*8))%5])
  }
  for(const d of [-1,1]){
   const j=d*1.86;
   box(g,j,.52,.57,.9,1.04,1,wood)
  }
  // Large ribbed cabinetry and polished worktops.
  box(g,0,.478,.559,4.78,.925,1.015,c,.053);
  box(g,0,.12,1.067,4.76,.107,.063,wood,.018);
  for(let h=-1;h<=1;h++){
   box(g,h*1.566,.535,1.084,1.51,.699,.06,bright,.028);
   box(g,h*1.566,.52,1.117,1.34,.568,.026,c,.016);
   for(let m=-5;m<=5;m++)box(g,h*1.566+m*.113,.466,1.142,.051,.403,.029,bright,.009);
   box(g,h*1.566,.717,1.167,.31,.045,.054,brass,.019)
  }
  box(g,0,.947,.63,4.848,.138,1.187,honey,.047);
  box(g,0,1.019,.632,4.86,.107,1.205,ivory,.042);
  shade(g,0,.012,1.05,6.1,1.15);
  for(const k of [-1,0,1])shade(g,k*1.53,1.075,.54,1.62,1.07)
 }
 const clock=layer(0,2.451,-2.915,0);
 box(clock,0,0,-.077,.38,4.6,.28,wood,.051);
 disk(clock,0,0,.12,.331,.14,espresso);disk(clock,0,0,.202,.291,.042,oat);
 for(let i=0;i<12;i++)disk(clock,.24*Math.cos(i*pi/6),.24*Math.sin(i*pi/6),.232,.014,.012,espresso);
 bar(clock,[0,0,.249],[.109,.143,.249],.015,red);bar(clock,[0,0,.246],[-.135,.057,.246],.017,navy);
 plant(world,0,.02,-1.989,1.08,brass);
 for(const u of [-1,1])for(let i=0;i<3;i++){
  const g=layer(u*(i===1?4.05:1.44),0,-.65+i*2.7,0);
  const h=3.66-(i%2)*.37;
  cyl(g,0,4.2,0,.021,1.36,espresso);
  cyl(g,0,h+.12,0,.089,.156,brass);
  cyl(g,0,h,0,.114,.255,(u<0?red:green),.357);
  ring(g,0,h-.135,0,.339,.029,brass,true);
  ball(g,0,h-.148,0,.152,.123,.152,glow(0xffef99))
 }
 // Ingredient cabinets, service desk and customer seating.
 for(const [key,[name,x,z,angle]] of Object.entries(places)){
  const g=layer(x,0,z,angle),side=key==='cold'||key==='milk',desk=key==='serve';
  targets[key]=new T.Vector3(x,1.25,z);
  if(side||desk){
   const w=desk?6.59:2.78,c=key==='milk'?green:key==='cold'?coral:0x138779;
   box(g,0,.503,0,w,.94,1.1,c,.061);
   for(let k=0;k<Math.floor(w/.149);k++)box(g,k*.149-w/2+.122,.477,.557,.087,.76,.028,key==='cold'?red:mint,.011);
   box(g,0,.094,.557,w,.086,.049,wood,.01);box(g,0,.958,0,w+.07,.13,1.175,honey,.042);
   box(g,0,1.021,0,w+.081,.102,1.189,oat,.044);
   shade(g,0,.014,.6,w*1.36,1.19)
  }
  label(g,0,.518,.629,desk?2.18:side?1.78:1.253,.277,name,'#4e2a25','#ffedd0');
  if(key==='flour'){
   for(let q=-1;q<=1;q++){
    const x=q*.36,y=1.075;
    cyl(g,x,y+.194,-.15,.151,.387,q===0?oat:ivory,.147);
    cyl(g,x,y+.383,-.15,.163,.066,[honey,red,green][q+1]);
    ball(g,x,y+.432,-.15,.057,.04,.057,wood);
    label(g,x,y+.218,.005,.24,.117,['Men','Bột mì','Muối'][q+1],'#6c3825')
   }
   bottle(g,.579,1.077,.09,.41,0x77d4ef,'Nước');
   bowl(g,-.3,.308,red,ivory);bowl(g,.155,.293,mint,oat)
  }
  if(key==='bench'){
   box(g,0,1.104,.104,1.283,.065,.836,lightWood,.03);
   for(let j=-3;j<=3;j++)box(g,0,1.137,j*.096+.104,1.232,.003,.005,0xe2a464);
   box(g,-.424,1.32,-.386,.436,.516,.057,honey,.046).rotation.z=.23;
   bowl(g,.45,-.332,red);plant(g,-.221,1.074,-.41,.351)
  }
  if(key==='oven'){
   box(g,0,1.536,-.114,1.424,.96,.949,0xce3e21,.183);
   box(g,0,1.52,.356,1.254,.799,.13,0xf08339,.062);
   box(g,0,1.499,.423,1.094,.607,.1,espresso,.048);
   box(g,0,1.433,.484,.953,.386,.03,0x3b1714,.012);
   box(g,0,1.221,.518,1.14,.069,.233,navy,.025);
   for(let k of [-.51,.51])disk(g,k,1.789,.49,.058,.045,brass);
   label(g,0,1.814,.49,.795,.123,'LÒ ĐÁ  •  320°C');
   for(let k=-4;k<=4;k++){
    const a=group(scene,x+k*.102,1.266,z+.5);
    ball(a,0,.082,0,.077,.135,.047,glow(0xff7214));
    ball(a,0,.05,.04,.064,.076,.022,glow(0xffdb4b));flames.push(a)
   }
  }
  if(key==='cups'){
   for(let i=0;i<4;i++){
    const x=-.529+i*.348;
    cyl(g,x,1.261,-.218,.142,.369,[0xaf5841,0x639837,0xb88247,0x3b978b][i]);
    cyl(g,x,1.467,-.218,.159,.062,brass);
    label(g,x,1.279,-.068,.25,.124,['Hồng','Lục','Ô long','Lài'][i])
   }
   for(let i=-1;i<=1;i++)for(let j=0;j<3-i;j++)cup(g,i*.345,1.079+j*.046,.201)
  }
  if(key==='brew'){
   for(const u of [-1,1]){
    const a=group(g,u*.35,1.087,-.168);
    cyl(a,0,.059,0,.297,.11,navy);cyl(a,0,.411,-.064,.247,.653,u<0?green:ivory);
    cyl(a,0,.756,-.064,.266,.064,brass);ball(a,0,.808,-.063,.083,.051,.083,espresso);
    cyl(a,0,.364,.241,.047,.143,espresso);box(a,0,.423,.184,.109,.089,.201,brass,.017);
    label(a,0,.59,.189,.37,.171,u<0?'Ủ TRÀ':'NƯỚC',u<0?'#fff5ca':'#177765')
   }
  }
  if(key==='shake'){
   box(g,0,1.16,-.28,1.1,.165,.589,peach,.065);
   box(g,0,1.504,-.422,1.032,.633,.176,green,.078);
   box(g,0,1.838,-.271,1.116,.141,.511,mint,.053);
   for(const u of [-1,1]){
    cyl(g,u*.254,1.474,-.195,.162,.444,0xbcd6db,.124);
    cyl(g,u*.254,1.693,-.195,.181,.095,navy);
    disk(g,u*.254,1.164,.014,.047,.026,glow(0x4efb78))
   }
   for(const u of [-1,1]){cup(g,.526*u,1.079,.19);for(let i=-2;i<=2;i++)bar(g,[u*.526,1.118,.19],[u*.526+i*.059,1.62,.177+i*.02],.018,[red,gold,mint,peach,green][i+2])}
  }
  if(side){
   box(g,0,1.4,-.448,2.74,.691,.19,navy,.045);
   label(g,0,1.639,-.333,2.14,.155,key==='cold'?'SỐT   •   PHÔ MAI   •   NHÂN':'SỮA TƯƠI   •   SIRO   •   TOPPING');
   for(let k=-3;k<=3;k++)bottle(g,k*.331,1.081,-.212,.478,(key==='cold'?[green,red,oat,espresso,red,brass,green]:[peach,0x894ebf,brass,ivory,ivory,mint,red])[k+3]);
   for(let i=-2;i<=2;i++){
    const b=group(g,i*.504,1.162,.257);
    box(b,0,0,0,.481,.174,.467,0xb7cdce,.03);
    box(b,0,.087,0,.424,.02,.404,navy,.01);
    for(let j=0;j<19;j++){
     const col=(key==='cold'?[red,0xffcc47,0x7fae1e,0xdd5441,oat]:[espresso,0xe4faff,0xffbc21,red,0x926ddd])[i+2];
     const x=-.139+j%4*.092,y=.112+j%3*.016,z=-.134+Math.floor(j/4)*.067;
     if(key==='cold'&&i===-1)box(b,x,y,z,.106,.057,.075,col,.009).rotation.y=j;
     else if(key==='cold'&&i===0)ball(b,x,y,z,.046,.021,.079,col,8).rotation.y=j*.97;
     else if(key==='cold'&&i===1){
      cyl(b,x,y,z,.056,.024,0xbc311c,.056,12);ball(b,x-.016,y+.014,z+.009,.009,.003,.01,oat,6)
     }else if(key==='cold'&&i===2){
      cyl(b,x,y,z,.021,.064,oat,.024,8);ball(b,x,y+.043,z,.053,.034,.05,0xc5824e,8)
     }else if(key==='milk'&&(i===-1||i===2))box(b,x,y,z,.089,.083,.073,col,.011).rotation.y=j;
     else ball(b,x,y,z,.054,.051,.053,col,9)
    }
   }
  }
  if(desk){
   plant(g,2.886,1.076,0,.97,coral);plant(g,-2.886,1.076,0,.86);
   box(g,1.525,1.143,0,.646,.133,.492,navy,.045);
   const screen=group(g,1.53,1.41,-.083);screen.rotation.x=-.27;
   box(screen,0,0,0,.715,.485,.097,navy,.044);label(screen,0,0,.062,.621,.236,'3 ANH EM','#ffea86');
   box(g,0,1.11,.027,1.792,.071,.941,wood,.029);
   box(g,0,1.15,.027,1.674,.019,.862,honey);
   cyl(g,-1.342,1.122,0,.213,.087,espresso);ball(g,-1.342,1.17,0,.18,.151,.18,brass);cyl(g,-1.342,1.329,0,.049,.061,navy)
  }
 }
 function bowl(g,x,z,c,fill){
  cyl(g,x,1.15,z,.191,.152,c,.119);ring(g,x,1.223,z,.188,.013,ivory,true);cyl(g,x,1.224,z,.174,.005,fill||0x94361d)
 }
 for(const u of [-1,1]){
  const g=layer(3.84*u,0,5.29,0);
  cyl(g,0,.393,0,.076,.79,green);cyl(g,0,.801,0,.702,.094,honey);
  plant(g,0,.852,0,.55);
  for(const v of [-1,1]){
   const a=group(g,v*.895,0,0);cyl(a,0,.256,0,.059,.471,espresso);cyl(a,0,.467,0,.328,.129,coral);
   box(a,v*.272,.769,0,.12,.579,.532,coral,.058)
  }
  plant(world,4.92*u,0,2.638,1.57,oat);
  const menu=layer(2.173*u,2.905,3.755,pi);
  box(menu,0,0,0,2.249,1.451,.102,wood,.042);box(menu,0,0,.057,2.1,1.295,.057,navy);
  label(menu,0,.404,.092,1.59,.323,u>0?'TRÀ SỮA':'PIZZA','#ffdb81');
  (u>0?['Dâu tây','Matcha đậu đỏ','Khoai môn']:['Xúc xích','Nấm sốt kem','Hawaii']).forEach((t,i)=>label(menu,0,.08-.261*i,.095,1.646,.239,t+'     •     '+[35,45,50][i]+'k'))
 }
 const logo=layer(0,3.414,3.765,pi);
 label(logo,0,0,0,2.87,.637,'Bếp của '+chefs[0],'#fff4ca','#bb4122');
 for(let i=-9;i<=9;i++){
  const y=3.811+.0042*i*i;
  if(i<9)bar(world,[i*.52,y,2.76],[(i+1)*.52,3.811+.0042*(i+1)**2,2.76],.011,espresso);
  ball(world,i*.52,y-.052,2.76,.057,.078,.057,glow(0xffed77))
 }
 batch(world);
 return {flames,targets}
}

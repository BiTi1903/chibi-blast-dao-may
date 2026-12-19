import {counterUI} from './quick-cook.js?v=a6813a694787';
import * as T from './three.module.min.js?v=a6813a694787';
import {studio,group,pi,wood,oat,ivory,brass,navy,espresso,honey,green,peach,red,teaColors} from './models.js?v=a6813a694787';
import {straws,inks} from './food-art.js?v=a6813a694787';
import {bases,sauces,flavors,earned,rewardFor} from './recipes.js?v=a6813a694787';
import {defaults as names} from './art.js?v=a6813a694787';
import {hands} from './hands.js?v=a6813a694787';
import {route,valid,places,title,leaves} from './shop.js?v=a6813a694787';
import {controls,tips,bounded,label,over,liquid} from './touch.js?v=a6813a694787';

const H=2.55,clay=0xce5835,cream=0xffe3ac,dough=0xffe0a4;
const color=k=>teaColors[k]||({water:0x60c9fb,kettle:0x64ceff,tea:0xd49556,milk:ivory,sugar:0xedba54,pesto:0x639f34,white:ivory,curry:brass,bbq:0x8d331b,cheese:brass,flour:red,salt:green,yeast:brass,ice:0xc4f4ff,leaf0:0xb74d2e,leaf1:0x6e9a32,leaf2:0xaa6928,leaf3:0x2e9886,green:0x89b632,thin:honey,charcoal:navy,stuffed:brass,rainbow:peach,classic:honey})[k]||
 (k.startsWith('ink')?inks[+k.slice(3)]:k.startsWith('syrup')?[0,red,brass,espresso,0x864cb7,green][+k.slice(5)]:red);
const tones=['#b33521','#006861','#7d441d'];
export function counter({root,job,station,user,save,notify,sound,done,sale,coast}){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,40),S=studio();
 const {box,cyl,ball,bar,ring,shade,flat,tex,label:sign,glow,clear}=S;
 const sun=new T.DirectionalLight(0xfff2cf,1.97);sun.position.set(-5,10,4);
 scene.add(new T.HemisphereLight(0xfff7ee,0xffc69e,2.14),sun);
 scene.background=new T.Color(0xffde9b);
 const room=group(scene),work=group(scene),shelf=group(scene),tool=group(scene),effects=group(scene),arms=hands(S,scene,user);
 const input=controls({job,station,user,save,notify,sound,done,sale,update});
 let width,height,W,D,angle,sin,cos,wide,slots=[],v={},active='',hint='';
 const screen=()=>root.querySelector('#shopView')||root;
 const panel=counterUI(root,input,job,user,{allowed:()=>same(),row:input.row,complete:input.complete,update,sound,sale,preview:drawDish});
 const world=(x,y,h=0)=>[(x-.5)*W,h,((y-.5)*H+h*cos)/sin];
 const place=(p,x,y,h=0)=>p.position.set(...world(x,y,h));
 const make=(p,x,y,h=0,s=1)=>{const g=group(p,...world(x,y,h));g.scale.setScalar(s);return g};
 const same=()=>job()&&route(job())[0]===station();
 const step=()=>same()?job().step:'';
 function size(){
  width=screen().clientWidth;height=screen().clientHeight;wide=width/height;
  W=Math.min(H*wide,3.13);D=Math.min(1,W/2.37);
  angle=step()==='ready'?.29:step()==='bake'?.39:['decorate','spread','knead','roll','steep'].includes(step())?.88:.623;
  sin=Math.sin(angle);cos=Math.cos(angle);
  camera.left=-wide*H*.5;camera.right=-camera.left;camera.top=H*.5;camera.bottom=-camera.top;
  camera.position.set(0,10*sin,10*cos);camera.lookAt(0,0,0);camera.updateProjectionMatrix()
 }
 function wall(){
  clear(room);
  const warm=job()?.kind==='pizza',accent=warm?clay:green;
  const till=step()==='ready',oven=step()==='bake',edge=till?.49:oven?.44:.33;
  const back=world(0,edge)[2];
  const tiles=tex('kitchen'+warm,512,512,(ctx,w,h)=>{
   ctx.fillStyle=warm?'#edc597':'#9dcaba';ctx.fillRect(0,0,w,h);
   for(let i=0;i<4;i++)for(let z=0;z<4;z++){
    ctx.fillStyle=(i+z)%2?'#fffae0':warm?'#ffebc9':'#e3ffec';ctx.beginPath();ctx.roundRect(i*128+2,z*128+2,124,124,9);ctx.fill()
   }
  });tiles.wrapS=tiles.wrapT=T.RepeatWrapping;tiles.repeat.set(11,4);
  if(till){
   const beach=tex('horizon',1024,512,(c,w,h)=>c.drawImage(coast,0,0,w,h));
   flat(room,0,.33,back-1.7,12,5,beach);
   if(job().free){
    box(room,0,.056,back-.22,W,.129,.602,honey);
    const sig=sign(room,0,.33*D,back-.21,W*.52,.196*D,'GÓC TRƯNG BÀY','#fff5d3','#087569');sig.rotation.x=-angle
   }else for(let i=0;i<4;i++){
    const x=(i-1.5)*.25*W;
    const a=S.chef(room,i,[],'',true);
    a.a.position.set(x,-.478*D,back-.403);a.a.scale.setScalar(.672*D);
    const sig=sign(room,x,.105*D,back+.179,W*.222,.13*D,names[i],'#ffffff',job()?.guest===i?'#07895c':'#273c53');sig.rotation.x=-angle
   }
  }else{
   flat(room,0,.66,back-.46,17,5,tiles);
   box(room,0,.17,back-.404,15,.34,.08,accent);
   box(room,0,.36,back-.4,15,.053,.077,brass)
  }
  const board=tex('oak',1024,768,(c,w,h)=>{
   const cols=['#ffc685','#fac382','#f9b976','#ffc384','#f6b977','#ffc68c'];
   for(let i=0;i<6;i++){
    c.fillStyle=cols[i];c.fillRect(0,i*128,w,128);
    c.fillStyle='#ab612733';c.fillRect(0,i*128,w,3);c.fillStyle='#ffeba955';c.fillRect(0,i*128+3,w,3);
    for(let r=0;r<13;r++){
     const x=(r*393+i*349)%w,y=i*128+10+(r*23)%108;
     c.strokeStyle=r%2?'#bf69121c':'#fff3aa47';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+46,y+(r%4-2)*3,x+76+(r*27)%170,y);c.stroke()
    }
   }
  });board.wrapS=board.wrapT=T.RepeatWrapping;board.repeat.set(6,5);
  flat(room,0,0,back+5.4,16,11,board,true);
  for(const u of [-1,1]){
   const x=u*(W*.55+.267*D);
   S.plant(room,x,0,back+.33,.843*D,accent);
   const z=world(0,.64)[2],napkin=group(room,x,.012,z);napkin.rotation.y=-u*.25;
   box(napkin,0,0,0,.61,.024,.839,ivory,.012);
   for(let i=-2;i<=2;i++){
    box(napkin,i*.122,.014,0,.045,.004,.833,accent);
    box(napkin,0,.015,i*.177,.6,.003,.05,accent)
   }
   cyl(napkin,0,.054,0,.244,.061,oat,.19);
   ring(napkin,0,.09,0,.208,.01,accent,true);
   for(let i=0;i<4;i++)ball(napkin,.09*Math.sin(i*1.59),.108,.1*Math.cos(i*1.59),.079,.079,.079,warm?red:brass);
  }
  if(!till&&!oven){
   const z=world(0,.66)[2];
   shade(room,0,.007,z,2.38*D,1.7*D);
   const b=group(room,0,.043,z);b.scale.setScalar(D);
   box(b,0,0,0,1.94,.082,1.325,warm?0x9d4224:0x12726e,.041);
   box(b,0,.052,0,1.9,.047,1.29,warm?0xf8d290:0xabdfcc,.022);
   for(const a of [-1,1])for(const t of [-1,1])cyl(b,a*.865,.08,t*.565,.022,.009,brass)
  }
  if(oven)makeOven();
  S.batch(room)
 }
 function makeOven(){
  const g=make(room,.5,.427,0,D);
  box(g,0,.502,-.66,2.35,1.31,1.22,clay,.25);
  box(g,0,.441,-.01,1.82,.837,.13,0x631f15,.065);
  box(g,0,.418,.054,1.62,.682,.088,0x261518,.044);
  for(let i=0;i<9;i++)box(g,(i-4)*.216,.914,.019,.202,.176,.157,i%2?0xcd6944:0xe78142,.019);
  box(g,0,.083,.36,2.3,.147,.887,0x853524,.06);
  box(g,0,.163,.35,2.24,.073,.86,0x58505a,.022);
  for(let n=0;n<15;n++){
   const x=(n-7)*.095;
   ball(g,x,.243,.114,.084,.123+(n%4)*.041,.044,glow(0xff7b1b));
   ball(g,x,.23,.168,.055,.081+(n%3)*.039,.037,glow(0xffda48))
  }

 }
 function prop(g,k){
  const c=color(k);
  if(k==='cup'||k==='tea'||k==='shaker'){
   if(k==='shaker'){cyl(g,0,.239,0,.185,.47,green,.139);ring(g,0,.414,0,.189,.018,ivory,true);cyl(g,0,.467,0,.164,.048,color(job().d.flavor))}
   else{
    cup(g,k==='tea'?color(job().d.flavor):0,k==='tea'?.85:0);
    if(k==='tea'&&job().d.extras.length)for(let n=0;n<12;n++)ball(g,.14*Math.cos(n*2.4),.046+.032*(n%3),.14*Math.sin(n*2.4),.028,.028,.028,job().d.extras.includes('pearl')?espresso:ivory,8)
   }return
  }
  if(k==='spoon'){
   ball(g,0,.065,0,.068,.105,.022,0x91abb4);
   cyl(g,0,.247,0,.021,.32,0xc7d8d9);cyl(g,0,.435,0,.032,.208,green);return
  }
  if(k==='kettle'){
   ball(g,0,.181,0,.216,.178,.171,green);ring(g,.18,.218,0,.111,.026,wood);
   bar(g,[-.11,.12,0],[-.349,.311,0],.045,green);
   cyl(g,0,.349,0,.129,.029,brass);ball(g,0,.389,0,.04,.036,.04,wood);return
  }
  if(bases.includes(k)){
   const pin=group(g,0,.151,0);pin.rotation.z=pi/2;
   cyl(pin,0,0,0,.075,.368,c);
   for(const u of [-1,1])cyl(pin,0,u*.239,0,.036,.108,wood);return
  }
  if(liquid(k)||k.startsWith('ink')){
   cyl(g,0,.171,0,.109,.334,c,.117);ball(g,0,.326,0,.11,.074,.11,c);
   cyl(g,0,.416,0,.053,.118,c);cyl(g,0,.469,0,.061,.033,k==='milk'?0x429ddb:brass);
   cyl(g,0,.174,0,.118,.158,oat,.118);
   if(flavors.includes(k)||sauces.includes(k))flat(g,0,.179,.121,.154,.148,S.icon(k));
   else ball(g,0,.173,.118,.049,.054,.009,k==='milk'?0x378cbb:c);
   return
  }
  if(['flour','salt','yeast'].includes(k)||k.startsWith('leaf')){
   cyl(g,0,.186,0,.156,.348,k.startsWith('leaf')?c:ivory,.151);
   cyl(g,0,.359,0,.167,.059,c);ring(g,0,.329,0,.157,.009,brass,true);
   sign(g,0,.163,.158,.242,.13,k.startsWith('leaf')?'Trà':label(k),'#502e21','#ffebbd');return
  }
  if(k.startsWith('straw')){
   const m=+k.slice(5);
   cyl(g,0,.25,0,.024,.496,straws[job().d.straw]);
   for(let i=0;m===1&&i<6;i++)cyl(g,0,.068*i+.059,0,.025,.03,ivory);
   if(m>1)flat(g,.006,.381,.035,.172,.172,S.icon(m===2?'bow':'flower'));return
  }
  if(k.startsWith('tint')){cyl(g,0,.125,0,.094,.247,straws[+k.slice(4)]);return}
  if(k.startsWith('print')){S.cup(g,0,0,0);const m=+k.slice(5);if(m)flat(g,0,.168,.132,.145,.144,S.icon(['','sun','heart','goldstar','flower','bow'][m]));return}
  cyl(g,0,.061,0,.178,.115,ivory,.126);ring(g,0,.111,0,.172,.012,green,true);
  if(k==='cheese'||k==='ice'){
   for(let i=0;i<12;i++)box(g,.098*Math.sin(i*2.4),.119+i%3*.028,.086*Math.cos(i*2.4),.066,.053,.061,c,.011).rotation.y=i;
  }else if(k==='pearl'||k==='redbean'){
   for(let i=0;i<21;i++)ball(g,.105*Math.sin(i*2.4),.123+i%3*.027,.11*Math.cos(i*2.4),.035,.035,.035,k==='pearl'?0x39171d:0xaa291b)
  }else {flat(g,0,.158,.014,.314,.304,S.icon(k)).rotation.x=-.61}
 }
 function cup(g,c,fill){
  const shell=new T.MeshLambertMaterial({color:0xe6ffff,transparent:true,opacity:.24,depthWrite:false});
  cyl(g,0,.253,0,.199,.49,shell,.155);
  ring(g,0,.016,0,.154,.008,ivory,true);ring(g,0,.504,0,.197,.014,ivory,true);
  bar(g,[-.128,.061,.096],[-.154,.476,.118],.009,ivory);
  const level=group(g);
  if(c){
   cyl(level,0,.246,0,.19,.478,c,.151);
   cyl(level,0,.484,0,.185,.011,c);
   level.scale.y=fill
  }
  return level
 }
 function stock(){
  clear(shelf);slots=[];
  const list=input.row(),n=list.length,multi=input.rows().length>1;
  if(!n)return;
  const span=multi?.815:.966,gap=Math.min(span/n,.305),scale=Math.min(D,gap*W/.495);
  const barY=.41;
  const shelfZ=world(0,barY)[2];
  box(shelf,0,.013,shelfZ-.2,W*.997,.104,.44,wood,.023);
  box(shelf,0,.076,shelfZ-.2,W,.04,.46,honey,.015);
  function tag(x,name,bg,w){
   const sig=sign(shelf,(x-.5)*W,.041,shelfZ+.092,w,Math.min(.118,w*.39),name,'#fff9de',bg);
   sig.rotation.x=-angle
  }
  for(let i=0;i<n;i++){
   const k=list[i],x=.5+(i-(n-1)/2)*gap,locked=!earned(rewardFor(k),user);
   const on=job().items.includes(k)||[job().d.flavor,job().d.sauce].includes(k);
   const g=group(shelf,(x-.5)*W,.102,shelfZ-.169);
   g.scale.setScalar(scale);shade(g,0,.001,0,.54,.43);prop(g,k);S.batch(g);
   const y=barY-(.102*cos+.169*sin+.155*scale*cos)/H;
   slots.push({k,x,y,g,w:gap*.5,h:Math.max(.09,(.345*scale+.065)/H)});
   tag(x,(locked?'◆ ':on?'✓ ':'')+label(k),locked?'#675754':on?'#007359':tones[job().kind==='pizza'?0:1],gap*W*.97)
  }
  if(multi){
   for(const u of [-1,1]){
    const x=.5+u*.458,g=make(shelf,x,.335,.129,D);
    box(g,0,0,0,.173,.208,.105,wood,.045).rotation.x=-angle;
    const sig=sign(g,0,.057,.106,.157,.164,u<0?'◀':'▶','#fff8d6','#7b351f');sig.rotation.x=-angle;
    slots.push({k:u>0?'next':'prev',x,y:.333,w:.058,h:.102,g})
   }
  }
 }

 function drawDish(){
  clear(work);v={};
  if(!same())return;
  const j=job(),d=j.d,s=j.step;
  const center=(y=.65,h=.135,scale=D)=>make(work,.5,y,h,scale);
  if(s==='stock'){
   const g=center(.697);
   cyl(g,0,.133,0,.44,.237,green,.311);ring(g,0,.249,0,.439,.021,ivory,true);
   cyl(g,0,.244,0,.415,.012,j.items.includes('water')?0xaedce9:0x489583);
   j.items.forEach((k,i)=>{
    if(k==='water')return;
    ball(g,Math.sin(i*2.4)*.151,.26,.118*Math.cos(i*2.4),k==='flour'?.246:.105,.085,.116,k==='yeast'?honey:ivory)
   });
  }
  if(s==='knead'||s==='roll'){
   const g=center(.65);
   for(let i=0;i<85;i++)ball(g,.701*Math.sin(i*2.39),.001,.475*Math.cos(i*3.1),.013,.006,.018,ivory,6);
   v.dough=ball(g,0,.081,0,.402,.182,.348,d.base?color(d.base):dough,32)
  }
  if(s==='fill'){
   const g=center(.686);
   box(g,0,.022,0,1.57,.052,.714,wood,.025);box(g,0,.052,0,1.5,.014,.647,honey);
   const list=[d.sauce,...j.items.filter(k=>['cheese',...input.rows().flat()].includes(k))].filter(Boolean);
   const r=Math.min(.713,1.43/(Math.max(1,list.length)*.386));
   list.forEach((k,i)=>{
    const a=group(g,(i-(list.length-1)/2)*.392*r,.07,0);a.scale.setScalar(r);prop(a,k)
   })
  }
  if(s==='cup'&&!j.items.includes('cup')){
   const g=center();
   cyl(g,0,0,0,.338,.028,green);ring(g,0,.018,0,.287,.009,ivory,true);
   sign(g,0,.024,0,.381,.121,'Đặt ly','#fffbca').rotation.x=-pi/2
  }else if(['cup','water','steep','mix','pour','shake','decant'].includes(s)){
   const g=center(s==='steep'?.60+.65*D*cos/H:.715,.129,1.30*D);v.glass=g;
   const level=s==='cup'?0:s==='water'?j.amount||0:s==='mix'?.45+d.milk*.004:s==='pour'||s==='decant'?j.amount||0:.86;
   const c=s==='cup'?0:s==='water'?0xba7932:s==='steep'?0x98431b:s==='pour'||s==='shake'||s==='decant'?color(d.flavor):new T.Color(teaColors[d.flavor]||0x963f17).lerp(new T.Color(0xffedcc),d.milk*.005);
   v.level=cup(g,c,level);
   if(s==='shake'){cyl(g,0,.537,0,.178,.082,green,.209);cyl(g,0,.625,0,.067,.115,navy,.154)}
   if(s==='water'||s==='steep'){
    v.leaves=group(g);
    for(let i=0;i<12;i++)ball(v.leaves,.128*Math.cos(i*2.39),0,.101*Math.sin(i*2.39),.011,.006,.032,color('leaf'+d.tea),8).rotation.y=i
   }
   if(s==='mix'||s==='shake'||s==='decant'){
    for(let i=0;i<d.ice/10;i++)box(g,.114*Math.cos(i*2.4),.288+i%3*.041,.124*Math.sin(i*2.4),.067,.066,.072,0xcaeaff,.006).rotation.y=i;
    const bits=d.extras.flatMap(k=>Array(d.amount[k]).fill(k));
    if(bits.length)for(let i=0;i<16+bits.length*3;i++){
     const k=bits[i%bits.length];
     ball(g,.148*Math.sin(i*2.4),.045+i%4*.036,.148*Math.cos(i*2.4),.019,.022,.021,k==='pearl'?espresso:k==='redbean'?0x9b221c:k==='mango'?brass:ivory)
    }
   }
  }
  if(['spread','decorate','bake','ready','finish'].includes(s)){
   const pizza=j.kind==='pizza';
   const y=pizza?.65:.74;
   const g=center(y,.136,D*(pizza?1.39:1.13));
   v.food=g;
   const item=S.meal(g,d,s==='ready'||j.cooked,s==='spread'&&!j.sauced,j.style);
   if(s==='spread'&&!j.sauced){
    v.sauce=cyl(g,0,.073,0,.334,.014,color(d.sauce));v.sauce.visible=false
   }
   if(s==='bake'){
    box(g,0,-.018,.14,.845,.032,.761,0xbfc6ce,.015);
    box(g,0,-.024,.815,.109,.066,.672,wood,.027)
   }
  }
 }
 function refresh(){
  input.reset();active='';clear(tool);clear(effects);
  if(!station())return;
  size();wall();if(same())stock();else{clear(shelf);slots=[]}
  drawDish();hud()
 }
 function update(rebuild=true){
  if(rebuild){stock();drawDish()}
  hud()
 }
 function hud(){
  const j=job(),s=step(),a=input.drag,d=j?.d;
  if(s)panel.draw();
  let msg=tips[s]||'Chạm Đi lại để rời quầy.',detail='';
  if(!s&&j)msg='Bạn cần đến '+places[route(j)[0]][0].toLowerCase()+' để làm bước này.';
  if(s==='stock')detail=j.items.length+' / 4';
  if(s==='cup'&&j.items.length)msg='Kéo một hũ lá trà đến miệng ly.';
  if(s==='spread'&&j.sauced)msg='Giữ phô mai trên bánh, thả tay khi vừa đủ.';
  if(s==='steep')detail=Math.min(2,Math.floor((j.amount||0)*2))+' / 2 vòng';
  if(s==='bake'&&j.oven){
   msg=j.cooked?'Kéo xẻng bánh về phía bạn để lấy ra.':'Đang nướng vàng viền bánh…';
   detail=j.cooked?(j.heat>6?'Giòn':j.heat>4?'Vàng':'Mềm'):Math.ceil(3-j.heat)+' giây'
  }
  if(s==='mix')detail='Sữa '+d.milk+'%  ·  Đá '+d.ice+'%  ·  Đường '+d.sugar+'%';
  if(s==='fill')detail=(!d.sauce?'Thiếu sốt':!j.items.includes('cheese')?'Thiếu phô mai':!valid(j)?'Thêm nhân bánh':'');
  if(['fill','finish','mix','decorate'].includes(s)&&valid(j))msg=({fill:'Thêm nhân hoặc kéo khay xuống để mang đi.',decorate:'Thêm nhân hoặc kéo viền bánh xuống để mang tới lò.',finish:'Trang trí thêm hoặc kéo ly xuống để mang đi.',mix:'Thêm topping hoặc kéo ly xuống để đến quầy lắc.'})[s];
  if(s==='steep'&&j.spoon)msg='Đặt tay lên ly và xoay tròn để khuấy tiếp.';
  if(s==='roll'&&d.base)msg='Đẩy qua lại trên bột để cán tiếp.';
  if(s==='spread')detail=j.sauced?'Phô mai '+d.cheese+'%':'';
  if(j?.sort)msg='Chạm hai món để đổi chỗ, rồi bấm Xong.';
  if(s==='ready')msg=j.free?'Kéo món lên kệ để hoàn tất.':'Kéo món đến khách. '+names[j.guest]+' đang chờ đơn.';
  if(a&&a.key!=='target'&&a.key!=='rail'&&!a.attached)msg=label(a.key)+(a.inside&&liquid(a.key)?'  ·  Đang rót…':'  ·  Kéo đến giữa bàn');
  const pages=s?input.rows().length:0;
  if(s&&!j.sort){
   msg=a&&a.key!=='target'&&a.key!=='rail'?label(a.key):({knead:'↔  Nhào bột',roll:'↕  Cán bánh',shake:'↕  Lắc đều',steep:'↻  Khuấy trà',bake:j.oven?j.cooked?'Lấy bánh':'Đang nướng…':'Đưa vào lò',ready:j.free?'Trưng bày':names[j.guest]})[s]||'';
   if(!['bake','mix','spread'].includes(s))detail='';
  }
  const text=[msg,detail,pages,input.page].join('|');
  const el=root.querySelector('#hint9');
  if(!el)return;
  if(hint!==text||!el.childElementCount){
   hint=text;el.hidden=!msg&&!detail;
   el.replaceChildren();
   for(const t of [msg,detail])if(t){const span=document.createElement('span');span.textContent=t;el.append(span)}
   const shelf=root.querySelector('#shelf9');
   shelf.textContent=pages>1?'‹   Kệ '+(input.page+1)+' / '+pages+'   ›':'';
   shelf.hidden=pages<=1
  }
  const progress=root.querySelector('#meter9');
  const value=s==='spread'&&j.sauced?d.cheese/100:j?.amount;
  progress.hidden=!value;progress.firstElementChild.style.width=100*(value||0)+'%'
 }
 function loc(e){
  const rx=Math.min(.265,.427*D/W),ry=.427*D*sin/H;
  const r=screen().getBoundingClientRect?.()||{left:0,top:0};
  return {x:.5+(e.clientX-r.left-width/2)*H/height/W,y:(e.clientY-r.top)/height,rx,ry:Math.max(.103,ry)}
 }
 function hit(p){
  if(!same())return;
  const s=step();
  for(const q of slots)if(Math.abs(p.x-q.x)<q.w&&p.y>q.y-q.h&&p.y<.453)return q.k;
  const bottom=s==='bake'&&job().oven?.407:.645;
  if(over(p,.5,bottom,s==='fill'?.38:p.rx*1.62,s==='bake'?.234:.224))return 'target'
 }
 function down(e){const p=loc(e);input.start(p,hit(p))}
 function move(e){input.move(loc(e))}
 function up(e){
  const p=loc(e),a=input.drag;
  if(a&&!job().sort&&Math.hypot(p.x-a.from.x,p.y-a.from.y)<.035&&a.key!=='rail'&&!a.inside){
   const s=step(),k=a.key;
   if(k==='target'&&['bake','shake','knead','roll','steep'].includes(s)||k!=='target'){
    input.cancel();panel.quick(s==='bake'?'bake':['steep','water','pour','decant'].includes(s)||k==='target'?'action':k);return
   }
  }
  input.move(p);input.end(p)
 }
 function frame(renderer,t,dt,blocked){
  if(width!==screen().clientWidth||height!==screen().clientHeight)refresh();
  if(!blocked)input.tick(dt);
  if(!station())return;
  const j=job(),s=step(),d=j?.d,a=input.drag,k=a?.key;
  const lifting=k==='target'&&['decorate','finish','mix','fill','ready'].includes(s)&&!a.piece;
  const grab=a&&k!=='target'&&k!=='rail';
  const shift=grab?k:'';
  if(active!==shift){
   active=shift;clear(tool);clear(effects);
   if(grab){
    const g=group(tool);
    if(s==='decorate'&&!k.startsWith('ink')||s==='finish'&&!k.startsWith('straw')&&!k.startsWith('print')&&!k.startsWith('tint')){
     flat(g,0,.17,0,.196,.196,S.icon(k)).rotation.x=-angle
    }else prop(g,k);
    g.position.y=k==='spoon'?0:-.171;S.batch(g);
    if(liquid(k))v.stream=cyl(effects,0,0,0,.021,.31,['tea','shaker'].includes(k)?color(d.flavor):color(k));
    else v.stream=null;
    if(['flour','salt','yeast'].includes(k)||k.startsWith('leaf')||k==='cheese'){
     v.grains=Array.from({length:19},(_,i)=>ball(effects,0,0,0,.013*D,.016*D,.012*D,k.startsWith('leaf')?color(k):k==='yeast'?honey:k==='cheese'?brass:ivory,6))
    }else v.grains=null
   }else{v.stream=null;v.grains=null}
  }
  const amount=j?.amount||0;
  for(const q of slots)q.g.visible=q.k!==active&&!(s==='stock'&&j.items.includes(q.k));
  let lx=.229,ly=.777,rx=.771,ry=.777,lift=.198*D,grip=.25;
  if(v.level&&['water','pour','decant'].includes(s))v.level.scale.y=.024+.83*amount;
  if(s==='mix'&&v.level)v.level.scale.y=.45+d.milk*.004;
  if(v.leaves){v.leaves.position.y=.014+.401*(s==='water'?amount:1);v.leaves.rotation.y=j.turn||0}
  if(v.sauce){v.sauce.visible=amount>.01;v.sauce.scale.set(.334*amount,.014,.334*amount)}
  if(s==='bake'){
   const depth=k==='target'?a.depth:j.oven?1:0;
   place(v.food,.5,.685-depth*.302,.207*D);
   v.food.scale.setScalar((1.36-depth*.327)*D);
   lx=.5-.134*D/W;rx=.5+.134*D/W;ly=ry=.822-depth*.321;grip=.85
  }
  if(s==='knead'||s==='roll'){
   const rolling=s==='roll',press=a&&(rolling?a.attached:k==='target');
   const z=press?bounded(a.p.y,.51,.774):.69;
   const pressure=press?Math.max(.35,1-Math.abs(z-.64)*4):0;
   const r=rolling?amount:.03*amount;
   v.dough.scale.set(.399+r*.147+pressure*.046,.169-r*.113-pressure*.039,.34+r*.18+pressure*.027);
   v.dough.position.z=press?(z-.65)*.45:0;
   if(press){
    const sep=(rolling?.282:.133)*D/W*(rolling?1.76:1.4);
    lx=.5-sep;rx=.5+sep;ly=ry=z+.064;lift=.184+D*.153;grip=rolling?.94:.14
   }
  }
  if(lifting||s==='shake'){
   const x=a?bounded(a.p.x,.083,.917):.5,y=a?bounded(a.p.y,.187,.902):.652;
   if(lifting||a){
    const item=v.food||v.glass;
    if(item){place(item,x,y+(j.kind==='tea'?.08:0),.218*D);item.rotation.z=s==='shake'?(x-.5)*2+.18*Math.sin(y*23):0}
    if(s==='fill')work.position.set((x-.5)*W,.091,(y-.652)*H/sin);
   }
   const pad=(j.kind==='tea'?.274:s==='fill'?.705:.54)*D/W;
   lx=x-pad;rx=x+pad;ly=ry=y+.036;grip=.83;lift=.32*D
  }else work.position.set(0,0,0);
  if(grab){
   const pouring=a.inside&&(liquid(k)||v.grains||k.startsWith('ink'));
   let x=a.p.x,y=a.p.y;
   if(k==='spoon'&&a.attached){
    const phase=j.turn||0;
    x=.5+.144*D/W*Math.cos(phase);y=.60+.135*sin*D/H*Math.sin(phase);
    tool.rotation.set(0,0,-.322);
    tool.position.set((x-.5)*W,.129+.438*D,v.glass.position.z+.135*D*Math.sin(phase));tool.scale.setScalar(1.23*D);
    rx=x+.232*D/W;ry=y-.017*D;lift=.129+.861*D;grip=.89
   }else if(s==='roll'&&a.attached){
    tool.scale.setScalar(D*1.94);
    place(tool,.5,bounded(y,.51,.774)+.086*D,.29*D);
    tool.rotation.set(0,0,0)
   }else{
    tool.scale.setScalar(1.14*D);
    const isPot=k==='kettle';
    if(pouring){
     x=s==='spread'||s==='decorate'?x+.267*D/W:.5+.316*D/W;
     y=s==='spread'||s==='decorate'?y-.26*D*cos/H:s==='stock'?.697-.58*D*cos/H:.715-.932*D*cos/H;
     tool.rotation.set(0,0,isPot?.76:1.94);
    }else tool.rotation.set(0,0,.118);
    place(tool,x,y,pouring?.129+D*(s==='spread'||s==='decorate'?.26:s==='stock'?.58:.932):.541*D);
    rx=x+.128*D/W;ry=y+.062*D;lift=tool.position.y;grip=.90;
    if(v.grains){
     v.grains.forEach((q,i)=>{
      q.visible=!!pouring;
      if(!pouring)return;
      const fall=(t*.0029+i*.161)%1;
      q.position.copy(tool.position);
      q.position.x+=D*(-.243+Math.sin(i*3)*.054);
      q.position.y-=D*(.071+(s==='stock'?.29:s==='spread'?.052:.76)*fall*fall);
      q.position.z+=D*Math.cos(i*2.3)*.057
     })
    }
    if(v.stream){
     v.stream.visible=pouring;
     if(pouring){
      const from=tool.localToWorld(new T.Vector3(isPot?-.35:0,isPot?.141:.306,0));
      const end=from.clone();end.y=Math.min(from.y-.01,.129+D*(s==='spread'?.143:s==='stock'?.245:s==='mix'||s==='pour'||s==='water'||s==='decant'?.621*v.level.scale.y:.143));
      v.stream.position.copy(from).lerp(end,.5);
      v.stream.scale.set(.018*D,from.y-end.y,.018*D)
     }
    }
   }
  }
  const shake=Math.sin(t*.003)*.004;
  for(let i=0;i<2;i++){
   const u=i?1:-1,y=(i?ry:ly)+shake;
   const h=!i&&grab&&s!=='roll'?.18*D:lift;
   const wrist=world(i?rx:lx,y,h);
   arms.pose(i,...wrist,world(.5+u*.474,1.155,.136*D),D*1.39,grip,s==='knead'?.09:.48)
  }
  hud();renderer.render(scene,camera)
 }
 return {frame,down,move,up,refresh,hover:e=>hit(loc(e)),cancel:input.cancel,held:()=>!!input.drag,dispose:()=>S.dispose(scene)}
}

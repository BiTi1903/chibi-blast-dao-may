import {bases,sauces,flavors} from './recipes.js';
// All recipes share the same coordinates, from the large cooking surface to cookbook thumbnails.
const tau=Math.PI*2;
export const inks=['#fff5da','#ed3226','#ffbf00','#358c44','#642c25','#f64c8c','#7751e8','#11d0e3'];
export const straws=['#1ac6cf','#ff538d','#9659ed','#f58e10','#3ec96d','#26345e'];
const palettes={
 charcoal:['#6f667d','#4c4552','#282637'],green:['#d7ed84','#94c650','#4a903f'],bbq:['#d87441','#9c441f','#6e2416'],chili:['#ff8052','#ff3022','#b5160b'],curry:['#ffdd50','#ef930a','#ae440d'],truffle:['#e8dcc8','#8c7662','#3d2f28'],
 blue:['#eedffc','#a698fa','#5d4dc1'],melon:['#fbffcd','#cbeb80','#80c43c'],coffee:['#ffe5ba','#a96f49','#653128'],coconut:['#fff','#fff3da','#dec9a6'],honey:['#fff2ac','#ffbc3c','#eb7c11'],
 browntea:['#fff0d6','#c87a42','#5e2712'],matchaBean:['#eefad0','#88c958','#5c2638'],matchaGold:['#fff7b8','#a9dc54','#458432'],
 bacxiu:['#fffdf5','#f3dfc3','#a7744b'],latte:['#fff4df','#d9a066','#7c4724'],mocha:['#efd0b8','#8a5136','#3b1d14'],
 lychee:['#fff7f9','#ffd1de','#f28aa7'],grape:['#f3dcff','#a85ce6','#5b1d99'],
 orange:['#fff2a8','#ffa826','#e8650a'],watermelon:['#ffd4dc','#ff5474','#c41d42'],mangoJuice:['#fff59e','#ffc61a','#f07d0a'],
 tomato:['#ff8550','#e5371e','#a82611'],pesto:['#c5ed5c','#66b53c','#368329'],white:['#fffcda','#ffe0a3','#eba56c'],
 black:['#fff2ca','#e9af75','#b46432'],berry:['#fff0e9','#ff96b5','#ed376c'],matcha:['#f7ffd2','#a6d86a','#458d44'],peach:['#fffabc','#ffb55f','#ff6836'],taro:['#fff0ff','#c092ff','#794abc'],cocoa:['#ffd899','#b97758','#5d2f25'],galaxy:['#83f4ff','#a682ff','#e44fa1'],
 classic:['#ffeb92','#ffb837','#d56c17'],thin:['#fff4b6','#ffcb52','#e79224'],stuffed:['#ffcd52','#ee9135','#cb5c1b'],rainbow:['#fd729e','#ae76ff','#68daff','#78ed9f','#ffde45','#ff9052']
};
export function brush(g){
 const grad=(x,y,X,Y,cols)=>{const l=g.createLinearGradient(x,y,X,Y);cols.forEach((c,i)=>l.addColorStop(i/(cols.length-1),c));return l};
 function paint(path,fill,rim,w=3){if(fill){g.fillStyle=fill;g.fill(path)}if(rim){g.lineWidth=w;g.strokeStyle=rim;g.stroke(path)}return path}
 const path=(s,...args)=>paint(new Path2D(s),...args);
 function oval(x,y,r,h,...args){const p=new Path2D();p.ellipse(x,y,r,h,0,0,tau);return paint(p,...args)}
 function box(x,y,w,h,r,...args){const p=new Path2D();p.roundRect(x,y,w,h,r);return paint(p,...args)}
 function arc(x,y,r,a,b,c,w){const p=new Path2D();p.arc(x,y,r,a,b);paint(p,null,c,w)}
 function star(x,y,r,c){const p=new Path2D;for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,R=i%2?r*.56:r;p.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}p.closePath();paint(p,c,'#c86b1c',3)}
 function piece(k,x,y,z=1,a=0){
  g.save();g.translate(x,y);g.scale(z,z);g.rotate(a);g.lineCap='round';g.lineJoin='round';
  const shade=(...colors)=>grad(-10,-34,12,32,colors);
  const glaze=()=>oval(-11,-14,8,4,'#ffffff99');
  if(k==='heart'){
   path('M0 34C-76 -13 -23 -56 0 -24C23 -56 76 -13 0 34Z',shade('#ffc8d7','#ff4981','#d1155b'),'#a81b40');glaze()
  }else if(k==='flower'||k==='sun'){
   for(let j=0;j<8;j++){g.rotate(tau/8);oval(0,-25,11,16,k==='sun'?'#ffac23':'#ff9fcc',k==='sun'?'#c7710d':'#de517b',2)}
   oval(0,0,21,21,'#ffe863','#e89b10');oval(-8,-4,2,3,'#602216');oval(8,-4,2,3,'#602216');arc(0,0,8,.4,2.6,'#9c341b',2)
  }else if(k==='bear'||k==='cat'){
   const c=k==='cat'?'#fff6c5':'#e99c59';
   for(let x of [-1,1]){
    g.save();g.scale(x,1);
    if(k==='cat')path('M9 -21L28 -36L31 -8Z',c,'#713823',3);else oval(23,-20,13,13,c,'#713823');
    g.restore()
   }
   oval(0,2,35,28,c,'#713823');for(let x of [-1,1]){oval(14*x,-3,4,6,'#461c20');oval(21*x,7,6,3,'#fd766e')}
   oval(0,10,12,8,'#fff8dd');oval(0,6,5,3,'#401427');arc(0,7,7,.35,2.7,'#401427',2)
  }else if(k==='bow'){
   path('M0 0Q-40 -48 -38 0T0 0Q40 48 38 0T0 0Z','#ff619d','#b7115e');oval(0,0,10,13,'#ffe54d','#ac3448')
  }else if(k==='cloud'){
   path('M-28 19Q-51 -5 -23 -12C-17 -39 14 -41 21 -12Q47 -10 33 17Z',shade('#fff','#e0f9ff','#9fd8ff'),'#598dbd')
  }else if(k==='chicken'){
   path('M-10 6L-31 23C-47 19 -48 35 -36 35C-30 46 -20 44 -22 30L1 16Z','#fff5ea','#924421');
   path('M-15 13Q-27 1 -13 -20C-5 -45 39 -40 38 -14Q39 9 12 16Q-2 23 -15 13Z',shade('#ffcf4b','#ef811e','#9e4219'),'#973a0e');
   path('M-4 -16l12 15M10 -22l12 16',null,'#91431a',5)
  }else if(k==='beef'){
   oval(0,0,30,29,shade('#eea269','#a3582b','#582416'),'#67281c');
   for(let i=0;i<11;i++)oval(18*Math.cos(i*2.7),18*Math.sin(i*2.7),2,3,'#632a1677');glaze()
  }else if(k==='bacon'){
   path('M-36 -19Q-20 -29 1 -17T36 -18V16Q15 28 1 19T-36 17Z','#b53b28','#8a3724');
   for(let y of [-10,6])path('M-33 '+y+'q15 -8 34 1t33 -1',null,'#ffceaa',7)
  }else if(k==='fish'){
   box(-35,-19,70,38,9,'#ff975f','#9f3d27');for(let i=-2;i<=2;i++)path('M'+(i*12-7)+' -16q2 12 15 30',null,'#ffe3af',5)
  }else if(k==='squid'){
   oval(0,0,31,22,null,'#9a4a2c',19);oval(0,0,31,22,null,'#fff7dc',14);arc(0,0,27,3.2,6.2,'#ffaa88',4)
  }else if(k==='egg'){
   oval(0,0,32,30,'#fff8dd','#eb9239');oval(-3,-2,18,18,'#ffad07','#ff7817');glaze()
  }else if(k==='cherry'){
   oval(0,0,30,30,shade('#ff7760','#ff332f','#e42211'),'#ad2b1c');oval(0,0,22,22,null,'#ffcc78',4);
   for(let i=0;i<5;i++){g.rotate(tau/5);oval(15,0,6,3,'#fff3ad')}
  }else if(k==='broccoli'){
   box(-7,3,16,30,4,'#bcde52','#589e22');for(const [x,y] of [[-18,-5],[18,-5],[0,-19]])oval(x,y,19,18,shade('#afe351','#42ab29','#177330'),'#397b22')
  }else if(k==='pepperoni'){
   oval(0,3,36,36,'#b72e17','#9e2415');oval(0,0,35,35,shade('#ff7660','#ec311b','#dd2119'),'#be3016',2);
   for(let j=0;j<13;j++)oval(Math.cos(j*2.36)*(j+10),Math.sin(j*2.36)*(j+10),j%4+1,2+j%2,'#ffae74bd');
   arc(0,0,30,3.5,4.9,'#ffb477',3)
  }else if(k==='mushroom'){
   path('M-11 3L-17 30Q0 39 17 30L11 3Z','#fff3cb','#a35225');
   path('M-32 10C-45 -48 46 -48 32 10Q22 20 11 9L-11 9Q-27 20 -32 10Z',shade('#fcf3cd','#edbb82','#c06f41'),'#9a4c2c');
   path('M-26 -4Q-22 -22 -5 -23',null,'#fff6dd',5)
  }else if(k==='basil'||k==='mint'){
   path('M-25 23Q-43 -25 26 -31Q39 29 -25 23',shade('#b6fa53','#41b634','#197d30'),'#337720');
   path('M-27 25L19 -22M-13 11L-13 -9M-13 11L10 11M1 -3V-18M1 -3L18 -4',null,'#c0e857',2.6)
  }else if(k==='chiliRing'){
   oval(0,0,26,22,null,'#ad2315',16);oval(0,0,26,22,null,'#ff4929',10);oval(15,7,4,3,'#fff5ba');glaze()
  }else if(k==='pepper'){
   const p='M-32 17C-54 -35 -23 -44 0 -22C14 -42 49 -26 31 12Q20 38 0 26Q-24 40 -32 17Z';
   path(p,null,'#38871d',16);path(p,null,'#88dd27',10);path(p,null,'#c0fa62',3)
  }else if(k==='olive'||k==='onion'){
   const ol=k==='olive';
   oval(0,0,22,20,null,ol?'#2e2225':'#a7337d',ol?16:9);oval(0,-1,22,20,null,ol?'#55403e':'#f796c3',ol?10:6);
   if(!ol)oval(0,0,13,11,null,'#b33c91',3);
   arc(0,0,22,3.4,4.8,'#fff8',3)
  }else if(k==='pineapple'||k==='pudding'){
   path('M-20 -24Q0 -13 19 -24L31 17Q0 32 -31 15Z',shade('#fff58d','#ffcf21','#ff970b'),'#e78c09');
   if(k==='pudding')oval(0,-22,21,8,'#ac4a1d','#974418');else path('M-20 10L-14 -14M0 13V-8M17 11L13 -11',null,'#fff49d',4)
  }else if(k==='ham'){
   box(-29,-25,58,48,9,shade('#ffb498','#fc736b'),'#c64540');path('M-22 7Q-7 3 1 -7T23 -9',null,'#ffe0bf',7)
  }else if(k==='corn'){
   for(const [x,y] of [[1,-11],[-14,10],[14,12]]){box(x-12,y-11,23,24,8,shade('#fff9a1','#ffcf00','#f48300'),'#ed8400',2);oval(x-3,y-5,5,2,'#fff8ae')}
  }else if(k==='shrimp'){
   path('M9 21L31 5Q46 31 11 31L17 43Q0 37 3 24Z','#fa6a45','#bc3617');
   arc(0,0,23,1.5,6.14,'#bb3d19',29);arc(0,0,23,1.5,6.14,'#ff8755',24);
   for(let i=0;i<4;i++)arc(0,0,23,1.9+i,2.43+i,'#ffe4ad',17)
  }else if(k==='goldstar'||k==='stars'){
   star(0,0,35,shade('#fff8b5','#ffce02','#ff8039'));glaze()
  }else if(k==='crown'){
   path('M-26 23L-36 -21L-13 -8L0 -35L15 -8L36 -21L27 23Z',shade('#fff8a6','#ffd316','#ff9420'),'#b45510');
   box(-28,13,56,13,5,'#fff155','#b76613');oval(0,-2,8,10,'#ff4b86','#f89412')
  }else if(k==='berrybits'){
   path('M0 34C-62 -18 -19 -45 0 -26C37 -44 47 -2 0 34Z',shade('#ff555b','#e11645'),'#b5272f');
   for(let i=0;i<7;i++)oval((i%3-1)*12+(i>5?12:0),-12+Math.floor(i/3)*12,1.8,3.1,'#ffe896');
   path('M0 -23Q-32 -17 -32 -35L-5 -29L0 -42L5 -30L28 -38Q26 -18 0 -23','#7ad32d','#437a1a')
  }else if(k==='cream'||k==='cheeseFoam'){
   const cols=k==='cheeseFoam'?['#fffef2','#fff1b8','#f7cf6a']:['#fff','#fff6df','#ffddb0'];
   for(let i=0;i<4;i++){const w=38-8*i;oval(i===3?7:0,22-i*18,w,17,shade(...cols),k==='cheeseFoam'?'#d89d35':'#dda26a',1.6)}
  }else if(k==='caramel'){
   for(let i=-1;i<2;i++)path('M-26 '+(i*18)+'q15 -15 26 -3t27 -4',null,shade('#fda52f','#9d3a0e'),11)
  }else if(k==='crystal'||k==='jelly'||k==='oreo'){
   const color=k==='crystal'?['#cefaff','#2ddced','#3377d3']:k==='oreo'?['#71524b','#2f2027','#14121d']:['#fff','#fff4cf','#facea5'];
   box(-24,-24,48,48,8,shade(...color),k==='oreo'?'#342534':'#fcffffaa');
   path('M-16 6L2 -15H16L-15 17Z','#fff6')
  }else{
   const cols=k==='mango'?['#fff897','#fdaf1b','#f45e07']:k==='redbean'?['#ff9e90','#bd4254','#72233c']:['#a77b76','#452732','#170f1f'];
   oval(0,0,26,k==='redbean'?18:26,shade(...cols),cols[2],2);glaze()
  }
  g.restore()
 }
 return {grad,paint,path,oval,box,arc,star,piece}
}
const canvasFor=(el,n)=>{const g=el.getContext('2d');g.resetTransform();g.clearRect(0,0,el.width,el.height);g.scale(el.width/n,el.height/n);g.lineJoin='round';g.lineCap='round';return g};
export function thumb(el,key){
 const g=canvasFor(el,100),{oval,box,path,grad,piece}=brush(g);
 g.translate(50,50);
 if(bases.includes(key)||sauces.includes(key)){
  const base=bases.includes(key),y=base?9:-4;
  oval(0,12,46,27,base?'#d7771d':'#79bdd4','#954124',2);
  oval(0,y,45,28,grad(-40,-16,38,20,palettes[key]||palettes.classic),base?'#d97923':'#fff',5);
  if(base){oval(0,y,36,key==='thin'?24:19,grad(0,0,0,24,['#ffc05f','#ffe79b']));if(key==='stuffed')oval(0,y,37,20,null,'#fffac1',5)}
  else path('M-27 -8C0 -41 48 4 5 4Q-22 4 -3 -8',null,'#fff9',4)
 }else if(flavors.includes(key)){
  const pal=palettes[key]||palettes.black;
  path('M3 -24L20 -46',null,'#08769f',10);path('M-33 -28H33L26 38Q0 48 -26 38Z',grad(0,-33,0,43,pal),'#9c6456');
  box(-38,-31,76,12,6,'#fff7e9','#ad7d6f',2);
  for(let i=-1;i<2;i++)piece('pearl',i*16,30-Math.abs(i)*4,.29);
  box(-27,-15,7,33,4,'#fff9')
 }else piece(key,0,1,1.16,.1)
}
export function renderFood(el,d,cooked=false){
 const g=canvasFor(el,720),{grad,path,oval,box,arc,piece}=brush(g);
 if(d.kind==='pizza'){
  const pScale=[0.84,1,1.06][d.size??1]||1;
  g.translate(360,369);g.scale(pScale,pScale*.835);
  oval(0,32,344,342,'#78331346');
  oval(0,15,346,346,'#a04e1d','#6e391d',6);
  oval(0,-2,346,346,grad(0,-330,0,340,['#fff4c8','#efaf69','#da8145']),'#9e4e1d',4);
  oval(0,-2,332,332,null,'#b9723f',3);oval(0,-2,326,326,null,'#ffe29e',3);
  const R=d.base==='thin'?278:258;
  const rim=d.base==='rainbow'?grad(-260,-195,258,168,palettes.rainbow):grad(0,-300,0,320,palettes[d.base]||palettes.classic);
  oval(0,10,308,308,'#bb591c','#8f4315',4);
  oval(0,0,308,308,rim,'#bd5913',4);
  const heat=(d.cookTime??10)*((d.ovenTemp??210)/210);
  const bakeIdx=cooked?(heat>=18.5?3:heat>=14.5?2:heat>=10.5?1:d.bake):d.bake;
  for(let i=0;i<30;i++){
   const a=i*tau/30;
   arc(0,0,294+3*Math.sin(i*4),a,a+.128,'#fff0ad91',7+(i%4));
   arc(0,0,273+2*Math.sin(i*4),a,a+.17,cooked&&bakeIdx>=2?'#7a260855':'#a63c0e35',7);
   if(d.base==='stuffed')arc(0,0,284,a,a+.16,'#fff795',11);
   if(cooked&&bakeIdx>=3&&i%3===0)oval(Math.cos(a)*290,Math.sin(a)*290,10,8,'#3a190a88');
  }
  for(let i=0;i<185;i++){const a=i*2.41,r=R+7+(i*37%Math.max(1,296-R));oval(Math.sin(a)*r,Math.cos(a)*r,i%4+1,2+i%3,i%2?'#ffd278':'#bf531885')}
  oval(0,0,R,R,grad(0,-250,0,250,palettes[d.sauce]||palettes.tomato),'#ce5d22',4);
  g.save();g.globalAlpha=(d.cheese||0)/100;
  const cheese=cooked&&bakeIdx>=2?['#ffcf57','#ff9817','#af3c07']:cooked&&bakeIdx===1?['#ffeb83','#ffc222','#f97d0a']:['#fff4a9','#ffdb51','#ffb229'];
  oval(0,0,R-16,R-16,grad(0,-265,0,250,cheese));
  for(let i=0;i<175;i++){
   const a=i*2.4,r=Math.sqrt(((i*53)%167)/167)*(R-20),x=r*Math.cos(a),y=r*Math.sin(a);
   oval(x,y,4+i%13,4+i%9,i%5===1?(cooked?'#e37223ac':'#fd922a88'):'#fff4ae99')
  }
  for(let i=0;i<36;i++)oval(Math.cos(i*tau/36)*(R-30),Math.sin(i*tau/36)*(R-30),i%4*4+12,21,'#ffdf62');
  g.restore();
  for(const {k,x,y,a,size=1} of d.pieces){
   oval(x,y+6,28*size,28*size,'#a94b1626');piece(k,x,y,size,a*Math.PI/180)
  }
  for(const line of d.lines){
   if(!line.pts.length)continue;
   const stroke=new Path2D();stroke.moveTo(...line.pts[0]);
   for(const point of line.pts)stroke.lineTo(...point);
   g.lineJoin='round';g.lineCap='round';g.lineWidth=line.w+3;g.strokeStyle='#62271444';g.stroke(stroke);
   g.lineWidth=line.w;g.strokeStyle=inks[line.ink];g.stroke(stroke);
   g.lineWidth=line.w*.22;g.strokeStyle='#ffffff44';g.stroke(stroke)
  }
  if(cooked){
   const cutN=[2,3,4][d.cuts??2]||4;
   for(let i=0;i<cutN;i++){g.rotate(Math.PI/cutN);path('M0 -307V307',null,'#97351380',4);path('M4 -305V305',null,'#fff6a083',2)}
  }
  return;
 }

 const color=palettes[d.flavor]||palettes.black,has=k=>d.extras.includes(k);
 const cScale=[0.84,0.95,1.04,1.11][d.cupSize??1]||0.95;
 const shape=d.cupShape||0;
 g.translate(360,360);g.scale(cScale,cScale);g.translate(0,-360);
 oval(0,663,218,39,'#65231238');oval(0,653,196,35,'#f5fbff','#9d5642',4);oval(0,649,172,24,'#99d4df');

 const cupPaths=[
  'M-201 204Q-198 420 -157 620C-151 671 153 671 157 620Q196 398 201 204Z', // Co dien
  'M-185 208C-242 356 -225 566 -152 634C-102 676 102 676 152 634C225 566 242 356 185 208Z', // Bau beo
  'M-172 178L-146 626C-142 668 142 668 146 626L172 178Z', // Ly cao
  'M-196 208Q-194 420 -156 620C-150 671 150 671 156 620Q194 420 196 208Z', // Tai meo
  'M-188 198L-164 618C-158 666 158 666 164 618L188 198Z' // Thuy tinh 3D
 ];
 const cup=cupPaths[shape]||cupPaths[0];
 const cupRim=shape===4?'#5da4c4':'#903d47';
 path(cup,grad(0,212,0,663,color),cupRim,7);
 g.save();g.clip(new Path2D(cup));
 g.globalAlpha=Math.max(0,(d.milk-35)/130);path(cup,'#fff6e5');g.globalAlpha=.07+Math.max(0,(54-d.milk)/140);path(cup,['#802d10','#478515','#c26d16','#b23067'][d.tea]||'#802d10');g.globalAlpha=1;
 if(d.syrup){const col=['','#fc5450','#ffc949','#603122','#7b4de9','#4abd89'][d.syrup];box(-220,477,440,196,0,grad(0,477,0,663,[col+'00',col+'ed']))}
 for(let i=0;i<d.sugar/6;i++)oval((i*51)%333-164,245+i*16,3,3,'#fff6caab');
 const sides=grad(-193,0,195,0,shape===4?['#ffffff78','#fff2','#fff0','#7ed4f568']:['#8b372752','#fff2','#fff0','#90352c68']);
 path(cup,sides);
 if(shape===4){
  for(const fx of [-115,-38,38,115])path('M'+fx+' 205L'+(fx*.86)+' 645',null,'#ffffff55',6);
 }
 for(let j=0;j<d.ice/7;j++){
  g.save();g.translate((j*141%304)-139,250+(j*75)%222);g.rotate(j*.8);box(-33,-33,66,66,14,'#eeffff42','#ffffff87',4);box(-20,-23,35,7,4,'#fff8');g.restore()
 }
 if(has('caramel'))for(let i=0;i<4+2*(d.amount.caramel||1);i++)path('M'+(-182+i*(365/(3+2*(d.amount.caramel||1))))+' 229q-21 80 8 '+(100+i%4*71),null,'#96301185',25);
 const fillings=d.extras.filter(k=>!['cream','cheeseFoam','mint','caramel','oreo'].includes(k)).flatMap(k=>Array(d.amount[k]||1).fill(k));
 if(fillings.length){
  for(let j=0;j<Math.min(56,8+fillings.length*10);j++){
   const n=j%7-3,layer=Math.floor(j/7);
   const filling=fillings[j%fillings.length];piece(filling,n*44+(layer%2)*18-8,621-layer*40-1.9*n*n+4*Math.cos(j),filling==='berrybits' ? .45 : .74,j*.5)
  }
 }
 if(has('oreo'))for(let j=0;j<24*(d.amount.oreo||1);j++)piece('oreo',-138+(j*33)%281,322+(j*167)%301,.09+j%5*.019,j);
 if(has('berrybits'))for(let j=0;j<2+(d.amount.berrybits||1);j++)piece('berrybits',-120+j*228/(1+(d.amount.berrybits||1)),335+(j%2)*61,1.1,j-1);
 if(d.pattern){
  g.globalAlpha=.74;
  for(let i=0;i<17;i++){
   const x=i*89%372-186,y=268+i*19;
   if(d.pattern===1)oval(x,y,11,11,'#fff');
   if(d.pattern===2)piece('heart',x,y,.27);
   if(d.pattern===3)piece('stars',x,y,.34);
   if(d.pattern===4)piece('flower',x,y,.35);
   if(d.pattern===5&&i%3===0)path('M-220 '+y+'l420 77',null,'#fffc',15)
  }
  g.globalAlpha=1
 }
 if(d.sticker){oval(0,405,82,82,'#fff9d7','#da7347',7);oval(0,405,72,72,null,'#ffbb74',3);piece(d.sticker,0,405,1.6)}
 if(d.label){box(-125,488,250,56,24,'#fff7d6','#d85c3a',4);g.fillStyle='#722e37';g.textAlign='center';g.font='32px Nunito';g.fillText(d.label,0,527,224)}
 for(const sticker of d.stickers)piece(sticker.k,sticker.x,sticker.y,sticker.size,sticker.a);
 box(-167,240,25,234,17,'#fff7');box(-145,492,16,65,9,'#fffc');box(142,294,10,115,6,'#fffb');
 g.restore();

 const topY=shape===2?182:207;
 oval(0,topY,209,49,color[1],'#944343',5);
 oval(0,topY-5,195,39,color[0]);

 // Lid & cute ears (cat cup or bear lid)
 const lid=d.lid||0;
 if(shape===3){
  for(const s of [-1,1])path('M'+(s*115)+' '+(topY-8)+'L'+(s*158)+' '+(topY-86)+'L'+(s*62)+' '+(topY-34)+'Z','#fff5f8','#c26686',5);
 }
 if(lid===2){
  for(const s of [-1,1])oval(s*118,topY-115,44,42,'#edffffaa','#b57171',5);
 }
 if(lid!==1){
  path('M-175 '+topY+'Q-170 '+(topY-148)+' 4 '+(topY-139)+'Q173 '+(topY-144)+' 175 '+topY+'Z','#edffff83','#b57171',6);
 }else{
  oval(0,topY-6,204,34,'#e8fbffaa','#9b6b73',5);
 }

 // Foam / cream layer
 const foam=d.foam||0;
 if(has('cream')||has('cheeseFoam')||foam>0){
  const foamCols=foam===2||has('cheeseFoam')?['#fffef2','#fff1b8','#f7cf6a']:foam===3?['#e8fad2','#9fd968','#5b9e3f']:foam===4?['#fff2e2','#c98c63','#6b3822']:['#fff','#fffaea','#ffcaa0'];
  g.save();g.translate(0,-10*((d.amount.cream||1)-1)+(topY-207));
  for(let j=0;j<5;j++){
   const w=151-j*27,x=j%2?15:-7,y=198-j*25;
   oval(x,y,w,36,grad(0,y-35,0,y+33,foamCols),'#d89a6a',2)
  }
  if(foam===4)for(let i=0;i<18;i++)oval(-90+i*10,130+(i%4)*16,3.5,3.5,'#5e2c1c');
  g.restore()
 }else{
  oval(0,topY-15,162,31,grad(0,topY-47,0,topY+18,['#fffbe0',color[0],color[1]]));
 }
 if(has('mint')){if(d.amount.mint>1)piece('mint',100,topY-81,1.15,0);if(d.amount.mint>2)piece('mint',117,topY-61,.96,1);piece('mint',-78,topY-78,1.4,-1);piece('mint',-43,topY-87,1.24,0)}
 if(has('berrybits'))piece('berrybits',-73,topY-75,1.52,-.32);
 if(has('oreo'))for(let j=0;j<20;j++)piece('oreo',-119+j*69%242,topY-53+18*Math.cos(j),.14+j%4*.033,j);
 if(has('caramel')){g.save();g.translate(-15,topY-47);g.scale(3,.9);piece('caramel',0,0);g.restore()}
 if(lid!==1)path('M-156 '+(topY-40)+'Q-136 '+(topY-106)+' -64 '+(topY-119),null,'#fff9',13);
 g.save();g.translate(53,topY-26);g.rotate(.33);const straw=straws[d.straw]||straws[0];box(-20,-173,40,172,10,grad(-20,0,20,0,[straw,'#ffffff',straw,straw]),'#50395b',4);
 if(d.strawKind===1)for(let j=0;j<5;j++)path('M-17 '+(-161+j*33)+'l34 16',null,'#fff',12);
 if(d.strawKind===2)piece('bow',-3,-87,1.3,-.2);
 if(d.strawKind===3)piece('flower',-3,-87,1.27,-.2);
 oval(0,-171,20,7,'#46384e',straw,4);g.restore();
 path('M-210 '+(topY-5)+'Q0 '+(topY+57)+' 210 '+(topY-5)+'L210 '+(topY+22)+'Q0 '+(topY+88)+' -210 '+(topY+22)+'Z',grad(0,topY,0,topY+52,['#e2f9fc','#fff','#ace5f9']),'#a27278',4);
 if(cooked)for(let i=0;i<15;i++)oval(85*Math.cos(i*2.57),285+i*13,4+i%4,4+i%4,'#fff9')
}

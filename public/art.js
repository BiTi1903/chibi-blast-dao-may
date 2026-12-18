import {drawDoll} from './doll.js';
import {palette} from './cloud.js';
export const defaults=['Chloe','Tiny','Luna','Rex'];
export const names=[...defaults], colors=['#ff78bb','#459fff','#b682ff','#62de93'];
export const categories=['Tóc','Mũ','Khuyên tai','Dây chuyền','Trang phục','Giày dép','Ba lô'];
export const outfits=[
['Tóc gốc','Đào tuyết','Xanh biển','Bạch kim'],
['Không đội','Mầm non','Hào quang','Vương miện'],
['Không đeo','Ngọc trai','Trái tim','Sao băng'],
['Không đeo','Mặt ngọc','Thạch anh','Mặt trời'],
['Bộ gốc','Băng giá','Mật ong','Tinh vân'],
['Giày gốc','Bạc hà','Đỏ lửa','Ánh kim'],
['Không đeo','Dâu tím','Biển sâu','Cánh tiên']];
const icons={
 play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
 bolt:'M14 2L3 14h7l-1 8 12-13h-8Z',
 shield:'M12 2L3 6v6c0 5 5 8 9 10 4-2 9-5 9-10V6Z M8 12l3 3 5-6',
 heart:'M12 21L3 12C-2 5 6-1 12 6C18-1 26 5 21 12Z',
 dash:'M3 5l7 7-7 7M13 5l7 7-7 7',
 palette:'M12 2C-2 2-1 22 12 22c6 0-1-7 5-7 8 0 5-13-5-13M7 10h.1M12 6.5h.1M17 9h.1M7 15h.1',
 keys:'M2 5h20v14H2Z M6 10h.1M10 10h.1M14 10h.1M18 10h.1M8 15h8',
plus:'M12 4v16M4 12h16',minus:'M4 12h16',check:'M4 13l5 5L20 6',close:'M6 6l12 12M18 6L6 18',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',edit:'M4 16l-1 5 5-1L21 7l-4-4zM14 6l4 4',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 4q7 8 0 16',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',gear:'M10 2h4l.8 2.7 2.1 1.2 2.7-.7 2 3.5-2 2v2.6l2 2-2 3.5-2.7-.7-2.1 1.2L14 22h-4l-.8-2.7-2.1-1.2-2.7.7-2-3.5 2-2v-2.6l-2-2 2-3.5 2.7.7 2.1-1.2zM8.8 12a3.2 3.2 0 1 0 6.4 0 3.2 3.2 0 1 0-6.4 0',users:'M4 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M1 20v-1q0-5 7-5t7 5v1zM16 5a3.5 3.5 0 0 1 0 7m2 3q5 1 4 5h-3',target:'M3.5 12a8.5 8.5 0 1 0 17 0 8.5 8.5 0 1 0-17 0M12 1v5m0 12v5M1 12h5m12 0h5M12 12h.01',book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15M6 9h2m-2 4h2m8-4h2m-2 4h2',copy:'M8 8h13v13H8zM3 16V3h13',door:'M10 3h10v18H10M2 12h12M9 7l5 5-5 5',swap:'M3 8h17l-4-4M21 16H4l4 4',pin:'M19 10q0 5-7 12Q5 15 5 10a7 7 0 0 1 14 0M10 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',pause:'M8 5v14M16 5v14',reload:'M20 9a8 8 0 1 0 0 7M20 4v6h-6',star:'M12 2l3 6.5 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',bag:'M4 21V7h16v14zM9 9V6a3 3 0 0 1 6 0v3'};
const detail={
 play:'<path d="'+icons.play+'" fill="currentColor"/>',
 coin:'<circle cx="12" cy="12" r="11" fill="#fe9700" stroke="#482913"/><circle cx="11.7" cy="11" r="9.8" fill="#ffdf21" stroke="#fff77a"/><circle cx="11.7" cy="11" r="7.4" fill="#ffbe00" stroke="#eb8400"/><path d="'+icons.star+'" transform="translate(4.2 3.5) scale(.63)" fill="#fff581" stroke="#fa9700"/>',
 gem:'<path d="M1 9l5-6h12l5 6-11 13Z" stroke="#142f79" stroke-width="2" fill="#079aff"/><path d="M1 9l5-6h12l5 6z" fill="#88ffff"/><path d="M7 9l5-6 5 6-5 13Z" fill="#22e1ff"/><path d="M7 9h10l-5-6zm-6 0h6L6 3z" fill="#edffff"/><path d="M17 9h6L12 22z" fill="#1764ec"/>',
 crown:'<path d="M2 6l5 4 5-7 5 7 5-4-3 13H5Z" fill="#ffe337" stroke="#ffa308" stroke-width="1.7"/><path d="M5 16h14" stroke="#f99700" stroke-width="2"/><path d="M10 11l2-3 2 3-2 3z" fill="#ff6924"/>'
};
export const ic=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+(detail[k]||'<path d="'+icons[k]+'" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(['next','prev','check','pause','plus'].includes(k)?3.6:2.35)+'"/>')+'</svg>';
export const item=i=>'<span class="item" style="--pos:'+(i%2*100)+'% '+(i>1?100:0)+'%"></span>';
export function face(i){return '<span class="face" style="--color:'+colors[i]+'"><canvas data-face="'+i+'" width="190" height="190"></canvas></span>'}
export const companions=new Image;
companions.src='art/pals.webp';
const sprites=new Image,items=new Image;sprites.src='art/crew.webp';items.src='art/items.webp';
export const artLoaded=Promise.all([sprites.decode(),items.decode(),companions.decode()]);
const cache=new Map();
const necks=[[326,276],[298,279],[339,285],[300,300]];
const hair=[
 'M34 327V0H600V300H433L396 276L403 243L424 214L411 191L383 191L368 220L320 220L310 192L278 180L252 195L262 231L268 264L297 285L244 292L187 252L136 327Z',
 'M72 250V0H500V270L353 262L359 227L378 183L354 177L336 197L265 220L273 172L221 162L210 219L194 232Z',
 'M67 307V0H562V315L416 296L438 222L435 194L388 200L325 206L269 188L266 223L302 277L269 282L225 267L159 318Z',
 'M150 199L162 197L173 151L190 138L207 135L215 104L239 112L245 110L247 83L282 103L300 78L331 98L354 73L392 103L405 98L428 111L475 99L480 184L446 247L403 260L398 237L365 252Q406 214 369 161Q340 213 287 224L298 200L272 197L292 186Q274 163 275 143L244 166L226 178Q218 205 234 239Q198 226 198 199L165 203Z'
];
const clothing=[
'M231 274L171 332L163 461L213 479L255 444L401 453L409 406L343 359L258 329L255 290Z',
'M146 242L98 475L194 492L409 496L399 425L279 348L233 251Z',
'M223 274L164 414L211 482L415 478L430 424L296 354L258 294Z',
'M161 279L107 478L183 484L395 473L408 416L295 368L260 317Z'];
// Hue, saturation and lightness multipliers for the costume dye shader.
const tints=[
 [[350,.89,1.1],[205,.97,.92],[46,.42,1.24]],
 [[189,.9,1.08],[39,.99,1.08],[265,.86,1.07]],
 [[154,.91,1],[1,.96,.96],[43,.98,1.03]]];
function dye(ctx,path,[hue,sat,light],part,hero){
 const region=new Path2D(path);
 const pixels=ctx.getImageData(0,0,720,740),data=pixels.data;
 const h=hue/60,weights=[0,4,2].map(n=>Math.min(1,Math.max(0,Math.abs((h+n)%6-3)-1)));
 const mask=document.createElement('canvas');mask.width=720;mask.height=740;
 const m=mask.getContext('2d');m.translate(46,85);m.fill(region);
 const alpha=m.getImageData(0,0,720,740).data;
 for(let i=0;i<data.length;i+=4){
  if(!alpha[i+3]||data[i+3]<12)continue;
  const r=data[i],g=data[i+1],b=data[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);
  const lum=(hi+lo)*.5;
  if(hi<48||lum>247)continue;
  if(part===0){
   if(hi-lo<20)continue;
   if(hero===0&&!(r>g+18&&b>g+7)||hero===1&&!(b>r+18&&b>g+12)||hero===2&&!(b>g+16&&b>r-61)||hero===3&&!(r>b+35&&g>b+28&&r>g+4))continue;
  }else if(r>g+12&&g>b+16&&r>160&&(part===1||part===3))continue;
  if(part===3&&(hi-lo<32||lum<40))continue;
  const shade=Math.min(247,lum*light);
  const d=Math.min(shade,255-shade)*sat;
  const blend=Math.min(1,alpha[i+3]/255*(hi-42)/58);
  for(let j=0;j<3;j++)data[i+j]=data[i+j]*(1-blend)+(shade-d+2*d*weights[j])*blend
 }
 ctx.putImageData(pixels,0,0)
}
export function sprite(hero,look=[],headOnly=false){
 const key=(headOnly?'face':'')+hero+':'+look.join(',');if(cache.has(key))return cache.get(key);
 const c=document.createElement('canvas');c.width=720;c.height=740;const g=c.getContext('2d');
 if(!look[20]){
  drawDoll(g,hero,look,headOnly);
  if(cache.size>32)cache.clear();
  cache.set(key,c);return c
 }
 g.translate(46,85);
 function line(p,a,w=5){g.strokeStyle=a;g.lineWidth=w;g.stroke(p)}
 function shape(p,a,b='#291b42',w=4){if(typeof p==='string')p=new Path2D(p);g.fillStyle=a;g.fill(p);if(b)line(p,b,w)}
 function oval(x,y,r,h,col,s){const p=new Path2D;p.ellipse(x,y,r,h,0,0,Math.PI*2);shape(p,col,s)}
 function jewel(x,y,r,col,star=false){let p=new Path2D();for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,d=i%2&&star?r*.56:r;p.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}p.closePath();shape(p,col,'#522b44');oval(x-r*.2,y-r*.38,r*.23,r*.14,'white',null)}
 g.save();g.beginPath();g.rect(0,0,627,627);g.clip();
 if(hero===1){g.beginPath();g.rect(140,611,182,18);g.rect(0,0,627,627);g.clip('evenodd')}
 if(hero===3){
  g.beginPath();g.rect(0,0,627,7);g.rect(0,0,627,627);g.clip('evenodd')
 }
 g.drawImage(sprites,hero%2*627,hero>1?627:0,627,627,0,0,627,627);g.restore();
 const [h,cap,e,n,o,s,b]=look,[x,y]=necks[hero];
 const [, , , , , , , ,hairColor,clothColor,gunColor, ,cheek]=look;
 const tint=idx=>[palette[idx][2],idx>=8?.68:.92,idx>=8?1.39:1.03];
 if(h||hairColor){
  dye(g,hair[hero],hairColor?tint(hairColor):tints[0][h-1],0,hero);
  const px=[256,236,249,256][hero];
  g.save();g.translate(px,147);g.rotate(-.36);
  if(h===1){shape('M0 0Q-46 -51 -37 9Q-36 32 0 0Q45 36 37 -12Q35 -37 0 0Z','#f63772');jewel(0,0,10,'#ffd443')}
  if(h===2){for(let a of [0,15]){const clip=new Path2D('M-26 '+a+'h51');g.lineCap='round';line(clip,'#152452',13);line(clip,'#8ffbff',7)}}
  if(h===3){jewel(0,0,24,'#ffce32',true);jewel(-33,16,13,'#fff8cc',true)}
  g.restore()
 }
 if(o||clothColor)dye(g,clothing[hero],clothColor?tint(clothColor):tints[1][o-1],1,hero);
 if(gunColor){
  const barrel=[
   'M318 276L395 280L568 326L591 351L583 416L505 424L451 394L452 361L377 347L335 340Z',
   'M299 280L496 298L557 327L548 421L432 421L430 383L351 361L292 341Z',
   'M337 293L554 330L611 369L593 441L512 455L447 413L445 369L332 351Z',
   'M293 294L473 307L573 345L559 445L464 433L406 400L388 363L302 348Z'
  ];
  dye(g,barrel[hero],tint(gunColor),3,hero)
 }
 if(cheek){
  const spots=[[[275,245],[389,252]],[[235,234],[339,247]],[[286,246],[395,259]],[[240,252],[354,262]]];
  for(const [cx,cy] of spots[hero]){
   g.save();g.translate(cx,cy);g.rotate(.13);
   if(cheek===1){
    oval(0,0,17,8,'#ff6795a8',null);
    for(const xx of [-7,0,7])line(new Path2D('M'+xx+' 4l3 -8'),'#fff2d9',2);
   }
   if(cheek===2)jewel(0,0,11,'#ffe74e',true);
   if(cheek===3)shape('M0 8C-24 -5 -6 -16 0 -6C6 -16 24 -5 0 8Z','#ff448a','#fff6ff',2);
   g.restore()
  }
 }
 if(s){dye(g,'M55 515L195 506L252 527L355 527L468 509L552 518V628H55Z',tints[2][s-1],2,hero);for(let x1 of [hero%2?150:205,hero%2?375:422])jewel(x1,558,16,s===3?'#ffdf1a':'#fff',true)}
 if(b){g.save();g.globalCompositeOperation='destination-over';
 if(b===3){for(let d of [-1,1]){g.save();g.translate(x,y+157);g.scale(d,1);shape('M95 12Q208 12 252 -148Q143 -113 65 -38Z','#fff9de');shape('M119 11Q196 18 226 -60Q134 -42 74 -81Z','#fff5b6');g.restore()}}
 else{if(b===2)g.filter='hue-rotate(-85deg)';g.drawImage(items,642,12,610,605,x-264,y-15,216,205)}
 g.restore()}
 if(n){let p=new Path2D('M'+(x-72)+' '+(y-10)+'q66 80 125 11');line(p,'#382944',12);line(p,'#ffde62',7);jewel(x-10,y+32,20,['','#41f8fc','#f582ff','#ffea43'][n],n===3)}
 if(e)for(let d of [-1,1]){let a=x+d*(hero===1?94:101),t=y-23;line(new Path2D('M'+a+' '+(t-12)+'v28'),'#ffd932',7);
 if(e===2){g.save();g.translate(a,t+15);shape('M0 14C-41 -14 -8 -29 0 -11C12 -29 38 -13 0 14Z','#ff387d');g.restore()}else jewel(a,t+12,17,e===3?'#ffdf2e':'#fffad3',e===3)}
 if(cap){g.save();g.translate(303,-4);g.rotate(-.06);
 if(cap===1){shape('M0 13Q-8 -60 -72 -58Q-60 -5 -5 -14Q3 -65 66 -62Q56 -15 0 -10Z','#87ee37');line(new Path2D('M0 -22v43'),'#41761b',9)}
 if(cap===2){let p=new Path2D();p.ellipse(0,-33,142,27,0,0,Math.PI*2);line(p,'#ff9819',22);line(p,'#fff791',12)}
 if(cap===3){shape('M-68 31L-93 -49L-43 -13L0 -72L43 -13L93 -49L68 31Z','#ffcf09');shape('M-68 10H68V31H-68Z','#fff069');jewel(0,-11,17,'#ff366c');for(let k of [-1,1])jewel(k*93,-46,10,'#ffdb21')}
 g.restore()}
 if(cache.size>40)cache.clear();cache.set(key,c);return c
}
export function drawHero(el,i,look){const ctx=el.getContext('2d');ctx.clearRect(0,0,el.width,el.height);ctx.drawImage(sprite(i,look),0,0,el.width,el.height)}
export function drawFaces(root,looks={}){root.querySelectorAll('canvas[data-face]').forEach(c=>{const h=+c.dataset.face;const crop=looks[h]?.[20]?[[158,123,161,117][h],87,369,369]:[100,19,520,520];
 const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.drawImage(sprite(h,looks[h],true),...crop,0,0,c.width,c.height)})}

import {hairPaint,skinPaint,fabrics,eyes} from './closet.js?v=f5ec3b22d9bd';

const navy='#142045',gold='#ffb12f',cream='#fff8da',ice='#84ffff',steel='#3f6095';
export const ink=n=>'#'+n.toString(16).padStart(6,'0');
function tint(c,delta){
 const n=parseInt(c.slice(1),16);
 return ink([16,8,0].reduce((sum,k)=>sum+(Math.max(0,Math.min(255,((n>>k)&255)+delta))<<k),0))
}

// Sprites are painted once in whole texels. Scan lines keep diagonal edges
// sharp even on a browser that antialiases canvas paths.
function sprite(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');
 function box(c,x,y,a,b){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))}
 function disc(c,x,y,r,s=r){
  for(let j=-s;j<=s;j++){
   const d=Math.round(r*Math.sqrt(1-(j/s)**2));box(c,x-d,y+j,2*d+1,1)
  }
 }
 function poly(c,...p){
  const ys=p.filter((_,i)=>i%2);
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
   const cuts=[];
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if((p[i+1]>y)!==(p[j+1]>y))cuts.push(Math.round(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])))
   }
   cuts.sort((a,b)=>a-b);
   for(let i=0;i<cuts.length;i+=2)box(c,cuts[i],y,cuts[i+1]-cuts[i],1)
  }
 }
 function star(x,y,r,c=cream){
  for(let i=-r;i<=r;i++){const d=Math.round((r-Math.abs(i))**3/(r*r));box(c,x-d,y+i,2*d+1,1)}
 }
 draw(box,disc,poly,star);return canvas
}
export function oval(g,x,y,w,h,color){
 g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()
}

// Panoramic tiles. The far ridge is periodic so turning through north has no seam.
export function skyline(theme,arena){
 const night=arena===6,city=[1,6].includes(arena),ridge=ink(theme[6]);
 let seed=arena+88;
 const rand=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
 return sprite(960,224,(b,d,p,s)=>{
  for(let i=0;i<22;i++){
   const x=56+rand(840),y=12+rand(102);
   if(night){s(x,y,1+rand(3));continue}
   const color=arena===7?'#ffebad':'#ffffff';
   for(const [dx,r] of [[-24,8],[-13,15],[4,20],[20,12],[32,6]]){
    d('#e1f6ff',x+dx,y-r/2,r,Math.ceil(r*.7));d(color,x+dx-2,y-r/2-4,r-1,Math.ceil(r*.63))
   }
   b('#ffffffbd',x-48,y+5,90,2);b('#ffffffbd',x-20,y+10,36,1)
  }
  if(night)for(let i=0;i<145;i++)b(cream,rand(960),rand(150),1,1);
  for(const x of [128]){
   d('#fff5c536',x,66,33);d('#fff5c54c',x,66,26);d(cream,x,66,21);
   if(night){d('#e4daef',x+7,60,5);d('#e4daef',x-8,72,3)}
  }
  for(let i=0;i<960;i+=2){
   const wave=Math.PI*2*i/960;
   const y=142+Math.round(16*Math.sin(5*wave)+8*Math.sin(17*wave)+3*Math.sin(31*wave));
   b(night?'#63549c':'#adcee7',i,y,2,192-y);
   b(ridge,i,y+14,2,182-y)
  }
  for(let i=0;i<30;i++){
   const x=i*32+12,y=125+rand(35);
   if(city){
    const c=i%2?ridge:ink(theme[5]);
    b(c,x-11,y,26,191-y);b(tint(c,25),x-11,y,8,191-y);
    b(c,x-6,y-6,14,7);b(c,x,y-18,2,16);b('#ff6164',x,y-18,2,2);
    for(let j=y+4;j<187;j+=6)for(let k=x-8;k<x+12;k+=6)if(rand(3))b(night?'#ffe572':ice,k,j,3,2)
   }else if(arena===4||arena===7){
    p(arena===4?'#7da2e1':'#dc8362',x-32,192,x,y-13,x+40,192);
    p(arena===4?'#f7fffe':'#ffe29c',x-14,y+18,x,y-13,x+18,y+17,x+2,y+9,x-3,y+16)
   }else{
    if(!arena&&i%3!==0)continue;
    const offset=rand(20)-9;
    b('#724565',x,160+offset,4,31-offset);
    const leaf=['#1aa483','', '#60aa47','#ec74a0','','#9b65c5'][arena];
    if(!arena){
     for(const dx of [-24,-14,12,24])p(dx<0?'#12958b':'#2abba0',x,164+offset,x+dx*.6,143+offset,x+dx,(dx%12?141:163)+offset,x+dx*.6,155+offset)
    }else{
     for(const dx of [-10,9,0]){
      d(leaf,x+dx,(dx?165:155)+offset,13);d(tint(leaf,37),x+dx-3,(dx?160:150)+offset,9)
     }
     if(arena===5){d(cream,x,151,6);d('#ff6688',x,151,3)}
    }
   }
  }
  for(const x of [48,375,808]){
   const y=85+rand(29);
   if(arena===2){
    p(cream,x-7,190,x-2,y,x+3,y,x+8,190);
    p(cream,x-2,y,x-40,y-5,x-38,y-10,x,y-3);
    p(cream,x,y,x+18,y-32,x+24,y-30,x+3,y);
    p(cream,x,y,x+20,y+36,x+12,y+37,x-3,y);
    d(gold,x,y,4)
   }else if(!night){
    d('#d44950',x,y,12,14);d('#ff9056',x-2,y-3,10,11);d(cream,x-2,y,4,14);
    b(navy,x-3,y+14,7,2);b('#ab594c',x-2,y+18,5,4)
   }
  }
  if(!city){
   for(let x=0;x<960;x+=32){
    const rise=rand(6);
    d(tint(ridge,-25),x+16,190,27,5+rise);
    b(arena===4?'#fff8f7':'#ffdf91',x,186+rand(2),32,4)
   }
  }
  b(night?'#353684':'#299aba',0,189,960,35);
  for(let j=0;j<245;j++)b(j%3?'#a2fafe9e':'#ffffffaa',rand(960),189+rand(34),rand(17)+2,1)
 })
}

export function fighterIcon({look:l=[],hero:h}){
 const hair=ink(hairPaint[l[8]]||[0x632f38,0x288fbb,0xf97c33,0x7042ac][h]);
 const cloth=ink(fabrics[l[22]]||[0xec4261,0x219ef5,0xfc9334,0x42b98b][h]);
 const skin=ink(skinPaint[l[15]]||0xffd4ad),eye=ink(eyes[l[11]]||0x302140);
 const trim=l[21]>=21?gold:cream;
 return sprite(64,64,(b,d,p,s)=>{
  if(l[28])for(const i of [-1,1]){
   const x=32+17*i;
   p(steel,x,50,x+14*i,30,x+11*i,48,x+6*i,53);
   p(ice,x,48,x+12*i,33,x+8*i,46)
  }
  for(const x of [24,40]){
   d(navy,x,57,7,5);b(cream,x-5,58,11,2);b(cloth,x-4,54,9,4);
   d(navy,x,45,11,9);d(cloth,x,45,9,7)
  }
  b(navy,21,37,23,18);b(cloth,23,39,19,14);b(trim,24,51,17,2);
  d(navy,32,23,23,19);d(hair,32,22,21,17);
  if([2,7,11].includes(l[7]))for(const x of [13,51]){d(navy,x,13,9);d(hair,x,12,7)}
  d(skin,32,27,18,12);
  for(const x of [14,20,27,34,42,48]){
   d(hair,x,16,5,5+(x+l[7]||x)%4);b(tint(hair,48),x-2,11,4,2)
  }
  for(const x of [24,40]){
   d(eye,x,28,3,5);b('#fff',x-2,25,3,3);b('#fff',x+1,30,1,1);
   b('#fc8578',x<32?16:44,32,5,2)
  }
  b(navy,30,34,5,1);
  if(l[18]){b(navy,15,23,35,2);b(navy,19,33,10,1);b(navy,36,33,10,1)}
  if(l[19]||l[43]){
   p(gold,21,11,19,3,27,7,32,0,37,7,45,3,43,11);s(32,7,3,ice)
  }
  if(l[21]>=21){s(13,40,4);s(53,7,4)}
  b(navy,25,41,31,9);b(steel,28,42,25,3);b(gold,47,42,6,6);
  d(navy,55,45,5);d(ice,55,45,3);d(cream,55,45,1);d(skin,26,46,4);d(skin,43,48,3)
 })
}

// A first person ion carbine, with separate muzzle, prism, rail and crystal.
export function blasterIcon(local,mods={}){
 const c=['#f34475','#168ee9','#ff8644','#8254de'][local.hero],dark=tint(c,-58);
 return sprite(162,134,(b,d,p,s)=>{
  p(navy,5,114,34,68,48,55,71,59,103,134,9,134);
  p('#4e6097',10,116,36,77,54,71,72,104,60,134,25,134);
  p(c,12,110,23,96,68,122,72,134,38,134);p(ice,23,96,26,93,69,116,68,122);
  for(let i=0;i<4;i++){d(navy,36+i*7,73-i*3,7,10);d('#f8ab7b',36+i*7,72-i*3,5,8);d('#ffdfad',36+i*7,69-i*3,5,4)}
  p(navy,4,22,23,14,74,40,124,104,77,119,16,56);
  if(mods.muzzle!==false){
   p(gold,6,23,23,17,36,22,14,34);p('#ed6439',7,25,15,35,18,46,9,37);
   p(cream,8,23,22,18,28,20,13,27);
   for(let i=0;i<3;i++)b(navy,14+4*i,26-2*i,2,4)
  }
  p(steel,21,36,41,25,86,51,61,76);p('#273869',21,36,61,76,64,94,24,51);
  p(navy,24,44,33,31,59,24,132,71,164,101,164,134,98,134,29,67);
  p(c,28,44,60,27,125,69,79,95);p(ice,29,44,59,28,90,48,57,56);
  p(dark,28,46,76,80,82,106,32,65);p(steel,29,48,67,75,69,88,31,60);
  for(let i=0;i<4;i++){
   const x=33+i*7,y=53+i*5;
   p(navy,x,y,x+4,y+3,x+7,y+11,x+3,y+8);b(ice,x+2,y+3,2,3)
  }
  p(cream,61,70,95,51,157,90,121,119);
  p('#92bae9',63,73,116,112,123,131,71,92);
  p(navy,72,85,106,108,107,114,75,94);p(ice,77,90,100,106,101,108,78,93);
  p(c,106,103,142,79,162,93,162,134,119,134);
  p(dark,116,112,162,91,162,134,126,134);p(gold,131,114,162,99,162,105,133,120);
  p(navy,45,43,65,34,105,58,84,73);
  if(mods.scope!==false){
   d(navy,55,31,14,16);p(navy,57,15,92,28,81,67,46,45);
   p(steel,47,23,56,17,86,29,71,35);p(ice,52,21,56,19,83,29,77,30);
   p(gold,47,25,51,28,50,42,57,50,50,46,45,39);
   d(navy,84,49,22);d(steel,84,48,20);d(gold,84,49,18);d(navy,84,49,16);
   d('#126bb0',84,49,13);d('#19bbdc',83,46,11);d('#73fcff',80,43,7);
   b(cream,77,39,6,3);b(cream,75,42,3,3);s(88,51,5,'#ff3b48');d(cream,88,51,1);
   for(let i=0;i<3;i++)b(cream,68+i*4,31-i*2,3,2)
  }
  if(mods.laser!==false){b(navy,52,59,14,7);b('#ff305f',54,60,9,3);b(cream,54,60,5,1)}
  d(navy,116,91,16);d(gold,116,91,13);d('#b23533',116,92,10);s(116,91,9,'#fff59d');s(114,88,3);
  if(mods.charm!==false){
   b(navy,84,98,2,17);b(gold,85,99,1,16);
   d(gold,85,115,4);p(navy,76,122,85,114,94,122,85,134);
   p('#319fe7',78,122,85,117,92,122,85,131);p(ice,78,122,85,117,86,128);s(84,121,3)
  }
 })
}
export function flashSprite(){
 return sprite(65,65,(b,d,p,s)=>{
  s(32,32,32,'#ff8330');s(32,32,24,'#ffe035');s(32,32,14);
  for(let i=0;i<5;i++)s(8+i*12,[20,49,13,55,18][i],3,'#fff9ab')
 })
}

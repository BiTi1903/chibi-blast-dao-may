import {drawArenaHero,colors} from './art.js?v=97f96977b541';
import {skinOf} from './closet.js?v=97f96977b541';
const navy='#14294f',gold='#ffb220',white='#fff9e9';
export const ink=value=>'#'+value.toString(16).padStart(6,'0');
function bitmap(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');g.lineJoin=g.lineCap='round';
 draw(g);return c
}
function shape(g,path,fill,line=0,stroke=navy){
 const p=new Path2D(path);
 g.fillStyle=fill;g.fill(p);
 if(line){g.strokeStyle=stroke;g.lineWidth=line;g.stroke(p)}
}
export function oval(g,x,y,w,h,color,line=0){
 g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();
 if(line){g.strokeStyle=navy;g.lineWidth=line;g.stroke()}
}
function badge(g,x,y,r){
 g.save();g.translate(x,y);g.scale(r/24,r/24);
 shape(g,'M0 -24 7 -8 24 -7 11 5 15 22 0 13 -15 22 -11 5 -24 -7 -7 -8Z','#ffdf40',3);
 shape(g,'M0 -24 7 -8 24 -7 0 0Z',white);g.restore()
}

// One seamless strip scrolls with yaw. No texture downloads or filters per frame.
export function skyline(theme,night){
 return bitmap(1440,320,g=>{
  for(let i=0;i<6;i++){
   const x=120+i*240,y=64+(i*37)%124;
   if(night){
    for(let j=0;j<12;j++)oval(g,x-105+(j*77)%208,(i*13+j*41)%200,1+j%3,1+j%3,white)
   }else{
    for(const [dx,dy,r] of [[-51,10,18],[-20,0,32],[14,-14,44],[54,9,22],[0,20,82]])oval(g,x+dx,y+dy,r,dx?r*.82:10,'#ffffffdb')
   }
   if(i===1||i===4){
    oval(g,x,y+32,18,23,i===1?'#ff8061':'#ffbf28');
    oval(g,x,y+32,8,23,white);
    shape(g,`M${x-5} ${y+57}h10l-2 8h-6Z`,navy)
   }
  }
  g.fillStyle=night?'#3f478e':'#42cee2';g.fillRect(0,282,1440,38);
  for(let i=0;i<12;i++){
   g.save();g.translate(60+i*120,282);
   const peak=30+(i*91)%74;
   shape(g,`M-60 0 Q-5 ${-peak*2} 60 0Z`,ink(theme[6]));
   shape(g,`M0 ${-peak} Q34 ${-peak*.8} 60 0H-8Z`,'#19306033');
   oval(g,0,0,60,3,white);
   if(i%3===0){
    shape(g,'M-7 1 Q-2 -63 9 -95 L15 -95 Q7 -55 5 1Z','#925957');
    g.translate(12,-91);
    for(let j=0;j<6;j++){g.rotate(1.047);shape(g,'M0 0Q16 -31 43 -10Q21 -14 0 4Z',j%2?'#157e87':'#41c996')}
   }
   g.restore()
  }
 })
}
export function fighterIcon(hero){
 return bitmap(192,192,g=>{
  if(drawArenaHero(g,hero))return;
  oval(g,96,135,47,49,colors[hero],5);oval(g,96,70,65,63,colors[hero],6);
  oval(g,96,77,59,33,navy);oval(g,72,76,7,14,white);oval(g,120,76,7,14,white)
  shape(g,'M96 122l48 -7 16 16 -46 14 -18 -8Z','#3dc6ff',4);
  oval(g,151,124,12,14,gold,4);oval(g,153,124,6,8,navy);
  oval(g,111,139,12,10,white,3)
 })
}

// Draw the blaster once, with the same upgrades and skin tone as the player's kit.
export function blasterIcon(local,mods={}){
 return bitmap(480,370,g=>{
  const color=local.hero%2?'#139af3':'#ff5580',shade=local.hero%2?'#1959b9':'#bd2662';
  const skin=ink(skinOf(local.look));
  shape(g,'M73 131Q31 124 23 158L4 224 0 349H91L117 184Z',color,6);
  shape(g,'M14 188L94 211 98 241 9 214Z',white,4);
  shape(g,'M33 167Q12 115 34 102L89 85 124 136 84 189Z',skin,6);
  shape(g,'M209 212L270 222 354 355 268 369Z',skin,6);
  shape(g,'M42 62L109 38 149 82 103 121 56 96Z',navy,5);
  if(mods.muzzle!==false){
   shape(g,'M22 35L63 26 101 53 47 84 22 65Z',gold,6);
   shape(g,'M27 39L61 31 85 48 39 58Z','#fff189')
  }
  shape(g,'M53 65L116 48 263 109 319 220 187 275 67 128Z',color,7);
  shape(g,'M55 66L111 51 250 110 161 152Z','#97f6ff',4);
  shape(g,'M60 83L162 159 182 252 70 127Z',shade,3);
  for(let j=0;j<3;j++){
   g.save();g.translate(80+j*19,107+j*16);
   shape(g,'M0 0l10 8 7 30 -10 -9Z',white);g.restore()
  }
  shape(g,'M128 141L226 99Q260 87 286 114L434 238 320 344 167 227Z',white,7);
  shape(g,'M132 144L184 139 285 294 276 310 169 226Z',color,4);
  shape(g,'M168 225L277 312 281 285 160 191Z',shade,3);
  shape(g,'M159 136L242 104 311 156 214 178Z',gold,5);
  shape(g,'M201 110L267 99 372 188 242 210Z',color,5);
  shape(g,'M243 205L364 169 479 272 447 370H342Z',shade,6);
  shape(g,'M278 200L358 179 477 278 401 307Z','#4ddfff');
  oval(g,313,228,70,74,white,7);oval(g,313,228,55,60,navy);oval(g,313,228,48,53,color);
  badge(g,313,226,35);
  if(mods.scope!==false){
   shape(g,'M87 51L127 31 210 59 206 115 155 127 93 88Z',shade,6);
   oval(g,110,62,34,38,gold,5);
   shape(g,'M101 28L162 15 188 24 154 91 100 82Z',color,5);
   oval(g,168,59,48,47,white,6);oval(g,168,59,38,38,navy);
   oval(g,168,59,30,30,'#138eaf');oval(g,161,48,18,10,'#88faff');
   oval(g,168,59,6,6,'#fd6256',2)
  }
  if(mods.laser!==false)shape(g,'M132 83L188 108 200 122 140 97Z','#73ffdc',3);
  if(mods.charm!==false){
   shape(g,'M198 230L189 276 194 277 204 231Z',gold,3);
   badge(g,190,287,23)
  }
 })
}

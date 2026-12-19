import {hairPaint,fabrics,skinOf} from './closet.js?v=304be214ad49';
const hex=n=>'#'+n.toString(16).padStart(6,'0');
const ink='#242143';
const skin=[
 '    #####    ',
 '  ##lhlhh##  ',
 ' #lhhhhhhhl# ',
 '#lhllhhhhhhh#',
 '#hhhhhhlhhhh#',
 '#hhdhhhdhhhd#',
 '#hdsshdsddsd#',
 '#dsswwssswws#',
 '#dsb##sss##b#',
 ' #ssssp sss# '.replace('p ','pp'),
 '  ##ssss###  ',
 '  #cammmac#  ',
 ' #scammmacs# ',
 ' #sccaAaccs# ',
 '  #daaaadd#  ',
 '   ##dd##    '
];
export function pixelHero(ctx,p,t,tint){
 const l=p.look||[],hair=hairPaint[l[8]],shirt=fabrics[l[22]];
 const palette={'#':ink,h:hair?hex(hair):tint,l:'#ffdfbd',d:'#392a52',s:hex(skinOf(l)),b:'#fc8588',w:'#fff',p:'#a24950',a:shirt?hex(shirt):tint,m:'#fff6ca',c:l[28]?'#71eeff':tint,A:'#ffe457'};
 ctx.save();ctx.translate(Math.round(p.x/2)*2,Math.round(p.y/2)*2);ctx.scale(p.dir*5,5);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 r(-6,4,12,2,'#23184155');r(-4,6,8,1,'#23184138');
 const step=Math.hypot(p.vx||0,p.vy||0)>5?Math.sign(Math.sin(t*.018)):0;
 if(p.sprint)for(let j=0;j<3;j++)r(-12+j,-4+j*3,6,1,j===1?'#fbdf53':'white');
 if(p.inv){r(-8,-11,16,17,'#affffe72');r(-7,-12,14,1,'#ddffff')}
 for(const u of [-1,1]){
  r(u===1?1:-4,3+u*step,3,3,ink);r(u===1?1:-3,4+u*step,2,1,hex(fabrics[l[47]]||0xf5f8ff));
  if(l[28]){r(u*7-1,-2,2,5,ink);r(u*7-1,-2,2,3,palette.c);r(u*8,-3,1,2,'#fff')}
  if([2,4,7].includes(l[7])){r(u*6-2,-11,4,4,ink);r(u*6-1,-10,2,2,palette.h)}
 }
 ctx.translate(-6.5,-11-(step>0?1:0));
 skin.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]!==' ')r(x,y,1,1,p.hurt&&row[x]!=='#'?'#ffe7df':palette[row[x]])});
 if(l[43]||l[19]===4){
  r(3,0,7,2,'#f69b29');for(const i of [3,6,9])r(i,-1,1,2,'#fff16c');r(6,0,1,1,palette.a)
 }else if(l[19]){r(2,0,9,3,palette.a);r(4,2,9,1,ink);r(8,1,2,1,'#fff')}
 ctx.translate(9.5,12);
 const a=Math.atan2(p.aimY||0,Math.abs(p.aimX??1));
 const point=(i,j,c,w=1)=>r(Math.round(i*Math.cos(a)-j*Math.sin(a)),Math.round(i*Math.sin(a)+j*Math.cos(a)),w,w,c);
 const firing=p.wait>(p.bot?.25:.115);
 for(let i=0;i<7;i++)for(let j=-2;j<=1;j++)point(i,j,ink,1.25);
 for(let i=1;i<6;i++)point(i,-1,i===5?'#ffe04c':'#7fe4ff');
 point(0,0,palette.s,2);
 if(firing){point(7,-1,'#ff9825',3);point(8,-2,'#fff576',2);point(8,0,'#fff',2);point(10,-1,'#fff35a',1)}
 ctx.restore()
}
export function pixelFloor(blocks,palette,arena){
 const floor=document.createElement('canvas');floor.width=330;floor.height=190;
 const ctx=floor.getContext('2d');
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))};
 let seed=785+arena;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 r(0,0,330,190,'#253b5e');r(2,1,326,186,'#ffecaa');r(3,3,324,182,palette[0]);
 for(let y=3;y<181;y+=12)for(let x=3;x<321;x+=12){
  const path=Math.abs(y-93)<15||Math.abs(x-165)<18||Math.abs(y-44)<8||Math.abs(y-144)<8;
  r(x,y,12,12,path?'#fff4cf45':rand()>.5?'#3446750c':'#fffffa10');
  if(path){r(x,y,11,1,'#ffffff49');r(x,y+11,11,1,'#77533f20');r(x,y,1,11,'#aa755423')}
 }
 for(let i=0;i<650;i++){
  const x=4+rand()*318,y=4+rand()*175;
  r(x,y,1+rand()*2,1,i%2?'#21185816':'#fffbff55');
  if(i%8===0){
   r(x,y,3,1,'#47836c');r(x+1,y-2,1,3,'#67ab6e');r(x-1,y-1,1,1,'#89bf56');
   if(i%3===0){r(x,y-3,3,1,'#fff7f2');r(x+1,y-4,1,2,'#ff7987')}
  }
 }
 blocks.forEach(([a,b,c,d],i)=>{
  const x=Math.round(a/4),y=Math.round(b/4),w=Math.round(c/4),h=Math.round(d/4);
  r(x+1,y+3,w,h,'#2f235139');r(x,y-1,w,h+1,ink);r(x+1,y,w-2,h-1,'#45406b');
  r(x+1,y,w-2,h-4,palette[1+(i%2)]);r(x+1,y,w-2,1,'#fff8d7');
  r(x+1,y+1,1,h-5,'#ffffff8a');r(x+w-2,y+1,1,h-5,'#24174442');
  if(w<25&&h<25){
   r(x+3,y+2,w-6,h-8,'#32266643');
   for(let j=0;j<w-6;j++){
    r(x+3+j,y+2+j*(h-9)/(w-6),1,2,'#fff7dbac');r(x+3+j,y+h-7-j*(h-9)/(w-6),1,2,'#fff7dbac')
   }
  }else{
   for(let k=0;k<h-6;k+=6)for(let j=k%12?3:10;j<w-2;j+=12)r(x+j,y+k+1,1,Math.min(5,h-k-5),'#21123750');
   for(let k=6;k<h-4;k+=6)r(x+1,y+k,w-2,1,'#21123750')
  }
  for(let j=3;j<w-2;j+=6)r(x+j,y+h-3,2,1,'#afa4d4')
 });
 return floor
}

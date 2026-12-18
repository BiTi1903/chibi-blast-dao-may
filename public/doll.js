import {palette} from './cloud.js';
import {skin} from './closet.js';
const ink='#43253f',white='#fffdf7',pink='#ff547d',gold='#ffcf39';
function mix(color,other,t){
 const rgb=[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*(1-t)+parseInt(other.slice(i,i+2),16)*t));
 return 'rgb('+rgb.join(',')+')';
}
export function drawDoll(g,hero,v,headOnly=false){
 const [clip,hat,ear,chain,suit,shoe,bag,,dye,tee,,,cheek,cut,tone,eye,iris,lip,fit,specs]=v;
 const style=cut||hero+1;
 const hair=palette[dye]?.[1]||['','#ffa7b3','#4db1fa','#f6eadd'][clip]||['#ff769e','#54b6fb','#b996fc','#ffbf4a'][hero];
 const accent=palette[tee]?.[1]||['','#58dffc','#ffc52f','#8650da'][suit]||['#ff6686','#4d9aff','#a36af6','#30c593'][hero];
 const eyeColor=palette[iris]?.[1]||['#19c9b9','#4287ff','#bc53ff','#47bc79'][hero];
 const flesh=skin[tone]||skin[0];
 const hairInk=mix(hair,ink,.79),hairDark=mix(hair,'#732552',.45),shine=mix(hair,white,.65);
 const hem=mix(accent,ink,.73),boot=['#fff7e7','#50eeb1','#ff5b4e','#ffdb42'][shoe||0];
 const shade=mix(flesh,'#bf4c58',.37);
 g.save();g.lineJoin=g.lineCap='round';
 function grad(y,end,...colors){
  const f=g.createLinearGradient(0,y,0,end);
  colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f
 }
 function draw(d,fill,stroke=ink,w=8){
  const p=typeof d==='string'?new Path2D(d):d;
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke&&w){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
 }
 const paint=(d,c)=>draw(d,c,null);
 const line=(d,c,w)=>draw(d,null,c,w);
 function ball(x,y,w,h,c,b=null,l){
  const p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);draw(p,c,b,l)
 }
 function at(x,y,scale,rotate,fn){
  g.save();g.translate(x,y);g.scale(scale,1);g.rotate(rotate);fn();g.restore()
 }
 const pair=fn=>{for(const side of [-1,1])at(360,0,side,0,()=>fn(side))};
 function heart(x,y,r,c,b=null){
  g.save();g.translate(x,y);g.scale(r/20,r/20);
  draw('M0 18C-42 -8 -10 -29 0 -10C10 -29 42 -8 0 18Z',c,b,4);g.restore()
 }
 function star(x,y,r,c=gold,b=ink){
  const p=new Path2D();
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5-Math.PI/2,R=r*(i%2?.55:1);
   p.lineTo(x+R*Math.cos(a),y+R*Math.sin(a))
  }
  p.closePath();draw(p,c,b,r*.18)
 }
 const locks=grad(88,460,mix(hair,white,.42),hair,mix(hair,'#fb5399',.25),hairDark);
 const shirt=grad(470,610,mix(accent,ink,.2),mix(accent,white,.21),accent,mix(accent,ink,.23));
 const body=grad(450,655,shade,flesh,flesh,shade);
 if(!headOnly&&bag)pair(()=>{
  if(bag===3){
   draw('M74 521Q194 477 277 414Q281 472 236 496L264 493Q255 540 190 551L220 567Q155 599 83 579Z',grad(414,580,white,'#fff4b6','#ffb656'));
   line('M133 542Q185 534 227 498','#e89768',6);
   star(210,461,19)
  }else{
   draw('M82 497Q122 449 164 462Q199 477 187 582Q179 608 101 592Z',bag===1?'#b982ee':'#459ffb');
   ball(157,543,27,34,bag===1?'#fc669f':'#40e1fa',ink,6);star(158,544,15)
  }
 });
 // Outer hair sits behind the shoulders and collar.
 if(style===6||style===5)draw(style===6?
  'M150 224Q114 492 145 550Q192 602 286 572L319 553L462 581Q563 583 591 532Q546 476 565 226Z':
  'M145 223Q121 346 132 428Q143 512 278 480L329 468Q535 514 581 433L570 196Z',locks,hairInk,10);
 if(style===1)pair(()=>{
  draw('M161 226C218 82 344 152 300 280Q274 370 330 335C339 377 306 416 268 413Q274 430 296 431C202 495 148 399 180 325Z',locks,hairInk,10);
  paint('M224 194C265 184 294 223 281 257Q267 236 251 242Q269 279 251 315Q257 251 216 241Z','#ffffff55');
  paint('M223 305Q202 439 288 407Q211 414 223 305',hairDark);
  line('M282 282Q272 313 283 341',hairDark,6);
  ball(267,206,13,8,'#ffffffab')
 });
 if(style===3)pair(()=>{
  ball(183,164,96,97,grad(72,242,shine,hair,hairDark),hairInk,9);
  line('M152 93Q238 90 245 170',shine,12);
  line('M230 88Q276 139 244 188',hairDark,6);
  ball(232,128,10,14,white)
 });
 if(!headOnly){
  pair(()=>{
   draw('M12 586L90 573L96 655Q62 686 24 656Z',body);
   draw('M22 634Q57 649 94 634L95 679H23Z',white,ink,6);
   draw('M22 661Q50 642 88 654C132 659 139 700 103 706Q58 714 25 705Q6 698 22 661Z',grad(650,710,white,boot,mix(boot,'#854066',.3)),ink,9);
   line('M31 689Q74 699 115 687',accent,7);
   if(shoe)star(65,675,16);
   draw('M100 499Q147 482 164 551Q183 572 162 590Q136 609 116 584L91 551Z',body);
   line('M152 558Q133 557 134 574',shade,5);
   draw('M59 467C103 465 146 484 155 530L110 555L72 543Z',fit===1?white:shirt,hem,8);
   line('M122 535L142 524','#ffffff92',6)
  });
  draw('M263 558H456L467 618Q413 636 370 622L360 605L349 622Q300 635 253 618Z','#574472');
  draw(fit===2?'M299 451L419 451L445 518L491 608Q360 654 229 608L274 520Z':
   'M295 451Q360 440 425 451Q470 534 466 586Q360 621 254 586Q252 535 295 451Z',fit===1?white:shirt,hem,9);
  if(fit===1){
   draw('M285 469H312V511H406V469H433L463 590Q351 627 257 589Z',shirt,hem,7);
   for(let x of [301,418])ball(x,517,10,10,gold,ink,4)
  }
  if(fit===3){
   pair(()=>{draw('M0 494Q64 533 114 466Q54 437 0 448Z',accent,hem);line('M26 495V543',white,7)});
   draw('M316 558H404L419 588Q362 603 301 588Z',accent,hem,5)
  }else{
   line(fit===2?'M254 595Q360 627 466 595':'M273 573Q360 600 447 573',suit?gold:'#ffffff80',6);
   if(!chain) {
    if(hero===0)heart(360,539,22,white);
    else star(360,541,22,white,null)
   }
  }
  if(suit)pair(()=>star(74,564,13,white,null));
  if(chain){
   line('M306 458Q317 528 360 532Q409 526 413 458',ink,14);
   line('M306 458Q317 528 360 532Q409 526 413 458',gold,8);
   if(chain===3)star(360,541,27);
   else ball(360,541,19,23,chain===1?'#54ebfa':'#ed97ff',ink,6)
  }
 }
 g.translate(360,298);g.rotate([-.042,.027,-.025,.04][hero]);g.translate(-360,-298);
 draw('M154 396C91 282 133 75 359 77C571 67 630 251 566 390Q485 462 358 442Q226 468 154 396Z',locks,hairInk,11);
 pair(()=>{
  ball(187,361,36,38,flesh,ink,8);
  ball(194,360,18,22,shade);
 });
 const face='M165 299Q163 151 359 151Q555 151 555 301L551 357C564 522 151 523 168 356Z';
 draw(face,grad(210,487,shade,flesh,mix(flesh,white,.14),flesh),ink,9);
 paint('M174 332L168 282Q198 147 358 164Q529 129 551 293L532 354Q518 319 505 277Q483 278 441 259L448 283L399 268Q371 297 320 293L333 268Q269 305 229 270Q202 289 196 340Z',shade);
 if(headOnly==='texture'){
  g.resetTransform();g.clearRect(0,0,720,740)
 }
 pair(side=>{
  at(98,336,1,0,()=>{
   line('M-34 -68Q-8 -83 24 -72',hairInk,6.5);
   if(eye===2||eye===1&&side===1){
    line('M-36 10Q-2 -30 36 4',ink,14);
    line('M28 -3L42 -11',ink,7);
    line('M31 4L43 -1',ink,5);
   }else if(eye===4){
    line('M-32 2Q4 23 36 -3',ink,11);
   }else{
    const rx=eye===3?50:46,ry=eye===3?53:58;
    ball(1,2,rx+7,ry+3,white);
    ball(-2,-1,rx-2,ry,grad(-54,50,mix(eyeColor,ink,.72),eyeColor,mix(eyeColor,white,.42)),ink,5.5);
    ball(-4,-8,23,32,mix(eyeColor,ink,.86));
    // Soft luminous lower iris crescent for sparkling chibi look
    ball(-2,25,27,15,mix(eyeColor,white,.64));
    draw('M-50 -16Q-36 -63 3 -62Q38 -62 56 -42L66 -48Q60 -35 49 -31L55 -11Q20 -80 -50 -16Z',ink,ink,5);
    line('M42 -36L56 -43',ink,5.5);
    line('M-26 26Q-5 54 22 27',mix(eyeColor,white,.78),7);
    ball(-15*side,-27,17,19,white);
    ball(16*side,17,9,10,white);
    ball(25*side,-8,5.5,5.5,white);
    star(-15*side,-27,8,white,null);
   }
  });
  const blush=g.createRadialGradient(132,400,2,132,400,46);
  blush.addColorStop(0,cheek===1?'#ff4078e0':'#ff6d92aa');blush.addColorStop(1,'#ff477000');
  g.save();g.translate(132,400);g.scale(1,.58);g.translate(-132,-400);ball(132,400,48,48,blush);g.restore();
  if(cheek===2)star(133,400,18,gold,white);
  else if(cheek===3)heart(132,401,16,pink,white);
  else for(let dx of [-13,0,13])at(132+dx,400,side,0,()=>line('M-2 4L2 -5','#fff7e2d8',4.2))
 });
 // Tiny cute nose highlight
 ball(360,377,5,3.2,'#ffffff90');
 if(lip===1){
  draw('M327 401Q357 410 392 401Q391 438 361 439Q331 438 327 401Z','#9c264f',ink,5.5);
  paint('M338 422Q359 409 383 422Q363 451 338 422Z','#ff8899')
 }else if(lip===4)ball(360,412,12,15,'#b53755',ink,5.5);
 else line(['M339 406Q360 426 381 406','','M352 397Q380 400 358 410Q380 419 352 421','M328 405Q343 426 360 402Q375 426 392 405'][lip||0],ink,6.5);
 if(specs){
  const rim=specs===3?'#d72763':'#543251';
  line('M318 335Q360 311 402 335',rim,9);
  pair(()=>{
   if(specs===1)ball(98,337,69,68,'#fff9fe17',rim,9);
   else if(specs===2)draw('M36 280H154Q166 280 166 305L159 376Q157 391 137 391H49Q27 388 27 363L22 304Q21 280 36 280Z','#fff9fe17',rim,9);
   else at(97,327,1,.06,()=>heart(0,0,75,'#ff70ae15',rim))
  })
 }
 if(headOnly==='texture'){g.restore();return}
 const fringe=[
  '',
  'M153 342C93 211 175 61 350 80C510 53 611 192 561 346Q521 323 496 241Q477 270 457 276Q446 258 436 224Q414 279 343 297Q354 274 348 255Q308 284 253 273Q276 245 269 223Q244 272 214 266Q193 327 153 342Z',
  'M159 345Q119 316 110 257Q135 264 148 251Q69 119 273 104Q329 62 418 78L399 51Q518 56 547 163L581 151Q596 251 553 341Q504 299 502 212Q464 271 399 288Q423 246 419 218Q326 311 229 270L253 236Q209 265 198 249Q190 315 159 345Z',
  'M154 358C81 185 202 59 359 78C518 65 635 205 563 355Q535 339 513 249L481 257L465 217L454 261L366 268L354 227L340 268L251 259L247 222L230 259L212 254Q185 338 154 358Z',
  'M148 333L110 251L134 254L95 194L167 180Q163 107 260 99L253 61L336 85L393 33L412 81Q482 112 543 63Q559 120 525 152L603 178L570 216L608 241L553 339Q515 294 501 230L457 265L440 218Q397 279 319 281L333 249Q268 291 227 246L219 225L192 299L190 274Z',
  'M132 353C106 162 187 74 353 78Q570 69 585 281L572 368L520 304L500 223Q487 268 412 274Q431 259 433 229Q389 288 272 271L286 253L245 259L228 214Q204 335 132 353Z',
  'M141 363Q92 189 202 121Q285 65 358 83Q511 57 566 202L568 351Q517 309 514 241Q414 268 359 180Q299 272 222 263Q176 343 141 363Z'
 ][style];
 g.save();g.translate(0,8);paint(fringe,'#9a33492a');g.restore();
 draw(fringe,grad(74,344,mix(hair,white,.38),hair,mix(hair,white,.1),hairDark),hairInk,9);
 if(style===1||style===3||style===5||style===6)pair(()=>{
  draw('M167 211C144 264 142 331 174 392Q189 414 149 441Q204 438 222 389Q249 308 207 202',locks,hairInk,7);
  line('M196 311Q203 363 194 392',shine,7)
 });
 g.save();g.clip(new Path2D(fringe));
 paint('M127 229Q189 81 346 93Q515 72 581 228Q471 69 285 129Q200 145 127 229Z',shine);
 for(const [x,y,r,a] of [[187,201,22,-.65],[228,177,18,-.5],[267,166,7,-.25],[343,151,31,-.13],[390,147,9,0],[479,174,25,.42],[516,196,9,.58]]){
  at(x,y,1,a,()=>ball(0,0,r,10,'#ffffff88'))
 }
 for(const dx of [-1,1])at(356,101,dx,0,()=>{
  paint('M3 1Q79 28 80 134Q90 48 3 1',hairDark);
  paint('M61 5Q160 39 165 116Q167 29 61 5',hairDark)
 });
 if(style===1||style===5||style===2)paint('M351 129Q386 173 373 244Q404 181 351 129','#fff6fb65');
 g.restore();
 if(!hat&&style!==4)draw('M352 85C306 37 369 10 407 47Q358 35 375 87',hair,hairInk,7);
 if(ear)pair(()=>{
  line('M191 376V403',ink,11);line('M191 376V403',gold,6);
  if(ear===3)star(191,413,23);
  if(ear===2)heart(191,413,22,pink,ink);
  if(ear===1)ball(191,413,15,18,white,ink,5)
 });
 if(clip)at(210,214,1,-.37,()=>{
  if(clip===1){draw('M0 0Q-64 -73 -48 16Q-45 42 0 0Q64 64 47 -24Q41 -51 0 0Z',pink);ball(0,0,13,13,gold,ink,5)}
  if(clip===2)for(let y of [-13,11])at(0,y,1,0,()=>{line('M-34 0H33',ink,21);line('M-34 0H33','#93f4ff',11)});
  if(clip===3){star(0,0,36);star(-43,21,18,white)}
 });
 if(hat===1){
  draw('M358 95C352 45 319 22 279 33Q288 84 355 68Q386 14 439 31Q419 82 367 72L366 94Z','#8eee6e',ink,7)
 }else if(hat===2){
  ball(360,58,132,26,null,'#db7431',22);
  ball(360,55,132,26,null,'#fff875',14)
 }else if(hat===3){
  draw('M296 111L271 30L321 61L361 13L403 60L451 27L428 112Q362 96 296 111Z',grad(13,111,'#fff39b',gold,'#ff9e21'));
  line('M300 94Q360 86 426 94',white,7);
  heart(360,75,22,pink,ink)
 }
 g.restore()
}
export function drawBlaster(g,hero,look){
 const col=palette[look[10]]?.[1]||['#ff629c','#4ab7fc','#b582fc','#4fd29b'][hero];
 g.save();g.lineWidth=2.4;g.lineJoin='round';g.strokeStyle=ink;
 function part(x,y,w,h,color,r=3){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill();g.stroke()
 }
 part(11,1,9,12,'#62436e');part(7,-8,30,13,col);part(30,-7,12,11,white);part(38,-6,5,9,'#61406b',2);
 part(16,-11,11,5,gold);part(10,-5,7,7,white);g.restore()
}

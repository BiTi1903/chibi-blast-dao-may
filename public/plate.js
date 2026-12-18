import {brush} from './food-art.js';
const toast=['#f7a637','#473245','#7cb747'],cream=['#ff83a0','#ffe5a8','#794536'],sauce=['#ed522f','#ffedb5','#73b742'];
const colors=[toast,['#ee9a45','#e84726','#ffeabc'],cream,toast,sauce,['#dd945c','#ff8fad','#8ac952'],['#fff6e5','#bd91ed','#a9dc73'],['#ffca51','#ff712e','#9ac339'],cream,sauce,['#e99832','#995025','#8bb747'],['#ffc676','#e96636','#fff1cc']];
const ink='#873b20',milk='#fff5d5',rim='#526d9d';
export function plateArt(el,meal,selected=-1){
 const g=el.getContext('2d'),{path,grad,oval,box,piece}=brush(g);
 g.resetTransform();g.clearRect(0,0,el.width,el.height);
 g.scale(el.width/600,el.height/520);g.translate(300,260);g.lineJoin=g.lineCap='round';
 const {id,flavor,parts}=meal,color=colors[id][flavor];
 const fill=(top,end,c=color)=>grad(0,top,0,end,['#fff2c9',c,c,'#994421']);
 const bowl=id===1||id===11,glass=id===5||id===8;
 oval(0,glass?198:147,glass?151:255,40,'#944d2d28');
 if(!glass){
  oval(0,30,285,186,'#9daadd',rim,6);
  oval(0,14,285,186,grad(0,-170,0,200,['#ffffff','#edf4ff','#fff6df']),rim,6);
  oval(0,14,263,169,null,'#8dc1de',6);
  oval(0,16,245,150,'#c4905e27')
 }
 if(bowl){
  path('M-255 -36Q-238 186 0 191Q239 186 255 -36Z',grad(-250,0,250,0,['#a2cbe6','#fffdf0','#cee7ff','#9ab3dd']),rim,7);
  path('M-191 111Q0 241 190 111',null,'#3273ae',10);
  oval(0,-32,257,167,milk,rim,7);
  oval(0,-25,236,144,fill(-198,160),ink,5);
  for(let i=0;i<11;i++){
   const x=-177+i*34,y=10*Math.sin(i*3);
   g.save();g.translate(x,y);g.rotate(i*.8);oval(0,0,39,16,null,id===1?'#ffe879':'#fffae4',8);g.restore()
  }
 }else if(id===0||id===3){
  const w=id===0?199:234;
  box(-w,38,w*2,112,55,fill(30,164),ink,7);
  box(-w,-45,w*2,136,56,'#8c361e',ink,6);
  for(let i=-w+25;i<w;i+=38)oval(i,-30,32,24,'#98d532','#638222',4);
  path(id===0?'M-207 -46C-201 -232 201 -232 207 -46Q0 -9 -207 -46Z':'M-239 -38C-250 -168 250 -168 239 -38Q0 -15 -239 -38Z',fill(-182,-12),ink,7);
  for(let i=0;i<19;i++)oval((i*59%286)-144,-67-i%3*16,7,4,milk)
 }else if(id===2){
  box(-203,-97,406,236,42,fill(-90,179),ink,6);
  for(const y of [7,85])box(-201,y,402,25,12,'#fffcdb','#eeac73',3);
  oval(0,-89,205,83,color,ink,7);
  oval(0,-98,185,64,'#fff2d888');
  for(let i=0;i<9;i++)piece('cream',i*46-184,-44-Math.abs(i-4)*7,.67)
 }else if(id===4||id===10){
  for(let i=id===4?0:3;i>=0;i--){
   const y=i*29-(id===4?0:43);
   oval(0,y+13,244,164,'#ba5023',ink,7);
   oval(0,y,244,164,fill(y-166,y+166,id===4?'#ffae39':color),ink,5)
  }
  if(id===4){
   oval(0,0,217,142,color,'#d57120',4);
   for(let i=0;i<46;i++){const t=i*2.4,r=27*Math.sqrt(i);oval(Math.cos(t)*r,Math.sin(t)*r*.65,19,10,'#fff9a15e')}
  }else oval(0,-44,215,141,null,'#ffe9ae',6)
 }else if(id===5){
  path('M40 -136L127 -238',null,'#471f32',42);path('M40 -136L127 -238',null,'#f96896',28);
  path('M-173 -162H173L137 184Q0 255 -137 184Z',fill(-210,268),'#83492d',8);
  path('M-136 -91L-111 140',null,'#ffffff90',18);
  for(let i=0;i<8;i++)piece('pearl',-103+i*30,177-((i-4)**2),.54);
  oval(0,-157,181,54,'#ffebdb','#90462c',6);oval(0,-157,160,39,color,'white',5)
 }else if(id===6){
  for(const [x,y] of [[-151,-42],[0,-42],[151,-42],[-80,76],[80,76]]){
   box(x-72,y-39,144,105,38,'#30323a','#271c33',5);box(x-72,y-51,144,93,39,color,'#363637',8);
   for(let i=0;i<11;i++)oval(x+i*17%103-51,y+(i*11%62)-31,6,4,'#ae6d6329')
  }
 }else if(id===8){
  oval(0,186,109,35,'#c0e6ef',rim,5);
  box(-28,60,56,125,17,'#ddfaff',rim,6);
  path('M-209 -45C-177 219 177 219 209 -45Z','#cce9ff',rim,6);
  for(const [x,y] of [[0,-123],[-98,-58],[98,-58],[0,12]])oval(x,y,104,91,fill(y-97,y+165),ink,5);
  path('M-214 -13Q-202 140 0 155Q197 140 214 -13Q0 120 -214 -13Z','#cbf0ffa9',rim,7)
 }else{
  oval(0,4,226,148,fill(-154,189),ink,5);
  for(let i=0;i<95;i++){
   const t=2.4*i,r=20*Math.sqrt(i);
   g.save();g.translate(Math.cos(t)*r,Math.sin(t)*r*.59);g.rotate(t);
   if(id===7)oval(0,0,14,7,'#fff8a993','#bf852342',3);
   else oval(0,0,34,14,null,i%3?'#ffcd639f':'#fff49b98',9);g.restore()
  }
 }
 for(let i=0;i<parts.length;i++){
  const {x,y,k,s,r}=parts[i],size=s/100;
  if(i===selected){g.save();g.setLineDash([9,9]);oval(x,y,54*size,54*size,'#fff7','#6e36bc',6);g.restore()}
  g.shadowColor='#60232473';g.shadowBlur=4;g.shadowOffsetY=4;
  piece(k,x,y,1.34*size,r*Math.PI/180);g.shadowColor='transparent'
 }
}

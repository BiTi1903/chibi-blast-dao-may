import {test} from 'node:test';
import assert from 'node:assert/strict';
import {begin,route,ticket,outcome} from './fixtures/legacy/shop.js';
import {controls,racks} from './fixtures/legacy/touch.js';

const pos=(x=.5,y=.64)=>({x,y,rx:.17,ry:.126});
const mid=pos();
function run(kind){
 const j=begin(kind);let sales=0,step=route(j)[0];
 const c=controls({job:()=>j,station:()=>step,user:{wins:0},notify(){},update(){},sound(){},done(){step=route(j)[0]},sale(){sales++}});
 function drop(k,p=mid){
  const a=k==='target'?mid:pos(.4,.31);
  c.start(a,k);c.move(p);c.end(p)
 }
 function push(k,flip=5){
  c.start(k==='target'?mid:pos(.4,.32),k);
  for(let n=0;n<flip;n++){c.move(pos(.5,.742));c.move(pos(.49,.503))}
  c.end(mid)
 }
 return {j,c,drop,push,sales:()=>sales}
}
test('Direct pizza gestures require real travel, earned tools and a two-way oven trip',()=>{
 const {j,c,drop,push,sales}=run('pizza');
 drop('flour',pos(.31,.3));assert.deepEqual(j.items,[]);
 for(const k of ['water','flour','yeast','salt'])drop(k);
 assert.equal(j.step,'knead');drop('target');assert.equal(j.step,'knead');
 push('target');assert.equal(j.step,'roll');
 c.next(1);push('rainbow');assert.equal(j.step,'roll');
 c.next(-1);push('classic');assert.equal(j.step,'fill');
 drop('tomato');drop('cheese');drop('target',pos(.5,.87));assert.equal(j.step,'fill');
 drop('pepperoni');drop('target',pos(.5,.87));
 assert.equal(j.step,'spread');
 drop('cheese');assert.equal(j.d.cheese,0);
 push('tomato');drop('cheese');assert.equal(j.step,'decorate');
 drop('pepperoni',pos(.566,.642));assert.equal(j.d.pieces.length,1);
 drop('target',pos(.5,.829));assert.equal(j.step,'bake');
 c.start(pos(.5,.67),'target');c.move(pos(.5,.31));assert.ok(j.oven);
 drop('target',pos(.5,.83));assert.equal(j.step,'bake');
 for(let i=0;i<48;i++)c.tick(.1);
 assert.equal(j.step,'bake');assert.ok(j.cooked);
 c.start(pos(.5,.38),'target');c.move(pos(.5,.71));
 assert.equal(j.step,'ready');assert.equal(j.d.bake,1);
 drop('target',pos(.12,.32));assert.equal(sales(),1);
 assert.equal(outcome(j,ticket('pizza',0)).coins,120)
});
test('Pouring stops on release. Straight swipes do not stir. Completed tea can be served to Tiny.',()=>{
 const {j,c,drop,push,sales}=run('tea');
 drop('leaf0');assert.equal(j.d.tea,-1);
 drop('cup');drop('leaf0');assert.equal(j.step,'water');
 const pour=(k,n)=>{c.start(pos(.5,.3),k);c.move(mid);for(let i=0;i<n;i++)c.tick(.1);c.end(mid)};
 pour('kettle',3);assert.equal(j.step,'water');
 const amount=j.amount;c.tick(5);assert.equal(j.amount,amount);
 pour('kettle',15);assert.equal(j.step,'steep');
 push('spoon');assert.equal(j.step,'steep');
 c.start(pos(.5,.3),'spoon');c.move(pos(.5,.60));
 for(let n=0;n<120;n++)c.move(pos(.5+.115*Math.cos(n*.15),.6+.113*Math.sin(n*.15)));
 assert.equal(j.step,'mix');
 pour('milk',5);const first=j.d.milk;c.tick(1);assert.equal(j.d.milk,first);assert.ok(first>15&&first<60);
 pour('milk',7);assert.ok(j.d.milk>first);drop('berry');drop('pearl');
 drop('target',pos(.5,.813));assert.equal(j.step,'pour');
 pour('tea',15);assert.equal(j.step,'shake');push('target');assert.equal(j.step,'decant');pour('shaker',15);assert.equal(j.step,'finish');
 drop('straw2');c.next(1);drop('bear');assert.equal(j.d.stickers.length,1);
 drop('target',pos(.5,.83));assert.equal(j.step,'ready');
 drop('target',pos(.42,.31));assert.equal(sales(),1);assert.equal(outcome(j,ticket('tea',0)).matched,true)
});
test('Shelves include every rotating order at the two fridges',()=>{
 for(const kind of ['tea','pizza']){
  const j=begin(kind);j.step=kind==='tea'?'mix':'fill';
  for(let i=0;i<5;i++)for(const k of ticket(kind,i).needs)assert.ok(racks(j).flat().includes(k),k)
 }
})

import {menu,review} from './fixtures/legacy/service.js';
test('All 24 order references are attainable with starter ingredients and can earn five stars',()=>{
 const list=s=>racks({step:s}).flat();
 const shelves=[...list('roll'),...list('fill'),...list('mix'),...list('finish')];
 assert.equal(menu.length,24);
 for(const o of menu){
  for(const key of o.needs)assert.ok(shelves.includes(key),key);
  assert.equal(review(o.d,o,o.guest).stars,5);
  assert.equal(review(o.d,o,(o.guest+1)%4).stars,1)
 }
});
test('Reordering shelves does not take or consume ingredients',()=>{
 const {j,c}=run('pizza');j.sort=true;c.start(mid,'flour');c.start(mid,'salt');
 assert.deepEqual(c.row(),['salt','water','yeast','flour']);
 assert.deepEqual(j.items,[])
});

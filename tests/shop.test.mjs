import {test} from 'node:test';
import assert from 'node:assert/strict';
import {begin,ticket,outcome,valid,route,progress,take,previewReady,stepList} from './fixtures/legacy/shop.js';
import {put} from '../public/recipes.js';
const takeAll=(j,...items)=>items.forEach(k=>assert.equal(take(j,k,{}),true));
function advance(j,next){
 const [k]=route(j);
 assert.ok(progress(j,k),'Failed step '+j.step);
 assert.equal(j.step,next)
}
test('A fresh pizza has no ingredients and cannot skip preparation or operate the wrong station',()=>{
 const j=begin('pizza'),d=j.d;
 assert.deepEqual(j.items,[]);assert.deepEqual(d.pieces,[]);
 assert.equal(d.sauce,'');assert.equal(d.base,'');assert.equal(d.cheese,0);
 assert.equal(outcome(j,ticket('pizza',0)),null);
 assert.equal(progress(j,'flour'),false);
 takeAll(j,'water','flour','salt','yeast');
 assert.equal(progress(j,'oven'),false);
 advance(j,'knead');advance(j,'roll');
 assert.equal(progress(j,'bench'),false);
 assert.equal(take(j,'rainbow',{wins:3}),false);
 takeAll(j,'thin');advance(j,'fill');
 takeAll(j,'cheese','tomato');
 assert.equal(progress(j,'cold'),false);
 takeAll(j,'pepperoni','basil');advance(j,'spread');
 assert.equal(previewReady(j),false);
 d.cheese=70;advance(j,'decorate');assert.equal(previewReady(j),true);
 assert.equal(progress(j,'bench'),false);put(d,'pepperoni',0,0);
 advance(j,'bake');advance(j,'ready');
 j.guest=0;assert.equal(outcome(j,ticket('pizza',0)).coins,120);
 j.guest=3;assert.equal(outcome(j,ticket('pizza',0)).coins,65)
});
test('A drink requires a cup, leaves, brewing, milk, flavor, mixing and a straw',()=>{
 const j=begin('tea'),d=j.d;
 assert.equal(d.tea,-1);assert.equal(d.flavor,'');assert.equal(d.milk+d.sugar+d.ice,0);
 assert.equal(valid(j),false);takeAll(j,'cup');assert.equal(valid(j),false);
 takeAll(j,'leaf2');advance(j,'water');advance(j,'steep');advance(j,'mix');
 assert.equal(take(j,'crystal',{}),false);
 takeAll(j,'berry','pearl','pearl');assert.equal(valid(j),false);assert.equal(d.amount.pearl,2);
 d.milk=55;advance(j,'pour');advance(j,'shake');advance(j,'decant');advance(j,'finish');
 assert.equal(valid(j),false);j.style=true;advance(j,'ready');j.guest=1;
 assert.equal(outcome(j,ticket('tea',0)).matched,true);
 assert.equal(outcome(j,ticket('tea',1)).matched,false)
});
test('All steps have real stations and role-specific orders rotate',()=>{
 for(const kind of ['pizza','tea']){
  for(const step of stepList(kind))assert.equal(route({step}).length,2);
  const orders=Array.from({length:5},(_,i)=>ticket(kind,i));
  assert.equal(new Set(orders.map(o=>o.name)).size,5);
  assert.equal(new Set(orders.map(o=>o.guest)).size,4)
 }
})

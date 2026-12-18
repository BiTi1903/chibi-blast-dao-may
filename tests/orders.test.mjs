import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dishes,makeOrder,review,shelves,blank} from '../public/orders.js';
import {levelOf,neededLevel,initCloset,normalizeStyle,randomStyle} from '../public/closet.js';
test('All twelve pictured orders are achievable from the pantry, from three to five parts',()=>{
 const available=new Set(shelves.flatMap(([,keys])=>keys.split(' ')));
 assert.equal(dishes.length,12);
 for(const id of dishes.keys())for(const n of [0,5,8,9,24]){
  const dish=makeOrder(id,n);
  assert.equal(dish.parts.length,Math.min(3+Math.floor(n/4),5));
  assert(dish.parts.every(p=>available.has(p.k)));
  const r=review(dish,structuredClone(dish),12);
  assert.deepEqual([r.stars,r.match,r.total],[5,100,dishes[id][1]+30]);
  assert.equal(review(dish,blank((id+1)%12),40).total,0);
  assert.equal(review(dish,dish,90).tip,20);
 }
});
test('Plate matching considers unique pieces, visual positions, size, extra items and flavor',()=>{
 const order=makeOrder(4,0,()=>0);
 const wrong=fn=>{const dish=structuredClone(order);fn(dish);const v=review(order,dish,18);assert(v.stars<5);return v};
 assert.equal(wrong(d=>d.parts[0].x+=140).exact,2);
 assert.equal(wrong(d=>d.parts[1].s=35).exact,2);
 assert.equal(wrong(d=>d.parts.push(d.parts[0])).extra,1);
 assert.equal(wrong(d=>d.flavor=1).flavor,false);
 assert.equal(wrong(d=>d.parts.splice(1,1,d.parts[0])).found,2);
});
test('Starter wardrobe is plain, new unlocks respect level, existing looks and presets migrate',()=>{
 const p={xp:0};initCloset(p,4);
 assert.deepEqual(p.styles,Array.from({length:4},()=>Array(21).fill(0)));
 p.look=p.styles[0];
 for(let i=0;i<500;i++)assert(neededLevel(p,randomStyle(p))<=levelOf(p));
 const fancy=normalizeStyle();fancy[20]=1;assert.equal(neededLevel(p,fancy),5);
 const classic=[0,1,0,0,1,0,0,2,5,7,9,2,1];
 const old={styles:[classic],presets:[[[...classic.slice(0,7),4]]],xp:0};
 initCloset(old,4);assert.deepEqual(old.styles[0].slice(0,13),classic);
 assert.equal(neededLevel(old,old.presets[0][0]),1);
 assert.equal(neededLevel(old,old.styles[0]),1);
 initCloset(p,4);fancy[20]=0;fancy[7]=2;assert.equal(neededLevel(p,fancy),3);
})

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {begin,route,outcome,ticket} from './fixtures/legacy/shop.js';

// Exercise the same projected object positions as the game, without a GPU.
// The test skips texture painting. The Three.js meshes and arm transforms remain real.
const noop=()=>{};
const stub=new Proxy({},{get:()=>()=>stub});
globalThis.Image=class{decode(){}};
globalThis.Path2D=class{constructor(){return stub}};
globalThis.document={createElement:()=>({getContext:()=>stub})};
const {counter}=await import('./fixtures/legacy/counter.js');
for(const [w,h] of [[1366,768],[390,850]]){
 test('Drag each item from the 3D shelves through both service counters at '+w+'×'+h,()=>{
  const root={clientWidth:w,clientHeight:h,querySelector:()=>null};
  let j=begin('pizza'),count=0;
  const c=counter({root,job:()=>j,station:()=>route(j)[0],user:{hero:0,wins:0},notify:noop,sound:noop,done(){c.refresh()},sale(){
   assert.equal(outcome(j,ticket(j.kind,0)).coins,120);count++
  }});
  const renderer={render(scene,cam){
   scene.updateMatrixWorld();cam.updateMatrixWorld();
   scene.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }};
  const pos=(x=.5,y=.64)=>({clientX:w/2+(x-.5)*Math.min(w,h*3.13/2.55),clientY:h*y});
  const draw=(n=1)=>{for(let i=0;i<n;i++)c.frame(renderer,i*100,.1,false)};
  function grab(key,x,y=.31){
   const p=pos(x,y);assert.equal(c.hover(p),key,j.step+' · '+key);c.down(p)
  }
  function drop(key,x,y=.64,endX=.5,hold=1){
   grab(key,x,key==='target'?.64:.31);c.move(pos(endX,y));draw(hold);c.up(pos(endX,y));draw()
  }
  function roll(){
   for(let i=0;i<5;i++){c.move(pos(.5,.732));draw();c.move(pos(.5,.519));draw()}
   c.up(pos())
  }
  c.refresh();draw();
  for(const [i,k] of ['flour','water','yeast','salt'].entries())drop(k,.138+i*.2415);
  grab('target',.5,.658);roll();
  grab('classic',.225);roll();
  drop('tomato',.195);drop('cheese',.398);drop('pepperoni',.602);drop('target',.5,.841);
  grab('tomato',.346);roll();drop('cheese',.646);
  drop('pepperoni',.5,.63,.564);drop('target',.48,.838);
  grab('target',.5,.69);c.move(pos(.5,.34));draw(46);c.up(pos(.5,.34));
  grab('target',.5,.39);c.move(pos(.5,.70));draw();c.up(pos(.5,.70));
  assert.equal(j.step,'ready');drop('target',.5,.32,.12);
  assert.equal(count,1);
  j=begin('tea');c.refresh();draw();
  drop('cup',.114);drop('leaf0',.305);
  drop('kettle',.5,.62,.5,18);grab('spoon',.5);c.move(pos());
  for(let i=0;i<70;i++){
   c.move(pos(.5+.115*Math.cos(i*.234),.6+.079*Math.sin(i*.234)));
   if(i%4===0)draw()
  }
  c.up(pos());assert.equal(j.step,'mix');
  drop('milk',.174,.61,.5,7);drop('berry',.337);drop('pearl',.5);
  drop('target',.5,.819);drop('tea',.5,.64,.5,15);
  grab('target',.5,.64);roll();drop('shaker',.5,.64,.5,15);
  drop('straw2',.601);drop('target',.5,.84);drop('target',.5,.32,.375);
  assert.equal(count,2);c.dispose()
 })
}

test('Faces, fantasy ears, gem sets, costumes and poses keep valid limb transforms',async()=>{
 const {options,offer}=await import('../public/closet.js');
 const {studio}=await import('../public/models.js');
 const T=await import('../public/three.module.min.js');
 assert.equal(options.length,43);
 assert.equal(options.find(o=>o.slot===15).free,16);
 assert.equal(offer({hero:1,unlocked:{22:2}},22,15).owned,false);
 assert.equal(offer({hero:1,unlocked:{21:2}},21,5).left,2);const scene=new T.Scene(),s=studio();
 for(let i=0;i<10;i++){
  const l=Array(7).fill(0).concat(options.map(o=>i%o.list.length));
  const actor=s.chef(scene,i%4,l,'',true);
  for(const stride of [null,.3,-.45]){
   actor.move(stride);scene.updateMatrixWorld();
   scene.traverseVisible(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)))
  }
  s.clear(actor.a);actor.a.removeFromParent()
 }
 assert.equal(offer({},37,1).owned,true);
 assert.equal(offer({},42,1).owned,false);
 assert.equal(offer({},42,2).left,2);
 s.dispose(scene)
});

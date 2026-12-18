import test from 'node:test';
import assert from 'node:assert/strict';
import {matchReward,recipes,rewards,earned,foods,change,fresh,copyDish,sample,surprise,put} from '../public/recipes.js';
import {renderFood,thumb} from '../public/food-art.js';
const winner={id:1,k:9,d:3},opponent={id:2,k:4,d:1};
test('Victory milestones, ties, unique online ingredients, and old wins',()=>{
 const profile={wins:0};
 assert.equal(matchReward(profile,[opponent,winner],winner,true).win,false);
 assert.equal(matchReward(profile,[winner,{...winner,id:0}],winner,true).win,false);
 assert.equal(profile.wins,0);
 assert.deepEqual(matchReward(profile,[winner,opponent],winner,false).newly,[rewards[0]]);
 assert.deepEqual(matchReward(profile,[winner,opponent],winner,true).newly,[rewards[3]]);
 assert.deepEqual(matchReward(profile,[winner,opponent],winner,true).newly,[rewards[1]]);
 profile.wins=4;
 assert.deepEqual(matchReward(profile,[winner,opponent],winner,false).newly,[rewards[2]]);
 assert.equal(earned(rewards[3],{wins:6}),false);
 profile.kills=5;profile.missionsDone=2;
 for(const r of rewards){
  const pizza=fresh('pizza'),tea=fresh('tea');
  assert.equal(change(pizza,r.pizza,{wins:0}),false);
  assert.equal(change(tea,r.tea,{wins:0}),false);
  assert.ok(change(pizza,r.pizza,profile));assert.ok(change(tea,r.tea,profile))
 }
});
test('Detailed recipes preserve position, sauce drawing, text, ice, extras and layers',()=>{
 const pizza=fresh('pizza');assert.equal(put(pizza,'mushroom',0,999),false);
 put(pizza,'heart',45,-22);pizza.lines.push({ink:3,w:18,pts:[[0,45],[45,80]]});
 const tea=sample(4);Object.assign(tea,{label:'Chloe',syrup:2,amount:{pearl:2},ice:25,stickers:[{k:'cat',x:-15,y:420,a:1,size:.95}]});
 for(const recipe of [pizza,tea]){
  const returned=copyDish(recipe);assert.deepEqual(returned,recipe);assert.notEqual(returned,recipe)
 }
});
test('Every ingredient, sample recipe and random special renders using finite coordinates',()=>{
 globalThis.Path2D=class {arc(){} lineTo(){} moveTo(){} ellipse(){} roundRect(){} closePath(){}};
 const canvas={width:720,height:720,getContext:()=>new Proxy({},{get:(_,key)=>(...args)=>{
   if(key==='createLinearGradient')return {addColorStop(){}};
   for(let x of args)if(typeof x==='number')assert.ok(Number.isFinite(x),String(key))
 }})};
 Object.keys(foods).forEach(k=>thumb(canvas,k));
 recipes.forEach((_,i)=>renderFood(canvas,sample(i),true));
 for(let i=0;i<18;i++){
  const recipe=surprise(i%2?'pizza':'tea',{wins:5,duelWins:1});
  renderFood(canvas,recipe,true)
 }
 const tea=sample(4);Object.assign(tea,{sticker:'cat',pattern:5,label:'Tiny',strawKind:2,syrup:3});
 renderFood(canvas,tea,true)
});
test('Sauce brush presets generate complete drawable paths for each of the four motifs',async()=>{
 const {makeMotif}=await import('../public/recipes.js');
 for(let i=0;i<4;i++){
  const paths=makeMotif(i,5,22);
  assert.ok(paths.length>0);
  for(const line of paths){
   assert.equal(line.ink,5);assert.equal(line.w,22);assert.ok(line.pts.length>=2);
   for(const [x,y] of line.pts)assert.ok(Math.hypot(x,y)<240)
  }
 }
})

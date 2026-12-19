import {test} from 'node:test';
import assert from 'node:assert/strict';
import {player,choices} from '../public/player.js';
import {advanceTasks,missions,rank,resetDaily} from '../public/growth.js';
import {heightOf,offer,cleanLook} from '../public/closet.js';
import {earned,rewards} from '../public/recipes.js';

test('Both starters are tiny, freely editable and have different clothes and accessories',()=>{
 const [male,female]=choices.map(hero=>player({hero}));
 assert.equal(heightOf(male.look),.82);assert.equal(heightOf(female.look),.82);
 for(const slot of [7,9,21,23,24])assert.notEqual(male.look[slot],female.look[slot]);
 for(const u of [male,female]){
  assert.equal(rank(u),1);assert.equal(offer(u,32,1).owned,false);
  assert.equal(offer(u,19,4).owned,false);
  assert.equal(offer(u,28,2).owned,false)
 }
});
test('Completing objectives counts once, even before collecting coins, and growth survives a new day',()=>{
 const u=player(),day='2026-10-01';
 const tick=(delta)=>advanceTasks(u,delta,day);
 tick({cook:1});tick({cook:2});
 assert.equal(u.tasksDone,1);assert.ok(offer(u,32,1).owned);
 assert.ok(earned(rewards[0],u));assert.equal(earned(rewards[1],u),false);
 tick({garden:1});assert.ok(offer(u,28,2).owned);
 assert.equal(tick({upgrade:1}).grew,true);assert.equal(rank(u),2);assert.equal(u.look[50],1);assert.ok(offer(u,19,4).owned);
 tick({pizza:1,tea:1,play:1});assert.equal(rank(u),3);assert.equal(u.look[50],2);
 tick(Object.fromEntries(missions.map(([k,,n])=>[k,n])));
 assert.equal(u.tasksDone,10);assert.equal(rank(u),4);assert.equal(u.look[50],3);
 assert.equal(cleanLook(u.look)[50],3);assert.ok(offer(u,19,5).owned);
 assert.equal(u.daily.claimed.length,0);
 resetDaily(u,'2026-10-02');assert.equal(u.daily.cook,0);assert.equal(u.tasksDone,10);
 assert.equal(rank(u),4);assert.equal(player(JSON.parse(JSON.stringify(u))).look[50],3)
});

test('A maxed player can complete the daily gun task without buying an upgrade',()=>{
 const u=player({gun:[[4,4,4],[4,4,4]]});
 advanceTasks(u,{play:1},'2030-05-02');
 assert.equal(u.daily.master,true);assert.ok(u.daily.done.includes('upgrade'));
 advanceTasks(u,{play:1},'2030-05-02');assert.equal(u.tasksDone,2);
 const fresh=player();advanceTasks(fresh,{play:1},'2030-05-02');
 assert.ok(!fresh.daily.done.includes('upgrade'))
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {buySet,wearingSet,setCount,outfitSet} from '../public/outfit-sets.js';
import {validEconomy} from '../worker/economy.js';
import {player} from '../public/player.js';
import {priceOf,lookFor} from '../public/closet.js';

test('All complete sets fit the avatar, preserve pet and pose, and debit only missing items',()=>{
 for(const hero of [0,1])for(let i=0;i<setCount;i++){
  const before=player({hero,coins:40000});
  before.look[32]=3;before.look[38]=2;
  const offer=outfitSet(before,i);
  assert.equal(offer.missing.length,6);
  before.purchases=offer.missing.slice(0,1);
  const next=structuredClone(before);
  buySet(next,i);
  assert.ok(wearingSet(next.look));
  assert.deepEqual(lookFor(hero,next.look),next.look);
  assert.equal(next.look[32],3);assert.equal(next.look[38],2);
  assert.equal(next.coins,before.coins-offer.price+priceOf(7,next.look[7]));
  assert.ok(validEconomy(next,before));
  const paid=structuredClone(next);buySet(next,i);assert.deepEqual(next,paid);
  const poor=player({hero}),initial=structuredClone(poor);
  assert.equal(buySet(poor,i),null);assert.deepEqual(poor,initial)
 }
});

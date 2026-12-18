import test from 'node:test';
import assert from 'node:assert/strict';
import {
 STARTER_DISHES,RANKS,STAFF,FACILITIES,ensureSushiShop,dishPrice,
 shopScores,nextRankInfo,promoteShop,unlockDish,upgradeDish,
 upgradeStaff,upgradeFacility,cookDuration,patienceLimit,tipBonus,vipChance
} from '../public/sushi-shop.js';

test('ensureSushiShop migrates legacy shop state and initializes starter menu, staff, facilities', () => {
 const user={coins:500,shop:{count:4,sum:19,revenue:320,days:1}};
 const shop=ensureSushiShop(user);
 assert.equal(shop.count,4);
 assert.equal(shop.revenue,320);
 assert.equal(shop.rank,0);
 assert.deepEqual(shop.unlocked,STARTER_DISHES);
 assert.equal(shop.dishLv[6],1);
 assert.equal(shop.staff.chef,0);
 assert.equal(shop.fac.belt,0);
 assert.ok(shop.ideas>=3);
});

test('Menu research, dish upgrades, staff hiring, facility upgrades and rank promotion flow', () => {
 const user={coins:5000,shop:{count:0,sum:0,revenue:0,days:0}};
 const shop=ensureSushiShop(user);
 const baseSushiPrice=dishPrice(shop,6);

 // Unlock a new dish (id 2: Banh kem)
 const u=unlockDish(user,2);
 assert.equal(u.ok,true);
 assert.ok(shop.unlocked.includes(2));

 // Upgrade Sushi to level 2
 const upD=upgradeDish(user,6);
 assert.equal(upD.ok,true);
 assert.equal(shop.dishLv[6],2);
 assert.ok(dishPrice(shop,6)>baseSushiPrice);

 // Hire Chef & Waiter
 const oldCook=cookDuration(shop,false);
 assert.equal(upgradeStaff(user,'chef').ok,true);
 assert.equal(upgradeStaff(user,'waiter').ok,true);
 assert.ok(cookDuration(shop,false)<oldCook);

 // Upgrade belt and decor
 const oldPatience=patienceLimit(shop);
 const oldVip=vipChance(shop);
 assert.equal(upgradeFacility(user,'belt').ok,true);
 assert.equal(upgradeFacility(user,'decor').ok,true);
 assert.ok(patienceLimit(shop)>oldPatience);
 assert.ok(vipChance(shop)>oldVip);

 // Check 3 scores & promote to Bronze II
 const scores=shopScores(shop);
 assert.ok(scores.facility>=RANKS[1].facility);
 assert.ok(scores.service>=RANKS[1].service);
 assert.ok(scores.food>=RANKS[1].food);
 const info=nextRankInfo(shop);
 assert.equal(info.ready,true);

 const coinsBefore=user.coins;
 const promo=promoteShop(user);
 assert.equal(promo.ok,true);
 assert.equal(shop.rank,1);
 assert.equal(user.coins,coinsBefore+RANKS[1].reward);
 assert.ok(tipBonus(shop,true,true,3)>tipBonus(shop,false,false,0));
});

test('Insufficient coins or ideas cleanly reject upgrades without mutating state', () => {
 const user={coins:10,shop:{count:0,sum:0,revenue:0,days:0,ideas:0}};
 ensureSushiShop(user);
 assert.equal(unlockDish(user,4).ok,false);
 assert.equal(upgradeDish(user,6).ok,false);
 assert.equal(upgradeStaff(user,'greeter').ok,false);
 assert.equal(upgradeFacility(user,'tables').ok,false);
 assert.equal(promoteShop(user).ok,false);
 assert.equal(user.coins,10);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
 createFreshUser,registerAccount,loginAccount,saveAccountData,
 loadAccountData,getActiveSession,listAccounts
} from '../public/account.js';
import {fresh,drinkCategories,bakeLevel,earned,rewardFor} from '../public/recipes.js';
import {initialRules} from '../public/cloud.js';

function mockStorage(){
 const map=new Map();
 return {
  getItem:k=>map.has(k)?map.get(k):null,
  setItem:(k,v)=>map.set(k,String(v)),
  removeItem:k=>map.delete(k)
 };
}

test('New players start empty with 0 coins/gems and default PvP mode (0 bots)', () => {
 assert.equal(initialRules.bots,0);
 const u=createFreshUser('Bé Mây',2);
 assert.equal(u.coins,0);
 assert.equal(u.gems,0);
 assert.equal(u.xp,0);
 assert.equal(u.wins,0);
 assert.equal(u.kills,0);
 assert.equal(u.hero,2);
 assert.equal(u.book.length,0);
 assert.equal(u.rules.bots,0);
});

test('Account registration, password validation, login and isolated saves work', () => {
 const st=mockStorage();
 assert.equal(registerAccount(st,{username:'ab',password:'1234'}).ok,false);
 assert.equal(registerAccount(st,{username:'bemay',password:'12'}).ok,false);
 const r1=registerAccount(st,{username:'bemay',password:'pass123',displayName:'Bé Mây',hero:1});
 assert.equal(r1.ok,true);
 assert.equal(getActiveSession(st),'bemay');

 // Duplicate username rejected
 assert.equal(registerAccount(st,{username:'bemay',password:'other99'}).ok,false);

 // Save custom progress for bemay
 r1.data.coins=350;r1.data.kills=7;
 saveAccountData(st,'bemay',r1.data);

 // Register second account on same device
 const r2=registerAccount(st,{username:'soctien',password:'abcd',displayName:'Sóc',hero:3});
 assert.equal(r2.ok,true);
 assert.equal(r2.data.coins,0);
 assert.equal(listAccounts(st).length,2);

 // Wrong password rejected, right password restores bemay progress
 assert.equal(loginAccount(st,{username:'bemay',password:'wrong'}).ok,false);
 const log=loginAccount(st,{username:'bemay',password:'pass123'});
 assert.equal(log.ok,true);
 assert.equal(log.data.coins,350);
 assert.equal(log.data.kills,7);
 assert.equal(loadAccountData(st,'soctien').coins,0);
});

test('Default kitchen dishes start empty, drink categories are complete, and PvP/mission locks work', () => {
 const p=fresh('pizza');
 assert.equal(p.pieces.length,0);
 assert.equal(p.cheese,0);
 assert.equal(p.cookTime,10);
 assert.ok(bakeLevel(18,240).level>=3);

 const t=fresh('tea');
 assert.equal(t.extras.length,0);
 assert.equal(drinkCategories.length,5);
 assert.equal(earned(rewardFor('truffle'),{kills:0}),false);
 assert.equal(earned(rewardFor('truffle'),{kills:5}),true);
 assert.equal(earned(rewardFor('cheeseFoam'),{missionsDone:1}),false);
 assert.equal(earned(rewardFor('cheeseFoam'),{missionsDone:2}),true);
});

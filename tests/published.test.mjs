import {test} from 'node:test';
import assert from 'node:assert/strict';
import game from '../worker/index.js';

const trusted='https://biti1903.github.io';
const make=(route,origin=trusted,method='OPTIONS')=>new Request('https://island.example/api/'+route,{
 method,headers:{origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type,x-game-session,x-player-key'}
});
test('GitHub Pages can preflight all game APIs without cross-site cookies',async()=>{
 for(const route of ['profile','room','duel']){
  const res=await game.fetch(make(route),{});
  assert.equal(res.status,204);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'),trusted);
  assert.equal(res.headers.get('Access-Control-Allow-Methods'),'POST');
  assert.equal(res.headers.get('Access-Control-Allow-Credentials'),null);
  assert.match(res.headers.get('Access-Control-Allow-Headers'),/X-Player-Key/);
  assert.match(res.headers.get('Access-Control-Allow-Headers'),/X-Game-Session/);
 }
});
test('Only the project owner origin receives CORS response headers, including errors',async()=>{
 const good=await game.fetch(make('profile',trusted,'POST'),{});
 assert.equal(good.status,405);
 assert.equal(good.headers.get('Access-Control-Allow-Origin'),trusted);
 for(const origin of [trusted+'.example','https://other.github.io','null']){
  const res=await game.fetch(make('profile',origin),{});
  assert.equal(res.headers.has('Access-Control-Allow-Origin'),false);
 }
});

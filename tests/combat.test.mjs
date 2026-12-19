import test from 'node:test';
import assert from 'node:assert/strict';
let now=0, tick;
const handlers={};
const g=new Proxy({},{get:(_,k)=>()=>{}});
const el={getContext:()=>g,firstElementChild:{style:{}}};
globalThis.document={querySelector:()=>el,createElement:()=>el};
globalThis.window={addEventListener:(k,fn)=>handlers[k]=fn};
globalThis.Path2D=class{};
globalThis.Image=class{async decode(){}};
globalThis.requestAnimationFrame=()=>1;
globalThis.cancelAnimationFrame=()=>{};
globalThis.setInterval=f=>{tick=f;return 1};
globalThis.clearInterval=()=>{};
globalThis.performance={now:()=>now};
const {startGame,stopGame,gameFrame,gunStats,pauseGame,boost,advanceShot,arenaNames,bulletSpeed}=await import('../public/play.js');
const people=[0,1,2,3].map(id=>({id,name:'Pilot '+id,look:[0,0,0,0,0,0,0],hero:id,gun:[0,0,0],ctrl:[0,0,0,0,0,0]}));
const options={me:0,owner:true,user:{assist:true},tone(){},getPlayers:()=>people};
function advance(ms,step=25){while(ms>0){const d=Math.min(ms,step);now+=d;ms-=d;tick();if(!gameFrame())return}}
test('Timer, pause and full solo battle with auto aim on all eight maps',()=>{
 for(let arena=0;arena<arenaNames.length;arena++){
  let result;startGame({...options,arena,members:people.slice(0,1),end:f=>result=f});
  pauseGame(true);advance(3000);assert.equal(gameFrame().time,93);pauseGame(false);
  handlers.keydown({code:'Space',preventDefault(){}});
  advance(5000,250);assert.equal(gameFrame().time,88);
  assert.equal(gameFrame().p.length,4);assert.ok(gameFrame().p[0].ammo<16);
  advance(89000,300);assert.equal(result.time,0);
  const kills=result.p.reduce((s,p)=>s+p.k,0),deaths=result.p.reduce((s,p)=>s+p.d,0);
  assert.equal(kills,deaths);assert.ok(kills>0);
  assert.ok(result.p.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)))
 }
});
test('Four real slots, fire, damage, reloading, movement and upgrade effects',()=>{
 startGame({...options,arena:0,members:people,end:()=>{}});
 assert.equal(gameFrame().p.some(p=>p.bot),false);
 const gun=gunStats([4,4,4]);assert.ok(gun.damage===2&&gun.reload<1.2&&gun.delay<.2&&gun.mag>16);
 people[1].ctrl=[-1,0,-1,0,1,0];advance(4200);
 const player=gameFrame().p[1];assert.ok(player.x<1222&&player.ammo<16);
 assert.equal(gameFrame().p[2].ammo,16);stopGame()
})
test('Shots stop on first contact with cover and arena boundaries',()=>{
 assert.ok(bulletSpeed<795);assert.equal(arenaNames.length,8);
 const b={x:36,y:120,dx:bulletSpeed,dy:0,life:3};
 advanceShot(b,.18,[[100,90,40,100]]);
 assert.equal(b.life,0);assert.ok(b.dx>0&&b.x<100);
 for(const [dx,dy] of [[-bulletSpeed,0],[0,-bulletSpeed],[-bulletSpeed,-bulletSpeed]]){
  const edge={x:40,y:45,dx,dy,life:3};
  advanceShot(edge,.2,[]);assert.equal(edge.life,0);assert.deepEqual([edge.dx,edge.dy],[dx,dy])
 }
});
test('Each player has 10 HP, a two-charge speed boost and cannot spend charges twice from one tap',()=>{
 for(const p of people)p.ctrl=[0,0,0,0,0,0];
 startGame({...options,arena:0,members:people,end(){}});
 assert.ok(gameFrame().p.every(p=>p.health===10&&p.boosts===2));
 advance(3050);boost();advance(250);const boosted=gameFrame().p[0];
 assert.equal(boosted.boosts,1);assert.ok(boosted.sprint>1.5);advance(2010);
 boost();advance(250);assert.equal(gameFrame().p[0].boosts,0);advance(2050);boost();advance(100);
 assert.equal(gameFrame().p[0].sprint,0);stopGame()
});
test('A hit costs exactly 2 HP and respawn restores the two speed charges',()=>{
 for(const p of people)p.ctrl=[0,0,0,0,0,0];
 startGame({...options,arena:0,members:people,end(){}});
 people[3].ctrl=[0,0,0,-1,1,0];
 advance(3050);boost();advance(1150);assert.equal(gameFrame().p[0].health,8);
 advance(900);assert.ok(gameFrame().p[0].dead>0);people[3].ctrl=[0,0,0,0,0,0];
 advance(2600);assert.equal(gameFrame().p[0].health,10);assert.equal(gameFrame().p[0].boosts,2);stopGame()
})

test('Vertical aim affects shots, cover, ground impacts and hits on other players',()=>{
 const shot={x:36,y:120,dx:bulletSpeed,dy:0,life:3,height:1.63};
 const down={...shot,rise:-10},up={...shot,rise:10};
 for(const b of [up,down])advanceShot(b,.2,[[100,90,40,100]]);
 assert.equal(down.life,0);assert.ok(down.height>0&&down.x<100);
 const floor={...shot,rise:-10};advanceShot(floor,.2,[]);
 assert.equal(floor.life,0);assert.equal(floor.height,0);
 assert.ok(up.height>3&&up.x>100);assert.ok(up.life>0);
 for(const p of people)p.ctrl=[0,0,0,0,0,0];
 people[3].ctrl=[0,0,0,-1,1,0,0,.35];
 startGame({...options,arena:0,members:people,end(){}});
 advance(4500);
 assert.equal(gameFrame().p[0].health,10);assert.ok(gameFrame().b.some(b=>b.height>3));
 people[3].ctrl[7]=0;advance(1550);
 assert.ok(gameFrame().p[0].health<10);
 stopGame()
});

test('Host releases remote fire after an interruption and sends compact motion only on request',()=>{
 for(const p of people)p.ctrl=[0,0,0,0,0,0];
 let last=now;
 startGame({...options,arena:0,members:people,lastSync:()=>last,end(){}});
 advance(3100);last=now;
 people[1].ctrl=[0,0,1,0,1,0,0,.28];
 advance(500);
 const fired=gameFrame().p[1].ammo;
 assert.ok(fired<16&&fired>0);
 advance(5000);assert.equal(gameFrame().p[1].ammo,fired);
 const compact=gameFrame(true);
 assert.ok(compact.compact);assert.equal(compact.p[1].look,undefined);
 assert.equal(compact.p[1].pitch,.28);
 assert.deepEqual(gameFrame().p[1].look,people[1].look);
 last=now;advance(260);assert.ok(gameFrame().p[1].ammo<fired);
 stopGame()
});

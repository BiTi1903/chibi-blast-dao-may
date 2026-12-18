import test from 'node:test';
import assert from 'node:assert/strict';
let now=0, tick;
const handlers={};
const g=new Proxy({},{get:(_,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}});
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
const {startGame,stopGame,gameFrame,gunStats,pauseGame}=await import('../public/play.js');
const people=[0,1,2,3].map(id=>({id,name:'Pilot '+id,look:[0,0,0,0,0,0,0],hero:id,gun:[0,0,0],ctrl:[0,0,0,0,0,0]}));
const options={me:0,owner:true,user:{assist:true},tone(){},getPlayers:()=>people};
function advance(ms,step=25){while(ms>0){const d=Math.min(ms,step);now+=d;ms-=d;tick();if(!gameFrame())return}}
test('Timer, pause and full solo battle with auto aim on all three maps',()=>{
 for(let arena=0;arena<3;arena++){
  let result;startGame({...options,arena,rules:{bots:3},members:people.slice(0,1),end:f=>result=f});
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
 const gun=gunStats([4,4,4]);assert.ok(gun.damage>18&&gun.delay<.2&&gun.mag>16);
 people[1].ctrl=[-1,0,-1,0,1,0];advance(4200);
 const player=gameFrame().p[1];assert.ok(player.x<1222&&player.ammo<16);
 assert.equal(gameFrame().p[2].ammo,16);stopGame()
})

test('Cloud Island uses the chosen round, bot count, keys and cooldowns',()=>{
 const user={...options.user,keys:{dash:'KeyX',burst:'KeyQ'}};
 const rules={duration:60,goal:5,bots:1,difficulty:0};
 startGame({...options,arena:3,user,rules,members:[people[0]],end:()=>{}});
 assert.equal(gameFrame().time,63);
 assert.equal(gameFrame().p.length,2);
 advance(3100);
 const press=code=>handlers.keydown({code,preventDefault(){}});
 press('KeyD');press('KeyX');press('KeyQ');
 advance(50);
 const state=gameFrame();
 assert.ok(state.p[0].x>120);
 assert.ok(state.p[0].dashCD>3);
 assert.equal(state.b.filter(b=>b.power).length,7);
 press('KeyQ');advance(50);
 assert.ok(gameFrame().p[0].skillCD<state.p[0].skillCD);
 advance(3500);
 assert.equal(gameFrame().p[0].dashCD,0);
 stopGame()
});

test('Remote skill button edges are consumed only once across repeated frames',()=>{
 const guest={...people[1],ctrl:[0,0,-1,0,0,0,0,1]};
 const members=[people[0],guest];
 startGame({...options,arena:3,members,getPlayers:()=>members,end:()=>{}});
 advance(3250);
 assert.ok(gameFrame().p[1].active>2);
 advance(12500);
 assert.equal(gameFrame().p[1].active,0);
 assert.equal(gameFrame().p[1].skillCD,0);
 guest.ctrl[7]++;
 advance(100);
 assert.ok(gameFrame().p[1].active>2);
 stopGame()
});

test('Moon shield blocks incoming fire, roar heals the caster and damages close opponents',()=>{
 for(const hero of [2,3]){
  const members=people.slice(0,3).map(p=>({...p,ctrl:[0,0,0,0,0,0]}));
  members[0].hero=hero;
  members[2].ctrl[0]=-1;
  startGame({...options,arena:3,members,getPlayers:()=>members,end:()=>{}});
  advance(7300);
  members[2].ctrl=[0,0,-1,0,1,0];
  assert.ok(gameFrame().p[2].x-gameFrame().p[0].x<190);
  const skill=()=>handlers.keydown({code:'KeyE',preventDefault(){}});
  if(hero===2)skill();
  advance(260);
  members[2].ctrl[4]=0;
  if(hero===2){
   assert.equal(gameFrame().p[0].health,100);
   advance(3100);
   members[2].ctrl[4]=1;
   advance(260);
   assert.ok(gameFrame().p[0].health<100);
  }else{
   assert.ok(gameFrame().p[0].health<100);
   skill();advance(35);
   assert.equal(gameFrame().p[0].health,100);
   assert.equal(gameFrame().p[2].health,68);
  }
  stopGame();
 }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {bloomMaps,bloomWorld,bloomTick,blast} from '../public/bloom-rules.js';

const members=[0,1,2,3].map(id=>({id}));
test('Six distinct boards have two exits at all spawns and connected clearable tiles',()=>{
 const layouts=new Set();
 for(const map of bloomMaps.keys()){
  const g=bloomWorld(map,members),{w,h,tiles}=g;
  assert.ok(w>=15&&h>=13);layouts.add(tiles.join(''));
  const seen=new Set([0]);
  for(const i of seen)for(const j of [i+1,i-1,i+w,i-w]){
   if(tiles[j]!=null&&tiles[j]!==1&&Math.abs(i%w-j%w)<=1)seen.add(j)
  }
  assert.equal(seen.size,tiles.filter(k=>k!==1).length);
  for(const p of g.p){
   assert.equal(tiles[p.cell],0);
   assert.equal(blast(g,{cell:p.cell,range:2}).length,5);
   assert.ok(blast(g,{cell:p.cell,range:2}).every(i=>!tiles[i]))
  }
 }
 assert.equal(layouts.size,6)
});
test('Held input cannot duplicate a bomb. A wall blocks blasts and prevents wraparound',()=>{
 const g=bloomWorld(0,members);
 const input=[[1,0,0,0,0,0,1]];
 for(let i=0;i<10;i++)bloomTick(g,input,40);
 assert.equal(g.bombs.length,1);
 assert.ok(g.p[0].cell>0);
 g.tiles[1]=2;
 assert.deepEqual(blast(g,g.bombs[0]),[0,1,g.w,g.w*2]);
 assert.ok(!blast(g,{cell:g.w,range:3}).includes(g.w-1))
});
test('Chain reactions destroy flowers, hurt once per hit, settle a draw and freeze',()=>{
 const g=bloomWorld(1,members.slice(0,2));
 g.p[1].cell=3;g.tiles[3]=0;g.tiles[4]=2;
 g.bombs.push({id:0,cell:0,range:2,left:20},{id:1,cell:2,range:3,left:1000});
 bloomTick(g,[],40);
 assert.equal(g.bombs.length,0);assert.notEqual(g.tiles[4],2);
 assert.equal(g.p[1].hp,1);
 bloomTick(g,[],40);assert.equal(g.p[1].hp,1);
 g.time=10;bloomTick(g,[],40);assert.equal(g.winner,-1);
 const end=structuredClone(g);bloomTick(g,[],40);assert.deepEqual(g,end)
});
test('Powerups affect the actual blast radius, inventory and movement',()=>{
 const g=bloomWorld(0,members);
 for(let i=1;i<=3;i++){
  g.tiles[i]=i+2;
  bloomTick(g,[[1,0]],250)
 }
 assert.deepEqual([g.p[0].range,g.p[0].cap,g.p[0].speed],[3,2,1])
});

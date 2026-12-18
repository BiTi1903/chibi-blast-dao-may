import {test} from 'node:test';
import assert from 'node:assert/strict';
import {garden,timeCode,runner} from '../public/garden.js';
test('Every garden can be finished by walking to the gate without keys',()=>{
 for(let i=0;i<26;i++)for(let level=1;level<=3;level++){
  const w=garden('ROOM'+i,level),p={...w.start};
  assert.deepEqual(w.grid,garden('ROOM'+i,level).grid);assert.equal(w.keys,undefined);
  const seen=new Set(['1,1']),q=[{...p,path:[]}];
  let found=false;
  for(const at of q){
   if(w.escaped(at)){
    for(const [a,b] of at.path)w.walk(p,a,b);
    assert.ok(w.escaped(p));found=true;break
   }
   for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]]){
    const x=at.x+a,z=at.z+b,key=x+','+z;
    if(w.free(x,z)&&!seen.has(key)){seen.add(key);q.push({x,z,path:[...at.path,[a,b]]})}
   }
  }
  assert.ok(found)
 }
});
test('Long frames cannot tunnel through the starting walls',()=>{
 const w=garden('ROOM12'),p={...w.start};
 w.walk(p,-4,-3);
 assert.ok(p.x>.66&&p.z>.66);
 assert.equal(timeCode(67000),'1:07')
})

test('One fixed outward exit and many short intersecting routes on each map',()=>{
 for(let i=0;i<30;i++)for(let level=1;level<=3;level++){
  const {cells,n,free,gate,gateYaw}=garden(i,level);
  const edges=cells.filter(({x,z})=>!x||!z||x===n-1||z===n-1);
  assert.deepEqual(edges,[gate]);
  const dx=Math.round(Math.sin(gateYaw)),dz=Math.round(Math.cos(gateYaw));
  assert.ok(free(gate.x+dx,gate.z+dz));
  assert.ok(!free(gate.x-dx,gate.z-dz));
  let links=0;
  for(const {x,z} of cells)for(const [dx,dz] of [[1,0],[0,1]]){
   if(free(x+dx,z+dz))links++;
   let length=1;
   while(free(x+dx*length,z+dz*length))length++;
   assert.ok(length<=8)
  }
  // Each extra connection beyond a spanning tree makes an independent loop.
  assert.equal(links-cells.length+1,Math.ceil(n/2))
 }
});

test('A spray addresses the first wall facing the camera and a jab has limited reach',()=>{
 const w=garden('SPRAY',1);
 assert.deepEqual(w.wall({x:1,z:1,yaw:0}),{x:1,z:0,side:0});
 assert.deepEqual(w.wall({x:1,z:1,yaw:Math.PI/2}),{x:0,z:1,side:1});
 const dx=w.free(2,1)?1:0,dz=1-dx;
 const jab={x:100,z:100,yaw:dx?-90:180},other={x:1+dx*.72,z:1+dz*.72};
 assert.ok(w.hit(jab,other));
 assert.ok(!w.hit({...jab,yaw:jab.yaw+180},other));
 assert.ok(!w.hit(jab,{x:1+dx*1.5,z:1+dz*1.5}));
 assert.ok(!w.hit({...jab,yaw:0},{x:1,z:.35}))
});

test('The runner packet limits paint and expires a repeated hide action at 5 seconds',()=>{
 const now=1_700_000_000_000;
 const packet={x:110,z:99,vanish:now,jab:{x:110,z:99,yaw:90,at:now},paint:Array(6).fill({
   text:'  Xin chào<>\u0000\u202ehẹn gặp lại ♥ ở đây nhé!',ink:22,x:400,z:-8,side:99,at:now
 })};
 const normalized=runner(packet,now+200);
 assert.equal(normalized.paint.length,4);
 assert.deepEqual(normalized.paint[0],{text:'Xin chàohẹn gặp lại ♥ ở',ink:4,x:18,z:0,side:3,at:now});
 assert.deepEqual(normalized.jab,packet.jab);
 assert.equal(runner({...packet,x:1555},now+200).jab,undefined);
 assert.equal(runner(packet,now+900).jab,undefined);
 assert.equal(runner(packet,now+4999).vanish,now);
 assert.equal(runner(packet,now+5000).vanish,undefined);
 assert.equal(runner(packet,now-60000).vanish,undefined)
});

function measure(world){
 const id=(x,z)=>x+z*world.n;
 const q=[world.start],dist=new Map([[id(1,1),0]]);
 let edges=0;
 for(const p of q){
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=p.x+dx,z=p.z+dz;
   if(!world.free(x,z))continue;
   edges++;
   if(dist.has(id(x,z)))continue;
   dist.set(id(x,z),dist.get(id(p.x,p.z))+1);
   q.push({x,z})
  }
 }
 assert.equal(dist.size,world.cells.length);
 assert.deepEqual(world.cells.filter(({x,z})=>!x||!z||x===world.n-1||z===world.n-1),[world.gate]);
 return {length:dist.get(id(world.gate.x,world.gate.z)),loops:edges/2-dist.size+1}
}

test('The nine extra solo gardens are fully connected, branch into loops and have long solutions',()=>{
 for(let level=4;level<=12;level++){
  const world=garden('CHIBI',level),m=measure(world);
  assert.ok(m.loops>=25);
  assert.ok(m.length>=67+(level-4)*11);
  assert.deepEqual(garden('CHIBI',level).grid,world.grid)
 }
});

test('Race layouts vary across rooms but preserve the server finish and match on every client',()=>{
 const layouts=new Set();
 for(let i=0;i<250;i++){
  const code='ROOM'+i,world=garden(code,3,true),m=measure(world);
  assert.deepEqual(world.gate,garden(code,3).gate);
  assert.deepEqual(world.grid,garden(code,3,true).grid);
  assert.ok(m.loops>=15&&m.length>=67);
  layouts.add(JSON.stringify(world.grid))
 }
 assert.equal(layouts.size,250)
});

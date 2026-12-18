import {test} from 'node:test';
import assert from 'node:assert/strict';
import {garden,timeCode} from '../public/garden.js';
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

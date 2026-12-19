import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Scene} from '../public/three.module.min.js';
import {studio} from '../public/models.js';
import {animatePet,petAction} from '../public/pets.js';
import {offer,options} from '../public/closet.js';

test('Each companion unlocks by progress, fits the viewer and reacts after scene batching',t=>{
 const now=2000;
 t.mock.method(performance,'now',()=>now);
 const scene=new Scene(),s=studio(),pets=options.find(o=>o.slot===32).list;
 assert.equal(petAction(scene),false);
 const empty=s.petModel(scene,0);
 assert.equal(empty.children.length,0);
 empty.removeFromParent();
 for(let id=1;id<pets.length;id++){
  const {owned,need}=offer({hero:0},32,id);
  assert.equal(owned,false,pets[id]);
  assert.ok(need>0&&offer({hero:0,tasksDone:need},32,id).owned);
  const pet=s.petModel(scene,id);
  s.batch(scene);
  assert.equal(pet.animated,true);
  assert.equal(petAction(pet,'invalid'),false);
  animatePet(scene,now+675);
  const resting=new Box3().setFromObject(pet,true);
  for(const action of ['pet','play']){
   assert.equal(petAction(scene,action),true);
   animatePet(scene,now+675);
   const bounds=new Box3().setFromObject(pet,true);
   assert.ok(!bounds.isEmpty());
   assert.ok(bounds.min.y>=-.355&&bounds.max.y<=.465,pets[id]);
   assert.ok(bounds.min.x>=-.38&&bounds.max.x<=.38,pets[id]);
   scene.traverseVisible(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)));
   assert.ok(!bounds.equals(resting));
   animatePet(scene,now+1500);
   assert.deepEqual(pet.position.toArray(),[0,0,0])
  }
  s.clear(pet);pet.removeFromParent()
 }
 s.dispose(scene)
});

test('Pet evolution follows saved XP for every companion and does not alter old outfit slots',async()=>{
 const {player,petMilestones}=await import('../public/player.js');
 const scene=new Scene(),s=studio();
 for(let stage=0;stage<4;stage++){
  const u=player({xp:petMilestones[stage],look:Array(51).fill(0)});
  assert.equal(u.look[51],stage);
  for(let id=1;id<=7;id++){
   const pet=s.petModel(scene,id,stage);
   pet.animate(.53);
   assert.equal(pet.scale.x,1+.165*stage);
   assert.ok(new Box3().setFromObject(pet,true).max.y<.85);
   s.clear(pet);pet.removeFromParent()
  }
 }
 s.dispose(scene)
});

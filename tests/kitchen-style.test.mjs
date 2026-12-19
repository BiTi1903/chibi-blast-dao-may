import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import {food,hand,animateHand,liquid,spoutOf,radius,height} from '../public/pantry-art.js';
import {rackKeys,rackStock,ingredient,drinks,stock,defaultLayout,counters,startRoom,operate} from '../public/pantry.js';
import {handTabs,handIndices,handCatalog,handAccess,purchaseHand,equipHands,wornHands} from '../public/hand-fashion.js';
import {unlocked,newItems} from '../public/unlocks.js';
import {player} from '../public/player.js';

test('All counters use one stock list. Saved bin positions never introduce duplicates or another shelf’s ingredients',()=>{
 const ids=rackKeys.flatMap((key,i)=>{
  const row=rackStock(i);
  assert.deepEqual(row,Object.keys(stock[i][1]));
  const other=rackStock((i+1)%rackKeys.length);
  const order={[i]:[other[0],row.at(-1),row.at(-1),'unknown']};
  assert.deepEqual(rackStock(i,order),[row.at(-1),...row.slice(0,-1)]);
  assert.deepEqual(rackStock(i,{[i]:'old format'}),row);
  return row
 });
 assert.deepEqual(ids,Object.keys(ingredient));
 assert.equal(new Set(ids).size,59);
 assert.deepEqual(rackStock(-1),[]);
 const layout=defaultLayout();
 for(const key of [...rackKeys,...Object.keys(counters)])assert.ok(layout.includes(key));
 assert.deepEqual(layout.slice(30,33).map(k=>counters[k]),['cake','cup','pizza']);
 assert.deepEqual(operate(startRoom('free'),0,{type:'layout',layout},0),{})
});

test('All 59 ingredients have valid 3D bounds and use the same liquid classification as the simulation',()=>{
 for(const id of Object.keys(ingredient)){
  assert.equal(liquid(id),drinks.includes(id),id);
  const o={kind:'part',parts:[{id,amount:55}]};
  const bounds=new T.Box3().setFromObject(food(o));
  assert.ok(!bounds.isEmpty(),id);
  assert.ok(bounds.max.y>0&&bounds.max.y<=height(o)*1.55,id);
  assert.ok(bounds.max.x<=radius(o)*1.25,id);
  if(liquid(id))assert.ok(bounds.expandByScalar(.004).containsPoint(spoutOf(id)),id)
 }
});

test('An old profile starts with bare hands, a single free glove and no premium effects. Task rewards stay separate from purchases',()=>{
 for(const hero of [0,1]){
  const u=player({hero,coins:0}),catalog=handCatalog(hero);
  assert.equal(catalog.length,handTabs.length);
  assert.deepEqual(wornHands(u),[0,0,0,0,0]);
  assert.deepEqual(catalog.map(group=>group.filter(i=>handAccess(u,i).owned).length),[2,1,1,1,1]);
  assert.ok(equipHands(u,[1,0,0,0,0]));
  const before=unlocked(u);
  u.tasksDone=2;
  assert.ok(newItems(before,unlocked(u)).some(row=>row[2]===catalog[0][2].name));
  assert.ok(equipHands(u,[2,1,1,1,0]));
  u.tasksDone=100;
  assert.equal(equipHands(u,[5,0,0,0,0]),false);
  assert.equal(purchaseHand(u,0,5),false);
  assert.deepEqual(wornHands(u),[2,1,1,1,0]);
  const gold=catalog[0][5].price;
  u.coins=gold*3;
  assert.ok(purchaseHand(u,0,5));assert.equal(purchaseHand(u,0,5),false);
  assert.equal(u.coins,gold*2);
  assert.equal(handAccess(u,catalog[0][4]).owned,false);
  assert.ok(equipHands(u,[5,1,1,1,0]));
  assert.deepEqual(wornHands(player(JSON.parse(JSON.stringify(u)))),[5,1,1,1,0]);
  assert.equal(handAccess(u,handCatalog(1-hero)[0][5]).owned,false)
 }
});

test('Kitchen hand poses stay finite, mirrored and articulated with every accessory',()=>{
 assert.deepEqual(handIndices([6,-1,4,'1',60,7]),[0,0,4,0,0]);
 for(const hero of [0,1]){
  const u=player({hero});
  for(let i=0;i<6;i++){
   const style=handCatalog(hero).map(row=>i%row.length);
   const [left,right]=[-1,1].map(side=>hand(side,u.look,hero,style));
   const idle=new T.Box3().setFromObject(right);
   for(const m of [left,right])animateHand(m,1,1.45);
   const a=new T.Box3().setFromObject(left),b=new T.Box3().setFromObject(right);
   assert.ok(Math.abs(a.max.x+b.min.x)<1e-6);
   assert.notEqual(idle.min.z,b.min.z);
   assert.ok(b.max.z>.1&&b.min.z<-.05)
  }
 }
})

test('Aisles, seats and supplies follow the edited layout. Placed dishes cannot be buried',async()=>{
 const {facing,center}=await import('../public/pantry.js');
 const s=startRoom('serve'),layout=s.layout.slice();
 layout[18]='cold';layout[19]='.';layout[46]='table';layout[45]='seat';
 assert.equal(facing(layout,18).turn,1);
 assert.equal(facing(layout,46).j,45);
 assert.deepEqual(operate(s,0,{type:'layout',layout},0),{});
 operate(s,0,{type:'create',kind:'cake',size:30},0);
 assert.ok(operate(s,0,{type:'place',...center(18)},0).error);
 assert.deepEqual(operate(s,0,{type:'place',...center(30)},0),{});
 layout[30]='.';
 assert.ok(operate(s,0,{type:'layout',layout},0).error)
});
test('Third person keeps the actor in frame even at a wall and never changes heading',async()=>{
 const {kitchenCamera}=await import('../public/kitchen-camera.js');
 for(const x of [-5.36,0,5.36])for(const z of [-4.74,0,4.74])for(const yaw of [0,1,Math.PI,Math.PI*1.5]){
  const at={x,z,yaw},q=kitchenCamera(at,yaw,.43,true);
  assert.ok(Math.abs(q.x)<5.5&&Math.abs(q.z)<4.9&&q.y<4);
  assert.deepEqual(q,kitchenCamera(at,yaw,.43,true));
  const camera=new T.PerspectiveCamera(63,1,.055,26);
  camera.rotation.set(-q.angle,yaw,0,'YXZ');camera.position.set(q.x,q.y,q.z);camera.updateMatrixWorld();
  for(const y of [0,1.7]){
   const pt=new T.Vector3(x,y,z).project(camera);
   assert.ok(Math.abs(pt.y)<1&&Math.abs(pt.z)<1)
  }
  assert.equal(at.yaw,yaw)
 }
});
test('Each topping stays finite and on the cake even at the rim',()=>{
 for(const id of rackStock(5)){
  const bounds=new T.Box3().setFromObject(food({kind:'cake',size:20,parts:[{id,x:.199,z:0,amount:65}]}));
  assert.ok(bounds.min.y>=-.001&&bounds.max.y<.35&&bounds.max.x<=.212,id)
 }
});

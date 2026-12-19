import test from 'node:test';
import assert from 'node:assert/strict';
import {photoBook} from '../public/dish-reward.js';
import {skyline,fighterIcon,blasterIcon,flashSprite} from '../public/arcade-art.js';
import {themes} from '../public/arena-config.js';

test('Both photo rooms work before the first kitchen visit and accept old and new recipes',()=>{
 assert.deepEqual(photoBook({}),[]);
 const rec={name:'Pizza',d:{kind:'pizza',pieces:[]}};
 const notebook=[{kind:'cup',parts:[{id:'jelly'},{id:'milk'}]},{kind:'cake',parts:[]},{kind:'pizza',size:30,parts:[{id:'ham',x:1,z:2}]}];
 const props=photoBook({notebook,book:[rec]});
 assert.equal(props.length,3);
 assert.deepEqual(props[0].d.extras,['jelly']);
 assert.equal(props[1].d.pieces[0].k,'ham');
 assert.deepEqual(props[2],rec)
});

test('Pixel assets use whole texels across all biomes, wearable dyes and weapon options',t=>{
 const doc=globalThis.document;
 t.after(()=>{globalThis.document=doc});
 globalThis.document={createElement(){
  const paints=new Set();
  const context={fillRect(...rect){
   assert.ok(rect.every(Number.isInteger));paints.add(this.fillStyle)
  }};
  return {paints,getContext:()=>context}
 }};
 const biomes=themes.map((theme,i)=>skyline(theme,i));
 assert.ok(biomes.every(canvas=>canvas.width===960&&canvas.paints.size>8));
 const look=[];look[8]=7;look[22]=1;look[28]=1;
 const fighter=fighterIcon({hero:0,look});
 assert.ok(fighter.paints.has('#60ccb3')&&fighter.paints.has('#f36892'));
 assert.equal(flashSprite().width,65);
 const hero={hero:1};
 const bare=blasterIcon(hero,{charm:false,scope:false,muzzle:false,laser:false});
 assert.ok(blasterIcon(hero).paints.size>bare.paints.size)
});

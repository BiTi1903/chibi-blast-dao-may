import {test} from 'node:test';
import assert from 'node:assert/strict';

// Run the same projections and mesh transforms as browsers without WebGL.
// Blank image data replaces only canvas texture painting.
const stub=new Proxy({},{get:(_,key)=>key==='getImageData'?()=>({width:1,height:1,data:new Uint8Array(4)}):()=>stub});
const el={getContext:()=>stub,firstElementChild:{style:{}}};
globalThis.document={querySelector:()=>el,createElement:()=>el};
globalThis.window={addEventListener(){}};
globalThis.Image=class{async decode(){}};
globalThis.Path2D=class{constructor(){return stub}};
const {relativeMove}=await import('../public/play.js');
const {createArena3D,followDistance}=await import('../public/arena3d.js');

test('Turning the camera rotates movement and strafing without changing analog strength',()=>{
 for(const yaw of [0,.52,Math.PI/2,Math.PI,-1.43]){
  const [x,z]=relativeMove(.3,-.4,yaw);
  assert.ok(Math.abs(Math.hypot(x,z)-.5)<1e-9);
  assert.ok(Math.abs(x*Math.cos(yaw)+z*Math.sin(yaw)-.4)<1e-9);
  assert.ok(Math.abs(z*Math.cos(yaw)-x*Math.sin(yaw)-.3)<1e-9)
 }
});

test('The chase camera retracts in front of cover and ignores cover ahead',()=>{
 const p={x:203,y:105},blocks=[[100,80,70,85]];
 const d=followDistance(p,1,0,blocks);
 assert.ok(d>0&&d<1&&p.x-d*28>=182);
 assert.equal(followDistance(p,-1,0,blocks),5)
});

test('3D crosshair and labels track the line of fire in portrait and landscape',()=>{
 const context={
  createImageData(w,h){return {data:new Uint8Array(w*h*4)}},
  putImageData(image){assert.ok(image.data.some(value=>value>0))}
 };
 const canvas={getContext:k=>k==='2d'?context:null};
 const local={id:0,x:98,y:114,hero:0,dir:1,look:[],ammo:13};
 const enemy={id:1,x:437,y:114,hero:1,dir:-1,look:[],ammo:13};
 const game={p:[local,enemy],med:[{x:200,y:120,cd:0}],b:[{from:0,x:320,y:114,dx:460,dy:0}]};
 const scene=createArena3D(canvas,{arena:0,W:1320,H:760,blocks:[[202,155,156,62]],local});
 try{
  for(const [w,h,third] of [[80,140,false],[140,80,true]]){
   const options={w,h,third,angle:0,game,local,dt:.3,now:600,fx:[]};
   const cross=scene.sync(options),label=scene.marker(enemy);
   assert.ok(Math.abs(cross.x-w/2)<1e-8);
   assert.ok(Math.abs(cross.x-label.x)<1e-8);
   assert.ok(label.y>0&&label.y<cross.y&&cross.y<h);
   scene.sync({...options,angle:Math.PI});
   assert.equal(scene.marker(enemy),null)
  }
 }finally{scene.dispose()}
});

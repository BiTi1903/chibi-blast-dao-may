import * as T from './three.js';
import {foods,bases,sauces,flavors,earned,rewardFor,change,sprinkle,dishTitle} from './recipes.js';
import {thumb,renderFood} from './food-art.js';

// Default shelf/table slots in the 3D first-person kitchen.
// Left wall: 12 Pizza ingredient slots (2 shelves x 6).
// Right wall: 12 Drink ingredient slots (2 shelves x 6).
// Front prep island: 6 quick-access table slots (so players can move favorites right onto the table!).
export const DEFAULT_SLOTS=[
 // Left shelf - Pizza (0..11)
 'classic','thin','stuffed','tomato','pesto','white',
 'pepperoni','ham','mushroom','basil','corn','cheese',
 // Right shelf - Drinks (12..23)
 'black','matcha','coffee','peach','orange','berry',
 'pearl','jelly','pudding','cream','oreo','mint',
 // Prep table quick slots (24..29)
 'bacon','cherry','pineapple','browntea','watermelon','berrybits'
];

// Exported pure helper for layout initialization and slot swapping (also unit-tested).
export function ensureKitchenSlots(user){
 if(!Array.isArray(user.kitchenSlots)||user.kitchenSlots.length!==30){
  user.kitchenSlots=[...DEFAULT_SLOTS];
 }
 return user.kitchenSlots;
}

export function swapKitchenSlots(slots, fromIdx, toIdx){
 if(fromIdx<0||toIdx<0||fromIdx>=slots.length||toIdx>=slots.length||fromIdx===toIdx)return false;
 const tmp=slots[fromIdx];
 slots[fromIdx]=slots[toIdx];
 slots[toIdx]=tmp;
 return true;
}

function makeThumbTexture(key){
 const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d');
 g.fillStyle='#fff9eb';g.beginPath();g.roundRect(4,4,120,120,22);g.fill();
 g.strokeStyle='#c98952';g.lineWidth=6;g.stroke();
 if(key==='cheese'){
  g.fillStyle='#ffda47';g.beginPath();g.arc(64,64,38,0,Math.PI*2);g.fill();
  g.fillStyle='#f09c14';g.beginPath();g.arc(52,54,8,0,Math.PI*2);g.arc(76,72,10,0,Math.PI*2);g.arc(74,48,6,0,Math.PI*2);g.fill();
 }else{
  const sub=document.createElement('canvas');sub.width=sub.height=110;
  thumb(sub,key);
  g.drawImage(sub,9,9,110,110);
 }
 const t=new T.CanvasTexture(c);
 t.colorSpace=T.SRGBColorSpace;
 return t;
}

function makeDishTexture(dish){
 const c=document.createElement('canvas');c.width=c.height=512;
 renderFood(c,dish,false);
 const t=new T.CanvasTexture(c);
 t.colorSpace=T.SRGBColorSpace;
 return t;
}

export function createKitchen3D({container,user,getDishes,onUpdateDish,onOpenDetail,onSave,toast,tone,chime}){
 let renderer=null,scene=null,camera=null,raf=0,active=false;
 let yaw=0,pitch=-0.08,pos=new T.Vector3(0,2.15,5.6);
 let keys=new Set(),drag=null,bob=0,prevTime=0;
 let holding=null; // {key} when cooking, or {slotIdx, key} when rearranging
 let rearrangeMode=false;
 let interactables=[]; // {mesh, type:'slot'|'pizzaTable'|'teaTable', idx?, label, pos}
 let focused=null,focusRing=null;
 let slotMeshes=[],pizzaTopMesh=null,teaTopMesh=null,handGroup=null,handCard=null,handMat=null;
 let movePad={x:0,y:0};
 let flyAnims=[],sparkles=[],handReach=0,pizzaBounce=0,teaBounce=0,steamOrbs=[];
 const texCache=new Map();

 function spawnFly(key, fromPos, toPos, onDone){
  const m=new T.Mesh(new T.PlaneGeometry(0.58,0.58), new T.MeshBasicMaterial({map:getTex(key),transparent:true,side:T.DoubleSide}));
  m.position.copy(fromPos);
  scene.add(m);
  flyAnims.push({mesh:m,from:fromPos.clone(),to:toPos.clone(),t:0,dur:0.34,onDone});
 }

 function spawnSparkles(center, col=0xffd84d, count=14){
  const geo=new T.SphereGeometry(0.065,8,8);
  for(let i=0;i<count;i++){
   const mat=new T.MeshBasicMaterial({color:i%2?col:0xffffff,transparent:true,opacity:1});
   const m=new T.Mesh(geo,mat);
   m.position.copy(center);
   const a=Math.random()*Math.PI*2, spd=1.4+Math.random()*2.2;
   scene.add(m);
   sparkles.push({mesh:m,vx:Math.cos(a)*spd,vy:1.8+Math.random()*2.2,vz:Math.sin(a)*spd,life:0.55});
  }
 }

 function handWorldPos(){
  const v=new T.Vector3(0.32,-0.16,-0.65);
  return v.applyMatrix4(camera.matrixWorld);
 }

 function getTex(key){
  if(!texCache.has(key))texCache.set(key,makeThumbTexture(key));
  return texCache.get(key);
 }

 function itemLabel(key){
  if(!key)return 'Ô trống';
  if(key==='cheese')return 'Phô mai kéo sợi';
  return foods[key]||key;
 }

 function slotCoords(i){
  if(i<12){
   // Left shelf wall (x = -6.2)
   const row=Math.floor(i/6), col=i%6;
   return new T.Vector3(-6.15, row===0?2.15:1.15, -3.6+col*1.45);
  }
  if(i<24){
   // Right shelf wall (x = +6.2)
   const j=i-12, row=Math.floor(j/6), col=j%6;
   return new T.Vector3(6.15, row===0?2.15:1.15, -3.6+col*1.45);
  }
  // Front prep table side slots (z = -3.8)
  const k=i-24;
  return new T.Vector3(-3.75+k*1.5, 1.38, -4.15);
 }

 function buildScene(){
  scene=new T.Scene();
  scene.background=new T.Color(0xfff1d6);
  scene.fog=new T.Fog(0xfff1d6, 14, 34);

  camera=new T.PerspectiveCamera(68,(container.clientWidth||innerWidth)/(container.clientHeight||innerHeight),0.1,60);
  scene.add(camera);

  scene.add(new T.HemisphereLight(0xfffdf8, 0xd8a878, 1.25));
  const sun=new T.DirectionalLight(0xfff5e0, 1.15);
  sun.position.set(5, 10, 6);
  scene.add(sun);

  // Cozy checkered floor
  const fc=document.createElement('canvas');fc.width=fc.height=256;
  const fg=fc.getContext('2d');
  fg.fillStyle='#f7dab2';fg.fillRect(0,0,256,256);
  fg.fillStyle='#eac08c';fg.fillRect(0,0,128,128);fg.fillRect(128,128,128,128);
  const fTex=new T.CanvasTexture(fc);fTex.colorSpace=T.SRGBColorSpace;fTex.wrapS=fTex.wrapT=T.RepeatWrapping;fTex.repeat.set(9,9);
  const floor=new T.Mesh(new T.PlaneGeometry(18,18), new T.MeshStandardMaterial({map:fTex,roughness:0.8}));
  floor.rotation.x=-Math.PI/2;scene.add(floor);

  // Walls
  const wallMat=new T.MeshStandardMaterial({color:0xffd8b0,roughness:0.85});
  const backWall=new T.Mesh(new T.BoxGeometry(18,6,0.4), wallMat);backWall.position.set(0,3,-6.2);scene.add(backWall);
  const leftWall=new T.Mesh(new T.BoxGeometry(0.4,6,18), wallMat);leftWall.position.set(-7.1,3,0);scene.add(leftWall);
  const rightWall=new T.Mesh(new T.BoxGeometry(0.4,6,18), wallMat);rightWall.position.set(7.1,3,0);scene.add(rightWall);
  const ceil=new T.Mesh(new T.PlaneGeometry(18,18), new T.MeshStandardMaterial({color:0xfff6e5}));
  ceil.rotation.x=Math.PI/2;ceil.position.y=5.8;scene.add(ceil);

  // Wood shelf racks on left (Pizza) & right (Drinks)
  const woodMat=new T.MeshStandardMaterial({color:0xb56b38,roughness:0.65});
  const darkWood=new T.MeshStandardMaterial({color:0x7d421e,roughness:0.7});
  for(const side of [-1,1]){
   const x=side*6.25;
   for(const y of [0.92, 1.92]){
    const plank=new T.Mesh(new T.BoxGeometry(1.1,0.14,9.6), woodMat);
    plank.position.set(x,y,0.05);scene.add(plank);
   }
   for(const z of [-4.6, 0.05, 4.7]){
    const post=new T.Mesh(new T.BoxGeometry(0.18,2.9,0.18), darkWood);
    post.position.set(x+side*0.42,1.45,z);scene.add(post);
   }
  }

  // Front prep counter (for quick slots 24..29)
  const counterMat=new T.MeshStandardMaterial({color:0xf3d4a8,roughness:0.5});
  const backCounter=new T.Mesh(new T.BoxGeometry(9.6,1.18,1.5), woodMat);
  backCounter.position.set(0,0.59,-4.15);scene.add(backCounter);
  const backTop=new T.Mesh(new T.BoxGeometry(9.8,0.12,1.65), counterMat);
  backTop.position.set(0,1.22,-4.15);scene.add(backTop);

  // Center Cooking Island: Left = Pizza Table, Right = Drink Bar
  const island=new T.Mesh(new T.BoxGeometry(6.8,1.14,2.4), woodMat);
  island.position.set(0,0.57,0.4);scene.add(island);
  const islandTop=new T.Mesh(new T.BoxGeometry(7.0,0.12,2.6), counterMat);
  islandTop.position.set(0,1.18,0.4);scene.add(islandTop);

  // Pizza 3D station on left half of island
  const pizzaBoard=new T.Mesh(new T.CylinderGeometry(1.15,1.15,0.08,32), new T.MeshStandardMaterial({color:0xd8924d,roughness:0.6}));
  pizzaBoard.position.set(-1.65,1.28,0.4);scene.add(pizzaBoard);
  pizzaTopMesh=new T.Mesh(
   new T.PlaneGeometry(2.15,2.15),
   new T.MeshBasicMaterial({map:makeDishTexture(getDishes().pizza),transparent:true})
  );
  pizzaTopMesh.rotation.x=-Math.PI/2;
  pizzaTopMesh.position.set(-1.65,1.335,0.4);
  scene.add(pizzaTopMesh);

  // Drink 3D station on right half of island
  const teaMat=new T.Mesh(new T.CylinderGeometry(0.95,0.95,0.06,32), new T.MeshStandardMaterial({color:0xd9f2ff,roughness:0.35}));
  teaMat.position.set(1.65,1.27,0.4);scene.add(teaMat);
  teaTopMesh=new T.Mesh(
   new T.PlaneGeometry(1.75,1.75),
   new T.MeshBasicMaterial({map:makeDishTexture(getDishes().tea),transparent:true,side:T.DoubleSide})
  );
  teaTopMesh.position.set(1.65,2.15,0.4);
  scene.add(teaTopMesh);

  // First-person hands + held ingredient display attached to camera
  handGroup=new T.Group();
  const handMatSkin=new T.MeshStandardMaterial({color:0xffd8bc,roughness:0.55});
  const leftHand=new T.Mesh(new T.SphereGeometry(0.16,14,12), handMatSkin);
  leftHand.position.set(-0.46,-0.38,-0.68);
  const rightHand=new T.Mesh(new T.SphereGeometry(0.16,14,12), handMatSkin);
  rightHand.position.set(0.46,-0.38,-0.68);
  handMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0});
  handCard=new T.Mesh(new T.PlaneGeometry(0.36,0.36), handMat);
  handCard.position.set(0.32,-0.16,-0.62);
  handCard.visible=false;
  handGroup.add(leftHand,rightHand,handCard);
  camera.add(handGroup);

  // Glowing golden focus ring under aimed shelf/station
  focusRing=new T.Mesh(
   new T.TorusGeometry(0.46,0.045,10,28),
   new T.MeshBasicMaterial({color:0xffcf33,transparent:true,opacity:0.9})
  );
  focusRing.rotation.x=Math.PI/2;
  focusRing.visible=false;
  scene.add(focusRing);

  // Warm hanging pendant lamps above the center cooking island
  const cordMat=new T.MeshBasicMaterial({color:0x4a2c1c});
  const shadeMat=new T.MeshStandardMaterial({color:0xffb84d,roughness:0.35,metalness:0.2});
  const bulbMat=new T.MeshBasicMaterial({color:0xfff9d6});
  for(const lx of [-1.65,1.65]){
   const cord=new T.Mesh(new T.CylinderGeometry(0.02,0.02,1.9,8),cordMat);
   cord.position.set(lx,4.85,0.4);scene.add(cord);
   const shade=new T.Mesh(new T.ConeGeometry(0.48,0.38,18,1,true),shadeMat);
   shade.position.set(lx,3.85,0.4);scene.add(shade);
   const bulb=new T.Mesh(new T.SphereGeometry(0.14,12,10),bulbMat);
   bulb.position.set(lx,3.72,0.4);scene.add(bulb);
  }

  // Gentle rising steam particles above Pizza station
  steamOrbs=[];
  const steamGeo=new T.SphereGeometry(0.11,8,8);
  for(let i=0;i<6;i++){
   const sm=new T.Mesh(steamGeo,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.35}));
   sm.position.set(-1.65+Math.cos(i*1.2)*0.35,1.5+i*0.25,0.4+Math.sin(i*1.2)*0.35);
   scene.add(sm);
   steamOrbs.push({mesh:sm,phase:i*0.9});
  }

  rebuildSlots();
 }

 function rebuildSlots(){
  for(const m of slotMeshes)scene.remove(m);
  slotMeshes=[];
  interactables=[
   {mesh:pizzaTopMesh,type:'pizzaTable',pos:new T.Vector3(-1.65,1.35,0.4)},
   {mesh:teaTopMesh,type:'teaTable',pos:new T.Vector3(1.65,1.8,0.4)}
  ];
  const slots=ensureKitchenSlots(user);
  const bowlGeo=new T.CylinderGeometry(0.36,0.28,0.24,18);
  const bowlMat=new T.MeshStandardMaterial({color:0xfff6e5,roughness:0.4});
  const emptyMat=new T.MeshStandardMaterial({color:0xd8b288,roughness:0.8,transparent:true,opacity:0.45});
  const cardGeo=new T.PlaneGeometry(0.68,0.68);

  for(let i=0;i<slots.length;i++){
   const key=slots[i];
   const p=slotCoords(i);
   const g=new T.Group();
   g.position.copy(p);
   const bowl=new T.Mesh(bowlGeo, key?bowlMat:emptyMat);
   g.add(bowl);
   if(key){
    const card=new T.Mesh(cardGeo, new T.MeshBasicMaterial({map:getTex(key),transparent:true,side:T.DoubleSide}));
    card.position.y=0.48;
    // Face inward toward the center of the room
    if(i<12)card.rotation.y=Math.PI/2;
    else if(i<24)card.rotation.y=-Math.PI/2;
    g.add(card);
   }
   scene.add(g);
   slotMeshes.push(g);
   interactables.push({mesh:g,type:'slot',idx:i,key,pos:p.clone()});
  }
 }

 function refreshDishTextures(){
  if(pizzaTopMesh){
   pizzaTopMesh.material.map?.dispose();
   pizzaTopMesh.material.map=makeDishTexture(getDishes().pizza);
   pizzaTopMesh.material.needsUpdate=true;
  }
  if(teaTopMesh){
   teaTopMesh.material.map?.dispose();
   teaTopMesh.material.map=makeDishTexture(getDishes().tea);
   teaTopMesh.material.needsUpdate=true;
  }
 }

 function updateHandVisual(){
  if(!handCard)return;
  if(holding?.key){
   handCard.visible=true;
   handMat.map=getTex(holding.key);
   handMat.opacity=1;
   handMat.needsUpdate=true;
  }else{
   handCard.visible=false;
  }
  const hudHold=container.querySelector('#fpHold');
  if(hudHold){
   if(rearrangeMode){
    hudHold.textContent=holding?'📦 Đang nhấc khay: '+itemLabel(holding.key)+' (chọn ô kệ/bàn để đặt)':'📦 Chế độ sắp xếp kệ · Nhìn vào khay rồi bấm E / Chạm để nhấc';
   }else{
    hudHold.textContent=holding?'✋ Đang cầm: '+itemLabel(holding.key)+' · Đi tới Bàn chế biến để đặt vào món!':'Đi tới kệ nguyên liệu (Trái: Pizza · Phải: Đồ uống) rồi bấm E / Chạm để lấy';
   }
  }
 }

 function findFocused(){
  const forward=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion);
  let best=null,bestScore=Infinity;
  for(const item of interactables){
   const to=item.pos.clone().sub(camera.position);
   const dist=to.length();
   if(dist>4.8)continue;
   const dir=to.clone().normalize();
   const dot=forward.dot(dir);
   if(dot<0.82)continue;
   const score=(1-dot)*8+dist*0.25;
   if(score<bestScore){bestScore=score;best=item}
  }
  return best;
 }

 function promptFor(target){
  if(!target)return '';
  if(target.type==='slot'){
   const name=itemLabel(target.key);
   if(rearrangeMode){
    return holding?'[E / Chạm] Đặt / Đổi chỗ với: '+name:'[E / Chạm] Nhấc khay: '+name;
   }
   if(!target.key)return 'Ô kệ trống (bật Sắp xếp kệ để đặt khay vào đây)';
   return '[E / Chạm] Lấy '+name;
  }
  if(target.type==='pizzaTable'){
   const title=dishTitle(getDishes().pizza);
   if(holding&&!rearrangeMode)return '[E / Chạm] Đặt '+itemLabel(holding.key)+' lên '+title;
   return '[E / Chạm] Mở bàn Pizza ('+title+') để nướng & lưu ảnh';
  }
  if(target.type==='teaTable'){
   const title=dishTitle(getDishes().tea);
   if(holding&&!rearrangeMode)return '[E / Chạm] Thêm '+itemLabel(holding.key)+' vào '+title;
   return '[E / Chạm] Mở quầy Đồ uống ('+title+') để hoàn thành & lưu ảnh';
  }
  return '';
 }

 function interact(){
  const target=findFocused();
  if(!target){
   if(holding){holding=null;updateHandVisual();toast('Đã bỏ nguyên liệu trên tay xuống.')}
   return;
  }
  const slots=ensureKitchenSlots(user);
  if(target.type==='slot'){
   if(rearrangeMode){
    if(!holding){
     if(!target.key){toast('Ô này đang trống, hãy chọn một khay nguyên liệu để nhấc.');return}
     holding={slotIdx:target.idx,key:target.key};
     tone(520,.08,760,.03);
     updateHandVisual();
     return;
    }
    if(holding.slotIdx===target.idx){
     holding=null;updateHandVisual();return;
    }
    swapKitchenSlots(slots,holding.slotIdx,target.idx);
    onSave();
    const movedKey=holding.key;
    holding=null;
    rebuildSlots();
    updateHandVisual();
    handReach=1;
    spawnSparkles(target.pos.clone().add(new T.Vector3(0,0.25,0)),0x66e8ff,12);
    if(movedKey)spawnFly(movedKey,handWorldPos(),target.pos.clone().add(new T.Vector3(0,0.45,0)));
    chime();
    toast('Đã sắp xếp lại vị trí nguyên liệu trên kệ!');
    return;
   }
   // Normal mode: pick up ingredient from shelf/table with 3D fly-to-hand arc!
   if(!target.key)return;
   const rw=rewardFor(target.key);
   if(rw&&!earned(rw,user)){toast('Cần: '+rw.label+' để mở '+itemLabel(target.key)+'!');return}
   const pickedKey=target.key;
   holding={key:pickedKey};
   handReach=1;
   tone(620,.09,880,.03);
   spawnFly(pickedKey,target.pos.clone().add(new T.Vector3(0,0.45,0)),handWorldPos(),()=>updateHandVisual());
   spawnSparkles(target.pos.clone().add(new T.Vector3(0,0.3,0)),0xffe066,8);
   updateHandVisual();
   toast('Đã lấy '+itemLabel(pickedKey)+' trên tay! Đi tới bàn ở giữa để đặt vào món.');
   return;
  }

  if(target.type==='pizzaTable'){
   if(!holding||rearrangeMode){onOpenDetail('pizza');return}
   const p=getDishes().pizza;
   const k=holding.key;
   const dropAt=new T.Vector3(-1.65,1.42,0.4);
   const finishPizza=msg=>{
    holding=null;handReach=1;updateHandVisual();
    spawnFly(k,handWorldPos(),dropAt,()=>{
     onUpdateDish('pizza');refreshDishTextures();pizzaBounce=1;
     spawnSparkles(dropAt,0xffb733,16);chime();toast(msg);
    });
   };
   if(k==='cheese'){
    p.cheese=Math.min(100,(p.cheese||0)+25);
    finishPizza('Đã rắc thêm phô mai ('+p.cheese+'%) lên Pizza!');return;
   }
   if(bases.includes(k)||sauces.includes(k)){
    change(p,k,user);
    finishPizza('Đã đổi '+itemLabel(k)+' cho Pizza!');return;
   }
   if(!flavors.includes(k)){
    sprinkle(p,k);
    finishPizza('Đã rải '+itemLabel(k)+' lên Pizza!');return;
   }
   toast(itemLabel(k)+' là nguyên liệu đồ uống! Hãy mang sang Quầy Đồ uống bên phải nhé.');
   return;
  }

  if(target.type==='teaTable'){
   if(!holding||rearrangeMode){onOpenDetail('tea');return}
   const t=getDishes().tea;
   const k=holding.key;
   const dropAt=new T.Vector3(1.65,1.95,0.4);
   const finishTea=msg=>{
    holding=null;handReach=1;updateHandVisual();
    spawnFly(k,handWorldPos(),dropAt,()=>{
     onUpdateDish('tea');refreshDishTextures();teaBounce=1;
     spawnSparkles(dropAt,0x66e8ff,16);chime();toast(msg);
    });
   };
   if(flavors.includes(k)){
    change(t,k,user);
    finishTea('Đã rót '+itemLabel(k)+' vào ly!');return;
   }
   if(change(t,k,user)){
    t.amount[k]=Math.min(3,(t.amount[k]||0)+1);
    finishTea('Đã thêm '+itemLabel(k)+' vào ly đồ uống!');return;
   }
   toast(itemLabel(k)+' dùng cho Pizza! Hãy mang sang Bàn Pizza bên trái nhé.');
  }
 }

 function frame(now){
  if(!active)return;
  raf=requestAnimationFrame(frame);
  const dt=Math.min(0.05,(now-(prevTime||now))/1000);prevTime=now;
  const speed=4.4;
  let mx=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+movePad.x;
  let mz=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+movePad.y;
  const len=Math.hypot(mx,mz);
  if(len>0.05){
   mx/=Math.max(1,len);mz/=Math.max(1,len);
   const sin=Math.sin(yaw),cos=Math.cos(yaw);
   const dx=(mx*cos+mz*sin)*speed*dt;
   const dz=(-mx*sin+mz*cos)*speed*dt;
   const nx=Math.max(-5.1,Math.min(5.1,pos.x+dx));
   const nz=Math.max(-2.7,Math.min(6.4,pos.z+dz));
   const hitIsland=Math.abs(nx)<3.85&&nz>-1.1&&nz<1.95;
   if(!hitIsland){pos.x=nx;pos.z=nz}
   else if(!(Math.abs(nx)<3.85&&pos.z>-1.1&&pos.z<1.95))pos.x=nx;
   else if(!(Math.abs(pos.x)<3.85&&nz>-1.1&&nz<1.95))pos.z=nz;
   bob+=dt*9;
  }

  camera.position.set(pos.x,2.15+(len>0.05?Math.sin(bob)*0.06:0),pos.z);
  camera.rotation.order='YXZ';
  camera.rotation.y=yaw;
  camera.rotation.x=pitch;

  // Keep tea billboard facing camera + smooth spring bounce on ingredient add
  if(pizzaBounce>0){
   pizzaBounce=Math.max(0,pizzaBounce-dt*3.2);
   const sc=1+Math.sin(pizzaBounce*Math.PI)*0.14;
   if(pizzaTopMesh)pizzaTopMesh.scale.set(sc,sc,1);
  }
  if(teaBounce>0){
   teaBounce=Math.max(0,teaBounce-dt*3.2);
   const sc=1+Math.sin(teaBounce*Math.PI)*0.16;
   if(teaTopMesh)teaTopMesh.scale.set(sc,sc,1);
  }
  if(teaTopMesh)teaTopMesh.lookAt(camera.position.x,teaTopMesh.position.y,camera.position.z);

  // Smooth hand sway + reach animation
  if(handReach>0)handReach=Math.max(0,handReach-dt*4.2);
  if(handGroup){
   handGroup.position.y=len>0.05?Math.sin(bob)*0.022:Math.sin(now*0.0024)*0.008;
   handGroup.position.z=-Math.sin(handReach*Math.PI)*0.16;
  }

  // Update focus highlight ring & gentle floating animation on shelf items
  focused=findFocused();
  for(let i=0;i<slotMeshes.length;i++){
   const g=slotMeshes[i];
   const isFocused=focused?.type==='slot'&&focused.idx===i;
   const targetScale=isFocused?1.16:1;
   g.scale.lerp(new T.Vector3(targetScale,targetScale,targetScale),0.18);
   const card=g.children[1];
   if(card)card.position.y=0.48+Math.sin(now*0.003+i*0.6)*0.04+(isFocused?0.1:0);
  }
  if(focusRing){
   if(focused){
    focusRing.visible=true;
    focusRing.position.set(focused.pos.x,focused.pos.y+(focused.type==='slot'?-0.1:0.02),focused.pos.z);
    const s=focused.type==='slot'?1:2.25;
    focusRing.scale.setScalar(s*(1+Math.sin(now*0.008)*0.06));
   }else focusRing.visible=false;
  }

  // Update parabolic 3D flying items
  for(let i=flyAnims.length-1;i>=0;i--){
   const a=flyAnims[i];
   a.t+=dt;
   const u=Math.min(1,a.t/a.dur);
   const ease=1-Math.pow(1-u,3);
   a.mesh.position.lerpVectors(a.from,a.to,ease);
   a.mesh.position.y+=Math.sin(u*Math.PI)*0.85;
   a.mesh.lookAt(camera.position);
   a.mesh.scale.setScalar(1-u*0.25);
   if(u>=1){
    scene.remove(a.mesh);a.mesh.geometry.dispose();a.mesh.material.dispose();
    flyAnims.splice(i,1);
    a.onDone?.();
   }
  }

  // Update 3D sparkle burst particles
  for(let i=sparkles.length-1;i>=0;i--){
   const sp=sparkles[i];
   sp.life-=dt;
   sp.vy-=5.2*dt;
   sp.mesh.position.x+=sp.vx*dt;
   sp.mesh.position.y+=sp.vy*dt;
   sp.mesh.position.z+=sp.vz*dt;
   sp.mesh.material.opacity=Math.max(0,sp.life/0.55);
   sp.mesh.scale.setScalar(Math.max(0.01,sp.life/0.55));
   if(sp.life<=0){scene.remove(sp.mesh);sp.mesh.material.dispose();sparkles.splice(i,1)}
  }

  // Gentle rising steam above Pizza table
  for(const st of steamOrbs){
   st.phase=(st.phase+dt*0.65)%1;
   st.mesh.position.y=1.45+st.phase*1.15;
   st.mesh.material.opacity=Math.sin(st.phase*Math.PI)*0.26;
   st.mesh.scale.setScalar(0.6+st.phase*0.8);
  }

  const pr=container.querySelector('#fpPrompt');
  const txt=promptFor(focused);
  if(pr&&pr.textContent!==txt){
   pr.textContent=txt;
   pr.hidden=!txt;
  }

  const w=container.clientWidth||innerWidth,h=container.clientHeight||innerHeight;
  const dpr=Math.min(1.6,window.devicePixelRatio||1);
  if(renderer.domElement.width!==Math.round(w*dpr)||renderer.domElement.height!==Math.round(h*dpr)){
   renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
   camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  renderer.render(scene,camera);
 }

 function mount(){
  if(active)return;
  if(!window.WebGLRenderingContext){toast('Thiết bị không hỗ trợ 3D WebGL.');return}
  active=true;holding=null;rearrangeMode=false;
  pos.set(0,2.15,5.2);yaw=0;pitch=-0.08;
  container.hidden=false;
  container.innerHTML=
   '<div id="fpCanvasWrap"></div>'+
   '<div id="fpCrosshair" aria-hidden="true">+</div>'+
   '<div id="fpPrompt" hidden></div>'+
   '<div id="fpHudTop">'+
    '<div id="fpHold"></div>'+
    '<div class="fpBtns">'+
     '<button data-fp="rearrange" id="fpRearrange" class="light">📦 Sắp xếp kệ</button>'+
     '<button data-fp="resetSlots" id="fpResetSlots" class="light" hidden>↺ Xếp mặc định</button>'+
     '<button data-fp="openPizza" class="yellow">🍕 Bàn Pizza</button>'+
     '<button data-fp="openTea" class="yellow">🧋 Quầy Đồ uống</button>'+
    '</div>'+
   '</div>'+
   '<div id="fpPad">'+
    '<button data-move="0,-1" aria-label="Tiến">▲</button>'+
    '<div><button data-move="-1,0" aria-label="Trái">◀</button><button data-fp="interact" class="yellow">✋ Lấy / Đặt (E)</button><button data-move="1,0" aria-label="Phải">▶</button></div>'+
    '<button data-move="0,1" aria-label="Lùi">▼</button>'+
   '</div>';

  renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none';
  container.querySelector('#fpCanvasWrap').append(renderer.domElement);
  buildScene();
  updateHandVisual();

  const wrap=container.querySelector('#fpCanvasWrap');
  wrap.addEventListener('pointerdown',e=>{
   drag={x:e.clientX,y:e.clientY,moved:false};
   wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointermove',e=>{
   if(!drag)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.abs(dx)>4||Math.abs(dy)>4)drag.moved=true;
   drag.x=e.clientX;drag.y=e.clientY;
   yaw-=dx*0.0055;
   pitch=Math.max(-0.55,Math.min(0.45,pitch-dy*0.0045));
  });
  wrap.addEventListener('pointerup',()=>{
   if(drag&&!drag.moved)interact();
   drag=null;
  });
  wrap.addEventListener('lostpointercapture',()=>{drag=null});

  container.addEventListener('click',onHudClick);
  container.addEventListener('pointerdown',onPadDown);
  container.addEventListener('pointerup',onPadUp);
  container.addEventListener('pointercancel',onPadUp);
  window.addEventListener('keydown',onKeyDown);
  window.addEventListener('keyup',onKeyUp);

  prevTime=performance.now();
  raf=requestAnimationFrame(frame);
 }

 function onHudClick(e){
  const b=e.target.closest('[data-fp]');if(!b)return;
  const a=b.dataset.fp;
  if(a==='interact'){interact();return}
  if(a==='openPizza'){onOpenDetail('pizza');return}
  if(a==='openTea'){onOpenDetail('tea');return}
  if(a==='rearrange'){
   rearrangeMode=!rearrangeMode;holding=null;
   b.classList.toggle('on',rearrangeMode);
   b.textContent=rearrangeMode?'✅ Xong sắp xếp':'📦 Sắp xếp kệ';
   const rs=container.querySelector('#fpResetSlots');if(rs)rs.hidden=!rearrangeMode;
   updateHandVisual();tone();
   return;
  }
  if(a==='resetSlots'){
   user.kitchenSlots=[...DEFAULT_SLOTS];
   onSave();holding=null;rebuildSlots();updateHandVisual();chime();
   toast('Đã khôi phục vị trí kệ nguyên liệu mặc định!');
  }
 }

 function onPadDown(e){
  const b=e.target.closest('[data-move]');if(!b)return;
  const [x,y]=b.dataset.move.split(',').map(Number);
  movePad={x,y};
 }
 function onPadUp(){movePad={x:0,y:0}}
 function onKeyDown(e){
  if(!active||document.querySelector('dialog')?.open||e.target.tagName==='INPUT')return;
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
   keys.add(e.code);
  }
  if(e.code==='KeyE'&&!e.repeat){e.preventDefault();interact()}
 }
 function onKeyUp(e){keys.delete(e.code)}

 function unmount(){
  if(!active)return;
  active=false;cancelAnimationFrame(raf);
  keys.clear();movePad={x:0,y:0};drag=null;holding=null;rearrangeMode=false;
  container.removeEventListener('click',onHudClick);
  container.removeEventListener('pointerdown',onPadDown);
  container.removeEventListener('pointerup',onPadUp);
  container.removeEventListener('pointercancel',onPadUp);
  window.removeEventListener('keydown',onKeyDown);
  window.removeEventListener('keyup',onKeyUp);
  renderer?.dispose();renderer=null;scene=null;
  container.hidden=true;container.replaceChildren();
 }

 return {mount,unmount,refreshDishTextures,isActive:()=>active};
}

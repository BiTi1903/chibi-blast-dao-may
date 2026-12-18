import * as T from './three.js';

// Real-time 3D First-Person Arena synced to the 2D physics simulation (W=1280, H=720).
const SCALE = 1 / 28; // 1280px -> ~45.7 world units
const HERO_COLS = ['#ff5f90', '#3d95ff', '#a869ff', '#25c294'];
const ARENA_THEMES = [
 {sky:0x7fd4ff, fog:0xa8e2ff, floorA:'#7fd668', floorB:'#6dc758', wall:'#c79b6b', top:'#f7dfb5', rim:'#5c8b43'},
 {sky:0x74d8ff, fog:0xbbeeff, floorA:'#f8e09e', floorB:'#efd187', wall:'#3ba8c9', top:'#89e2f5', rim:'#d9a857'},
 {sky:0x9c8de8, fog:0xc9bef7, floorA:'#a7a2c2', floorB:'#9690b3', wall:'#6a5c8a', top:'#c7bce0', rim:'#51466d'},
 {sky:0x86d5ff, fog:0xcceeff, floorA:'#fff7e8', floorB:'#f1e8ff', wall:'#8c72d1', top:'#ffd369', rim:'#6b52b0'}
];

export function createArena3D(){
 let renderer=null, scene=null, camera=null, gunGroup=null;
 let container=null, active=false, currentArena=-1;
 let playersMap=new Map(), bulletsPool=[], medMeshes=[], worldGroup=null;
 let recoil=0, walkPhase=0;

 function ensureMount(){
  const battle=document.getElementById('battle');
  if(!battle)return false;
  if(!container){
   container=document.createElement('div');
   container.id='arena3d';
   container.style.cssText='position:absolute;inset:0;z-index:2;pointer-events:none;display:none';
   battle.insertBefore(container, document.getElementById('fpvScope'));
  }
  if(!renderer){
   if(!window.WebGLRenderingContext)return false;
   renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
   renderer.shadowMap.enabled=true;
   renderer.shadowMap.type=T.PCFSoftShadowMap;
   renderer.domElement.style.cssText='width:100%;height:100%;display:block';
   container.append(renderer.domElement);
  }
  return true;
 }

 function makeFloorTexture(colA, colB){
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d');
  g.fillStyle=colA;g.fillRect(0,0,256,256);
  g.fillStyle=colB;g.fillRect(0,0,128,128);g.fillRect(128,128,128,128);
  g.strokeStyle='rgba(255,255,255,0.22)';g.lineWidth=4;
  g.strokeRect(2,2,124,124);g.strokeRect(130,130,124,124);
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(16,9);
  return t;
 }

 function buildWorld(arenaIndex, blocks, W, H){
  if(scene)scene.clear();
  playersMap.clear();bulletsPool=[];medMeshes=[];
  const theme=ARENA_THEMES[arenaIndex]||ARENA_THEMES[3];
  scene=new T.Scene();
  scene.background=new T.Color(theme.sky);
  scene.fog=new T.Fog(theme.fog, 22, 72);

  camera=new T.PerspectiveCamera(68, (container.clientWidth||innerWidth)/(container.clientHeight||innerHeight), 0.1, 140);
  scene.add(camera);

  // Realistic sunlit sky lighting
  scene.add(new T.HemisphereLight(0xfffdf5, 0x7688a8, 1.15));
  const sun=new T.DirectionalLight(0xfff4dd, 1.35);
  sun.position.set(22, 34, 18);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near=2;sun.shadow.camera.far=95;
  sun.shadow.camera.left=-32;sun.shadow.camera.right=32;
  sun.shadow.camera.top=32;sun.shadow.camera.bottom=-32;
  scene.add(sun);

  worldGroup=new T.Group();
  scene.add(worldGroup);

  const fw=W*SCALE, fh=H*SCALE;
  const floorMat=new T.MeshStandardMaterial({map:makeFloorTexture(theme.floorA, theme.floorB), roughness:0.78, metalness:0.05});
  const floor=new T.Mesh(new T.PlaneGeometry(fw+4, fh+4), floorMat);
  floor.rotation.x=-Math.PI/2;floor.position.set(fw/2, 0, fh/2);floor.receiveShadow=true;
  worldGroup.add(floor);

  // Outer perimeter walls
  const wallMat=new T.MeshStandardMaterial({color:theme.rim, roughness:0.65});
  const walls=[
   [fw+1, 2.6, 1, fw/2, 1.3, -0.5],
   [fw+1, 2.6, 1, fw/2, 1.3, fh+0.5],
   [1, 2.6, fh+1, -0.5, 1.3, fh/2],
   [1, 2.6, fh+1, fw+0.5, 1.3, fh/2]
  ];
  for(const [w,h,d,x,y,z] of walls){
   const m=new T.Mesh(new T.BoxGeometry(w,h,d), wallMat);
   m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;
   worldGroup.add(m);
  }

  // 3D obstacles from arena blocks
  const obsMat=new T.MeshStandardMaterial({color:theme.wall, roughness:0.55, metalness:0.08});
  const capMat=new T.MeshStandardMaterial({color:theme.top, roughness:0.45, metalness:0.1});
  for(const [bx,by,bw,bh] of blocks){
   const w=bw*SCALE, d=bh*SCALE, h=2.55;
   const cx=(bx+bw/2)*SCALE, cz=(by+bh/2)*SCALE;
   const body=new T.Mesh(new T.BoxGeometry(w, h, d), obsMat);
   body.position.set(cx, h/2, cz);body.castShadow=true;body.receiveShadow=true;
   worldGroup.add(body);
   const cap=new T.Mesh(new T.BoxGeometry(w+0.14, 0.24, d+0.14), capMat);
   cap.position.set(cx, h+0.12, cz);cap.castShadow=true;
   worldGroup.add(cap);
  }

  // Floating 3D sky clouds for depth & realism
  const cloudMat=new T.MeshLambertMaterial({color:0xffffff});
  for(let i=0;i<14;i++){
   const cg=new T.Group();
   const r=1.8+(i%3)*0.7;
   for(let j=-1;j<=1;j++){
    const b=new T.Mesh(new T.SphereGeometry(r*(j===0?1:0.74), 12, 10), cloudMat);
    b.position.set(j*r*0.95, j===0?0.3:0, 0);
    cg.add(b);
   }
   cg.position.set((i*17)%65 - 10, 14+(i%4)*2.5, (i*23)%50 - 12);
   worldGroup.add(cg);
  }

  // First-person 3D blaster viewmodel attached to camera
  gunGroup=new T.Group();
  const barrel=new T.Mesh(new T.CylinderGeometry(0.08, 0.11, 0.85, 16), new T.MeshStandardMaterial({color:0x4b7ef0, roughness:0.3, metalness:0.45}));
  barrel.rotation.x=Math.PI/2;barrel.position.set(0, 0, -0.35);
  const muzzle=new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.14, 16), new T.MeshStandardMaterial({color:0xffcf33, emissive:0x664400, roughness:0.25, metalness:0.6}));
  muzzle.rotation.x=Math.PI/2;muzzle.position.set(0, 0, -0.78);
  const grip=new T.Mesh(new T.BoxGeometry(0.16, 0.28, 0.26), new T.MeshStandardMaterial({color:0x2e2354, roughness:0.6}));
  grip.position.set(0, -0.18, -0.05);
  const core=new T.Mesh(new T.SphereGeometry(0.11, 14, 12), new T.MeshStandardMaterial({color:0x5ef2ff, emissive:0x1a99cc, roughness:0.2}));
  core.position.set(0, 0.08, -0.22);
  gunGroup.add(barrel, muzzle, grip, core);
  gunGroup.position.set(0.46, -0.36, -0.75);
  camera.add(gunGroup);

  currentArena=arenaIndex;
 }

 function makeChibiMesh(hero){
  const col=HERO_COLS[hero%4];
  const g=new T.Group();
  const bodyMat=new T.MeshStandardMaterial({color:col, roughness:0.45});
  const skinMat=new T.MeshStandardMaterial({color:0xffe2c8, roughness:0.5});
  const darkMat=new T.MeshStandardMaterial({color:0x362044, roughness:0.5});
  // Legs
  const leftLeg=new T.Mesh(new T.CapsuleGeometry(0.16, 0.34, 6, 10), darkMat);
  leftLeg.position.set(-0.22, 0.34, 0);leftLeg.castShadow=true;
  const rightLeg=leftLeg.clone();rightLeg.position.x=0.22;
  // Torso
  const torso=new T.Mesh(new T.CylinderGeometry(0.42, 0.52, 0.86, 16), bodyMat);
  torso.position.y=0.96;torso.castShadow=true;
  // Arms
  const leftArm=new T.Mesh(new T.CapsuleGeometry(0.13, 0.36, 6, 10), bodyMat);
  leftArm.position.set(-0.56, 1.0, 0);leftArm.rotation.z=0.35;leftArm.castShadow=true;
  const rightArm=leftArm.clone();rightArm.position.x=0.56;rightArm.rotation.z=-0.35;
  // Big cute chibi head
  const head=new T.Mesh(new T.SphereGeometry(0.68, 22, 16), skinMat);
  head.position.y=1.96;head.castShadow=true;
  const hair=new T.Mesh(new T.SphereGeometry(0.73, 22, 14, 0, Math.PI*2, 0, Math.PI*0.62), bodyMat);
  hair.position.set(0, 2.04, -0.05);hair.castShadow=true;
  // Cute eyes on front (+Z)
  for(const sx of [-0.24, 0.24]){
   const eye=new T.Mesh(new T.SphereGeometry(0.11, 10, 10), darkMat);
   eye.position.set(sx, 1.94, 0.6);
   const glint=new T.Mesh(new T.SphereGeometry(0.04, 8, 8), new T.MeshBasicMaterial({color:0xffffff}));
   glint.position.set(sx-0.03, 1.98, 0.69);
   g.add(eye, glint);
  }
  // Floating HP bar
  const hpBg=new T.Mesh(new T.PlaneGeometry(1.2, 0.14), new T.MeshBasicMaterial({color:0x2b1a3d, side:T.DoubleSide}));
  hpBg.position.y=2.95;
  const hpFill=new T.Mesh(new T.PlaneGeometry(1.14, 0.1), new T.MeshBasicMaterial({color:0x4ce07a, side:T.DoubleSide}));
  hpFill.position.set(0, 2.95, 0.01);
  g.add(leftLeg, rightLeg, torso, leftArm, rightArm, head, hair, hpBg, hpFill);
  g.userData={leftLeg, rightLeg, leftArm, rightArm, hpBg, hpFill, lastX:0, lastZ:0};
  return g;
 }

 function sync({show, arena, blocks, W, H, game, local, aimAngle, dt, now, fired}){
  if(!show){
   if(active){active=false;if(container)container.style.display='none'}
   return;
  }
  if(!ensureMount())return;
  if(!active){
   active=true;container.style.display='block';
  }
  if(currentArena!==arena||!scene)buildWorld(arena, blocks, W, H);

  const w=container.clientWidth||innerWidth, h=container.clientHeight||innerHeight;
  const dpr=Math.min(1.6, window.devicePixelRatio||1);
  if(renderer.domElement.width!==Math.round(w*dpr)||renderer.domElement.height!==Math.round(h*dpr)){
   renderer.setPixelRatio(dpr);renderer.setSize(w, h, false);
   camera.aspect=w/h;camera.updateProjectionMatrix();
  }

  // Sync first-person camera position & look direction
  const cx=local.x*SCALE, cz=local.y*SCALE;
  const speed=Math.hypot(local.vx||0, local.vy||0);
  if(speed>10)walkPhase+=dt*10;
  const bob=speed>10?Math.sin(walkPhase)*0.07:0;
  camera.position.set(cx, 2.05+bob, cz);
  const lx=cx+Math.cos(aimAngle)*10, lz=cz+Math.sin(aimAngle)*10;
  camera.lookAt(lx, 1.92+bob*0.4, lz);

  // Blaster recoil & walk sway
  if(fired)recoil=0.22;
  recoil=Math.max(0, recoil-dt*1.5);
  if(gunGroup){
   gunGroup.position.set(0.46+Math.cos(walkPhase*0.5)*0.02, -0.36+Math.abs(Math.sin(walkPhase*0.5))*0.02, -0.75+recoil);
   gunGroup.rotation.x=recoil*0.7;
  }

  // Sync opponents as animated 3D chibi models
  const seen=new Set();
  for(const p of game.p){
   if(p===local)continue;
   seen.add(p.id);
   let mesh=playersMap.get(p.id);
   if(!mesh){
    mesh=makeChibiMesh(p.hero);
    scene.add(mesh);playersMap.set(p.id, mesh);
   }
   mesh.visible=!p.dead;
   if(p.dead)continue;
   const px=p.x*SCALE, pz=p.y*SCALE;
   const moved=Math.hypot(px-mesh.userData.lastX, pz-mesh.userData.lastZ);
   mesh.userData.lastX=px;mesh.userData.lastZ=pz;
   mesh.position.set(px, 0, pz);
   mesh.rotation.y=Math.atan2(cx-px, cz-pz);
   const swing=moved>0.01?Math.sin(now*0.016)*0.55:0;
   mesh.userData.leftLeg.rotation.x=swing;
   mesh.userData.rightLeg.rotation.x=-swing;
   mesh.userData.leftArm.rotation.x=-swing*0.7;
   mesh.userData.rightArm.rotation.x=swing*0.7;
   const hpPct=Math.max(0.01, (p.health??p.hp??100)/100);
   mesh.userData.hpFill.scale.x=hpPct;
   mesh.userData.hpFill.material.color.setHex(hpPct>0.5?0x4ce07a:hpPct>0.25?0xffc93c:0xff4d6d);
  }
  for(const [id,m] of playersMap){
   if(!seen.has(id)){scene.remove(m);playersMap.delete(id)}
  }

  // Sync rotating 3D medkits
  while(medMeshes.length<game.med.length){
   const mg=new T.Group();
   const box=new T.Mesh(new T.BoxGeometry(0.9, 0.72, 0.9), new T.MeshStandardMaterial({color:0x24c496, roughness:0.35}));
   const c1=new T.Mesh(new T.BoxGeometry(0.54, 0.16, 0.94), new T.MeshBasicMaterial({color:0xffffff}));
   const c2=new T.Mesh(new T.BoxGeometry(0.16, 0.54, 0.94), new T.MeshBasicMaterial({color:0xffffff}));
   mg.add(box, c1, c2);scene.add(mg);medMeshes.push(mg);
  }
  game.med.forEach((m,i)=>{
   const mesh=medMeshes[i];
   mesh.visible=m.cd<=0;
   if(mesh.visible){
    mesh.position.set(m.x*SCALE, 0.65+Math.sin(now*0.004+i)*0.15, m.y*SCALE);
    mesh.rotation.y=now*0.002+i;
   }
  });

  // Sync 3D projectiles
  while(bulletsPool.length<game.b.length){
   const b=new T.Mesh(new T.SphereGeometry(0.2, 10, 8), new T.MeshBasicMaterial({color:0xffe44d}));
   scene.add(b);bulletsPool.push(b);
  }
  for(let i=0;i<bulletsPool.length;i++){
   const bm=bulletsPool[i], b=game.b[i];
   if(!b){bm.visible=false;continue}
   bm.visible=true;
   bm.position.set(b.x*SCALE, 1.55, b.y*SCALE);
   bm.material.color.set(b.col||'#ffe44d');
  }

  renderer.render(scene, camera);
 }

 function dispose(){
  active=false;
  if(container)container.style.display='none';
  currentArena=-1;
 }

 return {sync, dispose};
}

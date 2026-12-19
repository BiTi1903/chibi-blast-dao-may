import {createHash} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const asset=path=>readFileSync(new URL('../public'+path,import.meta.url));
test('Anh 3 launches standalone at the game root with valid iPhone and Android icons',()=>{
 const app=JSON.parse(asset('/manifest.webmanifest'));
 assert.equal(app.start_url,'/');
 assert.equal(app.display,'standalone');
 assert.ok(app.icons.some(i=>i.sizes==='512x512'&&i.purpose==='maskable'));
 for(const i of [...app.icons,{src:'/app/anh3-180.png',sizes:'180x180'}]){
  const data=asset(i.src);
  assert.equal(data.subarray(1,4).toString(),'PNG');
  assert.equal(data.readUInt32BE(16)+'x'+data.readUInt32BE(20),i.sizes)
 }
 assert.match(asset('/index.html').toString(),/apple-touch-icon[^>]*anh3-180.png/)
});
test('Android distributes the signed Pixel APK, bundled game and parameterized host',()=>{
 const apk=asset('/anh-3.apk');
 assert.equal(apk.readUInt32LE(0),0x04034b50);
 for(const part of ['AndroidManifest.xml','classes.dex','APK Sig Block 42','assets/index.html','assets/pixel.js','assets/duels.js','assets/collection.js','assets/quick-cook.js'])assert.ok(apk.includes(part));
 assert.equal(apk.includes('assets/check-local.html'),false);
 assert.match(readFileSync('android/src/vn/game3anhem/anh3/GameActivity.java','utf8'),/shouldInterceptRequest/);
 assert.match(readFileSync('android/build.sh','utf8'),/ANH3_HOST/);
 assert.match(asset('/mobile.js').toString(),/method:'HEAD'/);
 assert.match(asset('/_headers').toString(),/Content-Type: application\/vnd.android.package-archive/)
});
test('Offline fallback handles redirects and leaves account and room requests alone',async()=>{
 const handlers={},origin='https://game3anhem.example';
 runInNewContext(asset('/sw.js').toString(),{
  URL,Response,location:{origin},self:{addEventListener:(k,v)=>{handlers[k]=v}},
  caches:{match:async()=>({redirected:true,text:async()=>asset('/app/offline.html').toString()})},
  fetch:async()=>{throw new Error('offline')}
 });
 function send(path,method='GET'){
  let outgoing;
  handlers.fetch({request:{method,url:new URL(path,origin).href,mode:'navigate'},respondWith:p=>outgoing=p});
  return outgoing
 }
 for(const path of ['/api/profile','/api/room','/main.js','/anh-3.apk','https://example.com/']){
  assert.equal(send(path),undefined);assert.equal(send(path,'POST'),undefined)
 }
 const offline=await send('/?phong=ABC123');
 assert.equal(offline.redirected,false);
 assert.match(await offline.text(),/Thử lại/)
});

test('3 Anh Em exposes an absolute JPG for social previews and a matching app download',()=>{
 const page=asset('/index.html').toString();
 const home='https://biti1903.github.io/game-3-anh-em/';
 const tags=Object.fromEntries([...page.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)"/g)].map(([,key,value])=>[key,value]));
 assert.equal(tags['og:url'],home);
 assert.equal(tags['og:title'],'3 Anh Em');
 assert.equal(tags['og:image'],home+'art/3-anh-em.jpg?v=chibi2');
 assert.equal(tags['og:image:secure_url'],tags['og:image']);
 assert.equal(tags['og:image:type'],'image/jpeg');
 assert.equal(tags['twitter:card'],'summary_large_image');
 assert.equal(tags['twitter:image'],tags['og:image']);
 const jpg=asset('/art/3-anh-em.jpg');
 assert.equal(jpg.readUInt16BE(0),0xffd8);
 const frame=jpg.indexOf(Buffer.from([0xff,0xc0]));
 assert.ok(frame>0);
 assert.equal(jpg.readUInt16BE(frame+5),+tags['og:image:height']);
 assert.equal(jpg.readUInt16BE(frame+7),+tags['og:image:width']);
 const apk=asset('/3%20Anh%20Em.apk');
 assert.ok(apk.includes('APK Sig Block 42'));
 const android=readFileSync('android/AndroidManifest.xml','utf8');
 assert.match(android,/android:label="3 Anh Em"/);
 assert.match(android,/package="vn.game3anhem.game"/);
 const install=asset('/mobile.js').toString();
 assert.ok(install.includes('href="./3-anh-em-3.3.2.apk" download="3-anh-em-3.3.2.apk"'));
 assert.ok(install.includes('Tải 3 Anh Em · 3.3.2'));
 assert.doesNotMatch(install + asset('/voice.js').toString(),/3 Anh Em Mic|3-anh-em-mic/i);
 assert.equal(JSON.parse(asset('/manifest.webmanifest')).name,'3 Anh Em')
})


test('3 Anh Em distributes the verified 3.3.2 APK separately from the 3.2 package',()=>{
 const file='3-anh-em-3.3.2.apk';
 const apk=asset('/'+file);
 // SHA-256 recorded after apksigner, zipalign and Android manifest verification.
 assert.equal(createHash('sha256').update(apk).digest('hex'),'df51e64a524ed06638243001f1a51b7abd2adf45bd56f2fc1af4c30cbadb806c');
 assert.ok(apk.includes('APK Sig Block 42'));
 assert.notDeepEqual(apk,asset('/3%20Anh%20Em.apk'));
 assert.ok(asset('/mobile.js').toString().includes("fetch('./"+file+"'"));
 const java=readFileSync('android/src/vn/game3anhem/anh3/GameActivity.java','utf8');
 assert.match(java,/Anh3Android\/3\.3\.2/);
 assert.ok(java.includes('resources.length == 1 && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resources[0])'));
 assert.ok(java.includes('requestPermissions(new String[]{MIC}, VOICE)'));
 assert.ok(java.includes('canUseMic(r) && checkSelfPermission(MIC)'));
 assert.ok(!java.includes('RESOURCE_VIDEO_CAPTURE'))
});

test('Character creation uses manual customization only and Android still exports game photos',()=>{
 const creator=asset('/creator.js').toString();
 const java=readFileSync('android/src/vn/game3anhem/anh3/GameActivity.java','utf8');
 assert.doesNotMatch(creator,/type="file"|portrait-ai|faceImport/);
 assert.match(creator,/id="gender"/);
 assert.match(creator,/id="choosePin"/);
 assert.doesNotMatch(java,/onShowFileChooser|ACTION_OPEN_DOCUMENT/);
 assert.match(java,/Intent\.ACTION_CREATE_DOCUMENT/);
 assert.match(java,/getContentResolver\(\)\.openOutputStream/)
});

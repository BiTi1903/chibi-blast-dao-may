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

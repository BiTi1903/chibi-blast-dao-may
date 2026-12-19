// Keep GitHub Pages at the project path. Only game API calls leave this origin.
import {transform} from 'esbuild';
import production from '../production.json' with {type:'json'};
const {api}=production;
if(!/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(api)||!api.startsWith('https://'+production.service+'.'))throw Error('Sai địa chỉ Worker');
const commit=process.env.GITHUB_SHA||'';
const revision=/^[a-f0-9]{40}$/.test(commit)?commit.slice(0,12):'island3d10';
import {cp,writeFile,readFile,mkdir,rm,readdir} from 'node:fs/promises';
import {basename} from 'node:path';
const out='dist/github/';
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
await cp('public',out,{recursive:true,filter:path=>!['check-local.html','.assetsignore','_headers','_redirects','_routes.json'].includes(basename(path))});
const edit=async (file,fn)=>{
 const src=await readFile(out+file,'utf8');
 const copy=fn(src);
 if(copy===src)throw new Error('Không thể cập nhật '+file);
 await writeFile(out+file,copy);
};
for(const [file,path] of [['profile.js','api/profile'],['main.js','/api/room'],['duels.js','/api/duel']]){
 await edit(file,src=>{
  const endpoint=new URL(path,api).href;
  const call="fetch('"+path+"',{";
  if(!src.includes(call))throw new Error('Thiếu API '+path);
  const updated=src.replace(call,"fetch('"+endpoint+"',{credentials:'omit',referrerPolicy:'no-referrer',");
  return updated.replaceAll("'./profile.js'","'./profile.js?v="+revision+"'").replace("'./duels.js'","'./duels.js?v="+revision+"'");
 });
}
await edit('index.html',s=>s.replaceAll('href="/','href="./').replace('src="main.js"','src="main.js?v='+revision+'"'));
await edit('manifest.webmanifest',s=>s.replaceAll('"/','"./'));
await cp(out+'3 Anh Em.apk',out+'anh-3-3d.apk');
await edit('voice.js',s=>s.replace("key,location.href","key,'"+api+"'"));
await edit('live.js',s=>s.replace("payload.code,location.href","payload.code,'"+api+"'"));
await edit('mobile.js',s=>s.replace("register('/sw.js'","register('./sw.js'"));
await edit('app/offline.html',s=>s.replace('src="/app/','src="./app/'));
await edit('sw.js',s=>"const base=new URL(self.registration.scope).pathname;\n"+s
 .replace("prefix='anh3-art-'","prefix='anh3-art-'+base+'-'")
 .replaceAll("'/app/","'./app/").replaceAll("'/art/","'./art/")
 .replace("u.pathname.startsWith('/api/')","!u.pathname.startsWith(base)||u.pathname.startsWith(base+'api/')")
 .replace(".includes(u.pathname)",".includes(u.pathname.slice(base.length-1))")
 .replace(".test(u.pathname)",".test(u.pathname.slice(base.length-1))"));
// Version nested imports as well as the entrypoint so an earlier cached UI cannot mix with this release.
for(const f of await readdir(out)){
 if(!f.endsWith('.js')||f==='three.module.min.js')continue;
 const src=await readFile(out+f,'utf8');
 await writeFile(out+f,src.replace(/(['"])(\.\/[a-z0-9.-]+\.js)\1/g,(_,quote,path)=>quote+path+'?v='+revision+quote))
}
// Preserve the original cascade and relative asset URLs in one blocking request.
const html=await readFile(out+'index.html','utf8');
const sheets=[...html.matchAll(/<link rel="stylesheet" href="([a-z0-9.-]+\.css)">/g)];
const css=await Promise.all(sheets.map(([,file])=>readFile(out+file,'utf8')));
const packed=await transform(css.join('\n'),{loader:'css',minifyWhitespace:true});
await writeFile(out+'game.css',packed.code);
await writeFile(out+'index.html',sheets.reduce((body,[tag],n)=>body.replace(tag,n?'':'<link rel="stylesheet" href="game.css?v='+revision+'">'),html));
for(const [,file] of sheets)await rm(out+file);
await writeFile(out+'.nojekyll','');
console.log('Đã đóng gói bản GitHub Pages, có chơi online và chơi trên máy.');

// Keep GitHub Pages at the project path. Only game API calls leave this origin.
const api='https://anh-3-pixel-biti.thi-n-l-1697.chatgpt.site';
const revision='pixel3';
import {cp,writeFile,readFile,mkdir,rm} from 'node:fs/promises';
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
await edit('mobile.js',s=>s.replaceAll('/anh-3.apk','./anh-3.apk').replace("register('/sw.js'","register('./sw.js'"));
await edit('app/offline.html',s=>s.replace('src="/app/','src="./app/'));
await edit('sw.js',s=>"const base=new URL(self.registration.scope).pathname;\n"+s
 .replace("prefix='anh3-art-'","prefix='anh3-art-'+base+'-'")
 .replaceAll("'/app/","'./app/").replaceAll("'/art/","'./art/")
 .replace("u.pathname.startsWith('/api/')","!u.pathname.startsWith(base)||u.pathname.startsWith(base+'api/')")
 .replace(".includes(u.pathname)",".includes(u.pathname.slice(base.length-1))")
 .replace(".test(u.pathname)",".test(u.pathname.slice(base.length-1))"));
await writeFile(out+'.nojekyll','');
console.log('Đã đóng gói bản GitHub Pages, có chơi online và chơi trên máy.');

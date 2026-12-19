import {mkdir,readFile,writeFile,cp,readdir} from 'node:fs/promises';
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});
try{await cp('.openai/hosting.json','dist/.openai/hosting.json')}
catch(e){if(e.code!=='ENOENT')throw e;await writeFile('dist/.openai/hosting.json',JSON.stringify({d1:'DB'}))}
await cp('drizzle','dist/drizzle',{recursive:true});
const types={json:'application/json',bin:'application/octet-stream',webmanifest:'application/manifest+json',apk:'application/vnd.android.package-archive',jpg:'image/jpeg',png:'image/png',html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',webp:'image/webp',woff2:'font/woff2',txt:'text/plain; charset=utf-8'};
const files={};
for(const path of await readdir('public',{recursive:true})){
 if(path==='check-local.html'||path==='anh-3.apk')continue;
 const ext=path.endsWith('-shard1')?'bin':path.split('.').at(-1);if(!types[ext])continue;
 const data=await readFile('public/'+path);files['/'+path]=[types[ext],data.toString('base64')];
}
// Bundle the named imports used by the server without adding a runtime dependency.
const parts=[],seen=new Map();
async function bundle(url,main=false){
 if(seen.has(url.href))return seen.get(url.href);
 const key='module'+seen.size;seen.set(url.href,key);
 let src=await readFile(url,'utf8');
 const names=[];
 for(const m of src.matchAll(/^import \{([^}]+)\} from '([^']+)';/gm)){
  const dep=await bundle(new URL(m[2],url));
  src=src.replace(m[0],'const {'+m[1]+'}='+dep+';');
 }
 if(main){parts.push(src);return}
 for(const m of src.matchAll(/^export (?:async )?(?:function|const) (\w+)/gm))names.push(m[1]);
 // The ingredient lists, tools and recipes share declarations.
 if(url.pathname.endsWith('/recipes.js'))names.push('sauces','flavors');
 if(url.pathname.endsWith('/shop.js'))names.push('leaves');
 parts.push('const '+key+'=(()=>{\n'+src.replace(/^export /gm,'')+'\nreturn {'+names.join(',')+'};})();');
 return key
}
await bundle(new URL('../worker/index.js',import.meta.url),true);
const code=parts.join('\n');
await writeFile('dist/server/index.js',code+'\nconst files='+JSON.stringify(files)+`;
function asset(path){
 const file=files[path==='/'?'/index.html':path.replaceAll('%20',' ')];
 if(!file)return new Response('Không tìm thấy',{status:404});
 return new Response(Uint8Array.from(atob(file[1]),c=>c.charCodeAt(0)),{headers:{'content-type':file[0],'cache-control':path.startsWith('/art/')?'public,max-age=86400':'no-cache','x-content-type-options':'nosniff'}})
}
`);
console.log('Đã đóng gói',Object.keys(files).length,'tệp.');

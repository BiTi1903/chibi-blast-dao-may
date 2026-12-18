import {cp, mkdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const dir='dist/netlify-site';
await mkdir(dir,{recursive:true});
await cp('public',join(dir,'game'),{recursive:true});
const game='https://chibi-blast-dao-may.thi-n-l-1697.chatgpt.site';
await writeFile(join(dir,'game','_redirects'),'/api/room '+game+'/api/room 200!\n');
await writeFile(join(dir,'netlify.toml'),'[build]\n  publish = "game"\n');
console.log('Bản Netlify nằm ở '+dir);

import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';
import production from '../production.json' with {type:'json'};
import config from '../wrangler.json' with {type:'json'};

const {database,api,service}=production;
const stamp='chibi-1501626287-v1';
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export const fingerprint=id=>createHash('sha256').update(stamp+'/'+id).digest('hex');
export function cloudApi(account,token){
 if(!/^[a-f0-9]{32}$/i.test(account||'')||!token?.trim())throw Error('Thêm CLOUDFLARE_ACCOUNT_ID và CLOUDFLARE_API_TOKEN vào GitHub Actions secrets. Xem README.');
 return async function request(path,body){
  const res=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+path,{
   method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(30000),
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   body:body?JSON.stringify(body):undefined
  });
  const result=await res.json().catch(()=>null);
  if(!res.ok||!result?.success)throw Error('Cloudflare '+path.split('/')[1]+' HTTP '+res.status+' ('+(result?.errors?.[0]?.code||'unknown')+'). Kiểm tra tài khoản và quyền Workers Scripts Edit, D1 Edit.');
  return result.result
 }
}

// Reject a different account or database instead of silently starting over.
export async function provision(request,previous=null){
 const sub=await request('/workers/subdomain');
 if(!sub?.subdomain||api!=='https://'+service+'.'+sub.subdomain+'.workers.dev')throw Error('Tên miền workers.dev khác production.json.');
 if(previous&&(previous.api!==api||previous.database!==database||!previous.fingerprint))throw Error('Kho lưu đã đổi. Dừng phát hành.');
 const rows=await request('/d1/database?name='+encodeURIComponent(database));
 const matches=rows.filter(row=>row.name===database);
 if(matches.length>1||(!matches.length&&previous))throw Error('Không tìm thấy duy nhất D1 đang phục vụ game.');
 let db=matches[0];
 if(!db)db=await request('/d1/database',{name:database,primary_location_hint:'apac'});
 if(db.name!==database||!uuid.test(db.uuid))throw Error('D1 trả về thông tin không hợp lệ.');
 const hash=fingerprint(db.uuid);
 if(previous&&previous.fingerprint!==hash)throw Error('D1 khác bản trước, dừng để bảo vệ tiến độ.');
 const query=async sql=>{
  const [result]=await request('/d1/database/'+db.uuid+'/query',{sql});
  if(!result?.success)throw Error('Không kiểm tra được D1');
  return result.results
 };
 const marker='chibi_origin_1501626287_v1';
 const tables=await query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%'");
 if(!tables.some(t=>t.name===marker)){
  if(tables.length||previous)throw Error('D1 có dữ liệu chưa được xác nhận. Không nhập hoặc xóa dữ liệu đó.');
  await query('CREATE TABLE '+marker+' (id INTEGER PRIMARY KEY)')
 }
 return {id:db.uuid,lock:{api,database,fingerprint:hash}}
}
export function settings(id,sha){
 if(!uuid.test(id)||!/^[a-f0-9]{40}$/.test(sha))throw Error('D1 hoặc commit không hợp lệ.');
 const [d1]=config.d1_databases;
 if(config.name!==service||d1.database_name!==database||d1.binding!=='DB')throw Error('Sai cấu hình Worker');
 return {...config,main:'../'+config.main,vars:{CHIBI_RELEASE:sha},
  d1_databases:[{...d1,database_id:id,migrations_dir:'../'+d1.migrations_dir}]}
}
export async function verifyWorker(sha,fetcher=fetch){
 const origin='https://biti1903.github.io';
 const probe=async(route,op)=>fetcher(api+'/api/'+route,{
  method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),
  headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify({op})
 });
 const matches=res=>res.headers.get('X-Chibi-Release')===sha&&res.headers.get('Access-Control-Allow-Origin')===origin;
 const room=await probe('room','capabilities');
 if(!room.ok||!matches(room))return false;
 const cap=await room.json();
 if(!(cap.protocol===2&&cap.kitchenSync&&cap.roomChat&&cap.aimPitch&&cap.frameDelta))return false;
 // Exercise D1 settings and the session gates without creating any test players.
 const gated=await Promise.all([probe('profile','save'),probe('duel','rank')]);
 return gated.every(res=>matches(res)&&res.status===401)
}
async function deploy(){
 const {GITHUB_REPOSITORY_ID,GITHUB_REF,GITHUB_SHA:sha,CLOUDFLARE_ACCOUNT_ID,CLOUDFLARE_API_TOKEN}=process.env;
 if(GITHUB_REPOSITORY_ID!=='1501626287'||GITHUB_REF!=='refs/heads/main'||!/^[a-f0-9]{40}$/.test(sha))throw Error('Chỉ triển khai từ GitHub Actions của main.');
 const request=cloudApi(CLOUDFLARE_ACCOUNT_ID,CLOUDFLARE_API_TOKEN);
 const lockFile='.wrangler/previous.json';
 const previous=existsSync(lockFile)?JSON.parse(readFileSync(lockFile,'utf8')):null;
 const {id,lock}=await provision(request,previous);
 mkdirSync('.wrangler',{recursive:true});
 const file='.wrangler/release.json';
 writeFileSync(file,JSON.stringify(settings(id,sha)),{mode:0o600});
 const run=(...args)=>execFileSync('node_modules/.bin/wrangler',[...args,'--config',file],{stdio:'inherit'});
 run('d1','migrations','apply','DB','--remote');
 // Owner-requested reset for this push only. Neither a retry nor a later push can repeat it.
 const {GITHUB_EVENT_NAME,GITHUB_EVENT_PATH,GITHUB_RUN_ATTEMPT}=process.env;
 if(GITHUB_EVENT_NAME==='push'&&GITHUB_RUN_ATTEMPT==='1'){
  const event=JSON.parse(readFileSync(GITHUB_EVENT_PATH,'utf8'));
  if(event.before==='2993cae1d52170132a7a42b0a495762f780efbe4'&&event.after===sha){
   if(previous?.fingerprint!=='fdff48c56a852fb4a3353cfe0be7d9c9f99b54aeae319710d1f58a0e2d97cfc1'||lock.fingerprint!==previous.fingerprint)throw Error('Unexpected database.');
   const tables=['player_saves','match_points','duels','rooms','game_attempts','game_settings'];
   const check=async sql=>{
    const [result]=await request('/d1/database/'+id+'/query',{sql});
    if(!result.success)throw Error('D1 verification failed');
    return result.results
   };
   const marker='chibi_origin_1501626287_v1';
   if((await check('SELECT id FROM '+marker+' WHERE id=2993')).length)throw Error('Already applied');
   if((await check("SELECT key_name FROM game_settings WHERE key_name<>'pin-v1' LIMIT 1")).length)throw Error('Unknown settings');
   // D1 rolls back file imports atomically on error, including duplicate marker inserts.
   const sql=['INSERT INTO '+marker+' (id) VALUES (2993);',...tables.map(t=>'DELETE FROM '+t+';')].join('\n');
   writeFileSync('.wrangler/once.sql',sql);
   run('d1','execute','DB','--remote','--file=.wrangler/once.sql','--yes');
   const [row]=await check('SELECT '+tables.map(t=>'(SELECT count(*) FROM '+t+') AS '+t).join(',')+' FROM '+marker+' WHERE id=2993');
   if(!row||tables.some(t=>row[t]!==0))throw Error('Cannot confirm empty state. Do not repeat.');
   console.log('Owner reset verified',JSON.stringify(row));
  }
 }
 run('deploy');
 for(let n=0;n<20;n++){
  if(await verifyWorker(sha).catch(()=>false)){
   writeFileSync('.wrangler/next.json',JSON.stringify(lock)+'\n');
   console.log('Đã kiểm tra D1 và Worker '+api+' tại '+sha);return
  }
  await sleep(5000)
 }
 throw Error('Worker chưa trả đúng phiên bản và giao thức. Giữ nguyên web.')
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await deploy();

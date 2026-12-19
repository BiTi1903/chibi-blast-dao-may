// One-time, interactive Cloud Shell tool. This is never imported by a deployment.
import {execFileSync} from 'node:child_process';
import {createInterface} from 'node:readline/promises';
import {setTimeout as wait} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';

const project='crested-ability-k3x0l',number='646790841215',region='asia-south1';
const service='game-3anhem',database='game-3anhem-db';
const oldApi=`https://${service}-${number}.${region}.run.app`;
const documents=`projects/${project}/databases/${database}/documents`;
const api='https://chibi-blast-dao-may.lebaothien19032003.workers.dev';
const site='https://biti1903.github.io/chibi-blast-dao-may/';
const fingerprint='fdff48c56a852fb4a3353cfe0be7d9c9f99b54aeae319710d1f58a0e2d97cfc1';
const ids={
 player_saves:/^[a-f0-9]{64}$/,
 // Early Cloud Run releases truncated the full match + player ID at 120 bytes.
 match_points:/^(?:[A-Za-z0-9_-]+_[a-f0-9]{64}|(?=.{120}$)(?:maze|arena)-[a-f0-9]{64}-[0-9]+_[a-f0-9]+)$/,
 kitchens:/^B[A-Z0-9]{5}$/,
 game_settings:/^pin-v1$/
};
const check=(condition,message)=>{if(!condition)throw Error(message)};
const request=(url,init)=>fetch(url,{...init,redirect:'error',signal:AbortSignal.timeout(30000)});
const capabilities={method:'POST',headers:{'Content-Type':'application/json',Origin:new URL(site).origin},body:JSON.stringify({op:'capabilities'})};
async function checkCloudflare(){
 const lock=await (await request(site+'chibi-storage.json?check='+Date.now())).json();
 check(lock.api===api&&lock.fingerprint===fingerprint&&lock.database==='chibi-blast-dao-may-d1-v1','Kho D1 không khớp.');
 const room=await request(api+'/api/room',capabilities);
 const sha=room.headers.get('X-Chibi-Release');
 check(room.ok&&/^[a-f0-9]{40}$/.test(sha)&&(await room.json()).kitchenSync,'Chưa xác nhận được Worker.');
 const version=sha.slice(0,12);
 for(const [path,needle] of [['','main.js?v='+version],['profile.js',api+'/api/profile'],['main.js',api+'/api/room'],['duels.js',api+'/api/duel']]){
  const page=await request(site+path+'?v='+version);
  check(page.ok&&(await page.text()).includes(needle),'Web chưa chạy đúng phiên bản Cloudflare.')
 }
}

function gcloud(...args){
 return execFileSync('gcloud',args,{encoding:'utf8',stdio:['inherit','pipe','inherit']}).trim()
}
const target=[service,'--project='+project,'--region='+region];
function ingress(){
 const info=JSON.parse(gcloud('run','services','describe',...target,'--format=json'));
 const meta=info.metadata;
 check(meta.name===service&&String(meta.namespace)===number&&meta.labels?.['cloud.googleapis.com/location']===region,'Sai dịch vụ hoặc dự án Google.');
 const vars=info.spec.template.spec.containers[0].env||[];
 for(const [name,value] of [['FIRESTORE_DB',database],['GCP_PROJECT',project]]){
  check(!vars.some(v=>v.name===name&&v.value!==value),'Cấu hình Firestore cũ khác dự kiến.')
 }
 return meta.annotations?.['run.googleapis.com/ingress']
}
async function blockPublic(){
 if(ingress()!=='internal')gcloud('run','services','update',...target,'--ingress=internal','--quiet');
 check(ingress()==='internal','Chưa chặn được truy cập công khai.');
 for(let n=0;n<12;n++){
  const res=await request(oldApi+'/api/room',capabilities);
  if([403,404].includes(res.status))return;
  await wait(5000)
 }
 throw Error('Dịch vụ cũ vẫn nhận yêu cầu bên ngoài.')
}

function firestore(){
 const token=gcloud('auth','print-access-token');
 return async (suffix,body)=>{
  const res=await request('https://firestore.googleapis.com/v1/'+documents+suffix,{
   method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   body:body?JSON.stringify(body):undefined
  });
  check(res.ok,'Firestore HTTP '+res.status+'. Kiểm tra quyền và thay đổi đồng thời.');
  return res.json()
 }
}

// Request metadata only. Never print account IDs, profile fields or signing keys.
export async function inventory(db){
 const results=[];
 for(const [name,allowed] of Object.entries(ids)){
  const prefix=documents+'/'+name+'/';
  const params=new URLSearchParams({pageSize:100,'mask.fieldPaths':'chibiCleanupMetadataOnly'});
  do{
   const page=await db('/'+name+'?'+params);
   for(const doc of page.documents||[]){
    check(doc.name.startsWith(prefix)&&doc.updateTime,'Tài liệu ngoài phạm vi.');
    const id=doc.name.slice(prefix.length);
    if(name==='game_settings'&&id!=='pin-v1')continue;
    check(allowed.test(id),'Mã lạ trong '+name+'. Hãy kiểm tra thủ công.');
    results.push({delete:doc.name,currentDocument:{updateTime:doc.updateTime}})
   }
   if(!page.nextPageToken)break;
   params.set('pageToken',page.nextPageToken)
  }while(true)
 }
 return results
}

export async function erase(db,approved){
 const current=await inventory(db);
 check(JSON.stringify(current)===JSON.stringify(approved),'Dữ liệu đã thay đổi. Kiểm tra rồi chạy lại.');
 const pin=current.at(-1)?.delete===documents+'/game_settings/pin-v1'?current.pop():null;
 for(let i=0;i<current.length;i+=100)await db(':commit',{writes:current.slice(i,i+100)});
 const remaining=await inventory(db);
 check(JSON.stringify(remaining)===JSON.stringify(pin?[pin]:[]),'Hãy kiểm tra nguồn ghi cũ trước khi xóa khóa.');
 if(pin)await db(':commit',{writes:[pin]});
 check(!(await inventory(db)).length,'Vẫn còn dữ liệu. Kiểm tra lại dịch vụ cũ.')
}

async function retire(){
 check(process.stdin.isTTY&&process.stdout.isTTY&&!process.env.CI,'Chạy trực tiếp trong Google Cloud Shell.');
 await checkCloudflare();
 ingress();
 const db=firestore(),list=await inventory(db);
 console.log(`Google ${project} (${number}) · ${service} · ${region} · ${database}`);
 for(const key of Object.keys(ids))console.log(key,list.filter(w=>w.delete.startsWith(documents+'/'+key+'/')).length);
 console.log('Thao tác sẽ chặn Internet trên Cloud Run cũ và xóa các bản ghi nêu trên cho tất cả người chơi.');
 const ui=createInterface({input:process.stdin,output:process.stdout});
 let confirmation;
 try{confirmation=await ui.question('Nếu đã thử lưu và mở lại bếp trên Cloudflare và đã dừng nguồn ghi nội bộ, nhập XOA GOOGLE CU để tiếp tục. Enter để hủy. ')}
 finally{ui.close()}
 if(confirmation!=='XOA GOOGLE CU'){console.log('Đã hủy, chưa thay đổi gì.');return}
 await checkCloudflare();
 await blockPublic();
 console.log('Đã chặn Internet trên Cloud Run cũ. Đang kiểm tra lại dữ liệu…');
 await erase(db,list);
 console.log('Đã xác minh không còn hồ sơ, điểm, bếp và khóa pin-v1 trên Firestore cũ. Bản sao lưu tuân theo thời hạn lưu giữ của Google.')
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 retire().catch(e=>{console.error('Đã dừng.',e.message);process.exitCode=1})
}

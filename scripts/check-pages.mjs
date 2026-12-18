import {readFileSync} from 'node:fs';
const config=JSON.parse(readFileSync('wrangler.pages.json','utf8'));
const db=config.d1_databases?.find(x=>x.binding==='DB');
if(!db || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(db.database_id) || db.database_id==='00000000-0000-4000-8000-000000000000'){
 console.error('Chưa cấu hình ID D1 thật trong wrangler.pages.json. Không triển khai production.');
 process.exit(1);
}
if(config.pages_build_output_dir!=='./public')throw new Error('Pages phải xuất bản thư mục public.');
console.log('Cấu hình Pages có ID D1; hãy kiểm tra đúng tài khoản và chạy migrations trước khi deploy.');

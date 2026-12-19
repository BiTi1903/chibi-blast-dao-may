// Run only after a failed identity exchange, before any deployment attempt.
// The original server treats a capabilities request as a join without a room code.
import {appendFileSync,readFileSync} from 'node:fs';
const {api}=JSON.parse(readFileSync(new URL('../production.json',import.meta.url),'utf8'));
const reply=await fetch(api+'/api/room',{
 method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},
 body:JSON.stringify({op:'capabilities'}),signal:AbortSignal.timeout(30000)
});
const data=await reply.json();
if(reply.status!==400||data.error!=='Mã phòng gồm 6 ký tự.'||data.protocol!==undefined)
 throw new Error('Chưa triển khai được backend. Dừng cập nhật web để giữ nguyên phiên bản đang hoạt động.');
const warning='Google chưa xác thực được GitHub Actions. Chỉ phát hành web tương thích với API cũ. Kiểm tra scripts/connect-github.sh.';
console.warn('::warning::'+warning);
appendFileSync(process.env.GITHUB_STEP_SUMMARY,warning+'\n');
appendFileSync(process.env.GITHUB_OUTPUT,'legacy=true\n');

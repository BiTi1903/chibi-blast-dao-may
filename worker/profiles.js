import {answer,error} from './responses.js';
import {validEconomy} from './economy.js';
import {hashText,siteKey,mac,sessionId,issueSession,allowAttempt,passwordDigest,passwordMatches} from './access.js';

// The former 24-character card can only be imported while choosing a new PIN.
async function priorSave(db,card){
 if(!/^[A-HJ-NP-Z2-9]{24}$/.test(card))return null;
 const old=await db.prepare('SELECT data FROM player_saves WHERE id=?').bind(await hashText(card)).first();
 if(old)return JSON.parse(old.data);
 return null
}
export async function handleProfile(req,db,ip='local',fresh=false){
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return error('Yêu cầu không hợp lệ.',405);
 const body=await req.text();if(body.length>950000)return error('Sổ món quá lớn. Hãy xóa bớt công thức.',413);
 let p;try{p=JSON.parse(body)}catch{return error('Dữ liệu không hợp lệ.')}
 if(!['new','load','save','secure','backup','recover'].includes(p?.op))return error('Yêu cầu không hợp lệ.');
 if(fresh&&(p.legacy||p.card||p.op==='secure'||(p.op!=='save'&&typeof p.account!=='string')))return error('Máy chủ mới chỉ dùng tên tài khoản và mật khẩu 6 số.');
 const key=await siteKey(db);
 let id;
 if(p.op==='save'){
  id=await sessionId(req,db);
  if(!id)return error('Phiên đã hết hạn. Nhập lại mã chơi để lưu tiếp.',401)
  if(fresh&&(!Number.isSafeInteger(p.rev)||p.rev<1))return error('Phiên bản lưu chưa đúng. Hãy tải lại game.');
 }else{
  if(!await allowAttempt(db,key,ip))return error('Bạn đã thử nhiều lần. Đợi tối đa 5 phút rồi thử lại nhé.',429);
  const account=typeof p.account==='string'?p.account.normalize('NFC').trim().toLowerCase():null;
  const pin=req.headers.get('x-player-key')||'';
  if(account!==null){
   if(!/^[\p{L}\d._ -]{3,24}$/u.test(account))return error('Tên tài khoản cần 3–24 ký tự, dùng chữ, số, dấu cách, chấm, gạch ngang hoặc gạch dưới.');
   if(typeof p.password!=='string'||!/^\d{6}$/.test(p.password))return error('Mật khẩu cần đúng 6 chữ số.');
   if(p.op==='secure')return error('Tên tài khoản đã được bảo vệ.');
   id=await mac(key,'account:'+account)
  }else{
  if(!/^\d{6}$/.test(pin))return error('Mã chơi phải gồm đúng 6 chữ số.',400);
  id=await mac(key,'player:'+pin);
  }
  const valid=typeof p.password==='string'&&p.password.trim().length>=6&&p.password.length<=96;
  if(p.op!=='load'&&!valid)return error('Mật khẩu cần từ 6 đến 96 ký tự.');
  const existing=db.storage?await db.storage.readPlayer(id):await db.prepare('SELECT rev,data,updated,verifier FROM player_saves WHERE id=?').bind(id).first();
  if(p.op==='backup'||p.op==='recover'){
   if(!account||!existing?.verifier||!db.batch)return error('Không thể xác nhận tài khoản.',401);
   const code=(await mac(key,'backup:'+id+':'+existing.verifier)).slice(0,32);
   if(p.op==='backup'){
    if(await sessionId(req,db)!==id||!await passwordMatches(p.password,existing.verifier))return error('Mật khẩu chưa đúng.',401);
    return answer({code})
   }
   if(typeof p.code!=='string'||p.code!==code)return error('Tên hoặc mã khôi phục chưa đúng.',401);
   const next=await passwordDigest(p.password);
   const [result]=await db.batch([
    db.prepare('UPDATE player_saves SET verifier=?,rev=rev+1 WHERE id=? AND verifier=? RETURNING rev').bind(next,id,existing.verifier),
    db.prepare("INSERT OR REPLACE INTO game_settings(key_name,secret) SELECT ?,? WHERE EXISTS(SELECT 1 FROM player_saves WHERE id=? AND verifier=?)").bind('reset:'+id,String(Date.now()),id,next)
   ]);
   if(!result.results.length)return error('Mã đã sử dụng.',409);
   return answer({ok:true})
  }
  if(p.op==='load'||p.op==='secure'){
   let row=existing;
   if(!row)return error('Tài khoản hoặc mật khẩu chưa đúng.',401);
   if(p.op==='secure'){
    if(row.verifier)return error('Mã này đã có mật khẩu. Hãy đăng nhập lại.',409);
    row=db.storage?await db.storage.writePlayer({...row,verifier:await passwordDigest(p.password)},row)
     :await db.prepare('UPDATE player_saves SET verifier=? WHERE id=? AND verifier IS NULL RETURNING rev,data,updated').bind(await passwordDigest(p.password),id).first();
    if(!row)return error('Mã này đã có mật khẩu. Hãy đăng nhập lại.',409)
   }else{
    if(!row.verifier)return error('Mã cũ chưa có mật khẩu. Hãy tạo mật khẩu để bảo vệ nhân vật.',428);
    if(!valid||!await passwordMatches(p.password,row.verifier))return error('Tài khoản hoặc mật khẩu chưa đúng.',401)
   }
   return answer({session:await issueSession(key,id),rev:row.rev,data:JSON.parse(row.data),updated:Number(row.updated)})
  }
 }
 let u=p.data;
 if(p.op==='new'&&p.card){
  u=await priorSave(db,p.card);
  if(!u)return error('Không tìm thấy thẻ cũ. Kiểm tra lại hoặc bỏ chọn chuyển tiến độ.',400);
  if(u.hero===2||u.hero===3){
   const old=u.hero;u.hero%=2;
   if(u.heroNames?.[old])u.heroNames[u.hero]=u.heroNames[old];
   if(u.gun?.[old]&&u.gun?.[u.hero])u.gun[u.hero]=u.gun[u.hero].map((v,i)=>Math.max(v,u.gun[old][i]||0))
  }
 }
 if(!u||![0,1].includes(u.hero)||!Array.isArray(u.look)||!Array.isArray(u.gun)||!Number.isFinite(u.coins)||!Number.isFinite(u.xp))return error('Hồ sơ chưa đầy đủ.');
 // A single active look belongs to the character originally chosen for this PIN.
 if(u.looks)u.looks={[u.hero]:u.look};
 const data=JSON.stringify(u),now=Date.now();
 if(fresh){
  const row=p.op==='save'?await db.prepare('SELECT data,rev,updated FROM player_saves WHERE id=?').bind(id).first():null;
  if((p.op==='new'||row?.rev===p.rev)&&!validEconomy(u,row?JSON.parse(row.data):null,row?now-row.updated:0))
   return answer({error:'Số dư hoặc vật phẩm không khớp. Mở Tài khoản để kiểm tra bản lưu.',rev:row?.rev},422)
 }
 if(p.op==='new'){
  const verifier=await passwordDigest(p.password);
  const row=db.storage?await db.storage.writePlayer({id,data,updated:now,verifier,rev:1})
   :await db.prepare('INSERT INTO player_saves(id,data,updated,verifier,rev) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING RETURNING rev').bind(id,data,now,verifier,1).first();
  if(!row)return error(p.account!=null?'Tên tài khoản đã được dùng. Hãy chọn tên khác.':'Mã này đã có người dùng.',409);
  return answer({session:await issueSession(key,id),data:u,rev:Number(row.rev),updated:now})
 }
 if(db.storage){
  const previous=await db.storage.readPlayer(id);
  if(!previous)return error('Phiên đã hết hạn. Hãy đăng nhập lại.',401);
  if(JSON.parse(previous.data).hero!==u.hero)return error('Mỗi tài khoản chỉ dùng một nhân vật.',403);
  const rev=Number(p.rev);
  if(previous.rev===rev){
   const saved=await db.storage.writePlayer({...previous,data,updated:now,rev:rev+1},previous);
   if(saved)return answer({rev:saved.rev,updated:saved.updated})
  }
  const latest=previous.rev===rev?await db.storage.readPlayer(id):previous;
  if(latest?.rev===rev+1&&latest.data===data)return answer({rev:latest.rev,updated:latest.updated});
  return answer({error:'Thiết bị khác đã lưu bản mới hơn.',rev:latest?.rev},409)
 }
 const row=await db.prepare("UPDATE player_saves SET data=?,updated=?,rev=rev+1 WHERE id=? AND rev=? AND json_extract(data,'$.hero')=? RETURNING rev").bind(data,now,id,Number(p.rev)||0,u.hero).first();
 if(row)return answer({rev:row.rev,updated:now});
 const current=await db.prepare("SELECT rev,json_extract(data,'$.hero') AS hero,data,updated FROM player_saves WHERE id=?").bind(id).first();
 if(fresh&&current&&current.rev===Number(p.rev)+1&&current.data===data)return answer({rev:current.rev,updated:current.updated});
 if(current&&current.hero!==u.hero)return error('Mỗi mã chỉ dùng được một nhân vật. Hãy tải lại trang.',403);
 return answer({error:'Thiết bị khác đã lưu bản mới hơn.',rev:current?.rev},409)
}

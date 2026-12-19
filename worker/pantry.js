import {kitchenActions,actionDuration} from '../public/kitchen-actions.js';
import {applyDish} from '../public/dish-reward.js';
import {advanceTasks} from '../public/growth.js';
import {handIndices} from '../public/hand-fashion.js';
import {startRoom,operate,carried} from '../public/pantry.js';
import {sessionId} from './access.js';
import {lookFor} from '../public/closet.js';

// A kitchen is persistent, even with no active seats. Never expose account IDs.
// Serialize changes for a single kitchen while its durable write is in flight.
// Do not block other kitchens or serialize D1 requests across isolates.
const pending=new Map();
export async function kitchenRoom(req,db,d){
 if(!db.storage?.saveKitchen||d.action==='create')return updateKitchen(req,db,d);
 const key=String(d.code||'').toUpperCase();
 const previous=pending.get(key);
 const task=(previous?previous.catch(()=>{}):Promise.resolve()).then(()=>updateKitchen(req,db,d));
 pending.set(key,task);
 try{return await task}finally{if(pending.get(key)===task)pending.delete(key)}
}
function snapshot(state,seats){
 const saved=structuredClone(state);
 for(const [i,q] of seats.entries()){
  const obj=carried(saved,i);
  if(q&&obj)Object.assign(obj,{by:null,x:q.x,z:q.z})
 }
 return JSON.stringify(saved)
}
async function updateKitchen(req,db,d){
 const answer=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}});
 const fail=(error,status=400)=>answer({error},status);
 const uid=await sessionId(req,db);
 if(!uid)return fail('Đăng nhập lại để vào bếp.',401);
 const now=Date.now(),cmd=d.cmd,action=d.action;
 const code=String(d.code||'').toUpperCase();
 const create=action==='create',join=action==='join',leave=action==='leave';
 const sql=(q,...values)=>db.prepare(q).bind(...values).first();
 if(!create&&!/^B[A-Z0-9]{5}$/.test(code))return fail('Mã bếp gồm 6 ký tự và bắt đầu bằng B.');
 const payment=action==='sync'&&cmd?.type==='collect'&&typeof db.batch==='function';
 if(payment&&(!Number.isSafeInteger(d.profileRev)||!d.nonce||typeof d.nonce!=='string'||d.nonce.length>48))
  return fail('Cập nhật game rồi mở lại bếp để nhận vàng.',412);
 const account=payment?await sql('SELECT data,rev,receipt FROM player_saves WHERE id=?',uid):null;
 const receipt=account?.receipt?JSON.parse(account.receipt):null;
 const retry=payment&&receipt?.code===code&&receipt.nonce===d.nonce;
 if(payment&&!retry&&account?.rev!==d.profileRev)return fail('Hồ sơ đã thay đổi. Đăng nhập lại để đồng bộ vàng.',412);
 const savedHero=account?JSON.parse(account.data):await sql("SELECT json_extract(data,'$.hero') AS hero FROM player_saves WHERE id=?",uid);
 const hero=savedHero&&(savedHero.hero===0||savedHero.hero===1)?savedHero.hero:(d.hero===1?1:0);
 const number=(x,min,max)=>Number.isFinite(x)?Math.min(max,Math.max(min,x)):0;
 const seat={uid,t:now,name:String(d.name||'Bạn').replace(/[<>]/g,'').slice(0,14),hero,
  x:number(d.at?.x,-5.5,5.5),z:number(d.at?.z,-4.9,4.9),yaw:number(d.at?.yaw,-7,7)};
 seat.handStyle=handIndices(d.handStyle);
 seat.look=lookFor(seat.hero,d.look);
 const pose=action==='sync'&&typeof d.pose==='string'&&Object.hasOwn(kitchenActions,d.pose)?{kind:d.pose,at:now}:undefined;
 const fresh=q=>q?.pose?.at>now-actionDuration?q.pose:undefined;
 const packed=(key,me,state,seats,rev,result,paidRev)=>answer({code:key,me,rev,now,result,paidRev,
  state:rev===d.rev&&!join?undefined:state,players:seats.flatMap((q,id)=>q?[{id,x:q.x,z:q.z,yaw:q.yaw,name:q.name,hero:q.hero,look:q.look,handStyle:q.handStyle,pose:fresh(q)}]:[])});
 if(create){
  const state=startRoom(d.mode,now);
  for(let n=0;n<6;n++){
   const key='B'+Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');
   if(db.storage?.saveKitchen){
    if(await sql('SELECT code FROM rooms WHERE code=?',key))continue;
    if(!await db.storage.saveKitchen(key,{host:uid,round:0,frame:JSON.stringify(state)},null))continue
   }
   const row=await sql("INSERT INTO rooms(code,phase,touched,host,arena,p0,frame) VALUES(?,'kitchen',?,?,0,?,?) ON CONFLICT(code) DO NOTHING RETURNING code",key,now,uid,JSON.stringify(seat),JSON.stringify(state));
   if(row)return packed(key,0,state,[seat],0)
  }
  return fail('Không tạo được phòng, hãy thử lại.',503)
 }
 if(join&&db.storage?.readKitchen&&!await sql('SELECT code FROM rooms WHERE code=?',code)){
  const saved=await db.storage.readKitchen(code);
  if(saved)await sql("INSERT INTO rooms(code,phase,touched,host,arena,round,p0,frame) VALUES(?,'kitchen',?,?,0,?,'null',?) ON CONFLICT(code) DO NOTHING RETURNING code",code,now,saved.host,saved.round,saved.frame)
 }
 for(let attempt=0;attempt<6;attempt++){
  const row=await sql("SELECT * FROM rooms WHERE code=? AND phase='kitchen'",code);
  if(!row)return fail('Không tìm thấy phòng bếp này.',404);
  const seats=[0,1,2,3].map(i=>JSON.parse(row['p'+i]));
  const state=JSON.parse(row.frame);
  let rev=row.round;
  function vacate(i){
   const q=seats[i],held=carried(state,i);
   if(held){Object.assign(held,{by:null,x:q.x,z:q.z});rev++}
   seats[i]=null
  }
  seats.forEach((q,i)=>{if(q&&q.t<now-45000)vacate(i)});
  let me=seats.findIndex(q=>q?.uid===uid);
  if(retry){
   if(me<0)return answer({paidRev:receipt.rev,result:receipt.result,receiptOnly:true});
   return packed(code,me,state,seats,rev,receipt.result,receipt.rev)
  }
  if(me<0&&!join)return fail('Hãy nhập lại mã để tiếp tục bếp đã lưu.',403);
  if(me<0)me=seats.indexOf(null);
  if(me<0)return fail('Phòng đã đủ 4 người.');
  const prev=seats[me];let result;
  seat.pose=pose||fresh(prev);
  // Keep idle seats alive without rewriting the entire restaurant on each poll.
  if(action==='sync'&&!pose&&!cmd&&prev&&now-prev.t<10000&&rev===row.round&&
     seats.every((q,i)=>!!q===!!JSON.parse(row['p'+i]))&&
     ['x','z','yaw','name','hero'].every(k=>prev[k]===seat[k])&&
     String(prev.handStyle)===String(seat.handStyle)&&String(prev.look)===String(seat.look))
   return packed(code,me,state,seats,rev);
  if(leave)vacate(me);
  else{
   seat.last=prev?.last;seat.reply=prev?.reply;
   if(cmd&&action==='sync'){
    if(typeof d.nonce!=='string'||d.nonce.length>48)return fail('Thiếu số thao tác.');
    if(d.nonce===prev?.last)result=prev.reply;
    else{
     result=operate(state,me,cmd,now);
     if(result.error)return fail(result.error);
     seat.last=d.nonce;seat.reply=result;rev++
    }
   }
   seats[me]=seat
  }
  // A lost storage response can be retried with the same command nonce.
  if(db.storage?.saveKitchen&&(rev!==row.round||join)){
   const saved={host:row.host,round:rev,frame:snapshot(state,seats)};
   if(!await db.storage.saveKitchen(code,saved,row.round))return fail('Quán đã thay đổi. Vui lòng mở lại bếp.',409)
  }
  // Include the heartbeat sequence in the compare-and-swap. Two simultaneous
  // interactions cannot take the same cup or collect the same payment.
  const update="UPDATE rooms SET touched=?,arena=arena+1,round=?,frame=?,p0=?,p1=?,p2=?,p3=? WHERE code=? AND phase='kitchen' AND arena=?";
  const values=()=>[now,rev,JSON.stringify(state),...seats.map(s=>JSON.stringify(s)),code,row.arena];
  if(payment){
   const user=JSON.parse(account.data);
   result.streakBefore=receipt?.code===code?receipt.streak:0;
   const earned=applyDish(user,result,result.streakBefore);
   advanceTasks(user,earned.tasks,user.daily?.date);
   const paidRev=account.rev+1;
   // D1 batches are transactional. Both writes depend on the same room and
   // profile versions. The unique marker prevents a losing retry changing a table.
   const proof=JSON.stringify({id:crypto.randomUUID(),code,nonce:d.nonce,rev:paidRev,result,streak:earned.serveStreak});
   const [credit,served]=await db.batch([
    db.prepare("UPDATE player_saves SET data=?,rev=rev+1,updated=?,receipt=? WHERE id=? AND rev=? AND EXISTS(SELECT 1 FROM rooms WHERE code=? AND phase='kitchen' AND arena=?) RETURNING rev")
     .bind(JSON.stringify(user),now,proof,uid,account.rev,code,row.arena),
    db.prepare(update+' AND EXISTS(SELECT 1 FROM player_saves WHERE id=? AND receipt=?) RETURNING code').bind(...values(),uid,proof)
   ]);
   if(credit.results.length&&served.results.length)return packed(code,me,state,seats,rev,result,paidRev);
   return fail('Bếp vừa thay đổi, đang kiểm tra lại hóa đơn.',409)
  }
  const next=await sql(update+' RETURNING code',...values());
  if(next)return leave?answer({ok:true}):packed(code,me,state,seats,rev,result)
 }
 return fail('Bếp đang bận. Đang thử lại…',409)
}

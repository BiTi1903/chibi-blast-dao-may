import {chatLimit,chatLifetime,chatText,EMOTES,reactions} from '../public/chat.js';
import {kitchenRoom} from './pantry.js';
import {readOriginal} from './import.js';
import {duelApi,recordPoints} from './ranked.js';
import {lookFor} from '../public/closet.js';
import {hashText,siteKey,mac,sessionId,issueSession,allowAttempt,passwordDigest,passwordMatches} from './access.js';
import {garden,runner} from '../public/garden.js';
const answer=(body,status=200)=>Response.json(body,{status,headers:{'cache-control':'no-store'}});
const error=(message,status=400)=>answer({error:message},status);
const limit=(x,n=3)=>Math.max(0,Math.min(n,Number(x)|0));
const clamp=x=>Math.min(1,Math.max(-1,Number(x)||0));
const clean=(a,n,max)=>Array.from({length:n},(_,i)=>limit(a?.[i],max));
const slots=[0,1,2,3,4];
function kitchen(c){
 if(!c||typeof c!=='object')return undefined;
 const stage=['edit','cooking','done','served'].includes(c.stage)?c.stage:'walk';
 const dish=stage!=='walk'&&typeof c.dish==='string'&&c.dish.length<=25000?c.dish:'';
 return {x:Math.max(70,limit(c.x,930)),y:Math.max(620,limit(c.y,880)),dir:c.dir===-1?-1:1,stage,dish,
  ...(Array.isArray(c.layout)?{layout:clean(c.layout,18,6)}:{}),
  ...(c.free?{free:true}:{}),
  ...(c.say&&Number.isInteger(c.say.id)?{say:{id:limit(c.say.id,2000000000),line:limit(c.say.line,15),to:limit(c.say.to,4)}}:{}),
  ...(Number.isFinite(c.yaw)?{yaw:Math.trunc(c.yaw)%360,step:typeof c.step==='string'&&/^[a-z]{1,12}$/.test(c.step)?c.step:''}:{})}
}
// A photo session only carries the chosen dish and changes to this seat's pose.
function photoState(c){
 if(!c||typeof c.stamp!=='string'||!/^[a-f0-9]{16}$/.test(c.stamp))return;
 return {stamp:c.stamp,ready:c.ready===true,pose:limit(c.pose,13),face:limit(c.face,11),mouth:c.mouth===true,
  dish:typeof c.dish==='string'&&c.dish.length<=25000?c.dish:'',
  seen:typeof c.seen==='string'?c.seen.slice(0,36):''}
}
const inRange=(v,a,b,def=0)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):def;
function composition(data={}){
 const o=data||{};
 return {yaw:inRange(o.yaw,-30,30),pitch:inRange(o.pitch,-10,28,6),zoom:inRange(o.zoom,75,145,100),
  bg:limit(o.bg,4),filter:limit(o.filter,5),names:o.names!==false,
  stickers:Array.isArray(o.stickers)?o.stickers.slice(0,16).map(s=>({
   id:limit(s?.id,11),x:inRange(s?.x,0,1,.5),y:inRange(s?.y,0,1,.5),size:inRange(s?.size,.065,.36,.16),angle:inRange(s?.angle,-180,180)
  })):[]}
}
function match(level,code,seats){
 const map=Math.max(1,limit(level,3)),{gate}=garden(code,map);
 return {duel:true,map,gate,seats:Math.max(2,limit(seats,5)),start:0,winner:null,ms:0}
}
const controls=data=>[clamp(data.ctrl?.[0]),clamp(data.ctrl?.[1]),clamp(data.ctrl?.[2]),clamp(data.ctrl?.[3]),+!!data.ctrl?.[4],+!!data.ctrl?.[5],...(data.ctrl?.length>=7?[limit(data.ctrl[6],99999)]:[]),...(data.ctrl?.length>=8?[clamp(data.ctrl[7])]:[])];
const player=(data,t,token)=>JSON.stringify({
 token,t,uid:data.uid,photo:photoState(data.photo),cafe:kitchen(data.cafe),maze:runner(data.maze),name:String(data.name||'Tân binh').replace(/[<>\x00-\x1f]/g,'').trim().slice(0,14)||'Tân binh',
 hero:limit(data.hero,1),look:lookFor(limit(data.hero,1),data.look),gun:clean(data.gun,3,4),
 ctrl:controls(data)
});
const expired='Phòng đã đóng hoặc mã không đúng.';
// The guest still receives a full snapshot, including on a mixed-version
// connection. Only opt-in hosts omit static seat data on the upload.
function expandFrame(row){
 const frame=JSON.parse(row.frame);
 if(frame?.compact&&Array.isArray(frame.p)){
  for(const p of frame.p){
   if(!p||p.bot||!slots.includes(p.id))continue;
   const seat=JSON.parse(row['p'+p.id]||'null');
   if(!seat)continue;
   const {hero,name,look,gun}=seat;
   Object.assign(p,{hero,name,look,gun})
  }
  delete frame.compact
 }
 return frame
}
function packet(row,me,token,inputsOnly=false){
 const inputSync=row.phase==='playing';
 const players=[],track=row.phase==='lobby'&&row.frame?JSON.parse(row.frame):null;
 const self=row.phase==='lobby'&&JSON.parse(row['p'+me]),inCafe=self?.cafe;
 slots.forEach(i=>{if(row['p'+i]){const {token:key,t,uid,...info}=JSON.parse(row['p'+i]);if(row.phase!=='lobby')delete info.cafe;
  else if(info.cafe&&(!inCafe||i===me))info.cafe=info.cafe.free?{active:true,free:true}:{active:true};
  if(row.phase!=='lobby')delete info.maze;
  else if(info.maze&&(!self?.maze||i===me))info.maze={active:true,level:info.maze.level};
  if(row.phase!=='lobby'||track?.duel||Date.now()-t>18000)delete info.photo;
  else if(info.photo&&!self?.photo)info.photo={active:true};
  if(inputSync&&Date.now()-t>400)info.ctrl=[0,0,0,0,0,0];
  players.push(inputsOnly&&inputSync?{id:i,ctrl:info.ctrl}:{id:i,...info})}});
 const shot=track?.photo&&self?.photo&&self.photo.seen!==track.id&&Date.now()<track.at+60000&&
  track.group.some(a=>a.id===me&&a.stamp===self.photo.stamp)?{...track,now:Date.now()}:undefined;
 return answer({code:row.code,me,token,shot,frameDelta:true,roomChat:true,...(inputSync?{inputSync,inputsOnly}:{}),arena:row.arena,round:row.round,phase:row.phase,players,race:track?.duel?{seats:track.seats||2,map:track.map,start:track.start,winner:track.winner,ms:track.ms,now:Date.now()}:null,frame:!track&&me&&row.frame?expandFrame(row):null});
}
const publicIds=new Map();
async function publicId(id){
 if(publicIds.has(id))return publicIds.get(id);
 const fid=(await hashText(id)).slice(0,10);
 if(publicIds.size>=256)publicIds.delete(publicIds.keys().next().value);
 publicIds.set(id,fid);
 return fid
}
// Membership is checked on every read and write. Internal channel keys are
// outside the six-character space used by join, sync and public invitations.
async function roomChat(req,db,d){
 const uid=await sessionId(req,db);
 if(!uid)return error('Đăng nhập để trò chuyện.',401);
 const {code,kind}=d;
 if(typeof code!=='string'||!/^[A-Z0-9]{6}$/.test(code))return error('Mã phòng không hợp lệ.');
 const sql=(query,...args)=>db.prepare(query).bind(...args).first();
 const now=Date.now(),cut=now-chatLifetime;
 let member,key;
 if(kind==='caro'){
  const row=await sql("SELECT a,state FROM duels WHERE code=? AND (a=? OR b=?)",code,uid,uid);
  if(row){
   const s=JSON.parse(row.state);
   if(!s.left)member=s.players[row.a===uid?0:1];
   key='chat:'+code+':'+s.mid
  }
 }else if(kind==='kitchen'||kind==='arena'){
  const live=now-(kind==='kitchen'?45000:50000);
  const row=await sql("SELECT host,phase,p0,p1,p2,p3,p4 FROM rooms WHERE code=? AND touched>=?",code,live);
  if(row&&(kind==='kitchen'?row.phase==='kitchen':['lobby','playing','finished'].includes(row.phase))){
   member=slots.map(i=>JSON.parse(row['p'+i])).find(p=>p?.uid===uid&&p.t>=live);
   if(member)key='chat:'+kind+':'+code+':'+await publicId(row.host)
  }
 }
 if(!member)return error('Bạn đã rời phòng.',403);
 const me=await publicId(uid);
 const text=chatText(d.text);
 const emote=reactions.includes(d.emote)?d.emote:'';
 if(text||emote){
  await db.prepare("INSERT OR IGNORE INTO rooms(code,phase,touched,host,arena,p0,frame) VALUES(?,'chat',?,'chat',0,'{}','[]')").bind(key,now).run()
 }
 for(let attempt=0;attempt<5;attempt++){
  const row=await sql("SELECT arena,frame FROM rooms WHERE code=? AND phase='chat'",key);
  const chat=JSON.parse(row?.frame||'[]').filter(m=>m.at>=cut);
  if(!text&&!emote){
   // A matching tail and count also account for ten-minute expiry.
   if(d.last!==undefined&&d.last===chat.at(-1)?.id&&d.count===chat.length)return answer({me,unchanged:true});
   return answer({me,chat})
  }
  if(!row)break;
  const id=Math.max(now,row.arena+1);
  chat.push({id,from:me,name:member.name,hero:member.hero,text,emote,at:now});
  if(chat.length>chatLimit)chat.shift();
  const changed=await sql("UPDATE rooms SET frame=?,touched=?,arena=? WHERE code=? AND phase='chat' AND arena=? RETURNING arena",JSON.stringify(chat),now,id,key,row.arena);
  if(changed)return answer({me,chat})
 }
 return error('Thử gửi lại nhé.',503)
}
async function plazaRoom(req,db,d){
 const uid=await sessionId(req,db);
 if(!uid)return error('Đăng nhập để xem bạn bè và trò chuyện ở sảnh.',401);
 const now=Date.now(),cut=now-35000,meId=await publicId(uid);
 const saved=await db.prepare("SELECT json_extract(data,'$.hero') AS hero FROM player_saves WHERE id=?").bind(uid).first();
 const hero=saved&&(saved.hero===0||saved.hero===1)?saved.hero:limit(d.hero,1);
 const name=String(d.name||'Tân binh').replace(/[<>\x00-\x1f]/g,'').trim().slice(0,14)||'Tân binh';
 const roomCode=typeof d.roomCode==='string'&&/^[A-Z0-9]{6}$/.test(d.roomCode.toUpperCase())?d.roomCode.toUpperCase():'';
 const text=chatText(d.text);
 const emote=typeof d.emote==='string'&&Object.hasOwn(EMOTES,d.emote)?d.emote:'';
 const target=typeof d.target==='string'&&/^[0-9a-f]{10}$/.test(d.target)?d.target:'';
 const sql=(query,...args)=>db.prepare(query).bind(...args).first();
 await sql("INSERT INTO rooms(code,phase,touched,host,arena,p0,frame) VALUES('PLAZA0','plaza',?,'plaza',0,'{}','{\"users\":[],\"chat\":[],\"seq\":0}') ON CONFLICT(code) DO NOTHING",now);
 let activeUsers=[],chat=[];
 for(let attempt=0;attempt<5;attempt++){
  const row=await sql("SELECT arena,frame FROM rooms WHERE code='PLAZA0' AND phase='plaza'");
  if(!row)return error('Chưa mở được sảnh chung.',503);
  const state=JSON.parse(row.frame||'{}');
  const prevUsers=Array.isArray(state.users)?state.users.filter(u=>u&&u.t>=cut):[];
  chat=Array.isArray(state.chat)?state.chat.filter(m=>m&&m.at>=now-chatLifetime).slice(-chatLimit):[];
  let seq=Number.isInteger(state.seq)?state.seq:0;
  const oldSelf=prevUsers.find(u=>u.id===meId);
  const targetUser=target?prevUsers.find(u=>u.id===target):null;
  const self={id:meId,name,hero,t:now,roomCode,
   emote:emote||(oldSelf&&oldSelf.emoteAt>now-9000?oldSelf.emote:''),
   emoteAt:emote?now:(oldSelf?.emoteAt||0)};
  activeUsers=[self,...prevUsers.filter(u=>u.id!==meId)].slice(0,24);
  if(text||emote){
   seq++;
   chat.push({id:seq,from:meId,name,hero,text,emote,target:targetUser?.id||target,targetName:targetUser?.name||'',roomCode:emote==='invite'?roomCode:'',at:now});
   if(chat.length>chatLimit)chat.splice(0,chat.length-chatLimit)
  }
  const nextFrame=JSON.stringify({users:activeUsers,chat,seq});
  const ok=await sql("UPDATE rooms SET touched=?,arena=arena+1,frame=? WHERE code='PLAZA0' AND phase='plaza' AND arena=? RETURNING arena",now,nextFrame,row.arena);
  if(ok)break;
  if(attempt===4)return error('Sảnh đang đông, thử lại nhé.',409)
 }
 // Auto-friends: list all registered accounts (up to 32 recent) merged with live online presence.
 const onlineMap=new Map(activeUsers.map(u=>[u.id,u]));
 const friends=[];
 try{
  const listRow=await sql(`SELECT json_group_array(json_object('id',id,'name',coalesce(json_extract(data,'$.name'),'Tân binh'),'hero',coalesce(json_extract(data,'$.hero'),0),'updated',updated)) AS rows FROM (SELECT id,data,updated FROM player_saves ORDER BY updated DESC LIMIT 32)`);
  const accounts=JSON.parse(listRow?.rows||'[]');
  const ids=await Promise.all(accounts.map(acc=>publicId(acc.id)));
  for(const [i,acc] of accounts.entries()){
   const fid=ids[i];
   const live=onlineMap.get(fid);
   friends.push({
    id:fid,
    name:live?.name||String(acc.name||'Tân binh').replace(/[<>\x00-\x1f]/g,'').trim().slice(0,14)||'Tân binh',
    hero:live?live.hero:(acc.hero===1?1:0),
    online:!!live,
    roomCode:live?.roomCode||'',
    emote:live?.emote||'',
    emoteAt:live?.emoteAt||0,
    updated:Number(acc.updated)||0
   })
  }
 }catch{}
 for(const u of activeUsers){
  if(!friends.some(f=>f.id===u.id))friends.push({id:u.id,name:u.name,hero:u.hero,online:true,roomCode:u.roomCode,emote:u.emote,emoteAt:u.emoteAt,updated:now})
 }
 friends.sort((a,b)=>(b.online-a.online)||(b.updated-a.updated));
 return answer({me:meId,now,users:friends,chat})
}
export async function room(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return error('Yêu cầu không hợp lệ.',405);
 let d;try{const body=await req.text();if(body.length>40000)return error('Dữ liệu quá lớn.');d=JSON.parse(body)}catch{return error('Dữ liệu không hợp lệ.')}
 if(!d||typeof d!=='object')return error('Lỗi dữ liệu.');
 if(d.op==='capabilities')return answer({protocol:2,roomChat:true,aimPitch:true,frameDelta:true,kitchenSync:!!db.storage?.saveKitchen});
 if(d.op==='pantry')return kitchenRoom(req,db,d);
 if(d.op==='roomChat')return roomChat(req,db,d);
 if(d.op==='plaza')return plazaRoom(req,db,d);
 if(d.op==='create'||d.op==='join'){
  const id=await sessionId(req,db);
  if(!id)return error('Hãy nhập mã chơi trước khi vào phòng.',401);
  const saved=db.storage?await db.storage.readPlayer(id):await db.prepare("SELECT json_extract(data,'$.hero') AS hero FROM player_saves WHERE id=?").bind(id).first();
  if(!saved)return error('Mã chơi không còn hiệu lực.',401);
  d.hero=db.storage?JSON.parse(saved.data).hero:saved.hero;d.uid=id
 }
 else delete d.uid;
 const t=Date.now(),cut=t-50000,code=String(d.code||'').toUpperCase();
 const sql=(query,...args)=>db.prepare(query).bind(...args).first();
 const token=d.uid?crypto.randomUUID():null;
 const profile=token?player(d,t,token):null;
 if(d.op==='create'){
  await db.prepare("DELETE FROM rooms WHERE touched < ? AND phase NOT IN ('kitchen','plaza','chat') OR (phase='chat' AND touched<?)").bind(cut,t-chatLifetime).run();
  for(let j=0;j<5;j++){
   const key=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');
   if(/^\d{6}$/.test(key))continue;
   const row=await sql('INSERT INTO rooms (code,host,touched,arena,p0,frame) VALUES(?,?,?,?,?,?) ON CONFLICT(code) DO NOTHING RETURNING *',key,token,t,limit(d.arena,7),profile,d.duel?JSON.stringify(match(d.duel,key,d.seats)):null);
   if(row)return packet(row,0,token);
  }
  return error('Thử tạo phòng lại nhé.');
 }
 if(!/^[A-Z0-9]{6}$/.test(code))return error('Mã phòng gồm 6 ký tự.');
 if(d.op==='join'){
  // Guard the UPDATE itself so simultaneous joins cannot both claim a seat.
  const unique=slots.map(i=>" AND (json_extract(p"+i+",'$.uid') IS NOT ? OR json_extract(p"+i+",'$.t')<?)").join('');
  const checks=slots.flatMap(()=>[d.uid,cut]);
  for(const i of [1,2,3,4]){
   const access=" AND (CASE WHEN coalesce(json_extract(frame,'$.duel'),0)=1 THEN coalesce(json_extract(frame,'$.seats'),2) ELSE 4 END)>"+i;
   const row=await sql("UPDATE rooms SET p"+i+"=? WHERE code=? AND phase='lobby' AND touched>? AND (p"+i+" IS NULL OR json_extract(p"+i+",'$.t')<?)"+access+unique+" RETURNING *",profile,code,cut,cut,...checks);
   if(row)return packet(row,i,token)
  }
  const r=await sql('SELECT * FROM rooms WHERE code=? AND touched>?',code,cut);
  if(r&&slots.some(i=>{const seat=JSON.parse(r['p'+i]);return seat?.uid===d.uid&&seat.t>=cut}))return error('Bạn đã ở trong phòng này.',409);
  return error(!r?expired:r.phase==='lobby'&&JSON.parse(r.frame)?.duel?'Phòng đua đã đủ '+(JSON.parse(r.frame).seats||2)+' người.':r.phase==='lobby'?'Phòng đã đủ 4 người.':'Trận đang diễn ra. Hãy vào lại sau.');
 }
 const me=limit(d.me,4),key=String(d.token||'');
 if(!key||key.length!==36)return error(expired,403);
 const where=" WHERE phase!='kitchen' AND code=? AND touched>? AND json_extract(p"+me+",'$.token')=?";
 if(d.op==='leave'){
  await db.prepare((me?'UPDATE rooms SET p'+me+'=NULL':'DELETE FROM rooms')+where).bind(code,cut,key).run();
  return answer({ok:true})
 }
 if(d.op==='snap'){
  // While in the lobby frame holds either a race or the latest group portrait.
  // Use only authenticated seat state, never names, dishes or poses from the photographer.
  const row=await sql("SELECT * FROM rooms"+where+" AND phase='lobby'",code,cut,key);
  if(!row)return error(expired,404);
  const last=JSON.parse(row.frame);
  if(last?.duel)return error('Hãy về sảnh để chụp nhóm.');
  if(last?.photo&&last.at+1200>t)return error('Máy ảnh đang đếm ngược.',409);
  const group=[],checks=[],values=[];
  for(const i of slots){
   const p=JSON.parse(row['p'+i]),c=p?.photo;
   if(!c||p.t<t-18000)continue;
   if(!c.ready||c.stamp!==d.stamps?.[i])return error('Có bạn đang đổi dáng. Chờ mọi người sẵn sàng nhé!',409);
   const look=p.look.slice();look[37]=c.face;look[38]=c.pose;if(!c.mouth)look[40]=0;
   group.push({id:i,stamp:c.stamp,hero:p.hero,name:p.name,look,dish:c.dish});
   checks.push("json_extract(p"+i+",'$.photo.stamp')=? AND json_extract(p"+i+",'$.photo.ready')=1");
   values.push(c.stamp)
  }
  if(group.length<2||!group.some(a=>a.id===me))return error('Cần ít nhất 2 người trong khung hình.');
  if(last?.photo&&group.some(p=>last.group.some(q=>q.id===p.id&&q.stamp===p.stamp)))return error('Hãy chọn Chụp lại và sẵn sàng cho ảnh tiếp theo.',409);
  const shot={photo:true,at:t+3200,id:crypto.randomUUID(),by:me,group,style:composition(d.style)};
  const changed=await sql("UPDATE rooms SET frame=?"+where+" AND phase='lobby' AND frame IS ? AND "+checks.join(' AND ')+" RETURNING *",JSON.stringify(shot),code,cut,key,row.frame,...values);
  return changed?packet(changed,me,key):error('Nhóm vừa thay đổi. Hãy thử lại.',409)
 }
 if(d.op==='duel'&&me===0){
  const track=match(d.duel,code,d.seats);
  const free=slots.slice(track.seats).map(i=>" AND p"+i+" IS NULL").join('');
  const duel=await sql("UPDATE rooms SET frame=?,p0=json_remove(p0,'$.maze')"+where+" AND phase='lobby' AND coalesce(json_extract(frame,'$.duel'),0)=0"+free+" RETURNING *",JSON.stringify(track),code,cut,key);
  return duel?packet(duel,me,key):error('Hãy chọn đủ chỗ cho tất cả thành viên trong phòng.')
 }
 if(!['sync','start','finish','reset'].includes(d.op))return error('Thao tác không hợp lệ.');
 if(me&&d.op!=='sync')return error('Chỉ chủ phòng có thể bắt đầu.');
 // Use the original seat's character on every sync, independent of client input.
 // New clients send controls only after a full snapshot of this round.
 // Keep the authenticated profile in its seat, even if the host just reset.
 const inputsOnly=d.op==='sync'&&d.inputsOnly===true;
 const fields=inputsOnly?["p"+me+"=json_set(p"+me+",'$.t',?,'$.ctrl',json(?))"]:
  ["p"+me+"=json_set(?,'$.hero',json_extract(p"+me+",'$.hero'),'$.uid',json_extract(p"+me+",'$.uid'))"];
 const args=inputsOnly?[t,JSON.stringify(controls(d))]:[player(d,t,key)];
 let guard='';
 if(!me){
  fields.push('touched=?','arena=?');args.push(t,limit(d.arena,7));
  for(let i=1;i<slots.length;i++){fields.push("p"+i+"=CASE WHEN json_extract(p"+i+",'$.t')<? THEN NULL ELSE p"+i+" END");args.push(cut)}
  if(d.op==='start'){guard=" AND phase='lobby' AND coalesce(json_extract(frame,'$.duel'),0)=0";fields.push("phase='playing'","round=round+1","frame=NULL")}
  else if(d.op==='reset'){guard=" AND phase!='lobby'";fields.push("phase='lobby'","frame=NULL")}
  else if(d.frame){guard=" AND phase='playing'";
   fields.push('frame=?');args.push(JSON.stringify(d.frame));
   if(d.op==='finish')fields.push("phase='finished'");
  }
 }
 let row=await sql('UPDATE rooms SET '+fields.join(',')+where+guard+' RETURNING *',...args,code,cut,key);
 if(!row)return error(expired,404);
 let justFinished=false;
 if(row.phase==='lobby'&&row.frame&&d.op==='sync'){
  const duel=JSON.parse(row.frame);
  if(duel.duel&&duel.winner===null){
   const runners=slots.slice(0,duel.seats||2).map(i=>JSON.parse(row['p'+i]));
   const live=runners.every(p=>p&&p.t>=cut&&p.maze?.ready&&p.maze.level===duel.map);
   let change=false;
   if(!duel.start&&live){duel.start=t+3700;change=true}
   else if(duel.start&&!live){duel.start=0;change=true}
   else if(live&&duel.start&&t>=duel.start+700){
    const at=runners[me].maze;
    if(Math.hypot(at.x/100-duel.gate.x,at.z/100-duel.gate.z)<.45){
     duel.ms=t-duel.start;duel.winner=me;change=true;justFinished=true
    }
   }
   if(change){
    // Compare and swap so two finish requests cannot both win.
    row=await sql("UPDATE rooms SET frame=?"+where+" AND phase='lobby' AND frame=? RETURNING *",JSON.stringify(duel),code,cut,key,row.frame)||await sql("SELECT * FROM rooms"+where,code,cut,key);
    if(!row)return error(expired,404)
   }
  }
 }
 const track=row.phase==='lobby'&&row.frame?JSON.parse(row.frame):null;
 const raceDone=track?.duel&&track.winner!==null;
 if(raceDone&&justFinished||row.phase==='finished'&&d.op==='finish'){
  const members=slots.map(id=>({id,uid:JSON.parse(row['p'+id])?.uid})).filter(q=>q.uid);
  if(members.length>=2&&new Set(members.map(q=>q.uid)).size===members.length){
   if(raceDone)await recordPoints(db,'maze-'+await hashText(row.host)+'-'+track.start,'maze',members,track.winner);
   else{
    const frame=JSON.parse(row.frame),players=frame?.p;
    if(frame?.time===0&&Array.isArray(players)&&players.length===members.length&&members.every(q=>players.some(p=>p?.id===q.id&&!p.bot&&Number.isInteger(p.k)&&p.k>=0&&p.k<=10&&Number.isInteger(p.d)&&p.d>=0))&&players.reduce((v,p)=>v+p.k-p.d,0)===0){
     const [a,b]=players.slice().sort((a,b)=>b.k-a.k||a.d-b.d);
     await recordPoints(db,'arena-'+await hashText(row.host)+'-'+row.round,'arena',members,a.k===b.k&&a.d===b.d?-1:a.id)
    }
   }
  }
 }
 return packet(row,me,key,inputsOnly)
}
// The former 24-character card can only be imported while choosing a new PIN.
async function priorSave(db,card,source){
 if(!/^[A-HJ-NP-Z2-9]{24}$/.test(card))return null;
 const old=await db.prepare('SELECT data FROM player_saves WHERE id=?').bind(await hashText(card)).first();
 if(old)return JSON.parse(old.data);
 if(db.local||source!=='island')return null;
 const res=await fetch('https://chibi-blast-dao-nang.thi-n-l-1697.chatgpt.site/api/profile',{
  method:'POST',headers:{'content-type':'application/json','X-Player-Key':card},
  body:JSON.stringify({op:'load'}),redirect:'error',signal:AbortSignal.timeout(7000)
 });
 if(res.status===401)return null;
 if(!res.ok)throw new Error('Legacy service unavailable');
 return (await res.json()).data
}
export async function profile(req,db,ip='local',original=null){
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return error('Yêu cầu không hợp lệ.',405);
 const body=await req.text();if(body.length>950000)return error('Sổ món quá lớn. Hãy xóa bớt công thức.',413);
 let p;try{p=JSON.parse(body)}catch{return error('Dữ liệu không hợp lệ.')}
 if(!['new','load','save','secure'].includes(p?.op))return error('Yêu cầu không hợp lệ.');
 const key=await siteKey(db);
 let id,imported;
 if(p.op==='save'){
  id=await sessionId(req,db);
  if(!id)return error('Phiên đã hết hạn. Nhập lại mã chơi để lưu tiếp.',401)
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
  if(original&&p.op==='new')return error('Hãy chọn tên tài khoản mới.');
  if(!/^\d{6}$/.test(pin))return error('Mã chơi phải gồm đúng 6 chữ số.',400);
  id=await mac(key,'player:'+pin);
  }
  const valid=typeof p.password==='string'&&p.password.trim().length>=6&&p.password.length<=96;
  if(p.op!=='load'&&!valid)return error('Mật khẩu cần từ 6 đến 96 ký tự.');
  const existing=db.storage?await db.storage.readPlayer(id):await db.prepare('SELECT rev,data,updated,verifier FROM player_saves WHERE id=?').bind(id).first();
  if(!existing&&original&&account===null&&p.op!=='new'&&p.legacy===true){
   // Only the dedicated legacy sign-in sends credentials to the original game.
   imported=await original(pin,p);
   if(imported.failure)return imported.failure;
   if(!valid)return error('Tài khoản hoặc mật khẩu chưa đúng.',401)
  }else if(p.op==='load'||p.op==='secure'){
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
 let u=imported?.data??p.data;
 if(!imported&&p.op==='new'&&p.card){
  u=await priorSave(db,p.card,p.source);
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
 if(p.op==='new'||imported){
  const verifier=await passwordDigest(p.password);
  const row=db.storage?await db.storage.writePlayer({id,data,updated:now,verifier,rev:imported?.rev||1})
   :await db.prepare('INSERT INTO player_saves(id,data,updated,verifier,rev) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING RETURNING rev').bind(id,data,now,verifier,imported?.rev||1).first();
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
 const current=await db.prepare("SELECT rev,json_extract(data,'$.hero') AS hero FROM player_saves WHERE id=?").bind(id).first();
 if(current&&current.hero!==u.hero)return error('Mỗi mã chỉ dùng được một nhân vật. Hãy tải lại trang.',403);
 return answer({error:'Thiết bị khác đã lưu bản mới hơn.',rev:current?.rev},409)
}

async function serve(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/api/duel'){try{return await duelApi(request,env.DB)}catch{return error('Chưa kết nối được bảng đấu.',503)}}
  if(url.pathname==='/api/profile'){try{return await profile(request,env.DB,request.headers.get('cf-connecting-ip')||'local',env.DB?.local?null:readOriginal)}catch{return error('Chưa kết nối được kho lưu game.',503)}}
  if(url.pathname==='/api/room'){
   try{return await room(request,env.DB)}catch{return error('Chưa kết nối được phòng. Vui lòng thử lại.',503)}
  }
  return asset(url.pathname);
}
// Only our published game may access the API from a different origin.
// The client uses game-specific headers, never another site's cookies.
const gameOrigin='https://biti1903.github.io';
const endpoints=new Set(['/api/room','/api/duel','/api/profile']);
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(!endpoints.has(path)||request.headers.get('Origin')!==gameOrigin)return serve(request,env);
  const headers={
   'Access-Control-Allow-Origin':gameOrigin,
   'Access-Control-Allow-Methods':'POST',
   'Access-Control-Allow-Headers':'Content-Type, X-Game-Session, X-Player-Key',
   'Access-Control-Max-Age':'600',
   'Vary':'Origin'
  };
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
  const response=await serve(request,env);
  for(const [key,value] of Object.entries(headers))response.headers.set(key,value);
  return response
 }
};

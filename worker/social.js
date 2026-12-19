import {chatLimit,chatLifetime,chatText,EMOTES,reactions} from '../public/chat.js';
import {hashText,sessionId} from './access.js';
import {answer,error,limit,slots} from './responses.js';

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
export async function roomChat(req,db,d){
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
export async function plazaRoom(req,db,d){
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
  if(!text&&!emote&&oldSelf&&now-oldSelf.t<16000&&oldSelf.name===name&&oldSelf.hero===hero&&oldSelf.roomCode===roomCode)break;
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

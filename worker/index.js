/* global asset */
import {roomChat,plazaRoom} from './social.js';
import {answer,error,limit,slots} from './responses.js';
import {handleProfile} from './profiles.js';
import {kitchenRoom} from './pantry.js';
import {duelApi,recordPoints} from './ranked.js';
import {bloomMapCount} from '../public/arena-config.js';
import {lookFor} from '../public/closet.js';
import {hashText,sessionId} from './access.js';
import {chatLifetime} from '../public/chat.js';
import {garden,runner} from '../public/garden.js';
const clamp=x=>Math.min(1,Math.max(-1,Number(x)||0));
const clean=(a,n,max)=>Array.from({length:n},(_,i)=>limit(a?.[i],max));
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
 token,t,uid:data.uid,
 activity:['caro','kitchen'].includes(data.activity?.kind)&&typeof data.activity.code==='string'&&/^[A-Z0-9]{6}$/.test(data.activity.code)?{kind:data.activity.kind,code:data.activity.code}:undefined,
 photo:photoState(data.photo),cafe:kitchen(data.cafe),maze:runner(data.maze),name:String(data.name||'Tân binh').replace(/[<>\x00-\x1f]/g,'').trim().slice(0,14)||'Tân binh',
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
 return answer(roomState(row,me,token,inputsOnly))
}
export function liveFrame(row,me,data){
 const seat=JSON.parse(row['p'+me]);
 seat.t=Date.now();seat.ctrl=controls(data);
 row['p'+me]=JSON.stringify(seat);
 if(!me&&data.frame)row.frame=JSON.stringify(data.frame);
 return roomState(row,me,undefined,true)
}
function roomState(row,me,token,inputsOnly){
 const inputSync=row.phase==='playing';
 const players=[],track=row.phase==='lobby'&&row.frame?JSON.parse(row.frame):null;
 const self=row.phase==='lobby'&&JSON.parse(row['p'+me]),inCafe=self?.cafe;
 slots.forEach(i=>{if(row['p'+i]){const {token:key,t,uid,...info}=JSON.parse(row['p'+i]);if(row.phase!=='lobby')delete info.cafe;
  else if(info.cafe&&(!inCafe||i===me))info.cafe=info.cafe.free?{active:true,free:true}:{active:true};
  if(i!==0||row.phase!=='lobby'||Date.now()-t>18000)delete info.activity;
  if(row.phase!=='lobby')delete info.maze;
  else if(info.maze&&(!self?.maze||i===me))info.maze={active:true,level:info.maze.level};
  if(row.phase!=='lobby'||track?.duel||Date.now()-t>18000)delete info.photo;
  else if(info.photo&&!self?.photo)info.photo={active:true};
  if(inputSync&&Date.now()-t>400)info.ctrl=[0,0,0,0,0,0];
  players.push(inputsOnly&&inputSync?{id:i,ctrl:info.ctrl}:{id:i,...info})}});
 const shot=track?.photo&&self?.photo&&self.photo.seen!==track.id&&Date.now()<track.at+60000&&
  track.group.some(a=>a.id===me&&a.stamp===self.photo.stamp)?{...track,now:Date.now()}:undefined;
 return {code:row.code,me,token,shot,frameDelta:true,roomChat:true,...(inputSync?{inputSync,inputsOnly}:{}),arena:row.arena,round:row.round,phase:row.phase,players,race:track?.duel?{seats:track.seats||2,map:track.map,start:track.start,winner:track.winner,ms:track.ms,now:Date.now()}:null,frame:!track&&me&&row.frame?expandFrame(row):null};
}
export async function room(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return error('Yêu cầu không hợp lệ.',405);
 let d;try{const body=await req.text();if(body.length>40000)return error('Dữ liệu quá lớn.');d=JSON.parse(body)}catch{return error('Dữ liệu không hợp lệ.')}
 if(!d||typeof d!=='object')return error('Lỗi dữ liệu.');
 if(d.op==='capabilities')return answer({protocol:2,roomChat:true,aimPitch:true,frameDelta:true,kitchenSync:!!db.storage?.saveKitchen||typeof db.batch==='function'});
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
  await db.prepare("DELETE FROM rooms WHERE phase NOT IN ('kitchen','plaza') AND touched<? AND (phase!='chat' OR touched<?)").bind(cut,t-chatLifetime).run();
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
 if(d.op==='sync'&&!inputsOnly&&!d.maze&&!d.photo&&!d.cafe&&!d.frame){
  // Steady lobby: reads do not have to rewrite a seat or all of its peers.
  const original=await sql("SELECT * FROM rooms"+where,code,cut,key);
  if(original&&original.phase==='lobby'&&!original.frame&&(me||original.arena===limit(d.arena,7))){
   const seat=JSON.parse(original['p'+me]);
   if(t-seat.t<12000&&player({...d,uid:seat.uid,hero:seat.hero},seat.t,key)===original['p'+me])
    return packet(original,me,key)
  }
 }
 const fields=inputsOnly?["p"+me+"=json_set(p"+me+",'$.t',?,'$.ctrl',json(?))"]:
  ["p"+me+"=json_set(?,'$.hero',json_extract(p"+me+",'$.hero'),'$.uid',json_extract(p"+me+",'$.uid'))"];
 const args=inputsOnly?[t,JSON.stringify(controls(d))]:[player(d,t,key)];
 let guard='';const guardArgs=[];
 if(!me){
  fields.push('touched=?','arena=?');args.push(t,limit(d.arena,7));
  for(let i=1;i<slots.length;i++){fields.push("p"+i+"=CASE WHEN json_extract(p"+i+",'$.t')<? THEN NULL ELSE p"+i+" END");args.push(cut)}
  if(d.op==='start'){guard=" AND phase='lobby' AND coalesce(json_extract(frame,'$.duel'),0)=0";fields.push("phase='playing'","round=round+1","frame=?");
   const boom=limit(d.boom,bloomMapCount);args.push(boom?JSON.stringify({boom,seed:limit(d.seed,2147483647)}):null)
  }
  else if(d.op==='reset'){guard=" AND phase!='lobby'";fields.push("phase='lobby'","frame=NULL")}
  else if(d.frame){guard=" AND phase='playing'";
   fields.push('frame=?');args.push(JSON.stringify(d.frame));
   if(d.op==='finish'){
    fields.push("phase='finished'");
    if(d.round!=null){guard+=' AND round=?';guardArgs.push(d.round)}
   }
  }
 }
 let row=await sql('UPDATE rooms SET '+fields.join(',')+where+guard+' RETURNING *',...args,code,cut,key,...guardArgs);
 // A lost response must replay the stored frame, never replace the winner.
 if(!row&&!me&&d.op==='finish'){
  row=await sql("SELECT * FROM rooms"+where+" AND phase='finished' AND round=?",code,cut,key,d.round??-1);
 }
 if(!row)return error(expired,404);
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
     duel.ms=t-duel.start;duel.winner=me;change=true;
     // Preserve the finishers until the idempotent score write is acknowledged.
     duel.pending=runners.map(({uid},id)=>({id,uid}))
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
 if(raceDone&&track.pending||row.phase==='finished'&&d.op==='finish'){
  const members=raceDone?track.pending:slots.map(id=>({id,uid:JSON.parse(row['p'+id])?.uid})).filter(q=>q.uid);
  if(members.length>=2&&new Set(members.map(q=>q.uid)).size===members.length){
   if(raceDone)await recordPoints(db,'maze-'+await hashText(row.host)+'-'+track.start,'maze',members,track.winner);
   else{
    const frame=JSON.parse(row.frame),players=frame?.p;
    if(frame?.boom&&frame.boom<=bloomMapCount&&Number.isInteger(frame.winner)&&Array.isArray(players)&&players.length===members.length&&
       members.every(q=>players.some(p=>p?.id===q.id&&!p.bot&&Number.isInteger(p.hp)&&p.hp>=0&&p.hp<=3))){
     const alive=players.filter(p=>p.hp>0).sort((a,b)=>b.hp-a.hp);
     const winner=alive.length&&alive[0].hp!==alive[1]?.hp?alive[0].id:-1;
     if(winner===frame.winner&&(frame.time===0||alive.length<=1))
      await recordPoints(db,'bloom-'+await hashText(row.host)+'-'+row.round,'bloom',members,winner)
    }
    if(!frame?.boom&&frame?.time===0&&Array.isArray(players)&&players.length===members.length&&members.every(q=>players.some(p=>p?.id===q.id&&!p.bot&&Number.isInteger(p.k)&&p.k>=0&&p.k<=10&&Number.isInteger(p.d)&&p.d>=0))&&players.reduce((v,p)=>v+p.k-p.d,0)===0){
     const [a,b]=players.slice().sort((a,b)=>b.k-a.k||a.d-b.d);
     await recordPoints(db,'arena-'+await hashText(row.host)+'-'+row.round,'arena',members,a.k===b.k&&a.d===b.d?-1:a.id)
    }
   }
  }
  if(raceDone){
   await db.prepare("UPDATE rooms SET frame=json_remove(frame,'$.pending') WHERE code=? AND phase='lobby' AND frame=?").bind(code,row.frame).run()
  }
 }
 return packet(row,me,key,inputsOnly)
}
export async function profile(req,db,ip,fresh){
 return handleProfile(req,db,ip,fresh)
}
async function serve(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/api/duel'){try{return await duelApi(request,env.DB)}catch{return error('Chưa kết nối được bảng đấu.',503)}}
  if(url.pathname==='/api/profile'){try{return await profile(request,env.DB,request.headers.get('cf-connecting-ip')||'local',env.D1_FRESH===true)}catch{return error('Chưa kết nối được kho lưu game.',503)}}
  if(url.pathname==='/api/room'){
   try{return await room(request,env.DB)}catch{return error('Chưa kết nối được phòng. Vui lòng thử lại.',503)}
  }
  return typeof asset==='function'?asset(url.pathname):new Response(null,{status:404});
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

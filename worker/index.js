const answer=(body,status=200)=>Response.json(body,{status,headers:{'cache-control':'no-store'}});
const error=(message,status=400)=>answer({error:message},status);
const limit=(x,n=3)=>Math.max(0,Math.min(n,Number(x)|0));
const clamp=x=>Math.min(1,Math.max(-1,Number(x)||0));
const clean=(a,n,max)=>Array.from({length:n},(_,i)=>limit(a?.[i],max));
const slots=[0,1,2,3];
function kitchen(c){
 if(!c||typeof c!=='object')return undefined;
 const stage=['edit','cooking','done','served'].includes(c.stage)?c.stage:'walk';
 const dish=stage!=='walk'&&typeof c.dish==='string'&&c.dish.length<=25000?c.dish:'';
 return {x:Math.max(70,limit(c.x,930)),y:Math.max(620,limit(c.y,880)),dir:c.dir===-1?-1:1,stage,dish}
}
function matchRules(value={}) {
 return {
  duration:[60,90,120].includes(value?.duration)?value.duration:90,
  goal:[5,10,15].includes(value?.goal)?value.goal:10,
  bots:[1,2,3].includes(value?.bots)?value.bots:3,
  difficulty:[0,1,2].includes(value?.difficulty)?value.difficulty:1
 };
}
function outfit(value) {
 const core=clean(value,7,3);
 if(!Array.isArray(value)||value.length===7)return core;
 const original=core.concat([4,9,9,9,3,3].map((max,i)=>limit(value[7+i],max)));
 if(value.length<=13)return original;
 return original.concat([6,5,4,9,4,3,3,1].map((max,i)=>limit(value[13+i],max)));
}
function messages(list){
 if(!Array.isArray(list))return [];
 return list.slice(-3).filter(m=>typeof m?.text==='string'&&typeof m.id==='string'&&/^[a-f0-9-]{36}$/.test(m.id))
  .map(m=>({id:m.id,to:m.to===-1?-1:limit(m.to),text:m.text.replace(/[<>\x00-\x1f]/g,'').slice(0,90)}))
}
const player=(data,t,token)=>JSON.stringify({
 messages:messages(data.messages),rating:{count:limit(data.rating?.count,100000),sum:limit(data.rating?.sum,5*limit(data.rating?.count,100000))},
 token,t,cafe:kitchen(data.cafe),name:String(data.name||'Tân binh').replace(/[<>\x00-\x1f]/g,'').trim().slice(0,14)||'Tân binh',
 hero:limit(data.hero),look:outfit(data.look),rules:matchRules(data.rules),gun:clean(data.gun,3,4),
 ctrl:[clamp(data.ctrl?.[0]),clamp(data.ctrl?.[1]),clamp(data.ctrl?.[2]),clamp(data.ctrl?.[3]),+!!data.ctrl?.[4],+!!data.ctrl?.[5],
  ...(data.ctrl?.length>=8?[limit(data.ctrl[6],65535),limit(data.ctrl[7],65535)]:[])]
});
const expired='Phòng đã đóng hoặc mã không đúng.';
function packet(row,me,token){
 const players=[];
 const inCafe=row.phase==='lobby'&&JSON.parse(row['p'+me])?.cafe;
 slots.forEach(i=>{if(row['p'+i]){const {token:key,t,...info}=JSON.parse(row['p'+i]);if(row.phase!=='lobby')delete info.cafe;
  else if(info.cafe&&(!inCafe||i===me))info.cafe={active:true};
  players.push({id:i,...info})}});
 return answer({code:row.code,me,token,arena:row.arena,round:row.round,phase:row.phase,players,frame:me&&row.frame?JSON.parse(row.frame):null});
}
export async function room(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return error('Yêu cầu không hợp lệ.',405);
 let d;try{const body=await req.text();if(body.length>40000)return error('Dữ liệu quá lớn.');d=JSON.parse(body)}catch{return error('Dữ liệu không hợp lệ.')}
 if(!d||typeof d!=='object')return error('Lỗi dữ liệu.');
 const t=Date.now(),cut=t-50000,token=crypto.randomUUID(),code=String(d.code||'').toUpperCase();
 const sql=(query,...args)=>db.prepare(query).bind(...args).first();
 const profile=player(d,t,token);
 if(d.op==='create'){
  await db.prepare('DELETE FROM rooms WHERE touched < ?').bind(cut).run();
  for(let j=0;j<5;j++){
   const key=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');
   const row=await sql('INSERT OR IGNORE INTO rooms (code,host,touched,arena,p0) VALUES(?,?,?,?,?) RETURNING *',key,token,t,limit(d.arena,3),profile);
   if(row)return packet(row,0,token);
  }
  return error('Thử tạo phòng lại nhé.');
 }
 if(!/^[A-Z0-9]{6}$/.test(code))return error('Mã phòng gồm 6 ký tự.');
 if(d.op==='join'){
  for(const i of [1,2,3]){
   const row=await sql("UPDATE rooms SET p"+i+"=? WHERE code=? AND phase='lobby' AND touched>? AND (p"+i+" IS NULL OR json_extract(p"+i+",'$.t')<?) RETURNING *",profile,code,cut,cut);
   if(row)return packet(row,i,token)
  }
  const r=await sql('SELECT phase FROM rooms WHERE code=? AND touched>?',code,cut);
  return error(!r?expired:r.phase==='lobby'?'Phòng đã đủ 4 người.':'Trận đang diễn ra. Hãy vào lại sau.');
 }
 const me=limit(d.me),key=String(d.token||'');
 if(!key||key.length!==36)return error(expired,403);
 const where=" WHERE code=? AND touched>? AND json_extract(p"+me+",'$.token')=?";
 if(d.op==='leave'){
  await db.prepare((me?'UPDATE rooms SET p'+me+'=NULL':'DELETE FROM rooms')+where).bind(code,cut,key).run();
  return answer({ok:true})
 }
 if(!['sync','start','finish','reset'].includes(d.op))return error('Thao tác không hợp lệ.');
 if(me&&d.op!=='sync')return error('Chỉ chủ phòng có thể bắt đầu.');
 let fields=['p'+me+'=?'],args=[player(d,t,key)],guard='';
 if(!me){
  fields.push('touched=?','arena=?');args.push(t,limit(d.arena,3));
  for(let i=1;i<4;i++){fields.push("p"+i+"=CASE WHEN json_extract(p"+i+",'$.t')<? THEN NULL ELSE p"+i+" END");args.push(cut)}
  if(d.op==='start'){guard=" AND phase='lobby'";fields.push("phase='playing'","round=round+1","frame=NULL")}
  else if(d.op==='reset'){fields.push("phase='lobby'","frame=NULL")}
  else if(d.frame){
   fields.push('frame=?');args.push(JSON.stringify(d.frame));
   if(d.op==='finish')fields.push("phase='finished'");
  }
 }
 const row=await sql('UPDATE rooms SET '+fields.join(',')+where+guard+' RETURNING *',...args,code,cut,key);
 if(!row)return error(expired,404);
 return packet(row,me,key)
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/api/room'){
   try{return await room(request,env.DB)}catch{return error('Chưa kết nối được phòng. Vui lòng thử lại.',503)}
  }
  return asset(url.pathname);
 }
};

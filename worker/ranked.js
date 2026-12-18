import {side,winningLine} from '../public/caro.js';
import {sessionId} from './access.js';
import {card,review} from '../public/service.js';
import {unpack} from '../public/cafe-net.js';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}});
const fail=(error,status=400)=>reply({error},status);
const kinds=['caro','pizza','tea'];
const viewName=v=>String(v||'Bạn chơi').replace(/[<>\x00-\x1f]/g,'').trim().slice(0,14);
const single=(db,q,...v)=>db.prepare(q).bind(...v).first();
const update=(db,q,...v)=>db.prepare(q).bind(...v).run();
// One row per participant per game. Repeated polls and concurrent finishes are idempotent.
export async function recordPoints(db,mid,kind,players,winner){
 if(players.length<2||players.some(p=>!p?.uid)||new Set(players.map(p=>p.uid)).size!==players.length)return;
 if(winner!==-1&&!players.some(p=>p.id===winner))return;
 const params=players.flatMap(p=>[mid,p.uid,kind,winner===-1?1:p.id===winner?3:0]);
 const inserted=await update(db,'INSERT OR IGNORE INTO match_points(match_id,player,kind,points) VALUES '+players.map(()=>'(?,?,?,?)').join(','),...params);
 if(db.storage&&inserted.changes){
  db.storage.queuePoints(params);
  await db.storage.flush()
 }
}
async function ranking(db,id,kind){
 if(['diff','color','mazeSolo'].includes(kind)){
  const stageExpr=kind==='diff'
   ?"CAST(coalesce(json_extract(data,'$.diffBest'),0) AS INTEGER)"
   :kind==='color'
   ?"CAST(coalesce(json_extract(data,'$.colorBest'),0) AS INTEGER)"
   :"CAST(coalesce(json_extract(data,'$.mazeStages'),(CASE WHEN json_extract(data,'$.gardenTimes.solo1')>0 THEN 1 ELSE 0 END)+(CASE WHEN json_extract(data,'$.gardenTimes.solo2')>0 THEN 1 ELSE 0 END)+(CASE WHEN json_extract(data,'$.gardenTimes.solo3')>0 THEN 1 ELSE 0 END)) AS INTEGER)";
  const timeExpr=kind==='diff'
   ?"CAST(coalesce(json_extract(data,'$.diffBestTime'),0) AS REAL)"
   :kind==='color'
   ?"CAST(coalesce(json_extract(data,'$.colorBestTime'),0) AS REAL)"
   :"CAST(coalesce(json_extract(data,'$.mazeBestTime'),round((coalesce(json_extract(data,'$.gardenTimes.solo1'),0)+coalesce(json_extract(data,'$.gardenTimes.solo2'),0)+coalesce(json_extract(data,'$.gardenTimes.solo3'),0))/1000.0,1)) AS REAL)";
  const query=`WITH scores AS (
   SELECT id AS player,data,${stageExpr} AS stages,${timeExpr} AS sec FROM player_saves WHERE ${stageExpr}>0
  ), ranked AS (
   SELECT player,data,stages,sec,
   rank() OVER (ORDER BY stages DESC, CASE WHEN sec>0 THEN sec ELSE 999999 END ASC) pos,
   row_number() OVER (ORDER BY stages DESC, CASE WHEN sec>0 THEN sec ELSE 999999 END ASC, player) seq FROM scores
  )
  SELECT json_group_array(json_object('rank',pos,'name',coalesce(json_extract(data,'$.name'),'Bạn chơi'),'hero',json_extract(data,'$.hero'),'stages',stages,'time',sec,'me',player=?)) AS rows
  FROM (SELECT * FROM ranked WHERE seq<=20 OR player=? ORDER BY seq)`;
  const result=await single(db,query,id,id);
  const rows=JSON.parse(result?.rows||'[]').map(v=>({...v,name:viewName(v.name)}));
  return reply({mode:'stage',rows})
 }
 const cat=['caro','bep','arena','maze'].includes(kind)?kind:'all';
 const query=`WITH scores AS (
 SELECT player,SUM(points) pts,COUNT(*) games,SUM(points=3) wins FROM match_points WHERE (?='all' OR kind=?) GROUP BY player
 ), ranked AS (
 SELECT player,pts,games,wins,rank() OVER (ORDER BY pts DESC,wins DESC) pos,
 row_number() OVER (ORDER BY pts DESC,wins DESC,player) seq FROM scores)
 SELECT json_group_array(json_object('rank',pos,'name',coalesce(json_extract(data,'$.name'),'Bạn chơi'),'hero',json_extract(data,'$.hero'),'pts',pts,'games',games,'wins',wins,'me',player=?)) AS rows
 FROM (SELECT ranked.*,p.data FROM ranked JOIN player_saves p ON p.id=player WHERE seq<=20 OR player=? ORDER BY seq)`;
 const result=await single(db,query,cat,cat,id,id);
 return reply({mode:'pvp',rows:JSON.parse(result.rows).map(v=>({...v,name:viewName(v.name)}))})
}
const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),i=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[i%32]).join('');
const playerAt=(r,id)=>r.a===id?0:r.b===id?1:-1;
function freshRound(kind,n=0){
 return {mid:crypto.randomUUID(),kind,n,turn:n%2,board:kind==='caro'?Array(side*side).fill(0):[],last:-1,seq:0,
  order:crypto.getRandomValues(new Uint8Array(1))[0]%12,ready:[false,false],start:0,until:0,winner:null,again:[false,false],plates:[null,null]}
}
function settle(s,t){
 if(s.kind==='caro'||s.winner!==null||!s.start)return;
 const [a,b]=s.plates;
 if((!a||!b)&&t<s.until)return;
 if(!a&&!b){s.cancelled=true;s.winner=-1;return}
 if(!a||!b)s.winner=a?0:1;
 else s.winner=a.stars!==b.stars?+(b.stars>a.stars):a.ms===b.ms?-1:+(b.ms<a.ms)
}
async function results(db,r,s){
 if(s.winner===null||s.cancelled||!r.b)return;
 await recordPoints(db,s.mid,s.kind==='caro'?'caro':'bep',[{uid:r.a,id:0},{uid:r.b,id:1}],s.winner)
}
export async function duelApi(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return fail('Yêu cầu không hợp lệ.',405);
 const id=await sessionId(req,db);
 if(!id)return fail('Đăng nhập lại để đấu hạng.',401);
 const body=await req.text();if(body.length>32000)return fail('Món quá lớn.',413);
 let d;try{d=JSON.parse(body)}catch{return fail('Dữ liệu không hợp lệ.')}
 if(!d||typeof d!=='object')return fail('Dữ liệu không hợp lệ.');
 if(d.op==='rank')return ranking(db,id,d.kind);
 const t=Date.now(),kind=d.kind,code=String(d.code||'').toUpperCase();
 const who=db.storage&&['find','join','create'].includes(d.op)?JSON.parse((await db.storage.readPlayer(id))?.data||'null'):await single(db,"SELECT json_extract(data,'$.name') name,json_extract(data,'$.hero') hero FROM player_saves WHERE id=?",id);
 if(!who)return fail('Cần đăng nhập.',401);
 const self={name:viewName(who.name),hero:who.hero===1?1:0};
 const send=(r,s=JSON.parse(r.state))=>reply({code:r.code,me:playerAt(r,id),now:t,...s});
 if(d.op==='join'||d.op==='find'||d.op==='create'){
  if(d.op!=='join'&&!kinds.includes(kind))return fail('Chọn trò chơi.');
  if(d.op==='join'&&!/^[A-Z0-9]{6}$/.test(code))return fail('Mã phòng gồm 6 ký tự.');
  if(d.op!=='create'){
   const r=await single(db,`UPDATE duels SET b=?,open=0,touched=?,state=json_set(state,'$.players[1]',json(?))
    WHERE code=(SELECT code FROM duels WHERE b IS NULL AND a<>? AND touched>? AND (CASE WHEN ?='join' THEN code=? ELSE open=1 AND kind=? END)
    ORDER BY touched LIMIT 1) AND b IS NULL RETURNING *`,id,t,JSON.stringify(self),id,t-45000,d.op,code,kind||'');
   if(r)return send(r);
   if(d.op==='join')return fail('Phòng đã đủ người, đã đóng hoặc là phòng của bạn.',404)
  }
  await update(db,'DELETE FROM duels WHERE touched<? OR (a=? AND b IS NULL)',t-86400000,id);
  const state=JSON.stringify({...freshRound(kind),players:[self]});
  for(let i=0;i<5;i++){
   const k=makeCode();if(/^\d+$/.test(k))continue;
   const r=await single(db,'INSERT OR IGNORE INTO duels(code,kind,a,state,touched,open) VALUES(?,?,?,?,?,?) RETURNING *',k,kind,id,state,t,+(d.op==='find'));
   if(r)return send(r)
  }
  return fail('Thử lại nhé.',503)
 }
 const r=await single(db,'SELECT * FROM duels WHERE code=? AND (a=? OR b=?)',code,id,id);
 if(!r)return fail('Phòng đã đóng.',404);
 const s=JSON.parse(r.state),me=playerAt(r,id);
 if(d.mid!==s.mid&&d.op!=='poll')return send(r);
 if(s.start&&s.winner===null&&t>=s.until){
  if(s.kind==='caro'){s.winner=1-s.turn;s.reason='Hết giờ'}else settle(s,t)
 }
 if(d.op==='leave'&&!r.b){
  const gone=await single(db,'DELETE FROM duels WHERE code=? AND b IS NULL RETURNING code',code);
  return gone?reply({left:true}):fail('Đã có người vào phòng.',409)
 }
 if(s.winner!==null&&d.op==='again')await results(db,r,s);
 if(d.op==='again'&&s.winner!==null&&!s.left){
  s.again[me]=true;
  if(s.again.every(Boolean))Object.assign(s,freshRound(s.kind,s.n+1),{line:null,reason:'',cancelled:false})
 }else if(d.op==='leave'){
  if(s.winner===null){s.winner=1-me;s.reason='Đối thủ đã rời';s.cancelled=!s.start||t<s.start||(s.kind==='caro'&&s.seq<2)}
  s.left=true
 }else if(s.winner===null){
  if(d.op==='ready'&&r.b&&!s.start){
   s.ready[me]=true;
   if(s.ready.every(Boolean)){s.start=t+(s.kind==='caro'?0:3000);s.until=s.start+(s.kind==='caro'?35000:180000)}
  }else if(d.op==='move'){
   if(!s.start||s.kind!=='caro'||s.turn!==me||d.seq!==s.seq||!Number.isInteger(d.i)||s.board[d.i]!==0)return fail('Ô đã chọn hoặc chưa đến lượt.',409);
   s.board[d.i]=me+1;s.seq++;s.last=d.i;
   s.line=winningLine(s.board,d.i);
   if(s.line)s.winner=me;else if(s.seq===s.board.length)s.winner=-1;
   else{s.turn=1-me;s.until=t+35000}
  }else if(d.op==='serve'){
   if(!s.start||s.kind==='caro'||t<s.start||s.plates[me])return fail('Chưa thể giao món.',409);
   const dish=unpack(d.dish);
   if(!dish||dish.kind!==s.kind||(dish.kind==='pizza'?!dish.pieces.length||!dish.cheese:!dish.milk))return fail('Món chưa hoàn tất.');
   const ref=card(s.kind,s.order);
   s.plates[me]={stars:review(dish,ref,ref.guest).stars,ms:t-s.start};
   settle(s,t)
  }
 }
 const state=JSON.stringify(s);
 if(state===r.state&&t-r.touched<8000)return send(r,s);
 const changed=await single(db,'UPDATE duels SET state=?,touched=? WHERE code=? AND state=? RETURNING *',state,t,code,r.state);
 if(!changed)return fail('Phòng vừa cập nhật.',409);
 await results(db,changed,s);
 return send(changed,s)
}

import {lookFor} from '../public/closet.js';
import {side,winningLine} from '../public/caro.js';
import {sessionId} from './access.js';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}});
const fail=(error,status=400)=>reply({error},status);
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
  // Sort only narrow index entries. Read profiles for the top 20 and self.
  const query=`WITH leaders AS (
    SELECT id AS player,${stageExpr} AS stages,${timeExpr} AS sec,
     CASE WHEN ${timeExpr}>0 THEN ${timeExpr} ELSE 999999 END AS duration
    FROM player_saves WHERE ${stageExpr}>0 ORDER BY stages DESC,duration,id LIMIT 20
   ), ranked AS (
    SELECT player,stages,sec,rank() OVER (ORDER BY stages DESC,duration) pos FROM leaders
    UNION ALL
    SELECT me.id,me.stages,me.sec,1+(SELECT count(*) FROM player_saves WHERE ${stageExpr}>0 AND
     (${stageExpr}>me.stages OR (${stageExpr}=me.stages AND CASE WHEN ${timeExpr}>0 THEN ${timeExpr} ELSE 999999 END<me.duration)))
    FROM (SELECT id,${stageExpr} stages,${timeExpr} sec,CASE WHEN ${timeExpr}>0 THEN ${timeExpr} ELSE 999999 END duration
      FROM player_saves WHERE id=? AND ${stageExpr}>0) me WHERE me.id NOT IN (SELECT player FROM leaders)
   )
   SELECT json_group_array(json_object('rank',pos,'name',coalesce(json_extract(data,'$.name'),'Bạn chơi'),'hero',json_extract(data,'$.hero'),'stages',stages,'time',sec,'me',player=?)) AS rows
   FROM (SELECT ranked.*,p.data FROM ranked JOIN player_saves p ON p.id=player ORDER BY pos,player)`;
  const result=await single(db,query,id,id);
  const rows=JSON.parse(result?.rows||'[]').map(v=>({...v,name:viewName(v.name)}));
  return reply({mode:'stage',rows})
 }
 const cat=['caro','bloom','arena','maze'].includes(kind)?kind:'all';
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
function freshRound(kind,n=0,blockBoth=false){
 return {mid:crypto.randomUUID(),kind,n,blockBoth,turn:n%2,board:Array(side*side).fill(0),last:-1,seq:0,
  ready:[false,false],start:0,until:0,winner:null,again:[false,false]}
}
async function results(db,r,s){
 if(s.winner===null||s.cancelled||!r.b)return;
 await recordPoints(db,s.mid,'caro',[{uid:r.a,id:0},{uid:r.b,id:1}],s.winner)
}
export async function duelApi(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return fail('Yêu cầu không hợp lệ.',405);
 const id=await sessionId(req,db);
 if(!id)return fail('Đăng nhập lại để đấu hạng.',401);
 const body=await req.text();if(body.length>32000)return fail('Dữ liệu quá lớn.',413);
 let d;try{d=JSON.parse(body)}catch{return fail('Dữ liệu không hợp lệ.')}
 if(!d||typeof d!=='object')return fail('Dữ liệu không hợp lệ.');
 if(d.op==='rank')return ranking(db,id,d.kind);
 if(!['create','join','find','ready','poll','again','move','leave'].includes(d.op))return fail('Thao tác không hợp lệ.');
 const t=Date.now(),kind=d.kind,code=String(d.code||'').toUpperCase();
 const send=(r,s=JSON.parse(r.state))=>reply({code:r.code,me:playerAt(r,id),now:t,...s});
 if(d.op==='join'||d.op==='find'||d.op==='create'){
  const saved=db.storage?await db.storage.readPlayer(id):await single(db,'SELECT data FROM player_saves WHERE id=?',id);
  if(!saved)return fail('Cần đăng nhập.',401);
  const who=JSON.parse(saved.data),hero=who.hero===1?1:0;
  const self={name:viewName(who.name),hero,look:lookFor(hero,who.look)};
  if(d.op!=='join'&&kind!=='caro')return fail('Chọn trò chơi.');
  if(d.op==='join'&&!/^[A-Z0-9]{6}$/.test(code))return fail('Mã phòng gồm 6 ký tự.');
  const blockBoth=d.blockBoth===true;
  if(d.op!=='create'){
   const r=await single(db,`UPDATE duels SET b=?,open=0,touched=?,state=json_set(state,'$.players[1]',json(?))
    WHERE code=(SELECT code FROM duels WHERE kind='caro' AND b IS NULL AND a<>? AND touched>? AND (CASE WHEN ?='join' THEN code=? ELSE open=1 AND kind=? AND coalesce(json_extract(state,'$.blockBoth'),0)=? END)
    ORDER BY touched LIMIT 1) AND b IS NULL RETURNING *`,id,t,JSON.stringify(self),id,t-45000,d.op,code,kind||'',+blockBoth);
   if(r)return send(r);
   if(d.op==='join')return fail('Phòng đã đủ người, đã đóng hoặc là phòng của bạn.',404)
  }
  await update(db,'DELETE FROM duels WHERE touched<? OR (a=? AND b IS NULL)',t-86400000,id);
  const state=JSON.stringify({...freshRound(kind,0,blockBoth),players:[self]});
  for(let i=0;i<5;i++){
   const k=makeCode();if(/^\d+$/.test(k))continue;
   const r=await single(db,'INSERT OR IGNORE INTO duels(code,kind,a,state,touched,open) VALUES(?,?,?,?,?,?) RETURNING *',k,kind,id,state,t,+(d.op==='find'));
   if(r)return send(r)
  }
  return fail('Thử lại nhé.',503)
 }
 const r=await single(db,'SELECT * FROM duels WHERE code=? AND (a=? OR b=?)',code,id,id);
 if(!r)return fail('Phòng đã đóng.',404);
 if(r.kind!=='caro')return fail('Phòng đã đóng.',404);
 const s=JSON.parse(r.state),me=playerAt(r,id);
 if(d.mid!==s.mid&&d.op!=='poll')return send(r);
 if(s.start&&s.winner===null&&t>=s.until){
  s.winner=1-s.turn;s.reason='Hết giờ'
 }
 if(d.op==='leave'&&!r.b){
  const gone=await single(db,'DELETE FROM duels WHERE code=? AND b IS NULL RETURNING code',code);
  return gone?reply({left:true}):fail('Đã có người vào phòng.',409)
 }
 if(s.winner!==null&&d.op==='again')await results(db,r,s);
 if(d.op==='again'&&s.winner!==null&&!s.left){
  s.again[me]=true;
  if(s.again.every(Boolean))Object.assign(s,freshRound(s.kind,s.n+1,s.blockBoth),{line:null,reason:'',cancelled:false})
 }else if(d.op==='leave'){
  if(s.winner===null){s.winner=1-me;s.reason='Đối thủ đã rời';s.cancelled=!s.start||t<s.start||s.seq<2}
  s.left=true
 }else if(s.winner===null){
  if(d.op==='ready'&&r.b&&!s.start){
   s.ready[me]=true;
   if(s.ready.every(Boolean)){s.start=t;s.until=s.start+35000}
  }else if(d.op==='move'){
   if(!s.start||s.kind!=='caro'||s.turn!==me||d.seq!==s.seq||!Number.isInteger(d.i)||s.board[d.i]!==0)return fail('Ô đã chọn hoặc chưa đến lượt.',409);
   s.board[d.i]=me+1;s.seq++;s.last=d.i;
   s.line=winningLine(s.board,d.i,s.blockBoth);
   if(s.line)s.winner=me;else if(s.seq===s.board.length)s.winner=-1;
   else{s.turn=1-me;s.until=t+35000}

  }
 }
 const state=JSON.stringify(s);
 if(state===r.state&&t-r.touched<8000)return send(r,s);
 const changed=await single(db,'UPDATE duels SET state=?,touched=? WHERE code=? AND state=? RETURNING *',state,t,code,r.state);
 if(!changed)return fail('Phòng vừa cập nhật.',409);
 await results(db,changed,s);
 return send(changed,s)
}

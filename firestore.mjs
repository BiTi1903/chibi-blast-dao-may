// Cloud Run uses Firestore as the source of truth. SQLite is a local read
// model for the existing leaderboard and room queries.
const str=value=>({stringValue:String(value??'')});
const int=value=>({integerValue:String(value)});
const read=f=>f?.stringValue;
const number=f=>Number(f?.integerValue??f?.doubleValue);
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));

function player(doc){
 const f=doc.fields;
 const row={id:read(f.id),data:read(f.data),updated:number(f.updated),rev:number(f.rev),
  verifier:read(f.verifier)||null,version:doc.updateTime};
 if(!row.id||!row.data||!Number.isSafeInteger(row.rev)||!row.version)throw Error('Invalid player document');
 return row
}

export function firestore(sqlite,{project,database,fetcher=fetch,wait=delay}){
 const resource='projects/'+project+'/databases/'+database+'/documents';
 const base='https://firestore.googleapis.com/v1/'+resource;
 let token='',expires=0,refresh;
 async function access(){
  if(token&&Date.now()<expires)return token;
  if(!refresh)refresh=(async()=>{
   const r=await fetcher('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',{
    headers:{'Metadata-Flavor':'Google'},signal:AbortSignal.timeout(2500)
   });
   if(!r.ok)throw Error('Metadata unavailable');
   const j=await r.json();
   if(!j.access_token)throw Error('Missing service identity');
   expires=Date.now()+((j.expires_in||300)-30)*1000;
   return token=j.access_token
  })().finally(()=>{refresh=null});
  return refresh
 }
 async function request(path,method='GET',body){
  for(let attempt=0;;attempt++){
   let r;
   try{
    r=await fetcher(base+path,{method,headers:{Authorization:'Bearer '+await access(),'Content-Type':'application/json'},
     body:body&&JSON.stringify(body),signal:AbortSignal.timeout(3500)})
   }catch(e){if(attempt===2)throw e}
   if(r?.ok)return r.json();
   if(method==='GET'&&r?.status===404&&!path.includes('?'))return null;
   if(method==='PATCH'&&(r?.status===409||r?.status===412||r?.status===400&&
      (await r.json()).error?.status==='FAILED_PRECONDITION'))return null;
   if(r?.status===401)expires=0;
   if(attempt===2||r&&r.status<500&&![401,429,408].includes(r.status))throw Error('Firestore '+method+' failed: '+r?.status);
   await wait(100*2**attempt)
  }
 }
 async function each(collection,apply){
  let page='';
  do{
   const result=await request('/'+collection+'?pageSize=100'+(page?'&pageToken='+encodeURIComponent(page):''));
   for(const doc of result.documents||[])apply(doc);
   page=result.nextPageToken
  }while(page)
 }
 const cache=sqlite.prepare(`INSERT INTO player_saves(id,data,updated,verifier,rev) VALUES(?,?,?,?,?)
  ON CONFLICT(id) DO UPDATE SET data=excluded.data,updated=excluded.updated,verifier=excluded.verifier,rev=excluded.rev
  WHERE excluded.rev>player_saves.rev OR (excluded.rev=player_saves.rev AND player_saves.verifier IS NULL)`);
 function remember(doc){
  const row=player(doc);
  cache.run(row.id,row.data,row.updated,row.verifier,row.rev);
  return row
 }
 const profilePath=id=>'/player_saves/'+encodeURIComponent(id);
 async function readPlayer(id){
  const doc=await request(profilePath(id));
  return doc?remember(doc):null
 }
 // A precondition makes concurrent updates atomic, including two writers on
 // different instances. Never publish speculative state to the SQLite cache.
 async function writePlayer(row,previous){
  const condition=previous?'updateTime='+encodeURIComponent(previous.version):'exists=false';
  const {id,data,updated,verifier,rev}=row;
  const doc=await request(profilePath(id)+'?currentDocument.'+condition,'PATCH',{
   fields:{id:str(id),data:str(data),updated:int(updated),verifier:str(verifier),rev:int(rev)}
  });
  if(doc)return remember(doc);
  // The previous request may have committed before its response was lost.
  const current=await readPlayer(id);
  return current&&current.rev===rev&&current.data===data&&current.verifier===verifier&&current.updated===updated?current:null
 }
 // Store only durable kitchen state. Active seats and heartbeats stay local.
 async function readKitchen(code){
  const doc=await request('/kitchens/'+code);
  if(!doc)return null;
  const f=doc.fields;
  return {host:read(f.host),frame:read(f.frame),round:number(f.round),version:doc.updateTime}
 }
 async function saveKitchen(code,snapshot,previousRound){
  const {host,frame,round}=snapshot;
  const same=row=>row?.host===host&&row.round===round&&row.frame===frame;
  const current=previousRound===null?null:await readKitchen(code);
  if(same(current))return true;
  if(current&&(current.host!==host||current.round!==previousRound))return false;
  const condition=current?'updateTime='+encodeURIComponent(current.version):'exists=false';
  const saved=await request('/kitchens/'+code+'?currentDocument.'+condition,'PATCH',{
   fields:{host:str(host),frame:str(frame),round:int(round)}
  });
  return !!saved||same(await readKitchen(code))
 }
 async function restore(){
  const path='/game_settings/pin-v1';
  let settings=await request(path);
  if(!settings){
   const existing=await request('/player_saves?pageSize=1');
   if(existing.documents?.length||sqlite.prepare('SELECT 1 FROM player_saves LIMIT 1').get())throw Error('Missing account settings');
   const secret=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
   settings=await request(path+'?currentDocument.exists=false','PATCH',{fields:{key_name:str('pin-v1'),secret:str(secret)}})||await request(path)
  }
  const key=read(settings?.fields?.secret);
  if(!key)throw Error('Invalid account settings');
  sqlite.prepare("INSERT OR REPLACE INTO game_settings(key_name,secret) VALUES('pin-v1',?)").run(key);
  const points=sqlite.prepare('INSERT OR IGNORE INTO match_points(match_id,player,kind,points) VALUES(?,?,?,?)');
  await Promise.all([
   each('player_saves',remember),
   each('match_points',doc=>{
    const f=doc.fields;
    points.run(read(f.match_id),read(f.player),read(f.kind),number(f.points))
   })
  ])
 }

 // Match rows are immutable. Commit all seats together and keep failed
 // batches pending for the next request, without rescanning either table.
 const pending=new Map();
 let flushing;
 function queuePoints(params){
  const writes=[];
  for(let i=0;i<params.length;i+=4){
   const [match,uid,kind,points]=params.slice(i,i+4);
   const id=(match+'_'+uid).replace(/[^A-Za-z0-9_-]/g,'_');
   writes.push({update:{name:resource+'/match_points/'+id,
    fields:{match_id:str(match),player:str(uid),kind:str(kind),points:int(points)}}})
  }
  pending.set(params[0],writes)
 }
 async function flush(){
  while(pending.size){
   if(!flushing){
    const [match,writes]=pending.entries().next().value;
    flushing=request(':commit','POST',{writes}).then(()=>pending.delete(match)).finally(()=>{flushing=null})
   }
   await flushing
  }
 }
 return {restore,readKitchen,saveKitchen,readPlayer,writePlayer,queuePoints,flush,get pending(){return pending.size}}
}

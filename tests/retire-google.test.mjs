import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inventory,erase} from '../scripts/retire-google.mjs';
const root='projects/crested-ability-k3x0l/databases/game-3anhem-db/documents/';
const player='a'.repeat(64);
const paths=['player_saves/'+player,'match_points/'+('maze-'+player+'-1800000000000_'+player).slice(0,120),
 'match_points/match_'+player,'kitchens/B01ABC','game_settings/pin-v1','game_settings/unrelated','other/foo'];

function fixture(ids=paths){
 const docs=new Map(ids.map(path=>[root+path,'2026-01-01T00:00:00Z']));
 const commits=[];
 async function db(path,data){
  if(data){
   assert.equal(path,':commit');
   for(const w of data.writes){
    assert.equal(w.currentDocument.updateTime,docs.get(w.delete));
    docs.delete(w.delete)
   }
   commits.push(data.writes.map(w=>w.delete));
   return {}
  }
  const [collection,params]=path.slice(1).split('?');
  const query=new URLSearchParams(params);
  assert.equal(query.get('mask.fieldPaths'),'chibiCleanupMetadataOnly');
  const page=Number(query.get('pageToken')||0);
  const entries=[...docs].filter(([name])=>name.startsWith(root+collection+'/'));
  return {documents:entries.slice(page,page+1).map(([name,updateTime])=>({name,updateTime})),
   nextPageToken:page+1<entries.length?String(page+1):''}
 }
 return {db,docs,commits}
}
test('One-time cleanup checks versions, paginates, leaves unrelated data alone and removes the key last',async()=>{
 const {db,docs,commits}=fixture();
 const approved=await inventory(db);
 assert.equal(approved.length,5);
 assert.equal(commits.length,0);
 await erase(db,approved);
 assert.deepEqual(commits.at(-1),[root+'game_settings/pin-v1']);
 assert.deepEqual([...docs.keys()],[root+'game_settings/unrelated',root+'other/foo']);
 assert.deepEqual(await inventory(db),[])
});
test('A concurrent write, an unknown document ID or an unexpected path blocks cleanup',async()=>{
 const {db,docs,commits}=fixture();
 const first=await inventory(db);
 docs.set(root+paths[0],'2026-02-01T00:00:00Z');
 await assert.rejects(erase(db,first),/đã thay đổi/);
 assert.equal(commits.length,0);
 await assert.rejects(inventory(fixture(['player_saves/admin']).db),/Mã lạ/);
 await assert.rejects(inventory(async()=>({documents:[{name:'projects/another',updateTime:'1'}]})),/phạm vi/);
 assert.doesNotMatch(readFileSync('.github/workflows/release.yml','utf8'),/retire-google/)
});
test('A new save during cleanup prevents removing the key',async()=>{
 const {db,docs}=fixture();
 const before=await inventory(db);
 await assert.rejects(erase(async(path,data)=>{
  const result=await db(path,data);
  if(data)docs.set(root+'kitchens/B12345','2026-01-02T00:00:00Z');
  return result
 },before),/nguồn ghi/);
 assert.ok(docs.has(root+'game_settings/pin-v1'))
})

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {ready} from '../worker/bootstrap.js';
const migrations=readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort().map(f=>[f,readFileSync('drizzle/'+f,'utf8')]);
function database(){
 const db=new DatabaseSync(':memory:');
 const adapter=()=>({
  prepare(sql){
   return {sql,first:()=>db.prepare(sql).get(),bind(...args){return {sql,args}}}
  },
  async batch(batch){
   db.exec('BEGIN');
   try {
    for(const {sql,args} of batch)db.prepare(sql).run(...(args||[]));
    db.exec('COMMIT')
   }catch(e){db.exec('ROLLBACK');throw e}
  }
 });
 return {db,adapter}
}
test('Empty D1 database prepares a single copy of the room and ranking tables on concurrent startup',async()=>{
 const {db,adapter}=database(),env=adapter();
 await Promise.all([ready(env,migrations),ready(env,migrations),ready(adapter(),migrations)]);
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM d1_migrations').get().n,migrations.length);
 db.prepare("SELECT p4 FROM rooms").all();
 db.prepare("SELECT verifier FROM player_saves").all();
 db.prepare("SELECT points FROM match_points").all();
 db.exec("INSERT INTO player_saves (id,data,updated) VALUES ('example','{}',1)");
 await ready(adapter(),migrations);
 assert.equal(db.prepare("SELECT id FROM player_saves").get().id,'example');
});
test('A failed startup rolls back the transaction and permits a retry',async()=>{
 const {db,adapter}=database(),env=adapter();
 await assert.rejects(ready(env,[...migrations,['invalid.sql','invalid sql']]));
 assert.equal(db.prepare("SELECT name FROM sqlite_master WHERE name='rooms'").get(),undefined);
 await ready(env,migrations);
 assert.equal(db.prepare("SELECT COUNT(*) AS n FROM d1_migrations").get().n,migrations.length);
});

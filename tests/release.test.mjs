import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

// The real shell scripts run against a closed set of stand-ins, never cloud APIs.
function run(script,scenario='ok'){
 const dir=mkdtempSync(join(tmpdir(),'chibi-ci-'));
 const sha='a'.repeat(40),logs=join(dir,'calls');
 try{
  writeFileSync(logs,'');
  const fake=(name,body)=>writeFileSync(join(dir,name),'#!/bin/bash\necho "'+name+' $*" >> "$LOG"\n'+body,{mode:0o700});
  fake('git',`
    case $1 in
      diff) exit 0 ;;
      rev-parse) echo "$GITHUB_SHA" ;;
      ls-remote) if [[ $CASE == stale ]] && grep -q '^curl ' "$LOG"; then echo new; else echo "$GITHUB_SHA"; fi ;;
      *) exit 1 ;;
    esac`);
  fake('docker',`
    if [[ $1 == image ]]; then
      echo asia-south1-docker.pkg.dev/crested-ability-k3x0l/chibi-releases/game-3anhem@sha256:${'b'.repeat(64)}
    fi`);
  fake('gcloud',`
    case "$*" in
      'projects describe '*) echo 646790841215 ;;
      'services list --enabled '*)
        if [[ $CASE == noList ]]; then exit 1; fi
        if [[ $CASE == emptyList ]]; then exit 0; fi
        echo iam.googleapis.com
        echo run.googleapis.com
        echo artifactregistry.googleapis.com
        if [[ $CASE != missing && $CASE != denied ]]; then
          echo iamcredentials.googleapis.com
          echo sts.googleapis.com
        fi ;;
      'services enable '*)
        [[ $CASE == missing ]] || exit 1 ;;
      'run services describe '*'serviceAccountName)'*) echo runtime@example.invalid ;;
      'run services describe '*) echo '{"status":{"latestReadyRevisionName":"new","traffic":[{"percent":100,"revisionName":"old"},{"tag":"check-aaaaaaaaaa","revisionName":"new","url":"https://test.invalid"}]}}' ;;
      'iam workload-identity-pools providers list '*) if [[ $CASE == foreign ]]; then echo foreign; fi ;;
    esac`);
  fake('curl',`
    if [[ $CASE == invalid ]]; then echo '{"protocol":1}'; else
     echo '{"protocol":2,"roomChat":true,"aimPitch":true,"frameDelta":true,"kitchenSync":true}'; fi`);
  const args=script==='connect-github'?[]:['--image'];
 const r=spawnSync('bash',['scripts/'+script+'.sh',...args],{input:scenario==='cancel'?'stop\n':'game-3anhem\n',encoding:'utf8',
    env:{PATH:dir+':'+process.env.PATH,LOG:logs,CASE:scenario,GITHUB_SHA:sha,GITHUB_ACTIONS:'true',GITHUB_REF:'refs/heads/main'}});
  return {ok:r.status===0,log:readFileSync(logs,'utf8'),error:r.stderr};
 }finally{rmSync(dir,{recursive:true,force:true})}
}
test('Only a working candidate from current main receives traffic',()=>{
 for(const mode of ['stale','invalid','ok']){
  const r=run('deploy-cloud-run',mode);
  assert.match(r.log,/deploy game-3anhem .*--image=.*@sha256:[b]{64} --no-traffic/);
  assert.match(r.log,/test\.invalid\/api\/room/);
  assert.equal(r.ok,mode==='ok',r.error);
  assert.equal(r.log.includes('update-traffic'),r.ok);
  if(r.ok)assert.match(r.log,/--to-revisions=new=100[\s\S]*asia-south1\.run\.app\/api\/room/);
 }
});
test('The setup binds only the release identity and refuses a shared pool',()=>{
 const r=run('connect-github');
 assert.ok(r.ok,r.error);
 assert.match(r.log,/services list --enabled/);
 assert.doesNotMatch(r.log,/services enable /);
 assert.match(r.log,/repository_id == '1501626287'.*refs\/heads\/main.*release.yml@refs\/heads\/main.*chibi-production/);
 assert.doesNotMatch(r.log,/projects add-iam-policy-binding|keys create/);
 assert.match(r.log,/--role=roles\/iam.workloadIdentityUser/);
 const bad=run('connect-github','foreign');
 assert.equal(bad.ok,false);
 assert.doesNotMatch(bad.log,/add-iam-policy-binding/);
});
test('Setup enables only absent APIs and stops before IAM when access is denied',()=>{
 const missing=run('connect-github','missing');
 assert.ok(missing.ok,missing.error);
 assert.deepEqual(missing.log.match(/^gcloud services enable .*$/gm),[
  'gcloud services enable iamcredentials.googleapis.com sts.googleapis.com --quiet --project=crested-ability-k3x0l'
 ]);
 for(const scenario of ['denied','noList','emptyList','cancel']){
  const stopped=run('connect-github',scenario);
  assert.equal(stopped.ok,false);
  assert.doesNotMatch(stopped.log,/add-iam-policy-binding|repositories create|service-accounts create|pools create/);
  if(scenario==='denied')assert.match(stopped.error,/gcloud services enable iamcredentials.googleapis.com sts.googleapis.com --project=crested-ability-k3x0l/);
  else assert.doesNotMatch(stopped.log,/services enable /);
 }
});
test('The shared target remains the existing Chibi service across developer environments',()=>{
 const target=JSON.parse(readFileSync('production.json','utf8'));
 assert.equal(target.api,'https://game-3anhem-646790841215.asia-south1.run.app');
 assert.equal(target.database,'game-3anhem-db');
 assert.equal(target.project,JSON.parse(readFileSync('.firebaserc','utf8')).projects.production);
 const release=readFileSync('.github/workflows/release.yml','utf8');
 assert.ok(release.includes('projects/'+target.number+'/locations/global/workloadIdentityPools/'));
 assert.ok(release.includes('chibi-release@'+target.project+'.iam.gserviceaccount.com'));
});
test('Only the original server permits a web release during pending cloud authorization',()=>{
 const dir=mkdtempSync(join(tmpdir(),'chibi-legacy-'));
 try{
  const output=join(dir,'output');
  for(const [status,data,expected] of [
   [200,{protocol:2},false],[503,{error:'unavailable'},false],[400,{error:'other'},false],
   [400,{protocol:2,error:'Mã phòng gồm 6 ký tự.'},false],[400,{error:'Mã phòng gồm 6 ký tự.'},true]
  ]){
   writeFileSync(output,'');
   const code=`globalThis.fetch=async(url,init)=>{
    if(!url.endsWith('/api/room')||JSON.parse(init.body).op!=='capabilities')throw Error('Unexpected request');
    return Response.json(${JSON.stringify(data)},{status:${status}})
   };await import('./scripts/check-legacy-release.mjs')`;
   const r=spawnSync(process.execPath,['--input-type=module','-e',code],{
    env:{GITHUB_OUTPUT:output,GITHUB_STEP_SUMMARY:join(dir,'summary')},encoding:'utf8'
   });
   assert.equal(r.status===0,expected,r.stderr);
   assert.equal(readFileSync(output,'utf8'),expected?'legacy=true\n':'');
  }
 }finally{rmSync(dir,{recursive:true,force:true})}
});

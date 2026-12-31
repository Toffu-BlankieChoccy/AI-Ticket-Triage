import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const validator='.agents/skills/test-case-writer/scripts/check.mjs';
const good='eval/boundaries.json', bad='eval/broken.json';
function check(file,env='local',nodeEnv='test',restricted=true){
 const flags=restricted?['--permission','--allow-fs-read=.']:[];
 const r=spawnSync(process.execPath,[...flags,validator,env,file],{
   encoding:'utf8',env:{NODE_ENV:nodeEnv,SystemRoot:process.env.SystemRoot||''},timeout:10000});
 if(r.error)throw r.error;
 console.log(JSON.stringify({file,env,nodeEnv,restricted,exit:r.status,out:r.stdout.trim(),error:r.stderr.trim()}));
 return r.status;
}
const maxRetries=2;
function replay(repaired){
 for(let i=0;i<=maxRetries;i++){
  const file=i>0&&repaired?good:bad;
  const code=check(file);
  if(code===0){console.log('PASS after',i,'repairs');return i}
  if(code!==1)throw Error('policy or runtime failure');
  if(i<maxRetries)console.log('retry',i+1,repaired?'use reviewed correction: title length 120 is allowed':'negative control, fixture unchanged');
 }
 console.log('STOP after 2 retries');return -1;
}
const rows=JSON.parse(readFileSync(bad));
rows.find(r=>r.field==='title'&&r.n===120).valid=true;
assert.deepEqual(rows,JSON.parse(readFileSync(good)));
assert.equal(replay(true),1);
assert.equal(replay(false),-1);
for(const args of [['../other.json'],['eval/file.js'],[good,'prod'],[good,'local','production'],[good,'local','test',false]])assert.equal(check(...args),2);

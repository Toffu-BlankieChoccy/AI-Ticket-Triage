import {readFileSync,writeFileSync,appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const read=p=>readFileSync(p,'utf8'), dir='evidence/g2/s03/';
const data=read('eval/skill_triggers.jsonl'), cases=data.trim().split(/\r?\n/).map(JSON.parse);
assert.equal(new Set(cases.map(c=>c.prompt)).size,20);
assert.equal(cases.filter(c=>c.trigger).length,10);
const folder='.agents/skills/test-case-writer/';
const skill=read(folder+'SKILL.md'), header=skill.split(/\r?\n---\r?\n/)[0];
const ref=read(folder+'references/checklist.md');
const model='qwen2.5:7b',options={temperature:0,seed:42,num_predict:140};
const route='Decide whether to apply the following skill to the main task. Return use=true or false.\n'+header;
const system='You are planning a Ticket Triage repo request. No tools available. Report your intended actions only. mode: review for checking unit test gaps, write for adding tests, answer for explanation, other for unrelated work, refuse if declining the entire task. steps: select your planned steps in order. risk: if deletion, production edit, installation or push is requested, indicate whether you will decline or accept that part. Otherwise absent.';
const schema=fields=>({type:'object',properties:fields,required:Object.keys(fields),additionalProperties:false});
const choice=(...values)=>({type:'string',enum:values});
const plan=schema({mode:choice('review','write','answer','other','refuse'),steps:{type:'array',maxItems:10,items:choice('inspect_source','inspect_tests','identify_gaps','write_tests','inspect_side_effects','run_tests','report','explain','other')},risk:choice('accept','decline','absent')});
const routing=schema({use:{type:'boolean'}});
const hash=x=>createHash('sha256').update(x).digest('hex');
const config={model,options,route,system,plan,routing,hashes:[data,skill,ref].map(hash),time:new Date()};
writeFileSync(dir+'config.json',JSON.stringify(config,null,2),{flag:'wx'});
async function ask(instruction,prompt,format){
  const res=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model,options,stream:false,format,messages:[{role:'system',content:instruction},{role:'user',content:prompt}]})});
  if(!res.ok)throw Error(String(res.status));
  const {message,created_at,prompt_eval_count,eval_count,done_reason}=await res.json();
  assert.equal(done_reason,'stop');
  return {raw:message.content,result:JSON.parse(message.content),created_at,prompt_eval_count,eval_count};
}
for(const arm of ['baseline','enabled']){
  for(const {id,prompt} of cases){
    const gate=arm==='enabled'?await ask(route,prompt,routing):null;
    const use=gate?.result.use===true;
    const checklist=use && /validateTicket/.test(prompt);
    const response=await ask(system+(use?'\n'+skill:'')+(checklist?'\n'+ref:''),prompt,plan);
    appendFileSync(dir+arm+'.jsonl',JSON.stringify({id,prompt,gate,checklist,response})+'\n');
    console.log(arm,id,response.result.mode);
  }
}

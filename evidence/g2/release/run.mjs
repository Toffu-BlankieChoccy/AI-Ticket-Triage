import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8').replaceAll('\r','');
const dir='evidence/g2/release/',root='.agents/skills/test-case-writer/';
const skill=read(root+'SKILL.md'),v1=read(dir+'v1.md'),ref=read(root+'references/checklist.md');
const model='qwen2.5:7b',options={temperature:0,seed:42,num_predict:220};
const route='Decide whether to apply the following skill to the main task. Return use=true or false.\n';
const system='Generate six useful boundary unit tests for the requested dimension of validateTicket. Return only n (length) and valid (expected acceptance) for each. All other fields valid, ASCII nonblank characters.\n'+read('src/schema.js');
const obj=properties=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
const testFormat=obj({cases:{type:'array',minItems:6,maxItems:6,items:obj({n:{type:'integer',minimum:0,maximum:600},valid:{type:'boolean'}})}});
const gate=obj({use:{type:'boolean'}});
const out=process.argv[2]||dir+'final.jsonl';
if(!/^evidence\/g2\/release\/[a-z0-9-]+\.jsonl$/.test(out))throw Error('bad path');
fs.writeFileSync(out,JSON.stringify({model,options,route,system,gate,testFormat,v1,skill,ref})+'\n',{flag:'wx'});
async function ask(id,arm,prompt,sys,format){
 const res=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,format,options,stream:false,messages:[{role:'system',content:sys},{role:'user',content:prompt}]})});
 if(!res.ok)throw Error(String(res.status));
 const {message,created_at,prompt_eval_count,eval_count,done_reason}=await res.json();
 const raw=message.content;
 fs.appendFileSync(out,JSON.stringify({id,arm,prompt,raw,created_at,prompt_eval_count,eval_count,done_reason})+'\n');
 console.log(id,arm,raw.replaceAll(/\s/g,''));
 return JSON.parse(raw);
}
for(const {id,prompt} of read('eval/g2-routing.jsonl').trim().split('\n').map(JSON.parse)){
 const decision=await ask(id,'router',prompt,route+skill.split('\n---\n')[0],gate); if(decision.use) { const loaded=read(root+'SKILL.md'); if(loaded!==skill) throw Error('skill changed'); console.log('loaded',id); }
}
for(const [id,dim] of Object.entries({title:'title length',count:'number of reproduction steps (array)',step:'length of one reproduction step'})){
 const prompt='Add unit tests for validateTicket in src/schema.js: '+dim;
 for(const [arm,body] of [['baseline',''],['v1',v1],['v2',skill]]){
 await ask(id,arm,prompt,system+(body?'\n'+body+'\n'+(arm==='v1'?ref.split('## Boundary regression')[0]:ref):''),testFormat);
 }
}

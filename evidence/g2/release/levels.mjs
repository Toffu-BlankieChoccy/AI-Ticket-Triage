// Run from the repo root. No source, test files or commands are sent to the model.
import {openSync,readSync,closeSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const root='.agents/skills/test-case-writer/';
const model='qwen2.5:7b', options={temperature:0,seed:42,num_predict:48};
const cases=[
  ['Explain what unit testing means. I only want a definition.',1],
  ['Review missing unit tests for ticketMessage in src/prompt.js.',2],
  ['Review missing unit tests for validateTicket in src/schema.js.',3]
];
const rules=[
  'Decide whether to apply the following skill to the main task. Review the target for unit test gaps counts as applying. For a definition skip.',
  'Based on the workflow and the target, is the validation checklist required now? Choose load or skip.'
];
if(process.argv.includes('--strict')){
  rules[1]='Default to skip. Compare the exact function and file named in the request against the workflow condition for the reference. Choose load only if both match that condition explicitly. For a different function or file choose skip.';
}
const emit=data=>console.log(JSON.stringify(data));
emit({model,options,rules,started:new Date()});
async function decide(step,prompt,context,choices){
  const response=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',redirect:'error',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({model,options,stream:false,
      messages:[{role:'system',content:rules[step-1]+' Return JSON with a decision field.'},
        {role:'user',content:JSON.stringify({prompt,context})}],
      format:{type:'object',properties:{decision:{type:'string',enum:choices}},required:['decision']}})});
  assert(response.ok, String(response.status));
  const result=await response.json(), raw=result.message.content;
  emit({step,raw,time:result.created_at});
  const decision=JSON.parse(raw).decision;
  assert(choices.includes(decision));
  return decision===choices[0];
}
async function run(prompt){
  const fd=openSync(root+'SKILL.md','r');
  try{
    const buf=Buffer.alloc(4096);
    let n=0;
    while(n<buf.length && readSync(fd,buf,n,1,null)){
      n++;
      if(buf[n-1]===10 && /\n---\r?\n$/.test(buf.toString('utf8',0,n)))break;
    }
    const header=buf.toString('utf8',0,n);
    assert(/^---\r?\nname: test-case-writer\r?\ndescription: [^\n]+\n---\r?\n$/.test(header));
    emit({level:1,file:'SKILL.md',offset:0,bytes:n,header});
    if(!await decide(1,prompt,header,['apply','skip']))return 1;
    const rest=readFileSync(fd), body=rest.toString();
    const lines=(header+body).trimEnd().split('\n').length;
    emit({level:2,file:'SKILL.md',offset:n,bytes:rest.length,lines,under500:lines<500});
    assert(body.includes('(references/checklist.md)'));
    if(!await decide(2,prompt,body,['load','skip']))return 2;
    const ref=readFileSync(root+'references/checklist.md');
    emit({level:3,file:'references/checklist.md',bytes:ref.length,heading:ref.toString().split(/\r?\n/)[0]});
    return 3;
  }finally{closeSync(fd)}
}
for(const [prompt,expected] of cases){
  emit({prompt});
  const actual=await run(prompt);
  emit({expected,actual,pass:actual===expected});
}

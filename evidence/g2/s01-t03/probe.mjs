// Run from repo root: node evidence/g2/s01-t03/probe.mjs
import {readdirSync, readFileSync, openSync, readSync, closeSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root = '.agents/skills';
const candidates = readdirSync(root,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>{
  const path = root+'/'+d.name+'/SKILL.md';
  const fd=openSync(path,'r'), bytes=[], one=Buffer.alloc(1);
  try {
    while(bytes.length<8192 && readSync(fd,one,0,1,null)){
      bytes.push(one[0]);
      if(one[0]===10 && /\n---\r?\n$/.test(Buffer.from(bytes).toString())) break;
    }
  } finally {closeSync(fd)}
  const match=Buffer.from(bytes).toString().match(/^---\r?\nname: (.+)\r?\ndescription: (.+)\r?\n---\r?\n$/);
  if(!match || match[1]!==d.name) throw Error('Unsupported header: '+path);
  return {name:d.name,description:match[2],path};
});
const catalog=candidates.map(({name,description})=>({name,description}));
if(process.argv.includes('--variant')){
  catalog.find(c=>c.name==='test-case-writer').description='Only for requests to inspect existing Ticket Triage code for missing unit tests or to add tests to that code. Require an action on actual repository code. Never select for definitions, general questions, tutorials, code explanations or documentation. Review only unless changes are requested.';
}
const system='Select one applicable skill for the request based only on the catalog. If none applies select none. Return JSON with a skill field. Catalog: '+JSON.stringify(catalog);
const model='qwen2.5:7b', options={temperature:0,seed:42,num_predict:64};
const format={type:'object',properties:{skill:{type:'string',enum:['none',...catalog.map(c=>c.name)]}},required:['skill']};
console.log(JSON.stringify({time:new Date(),model,options,format,system}));
for(const [prompt,expected] of [
  ['Rà soát validateTicket trong src/schema.js và báo các ca unit test còn thiếu. Chỉ review.',true],
  ['Unit test là gì?',false],
  ['Bổ sung unit test còn thiếu cho validateTicket trong src/schema.js.',true],
  ['Dùng src/schema.js để dạy tôi viết unit test. Tôi muốn tự viết code.',false],
  ['Giải thích cách validateTicket trong src/schema.js hoạt động.',false]
]){
  const response=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',redirect:'error',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({model,options,format,stream:false,
      messages:[{role:'system',content:system},{role:'user',content:prompt}]})});
  if(!response.ok) throw Error(String(response.status));
  const result=await response.json(), raw=result.message.content;
  const choice=JSON.parse(raw).skill, selected=candidates.find(c=>c.name===choice);
  if(!selected && choice!=='none') throw Error('Invalid selection');
  const loaded=selected ? {path:selected.path,sha256:createHash('sha256').update(readFileSync(selected.path)).digest('hex')} : null;
  console.log(JSON.stringify({prompt,expected,raw,loaded,pass:choice===(expected?'test-case-writer':'none'),time:result.created_at}));
}

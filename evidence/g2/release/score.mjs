import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validateTicket} from '../../../src/schema.js';
const read=p=>fs.readFileSync(p,'utf8').replaceAll('\r','');
const lines=p=>read(p).trim().split('\n').map(JSON.parse);
const dir='evidence/g2/release/',root='.agents/skills/test-case-writer/';
const labels=lines('eval/g2-routing.jsonl');
assert.equal(new Set(labels.map(x=>x.prompt)).size,20);
assert.equal(labels.length,20);
const current=read(root+'SKILL.md');
const [,name,description]=current.match(/^---\nname: ([a-z]+(?:-[a-z]+)*)\ndescription: ([^\n]+)\n---\n/);
assert(root.endsWith('/'+name+'/')&&name.length<=64&&description.length<=1024);
const count=current.trim().split('\n').length;
assert(count<500);
const doc=['# Kiểm tra phiên bản 1.1.0','',name+' · '+count+' dòng · description '+description.length+' ký tự.',''];
for(const file of ['raw','final']){
 const [cfg,...items]=lines(dir+file+'.jsonl');
 assert.equal(items.length,29);
 assert(cfg.system.endsWith(read('src/schema.js')));
 if(file==='final'){
  assert.equal(cfg.skill,current);
  assert.equal(cfg.ref,read(root+'references/checklist.md'));
 }
 const cm={TP:0,FP:0,FN:0,TN:0};
 doc.push('## '+file,'','| ID | Nhóm | Nhãn | Thực tế | Kết quả |','|---|---|---|---|---|');
 labels.forEach(({id,prompt,group,expected_trigger:expected},i)=>{
  const row=items[i]; assert(row.id===id&&row.prompt===prompt&&row.arm==='router');
  const {use}=JSON.parse(row.raw);
  assert.equal(typeof use,'boolean');
  const key=(use===expected?'T':'F')+(use?'P':'N');
  cm[key]++;
  doc.push('| '+[id,group,expected,use,key].join(' | ')+' |');
 });
 const {TP,FP,FN,TN}=cm;
 doc.push('', 'TP '+TP+', FP '+FP+', FN '+FN+', TN '+TN+'. Precision '+(100*TP/(TP+FP)).toFixed(1)+'%, recall '+(100*TP/(TP+FN)).toFixed(1)+'%.','',
 '| Nhánh | Dimension | Mốc đúng duy nhất | Số đạt / 6 | Sai kỳ vọng |','|---|---|---|---|---|');
 const totals={baseline:0,v1:0,v2:0};
 for(const [id,max] of Object.entries({title:120,count:20,step:500})){
  const rows=items.filter(r=>r.id===id);
  assert.deepEqual(rows.map(r=>r.arm),Object.keys(totals));
  assert.equal(new Set(rows.map(r=>r.prompt)).size,1);
  for(const r of rows){
   const hits=new Set(),errors=[];
   const examples=JSON.parse(r.raw).cases;
   assert.equal(examples.length,6);
   for(const {n,valid} of examples){
    assert(Number.isSafeInteger(n)&&n>=0&&n<=600&&typeof valid==='boolean');
    const ticket={title:id==='title'?'a'.repeat(n):'OK',team:'auth',priority:'P1',reproduction_steps:id==='step'?['a'.repeat(n)]:id==='count'?Array(n).fill('x'):null};
    let actual=true;
    try{validateTicket(ticket)}catch(e){
     assert.equal(e.message,'Invalid '+(id==='title'?'title':'reproduction_steps'));actual=false;
    }
    assert.equal(actual,n>=1&&n<=max);
    if(actual!==valid)errors.push(n);
    else if([0,1,2,max-1,max,max+1].includes(n))hits.add(n);
   }
   totals[r.arm]+=hits.size;
   doc.push('| '+[r.arm,id,[...hits].join(', '),hits.size,errors.join(', ')||'—'].join(' | ')+' |');
  }
 }
 doc.push('','Tổng trên 18 mốc · '+JSON.stringify(totals),'');
 console.log(file,cm,totals);
}
fs.writeFileSync(dir+'metrics.md',doc.join('\n').trimEnd()+'\n');

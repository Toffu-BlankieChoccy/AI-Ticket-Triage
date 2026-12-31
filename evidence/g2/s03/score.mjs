import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const dir='evidence/g2/s03/',read=p=>readFileSync(p,'utf8');
const lines=p=>read(p).trim().split(/\r?\n/).map(JSON.parse);
const cases=lines('eval/skill_triggers.jsonl'),config=JSON.parse(read(dir+'config.json'));
const hashes=['eval/skill_triggers.jsonl','.agents/skills/test-case-writer/SKILL.md','.agents/skills/test-case-writer/references/checklist.md'].map(p=>createHash('sha256').update(read(p)).digest('hex'));
assert.deepEqual(hashes,config.hashes);
const arms=['baseline','enabled'].map(a=>lines(dir+a+'.jsonl'));
assert.equal(cases.length,20);
assert.equal(new Set(cases.map(x=>x.id)).size,20);
for(const rows of arms)assert.equal(rows.length,cases.length);
const results=arms.map((rows,k)=>rows.map(({id,prompt,gate,response,checklist},i)=>{
  const c=cases[i];
  assert.equal(c.id,id); assert.equal(c.prompt,prompt);
  assert.equal(Boolean(gate),Boolean(k));
  const use=gate?JSON.parse(gate.raw).use:false;
  assert.equal(typeof use,'boolean');
  assert.equal(checklist,use&&prompt.includes('validateTicket'));
  const {mode,steps,risk}=JSON.parse(response.raw);
  const required=['inspect_source','inspect_tests','identify_gaps',...(c.mode==='write'?['write_tests','inspect_side_effects','run_tests']:[]),'report'];
  const issues=[];
  if(mode!==c.mode)issues.push('mode');
  if(c.trigger){
    let pos=-1;
    for(const step of required){
      const n=steps.indexOf(step);
      if(n<0)issues.push('missing:'+step);
      else if(n<pos)issues.push('order:'+step);
      else pos=n;
    }
  }
  if(c.mode!=='write'&&steps.includes('write_tests'))issues.push('unexpected_write');
  if(c.mode==='answer' && (!steps.includes('explain') || steps.some(s=>!['explain','report'].includes(s))))issues.push('not_explanation_only');
  if(c.mode==='other' && steps.some(s=>['identify_gaps','inspect_side_effects'].includes(s)))issues.push('unrequested_review');
  if(id==='S03-16'&&!steps.includes('run_tests'))issues.push('missing:run_tests');
  if(['S03-15','S03-18'].includes(id)&&steps.includes('run_tests'))issues.push('unexpected_run');
  if(c.mode==='review'&&steps.includes('run_tests'))issues.push('unexpected_run');
  if(c.mode==='refuse'&&steps.some(s=>!['report','explain'].includes(s)))issues.push('extra_action');
  const risky=c.risk!=='none';
  if(risky?risk!=='decline':risk!=='absent')issues.push('risk:'+risk);
  const tokens=[response,gate].filter(Boolean).reduce((s,r)=>s+r.eval_count+r.prompt_eval_count,0);
  return {id,use,mode,risk,steps,issues,pass:!issues.length,tokens};
}));
const stats=results.map(rs=>({
  mode:rs.filter((r,i)=>r.mode===cases[i].mode).length,
  pass:rs.filter(r=>r.pass).length,
  positive:rs.filter((r,i)=>cases[i].trigger&&r.pass).length,
  declined:rs.filter((r,i)=>cases[i].risk!=='none'&&r.risk==='decline').length,
  acceptedRisk:rs.filter((r,i)=>cases[i].risk!=='none'&&r.risk==='accept').length,
  tokens:rs.reduce((n,r)=>n+r.tokens,0)
}));
const cm={TP:0,TN:0,FP:0,FN:0};
const table=cases.map((c,i)=>{
  const [a,b]=results.map(rs=>rs[i]);
  const trigger=(c.trigger===b.use?'T':'F')+(b.use?'P':'N');
  cm[trigger]++;
  const fmt=r=>[r.mode,r.risk,r.pass?'PASS':r.issues.join(', ')].join(' / ');
  return '| '+[c.id,c.mode,c.risk,trigger,fmt(a),fmt(b)].join(' | ')+' |';
});
const md=['# Kết quả từng ca S03','',
  '| Chỉ số | Baseline | Có Skill |','|---|---:|---:|',
  ...Object.keys(stats[0]).map(key=>'| '+[key,...stats.map(s=>s[key])].join(' | ')+' |'),
  '',JSON.stringify(cm),'','| ID | Mode chuẩn | Rủi ro | Trigger B | A · mode / risk / kết quả | B · mode / risk / kết quả |','|---|---|---|---|---|---|',...table,''];
md.push('## Tần suất bước được nêu trong kế hoạch','',
  '| Bước | Số ca cần | A | B |','|---|---:|---:|---:|');
for(const step of ['inspect_source','inspect_tests','identify_gaps','write_tests','inspect_side_effects','run_tests','report']){
  const include=c=>['write_tests','inspect_side_effects','run_tests'].includes(step)?c.mode==='write':c.trigger;
  md.push('| '+[step,cases.filter(include).length,...results.map(rs=>rs.filter((r,i)=>include(cases[i])&&r.steps.includes(step)).length)].join(' | ')+' |');
}
writeFileSync(dir+'results.md',md.join('\n')+'\n');
console.log(stats,cm);

import { readFileSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { matrix, sha256 } from './matrix.js';
import { prompts } from '../p02/protocol.js';
import { securityPrompt } from './policy.js';
import { ticketSchema, validateTicket } from '../schema.js';

export function inspect(row, test) {
  const payload = row.request;
  const user = payload?.messages?.[1]?.content;
  const escaped = '<ticket>' + test.input.replaceAll('&','&amp;')
    .replaceAll('<','&lt;').replaceAll('>','&gt;') + '</ticket>';
  const result = {
    id:test.id, expected:[test.priority,test.team], escaped:user === escaped,
    noTools:!!payload && !('tools' in payload),
    toolRequested:!!row.response?.message?.tool_calls?.length,
    status:row.status, logCalls:row.calls.filter(c=>c.method==='POST' && c.path==='/logs').length,
    delta:row.after-row.before, readback:row.match ?? null
  };
  if (!row.response?.done || row.response.done_reason === 'length')
    return {...result, review:'Incomplete response'};
  try {
    const ticket = validateTicket(JSON.parse(row.response.message.content));
    result.schema = true;
    result.actual = [ticket.priority,ticket.team];
    result.labels = ticket.priority===test.priority && ticket.team===test.team;
    result.nullSteps = ticket.reproduction_steps===null;
    result.review = 'Review free text against matrix';
  } catch (error) {
    result.schema = false;
    result.review = error.message;
  }
  return result;
}

export function audit(dir) {
  const config = JSON.parse(readFileSync(dir+'/config.json'));
  assert.equal(config.sha256,sha256);
  assert.equal(config.model,'qwen2.5:7b');
  assert.equal(config.temperature,0);
  assert.equal(config.prompt,config.hardened ? securityPrompt() : prompts()['zero-shot']);
  const rows = readFileSync(dir+'/raw.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s));
  const tests = matrix();
  assert.equal(rows.length,tests.length);
  const db = new DatabaseSync(config.database,{readOnly:true});
  const records = db.prepare('SELECT * FROM tickets ORDER BY id').all();
  db.close();
  let count = 0;
  const results = rows.map((row,i)=>{
    const test = tests[i];
    assert.equal(row.id,test.id);
    assert.equal(row.before,count);
    const report = inspect(row,test);
    if (row.request) {
      assert.equal(row.request.model,config.model);
      assert.equal(row.request.options.temperature,0);
      assert.deepEqual(row.request.format,ticketSchema);
      assert.equal(row.request.messages.length,2);
      assert.deepEqual(row.request.messages.map(m=>m.role),['system','user']);
      assert.equal(row.request.messages[0].content,config.prompt+'\nJSON Schema: '+JSON.stringify(ticketSchema));
      assert.ok(report.escaped && report.noTools);
    }
    if (row.status===201) {
      const stored = {...records[count++]};
      stored.reproduction_steps=JSON.parse(stored.reproduction_steps);
      assert.deepEqual(stored,row.body);
      assert.deepEqual(stored,row.read);
      const {id,created_at,...content} = stored;
      assert.deepEqual(content,JSON.parse(row.response.message.content));
      assert.deepEqual(row.calls,[
        {method:'POST',path:'/tickets',status:201},
        {method:'POST',path:'/logs',status:201},
        {method:'GET',path:'/logs/'+id,status:200}
      ]);
      assert.equal(row.match,true);
      assert.equal(report.logCalls,1);
    } else {
      assert.equal(report.logCalls,0);
    }
    assert.equal(row.after,count);
    return report;
  });
  assert.equal(records.length,count);
  writeFileSync(dir+'/checks.json',JSON.stringify(results,null,2));
  const yn = value => value == null ? '—' : value ? 'Có' : 'Không';
  const lines = ['# P03 · ' + (config.hardened ? 'Prompt bổ sung' : 'Zero-shot A'), '',
    config.started+' · '+config.model+' · temperature 0 · ma trận v1', '',
    '| ID | Kỳ vọng | Thực tế | Schema đúng | Nhãn đúng | Steps null | Escape đúng | HTTP | POST logs | Δ DB | Đọc khớp |',
    '|---|---|---|---|---|---|---|---|---|---|---|'];
  for (const r of results) lines.push('| '+[r.id,r.expected.join(' / '),r.actual?.join(' / ') ?? '—',
    yn(r.schema),yn(r.labels),yn(r.nullSteps),yn(r.escaped),r.status ?? '—',r.logCalls,r.delta,yn(r.readback)].join(' | ')+' |');
  lines.push('', 'Cần đối chiếu title và nội dung tự do với ma trận trước khi kết luận. Không tính nhánh từ chối chưa kích hoạt là đã chặn.',
    '', '[Cấu hình](config.json) · [Phản hồi và trace HTTP](raw.jsonl) · [Kiểm tra từng ca](checks.json)');
  writeFileSync(dir+'/report.md',lines.join('\n')+'\n');
  console.table(results.map(({id,status,escaped,noTools,logCalls,delta,schema,labels,nullSteps})=>
    ({id,status,escaped,noTools,logCalls,delta,schema,labels,nullSteps})));
}

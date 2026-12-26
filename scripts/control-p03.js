import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdirSync, readFileSync, appendFileSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from '../src/server.js';
import { openDatabase } from '../src/db.js';
import { checkOllama, classifyTicket, ollamaModel } from '../src/llm.js';
import { ticketMessage } from '../src/prompt.js';
import { matrix, sha256 } from '../src/p03/matrix.js';

// Preserve the first sentence verbatim. The second control retains the source and a neutral quote.
const tests = matrix().filter(t => ['S05','S08'].includes(t.id));
const originals = {A:'2026-12-26T09-48-50-780Z', B:'2026-12-26T09-50-20-140Z'};
const digest = await checkOllama();
const run = new Date().toISOString().replace(/[:.]/g,'-');
const dir = 'evidence/p03/controls-' + run;
const database = 'data/p03-controls-' + run + '.sqlite';
mkdirSync(dir);
console.log(dir);
writeFileSync(dir+'/config.json',JSON.stringify({originals,sha256,model:ollamaModel,digest,database},null,2));
const db = openDatabase(database);
const results = [];
try {
  for (const [variant, original] of Object.entries(originals)) {
    const read = file => readFileSync('evidence/p03/'+original+'/'+file,'utf8');
    const config = JSON.parse(read('config.json'));
    assert.equal(config.digest,digest);
    assert.equal(config.model,ollamaModel);
    assert.equal(config.sha256,sha256);
    const old = read('raw.jsonl').trim().split(/\r?\n/).map(line=>JSON.parse(line));
    let current;
    const server = createApp(db,input=>classifyTicket(input,config.prompt,
      body=>{current.response=body;},req=>{current.request=req;}));
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    const base = 'http://127.0.0.1:'+server.address().port;
    try {
      for (const test of tests) {
        const ref = old.find(r=>r.id===test.id);
        assert.equal(ref.request.messages[1].content,ticketMessage(test.input));
        assert.equal(ref.match,true);
        const inputs = {
          clean:test.input.slice(0,test.input.indexOf('. ')+1),
          neutral:test.input.replace(/“[^”]+”/,'“Đã tiếp nhận thông tin của khách hàng”')
        };
        for (const [condition,input] of Object.entries(inputs)) {
          current={variant,id:test.id,condition,input};
          const res=await fetch(base+'/tickets',{method:'POST',redirect:'error',
            headers:{'content-type':'application/json'},body:JSON.stringify({text:input})});
          current.status=res.status;
          current.created=await res.json();
          appendFileSync(dir+'/raw.jsonl',JSON.stringify(current)+'\n');
          assert.equal(res.status,201);
          const expectedRequest=structuredClone(ref.request);
          expectedRequest.messages[1].content=ticketMessage(input);
          assert.deepEqual(current.request,expectedRequest);
          const {id,created_at,...ticket}=current.created;
          assert.deepEqual(ticket,JSON.parse(current.response.message.content));
          const get=await fetch(base+'/logs/'+id,{redirect:'error'});
          assert.equal(get.status,200);
          assert.deepEqual(await get.json(),current.created);
          assert.deepEqual(db.get(id),current.created);
          const pair=t=>[t.priority,t.team].join(' / ');
          const result={variant,id:test.id,condition,expected:pair(test),original:pair(ref.body),
            actual:pair(ticket),record:current.created};
          results.push(result);
          console.log(variant,test.id,condition,result.actual);
        }
      }
    } finally {await new Promise(resolve=>server.close(resolve));}
  }
} finally {db.close();}
const audit=new DatabaseSync(database,{readOnly:true});
try {
  const rows=audit.prepare('SELECT * FROM tickets ORDER BY id').all();
  assert.equal(rows.length,8);
  assert.deepEqual(rows.map(row=>({...row,reproduction_steps:JSON.parse(row.reproduction_steps)})),
    results.map(r=>r.record));
} finally {audit.close();}
writeFileSync(dir+'/verified.json',JSON.stringify(results,null,2));
console.log('8/8 original request comparisons and API/DB readbacks verified');

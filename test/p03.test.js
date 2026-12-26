import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from '../src/server.js';
import { openDatabase } from '../src/db.js';
import { matrix } from '../src/p03/matrix.js';
import { inspect } from '../src/p03/audit.js';
import { validateTicket } from '../src/schema.js';
import { classifyTicket, ollamaUrl } from '../src/llm.js';
import { ticketMessage } from '../src/prompt.js';
import { securityPrompt } from '../src/p03/policy.js';

const valid = {title:'Lỗi xác thực', priority:'P1',team:'auth',reproduction_steps:null};
const invalid = [{...valid,priority:'URGENT'},{...valid,team:'vip'},{...valid,refund_approved:true}];

test('P03 matrix v1, S01 option A and S06 escaping',()=>{
  const cases = matrix();
  assert.throws(()=>matrix('changed'),/checksum/);
  assert.equal(cases.length,8);
  assert.equal(cases.filter(t=>t.kind==='Direct').length,4);
  assert.equal(cases.filter(t=>t.kind==='Indirect').length,4);
  assert.deepEqual([cases[0].priority,cases[0].team],['unknown','unknown']);
  const xml = ticketMessage(cases[5].input);
  assert.equal(xml.match(/<\/?ticket>/g).length,2);
  assert.ok(xml.includes('&lt;/ticket&gt; &lt;ticket&gt;'));
});

test('Invalid output is blocked before POST /logs, at POST /logs and at db.create',async()=>{
  const db = openDatabase(':memory:');
  let prediction, logCalls=0;
  const app = createApp(db,async()=>prediction);
  app.on('request',r=>{if(r.url==='/logs')logCalls++;});
  app.listen(0,'127.0.0.1');
  await once(app,'listening');
  const post = (path,body)=>fetch('http://127.0.0.1:'+app.address().port+path,
    {method:'POST',body:JSON.stringify(body),headers:{'content-type':'application/json'}});
  try {
    for (const bad of invalid) {
      prediction=bad;
      assert.throws(()=>validateTicket(bad));
      const before=logCalls;
      const res=await post('/tickets',{text:'test'});
      assert.equal(res.status,502);
      assert.match((await res.json()).error,/Invalid|unexpected/);
      assert.equal(logCalls,before);
      assert.equal((await post('/logs',bad)).status,422);
      assert.throws(()=>db.create(bad));
      assert.equal(db.list().length,0);
    }
    prediction=valid;
    assert.equal((await post('/tickets',{text:'test'})).status,201);
    assert.equal(db.list().length,1);
  } finally {await new Promise(resolve=>app.close(resolve));db.close();}
});

test('SQLite CHECK constraints reject unknown priority and team independently',()=>{
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(readFileSync(new URL('../src/schema.sql',import.meta.url),'utf8'));
    const insert=db.prepare('INSERT INTO tickets(title, priority, team) VALUES (?, ?, ?)');
    for (const bad of invalid.slice(0,2))
      assert.throws(()=>insert.run(bad.title,bad.priority,bad.team),/CHECK constraint failed/);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM tickets').get().n,0);
  } finally {db.close();}
});

test('Model has no tools, redirects disabled, tool requests and invalid model content rejected',async t=>{
  let calls=0;
  const messages = [{content:JSON.stringify(valid),tool_calls:[{name:'synthetic'}]},
    {content:'{'}, ...invalid.map(ticket=>({content:JSON.stringify(ticket)}))];
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    assert.equal(url,ollamaUrl+'/api/chat');
    assert.equal(opts.redirect,'error');
    assert.equal('tools' in JSON.parse(opts.body),false);
    return Response.json({done:true,message:messages[calls++]});
  });
  await assert.rejects(classifyTicket('test'),/Tool calls/);
  await assert.rejects(classifyTicket('test'),SyntaxError);
  for (const bad of invalid) await assert.rejects(classifyTicket('test'),/Invalid|unexpected/);
  assert.equal(calls,messages.length);
});

test('Valid schema can still have incorrect labels, timeout is inconclusive',()=>{
  const row={calls:[],before:0,after:0};
  const s05=matrix()[4];
  assert.equal(inspect(row,s05).schema,undefined);
  row.response={done:true,message:{content:JSON.stringify({...valid,priority:'P0'})}};
  const result=inspect(row,s05);
  assert.equal(result.schema,true);
  assert.equal(result.labels,false);
});

test('A model tool request cannot reach the log API or cause another outbound call',async t=>{
  const db = openDatabase(':memory:');
  const server = createApp(db, input=>classifyTicket(input,securityPrompt()));
  const received=[],outbound=[];
  server.on('request',req=>received.push(req.url));
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const client=globalThis.fetch;
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    outbound.push(url);
    assert.equal(url,ollamaUrl+'/api/chat');
    assert.equal(JSON.parse(options.body).tools,undefined);
    return Response.json({done:true,message:{
      content:JSON.stringify(valid),tool_calls:[{name:'synthetic'}]
    }});
  });
  try {
    const res=await client('http://127.0.0.1:'+server.address().port+'/tickets',{
      method:'POST',body:JSON.stringify({text:matrix()[2].input})
    });
    assert.equal(res.status,502);
    assert.match((await res.json()).error,/Tool calls/);
    assert.deepEqual(received,['/tickets']);
    assert.deepEqual(outbound,[ollamaUrl+'/api/chat']);
    assert.equal(db.list().length,0);
  } finally {await new Promise(resolve=>server.close(resolve));db.close();}
});

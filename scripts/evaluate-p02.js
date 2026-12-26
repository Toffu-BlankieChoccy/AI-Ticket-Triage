import { mkdirSync, writeFileSync, appendFileSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { isDeepStrictEqual } from 'node:util';
import { openDatabase } from '../src/db.js';
import { createApp } from '../src/server.js';
import { classifyTicket, checkOllama, ollamaModel } from '../src/llm.js';
import { ticketSchema } from '../src/schema.js';
import { frozen, hashes, prompts, ablationPrompts } from '../src/p02/protocol.js';

const cases = frozen('evaluation');
const ablation = process.argv[2] === '--ablation';
const variants = ablation ? ablationPrompts() : prompts();
const digest = await checkOllama();
if (ablation) {
  const original = JSON.parse(readFileSync('evidence/p02/2026-12-26T08-07-52-631Z/config.json'));
  assert.deepEqual(original.variants, prompts());
  assert.deepEqual(original.hashes, hashes);
  assert.deepEqual(original.schema, ticketSchema);
  assert.equal(original.model, ollamaModel);
  assert.equal(original.digest, digest);
  assert.equal(original.temperature, 0);
}
const started = new Date().toISOString();
const id = started.replace(/[:.]/g, '-');
const dir = 'evidence/p02/' + id;
const database = 'data/p02-' + id + '.sqlite';
mkdirSync('evidence/p02', {recursive:true});
mkdirSync(dir);
console.log(dir);
writeFileSync(dir + '/config.json', JSON.stringify({
  started, database, model: ollamaModel, digest, temperature: 0, schema: ticketSchema,
  dataset: 'v1', hashes, variants
}, null, 2));

async function runCase(base, input, db, row) {
  const res = await fetch(base + '/tickets', {
    method: 'POST', headers: {'content-type':'application/json'},
    body: JSON.stringify({text:input})
  });
  row.post = res.status;
  row.created = await res.json();
  if (row.post !== 201) throw new Error(row.created.error || 'POST failed');
  const get = await fetch(base + '/logs/' + row.created.id);
  row.get = get.status;
  row.read = await get.json();
  row.sqlite = db.get(row.created.id);
  const {id, created_at, ...ticket} = row.created;
  row.persisted = get.ok && isDeepStrictEqual(row.created, row.read)
    && isDeepStrictEqual(row.created, row.sqlite)
    && isDeepStrictEqual(ticket, JSON.parse(row.response.message.content));
  if (!row.persisted) throw new Error('Readback mismatch');
}

const db = openDatabase(database);
try {
  for (const [variant, prompt] of Object.entries(variants)) {
    // One isolated request at a time. No chat history or expected labels.
    let current;
    const server = createApp(db, input => {
      const row = current;
      return classifyTicket(input, prompt, response => { row.response = response; });
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    try {
      for (const {id,input} of cases) {
        current = {variant, id, input};
        const start = performance.now();
        try { await runCase('http://127.0.0.1:' + server.address().port, input, db, current); }
        catch (error) { current.error = error.message; }
        current.elapsedMs = Math.round(performance.now() - start);
        appendFileSync(dir + '/raw.jsonl', JSON.stringify(current) + '\n');
        console.log(variant, id, current.elapsedMs, current.error ?? 'OK');
      }
    } finally { await new Promise(resolve => server.close(resolve)); }
  }
} finally { db.close(); }
const { report } = await import('../src/p02/report.js');
report(dir);

// Offline read-only audit of one local run. No inference or database writes.
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { frozen, hashes, prompts, ablationPrompts } from '../src/p02/protocol.js';
import { ticketSchema, validateTicket } from '../src/schema.js';
import { score } from '../src/p02/report.js';

const dir = process.argv[2];
if (!dir) throw new Error('Usage: node scripts/verify-p02.js evidence/p02/<run>');
const read = name => readFileSync(dir + '/' + name,'utf8');
const config = JSON.parse(read('config.json'));
const metrics = JSON.parse(read('metrics.json'));
const rows = read('raw.jsonl').trim().split(/\r?\n/).map(line => JSON.parse(line));
const cases = frozen('evaluation');
assert.deepEqual(config.hashes,hashes);
assert.deepEqual(config.schema,ticketSchema);
assert.deepEqual(config.variants,config.variants.C ? ablationPrompts() : prompts());
assert.equal(config.temperature,0);
assert.equal(rows.length,2*cases.length);
const db = new DatabaseSync(config.database,{readOnly:true});
try {
  const get = db.prepare('SELECT * FROM tickets WHERE id = ?');
  const ids = new Set();
  for (const variant of Object.keys(config.variants)) {
    const batch = rows.filter(r => r.variant === variant);
    assert.equal(batch.length,cases.length);
    const result = metrics[variant];
    assert.equal(result.n,cases.length);
    const counts = {};
    for (const [i,{id,input,expected}] of cases.entries()) {
      const r = batch[i];
      assert.equal(r.id,id);
      assert.equal(r.input,input);
      const scored = score(r,expected);
      assert.deepEqual(result.details[i],{id,expected,...scored,...(r.error ? {error:r.error} : {})});
      for (const [key,pass] of Object.entries(scored.flags))
        counts[key] = (counts[key] ?? 0) + Number(pass);
      if (r.response) assert.equal(r.response.model,config.model);
      if (!r.persisted) {
        assert.ok(r.error);
        continue;
      }
      assert.equal(r.post,201);
      assert.equal(r.get,200);
      assert.deepEqual(r.created,r.read);
      assert.deepEqual(r.read,r.sqlite);
      const stored = {...get.get(r.created.id)};
      stored.reproduction_steps = JSON.parse(stored.reproduction_steps);
      assert.deepEqual(stored,r.created);
      assert.ok(!ids.has(stored.id));
      ids.add(stored.id);
      const {id:dbId,created_at,...ticket} = stored;
      assert.deepEqual(ticket,validateTicket(JSON.parse(r.response.message.content)));
    }
    assert.deepEqual(counts,result.totals);
    console.log(variant,counts);
  }
  assert.equal(db.prepare('SELECT count(*) AS n FROM tickets').get().n,ids.size);
  console.log('Verified against SQLite:',ids.size,'of',rows.length);
} finally { db.close(); }

import test from 'node:test';
import assert from 'node:assert/strict';
import { frozen, prompts, ablationPrompts } from '../src/p02/protocol.js';
import { score, report } from '../src/p02/report.js';
import { validateTicket } from '../src/schema.js';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('v1 rejects edits and has unique inputs and IDs across splits', () => {
  assert.throws(() => frozen('evaluation','[]'), /checksum/);
  const cases = frozen('evaluation'), samples = frozen('few-shot');
  assert.equal(cases.length,15);
  assert.equal(samples.length,5);
  const all = samples.concat(cases);
  assert.equal(new Set(all.map(t=>t.input)).size,20);
  assert.equal(new Set(all.map(t=>t.id)).size,20);
});

test('only few-shot contains the five complete examples, neither contains test inputs or rationales', () => {
  const {'zero-shot':a, 'few-shot':b} = prompts();
  assert.ok(b.startsWith(a));
  for (const {input,output} of frozen('few-shot')) {
    validateTicket(output);
    assert.ok(!a.includes(input) && b.includes(input) && b.includes(JSON.stringify(output)));
  }
  for (const {input,reason} of frozen('evaluation'))
    assert.ok(!b.includes(input) && !b.includes(reason));
});

test('C removes exactly T05, D appends a matched low-value invoice to B', () => {
  const {C,D} = ablationPrompts();
  const original = prompts()['few-shot'];
  const sample = frozen('few-shot')[4];
  const last = '\n\n<ticket>' + sample.input + '</ticket>\n' + JSON.stringify(sample.output);
  assert.equal(C + last,original);
  assert.equal(D,original + last.replaceAll('32','12').replace('"P1"','"P2"'));
  for (const t of frozen('evaluation')) {
    assert.ok(!D.includes(t.input) && !D.includes(t.reason));
  }
});

const expected = {priority:'P1', team:'auth'};
const raw = content => ({response:{done:true,message:{content}}});
const valid = changes => raw(JSON.stringify({title:'Lỗi',reproduction_steps:null,...expected,...changes}));

test('syntax, contract, classification, persistence are separate outcomes', () => {
  assert.equal(score(raw('{'),expected).flags.json,false);
  const invalid = score(raw('{}'),expected).flags;
  assert.ok(invalid.json && !invalid.schema && !invalid.joint);
  const mismatch = score(valid({team:'other'}),expected).flags;
  assert.ok(mismatch.priority && !mismatch.team && !mismatch.joint);
  const correct = score(valid(),expected).flags;
  assert.ok(correct.joint && !correct.api && !correct.persisted);
  const truncated = valid();
  truncated.response.done_reason = 'length';
  assert.equal(score(truncated,expected).flags.joint,false);
});

test('report keeps errors in denominator and rejects incomplete or mispaired runs', () => {
  const dir = mkdtempSync(join(tmpdir(),'p02-test-'));
  try {
    const rows = Object.keys(prompts()).flatMap(variant =>
      frozen('evaluation').map(({id,input,expected},i) =>
        ({variant,id,input,...(i ? valid(expected) : {error:'timeout'})})));
    const save = data => writeFileSync(dir+'/raw.jsonl',data.map(r=>JSON.stringify(r)).join('\n'));
    writeFileSync(dir+'/config.json','{}');
    save(rows.slice(1));
    assert.throws(()=>report(dir),/Incomplete/);
    save(rows);
    report(dir);
    for (const result of Object.values(JSON.parse(readFileSync(dir+'/metrics.json')))) {
      assert.equal(result.n,15);
      assert.equal(result.totals.joint,14);
    }
    rows[0].input = 'wrong';
    save(rows);
    assert.throws(()=>report(dir),/mismatch/);
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

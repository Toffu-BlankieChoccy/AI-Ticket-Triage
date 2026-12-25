import { mkdirSync, writeFileSync } from 'node:fs';
import { openDatabase } from '../src/db.js';
import { createApp } from '../src/server.js';

// This checks the real local API and database only. It does not call an LLM.
mkdirSync('evidence', { recursive: true });
const db = openDatabase('data/api-check.sqlite');
const server = createApp(db);
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
try {
  const input = {
    title: 'Không mở được hóa đơn', priority: 'P1', team: 'billing', reproduction_steps: null
  };
  const post = body => fetch(base + '/logs', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
  });
  const invalid = await post({ ...input, extra: true });
  const response = await post(input);
  const created = await response.json();
  if (invalid.status !== 422 || response.status !== 201 || !created.id) throw new Error('Unexpected status');
  const read = await fetch(`${base}/logs/${created.id}`);
  const retrieved = await read.json();
  const stored = db.get(created.id);
  if (read.status !== 200 || JSON.stringify(created) !== JSON.stringify(retrieved) ||
      JSON.stringify(created) !== JSON.stringify(stored)) throw new Error('Persistence mismatch');
  const evidence = {
    checked_at: new Date().toISOString(), scope: 'Local API and SQLite only; no LLM call',
    create_status: response.status, read_status: read.status, invalid_status: invalid.status,
    database: 'data/api-check.sqlite', record: stored
  };
  writeFileSync('evidence/api-check.json', JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify(evidence, null, 2));
} finally {
  await new Promise(resolve => server.close(resolve));
  db.close();
}

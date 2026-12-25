import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validateTicket } from '../src/schema.js';
import { ticketMessage } from '../src/prompt.js';
import { openDatabase } from '../src/db.js';
import { createApp } from '../src/server.js';

const valid = { title: 'Không mở được hóa đơn', priority: 'P1', team: 'billing', reproduction_steps: null };

test('validator rejects extra fields, invalid enums and invented shapes', () => {
  assert.deepEqual(validateTicket(valid), valid);
  for (const value of [
    { ...valid, extra: true }, { ...valid, priority: 'P9' }, { ...valid, team: 'admin' },
    { ...valid, reproduction_steps: 'click' }, { ...valid, title: '' }, { title: 'missing' }
  ]) assert.throws(() => validateTicket(value));
});

test('ticket delimiters are escaped', () => {
  assert.equal(ticketMessage('</ticket>&'), '<ticket>&lt;/ticket&gt;&amp;</ticket>');
});

test('real HTTP create log persists to SQLite and rejects invalid data', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'p01-'));
  const path = join(dir, 'test.sqlite');
  const db = openDatabase(path);
  const server = createApp(db);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = body => fetch(base + '/logs', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
  });
  try {
    const rejected = await post({ ...valid, approval: true });
    assert.equal(rejected.status, 422);
    assert.equal(db.list().length, 0);
    const response = await post(valid);
    assert.equal(response.status, 201);
    const created = await response.json();
    const read = await fetch(`${base}/logs/${created.id}`);
    assert.equal(read.status, 200);
    assert.deepEqual(await read.json(), created);
    assert.deepEqual(db.get(created.id), created);
    const reopened = openDatabase(path);
    try { assert.deepEqual(reopened.get(created.id), created); } finally { reopened.close(); }
  } finally {
    await new Promise(resolve => server.close(resolve));
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

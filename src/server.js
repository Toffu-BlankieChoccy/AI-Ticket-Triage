import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openDatabase } from './db.js';
import { validateTicket } from './schema.js';
import { classifyTicket } from './llm.js';

function send(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 32768) throw new Error('Request too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export function createApp(db, classify = classifyTicket) {
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (req.method === 'GET' && path === '/logs') return send(res, 200, db.list());
    const match = path.match(/^\/logs\/(\d+)$/);
    if (req.method === 'GET' && match) {
      const row = db.get(Number(match[1]));
      return send(res, row ? 200 : 404, row || { error: 'Not found' });
    }
    if (req.method !== 'POST' || !['/logs', '/tickets'].includes(path))
      return send(res, 404, { error: 'Not found' });
    let body;
    try { body = await readJson(req); }
    catch { return send(res, 400, { error: 'Invalid or oversized JSON' }); }
    if (path === '/logs') {
      try { validateTicket(body); }
      catch (error) { return send(res, 422, { error: error.message }); }
      try { return send(res, 201, db.create(body)); }
      catch { return send(res, 500, { error: 'Database write failed' }); }
    }
    if (!body || typeof body.text !== 'string' || !body.text.trim() || body.text.length > 10000 ||
        Object.keys(body).some(k => k !== 'text'))
      return send(res, 422, { error: 'Expected only text, 1–10000 characters' });
    let ticket;
    try { ticket = validateTicket(await classify(body.text)); }
    catch (error) { return send(res, 502, { error: error.message }); }
    try {
      // Fixed loopback destination. The ticket cannot choose a URL or action.
      const port = server.address().port;
      const response = await fetch(`http://127.0.0.1:${port}/logs`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(ticket),
        redirect: 'error', signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) return send(res, 502, { error: 'Create log API failed' });
      return send(res, 201, await response.json());
    } catch { return send(res, 502, { error: 'Create log API unavailable' }); }
  });
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const db = openDatabase(process.env.DB_PATH || 'data/tickets.sqlite');
  const server = createApp(db);
  server.listen(Number(process.env.PORT || 3000), '127.0.0.1', () =>
    console.log(`Listening on http://127.0.0.1:${server.address().port}`));
  const stop = () => server.close(() => { db.close(); process.exit(0); });
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

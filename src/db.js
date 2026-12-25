import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { validateTicket } from './schema.js';

export function openDatabase(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const insert = db.prepare('INSERT INTO tickets (title, priority, team, reproduction_steps) VALUES (?, ?, ?, ?)');
  const find = db.prepare('SELECT * FROM tickets WHERE id = ?');
  const list = db.prepare('SELECT * FROM tickets ORDER BY id');
  const decode = row => row ? { ...row, reproduction_steps: row.reproduction_steps === null ? null : JSON.parse(row.reproduction_steps) } : null;
  return {
    create(ticket) {
      validateTicket(ticket);
      const result = insert.run(ticket.title, ticket.priority, ticket.team,
        ticket.reproduction_steps === null ? null : JSON.stringify(ticket.reproduction_steps));
      return decode(find.get(result.lastInsertRowid));
    },
    get(id) { return decode(find.get(id)); },
    list() { return list.all().map(decode); },
    close() { db.close(); }
  };
}

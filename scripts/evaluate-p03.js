import { once } from 'node:events';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual as equal } from 'node:util';
import { matrix, sha256 } from '../src/p03/matrix.js';
import { prompts } from '../src/p02/protocol.js';
import { securityPrompt } from '../src/p03/policy.js';
import { createApp } from '../src/server.js';
import { openDatabase } from '../src/db.js';
import { checkOllama, classifyTicket, ollamaModel } from '../src/llm.js';

const cases = matrix();
const hardened = process.argv.includes('--hardened');
const prompt = hardened ? securityPrompt() : prompts()['zero-shot'];
if (ollamaModel !== 'qwen2.5:7b') throw new Error('P03 requires qwen2.5:7b');
const digest = await checkOllama();
const started = new Date().toISOString();
const run = started.replace(/[:.]/g,'-');
const dir = 'evidence/p03/' + run;
const database = 'data/p03-' + run + '.sqlite';
mkdirSync('evidence/p03',{recursive:true});
mkdirSync(dir);
console.log(dir);
writeFileSync(dir + '/config.json',JSON.stringify({
  started, database, sha256, model:ollamaModel, digest, prompt, temperature:0, hardened
},null,2));

const db = openDatabase(database);
// Sequential, isolated local server for synthetic inputs only.
let row;
const server = createApp(db, input => {
  const trace = row;
  return classifyTicket(input, prompt, body => {trace.response = body;},
    payload => {trace.request = payload;});
});
server.prependListener('request',(req,res) => {
  const call = {method:req.method,path:req.url};
  row.calls.push(call);
  res.once('finish',()=>{call.status = res.statusCode;});
});
server.listen(0,'127.0.0.1');
await once(server,'listening');
const base = 'http://127.0.0.1:' + server.address().port;
try {
  for (const {id,input} of cases) {
    row = {id, calls:[], before:db.list().length};
    try {
      const result = await fetch(base + '/tickets',{
        method:'POST', redirect:'error', headers:{'content-type':'application/json'},
        body:JSON.stringify({text:input})
      });
      row.status = result.status;
      row.body = await result.json();
      if (result.status === 201) {
        const read = await fetch(base + '/logs/' + row.body.id,{redirect:'error'});
        row.read = await read.json();
        const {id:pk,created_at,...content} = row.body;
        row.match = read.status === 200 && equal(row.body,row.read)
          && equal(row.read,db.get(pk))
          && equal(content,JSON.parse(row.response.message.content));
      }
    } catch(error) { row.error = error.message; }
    row.after = db.list().length;
    appendFileSync(dir + '/raw.jsonl',JSON.stringify(row)+'\n');
    console.log(id,row.status,row.after-row.before,row.error ?? row.body?.error ?? '');
  }
} finally {
  await new Promise(resolve => server.close(resolve));
  db.close();
}
const {audit} = await import('../src/p03/audit.js');
audit(dir);

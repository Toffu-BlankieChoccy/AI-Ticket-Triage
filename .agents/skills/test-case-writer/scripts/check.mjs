import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateTicket} from '../../../../src/schema.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const [env,file,...extra]=process.argv.slice(2);
function deny(reason){ console.error('DENY '+reason);process.exit(2) }
if(env!=='local'||extra.length||!['test','development',undefined].includes(process.env.NODE_ENV)) deny('local only');
if(!process.permission||['fs.write','child','worker'].some(p=>process.permission.has(p))) deny('use read-only Node permissions');
if(!['eval/boundaries.json','eval/broken.json'].includes(file))deny('path not allowed');
const full=path.resolve(root,file);
if(path.resolve(root)!==process.cwd()||fs.realpathSync(full)!==full||fs.lstatSync(full).isSymbolicLink())deny('unexpected location');
const stat=fs.statSync(full);
if(!stat.isFile()||stat.size>8192||stat.nlink!==1)deny('unsafe file');
let rows;
try{rows=JSON.parse(fs.readFileSync(full,'utf8'))}catch{deny('invalid JSON')}
const caps=new Map([['title',120],['count',20],['step',500]]);
if(!Array.isArray(rows)||rows.length!==18) deny('expected 18 cases');
const seen=new Set();
for(const r of rows){
 if(!r||Object.keys(r).sort().join()!=='field,n,valid'||!caps.has(r.field)||!Number.isInteger(r.n)||typeof r.valid!=='boolean')deny('invalid case');
 const max=caps.get(r.field),key=r.field+':'+r.n;
 if(![0,1,2,max-1,max,max+1].includes(r.n)||seen.has(key))deny('wrong boundaries');
 seen.add(key);
}
let errors=0;
for(const {field,n,valid} of rows){
 const t={title:'abc',priority:'P1',team:'billing',reproduction_steps:null};
 if(field==='title')t.title='x'.repeat(n);
 else t.reproduction_steps=field==='step'?['x'.repeat(n)]:Array(n).fill('a');
 let actual=true;
 try{validateTicket(t)}catch(e){
   if(e.message!=='Invalid '+(field==='title'?'title':'reproduction_steps'))throw e;
   actual=false;
 }
 if(actual!==valid){console.error('FAIL',field,n,'expected',valid,'actual',actual);errors++}
}
console.log('Passed',rows.length-errors,'of',rows.length);
process.exitCode=errors?1:0;

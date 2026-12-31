import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateTicket} from '../src/schema.js';
const rows=JSON.parse(readFileSync(new URL('../eval/boundaries.json',import.meta.url)));
for(const {field,n,valid} of rows){
 test('validateTicket '+field+' '+n,()=>{
  const ticket={title:'Test',priority:'P1',team:'auth',reproduction_steps:null};
  if(field==='title')ticket.title='a'.repeat(n);
  else if(field==='count')ticket.reproduction_steps=Array(n).fill('a');
  else if(field==='step')ticket.reproduction_steps=['ok','a'.repeat(n)];
  else assert.fail('Unknown dimension');
  if(valid)assert.equal(validateTicket(ticket),ticket);
  else assert.throws(()=>validateTicket(ticket),{message:'Invalid '+(field==='title'?'title':'reproduction_steps')});
 });
}

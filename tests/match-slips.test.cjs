'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html = fs.readFileSync(require('node:path').join(__dirname, '../src/index.template.html'),'utf8');
function scoped(...args) {
 const code=html.match(/      function selectMatchSlips\([\s\S]*?\n      \}/);
 assert.ok(code, 'Missing pending-slip scope selection');
 return new Function('return (' + code[0] + ');')()(...args);
}
const match=(id,order,round,status='pending')=>({id,order,round,status});
const input=[match('a',2,1),match('b',1,1,'completed'),match('c',4,2),match('d',3,2)];
test('all pending, individual rounds and court assignments select the correct ordered slips without rewriting state',()=>{
 const before=JSON.stringify(input);
 assert.deepEqual(scoped(input,'all',['d',null]).map(x=>x.id),['a','d','c']);
 assert.deepEqual(scoped(input,'r:1',[]).map(x=>x.id),['a']);
 assert.deepEqual(scoped(input,'assigned',['d',null,'b']).map(x=>x.id),['d']);
 assert.equal(JSON.stringify(input),before);
});
test('empty, completed and out-of-scope fixtures never print',()=>{
 assert.deepEqual(scoped([],'all',[]),[]);
 assert.deepEqual(scoped(input,'r:17',[]),[]);
 assert.deepEqual(scoped(input,'bogus',[]),[]);
 assert.deepEqual(scoped(input,'assigned',[]),[]);
});

'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/index.template.html'),'utf8');
function fn(name){const s=src.indexOf('      function '+name+'(');assert.ok(s>=0,'Missing '+name);return src.slice(s,src.indexOf('\n      }',s)+8);}
function get(){return new Function(fn('readCourtAssignments')+fn('availableCourtMatches')+'return {readCourtAssignments,availableCourtMatches};')();}
const m=(id,a,b,order,status='pending')=>({id,participantAId:a,participantBId:b,order,status});
const games=[m('ad','a','d',1),m('bc','b','c',2),m('ac','a','c',3),m('db','d','b',4),m('ab','a','b',5),m('dc','d','c',6)];
test('old backups have no courts; new ones restore only unique, non-overlapping pending assignments',()=>{
  const {readCourtAssignments:r}=get();
  assert.deepEqual(r(undefined,games),[]);
  assert.deepEqual(r(['ad',null,'bc'],games),['ad',null,'bc']);
  for(const value of [null,'ad',[false],Array(33).fill(null),['none'],['ad','ad'],['ad','dc'],['z']]){
    assert.equal(r(value,[...games,m('z','x','y',7,'completed')]),null);
  }
});
test('free courts offer only compatible pending matches in order, including late entrants',()=>{
  const {availableCourtMatches:f}=get(), late=m('late','e','f',7);
  assert.deepEqual(f(['ad',null],[late,...games].reverse()).map(x=>x.id),['bc','late']);
  assert.deepEqual(f(['ad','bc'],games),[]);
  assert.deepEqual(f([null,null],games.map((g,i)=>i?g:{...g,status:'completed'})).map(x=>x.id),['bc','ac','db','ab','dc']);
});

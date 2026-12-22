const { test } = require('node:test');
const assert = require('node:assert/strict');
const source = require('node:fs').readFileSync(require('node:path').join(__dirname, '../src/index.template.html'), 'utf8');
function extract(name) {
  const start = source.indexOf('      function ' + name + '(');
  assert.notEqual(start, -1, 'Missing ' + name);
  const firstLine = source.slice(start,source.indexOf('\n',start));
  if (firstLine.trimEnd().endsWith('}')) return firstLine;
  const end = source.indexOf('\n      }', start);
  return source.slice(start, end + 8);
}
function core() {
  return new Function("let seq=0;function createId(){return 'id'+(++seq)}" +
    ['normalizeName','nameKey','generateRoundRobin','validateRoundRobin','planLateEntrant'].map(extract).join('\n') +
    'return {generateRoundRobin,validateRoundRobin,planLateEntrant};')();
}
const people = n => Array.from({length:n}, (_,i) => ({id:'p'+i,name:'Player '+i}));
test('late arrivals append complete pair coverage without rewriting any earlier fixture, bye or score', () => {
  for (const start of [3,4,5,12,63]) {
    const api = core(), roster = people(start), schedule = api.generateRoundRobin(roster);
    Object.assign(schedule[0].matches[0], {status:'completed', result:'draw',scoreA:2,scoreB:2});
    for (let k=0; k<Math.min(2,64-start); k++) {
      const before = JSON.stringify(schedule), count = roster.length;
      const batch = api.planLateEntrant(roster,schedule,' Guest  ' + k + ' ');
      assert.equal(batch.ok,true); assert.equal(batch.participant.name, 'Guest '+k);
      assert.equal(batch.rounds.length,count); assert.equal(JSON.stringify(schedule),before);
      const old = schedule.flatMap(r => r.matches).length;
      for (const [i,r] of batch.rounds.entries()) {
        assert.equal(r.number,schedule.length+i+1); assert.equal(r.byeParticipantId,null); assert.equal(r.matches.length,1);
        const m=r.matches[0]; assert.equal(m.order,old+i+1); assert.equal(m.round,r.number); assert.equal(m.status,'pending');
        assert.equal(m.participantAId,roster[i].id);assert.equal(m.participantBId,batch.participant.id);
      }
      roster.push(batch.participant); schedule.push(...batch.rounds);
      assert.equal(api.validateRoundRobin(schedule,roster),true);
      assert.equal(new Set(schedule.flatMap(r=>r.matches).map(m=>m.id)).size, roster.length*(roster.length-1)/2);
      const bad=structuredClone(schedule); bad.at(-1).matches[0].participantAId=bad.at(-2).matches[0].participantAId;
      assert.equal(api.validateRoundRobin(bad,roster),false);
    }
  }
});
test('late-arrival names and participant limit use existing roster rules', () => {
  const a=core(),r=people(3),s=a.generateRoundRobin(r),before=JSON.stringify([r,s]);
  for (const [text,reason] of [['  ','requiredName'],[' pLayER   0 ','duplicateName'],['😺'.repeat(81),'bulkTooLong']])
    assert.equal(a.planLateEntrant(r,s,text).reason,reason);
  assert.equal(a.planLateEntrant(r,s,'😺'.repeat(80)).ok,true);
  assert.equal(a.planLateEntrant(people(64),[],'Final').reason,'tooMany');
  assert.equal(JSON.stringify([r,s]),before);
});

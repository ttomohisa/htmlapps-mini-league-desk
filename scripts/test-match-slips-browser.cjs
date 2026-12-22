'use strict';
// Exercise the real export menu, then capture the browser print surface as PDF.
// Synthetic roster only. BROWSER_EXECUTABLE_PATH may select an installed Chrome.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const out=path.resolve('test-results/match-slips');fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||undefined});
try{for(const [locale,width,mode] of [['en',1280,'score'],['ja',320,'winDrawLoss'],['en',390,'winLoss']]){
 const c=await b.newContext({locale,viewport:{width,height:810},reducedMotion:'reduce'}),p=await c.newPage(),errors=[]; p.on('pageerror',e=>errors.push(e.message)); await p.addInitScript(()=>{window.print=()=>{window.printCalls=(window.printCalls||0)+1}});
 await p.goto(pathToFileURL(path.resolve('dist/index.html')).href);
 if (!await p.locator('#setupOptions').evaluate(el=>el.open)) await p.locator('#setupOptions > summary').click();
 await p.locator('#tournamentName').fill('Local Mixed League');
 await p.locator('input[name=resultMode][value='+mode+']').check();
 await p.locator('#bulkDetails summary').click();
 const names=['Alpha','Bravo','Charlie','Delta',('長'.repeat(75)+'ABCDE')];
 await p.locator('#bulkParticipants').fill(names.join('\n'));await p.locator('#bulkAddButton').click();await p.locator('#confirmParticipantsButton').click();
 await p.locator('#nextMatchButton').click();
 if(mode==='score'){await p.locator('#scoreA').fill('3');await p.locator('#scoreB').fill('1');await p.locator('#scoreB').press('Enter');}else await p.locator('#resultAWin').click();
 const raw=await p.evaluate(()=>localStorage.getItem('mini-league-desk:active-event:v1'));
 const saved=JSON.parse(raw).event,match=saved.rounds.flatMap(r=>r.matches).filter(m=>m.status==='pending').sort((a,b)=>a.order-b.order);assert.equal(match.length,9);
 async function open(){await p.locator('#openExportButton').click();await p.locator('#slipScope').waitFor();}
 await open();assert.equal(await p.locator('#slipScope').inputValue(),'r:1');await p.locator('#slipScope').selectOption('r:2');await p.locator('#printSlipsButton').click();assert.equal(await p.locator('#printSheet .match-slip').count(),2);await p.evaluate(()=>dispatchEvent(new Event('afterprint')));
 await open();await p.locator('#slipScope').selectOption('all');assert.match(await p.locator('#slipCount').innerText(), /9.+3/);
 await p.locator('#printSlipsButton').click();assert.equal(await p.locator('#printSheet .slip-page').count(),3);
 const cards=await p.locator('.match-slip').evaluateAll(els=>els.map(el=>({header:el.querySelector('.slip-meta').textContent,names:[...el.querySelectorAll('.slip-name')].map(x=>x.textContent)})));
 assert.deepEqual(cards.map(x=>Number(x.header.match(/^#(\d+)/)[1])),match.map(m=>m.order));
 const players=new Map(saved.participants.map(x=>[x.id,x.name]));
 assert.deepEqual(cards.map(x=>x.names),match.map(x=>[players.get(x.participantAId),players.get(x.participantBId)]));
 assert.equal(await p.locator('.slip-line').count(),mode==='score'?18:0); assert.equal(await p.locator('.slip-check').count(),mode==='score'?0:mode==='winDrawLoss'?27:18);
 await p.emulateMedia({media:'print'});
 for (const sheet of await p.locator('.slip-page').all()) {
   const positions=await sheet.locator('.match-slip').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
   const [left,top,dx,dy]=positions[0];
   positions.forEach(([x,y,w,h],i)=>{assert.ok(Math.abs(x-left-(i%2)*dx)<2 && Math.abs(y-top-Math.floor(i/2)*dy)<2,'distinct slip slot');assert.ok(w>0&&h>0);});
 }
 const pdf=await p.pdf({path:path.join(out,mode+'.pdf'),preferCSSPageSize:true});
 assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,3,'A4: four + four + one, no extra sheet');
 await p.emulateMedia({media:'screen'});
 await open();await p.locator('#printEventButton').click();assert.equal(await p.locator('#printSheet .print-table').count(),6);assert.equal(await p.locator('.match-slip').count(),0);assert.equal(await p.evaluate(()=>localStorage.getItem('mini-league-desk:active-event:v1')),raw);
 assert.deepEqual(errors,[]);await c.close();console.log('PASS',locale,width,mode,cards.length);
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1})

'use strict';
// Focused native layout test. Only synthetic data; no clipboard/camera/permission use.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const cfg={"slug": "mini-league-desk", "bp": 600, "nav": "#leagueBottomBar"};
const evidence=path.resolve('test-results/mobile-layout');
async function bounds(locator,width,height,label,vertical=true){const r=await locator.boundingBox();assert.ok(r&&r.x>=-1&&r.x+r.width<=width+1&&(!vertical||(r.y>=-1&&r.y+r.height<=height+1)),label+': bounds '+JSON.stringify(r));}
// Expanding a secondary panel must not move either its control or the viewport.
async function stableBackup(page,stage,label) {
  const trigger=page.locator(stage==='setup'?'.setup-secondary [data-i18n="backupDetails"]':'.fixture-overview-tools [data-i18n="backupDetails"]');
  await trigger.scrollIntoViewIfNeeded();
  const position=()=>trigger.evaluate(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,scrollX,scrollY];});
  const settle=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
  await settle();const before=await position();
  const check=async phase=>{await settle();const after=await position();after.forEach((v,i)=>assert.ok(Math.abs(before[i]-v)<=1,label+' '+stage+' backup '+phase+': '+before+' -> '+after));};
  await trigger.click();await check('opened');
  const exportBtn=page.locator(stage==='setup'?'#setupExportBackupButton':'#exportBackupButton');
  assert.equal(await exportBtn.isVisible(),true);
  await trigger.press('Space');await check('closed');assert.equal(await exportBtn.isVisible(),false);
}
// Exercise the three new event workflows together on a real offline build.
async function combinedEvent(page,label) {
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mini-league-desk:active-event:v1')).event);
  const seat=async n=>{
    const row=page.locator('[data-court="'+n+'"]');
    if (!await row.locator('.court-picker').isVisible()) await row.locator('.court-actions button').first().click();
    await row.locator('.court-picker button.primary').click();
  };
  // Completing a match from Progress must not move focus down to its list row.
  await page.locator('#nextMatchButton').click();await page.locator('#scoreA').fill('2');await page.locator('#scoreB').fill('1');await page.locator('#scoreB').press('Enter');
  await page.waitForFunction(()=>document.activeElement.id==='nextMatchButton');
  await page.locator('#appToastAction').click();
  // Matrix focus must return to the same player's side, not the mirrored cell.
  await page.locator('[data-match-view="matrix"]').click();
  const cell=page.locator('.matrix-cell-button').last(), gameId=await cell.getAttribute('data-match-id'), rowId=await cell.getAttribute('data-matrix-row');
  await cell.click();await page.locator('#scoreA').fill('2');await page.locator('#scoreB').fill('1');await page.locator('#scoreB').press('Enter');
  await page.waitForFunction(([game,row])=>document.activeElement.dataset.matchId===game&&document.activeElement.dataset.matrixRow===row,[gameId,rowId]);
  await page.locator('#appToastAction').click();
  await page.locator('[data-match-view="rounds"]').click();
  await page.locator('#courtEnable').click();assert.deepEqual((await read()).courts,[null,null]);
  await page.locator('#courtAdd').click();await page.locator('#courtRemove').click();
  await page.locator('#courtDisable').click();assert.deepEqual((await read()).courts ?? [],[]);
  await page.locator('#courtEnable').click();await seat(1);
  assert.equal(await page.locator('#courtDisable').isDisabled(),true);

  const original=await read(), firstId=original.courts[0];
  await page.locator('#lateEntrantButton').click();await page.locator('#lateEntrantName').fill('Synthetic D');
  await page.locator('#lateEntrantName').press('Enter');
  const added=await read();
  assert.deepEqual(added.rounds.slice(0,original.rounds.length),original.rounds,label+': original schedule stays intact');
  assert.deepEqual(added.courts,original.courts);
  await seat(2);
  const running=await read(), matches=running.rounds.flatMap(r=>r.matches);
  assert.equal(new Set(running.courts).size,2);assert.equal(running.courts[0],firstId);
  const pairs=running.courts.map(id=>matches.find(m=>m.id===id));
  assert.equal(new Set(pairs.flatMap(m=>[m.participantAId,m.participantBId])).size,4);
  await page.reload();assert.deepEqual((await read()).courts,running.courts,label+': reload keeps both courts');
  await page.locator('#openExportButton').click();await page.locator('#slipScope').selectOption('assigned');
  await page.evaluate(()=>{window.print=()=>{window.__testPrintCount=(window.__testPrintCount||0)+1;};});
  await page.locator('#printSlipsButton').click();
  assert.equal(await page.locator('#printSheet .match-slip').count(),2);
  assert.equal(await page.evaluate(()=>window.__testPrintCount),1);
  assert.deepEqual((await read()).rounds,running.rounds,label+': printing does not record results');
  await page.locator('[data-court="1"] [data-match-id]').click();
  await page.locator('#scoreA').fill('2');await page.locator('#scoreB').fill('1');await page.locator('#scoreB').press('Enter');
  assert.deepEqual((await read()).courts,[null,running.courts[1]],label+': score frees only its court');
  await page.waitForFunction(()=>document.activeElement.closest('[data-court]')?.dataset.court==='1');
  await page.locator('#appToastAction').click();assert.deepEqual((await read()).courts,running.courts,label+': undo restores original court');
}
async function main(){fs.mkdirSync(evidence,{recursive:true});const browser=await chromium.launch();
try{const cases=[];for(const language of ['ja','en'])for(const [width,height]of [[1360,900],[cfg.bp+1,568],[cfg.bp,568],[320,568],[320,252],[393,252],[520,252]])cases.push({file:'dist/index.html',language,width,height});cases.push({file:'dist/index.self-extract.html',language:'en',width:360,height:640},{file:cfg.slug+'.html',language:'ja',width:1360,height:900});
for(const {file,language,width,height}of cases){const context=await browser.newContext({viewport:{width,height},locale:language,reducedMotion:'reduce'}),page=await context.newPage(),errors=[],requests=[],label=`${file} ${language} ${width}x${height}`;
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
try{await page.goto(pathToFileURL(path.resolve(file)).href);await page.locator('#helpButton').waitFor();

if(await page.locator('html').getAttribute('lang')!==language)await page.locator('#languageButton').click();
const title = page.locator('header .brand-name');
assert.equal(await title.textContent(), 'Mini League Desk');
const titleStyle = () => title.evaluate(el => {
  const text = document.createRange(); text.selectNodeContents(el);
  const box=el.getBoundingClientRect(), ink=text.getBoundingClientRect();
  return { font:getComputedStyle(el).fontFamily, size:getComputedStyle(el).fontSize, fits:ink.left>=box.left-1 && ink.right<=box.right+1 && ink.right<=document.querySelector('.header-actions').getBoundingClientRect().left };
});
const original=await titleStyle();assert.ok(original.fits,label+': full title');
await page.locator('#languageButton').click();assert.deepEqual(await titleStyle(),original,label+': same title in both languages');await page.locator('#languageButton').click();
assert.equal((await page.locator('[data-i18n="localBadge"]').textContent()).trim(),language==='ja'?'完全ローカル処理':'Fully local processing');if(await page.locator('.local-badge').isVisible())await bounds(page.locator('.local-badge'),width,height,label,false);
assert.equal(await page.locator('body > footer').isVisible(),page.viewportSize().width > 820,label+': informational footer');
assert.equal(await page.locator('#participantName').isVisible(),true,label+': direct participant entry');
assert.equal(await page.locator('#confirmParticipantsButton').isDisabled(),true,label+': empty roster cannot start');
if (height >= 500) await bounds(page.locator('#participantName'),width,height,label+': first screen name entry');
await stableBackup(page,'setup',label);
if (!await page.locator('#setupOptions').evaluate(el=>el.open)) await page.locator('#setupOptions > summary').click();
await page.locator('input[name=resultMode][value=score]').check();
const nameInput=page.locator('#participantName'),start=page.locator('#confirmParticipantsButton');
for(const [i,name] of ['Synthetic A','Synthetic B','Synthetic C'].entries()){
  await nameInput.fill(name);
  if (i===1) await page.locator('#addParticipantButton').click(); else await nameInput.press('Enter');
  assert.ok(await nameInput.evaluate(el=>el===document.activeElement&&el.value===''),label+': next name immediately');
  assert.equal(await start.isEnabled(),i===2);
}
assert.equal(await page.locator('#startHelp').innerText(),language==='ja'?'3人・全3試合':'3 people · 3 matches');
await nameInput.fill('Not yet added');await start.click();assert.ok(await nameInput.evaluate(el=>el===document.activeElement&&el.value==='Not yet added'));
await nameInput.press('Escape');assert.equal(await nameInput.inputValue(),'');
await start.click();await page.locator('#fixtureView').waitFor();
await stableBackup(page,'fixture',label);
// Move focus within the very same frame as the result dialog opens. The
// app may set an initial field, but must not later steal the user's selection.
await page.evaluate(() => { document.querySelector('#nextMatchButton').click(); document.querySelector('#scoreB').focus(); });
await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
assert.equal(await page.evaluate(()=>document.activeElement.id),'scoreB',label+': keep second score input focused');
await page.keyboard.press('Escape');assert.equal(await page.locator('#resultDialog').isVisible(),false);
if (file === 'dist/index.html' && width === 320) {
  // Failed persistence must not replace the warning with a green "recorded" notification.
  await page.evaluate(()=>{
    const write=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){if(k==='mini-league-desk:active-event:v1') throw new DOMException('Full','QuotaExceededError');return write.call(this,k,v);};
    // Close and reopen in one task. The old close event must not clear the reopened match.
    const next=document.querySelector('#nextMatchButton');
    next.click();document.querySelector('#cancelResultButton').click();next.click();
  });
  await page.locator('#scoreA').fill('3');await page.locator('#scoreB').fill('1');await page.locator('#scoreB').press('Enter');
  assert.equal(await page.locator('#progressCompleted').textContent(),'1',label+': unsaved score available for JSON backup');
  assert.equal(await page.locator('#appToast').getAttribute('data-tone'),'warning',label+': failed save is not reported as a success');
  assert.equal(await page.locator('#storageAlert').isVisible(),true);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('mini-league-desk:active-event:v1')).event.rounds.flatMap(round=>round.matches).filter(match=>match.status==='completed').length);
  assert.equal(saved,0);
}
if(cfg.nav){assert.equal(await page.locator(cfg.nav).isVisible(),width<=cfg.bp,label+': functional navigation');if(width<=cfg.bp)await bounds(page.locator(cfg.nav),width,height,label);}
for(const w of [821,820,cfg.bp+1,cfg.bp,width]){await page.setViewportSize({width:w,height});assert.equal(await page.locator('body > footer').isVisible(),page.viewportSize().width > 820,label+': footer resize');}
await page.evaluate(()=>scrollTo({left:0,top:0,behavior:'instant'}));await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label+': page width');if(cfg.nav&&width<=cfg.bp)await bounds(page.locator(cfg.nav),width,height,label);
await page.locator('#helpButton').click();const body=page.locator('#helpDialog .dialog-body');const final=body.locator(':scope > :last-child');await body.evaluate(e=>{e.scrollTop=e.scrollHeight;});const last=await final.evaluate(el=>{const r=el.getBoundingClientRect();let top=0,bottom=innerHeight;for(let p=el.parentElement;p;p=p.parentElement)if(/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowY)){const b=p.getBoundingClientRect();top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom);}return{top:r.top,bottom:r.bottom,clipTop:top,clipBottom:bottom};});assert.ok(last.top>=last.clipTop-1&&last.bottom<=last.clipBottom+1,label+': Help end '+JSON.stringify(last));assert.ok(await body.evaluate(e=>e.scrollWidth<=e.clientWidth+1),label+': Help width');await bounds(page.locator('#helpDialog .dialog-header'),width,height,label);
if(file==='dist/index.html'&&[1360,320].includes(width))await page.screenshot({path:path.join(evidence,`${language}-${width}.png`)});
await final.locator(':scope > summary').press('Enter');
assert.equal(await final.getAttribute('open'),'',label+': keyboard opens app information');
assert.equal(await page.locator('#buildVersion').textContent(), require('../app.config.json').version);
assert.match(await page.locator('#builtAt').textContent(),/^\d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC$/);
await final.locator(':scope > summary').press('Enter');
const box=await page.locator('#helpDialog').boundingBox(),point=[[1,1],[width-1,1],[1,height-1],[width-1,height-1]].find(([x,y])=>x<box.x||x>box.x+box.width||y<box.y||y>box.y+box.height);assert.ok(point,label+': genuine backdrop');const y=await page.evaluate(()=>scrollY);await page.mouse.move(...point);await page.mouse.wheel(0,400);await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>scrollY),y,label+': background locked');
await page.keyboard.press('Escape');assert.equal(await page.locator('#helpDialog').isVisible(),false);await page.locator('#languageButton').click();await page.locator('#languageButton').click();await page.locator('#helpButton').click();await page.locator('#closeHelpButton').click();assert.equal(await page.locator('#helpDialog').isVisible(),false);
if(file==='dist/index.html' && [320,1360].includes(width)) {
  const manage=page.locator('#fixtureManageToggle'), backup=page.locator('#fixtureBackupToggle');
  const afterFrames=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
  assert.ok(await page.locator('#lateEntrantButton').isVisible() && await page.locator('#openExportButton').isVisible());
  assert.equal(await page.locator('#backToEditButton').isVisible(),false);
  await manage.scrollIntoViewIfNeeded(); await afterFrames();
  const pos=()=>manage.evaluate(el=>{const r=el.getBoundingClientRect();return [r.x,r.y,scrollY]});
  const before=await pos();await manage.press('Enter');await afterFrames();
  assert.deepEqual(await pos(),before,label+': manage disclosure stays in place');
  assert.equal(await page.locator('#renameEventButton').isVisible(),true);
  await page.locator('#renameEventButton').click();await page.locator('#renameEventInput').fill('Temporary');
  await page.keyboard.press('Escape'); await afterFrames();
  assert.equal(await page.locator('#renameEventDialog').isVisible(),false);
  assert.notEqual(await page.locator('#fixtureTitle').textContent(),'Temporary');
  await backup.click();assert.equal(await manage.getAttribute('aria-expanded'),'false');
  assert.equal(await page.locator('#fixtureBackupPanel').isVisible(),true);await backup.click();
}
if(file==='dist/index.html' && height===252) {
  // On very short screens the temporary Undo must not cover a court action or the tabs.
  await page.locator('#courtEnable').click();
  await page.locator('[data-court="1"] .court-picker .primary').click();
  await page.locator('#appToast.show').waitFor();
  const toast=await page.locator('#appToast').boundingBox(), header=await page.locator('.header-inner').boundingBox(), tools=await page.locator('.header-actions').boundingBox();
  assert.ok(toast.y+toast.height<=header.y+header.height+1 && toast.x+toast.width<=tools.x-2,label+': Undo stays within the brand area');
  await page.locator('#appToastAction').click();
  assert.equal(await page.locator('#courtDisable').isEnabled(),true,label+': Undo is still available');
}
if(file==='dist/index.html'&&width===cfg.bp+1)await combinedEvent(page,label);
assert.deepEqual(errors,[],label+': console errors');assert.deepEqual(requests,[],label+': runtime requests');console.log('PASS '+label);
}catch(e){await page.screenshot({path:path.join(evidence,'failure.png')}).catch(()=>{});throw new Error(label+': '+e.message,{cause:e});}finally{await context.close();}}
}finally{await browser.close();}}
main().catch(e=>{console.error(e);process.exitCode=1;});

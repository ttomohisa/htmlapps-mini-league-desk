'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/index.template.html'),'utf8');
test('keep late entry and print directly available; group setup changes separately from play',()=>{
 const bar=html.match(/<div class="fixture-overview-tools">([\s\S]*?)<div id="fixtureManagePanel"/)?.[1];
 assert.ok(bar); for(const id of ['lateEntrantButton','openExportButton','fixtureBackupToggle','fixtureManageToggle'])assert.ok(bar.includes('id="'+id+'"'));
 assert.ok(!bar.includes('id="backToEditButton"'));
 assert.match(html, /id="fixtureManageToggle"[^>]+aria-expanded="false"[^>]+aria-controls="fixtureManagePanel"/);
 const panel=html.match(/<div id="fixtureManagePanel"[^>]*hidden[^>]*>([\s\S]*?)<\/div>/)?.[1];
 for(const id of ['fixtureEventLibraryButton','renameEventButton','backToEditButton'])assert.ok(panel?.includes('id="'+id+'"'));
 assert.match(html,/印刷・書き出し/);assert.match(html,/Print &amp; export|Print & export/);
});

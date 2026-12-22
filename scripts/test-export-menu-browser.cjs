'use strict';
// Exercises the paths an organizer sees before and after the final result.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE_PATH || undefined });
  try {
    for (const [locale, width, height] of [['ja',320,568], ['en',390,844], ['en',1280,800], ['ja',1280,800]]) {
      const ctx = await browser.newContext({ locale, viewport: { width, height }, reducedMotion: 'reduce' });
      const p = await ctx.newPage(), errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.addInitScript(() => { window.print = () => {}; });
      await p.goto(pathToFileURL(path.resolve('dist/index.html')).href);
      await p.locator('#bulkDetails summary').click();
      await p.locator('#bulkParticipants').fill('Alpha\nBeta\nGamma');
      await p.locator('#bulkAddButton').click();
      await p.locator('#confirmParticipantsButton').click();
      const open = async (done = false) => {
        await p.locator(done ? '#completionExportButton' : '#openExportButton').click();
        await p.locator('#exportDialog[open]').waitFor();
        assert.equal(await p.evaluate(() => document.activeElement.id), 'exportTitle', 'entry should not summon a software keyboard');
        assert.ok(await p.locator('#exportDialog .dialog-body').evaluate(e => e.scrollWidth <= e.clientWidth + 1));
      };
      await open();
      assert.match(await p.locator('#exportTitle').innerText(), locale === 'ja' ? /印刷・書き出し/ : /Print & export/);
      assert.equal(await p.locator('#slipScope').inputValue(), 'r:1');
      assert.match(await p.locator('#slipCount').innerText(), locale === 'ja' ? /1試合.+1枚/ : /1 match · 1 A4 sheet$/);
      assert.equal(await p.locator('#outputFilename').isVisible(), false);
      await p.locator('#printSlipsButton').click();
      assert.equal(await p.locator('.match-slip').count(), 1);
      await p.evaluate(() => dispatchEvent(new Event('afterprint')));

      for (let i = 0; i < 3; i++) {
        await p.locator('#nextMatchButton').click();
        await p.locator('#resultAWin').click();
      }
      await open(true);
      assert.equal(await p.locator('#slipScope').isVisible(), false);
      assert.equal(await p.locator('#printSlipsButton').isVisible(), false);
      assert.equal(await p.locator('#slipCount').isVisible(), true);
      assert.match(await p.locator('#slipCount').innerText(), locale === 'ja' ? /全試合/ : /All matches/);
      await p.keyboard.press('Escape');
      assert.equal(await p.locator('#completionExportButton').evaluate(e => e === document.activeElement),true);
      await open(true);
      await p.locator('#printEventButton').click();
      assert.equal(await p.locator('.print-table').count(), 4);
      for (const [id, suffix] of [['exportMatchesCsvButton','matches.csv'],['exportStandingsCsvButton','standings.csv'],['exportStandingsPngButton','standings.png']]) {
        await open(true);
        await p.locator('#exportNameDetails summary').click();
        await p.locator('#outputFilename').fill('Final');
        const [d] = await Promise.all([p.waitForEvent('download'), p.locator('#' + id).click()]);
        assert.equal(d.suggestedFilename(), 'Final-' + suffix);
        const file = await fs.readFile(await d.path());
        if (suffix.endsWith('csv')) {assert.match(file.toString(), /Alpha/); assert.match(file.toString(), /Beta/);}
        else assert.equal(file.readUInt32BE(0), 0x89504e47);
        assert.equal(await p.locator('#exportDialog').isVisible(),false);
      }
      assert.deepEqual(errors, []);
      await ctx.close();
      console.log('PASS export menu, print, completion and three downloads', locale, width);
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

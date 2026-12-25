const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../src/index.template.html'), 'utf8');

test('the fixed brand is language-independent and build metadata is in Help and the desktop footer', () => {
  const header = html.match(/<header class="app-header">([\s\S]*?)<\/header>/)[1];
  assert.doesNotMatch(header, /versionBadge|version-badge/);
  assert.match(header, /class="brand-name" lang="en">Mini League Desk</);
  assert.match(html, /id="helpDialog"[\s\S]+?<details data-bk-about class="app-info">[\s\S]+?id="builtAt"/);
  assert.match(html, /BUILD_MANIFEST\.generatedAtUtc/);
  assert.match(html, /<footer[\s\S]*?id="footerVersion"[\s\S]*?href="https:\/\/github.com\/ttomohisa\/htmlapps-mini-league-desk"/);
});
test('the roster actions and match list do not sit underneath empty or unbounded explanatory panels', () => {
  assert.doesNotMatch(html, /id="emptyRoster"/);
  assert.match(html, /<details class="participant-match-panel">\s*<summary[^>]+participantMatchesHeading/);
  const setup = html.slice(html.indexOf('<section id="setupView"'), html.indexOf('<section id="fixtureView"'));
  assert.doesNotMatch(setup, /showParticipantAddButton/);
  assert.ok(setup.indexOf('id="participantForm"') < setup.indexOf('id="setupOptions"'));
  assert.ok(setup.indexOf('id="confirmParticipantsButton"') < setup.indexOf('id="rosterList"'));
  assert.match(setup, /<details[^>]+id="setupOptions"[^>]*>\s*<summary/);
  assert.match(setup, /<label[^>]+for="participantName"/);
});
test('the initial score focus is set before a user can move to the second field', () => {
  const snippet = html.match(/function openResultDialog\([\s\S]+?function closeResultDialog/)[0];
  const opened = snippet.slice(snippet.indexOf('dialog.showModal()'));
  assert.doesNotMatch(opened, /requestAnimationFrame|setTimeout/);
  assert.match(opened, /focus\(/);
});

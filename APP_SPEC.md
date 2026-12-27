# APP_SPEC.md

## 1. Product identity

- **Name:** Mini League Desk
- **Japanese name:** Mini League Desk / ミニリーグ運営
- **Current source version:** v1.2.1
- **Published version:** see the [latest GitHub Release](https://github.com/ttomohisa/htmlapps-mini-league-desk/releases/latest).
- **One-sentence purpose:** Small-event organizers can prepare a round-robin event, record results, see what is next, find remaining matches, and check standings without accounts or a server.
- **Primary users:** Organizers of small table-tennis, badminton, futsal, board-game, card-game, school, club, office, and casual round-robin events.
- **Typical scale:** 3–16 participants. The UI may support larger rosters where browser performance remains reasonable.
- **Release artifacts:** `dist/index.html`, `dist/index.self-extract.html`, and the repository-root readable copy `mini-league-desk.html`.

## 2. Product definition

Mini League Desk is not a general tournament-management platform.

The core repeated questions are:

1. Who plays next?
2. What matches are still unfinished?
3. Who does a specific participant still need to play?
4. What are the current standings?
5. How far through the event are we?

The product should make those answers quick to reach on a phone while an event is running.

## 3. Non-goals for v1.0.0

Do not add these before v1.0.0 unless this specification is intentionally revised:

- knockout brackets
- Swiss pairing
- group stage + knockout
- user accounts
- server-side storage
- real-time multi-device synchronization
- spectator publishing URLs
- detailed venue scheduling
- team-member management
- Elo/rating systems
- social-network features
- large-event administration

## 4. Runtime and privacy contract

- The app must work as a self-contained HTML file opened directly with `file://`.
- Runtime CDN, API, analytics, telemetry, remote fonts, and hidden network dependencies are prohibited.
- Keep `connect-src 'none'`.
- Event names, participant names, fixtures, scores, and standings must remain in the browser unless the user explicitly exports data.
- No user account is required.
- `assets/favicon.svg` is the canonical app icon.
- Japanese and English live in the same HTML.
- Desktop and smartphone layouts are first-class.
- The original v1.0.0 format stores the active event locally in addition to language preference. v1.1.0 retains that key and stores inactive events under a separate archive key.

## 5. Event setup

### 5.1 Event name

- Optional.
- Maximum 100 characters.
- Trim surrounding whitespace for the committed event name.
- If blank when setup is confirmed, use the localized default `新しい大会` / `New event`.

### 5.2 Participants

- Minimum for confirming setup: 3.
- Current hard maximum: 64.
- Maximum participant-name length: 80 Unicode code points.
- Trim surrounding whitespace and collapse runs of whitespace when a name is added.
- Blank names are invalid.
- Duplicate participant names are invalid.
- Duplicate comparison is case-insensitive after normalization.
- Participant identity must use internal IDs, not names.

### 5.3 Add methods

Support:

- one-at-a-time participant entry
- multiline paste, one participant per line
- blank-line removal in multiline input
- reorder
- shuffle
- removal
- full reset

Bulk add is atomic. If the batch contains an invalid name, duplicate, or would exceed the participant limit, add none of the batch.

### 5.4 Edit, reorder, and removal

- Participant names can be edited inline from the participant list.
- Inline rename validates empty, length, and duplicate-name rules before committing.
- Rename provides Undo after a successful change.
- Reorder works by a dedicated drag handle and by up/down buttons.
- Drag reordering supports pointer input so mouse and touch users can use the same handle.
- Up/down controls remain available and keyboard accessible; drag is an additional interaction, not the only way to reorder.
- Removing one participant is immediate and offers Undo.
- Shuffle is immediate and offers Undo.
- Full reset requires a confirmation dialog because it clears multiple fields at once.

## 6. Setup phases

The v0.2.0 state model is:

```text
setup
fixtures
```

### setup

Event name and participants are editable.

### fixtures

Confirming a roster of at least three participants generates the round-robin schedule and shows it by round. Returning to the setup editor clears the generated schedule immediately, with confirmation before losing existing results. Confirming the roster in setup then generates a fresh draw. The separate late-arrival action adds fixtures without rebuilding.

## 7. Round-robin fixtures — v0.2.0

For `n` participants, generate exactly:

```text
n × (n - 1) / 2
```

matches.

Requirements:

- every unordered participant pair occurs exactly once
- no participant plays themself
- no duplicate pair exists
- organize matches into rounds using a standard round-robin/circle-method schedule
- odd participant counts produce one localized `休み` / `Bye` per round
- round order helps display and default progression but does not block entering later matches first

## 8. Match state — v0.3.0

Each match has:

```text
id
round
order
participantAId
participantBId
status
scoreA
scoreB
result
winnerId
```

v1 states:

- `pending`
- `completed`

Court assignments in v1.2.0 track who is playing without treating an unrecorded match as completed. Assignment does not affect the standings.

## 9. Result modes — v0.3.0

Support three presets.

### Win/loss

- win = 1 league point
- loss = 0

### Win/draw/loss

- win = 3
- draw = 1
- loss = 0

### Score entry

- enter both scores as non-negative whole numbers from 0 through 999999
- win = 3 league points
- draw = 1
- loss = 0
- derive win/draw/loss from the scores
- a setup checkbox controls whether equal scores are accepted; it is enabled by default
- when draws are disabled, equal scores cannot be committed

## 10. Standings — v0.3.0

Recalculate immediately after every result add, edit, or removal.

For score-based events, sort by:

1. league points
2. score difference
3. score for

For modes without scores, sort by league points only.

If every active tiebreak value is identical, participants share the same rank. Never use name or registration order to create a false sporting rank.

Direct-head-to-head tiebreak is out of scope for v1.0.0.

## 11. Main navigation — v0.4.0

Smartphone primary destinations:

```text
進行 / Progress
対戦 / Matches
順位 / Standings
```

Use the canonical mobile bottom-tab pattern when implemented.

Desktop may show more information simultaneously when it improves event operation.

## 12. Progress screen — v0.4.0

Show:

- event name
- completed match count
- total match count
- progress
- next pending match
- following pending matches
- remaining match count

Default next match is the first remaining match in generated order.

This is a suggestion, not a lock. Any pending match may be opened and completed. In v1.2.0, when courts are configured, their assignments replace the ordinary next-match suggestion on Progress.

## 13. Remaining matches — v0.4.0

Provide:

- all remaining matches
- all completed matches
- all matches
- per-participant completed opponents
- per-participant remaining opponents
- a round-robin matrix / head-to-head table showing every participant against every other participant

The Matches screen can switch between the round/list view and the round-robin table. Matrix cells for real matches open that match directly, so the table is not only a read-only summary.

This must answer both “Who does this person still need to play?” and “What is the whole round-robin picture?” without scanning every round card.

## 14. Result editing — v0.3.0 onward

Completed matches can be opened to:

- edit the result
- remove the result and return the match to pending

All dependent standings and progress values must update immediately.

Where practical, result add/edit/removal should offer Undo.

## 15. Completion — v0.4.0 onward

The event is automatically considered complete when every match is completed.

Do not require a separate “End tournament” action.

Completion UI shows at least:

- completion confirmation
- final standings
- export entry points once exports exist

## 16. Persistence and backup — v0.5.0

Persist the active event locally.

Persist at least:

```text
schemaVersion
event id
event name
settings
participants
participant order
matches
results
createdAt
updatedAt
```

Requirements:

- reload restores the same event
- restored standings equal pre-reload standings
- restored remaining matches equal pre-reload remaining matches
- incompatible or malformed imported data must not overwrite valid current state

### JSON backup

Provide explicit JSON export and import.

JSON export is the portability/backup path when browser site data is cleared or another device is used.

## 17. Exports — v0.7.0

### CSV

Export match results and standings.

### Standings image

Generate a shareable local image containing at least:

- event name
- rank
- participant
- key record/points fields relevant to the selected scoring mode

### Print

Provide print CSS for standings and results. Match slips have a separate print layout (see v1.2.0 event operations).

Every file-producing feature must offer an editable safe filename before saving.

## 18. Stable feature baseline: v1.0.0

v1.0.0 is the stable release promoted from the v0.9.0 release candidate. Feature scope remains frozen for this release: the work is final regression, version alignment, documentation, and release verification rather than adding another tournament format or major workflow.

Stable-release scope:

- all v0.1.0–v0.9.0 functionality remains enabled
- explicit regression coverage for 3, 4, 5, 8, and 16 participant events
- existing 3..64 round-robin invariant coverage remains required
- tie, score, result editing/removal, completion/reopen, persistence, malformed import, export, mobile, and accessibility regressions remain required
- Japanese and English README content is aligned with the actual application and v1.0.0
- favicon and the in-app header icon use the approved Mini League Desk SVG; preserve that asset without recoloring or redesign
- release screenshots represent the current Mini League Desk UI rather than template/starter content
- desktop and smartphone screenshots are maintained for Japanese and English
- readable standalone, self-extract standalone, and repository-root readable HTML remain the required release artifacts
- runtime CSP keeps `connect-src 'none'`
- no runtime CDN, API, analytics, telemetry, remote font, or hidden network dependency
- privacy statements match the actual local-processing behavior
- the local-processing badge reads `完全ローカル処理` in Japanese and `Fully local processing` in English
- release capture verifies 390 CSS px mobile pages with scrollWidth equal to innerWidth
- participant creation remains consolidated under the participant list with single-entry and multiline-add flows
- participant names remain editable inline with validation and Undo
- participant reordering keeps pointer/touch drag plus keyboard-accessible arrow controls
- Matches provides the Match list / Round-robin table switcher
- round-robin matrix cells use ○ = win, × = loss, △ = draw, and — = pending
- score-entry events keep the same symbols and show the row participant's score underneath, for example ○ with 3–1 while the opposite cell shows × with 1–3
- each matrix match cell opens the corresponding result dialog

## 19. v1.0.0 stable-release acceptance criteria

### Core event matrix

Explicitly verify the following participant counts in addition to the broader 3..64 invariant suite:

| Participants | Expected matches | Expected rounds | Bye behavior |
| ---: | ---: | ---: | --- |
| 3 | 3 | 3 | one per round |
| 4 | 6 | 3 | none |
| 5 | 10 | 5 | one per round |
| 8 | 28 | 7 | none |
| 16 | 120 | 15 | none |

For each case:

- every unordered pair appears exactly once
- no participant plays themself
- no participant appears twice in one round
- odd counts have complete single-Bye coverage
- even counts have no Bye

### Results / standings / completion

- Win/Loss, Win/Draw/Loss, and Score modes retain their v0.3.0 behavior.
- Shared-rank handling remains intact.
- Score-mode points → difference → score-for ordering remains intact.
- Result add/edit/remove and Undo still recalculate standings and progress.
- Completing all matches enters the completion state.
- Removing or undoing one result after completion reopens the event.
- Round-robin cells keep ○ / × / △ / — outcome symbols, and score mode keeps the row-oriented score display.

### Persistence / import

- A valid saved event round-trips without changing result mode, UI state, completed/pending matches, or scores.
- Unsupported schema versions are rejected.
- Duplicate participant IDs are rejected.
- Unknown participant references in matches are rejected.
- Invalid import data does not overwrite the current valid event.

### Exports

- Match CSV, standings CSV, standings PNG, and print markers remain present.
- CSV formula-prefix protection remains enabled.
- CSV output keeps a UTF-8 BOM.
- Print output remains isolated from the interactive UI.
- File-producing exports continue to sanitize output names.

### Mobile / i18n / accessibility

- narrow-layout protections remain present.
- mobile bottom navigation and toast separation remain present.
- Japanese and English translation-key parity remains enforced.
- static i18n references resolve in both languages.
- focus-visible, aria-pressed, dialog focus restoration, and forced-colors protections remain present.

### Release assets and documentation

- `assets/favicon.svg` exists, is used as the canonical Mini League Desk icon, and matches the approved SVG.
- `assets/screenshot.png` is the Japanese desktop screenshot.
- `assets/screenshot-mobile.png` is the Japanese smartphone screenshot.
- `assets/screenshot-en.png` is the English desktop screenshot.
- `assets/screenshot-mobile-en.png` is the English smartphone screenshot.
- `assets/setup-mobile.png` and `assets/setup-mobile-en.png` show the fresh participant-entry form on a 390 × 844 phone in Japanese and English. All six README screenshots can be reproduced with `node scripts/capture-readme-screenshots.cjs` after building.
- Japanese README references the Japanese screenshots.
- English README references the English screenshots.
- screenshots must not contain template/starter application UI.

### Standalone / privacy / network

- PowerShell syntax/encoding preflight passes.
- repository check passes.
- readable standalone build passes.
- self-extract build/verification passes when enabled.
- repository-root HTML equals the readable standalone build.
- CSP contains `connect-src 'none'`.
- source has no external runtime script, stylesheet, image, frame, font, API, analytics, or telemetry dependency.
- README privacy claims remain consistent with source and CSP.
- built standalone contains the current app.config.json version marker.

### Verification claims

Automated checks may be reported as passed only when their CI jobs pass.

Do not claim real screen-reader, OS print-dialog, real mobile-device, or manual DevTools network-panel verification unless it was actually performed.


## 20. Planned development sequence

### v0.2.0 — Round Robin — implemented

- round-robin algorithm
- rounds
- odd-count Bye
- fixture view
- pairing invariant tests

### v0.3.0 — Results & Standings — implemented

- result modes
- score entry
- result edit/remove
- standings
- shared rank handling

### v0.4.0 — League Desk — implemented

- Progress / Matches / Standings workflow
- next match
- remaining matches
- participant remaining-opponent view
- event completion

### v0.5.0 — Persistence — implemented

- local event save/restore
- schema version
- JSON export/import
- corruption handling
- broader Undo state handling

### v0.6.0 — Mobile / UX — implemented

- smartphone bottom tabs
- result-entry optimization
- long-name and narrow-width hardening
- empty/completed/error state polish

### v0.7.0 — Export — implemented

- CSV
- standings image
- print
- editable output filenames

### v0.8.0 — i18n / Accessibility / Polish — implemented

- full bilingual review
- keyboard/accessibility audit
- icon/help/privacy finalization

### v0.9.0 — Release Candidate — implemented

- regression testing
- 3/4/5/8/16 participant cases
- tie/result/persistence/import tests
- README and screenshots
- standalone and privacy checks

### v1.0.0 — Stable — implemented

- release fixes only
- final regression
- version alignment
- release documentation
- final standalone/network/privacy verification

## 21. Browser targets

Primary:

- current Chrome
- current Edge

Best effort:

- current Safari
- current Firefox
- Chrome for Android
- Safari on iPhone

Avoid browser APIs that are unnecessary for this product.

## 22. Accessibility

At minimum:

- semantic buttons and fields
- explicit labels
- visible focus
- keyboard operation
- `aria-label` for icon-only actions
- `aria-live` for relevant dynamic status
- sufficient contrast
- state not communicated by color alone
- reduced-motion support

## 23. Implementation priority

When scope conflicts arise:

```text
correct event state
→ understandable workflow
→ mobile usability
→ error recovery
→ visual polish
→ additional features
```

The goal is not to accumulate tournament features. The goal is to make a small round-robin event easy to run.

## 24. v1.0.1 PNG heading correction

The exported standings PNG keeps its full localized record heading within its available column. In score mode, its ink must leave at least 20 px before the Difference column. Keep the existing 1200 px canvas width, row geometry, labels, standings values, CSV/JSON behavior, and application UI unchanged. Verify Japanese and English in Win/Loss, Win/Draw/Loss, and Score modes with draws enabled and disabled.

## v1.0.2 icon consistency

- The canonical icon background and matching green details use `#16624f`.
- Background corner radii are exactly 25% of their corresponding width and height; existing bounds, padding, and foreground artwork are preserved.
- Header, favicon, and self-extract loader inherit the canonical `assets/favicon.svg`.

## v1.0.3 modal scrolling

- Pause document scrolling while any native modal dialog is open, then restore normal scrolling when it closes.
- Bound Backup, Output, Result, and Confirmation dialogs to the viewport with an open-only flex column, a non-shrinking header, and a shrinking independently scrolling body containing all lower actions.
- Preserve the Help dialog's fixed header, independent reading-area scroll, safe-area padding, dismissal, and focus return.
- Keep result entry, standings, persistence, exports, and the existing local-processing shield unchanged.
- Verify the contract in source, readable, repository-root, and decoded self-extract HTML; use native wheel, keyboard, and geometry checks to verify actual scrolling behavior.

## v1.2.0 event operations

- **Courts and tables.** On Progress, the optional courts control supports up to 32 numbered courts/tables. The two-court shortcut creates two free courts. A free court offers unrecorded matches in fixture order whose two participants are not assigned elsewhere. Starting a match occupies the court; entering a result or explicitly releasing it frees it. Releasing does not record a result. A busy court cannot be removed. Remember the assignments on reload and in JSON backups. An older event without court assignments starts with no courts.
- **Late entries.** From an event in progress or already complete, add one valid participant at a time up to the usual limit of 64. Preview the number of new matches before adding. Append one pending match against each existing participant, one extra round per match, without renumbering existing rounds, fixtures, or byes. Preserve the existing scores and matches. The new entrant has zero played matches and zero league points; an already-complete event reopens. Repeating this operation still schedules each pair exactly once. Import earlier backups; opening a late-entry event in an older app is not supported.
- **Match slips.** Under Print & export, print only unrecorded matches for one round, all rounds, or current court assignments. Default to the first round still containing an unrecorded match. Preview match and sheet counts, and disable printing for empty selections. On A4 portrait, split a sheet into four cut-apart slips with event name, fixture number, round, assigned court (if any), opponents, and space to record the outcome appropriate to the event mode. Do not include completed matches or byes. Generating or cancelling slips never changes results or court assignments. Keep the separate standings-and-results print command.

## v1.2.0 event desk

- The header retains the app icon, the same Mini League Desk wordmark and typography in both languages, the language switch, and Help. Do not put the version or an explanatory subtitle under the title. Preserve the desktop local-processing badge location.
- On first load, show participant entry immediately. Enter or Add registers a name and returns focus to the empty field. Keep bulk paste available. At three or more names, show the participant and fixture counts alongside the start control. Keep optional event name and scoring settings folded on phones. Keep match and standings table rules where they help readers follow rows.
- The participant breakdown on Matches is collapsed initially. It opens to show a participant’s pending and completed opponents without changing results or replacing the fixtures. Lead with the next match and its result-entry action on Progress. For win/loss, show the available winners as equally weighted controls. Include a draw only when the mode permits it.
- Keep late entry, Print & export, and backup accessible. Put saved events, renaming and destructive schedule rebuilding in Manage event; do not place the rebuild alongside adding a late entrant.
- Expandable app information at the end of Help shows the version, MIT license, and actual UTC build time. The desktop footer contains version and license information with a repository link. Hide the informational footer on phones and short touch-oriented landscape screens; keep the functional navigation available.
- In setup and during a running event, opening and closing the backup controls must not shift their trigger or leave the page scrolled away from it.
- Opening score entry may focus the first score field, but must not move focus away from a field the operator has already selected.
- Scoring rules and shared ranks remain unchanged. Imports still create a separate event without replacing the current one.

## v1.1.0 visual hierarchy
- Event overview: a single restrained outline, a first row with title/mode and three compact counts, and a slim action/navigation row. Autosave explanation lives inside the existing backup disclosure.
- Compact event overview must preserve backup, export, participant-edit, keyboard focus and phone tab alignment.
- Event edit and export are low-emphasis link-style buttons; primary confirmation actions retain a clear filled state. Touch areas and focus outlines remain accessible.
- Mobile bottom navigation reveals and scrolls to the selected section below the sticky app header, never to the event overview; short sections reserve enough scroll height.

- Keep top-level section boundaries but avoid nested framed cards for statistics, options, schedules, match results, and standings.
- Use whitespace, lightweight dividers, and typography for nested content; use a single restrained accent surface to focus the upcoming match.
- Preserve touch targets, keyboard focus, radio selection states, drag feedback, accessible names, and small-screen readability.

## v1.1.0 presentation and release workflow

- Replace the duplicate hero heading with a compact introduction; hide the introduction when an event starts.
- Remove instructions duplicated by controls in the event hero, progress, initial standings, and matrix.
- Keep JSON backup/restore behind accessible closed-by-default disclosure controls in setup and event modes.
- Show successful autosave as quiet status, reserving prominent warning UI for actual failures and tab conflicts.
- Hide the local-processing badge on phones and provide enough vertical space for header descenders.
- After a merge into `main`, create a semantic-version tag and GitHub Release only once the standalone build passes. Attach both single-file HTML variants.

## v1.1.0 correctness fixes
- Stop stale tabs from overwriting another tab's event changes; ignore navigation and timestamps for conflicts.
- Retain localized warnings on storage failure; offer confirmed reload or JSON backup.
- Include score-for in score-mode standings PNG exports.
- Validate 80 Unicode code points consistently across participant-name entry.
- Use local dates in filenames and collision-free participant-ID pair keys.

## Shared phone layout

- Hide the informational footer and the nonessential local-processing badge at the existing 820px phone breakpoint; preserve functional controls. The desktop badge and localized copy remain unchanged.

## Multiple events (device-local) — v1.1.0
- The active event uses the original single-document storage key; inactive events are saved in a separately validated archive collection with no server synchronization.
- Switching archives the active event before changing the current event. Removing the activated event from the archive happens afterward, so interrupted switches may retain a harmless duplicate rather than lose data.
- Saved events can be opened, deleted after explicit confirmation, or followed by a new event. JSON backups retain schema v1 and imports create an independent event instead of replacing the current event.
- Existing results and fixtures remain unchanged when only the event name is edited. Returning to participant setup clears the schedule, with a warning before any existing results are cleared; confirming the roster then regenerates fixtures.
- The overview shows participants, total matches, and completed matches; rounds remain visible in the match list and CSV.
- Unreadable stored current-event data must not be erased by automatic setup renders; stop saving and offer the original raw text for download.
- Up to 500 inactive events can be archived, subject to browser storage quota. Event switching may transiently hold 501 archive entries while its previous active event is safely copied; cleanup removes the newly active entry afterward.
- On switching events, dismiss pending Undo actions that reference result objects from the previous event. Local browser data deletion may remove all stored events; advise JSON backups for important data. If storage or cross-tab checks fail, do not proceed with switching.

## Offline application information

- Keep the app title, language switch and Help in the header. Use the desktop footer for the version, the app license and the configured GitHub link. At 820 CSS pixels or less hide the informational footer, preserving controls and operational notices.
- Finish Help with a collapsed **アプリ情報 / About this app** section. Show the same release version, a UTC build timestamp and the original license. Keep the source address readable offline. A repository link opens only at the user's request.
- Copy only the public app name, version, build time, variant and source revision when available. If clipboard access fails, offer the same text for manual copying. Never read the clipboard or include file paths or user input in this operation.
- Test both languages with a keyboard, a narrow viewport and a clean offline browser. Verify the last line of the license is reachable, Escape closes Help and keyboard focus returns to the trigger.
- Keep `src/app-info.json` aligned with `LICENSE`, the repository configuration and the actual distributed components. The builder reads these files locally through `scripts/expand-app-info.ps1`. Review the original attribution, license, notice, applicable source and distribution terms before changing a component or its recorded digest. Bundled text hashes use UTF-8 without BOM, trimmed and with LF line endings.

## v1.2.1 — Interaction requirements

The app name stays available as the main heading while you work. Heading levels now follow the structure of the workspace for easier navigation.

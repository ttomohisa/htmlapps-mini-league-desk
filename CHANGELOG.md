# Changelog

## 1.2.1 - 2026-12-27

- The app name stays available as the main heading while you work. Heading levels now follow the structure of the workspace for easier navigation.

## Unreleased

- Place the version and app license in the desktop footer. Make version details, source and the license available offline in Help on phones and desktops.
- Add a version-only copy action with a manual fallback when clipboard access is denied.

## 1.2.0

- Assign pending matches to free courts or tables. While two people are playing, they cannot be called to another court. A result or a manual release frees the court; reload and JSON restore keep the other assignments.
- Add one late entrant without rebuilding the original fixtures or clearing results. The new participant starts on zero points and plays each existing entrant once in extra rounds. Older backups still open in v1.2.0; use this version or newer to reopen a backup containing a late entrant.
- Print cut-apart A4 match slips for a round, all unrecorded matches, or the current court assignments. The standings-and-results printout remains separate.

- Keep the **Backup & restore** button in place when opening or closing its controls, both during setup and during play.
- Start by entering names. Once the roster is ready, the start button sits beside the match count. Event name and scoring are optional; the next match and the result action lead the running event view.
- Keep adding a late entrant separate from rebuilding the draw. Group print options separately from PNG/CSV downloads.
- Use the same header wordmark in both languages. Keep the desktop local-processing badge in place. Show the version, MIT license and UTC build time in Help and retain a concise desktop footer.
- Keep focus in the selected score field and accept keyboard submission even when a result is reopened immediately after cancelling.
- If a result cannot be saved, keep a warning visible instead of displaying a success message. The edited result can still be backed up as JSON before closing the page.

## 1.1.0

### Features
- Clarify that adjusting participants or the result mode after starting a tournament rebuilds pairings and clears recorded results; routine result edits and event renaming do not.
- Save and switch among multiple locally stored events without creating an account; edit event names without touching match results.
- Show the number of completed matches in the event overview rather than round count.
- Preserve older active event data and JSON backup compatibility. Imported JSON creates a separate event; archived events can be deleted only after confirmation.

- Rename an event without regenerating the schedule or clearing recorded results.
- Replace the overview's round count with completed match count, updated from the current results.


### Design refinement
- Condense the bordered event overview into title/mode and three small counts above one compact toolbar; keep secondary actions and backup accessible without making them separate vertical sections.
- Keep automatic-save information in the backup disclosure and verify overview size on desktop/phone in Chromium.
- Restyle event overview edit/output and other secondary actions as quiet text links; reduce button visual weight while preserving clear confirmation controls.
- Align the tapped mobile tab's section just below the sticky header, including short standing lists; verify navigation in Chromium.
- Restore a restrained white outline around the event overview, keeping its internal statistics flat and unboxed.
- Keep the large setup and event section cards, but present internal statistics, round fixtures, matches, standings and settings as open lists with gentle separators.
- Preserve button affordances, the single highlighted next-match area, keyboard focus, the roster's drag feedback, and mobile navigation.


### Changed
- Remove redundant hero and section descriptions in Japanese and English, and reclaim space during events.
- Collapse JSON backup and restore under a secondary disclosure; tone down routine autosave status.
- Fix phone brand descender clipping and hide the local-processing badge on phones.
- Create a version tag and GitHub Release automatically after a successful merged-main standalone build.

### Fixed
- Cancel obsolete Undo callbacks on event switches and support the temporary write-ahead archive entry at the 500-inactive-event limit.
- Preserve unreadable preexisting active-event data instead of clearing it during startup; offer a local raw-data download and disable writes until repaired.
- Prevent stale-tab saves from replacing another tab's results; show persistent warnings for conflicts and storage failure.
- Include score-for in score-mode standings PNG.
- Normalize participant-name Unicode limits, use local dates in export names, and prevent imported pairing-key collisions.


- Hide only the informational footer at the existing 600px phone breakpoint; preserve functional controls and canonical Fully local processing wording.


- Clarify Japanese and English help by removing internal layout, implementation, and audit commentary while preserving usage guidance and cautions.

## [1.0.3] - 2026-10-11

### Fixed
- Pause background page scrolling while a native modal dialog is open.
- Keep Backup, Output, Result, and Confirmation headers visible while their bodies scroll to all lower actions in short viewports.
- Preserve Help's bounded reading-area scroll, existing dialog behavior, and local-processing shield.
- Add modal-layout contracts for source and every generated HTML representation, with Japanese and English Help/documentation updates.

## [1.0.2] - 2026-10-09

### Fixed
- Normalize the canonical app icon to `#16624f` with exact 25% background corner radii, preserving existing artwork and padding.
- Keep the app header, favicon, and generated standalone variants synchronized.

## 1.0.1 - 2026-10-08

- Fixed the exported English standings PNG record heading overlapping the Difference column in score mode.
- Preserved complete labels, scoring, output values, canvas geometry, and the application UI.
- Added a real-browser PNG renderer regression for both languages and every scoring mode, including draws enabled/disabled.

## 1.0.0 - Stable - 2026-10-06

- Promoted the v0.9.0 release candidate to the first stable release without expanding tournament-format scope.
- Kept the participant setup improvements, reliable pointer/touch drag reordering, inline rename with Undo, and compact add-participant flow.
- Kept the interactive round-robin table with ○ / × / △ / — outcome symbols and row-oriented score display in score-entry mode.
- Aligned application version metadata, release verification, specification, and Japanese / English documentation to v1.0.0.
- Reworked both READMEs around the established Browser Kitty repository structure: live demo, features, quick start, usage, privacy, limitations, development, and license.
- Preserved fully local runtime behavior with no third-party runtime dependencies and CSP `connect-src 'none'`.
- Retained the full regression matrix, standalone/self-extract verification, release assets, and browser smoke coverage used for the release candidate.

## 0.9.0 - Release Candidate - 2026-10-04

- Changed the hero copy to remove the comma in the Japanese headline.
- Moved participant entry under the list: one full-width dashed + Add participant card and the previous disclosure-style bulk-add UI.
- Made the Add participant card more compact, replace itself with the input form while open, and removed redundant separators around the add area.
- Added inline participant-name editing with validation and Undo.
- Reworked drag to a pointer-following floating card with a separate placeholder, animated sibling reflow, global release/cancel handling, and drop animation.
- Replaced the app icon / favicon with the approved lightweight Mini League Desk SVG.
- Changed the local-processing badge from `端末内で処理` to `完全ローカル処理` and aligned the English badge to `Fully local processing`.
- Froze feature scope for the release candidate.
- Added an explicit 3 / 4 / 5 / 8 / 16 participant RC matrix on top of the existing 3..64 invariant suite.
- Added release-candidate checks for screenshots, favicon, README references, standalone artifacts, CSP, and external runtime resources.
- Replaced the original template/starter screenshots with current Mini League Desk screenshots.
- Added Japanese and English desktop and smartphone screenshots.
- Fixed a mobile min-content overflow found during 390 CSS px release capture.
- Verified release capture at 390 CSS px with scrollWidth equal to innerWidth.
- Finalized Japanese / English README content for the release candidate.
- Kept runtime network access blocked and added no third-party runtime dependency.
- Increased spacing between the bulk participant textarea and its Add all button.
- Added pointer/touch drag-handle reordering for participants while keeping the existing arrow controls.
- Added a Match list / Round-robin table switcher to the Matches screen.
- Added an interactive round-robin matrix whose match cells open result entry directly.
- Changed round-robin matrix result cells to ○ / × / △ / — and, in score-entry mode, show the row participant's score beneath the symbol.

## 0.8.0 - i18n / Accessibility / Polish - 2026-10-04

- Localized League Desk navigation, event-progress, and match-filter accessible names.
- Added translation-key parity and static i18n-reference regression checks.
- Added aria-pressed state for match filters and current result choices.
- Added aria-describedby relationships for result, export, backup, and score-validation content.
- Added dialog opener/focus restoration, including match-focused return after result entry.
- Added select focus-visible coverage and forced-colors support.
- Added list/listitem semantics to standings.
- Replaced stale early-development help fallback text and finalized privacy/help wording.
- Localized standings-PNG record headings.
- Updated Japanese / English README files, specification, and version metadata.
- Kept runtime network access blocked and added no third-party runtime dependency.

## 0.7.0 - Export - 2026-10-04

- Added editable local export dialog available during an event and from the completed-event state.
- Added UTF-8 BOM match-results CSV with spreadsheet formula-prefix protection.
- Added mode-aware standings CSV using the same standings calculation as the UI.
- Added local Canvas standings PNG generation with Browser Kitty branding.
- Added print-only standings and full match-results layout.
- Added safe filename handling with format-specific suffixes and extensions.
- Added export regression checks and updated Japanese / English documentation and version metadata.
- Kept runtime network access blocked and added no third-party runtime dependency.

## 0.6.0 - Mobile / UX - 2026-10-04

- Hardened smartphone bottom-tab spacing and moved event toasts above the fixed navigation.
- Added a 380px narrow-screen matchup layout that prioritizes long participant names.
- Increased smartphone result-choice, score-input, and dialog action touch targets.
- Added current-result display and active-choice highlighting when editing completed matches.
- Added select-on-focus behavior for faster score correction.
- Converted JSON backup dialog to a smartphone bottom sheet with full-width actions.
- Expanded very-narrow participant action buttons to 44px touch targets.
- Added Show all matches recovery from empty match-filter states.
- Updated mobile help copy and added Mobile / UX regression checks.
- Kept runtime network access blocked and added no third-party runtime dependency.

## 0.5.0 - Persistence / JSON Backup - 2026-10-04

- Added schemaVersion 1 event persistence using browser local storage.
- Added event ID, createdAt, and updatedAt metadata.
- Added automatic save/restore for setup, fixtures, results, and League Desk UI state.
- Added JSON backup export with editable sanitized filenames.
- Added JSON import with strict validation before state replacement.
- Added incompatible-schema and malformed-data rejection without overwriting the current event.
- Added replacement confirmation and Undo after successful import.
- Added visible fallback guidance when browser local storage cannot save.
- Added persistence regression tests and updated Japanese / English documentation and version metadata.
- Kept runtime network access blocked and added no third-party runtime dependency.

## 0.4.0 - League Desk - 2026-10-04

- Added Progress / Matches / Standings as the primary in-event workflow.
- Added a safe-area-aware smartphone bottom page bar adapted from the canonical mobile-bottom-bar component.
- Added completed/pending/progress summaries, next match, and two following match suggestions.
- Added All / Pending / Completed match filters.
- Added per-participant pending and completed opponent views with direct match access.
- Added automatic event completion when no pending matches remain.
- Added final standings to the completion state.
- Updated every result mutation and Undo path to refresh progress, matches, participant status, and standings together.
- Added League Desk regression tests and updated Japanese / English documentation and version metadata.
- Kept runtime network access blocked and added no third-party runtime dependency.

## 0.3.0 - Results & Standings - 2026-10-04

- Added Win/Loss, Win/Draw/Loss, and Score result modes.
- Added score-mode draw control and integer score validation.
- Added tap/click result entry, result editing, and result removal for every matchup.
- Added Undo for result add, edit, and removal.
- Added live standings with Played/W/D/L and league points.
- Added score-mode Score For, Score Against, Score Difference, and tiebreak sorting.
- Added shared-rank handling when all active tiebreak values are identical.
- Added confirmation before returning to setup when recorded results would be discarded.
- Added result/standings regression tests and updated Japanese / English help, README files, specification, and version metadata.
- Kept runtime network access blocked and added no third-party runtime dependency.

## 0.2.0 - Round Robin / Fixture generation - 2026-10-04

- Added circle-method round-robin fixture generation from the confirmed roster.
- Added round grouping, total match/round counts, and a dedicated fixture view.
- Added one localized Bye per round for odd participant counts.
- Added pending match records compatible with the upcoming result-entry milestone.
- Added runtime invariant validation before a generated schedule is displayed.
- Added repository regression tests for all participant counts from 3 through 64, covering pair uniqueness, self-matches, per-round duplication, match totals, and Bye allocation.
- Updated Japanese / English help, README files, specification, and version metadata for v0.2.0.
- Kept runtime network access blocked and added no third-party runtime dependency.

## 0.1.0 - Foundation / Event setup - 2026-10-04

- Replaced the starter demo with Mini League Desk.
- Added event-name entry and participant management.
- Added individual and atomic multiline participant entry with duplicate and length validation.
- Added accessible up/down reordering, shuffle with Undo, and participant removal with Undo.
- Added a confirmed-roster review state available from three participants.
- Added full reset through the reusable confirmation dialog.
- Added responsive Japanese / English UI, local-processing privacy copy, empty/error/help states, and the Mini League Desk favicon.
- Updated product metadata, repository documentation, and the formal specification for the v0.1.0 → v1.0.0 roadmap.
- Kept runtime network access blocked and added no third-party runtime dependency.

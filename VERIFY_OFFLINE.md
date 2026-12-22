# Offline verification

Run `build-standalone.bat` on Windows. Repeat the following checklist for
`dist/index.html` and `dist/index.self-extract.html`, opened directly with
`file://`. Use a fresh browser profile and synthetic participant names.

1. Open developer tools, clear the Network log, enable offline mode, and reload.
   Confirm the app renders and that it makes no external requests for code,
   fonts, data, or assets. The self-extracting version should finish loading
   without decompression or CSP errors.
2. In each language, open Help and check the version, license and UTC build
   time in the app-information section. Dismiss using the close button,
   Escape, and the backdrop. Repeat at a phone width.
3. Start a score-based event with at least three participants. Try individual
   entry, multiline paste and participant reordering with the arrow buttons
   or drag handle. With zero participants the name field should already be visible; after pressing Enter it should be ready for the next name. Check the start action displays the event size once three have joined. Confirm each unordered pair occurs once.
4. Enter a result from Progress. On Matches, try opening the same result from
   the table and changing the second participant’s score. Check progress,
   standings, filtering, and Undo. Expand the participant breakdown and
   check both remaining and completed opponents.
5. Check that opening or closing Backup & restore leaves its button in the same place, both in setup and during play. Reload. Confirm the event and scores are still present if browser storage
   is available. Export JSON; import it as a separate saved event. Check the
   imported scores and confirm the original event remains available. In a
   disposable profile with storage writes blocked, record another result: the
   warning should remain visible, not be replaced by a success message.
   Export a JSON backup before reloading and check it contains the new score.
6. Save the two CSVs and a standings PNG with edited filenames; open each
   file and compare its contents with the event. Check print preview locally
   without sending anything to a physical printer.
7. With four participants, choose Use two courts on Progress and assign two disjoint
   matches. Confirm neither player from the first match can be assigned to the
   second. Reload and check both assignments. Release one without recording a
   result, then record a score on the other; both courts should be free and
   only one match should count towards the standings.
8. In a five-player event with some results, note one score, the original
   rounds, and all byes. Add a sixth participant through the late-entry action.
   There should be 15 matches (10 original + 5 new), with the original score,
   numbers, and byes intact. The new entrant starts on zero points. Reload and
   repeat the check after exporting and importing a JSON backup.
9. Open Print & export → Match slips. Compare counts for a round, all unrecorded
   matches and an assigned court. Print to PDF or use print preview: A4 portrait,
   up to four slips per page, no byes or completed matches. Compare the printed
   names, match numbers and result fields with the app. Cancel printing and
   reopen the separate standings/results printout; results and court assignments
   should not change.
10. Check the Console for unexpected errors. Report the browser and screen
   sizes used, and distinguish simulated touch/print preview from real-device
   or physical-printer tests.

To repeat the PDF check after building, run `node scripts/test-match-slips-browser.cjs`
with Playwright and Chromium installed. The PDFs use synthetic fixtures and are
written under `test-results/match-slips`; they do not require a printer.

For the hosted GitHub Pages version, fetching the initial HTML requires a
network connection. Clear the Network log **after** that download to check
that league operations themselves run locally.

The app’s CSP keeps `connect-src 'none'`. The optional networking components
in this repository’s template library are not part of Mini League Desk.

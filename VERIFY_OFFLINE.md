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
   or drag handle. Confirm each unordered pair occurs once.
4. Enter a result from Progress. On Matches, try opening the same result from
   the table and changing the second participant’s score. Check progress,
   standings, filtering, and Undo. Expand the participant breakdown and
   check both remaining and completed opponents.
5. Reload. Confirm the event and scores are still present if browser storage
   is available. Export JSON; import it as a separate saved event. Check the
   imported scores and confirm the original event remains available. In a
   disposable profile with storage writes blocked, record another result: the
   warning should remain visible, not be replaced by a success message.
   Export a JSON backup before reloading and check it contains the new score.
6. Save the two CSVs and a standings PNG with edited filenames; open each
   file and compare its contents with the event. Check print preview locally
   without sending anything to a physical printer.
7. Check the Console for unexpected errors. Report the browser and screen
   sizes used, and distinguish simulated touch/print preview from real-device
   or physical-printer tests.

For the hosted GitHub Pages version, fetching the initial HTML requires a
network connection. Clear the Network log **after** that download to check
that league operations themselves run locally.

The app’s CSP keeps `connect-src 'none'`. The optional networking components
in this repository’s template library are not part of Mini League Desk.

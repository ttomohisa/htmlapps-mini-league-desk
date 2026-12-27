# Mini League Desk

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-mini-league-desk/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-mini-league-desk/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-mini-league-desk/)

[日本語版 README](README.ja.md)

Mini League Desk is a privacy-focused browser tool for running small round-robin events. It generates the schedule, records results and scores, shows remaining matches and standings, and saves multiple events in the browser without requiring an account.

Current source version: **v1.2.1**. To check the running version and UTC build time, open **? → How to use & notes** and expand the app information at the end.

## 🚀 Live demo

### [Open Mini League Desk on GitHub Pages](https://ttomohisa.github.io/htmlapps-mini-league-desk/)

GitHub Pages delivers the initial HTML. After it loads, event names, participant names, fixtures, results, standings, local saves, and generated exports are handled in the browser. The app does not send entered event data to a server.

[![Mini League Desk screenshot](assets/screenshot-en.png)](https://ttomohisa.github.io/htmlapps-mini-league-desk/)

Phone screenshots: [entering participants](assets/setup-mobile-en.png) · [running two courts](assets/screenshot-mobile-en.png)

## Running the event

- **Two tables, one organizer:** On **Progress**, choose **Use two courts**. Each free court offers a match; keep the suggested pair or select a different one, then choose **Start match**. The list leaves out anyone already playing. Entering a result frees the table; release an assignment if a match was called by mistake. Assignments survive a reload.
- **Someone arrives late:** Choose **Add a late entrant** in the event toolbar, not the setup editor. If five people have already started, adding a sixth appends five matches, one against each original player. Their fixtures and recorded scores stay as they were. The newcomer starts on zero points.
- **Paper scoring at the table:** In **Print & export → Match slips**, select a round, all unrecorded matches or the matches assigned to courts. Check the count and print four cut-apart slips per A4 page. Each slip identifies the match and leaves space for the result. The app does not read completed slips; enter the results when the slips come back.

## Features

- **Set up a round-robin event quickly** — Add 3–64 participants, optionally name the event, reorder the roster, or shuffle it.
- **Use the whole-event round-robin table** — Switch between match list and participant × participant matrix views. Cells show **○ = win, × = loss, △ = draw, — = pending**.
- **Keep scores as well as outcomes** — In score-entry mode, the matrix keeps the result symbol and shows the row participant's score underneath, such as **○ / 3–1** and **× / 1–3**.
- **See what needs attention next** — Progress, suggested next matches, remaining opponents, completed matches, and live standings stay available during the event.
- **Correct results without rebuilding** — Edit or remove recorded results, rename the event, and use Undo for supported actions. To add someone after play starts, use the late-arrival action. Do not use **Manage event → Rebuild schedule** for a late arrival: confirming the warning clears the existing results and court assignments.
- **Keep and move event data locally** — Events are saved in this browser. During play, switch through **Manage event → Saved events**. Use JSON backups to move important events to another device.
- **Export results** — Save results or standings as CSV, save a standings PNG, or print the standings and results together. This summary is separate from the blank match slips.
- **Use it on desktop or phone** — Japanese / English UI, smartphone bottom navigation, narrow-screen handling, visible keyboard focus, and accessible labels are included.
- **Run without runtime network dependencies** — The standalone build uses CSP `connect-src 'none'` and has no runtime CDN, API, analytics, telemetry, remote-font, or third-party library dependency.

## Quick start

### Use the web demo

Open the [live demo](https://ttomohisa.github.io/htmlapps-mini-league-desk/). No installation or account is required.

### Use it as a standalone HTML file

Download a standalone HTML file from the [latest release](https://github.com/ttomohisa/htmlapps-mini-league-desk/releases/latest), then open it in your browser. Both the readable and self-extracting versions work offline. No build step is needed.

## Usage

1. Enter a participant’s name and press **Add** or Enter. The field is ready for the next name. You need at least three participants. For a list of names, use the multiline entry instead.
2. For a simple win/loss event, leave the settings as they are. To allow draws, record scores, or name the event, open **Event name and scoring**. You can reorder participants by dragging or using the arrow buttons.
3. Check the number of participants and matches, then choose **Create fixtures and start**.
4. On **Progress**, select the next match and enter its result. For win/loss events, choose the winner; for score-based events, enter both scores. The standings update immediately. To run games side by side, choose **Use two courts**.
5. If another match finishes first, choose it from the list or round-robin table on **Matches**. Expand the participant breakdown to see who still needs to play whom.
6. Use **Print & export** for paper slips, printed results, PNG or CSV. To start another event or switch to a saved one, open **Manage event → Saved events**.

**Backup and restore:** In Event setup or the running event view, open **Backup & restore** to export or import JSON. Importing adds another saved event instead of replacing the current one. These controls start closed. The Backup & restore button stays in place when you expand or close them.

## Ranking rules

**Win / loss** uses win = 1 and loss = 0.

**Win / draw / loss** and **Score entry** use win = 3, draw = 1, loss = 0.

Score-based standings sort by:

1. league points
2. score difference
3. score for

If all active tiebreak values are identical, participants share the same rank. Registration order is not used to create a false sporting rank.

## Local save, backup, and export

The current event and saved events are kept in this browser's local storage. During play, open **Manage event → Saved events** to switch events, start another, or delete an event after confirmation. Starting a new event retains previous events. A reload normally restores the current event, including match results and the selected page. Up to 500 inactive events can be stored; storage capacity may impose a lower practical limit.

If previously saved data is damaged, automatic saving is stopped and the original stored text can be downloaded without overwriting it. Browser or operating-system actions can still clear site data. JSON backup is therefore the recovery and portability path for important events.

If events are edited, switched, or deleted in another tab, this tab stops automatic saving to avoid overwriting those changes. Export a JSON backup first if needed, then reload. If the browser cannot save a result, the warning stays visible. Export JSON before reloading to keep the changes on screen. Import older event backups into this version; use v1.2.0 or newer to reopen a backup that contains a late entrant.

Exports available during an event:

- Match Results CSV
- Standings CSV
- Standings PNG
- Standings and results (print)
- Blank match slips (A4 print)
- JSON backup / restore

CSV output uses UTF-8 with BOM and protects user-controlled text that begins with common spreadsheet formula prefixes. CSV and PNG exports have a ready-to-use filename. Expand the filename control if you want to change it before saving.

## Privacy and runtime network protection

Mini League Desk processes event data locally in the browser.

The app has:

- no runtime CDN
- no application API
- no analytics or telemetry
- no remote font dependency
- no third-party runtime library dependency
- a runtime Content Security Policy containing `connect-src 'none'`

JSON is read only when you explicitly choose a backup file. CSV / PNG / JSON files are generated only when you explicitly export them.

The GitHub Pages version naturally requires an initial request for the HTML itself. To use the app without a connection, download a standalone HTML file in advance and open it directly.

## Release verification

The release checks include:

- explicit 3 / 4 / 5 / 8 / 16 participant cases
- broader 3–64 round-robin pairing invariants
- win/loss, draw, score, shared-rank, result edit/remove, and Undo behavior
- event completion and reopen behavior
- local persistence and malformed/incompatible JSON import rejection
- CSV / PNG / print export markers
- Japanese / English i18n parity and accessibility markers
- current Japanese / English desktop and smartphone release assets
- favicon and Browser Kitty brand color
- readable standalone, self-extract standalone, and repository-root HTML generation
- CSP and runtime-network blocking
- browser smoke coverage for participant drag/add flows and round-robin symbol/score rendering

Automated checks do not claim a real screen-reader walkthrough, OS print-dialog review, real smartphone-device test, or manual DevTools network-panel inspection.

## Browser support

Primary targets:

- current Chrome
- current Edge

Best effort:

- current Firefox
- current Safari
- Chrome for Android
- Safari on iPhone

## Limitations

- Mini League Desk supports round-robin events only. Knockout brackets, Swiss pairing, and group-stage + knockout formats are not supported.
- It does not provide accounts, cloud synchronization, spectator publishing URLs, or real-time multi-device collaboration.
- Saved events live in browser storage. Clearing site data can remove them unless you have exported JSON backups.
- Score-mode tiebreaks are league points → score difference → score for. Direct head-to-head tiebreaking is not included.
- The hard participant limit is 64; the product is designed primarily for small events where operating the league from one browser remains practical.

## Release automation

After a merge into `main`, the build verifies both standalone HTML files. The release job publishes them under the version from `app.config.json`. A new tag points to the main commit that was built; an existing release is skipped. Pages deploys in a separate job when enabled.

## Development and build layout

```text
.
├─ src/index.template.html       # Editable application source
├─ app.config.json               # App metadata and version
├─ assets/
│  ├─ favicon.svg
│  ├─ screenshot.png
│  ├─ screenshot-mobile.png
│  ├─ screenshot-en.png
│  ├─ screenshot-mobile-en.png
│  ├─ setup-mobile.png
│  └─ setup-mobile-en.png
├─ scripts/                      # Verification and regression checks
├─ build-standalone.bat          # Windows build entry point
└─ .github/workflows/            # CI, Pages deployment, and PR preview
```

Before changing the app, read `AGENTS.md`, `APP_SPEC.md`, `docs/ARCHITECTURE.md`, and `docs/LLM_WORKFLOW.md`.

Build:

```powershell
.\build-standalone.bat
```

Repository verification:

```powershell
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File .\scripts\check-powershell-syntax.ps1
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File .\scripts\check-repository.ps1
```

`dependencies.json` is currently empty, so Mini League Desk does not require a third-party runtime package.

## Contributing

Bug reports and feature proposals are welcome through GitHub Issues. See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance.

## License

Copyright © 2026 ttomohisa

Licensed under the [MIT License](LICENSE). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for notice information.

## Version and licensing

In Help, open **About this app** for the version, UTC build time, full app license and source address. This works even in a saved HTML file with no connection. **Copy version info** copies only public build details. Input and filenames stay out of the clipboard.

## v1.2.1

The app name stays available as the main heading while you work. Heading levels now follow the structure of the workspace for easier navigation.

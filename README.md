# IELTS daily practice app

A static 30-session IELTS study workspace with task tracking, practice scores, error review, saved drafts, timers, backups, and optional one-way Google Sheets sync.

## Open the app

https://fuad-mahee.github.io/ielts-study-app/

## Move existing progress to this hosted version

1. In your original local app, download a full JSON backup from Settings & backup.
2. Open the hosted app and restore that backup before connecting Cloud Sync.
3. Connect using your existing Apps Script deployment URL and connection key. These are stored only in your browser, not in this repository or progress backups.
4. Confirm Use this browser's progress, then wait for Saved to Google Sheets.
5. Continue daily work from the hosted app, using one browser tab.

The local file, hosted website, and other devices have separate browser storage. Google Sheets sync is app-to-sheet only; it does not download progress onto other devices. The Excel workbook is separate.

## Google Sheets setup

Follow [the setup guide](Google-Sheets-Sync/SETUP.html). Existing deployments can be reused. The Google Sheet remains private; possession of the app code does not grant sheet access.

## Hosting

GitHub Pages serves the main branch root. The app uses no build process. Update index.html when publishing an updated app; keep Google-Sheets-Sync alongside it so setup links continue to work.

Only application and setup files belong in this repository. Do not commit personal backups, connection keys, spreadsheets, or study submissions.

## Verification

The app and sync bridge passed 100 local checks using isolated browser and Apps Script adapters. Live Google account authorization and save verification are performed by the owner during setup. Practice band conversions are estimates, and self/AI assessments are provisional.

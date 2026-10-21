# IELTS daily practice app

A static 30-session IELTS study workspace with task tracking, practice scores, error review, saved drafts, timers, backups, and optional cross-device Google Sheets sync.

## Open the app

https://fuad-mahee.github.io/ielts-study-app/

## User manual

Open the [searchable user guide](User-Guide/) or [download the 14-page PDF](User-Guide/IELTS_User_Manual.pdf). Start with sections 2-3 for daily use; sections 10-12 cover cloud sync, switching devices and the spreadsheet tabs. Both links are also available under Guide & resources in the app.

## Move existing progress to this hosted version

1. In your original local app, download a full JSON backup from Settings & backup.
2. Open the hosted app and restore that backup before connecting Cloud Sync.
3. Connect using your existing Apps Script deployment URL and connection key. These are stored only in your browser, not in this repository or progress backups.
4. If the cloud already has current progress, choose Load my saved progress. Upload a device copy only when creating the first cloud save. Wait for Saved to Google Sheets.
5. Continue daily work from the hosted app, using one browser tab.

The local file, hosted website, and other devices have separate browser storage. Connect each browser once to share saved progress. Clean devices load newer cloud progress automatically. If both copies have changes, sync pauses for review; conflicting edits are not automatically merged. Direct edits to generated spreadsheet cells are not imported. The Excel workbook is separate.

## Google Sheets setup

Follow [the setup guide](Google-Sheets-Sync/SETUP.html). Existing deployments need the updated Code.gs: Deploy → Manage deployments → Edit → New version → Deploy. Keep the existing project, URL and connection key. The Google Sheet remains private; possession of the app code does not grant sheet access.

## Hosting

GitHub Pages serves the main branch root. The app uses no build process. Update index.html when publishing an updated app; keep Google-Sheets-Sync alongside it so setup links continue to work.

Only application and setup files belong in this repository. Do not commit personal backups, connection keys, spreadsheets, or study submissions.

## Verification

The app and sync bridge passed local checks including cross-device loading using isolated browser and Apps Script adapters. Live Google account authorization and save verification are performed by the owner during setup. Practice band conversions are estimates, and self/AI assessments are provisional.

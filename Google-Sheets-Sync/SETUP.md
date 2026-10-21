# Connect your IELTS app to Google Sheets

The connector supports continuing your study on your PC and laptop. Each browser connects once, then uploads its changes and loads newer saved progress when it is safe. No one-minute Apps Script trigger is needed.

## Already connected? Update once for PC/laptop syncing

1. In your existing Apps Script project, replace Code.gs with the updated complete script from this guide and save. Keep the same project so its connection key, tab ownership and saved revision remain intact.
2. Choose **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. This updates the existing deployment and keeps the same `/exec` URL. Do not create a different script project.
3. Refresh the hosted IELTS app on your PC. Open Cloud Sync and select **Sync now**. Your existing browser connection can remain saved.
4. On your laptop, open the same hosted app URL. Connect once using the same `/exec` URL and connection key, then choose **Load my saved progress**.
5. Before leaving either device, wait for **Saved to Google Sheets**. On the other device, let the cloud check finish before studying.

After this one-time upgrade and connection on each browser, you do not need routine JSON transfers. Keep JSON backups for recovery. If both devices contain unsaved changes, the app pauses instead of silently choosing one.

The Google account update cannot be performed from the public GitHub site: the script owner must deploy the new script version. Publishing the website alone does not update Apps Script.

## 1. Install the script in your sheet

1. Open [your IELTS Google Sheet](https://docs.google.com/spreadsheets/d/1FUKeNVssC4Nkjm0q4sC-NSCLy5McTN6PgsCt0Jdq288/edit) with the account that owns it or has editing access.
2. Choose **Extensions → Apps Script**. If this project already contains code, keep a copy before editing. Existing `doGet`, `doPost` or same-name functions need to be combined rather than duplicated.
3. Paste the complete contents of **Code.gs** from this folder into the Apps Script editor. Save it. The sheet ID is already filled in for your link.
4. Select **setupIELTSSync** in the function selector and click **Run**. Authorize your own script to access spreadsheets when Google asks. Review the app identity and permissions. If your account blocks the script, stop and use the account's supported approval process.
5. Return to the Google Sheet. A dialog shows your **connection key**. Copy it temporarily; do not send it in chat or share it. Run `setupIELTSSync` again if you need to see the same key.

Setup does not change existing sheet data. The first confirmed upload creates the sync tabs.

## 2. Deploy the bridge

1. In Apps Script, choose **Deploy → New deployment**.
2. Choose the gear icon / deployment type **Web app**.
3. Set **Execute as: Me**, and **Who has access: Anyone**. This refers to the bridge endpoint, not to your spreadsheet's sharing settings. The supplied code requires your private connection key for every upload and exposes no study content through its public status endpoint.
4. Click **Deploy** and copy the **Web app URL** ending in `/exec`. Use this URL, not the script editor URL or `/dev` test URL.

Keep the Google Sheet's existing private sharing settings. If “Anyone” is unavailable under your account's rules, this local-file bridge cannot connect with those deployment settings; do not make the sheet public as a workaround.

## 3. Connect the app

1. Open your usual IELTS HTML app in the same browser and file location as before.
2. Click **Cloud sync off** at the top.
3. Paste the **Web app URL** and **connection key**, then select **Connect & check**.
4. If the sheet already has saved progress, choose **Load my saved progress**. If it is empty, choose **Use this browser's progress** on the device containing your current work. Back up any device-only progress before replacing it.
5. Keep the app open until the top status says **Saved to Google Sheets**. Open the sheet and check **IELTS Sync - Overview** for its save time.
6. Make a small real change, such as checking a completed task. Wait for confirmation, then verify the corresponding row in **IELTS Sync - Tasks**. This is the first live connection check; local automated tests cannot substitute for deployment in your account.

## What updates

The bridge adds six viewing tabs to the linked spreadsheet:

| Tab | Contents |
| --- | --- |
| IELTS Sync - Overview | Save status, timestamp, progress totals and plan dates |
| IELTS Sync - Tasks | All original/custom tasks, planned dates and true/false completion values |
| IELTS Sync - Scores | Scores, sources, notes and full-mock estimates; partial tests have no overall band |
| IELTS Sync - Errors | Mistakes, corrections, successful retests and mastery |
| IELTS Sync - Journal | Reflections, study sessions, weekly priorities, book checkboxes and study dates |
| IELTS Sync - Drafts | Writing/speaking questions, responses, feedback and review checklists |

A hidden **IELTS Sync - Snapshot** tab retains the current and previous uploaded progress snapshots for recovery. Existing tabs are preserved and are **not** updated; use the tabs beginning **IELTS Sync -** to view app progress. Do not rename, repurpose or manually edit these generated tabs. Their contents are replaced on the next upload.

This is **app ↔ saved cloud snapshot** syncing between connected devices. The visible spreadsheet tabs are generated views: manual spreadsheet cell edits do not return to the app. The local Excel workbook stays separate. Connect each new browser once and load your saved progress. Later visits check for updates automatically.

## Everyday saving

- The browser saves progress immediately. Google uploads start about five seconds after the last change. Network and Apps Script processing add time.
- Keep the app open until confirmation. Pending work is retained locally and retried while the app is open or when reopened. Nothing runs after the app is closed.
- Offline? Continue in the already-open/local app. Reconnect to the internet and wait for the Google confirmation. **Sync now** is available in Cloud Sync.
- Prefer one active study device at a time. The app checks for newer progress on opening, returning to the window, reconnecting, and about once per minute while open. Clean devices load newer cloud progress automatically. If both local and cloud copies have changed, back up the local work, then use **Cloud Sync → Load cloud progress** to deliberately resolve the conflict. The app does not automatically merge essays or conflicting edits.
- A reset or JSON restore disconnects cloud sync before replacing local progress. Reconnect explicitly if you want the replacement uploaded.
- Download JSON backups regularly. They exclude the connection key. Timer state, the active screen and the backup timestamp are local-only; study content is mirrored.
- Disconnect stops future uploads. A request already sent can still finish. Disconnect does not delete the Google Sheet's saved data.

## If it stays pending

- Check your internet connection, `/exec` URL, deployment access and connection key. Google script/account quotas can delay uploads. The app never treats an unconfirmed POST as a successful save.
- If a key is rejected, run setup again and reconnect with that key.
- If loading fails, confirm the existing deployment was updated to a new version. Private downloads use an authenticated POST response; if a browser or network blocks that response, the app preserves local data and shows a pending check. Do not replace your progress with an empty workspace to troubleshoot it.
- If a managed tab was deleted, restore it using Google Sheets history. If an unrelated tab already had a generated name before setup, rename that unrelated tab and retry. The script refuses to overwrite it.
- If the script was edited after deployment, use **Deploy → Manage deployments → Edit → New version → Deploy**. Saving code alone does not update an existing deployment.
- Sync limits: about 1 MB for a progress snapshot, 1.5 MB for the full request, 45,000 characters per displayed cell and 10,000 rows per tab. Download/archive unusually large drafts before clearing them in the app.
- To revoke a connection, archive its deployment or remove the `IELTS_TOKEN` script property under **Project Settings → Script properties**, then run setup to generate a new key. Existing devices will need the new key.

Advanced recovery: unhide **IELTS Sync - Snapshot**. Column A is the latest snapshot; B is the previous one. In the desired column, join the rows beginning `json:` in order, removing only that prefix from each row. Save the joined text as a `.json` file, then restore it through the app's normal backup flow. The other rows contain request/revision metadata, not JSON. Prefer a regular downloaded backup when available.

## Verification and documentation

The app and bridge have local tests for confirmation, retries, conflicts, authenticated cloud loading, changes made during a download, old-script upgrade detection, auth rejection, formula-safe cell text, score projection and preservation of unrelated tabs. The updated bridge has not yet been deployed or tested against your live Google account. The current browser tools could not verify the local UI. This guide supersedes the earlier manual's statements that no Google Sheets connection is available.

References: [Apps Script web app deployment](https://developers.google.com/apps-script/guides/web), [Content Service and read-only JSONP](https://developers.google.com/apps-script/guides/content), [LockService](https://developers.google.com/apps-script/reference/lock/lock-service).

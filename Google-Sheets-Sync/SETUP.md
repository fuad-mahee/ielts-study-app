# Connect your IELTS app to Google Sheets

The connector is built. It becomes active after you deploy the script in your Google account and connect it in the app. Allow about 5–10 minutes for the first setup. No one-minute timer trigger is needed.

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
4. When the app verifies the correct sheet, select **Use this browser's progress**. If a synced copy already exists, review the sheet before replacing it.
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

This is **app → sheet** syncing. Spreadsheet edits do not return to the app. The local Excel workbook stays separate. Use the same browser for daily work; changing devices requires a JSON backup transfer and a new connection, not automatic cloud download.

## Everyday saving

- The browser saves progress immediately. Google uploads start about five seconds after the last change. Network and Apps Script processing add time.
- Keep the app open until confirmation. Pending work is retained locally and retried while the app is open or when reopened. Nothing runs after the app is closed.
- Offline? Continue in the already-open/local app. Reconnect to the internet and wait for the Google confirmation. **Sync now** is available in Cloud Sync.
- Use one app tab at a time. A newer cloud revision pauses an older connection instead of overwriting it. Review the sheet and transfer a JSON backup from the device with the desired progress before reconnecting.
- A reset or JSON restore disconnects cloud sync before replacing local progress. Reconnect explicitly if you want the replacement uploaded.
- Download JSON backups regularly. They exclude the connection key. Timer state, the active screen and the backup timestamp are local-only; study content is mirrored.
- Disconnect stops future uploads. A request already sent can still finish. Disconnect does not delete the Google Sheet's saved data.

## If it stays pending

- Check your internet connection, `/exec` URL, deployment access and connection key. Google script/account quotas can delay uploads. The app never treats an unconfirmed POST as a successful save.
- If a key is rejected, run setup again and reconnect with that key.
- If a managed tab was deleted, restore it using Google Sheets history. If an unrelated tab already had a generated name before setup, rename that unrelated tab and retry. The script refuses to overwrite it.
- If the script was edited after deployment, use **Deploy → Manage deployments → Edit → New version → Deploy**. Saving code alone does not update an existing deployment.
- Sync limits: about 1 MB for a progress snapshot, 1.5 MB for the full request, 45,000 characters per displayed cell and 10,000 rows per tab. Download/archive unusually large drafts before clearing them in the app.
- To revoke a connection, archive its deployment or remove the `IELTS_TOKEN` script property under **Project Settings → Script properties**, then run setup to generate a new key. Existing devices will need the new key.

Advanced recovery: unhide **IELTS Sync - Snapshot**. Column A is the latest snapshot; B is the previous one. In the desired column, join the rows beginning `json:` in order, removing only that prefix from each row. Save the joined text as a `.json` file, then restore it through the app's normal backup flow. The other rows contain request/revision metadata, not JSON. Prefer a regular downloaded backup when available.

## Verification and documentation

The app and bridge have local tests for confirmation, retries, conflicts, auth rejection, formula-safe cell text, score projection and preservation of unrelated tabs. They have not yet been deployed or tested against your live Google account. The current browser tools could not verify the local UI. This guide supersedes the earlier manual's statements that no Google Sheets connection is available.

References: [Apps Script web app deployment](https://developers.google.com/apps-script/guides/web), [Content Service and read-only JSONP](https://developers.google.com/apps-script/guides/content), [LockService](https://developers.google.com/apps-script/reference/lock/lock-service).

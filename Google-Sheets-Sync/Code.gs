/** IELTS cross-device sync bridge, version 2 (protocol 1 remains compatible).
 * Paste into Extensions → Apps Script in the intended spreadsheet.
 * Run setupIELTSSync, then deploy as a web app: execute as Me, access Anyone.
 * The endpoint is public; all writes require the generated connection key.
 * Private downloads require an authenticated POST. GET/JSONP stays receipt-only.
 */
const IELTS_SHEET_ID = '1FUKeNVssC4Nkjm0q4sC-NSCLy5McTN6PgsCt0Jdq288';
const IELTS_COLUMNS = {Overview:2,Tasks:7,Scores:12,Errors:9,Journal:4,Drafts:5};
const IELTS_PREFIX = 'IELTS Sync - ';

function setupIELTSSync() {
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  if(!ss || ss.getId()!==IELTS_SHEET_ID)throw new Error('Open Apps Script from the linked IELTS Google Sheet. This script is bound to a different spreadsheet.');
  const props=PropertiesService.getScriptProperties();
  let token=props.getProperty('IELTS_TOKEN');
  if(!token){token=Utilities.getUuid().replace(/-/g,'')+Utilities.getUuid().replace(/-/g,'');props.setProperty('IELTS_TOKEN',token);}
  props.setProperty('IELTS_READY','1');
  // Setup creates no tabs and does not overwrite spreadsheet contents.
  SpreadsheetApp.getUi().alert('IELTS connection key', 'Copy this key into Cloud Sync in your IELTS app. Keep it private.\n\n'+token, SpreadsheetApp.getUi().ButtonSet.OK);
}

function doPost(e) {
  let request;
  try{request=JSON.parse(e.postData.contents);}catch(err){return json_({ok:false,code:'INVALID'});}
  if(!request || request.protocol!==1 || !/^[a-f0-9]{48}$/.test(request.requestId||''))return json_({ok:false,code:'INVALID'});
  const props=PropertiesService.getScriptProperties();
  if(props.getProperty('IELTS_READY')!=='1')return receipt_(request,{ok:false,code:'NOT_READY'});
  if(!equalKey_(request.token,props.getProperty('IELTS_TOKEN')))return receipt_(request,{ok:false,code:'AUTH'});
  if(!['hello','save','load'].includes(request.action))return receipt_(request,{ok:false,code:'INVALID'});
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(3000))return receipt_(request,{ok:false,code:'BUSY'});
  let statusSheet;
  try{
    const meta=JSON.parse(props.getProperty('IELTS_COMMIT')||'{"revision":0}');
    if(request.action==='hello')return receipt_(request,{ok:true,bridgeVersion:2,revision:meta.revision,savedAt:meta.savedAt||'',sheetId:IELTS_SHEET_ID});
    // Never put private snapshots in the public receipt cache or JSONP route.
    if(request.action==='load')return json_({protocol:1,requestId:request.requestId,ok:true,bridgeVersion:2,revision:meta.revision,savedAt:meta.savedAt||'',snapshot:meta.revision?readSnapshot_(props,meta):null});
    // A retried POST after a lost response must not write a second time.
    if(meta.requestId===request.requestId)return receipt_(request,{ok:true,revision:meta.revision,savedAt:meta.savedAt});
    if(!Number.isSafeInteger(request.expectedRevision)||request.expectedRevision!==meta.revision)return receipt_(request,{ok:false,code:'CONFLICT',revision:meta.revision});
    if(!validPayload_(request))return receipt_(request,{ok:false,code:'INVALID'});
    const ss=SpreadsheetApp.openById(IELTS_SHEET_ID),sheets={};
    // Check all ownership before changing any managed data. Sheet IDs, rather
    // than just names, prevent accidental writes to an unrelated same-name tab.
    for(const name of [...Object.keys(IELTS_COLUMNS),'Snapshot'])sheets[name]=managedSheet_(ss,props,name);
    const savedAt=new Date().toISOString();statusSheet=sheets.Overview;
    sheets.Overview.getRange(1,1,1,2).setValues([['Sync status','Updating — wait for confirmation in the app']]);
    SpreadsheetApp.flush();
    for(const name of Object.keys(IELTS_COLUMNS)){
      const rows=name==='Overview'?[request.tables.Overview[0],['Sync status','Updating — wait for confirmation in the app'],['Last confirmed save (UTC)',meta.savedAt||'Not yet saved'],['Revision being saved',meta.revision+1],...request.tables.Overview.slice(1)]:request.tables[name];
      writeTable_(sheets[name],rows,IELTS_COLUMNS[name]);
    }
    writeSnapshot_(sheets.Snapshot,request,meta.revision+1,savedAt);
    SpreadsheetApp.flush();
    statusSheet.getRange(2,2,2,1).setValues([['Saved'],[savedAt]]);
    SpreadsheetApp.flush();
    // Commit only after every tab and the recovery snapshot have been flushed.
    const commit={revision:meta.revision+1,requestId:request.requestId,savedAt};
    props.setProperty('IELTS_COMMIT',JSON.stringify(commit));
    return receipt_(request,{ok:true,revision:commit.revision,savedAt});
  }catch(err){
    try{if(statusSheet){statusSheet.getRange(2,2).setValue('Update incomplete — check Cloud Sync in the app');SpreadsheetApp.flush();}}catch(ignore){}
    // No raw exception/stack, sheet content or credentials leave this endpoint.
    return receipt_(request,{ok:false,code:'WRITE_FAILED'});
  }finally{lock.releaseLock();}
}

function doGet(e) {
  const p=e&&e.parameter||{};
  if(p.action!=='receipt'||!/^[a-f0-9]{48}$/.test(p.requestId||'')||!/^IELTS_receipt_[a-f0-9]{48}$/.test(p.callback||''))return json_({service:'IELTS sync bridge',protocol:1});
  // Read-only JSONP carries only a receipt for an unguessable request ID.
  // It never returns the connection key or any personal study content.
  const cached=CacheService.getScriptCache().get('receipt:'+p.requestId);
  const value=cached?JSON.parse(cached):{protocol:1,requestId:p.requestId,ok:false,code:'PENDING'};
  return ContentService.createTextOutput(p.callback+'('+JSON.stringify(value)+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function equalKey_(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==64||b.length!==64)return false;let diff=0;for(let i=0;i<64;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
function readSnapshot_(props,meta){
  const ss=SpreadsheetApp.openById(IELTS_SHEET_ID),stored=props.getProperty('IELTS_TAB_Snapshot');
  const sheet=ss.getSheets().find(s=>String(s.getSheetId())===stored);
  if(!sheet||!sheet.getLastRow())throw new Error('Saved snapshot is missing.');
  const rows=sheet.getRange(1,1,sheet.getLastRow(),2).getValues();
  // A failed save may have written column A before commit. In that case B still
  // contains the committed revision. Never download a partially committed save.
  const column=[0,1].find(c=>rows[0][c]==='request:'+meta.requestId&&rows[1][c]==='revision:'+meta.revision);
  if(column===undefined)throw new Error('No committed snapshot is available.');
  const snapshot=rows.slice(3).map(row=>row[column]).filter(value=>typeof value==='string'&&value.startsWith('json:')).map(value=>value.slice(5)).join('');
  if(JSON.parse(snapshot).version!==2)throw new Error('Invalid saved snapshot.');
  return snapshot;
}
function json_(value){return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);}
function receipt_(request,value){const receipt={protocol:1,requestId:request.requestId,...value};CacheService.getScriptCache().put('receipt:'+request.requestId,JSON.stringify(receipt),600);return json_(receipt);}
function validPayload_(r){
  if(typeof r.snapshot!=='string'||r.snapshot.length>1000000||!r.tables||JSON.stringify(r).length>1500000)return false;
  let state;try{state=JSON.parse(r.snapshot);}catch{return false;}
  if(!state||state.version!==2||!state.checkedTasks||!state.mocks||!Array.isArray(state.errors)||!state.drafts)return false;
  if(Object.keys(r.tables).sort().join(',')!==Object.keys(IELTS_COLUMNS).sort().join(','))return false;
  for(const name of Object.keys(IELTS_COLUMNS)){
    const rows=r.tables[name];if(!Array.isArray(rows)||rows.length<1||rows.length>10000)return false;
    for(const row of rows){if(!Array.isArray(row)||row.length!==IELTS_COLUMNS[name])return false;for(const value of row)if(!(typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value)||typeof value==='string'&&value.length<=45000))return false;}
  }
  return true;
}
function managedSheet_(ss,props,name){
  const key='IELTS_TAB_'+name,stored=props.getProperty(key),title=IELTS_PREFIX+name;
  if(stored){const sheet=ss.getSheets().find(s=>String(s.getSheetId())===stored);if(!sheet)throw new Error('A managed tab was deleted; restore it before syncing.');return sheet;}
  if(ss.getSheetByName(title))throw new Error('A same-name tab already exists. Rename it before syncing.');
  const sheet=ss.insertSheet(title);props.setProperty(key,String(sheet.getSheetId()));return sheet;
}
function safeCell_(value){return typeof value==='string'&&/^[\s\u0000-\u001f]*[=+@-]/.test(value)?"'"+value:value;}
function writeTable_(sheet,rows,columns){
  if(sheet.getMaxRows()<rows.length)sheet.insertRowsAfter(sheet.getMaxRows(),rows.length-sheet.getMaxRows());
  if(sheet.getMaxColumns()<columns)sheet.insertColumnsAfter(sheet.getMaxColumns(),columns-sheet.getMaxColumns());
  const oldRows=sheet.getLastRow();
  sheet.getRange(1,1,rows.length,columns).setValues(rows.map(row=>row.map(safeCell_)));
  if(oldRows>rows.length)sheet.getRange(rows.length+1,1,oldRows-rows.length,columns).clearContent();
  sheet.setFrozenRows(1);
  sheet.getRange(1,1,1,columns).setBackground('#183f35').setFontColor('#ffffff').setFontWeight('bold');
  sheet.getRange(1,1,rows.length,columns).setWrap(true).setVerticalAlignment('top');
  sheet.setColumnWidths(1,columns,150);
  const name=sheet.getName();
  if(name.endsWith('Overview'))sheet.setColumnWidth(2,480);
  if(name.endsWith('Tasks')){sheet.setColumnWidth(3,260);sheet.setColumnWidth(5,520);}
  if(name.endsWith('Scores')){sheet.setColumnWidth(11,220);sheet.setColumnWidth(12,420);}
  if(name.endsWith('Errors')){sheet.setColumnWidth(4,320);sheet.setColumnWidth(5,420);sheet.setColumnWidth(7,280);}
  if(name.endsWith('Journal'))sheet.setColumnWidth(4,560);
  if(name.endsWith('Drafts'))sheet.setColumnWidths(2,4,400);
}
function writeSnapshot_(sheet,request,revision,savedAt){
  const existing=sheet.getLastRow()?sheet.getRange(1,1,sheet.getLastRow(),2).getValues():[];
  // Preserve the previous committed JSON even if a request is replayed after a
  // failure between the snapshot write and commit metadata update.
  const sameAttempt=existing[0]&&existing[0][0]==='request:'+request.requestId;
  const previous=existing.map(row=>row[sameAttempt?1:0]||'');
  const current=['request:'+request.requestId,'revision:'+revision,'savedAt:'+savedAt];
  for(let i=0;i<request.snapshot.length;i+=30000)current.push('json:'+request.snapshot.slice(i,i+30000));
  const count=Math.max(current.length,previous.length),rows=[];
  for(let i=0;i<count;i++)rows.push([current[i]||'',previous[i]||'']);
  if(sheet.getMaxRows()<count)sheet.insertRowsAfter(sheet.getMaxRows(),count-sheet.getMaxRows());
  sheet.getRange(1,1,count,2).setValues(rows);sheet.hideSheet();
}

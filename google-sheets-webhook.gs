// ============================================================================
// Google Apps Script Webhook for BenPortfolio Contact / Hire Me Tablet
// ============================================================================
// Setup (takes ~1 minute):
// 1. Open https://sheets.new in Google Sheets (signed in as bmgarcia0121@gmail.com).
// 2. Click Extensions -> Apps Script, replace Code.gs with this entire file, and Save.
// 3. Click Deploy -> New deployment -> Select type: Web app:
//    - Description: BenPortfolio Contact Form
//    - Execute as: Me
//    - Who has access: Anyone
//    Click Deploy and authorize access, then copy the Web app URL (https://script.google.com/macros/s/.../exec).
// 4. Paste that URL into PORTFOLIO.contact.webhookUrl in source/src/portfolio-data.js
//    and run `npm run build` inside source/.
// ============================================================================

const SHEET_NAME = 'Inquiries';

function ensureSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0];
    sheet.setName(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0 || !sheet.getRange(1, 1).getValue()) {
    const header = sheet.getRange(1, 1, 1, 5);
    header.setValues([['Timestamp', 'Name', 'Email', 'Message', 'Status']]);
    header
      .setBackground('#062A36')
      .setFontColor('#7FF3FF')
      .setFontWeight('bold')
      .setHorizontalAlignment('center');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 180);
    sheet.setColumnWidth(2, 200);
    sheet.setColumnWidth(3, 220);
    sheet.setColumnWidth(4, 420);
    sheet.setColumnWidth(5, 110);
  }
  return sheet;
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const sheet = ensureSheet();
    sheet.appendRow([
      new Date().toISOString(),
      String(data.name || '').trim(),
      String(data.email || '').trim(),
      String(data.message || '').trim(),
      'New'
    ]);
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, service: 'BenPortfolio Contact Webhook' }))
    .setMimeType(ContentService.MimeType.JSON);
}

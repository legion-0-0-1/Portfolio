/**
 * Contact form → Google Sheet (+ email notification)
 *
 * Paste this whole file into Extensions → Apps Script of your Google Sheet.
 * Then set SECRET below to the same value as CONTACT_SHEET_SECRET on Vercel,
 * and deploy it as a Web app (see CONTACT_FORM_SETUP.md in the project).
 */

// Must match CONTACT_SHEET_SECRET in your Vercel environment variables.
var SECRET = 'paste-the-same-long-random-text-here';

// Email a notification for each new message (sent from and to your own Google account).
var SEND_EMAIL = true;

var SHEET_NAME = 'Messages';
var HEADERS = ['Received', 'Name', 'Email', 'Subject', 'Message', 'Page'];

function doPost(e) {
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (data.secret !== SECRET) return reply({ ok: false, error: 'unauthorized' });

    var name = clip(data.name, 120);
    var email = clip(data.email, 200);
    var subject = clip(data.subject, 200);
    var message = clip(data.message, 5000);
    if (!name || !email || !message) return reply({ ok: false, error: 'missing fields' });

    // Avoid clashes if two messages arrive at the same moment
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var sheet = getSheet();
      sheet.appendRow([new Date(), safe(name), safe(email), safe(subject), safe(message), safe(clip(data.page, 200))]);
    } finally {
      lock.releaseLock();
    }

    if (SEND_EMAIL) {
      MailApp.sendEmail({
        to: Session.getEffectiveUser().getEmail(),
        replyTo: email,
        subject: 'Portfolio: ' + (subject || 'New message') + ' — ' + name,
        body:
          'New message from your portfolio contact form\n\n' +
          'Name: ' + name + '\n' +
          'Email: ' + email + '\n' +
          'Subject: ' + subject + '\n\n' +
          message + '\n\n' +
          '— Hit reply to answer ' + name + ' directly.\n' +
          'All messages: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
      });
    }

    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

/** Opening the web-app link in a browser shows this — handy to confirm the deployment works. */
function doGet() {
  return reply({ ok: true, info: 'Contact form endpoint is running.' });
}

/** Run this once from the editor (select "setup" → Run) to create the sheet and grant permissions. */
function setup() {
  getSheet();
  Logger.log('Ready. Messages will be saved to the "' + SHEET_NAME + '" tab.');
}

function getSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setColumnWidth(5, 420);
  }
  return sheet;
}

function clip(value, max) {
  return String(value == null ? '' : value).trim().slice(0, max);
}

/** Stop text like "=HYPERLINK(...)" from being treated as a spreadsheet formula. */
function safe(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

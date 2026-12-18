/**
 * Dishant Zungare Portfolio — Bulletproof Google Cloud Backend
 * Connects: Block 5 Inquiry Form (name, email, subject, message)
 *       --> 1. Gmail (dszlyrics97531@gmail.com + "Portfolio Collabs" label + Reply-To brand)
 *       --> 2. Google Sheets ("Portfolio Inquiries CRM")
 *       --> 3. Google Docs ("[Sent from Portfolio] Brand Brief" in "Portfolio Brand Collabs" folder)
 *
 * Setup inside Comet Browser (logged into dszlyrics97531@gmail.com):
 *   1. Open https://script.google.com/home/start -> Click "+ New project"
 *   2. Paste this ENTIRE file into Code.gs and press Ctrl+S (Save)
 *   3. (Optional quick auth check): At top toolbar pick "testSetup" -> Click "Run" -> Authorize permissions
 *   4. Click "Deploy" -> "New deployment" -> Gear icon -> "Web app"
 *      - Execute as: Me (dszlyrics97531@gmail.com)
 *      - Who has access: Anyone
 *   5. Click "Deploy" -> Copy Web app URL (/exec) -> Paste it to Antigravity!
 */
function escapeHtml_(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getOrCreateFolder_(folderName) {
  var iter = DriveApp.getFoldersByName(folderName);
  return iter.hasNext() ? iter.next() : DriveApp.createFolder(folderName);
}

function processInquiry_(data) {
  var receiver = String(data.receiverEmail || "dszlyrics97531@gmail.com").trim();
  var category = String(data.category || "Brand Deals").trim();
  var name = String(data.name || "Visitor").trim();
  var senderEmail = String(data.email || receiver).trim();
  var subjectText = String(data.subject || "Portfolio Inquiry").trim();
  var messageText = String(data.message || "").trim();
  var inquiryId = String(data.inquiryId || "dz-" + new Date().getTime()).trim();
  var timestampIST = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  var taggedSubject = "[Sent from Portfolio] [" + category + "] " + subjectText + " — " + name;

  // 1. Ensure "Portfolio Brand Collabs" Drive folder exists
  var folder = getOrCreateFolder_("Portfolio Brand Collabs");

  // 2. Create Structured Google Doc Brief inside Drive folder
  var doc = DocumentApp.create("[Sent from Portfolio] " + name + " — " + subjectText);
  var body = doc.getBody();
  body
    .appendParagraph("[Sent from Portfolio] " + category + " Brief")
    .setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph("From: " + name + " <" + senderEmail + ">");
  body.appendParagraph("Category: Portfolio Collabs / " + category);
  body.appendParagraph("Subject: " + subjectText);
  body.appendParagraph("Received (IST): " + timestampIST + " | Inquiry ID: " + inquiryId);
  body.appendHorizontalRule();
  body.appendParagraph("Incoming Brand / Client Message:").setHeading(DocumentApp.ParagraphHeading.HEADING2);
  body.appendParagraph(messageText);
  body.appendHorizontalRule();
  body.appendParagraph("Gemini Reply Workspace (Draft Before Sending):").setHeading(DocumentApp.ParagraphHeading.HEADING2);
  body.appendParagraph(
    "Hi " +
      name +
      ",\n\nThanks for reaching out through my portfolio regarding \"" +
      subjectText +
      "\". I reviewed your message and would love to connect.\n\nBest regards,\nDishant Zungare"
  );
  doc.saveAndClose();

  DriveApp.getFileById(doc.getId()).moveTo(folder);
  var docUrl = doc.getUrl();

  // 3. Log inquiry row into "Portfolio Inquiries CRM" Google Sheet
  var sheetFiles = folder.getFilesByName("Portfolio Inquiries CRM");
  var ss;
  if (sheetFiles.hasNext()) {
    ss = SpreadsheetApp.open(sheetFiles.next());
  } else {
    ss = SpreadsheetApp.create("Portfolio Inquiries CRM");
    DriveApp.getFileById(ss.getId()).moveTo(folder);
    var sh = ss.getActiveSheet();
    sh.appendRow([
      "Timestamp (IST)",
      "Inquiry ID",
      "Category",
      "Status",
      "Name",
      "Email",
      "Subject",
      "Message",
      "Google Doc Brief",
    ]);
    sh.getRange("A1:I1").setFontWeight("bold");
  }
  var sheetUrl = ss.getUrl();
  ss.getActiveSheet().appendRow([
    timestampIST,
    inquiryId,
    category,
    "New",
    name,
    senderEmail,
    subjectText,
    messageText,
    docUrl,
  ]);

  // 4. Send Clean, 100% Readable Email to Gmail (with Reply-To = Visitor's Email)
  var htmlBody =
    "<div style='font-family:Inter,Arial,sans-serif;color:#111827;max-width:640px;line-height:1.6;'>" +
    "<div style='background:#0A0C10;color:#F3E5AB;padding:14px 20px;border-radius:8px 8px 0 0;font-size:12px;font-weight:bold;letter-spacing:0.15em;text-transform:uppercase;'>" +
    "Sent from Portfolio &middot; " +
    escapeHtml_(category) +
    "</div>" +
    "<div style='border:1px solid #E5E7EB;border-top:none;padding:20px;border-radius:0 0 8px 8px;'>" +
    "<p style='margin:0 0 8px;'><b>Sender Name:</b> " +
    escapeHtml_(name) +
    "</p>" +
    "<p style='margin:0 0 8px;'><b>Sender Email (Reply-To):</b> " +
    escapeHtml_(senderEmail) +
    "</p>" +
    "<p style='margin:0 0 8px;'><b>Category:</b> Portfolio Collabs / " +
    escapeHtml_(category) +
    "</p>" +
    "<p style='margin:0 0 8px;'><b>Subject:</b> " +
    escapeHtml_(subjectText) +
    "</p>" +
    "<p style='margin:0 0 14px;color:#6B7280;font-size:12px;'><b>Received (IST):</b> " +
    escapeHtml_(timestampIST) +
    " &middot; <b>ID:</b> " +
    escapeHtml_(inquiryId) +
    "</p>" +
    "<hr style='border:none;border-top:1px solid #E5E7EB;margin:16px 0;'/>" +
    "<div style='white-space:pre-wrap;background:#F9FAFB;padding:14px 16px;border-radius:6px;border:1px solid #F3F4F6;'>" +
    escapeHtml_(messageText) +
    "</div>" +
    "<p style='margin:16px 0 0;font-size:13px;'>" +
    "<a href='" +
    escapeHtml_(docUrl) +
    "' style='color:#1F4072;font-weight:600;'>Open Google Doc Brief</a> &nbsp;&middot;&nbsp; " +
    "<a href='" +
    escapeHtml_(sheetUrl) +
    "' style='color:#1F4072;font-weight:600;'>Open CRM Google Sheet</a>" +
    "</p></div></div>";

  GmailApp.sendEmail(
    receiver,
    taggedSubject,
    messageText + "\n\n---\nID: " + inquiryId + "\nDoc: " + docUrl + "\nSheet: " + sheetUrl,
    {
      name: name + " (via DZ Portfolio)",
      replyTo: senderEmail,
      htmlBody: htmlBody,
    }
  );

  // 5. Wait briefly for Gmail indexing, then force into Inbox + apply "Portfolio Collabs" labels
  Utilities.sleep(2500);
  var parentLabel = GmailApp.getUserLabelByName("Portfolio Collabs") || GmailApp.createLabel("Portfolio Collabs");
  var subLabelName = "Portfolio Collabs/" + category;
  var subLabel = GmailApp.getUserLabelByName(subLabelName) || GmailApp.createLabel(subLabelName);
  var threads = GmailApp.search('in:anywhere "' + inquiryId + '"', 0, 1);
  if (threads.length > 0) {
    threads[0].moveToInbox();
    threads[0].addLabel(parentLabel);
    threads[0].addLabel(subLabel);
    threads[0].markImportant();
  }

  return { ok: true, inquiryId: inquiryId, docUrl: docUrl, sheetUrl: sheetUrl };
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("Missing JSON POST body.");
    }
    var data = JSON.parse(e.postData.contents);
    var result = processInquiry_(data);
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(
      ContentService.MimeType.JSON
    );
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, status: "Dishant Zungare Portfolio Webhook Ready" })
  ).setMimeType(ContentService.MimeType.JSON);
}

// Run this once inside the Apps Script editor to authorize Gmail + Sheets + Docs + Drive & test live!
function testSetup() {
  var result = processInquiry_({
    name: "Setup Verification Test",
    email: "brand-test@example.com",
    subject: "Brand Collab Setup Check",
    message: "Testing Gmail + Google Sheet CRM + Google Doc Brief connection for dszlyrics97531@gmail.com.",
    category: "Brand Deals",
  });
  Logger.log(JSON.stringify(result));
}

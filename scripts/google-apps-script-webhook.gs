/**
 * Dishant Zungare Portfolio — 100% Free All-in-One Google Cloud Backend
 * (Direct Readable Gmail + Auto "Portfolio Collabs" Label + Google Sheet CRM + Google Doc Brief)
 *
 * Setup in Comet Browser (logged into dishantzungare.work@gmail.com) — Takes 45 seconds:
 *   1. Open https://script.google.com/home/start -> Click "+ New project"
 *   2. Replace the code in Code.gs with this entire file and press Ctrl+S (Save)
 *   3. Top-right: Click "Deploy" -> "New deployment"
 *   4. Click the gear icon next to "Select type" -> Choose "Web app"
 *   5. Set "Execute as": Me (dishantzungare.work@gmail.com)
 *   6. Set "Who has access": Anyone
 *   7. Click "Deploy" -> Click "Authorize access" (Allow) -> Copy the Web app URL!
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var receiver = "dishantzungare.work@gmail.com";
    var category = data.category || "Brand Deals";
    var name = data.name || "Visitor";
    var senderEmail = data.email || receiver;
    var subjectText = data.subject || "Portfolio Inquiry";
    var messageText = data.message || "";
    var inquiryId = data.inquiryId || ("dz-" + new Date().getTime());
    var timestampIST = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    var taggedSubject = "[Sent from Portfolio] [" + category + "] " + subjectText + " — " + name;

    // 1. Send Clean, 100% Readable Email Straight to Your Inbox (Reply-To = Brand's Email!)
    var htmlBody =
      "<div style='font-family:Inter,Arial,sans-serif;color:#111827;max-width:640px;line-height:1.6;'>" +
      "<div style='background:#0A0C10;color:#F3E5AB;padding:14px 20px;border-radius:8px 8px 0 0;font-size:12px;font-weight:bold;letter-spacing:0.15em;text-transform:uppercase;'>" +
      "Sent from Portfolio &middot; " + category +
      "</div>" +
      "<div style='border:1px solid #E5E7EB;border-top:none;padding:20px;border-radius:0 0 8px 8px;'>" +
      "<p style='margin:0 0 8px;'><b>Sender Name:</b> " + name + "</p>" +
      "<p style='margin:0 0 8px;'><b>Sender Email (Reply-To):</b> " + senderEmail + "</p>" +
      "<p style='margin:0 0 8px;'><b>Category:</b> Portfolio Collabs / " + category + "</p>" +
      "<p style='margin:0 0 8px;'><b>Subject:</b> " + subjectText + "</p>" +
      "<p style='margin:0 0 16px;color:#6B7280;font-size:12px;'><b>Received (IST):</b> " + timestampIST + " &middot; ID: " + inquiryId + "</p>" +
      "<hr style='border:none;border-top:1px solid #E5E7EB;margin:16px 0;'/>" +
      "<div style='white-space:pre-wrap;background:#F9FAFB;padding:14px 16px;border-radius:6px;border:1px solid #F3F4F6;'>" +
      messageText.replace(/</g, "&lt;").replace(/>/g, "&gt;") +
      "</div></div></div>";

    GmailApp.sendEmail(receiver, taggedSubject, messageText, {
      name: name + " (via DZ Portfolio)",
      replyTo: senderEmail,
      htmlBody: htmlBody
    });

    // 2. Auto-Apply Gmail Label ("Portfolio Collabs" + Category Sub-Label)
    Utilities.sleep(1200);
    var parentLabel = GmailApp.getUserLabelByName("Portfolio Collabs") || GmailApp.createLabel("Portfolio Collabs");
    var subLabelName = "Portfolio Collabs/" + category;
    var subLabel = GmailApp.getUserLabelByName(subLabelName) || GmailApp.createLabel(subLabelName);
    var threads = GmailApp.search('subject:"' + subjectText + '" newer_than:1d', 0, 1);
    if (threads.length > 0) {
      threads[0].addLabel(parentLabel);
      threads[0].addLabel(subLabel);
      threads[0].markImportant();
    }

    // 3. Auto-Log Row into Google Sheet ("Portfolio Inquiries CRM") in Drive
    var folderIter = DriveApp.getFoldersByName("Portfolio Brand Collabs");
    var folder = folderIter.hasNext() ? folderIter.next() : DriveApp.createFolder("Portfolio Brand Collabs");

    var sheetFiles = folder.getFilesByName("Portfolio Inquiries CRM");
    var ss = sheetFiles.hasNext()
      ? SpreadsheetApp.open(sheetFiles.next())
      : (function () {
          var created = SpreadsheetApp.create("Portfolio Inquiries CRM");
          var f = DriveApp.getFileById(created.getId());
          folder.addFile(f);
          DriveApp.getRootFolder().removeFile(f);
          var sh = created.getActiveSheet();
          sh.appendRow(["Timestamp (IST)", "Inquiry ID", "Category", "Name", "Email", "Subject", "Message"]);
          sh.getRange("A1:G1").setFontWeight("bold");
          return created;
        })();
    ss.getActiveSheet().appendRow([timestampIST, inquiryId, category, name, senderEmail, subjectText, messageText]);

    // 4. Auto-Create Google Doc Brief inside "Portfolio Brand Collabs" Folder
    var doc = DocumentApp.create("[Sent from Portfolio] " + name + " — " + subjectText);
    var body = doc.getBody();
    body.appendParagraph("[Sent from Portfolio] " + category + " Brief").setHeading(DocumentApp.ParagraphHeading.HEADING1);
    body.appendParagraph("From: " + name + " <" + senderEmail + ">");
    body.appendParagraph("Subject: " + subjectText);
    body.appendParagraph("Received (IST): " + timestampIST + " | ID: " + inquiryId);
    body.appendHorizontalRule();
    body.appendParagraph("Incoming Message:").setHeading(DocumentApp.ParagraphHeading.HEADING2);
    body.appendParagraph(messageText);
    doc.saveAndClose();

    var docFile = DriveApp.getFileById(doc.getId());
    folder.addFile(docFile);
    DriveApp.getRootFolder().removeFile(docFile);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, inquiryId: inquiryId, docUrl: doc.getUrl(), sheetUrl: ss.getUrl() })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

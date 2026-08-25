/**
 * Google Apps Script Template for School Project Evaluation
 * โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105 สพป.กาญจนบุรี เขต 2
 * 
 * รองรับการรับข้อมูลทั้งแบบเดี่ยว (Single Entry) และแบบกลุ่ม (Batch Sync)
 * พร้อมสร้างตาราง จัดรูปแบบหัวตารางสีประจำโรงเรียน (ชมพู-ฟ้า) อัตโนมัติ
 */

export const GOOGLE_APPS_SCRIPT_SAMPLE = `/**
 * =========================================================================
 * สคริปต์ Google Apps Script: ระบบบันทึกผลการประเมินความพึงพอใจ
 * โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105 สพป.กาญจนบุรี เขต 2
 * =========================================================================
 * 
 * 📌 ขั้นตอนการติดตั้งใช้งาน (ง่ายใน 2 นาที):
 * 1. เปิด Google Sheets -> เมนู "ส่วนขยาย" (Extensions) -> "Apps Script"
 * 2. ลบโค้ดเดิมทั้งหมด แล้ววางโค้ดนี้ลงใน Code.gs
 * 3. กด "บันทึก" (รูปแผ่นดิสก์ หรือ Ctrl + S)
 * 4. กดปุ่มสีน้ำเงิน "การทำให้ใช้งานได้" (Deploy) -> "การทำให้ใช้งานได้รายการใหม่" (New deployment)
 * 5. เลือกประเภท (รูปฟันเฟือง): "เว็บแอป" (Web app)
 * 6. ตั้งค่าดังนี้:
 *    - คำอธิบาย: ระบบประเมิน รร.บ้านตลาดเขตฯ 105
 *    - ดำเนินการในฐานะ (Execute as): "ฉัน (อีเมลของคุณ)"
 *    - ผู้มีสิทธิ์เข้าถึง (Who has access): "ทุกคน (Anyone)" **สำคัญที่สุด**
 * 7. กด "การทำให้ใช้งานได้" (Deploy) และคัดลอก "URL เว็บแอป" (ลงท้ายด้วย /exec) มาวางในระบบ
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  // รอคิว 15 วินาทีป้องกันข้อมูลชนกัน
  var success = lock.tryLock(15000);
  if (!success) {
    return createJsonResponse({ status: "error", message: "เซิร์ฟเวอร์ไม่ว่าง กำลังประมวลผลคำขออื่น" });
  }

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheetName = "ผลการประเมินโครงการ";
    var sheet = ss.getSheetByName(sheetName);

    // หากยังไม่มีแผ่นงาน ให้สร้างขึ้นใหม่พร้อมจัดรูปแบบหัวตาราง
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      var headers = [
        "ลำดับ",
        "วันที่-เวลาที่ประเมิน",
        "รหัสโครงการ",
        "ชื่อโครงการ",
        "กลุ่มผู้ประเมิน",
        "ชื่อผู้ประเมิน / ชั้น",
        "คะแนนเฉลี่ย (เต็ม 5)",
        "ระดับความพึงพอใจ",
        "ข้อเสนอแนะเพิ่มเติม",
        "รายละเอียดคะแนนย่อย (JSON)",
        "รหัสอ้างอิง (ID)"
      ];
      sheet.appendRow(headers);
      
      // ตกแต่งหัวตารางด้วยสีอัตลักษณ์ชมพูเข้ม-ฟ้า
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setFontWeight("bold")
                 .setBackground("#BE185D") // Pink 700
                 .setFontColor("#FFFFFF")
                 .setHorizontalAlignment("center")
                 .setVerticalAlignment("middle")
                 .setWrap(true);
      
      sheet.setRowHeight(1, 36);
      sheet.setFrozenRows(1);
    }

    if (!e || !e.postData || !e.postData.contents) {
      return createJsonResponse({ status: "error", message: "ไม่พบข้อมูลที่ส่งมา (No Post Data)" });
    }

    var payload = JSON.parse(e.postData.contents);
    var rowsToInsert = [];

    // รองรับทั้งกรณีส่งมาแถวเดียว (Object) หรือส่งมาหลายแถวพร้อมกัน (Array)
    var items = Array.isArray(payload) ? payload : (payload.items ? payload.items : [payload]);
    var lastRow = sheet.getLastRow();

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var itemDate = item.submittedAt ? new Date(item.submittedAt) : new Date();
      var formattedDate = Utilities.formatDate(itemDate, "Asia/Bangkok", "dd/MM/yyyy HH:mm:ss");

      var rowData = [
        lastRow + i, // ลำดับ
        formattedDate,
        item.projectCode || item.projectId || "-",
        item.projectTitle || "-",
        item.roleLabel || item.role || "ทั่วไป",
        item.respondentName || item.gradeLevel || "ไม่ระบุตัวตน",
        Number(item.averageScore || 0),
        item.interpretation || "-",
        item.suggestions || "-",
        typeof item.ratings === "object" ? JSON.stringify(item.ratings) : (item.ratings || "{}"),
        item.id || Utilities.getUuid()
      ];
      rowsToInsert.push(rowData);
    }

    if (rowsToInsert.length > 0) {
      var startRow = lastRow + 1;
      var numRows = rowsToInsert.length;
      var numCols = rowsToInsert[0].length;
      var insertRange = sheet.getRange(startRow, 1, numRows, numCols);
      insertRange.setValues(rowsToInsert);
      
      // จัดกึ่งกลางคอลัมน์ตัวเลขและวันที่
      sheet.getRange(startRow, 1, numRows, 1).setHorizontalAlignment("center");
      sheet.getRange(startRow, 2, numRows, 1).setHorizontalAlignment("center");
      sheet.getRange(startRow, 7, numRows, 1).setHorizontalAlignment("center").setNumberFormat("0.00");
      sheet.getRange(startRow, 8, numRows, 1).setHorizontalAlignment("center");
    }

    return createJsonResponse({
      status: "success",
      message: "บันทึกข้อมูลลง Google Sheet สำเร็จเรียบร้อย (" + rowsToInsert.length + " รายการ)",
      count: rowsToInsert.length,
      timestamp: new Date().toISOString()
    });

  } catch (err) {
    return createJsonResponse({
      status: "error",
      message: "เกิดข้อผิดพลาด: " + err.toString()
    });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("ผลการประเมินโครงการ");
  var totalCount = sheet ? Math.max(0, sheet.getLastRow() - 1) : 0;

  return createJsonResponse({
    status: "online",
    school: "โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105",
    affiliation: "สพป.กาญจนบุรี เขต 2",
    version: "3.0-Production",
    totalRecordedResponses: totalCount,
    ready: true,
    message: "Google Apps Script Webhook พร้อมรับข้อมูลแล้ว"
  });
}

function createJsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
`;

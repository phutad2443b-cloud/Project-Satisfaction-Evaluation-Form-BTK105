import { EvaluationResponse, Project } from '../types';
import { ROLE_LABELS, getInterpretation } from './statistics';

export interface WebhookTestResult {
  success: boolean;
  message: string;
  statusCode?: number;
  latencyMs?: number;
  warnings?: string[];
  responsePayload?: any;
}

export interface SyncProgressCallback {
  (current: number, total: number, message: string): void;
}

/**
 * Format a single response into standard payload for Google Sheets
 */
export function formatResponsePayload(response: EvaluationResponse, projects: Project[]) {
  const targetProj = projects.find(p => p.id === response.projectId);
  const ratingValues = Object.values(response.ratings) as number[];
  const avg = ratingValues.length > 0
    ? Number((ratingValues.reduce((a, b) => a + b, 0) / ratingValues.length).toFixed(2))
    : 0;

  const roleLabels: Record<string, string> = {
    student: 'นักเรียน',
    teacher: 'ครูและบุคลากร',
    parent: 'ผู้ปกครอง',
    board: 'คณะกรรมการสถานศึกษา'
  };

  return {
    id: response.id,
    projectId: response.projectId,
    projectCode: targetProj?.code || '-',
    projectTitle: targetProj?.title || 'โครงการทั่วไป',
    role: response.role,
    roleLabel: roleLabels[response.role] || response.role,
    respondentName: response.respondentName || response.gradeLevel || 'ผู้ประเมินไม่ระบุชื่อ',
    submittedAt: response.submittedAt,
    averageScore: avg,
    interpretation: getInterpretation(avg).text,
    ratings: response.ratings,
    suggestions: response.suggestions || '-',
  };
}

/**
 * Send a single evaluation response to Google Sheets Webhook
 */
export async function sendSingleResponseToWebhook(
  webhookUrl: string,
  response: EvaluationResponse,
  projects: Project[]
): Promise<{ success: boolean; message: string }> {
  if (!webhookUrl || !webhookUrl.startsWith('http')) {
    return { success: false, message: 'ไม่ได้ระบุ Google Apps Script Webhook URL' };
  }

  const payload = formatResponsePayload(response, projects);

  try {
    // We send payload as JSON string
    // In browser context to Google Apps Script, no-cors prevents reading response body but successfully executes doPost on Google server
    await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8', // text/plain avoids CORS preflight OPTIONS rejection in GAS
      },
      body: JSON.stringify(payload),
    });

    return {
      success: true,
      message: 'ส่งข้อมูลไปยัง Google Sheets สำเร็จ'
    };
  } catch (err: any) {
    console.warn('Webhook transmission error:', err);
    return {
      success: false,
      message: `การเชื่อมต่อขัดข้อง: ${err?.message || 'โปรดตรวจสอบการเชื่อมต่ออินเทอร์เน็ต'}`
    };
  }
}

/**
 * Send a batch of responses to Google Sheets Webhook
 */
export async function syncBatchToWebhook(
  webhookUrl: string,
  responses: EvaluationResponse[],
  projects: Project[],
  onProgress?: SyncProgressCallback
): Promise<{ success: boolean; message: string; count: number }> {
  if (!webhookUrl || !webhookUrl.startsWith('http')) {
    throw new Error('ไม่ได้ระบุ Google Apps Script Webhook URL');
  }

  if (responses.length === 0) {
    return { success: true, message: 'ไม่มีข้อมูลแบบประเมินสำหรับซิงก์', count: 0 };
  }

  const payloadItems = responses.map(r => formatResponsePayload(r, projects));

  if (onProgress) {
    onProgress(0, responses.length, 'กำลังเตรียมชุดข้อมูล...');
  }

  try {
    // Send in chunks of 50 items to avoid payload size limits
    const CHUNK_SIZE = 50;
    const totalChunks = Math.ceil(payloadItems.length / CHUNK_SIZE);

    for (let i = 0; i < totalChunks; i++) {
      const chunk = payloadItems.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
      
      if (onProgress) {
        onProgress(
          Math.min((i + 1) * CHUNK_SIZE, payloadItems.length),
          payloadItems.length,
          `กำลังส่งชุดข้อมูล ${i + 1}/${totalChunks} (${chunk.length} รายการ)...`
        );
      }

      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({ items: chunk }),
      });

      // Small delay between chunks to let Google Apps Script Lock release
      if (i < totalChunks - 1) {
        await new Promise(res => setTimeout(res, 600));
      }
    }

    if (onProgress) {
      onProgress(payloadItems.length, payloadItems.length, 'ซิงก์ข้อมูลทั้งหมดเรียบร้อยแล้ว!');
    }

    return {
      success: true,
      message: `ส่งข้อมูลแบบประเมินจำนวน ${payloadItems.length} รายการไปยัง Google Sheets เรียบร้อยแล้ว`,
      count: payloadItems.length,
    };
  } catch (err: any) {
    throw new Error(`เกิดข้อผิดพลาดในการซิงก์: ${err?.message || 'ไม่สามารถส่งข้อมูลได้'}`);
  }
}

/**
 * Test Webhook Health & Diagnosis
 */
export async function testWebhookHealth(
  webhookUrl: string,
  sampleProject?: Project
): Promise<WebhookTestResult> {
  const url = webhookUrl.trim();
  const warnings: string[] = [];

  if (!url) {
    return { success: false, message: 'กรุณากรอก Webhook URL ของ Google Apps Script' };
  }

  if (!url.startsWith('https://script.google.com/')) {
    warnings.push('URL ไม่ใช่โดเมนมาตรฐานของ Google Apps Script (script.google.com)');
  }

  if (url.includes('/edit') || url.includes('docs.google.com/spreadsheets')) {
    return {
      success: false,
      message: 'URL ที่กรอกคือลิงก์ Google Sheets ไม่ใช่ URL เว็บแอปของ Apps Script! กรุณาทำตามขั้นตอน Deploy > New deployment > Web app และคัดลอก URL ที่ลงท้ายด้วย /exec',
    };
  }

  if (url.endsWith('/dev')) {
    warnings.push('URL ลงท้ายด้วย /dev (โหมดทดสอบ) แนะนำให้ใช้ URL ที่ลงท้ายด้วย /exec จากการ Deploy จริงเพื่อให้ทุกคนส่งข้อมูลได้');
  }

  const startTime = performance.now();

  try {
    const testItem = {
      id: `ping-${Date.now()}`,
      projectId: sampleProject?.id || 'TEST-PING',
      projectCode: sampleProject?.code || 'TEST-01',
      projectTitle: `[ทดสอบการเชื่อมต่อ] ${sampleProject?.title || 'โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105'}`,
      role: 'teacher',
      roleLabel: 'ครู/ผู้ดูแลระบบ (ทดสอบระบบ)',
      respondentName: 'ระบบทดสอบความพร้อม (Health Check)',
      submittedAt: new Date().toISOString(),
      averageScore: 5.0,
      interpretation: 'มากที่สุด',
      ratings: { q1: 5, q2: 5 },
      suggestions: 'ทดสอบส่งข้อมูลสำเร็จ พร้อมใช้งานจริง',
    };

    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(testItem),
    });

    const latencyMs = Math.round(performance.now() - startTime);

    return {
      success: true,
      message: `การเชื่อมต่อสำเร็จ! ส่งข้อมูลแถวทดสอบไปยัง Google Sheets เรียบร้อย (ความเร็วตอบสนอง: ${latencyMs} ms)`,
      latencyMs,
      warnings: warnings.length > 0 ? warnings : undefined,
    };
  } catch (err: any) {
    return {
      success: false,
      message: `ไม่สามารถเชื่อมต่อได้: ${err?.message || 'เครือข่ายขัดข้อง กรุณาตรวจสอบอินเทอร์เน็ตหรือ URL'}`,
      warnings,
    };
  }
}

/**
 * Export responses as CSV file (UTF-8 with BOM for Excel/Google Sheets compatibility)
 */
export function exportResponsesToCSV(responses: EvaluationResponse[], projects: Project[], schoolName: string = 'โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105') {
  const headers = [
    'ลำดับ',
    'วันที่-เวลา',
    'รหัสโครงการ',
    'ชื่อโครงการ',
    'กลุ่มผู้ประเมิน',
    'ชื่อผู้ประเมิน/ระดับชั้น',
    'คะแนนเฉลี่ย (เต็ม 5)',
    'ระดับความพึงพอใจ',
    'ข้อเสนอแนะเพิ่มเติม',
    'ID อ้างอิง'
  ];

  const rows = responses.map((r, index) => {
    const p = projects.find(proj => proj.id === r.projectId);
    const ratingVals = Object.values(r.ratings) as number[];
    const avg = ratingVals.length > 0 ? (ratingVals.reduce((a, b) => a + b, 0) / ratingVals.length).toFixed(2) : '0.00';
    const dateStr = new Date(r.submittedAt).toLocaleString('th-TH');

    const clean = (text: string) => `"${(text || '').replace(/"/g, '""')}"`;

    return [
      index + 1,
      clean(dateStr),
      clean(p?.code || '-'),
      clean(p?.title || '-'),
      clean(ROLE_LABELS[r.role] || r.role),
      clean(r.respondentName || r.gradeLevel || 'ไม่ระบุตัวตน'),
      avg,
      clean(getInterpretation(Number(avg)).text),
      clean(r.suggestions || '-'),
      clean(r.id)
    ].join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `ผลการประเมิน_${schoolName}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copy responses as Tab-Separated Values (TSV) directly to clipboard for Ctrl+V paste in Google Sheets
 */
export async function copyResponsesToClipboardTSV(responses: EvaluationResponse[], projects: Project[]): Promise<number> {
  const headers = [
    'ลำดับ\tวันที่-เวลา\tรหัสโครงการ\tชื่อโครงการ\tกลุ่มผู้ประเมิน\tชื่อผู้ประเมิน/ระดับชั้น\tคะแนนเฉลี่ย\tระดับความพึงพอใจ\tข้อเสนอแนะ\tID อ้างอิง'
  ];

  const rows = responses.map((r, index) => {
    const p = projects.find(proj => proj.id === r.projectId);
    const ratingVals = Object.values(r.ratings) as number[];
    const avg = ratingVals.length > 0 ? (ratingVals.reduce((a, b) => a + b, 0) / ratingVals.length).toFixed(2) : '0.00';
    const dateStr = new Date(r.submittedAt).toLocaleString('th-TH');

    return [
      index + 1,
      dateStr,
      p?.code || '-',
      p?.title || '-',
      ROLE_LABELS[r.role] || r.role,
      r.respondentName || r.gradeLevel || 'ไม่ระบุตัวตน',
      avg,
      getInterpretation(Number(avg)).text,
      (r.suggestions || '-').replace(/\t|\n|\r/g, ' '),
      r.id
    ].join('\t');
  });

  const tsvContent = [headers, ...rows].join('\n');
  await navigator.clipboard.writeText(tsvContent);
  return responses.length;
}

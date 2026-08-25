import React, { useState } from 'react';
import { EvaluationResponse, Project, SchoolSettings } from '../types';
import { GOOGLE_APPS_SCRIPT_SAMPLE } from '../utils/googleAppsScriptCode';
import { 
  testWebhookHealth, 
  syncBatchToWebhook, 
  exportResponsesToCSV, 
  copyResponsesToClipboardTSV,
  WebhookTestResult 
} from '../utils/googleSheetsSync';
import { 
  FileSpreadsheet, 
  Copy, 
  Check, 
  ExternalLink, 
  RefreshCw, 
  Send, 
  HelpCircle,
  Database,
  Wifi,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Download,
  ClipboardList,
  CheckCircle2,
  FileCode2,
  Info,
  Clock,
  ArrowRight
} from 'lucide-react';

interface GoogleSheetsModalProps {
  settings: SchoolSettings;
  setSettings: React.Dispatch<React.SetStateAction<SchoolSettings>>;
  responses: EvaluationResponse[];
  projects: Project[];
  onSyncAll: () => Promise<void>;
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({
  settings,
  setSettings,
  responses,
  projects,
}) => {
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedData, setCopiedData] = useState<boolean>(false);
  const [webhookInput, setWebhookInput] = useState<string>(settings.googleSheetWebhookUrl || '');
  const [sheetNameInput, setSheetNameInput] = useState<string>(settings.googleSheetName || 'ผลการประเมินโครงการ');
  const [sheetUrlInput, setSheetUrlInput] = useState<string>(settings.googleSheetId || '');
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<WebhookTestResult | null>(null);
  
  // Sync state
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncProgress, setSyncProgress] = useState<{ current: number; total: number; message: string }>({
    current: 0,
    total: 0,
    message: ''
  });
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [filterProject, setFilterProject] = useState<string>('all');

  const filteredResponses = filterProject === 'all' 
    ? responses 
    : responses.filter(r => r.projectId === filterProject);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_SAMPLE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const handleCopyTSVData = async () => {
    try {
      const count = await copyResponsesToClipboardTSV(filteredResponses, projects);
      setCopiedData(true);
      setTimeout(() => setCopiedData(false), 3500);
    } catch (e) {
      alert('ไม่สามารถคัดลอกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    }
  };

  const handleExportCSV = () => {
    exportResponsesToCSV(filteredResponses, projects, settings.schoolName);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettings(prev => ({
      ...prev,
      googleSheetWebhookUrl: webhookInput.trim(),
      googleSheetName: sheetNameInput.trim(),
      googleSheetId: sheetUrlInput.trim(),
    }));
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleTestConnection = async () => {
    if (!webhookInput.trim()) {
      setTestResult({ success: false, message: 'กรุณากรอก Webhook URL ของ Google Apps Script ก่อน' });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    const result = await testWebhookHealth(webhookInput.trim(), projects[0]);
    setTestResult(result);
    setIsTesting(false);
  };

  const handleBatchSync = async () => {
    if (!webhookInput.trim()) {
      setTestResult({ success: false, message: 'กรุณากรอกและบันทึก Google Apps Script Webhook URL ก่อนเริ่มซิงก์' });
      return;
    }

    setIsSyncing(true);
    setSyncSuccessMsg(null);
    try {
      const res = await syncBatchToWebhook(
        webhookInput.trim(),
        filteredResponses,
        projects,
        (current, total, msg) => {
          setSyncProgress({ current, total, message: msg });
        }
      );
      setSyncSuccessMsg(res.message);
    } catch (err: any) {
      alert(err.message || 'เกิดข้อผิดพลาดในการซิงก์ข้อมูล');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center space-x-3.5">
          <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex-shrink-0">
            <FileSpreadsheet className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                ระบบเชื่อมต่อ Google Sheets & Google Apps Script
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Real-Time Webhook
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105 • สพป.กาญจนบุรี เขต 2 | ส่งข้อมูลผลประเมินทันทีอัตโนมัติเมื่อผู้ใช้กดยืนยัน
            </p>
          </div>
        </div>

        {/* Quick actions on the right */}
        <div className="flex flex-wrap items-center gap-2">
          {settings.googleSheetId && (
            <a
              href={settings.googleSheetId.startsWith('http') ? settings.googleSheetId : `https://docs.google.com/spreadsheets/d/${settings.googleSheetId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>เปิด Google Sheet ของคุณ</span>
            </a>
          )}
          <span className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Wifi className="w-3.5 h-3.5 mr-1 text-emerald-600 animate-pulse" />
            <span>สถานะระบบ: พร้อมซิงก์ข้อมูล</span>
          </span>
        </div>
      </div>

      {/* Main Grid: Left Webhook Settings / Sync, Right Copyable Script & Tutorial */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (7 Cols): Webhook Form & Sync Tools */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Webhook Configuration Card */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center space-x-2">
                <Database className="w-4 h-4 text-emerald-600" />
                <span>การตั้งค่า Google Apps Script Webhook</span>
              </h3>
              <span className="text-[11px] text-slate-400 font-medium">บันทึกอัตโนมัติ Real-Time</span>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Google Apps Script Web App URL (ลงท้ายด้วย /exec):
                </label>
                <div className="relative">
                  <input
                    type="url"
                    required
                    placeholder="https://script.google.com/macros/s/.../exec"
                    value={webhookInput}
                    onChange={e => setWebhookInput(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>URL ที่ได้จากการกดปุ่ม Deploy &gt; New deployment &gt; Web app (Who has access: Anyone)</span>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    ชื่อแผ่นงาน (Sheet Tab Name):
                  </label>
                  <input
                    type="text"
                    value={sheetNameInput}
                    onChange={e => setSheetNameInput(e.target.value)}
                    placeholder="ผลการประเมินโครงการ"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    ลิงก์ Google Sheets ของโรงเรียน (ถ้ามี):
                  </label>
                  <input
                    type="text"
                    value={sheetUrlInput}
                    onChange={e => setSheetUrlInput(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>บันทึกการตั้งค่า Webhook</span>
                </button>

                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-900 text-white shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isTesting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>กำลังทดสอบ...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>ทดสอบส่งข้อมูล (Test Ping)</span>
                    </>
                  )}
                </button>
              </div>

              {/* Save Success Notice */}
              {saveSuccess && (
                <div className="text-emerald-800 bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-xs font-bold flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>บันทึกการตั้งค่า Webhook และ Google Sheet เรียบร้อยแล้ว! ทุกแบบประเมินจะถูกส่งเข้า Sheet ทันที</span>
                </div>
              )}

              {/* Test Result Notice */}
              {testResult && (
                <div className={`p-3.5 rounded-xl border text-xs leading-relaxed space-y-1.5 ${
                  testResult.success ? 'bg-emerald-50 text-emerald-900 border-emerald-200' : 'bg-rose-50 text-rose-900 border-rose-200'
                }`}>
                  <div className="flex items-start space-x-2 font-semibold">
                    {testResult.success ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                    )}
                    <span>{testResult.message}</span>
                  </div>
                  {testResult.warnings && testResult.warnings.map((w, i) => (
                    <p key={i} className="text-[11px] text-amber-800 bg-amber-50 p-1.5 rounded border border-amber-200">
                      ⚠️ คำเตือน: {w}
                    </p>
                  ))}
                </div>
              )}
            </form>
          </div>

          {/* Batch Sync & Instant Export Tools */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center space-x-2">
                  <RefreshCw className="w-4 h-4 text-sky-600" />
                  <span>การซิงก์ข้อมูลแบบกลุ่ม & ส่งออก Google Sheets</span>
                </h3>
                <p className="text-xs text-slate-500">
                  ข้อมูลปัจจุบันในระบบ: <strong>{responses.length} รายการ</strong> (จาก {projects.length} โครงการ)
                </p>
              </div>

              {/* Filter by project */}
              <select
                value={filterProject}
                onChange={e => setFilterProject(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="all">ทุกโครงการ ({responses.length})</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.code} - {p.title.slice(0, 20)}...
                  </option>
                ))}
              </select>
            </div>

            {/* Sync Progress Bar if active */}
            {isSyncing && (
              <div className="p-3.5 bg-sky-50 border border-sky-200 rounded-xl space-y-2 text-xs text-sky-900">
                <div className="flex justify-between font-semibold">
                  <span>{syncProgress.message}</span>
                  <span>{syncProgress.current} / {syncProgress.total}</span>
                </div>
                <div className="w-full bg-sky-200 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-sky-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${syncProgress.total > 0 ? (syncProgress.current / syncProgress.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            )}

            {syncSuccessMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{syncSuccessMsg}</span>
              </div>
            )}

            {/* 3 Useful Methods Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              
              {/* Method 1: Webhook Batch Push */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    วิธีที่ 1: ส่งผ่าน Webhook
                  </span>
                  <h4 className="font-bold text-xs text-slate-800 mt-2">
                    ส่ง {filteredResponses.length} รายการเข้า Sheet
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    ส่งข้อมูลผ่านอินเทอร์เน็ตเข้า Google Sheet ทันที
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleBatchSync}
                  disabled={isSyncing || filteredResponses.length === 0}
                  className="w-full py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>เริ่มซิงก์เข้า Sheet</span>
                </button>
              </div>

              {/* Method 2: Copy TSV for Ctrl+V paste */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[11px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                    วิธีที่ 2: วางตรง (Ctrl+V)
                  </span>
                  <h4 className="font-bold text-xs text-slate-800 mt-2">
                    คัดลอกตารางสำหรับวาง
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    กดคัดลอกแล้วเปิด Google Sheet กด Ctrl+V วางได้เลย
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyTSVData}
                  className={`w-full py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                    copiedData
                      ? 'bg-emerald-600 text-white'
                      : 'bg-sky-600 hover:bg-sky-700 text-white'
                  }`}
                >
                  {copiedData ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>คัดลอก {filteredResponses.length} แถวแล้ว!</span>
                    </>
                  ) : (
                    <>
                      <ClipboardList className="w-3.5 h-3.5" />
                      <span>คัดลอกเพื่อวางใน Sheet</span>
                    </>
                  )}
                </button>
              </div>

              {/* Method 3: Export CSV (UTF-8 with BOM) */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    วิธีที่ 3: ไฟล์ CSV / Excel
                  </span>
                  <h4 className="font-bold text-xs text-slate-800 mt-2">
                    ดาวน์โหลดไฟล์ CSV
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    ไฟล์ UTF-8 ภาษาไทยไม่เพี้ยน เปิดใน Excel หรือ Import ใน Sheet
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="w-full py-2 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white transition-colors flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>ดาวน์โหลด CSV (UTF-8)</span>
                </button>
              </div>

            </div>

          </div>

        </div>

        {/* Right Column (5 Cols): Apps Script Code & 7-Step Guide */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Copyable Apps Script Code Box */}
          <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 text-slate-100 space-y-3 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span className="font-mono text-xs text-slate-300 font-bold ml-1">Code.gs (Apps Script)</span>
              </div>

              <button
                id="btn-copy-gas-code"
                onClick={handleCopyCode}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-pink-600 to-sky-600 hover:from-pink-500 hover:to-sky-500 text-white transition-all shadow-xs active:scale-95"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>คัดลอกโค้ดแล้ว!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>คัดลอกโค้ดสคริปต์</span>
                  </>
                )}
              </button>
            </div>

            <div className="max-h-[380px] overflow-y-auto font-mono text-[11px] leading-relaxed text-slate-300 bg-slate-950/90 p-3.5 rounded-xl border border-slate-800/80">
              <pre>{GOOGLE_APPS_SCRIPT_SAMPLE}</pre>
            </div>
            <p className="text-[10px] text-slate-400 text-center">
              รองรับทั้งการรับข้อมูล Real-Time, จัดหัวตารางอัตโนมัติ และคำนวณสถิติ
            </p>
          </div>

          {/* Step by Step Visual Guide */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3.5">
            <h4 className="font-bold text-slate-900 text-xs sm:text-sm flex items-center space-x-1.5">
              <HelpCircle className="w-4 h-4 text-sky-600" />
              <span>ขั้นตอนการติดตั้ง Google Apps Script (ทำครั้งเดียว):</span>
            </h4>
            
            <ol className="text-xs text-slate-600 space-y-2.5 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-pink-100 text-pink-700 font-bold flex items-center justify-center text-[11px] flex-shrink-0 mt-0.5">1</span>
                <span>สร้าง Google Sheet ใหม่ในบัญชี Google ของโรงเรียน</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-pink-100 text-pink-700 font-bold flex items-center justify-center text-[11px] flex-shrink-0 mt-0.5">2</span>
                <span>ไปที่เมนู <strong>ส่วนขยาย (Extensions)</strong> &gt; <strong>Apps Script</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-pink-100 text-pink-700 font-bold flex items-center justify-center text-[11px] flex-shrink-0 mt-0.5">3</span>
                <span>กดปุ่ม <strong>"คัดลอกโค้ดสคริปต์"</strong> ด้านบน แล้วนำไปวางแทนที่โค้ดเดิมใน <code>Code.gs</code></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-pink-100 text-pink-700 font-bold flex items-center justify-center text-[11px] flex-shrink-0 mt-0.5">4</span>
                <span>กด <strong>บันทึก (Ctrl + S)</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-[11px] flex-shrink-0 mt-0.5">5</span>
                <span>กดปุ่ม <strong>การทำให้ใช้งานได้ (Deploy)</strong> &gt; <strong>การทำให้ใช้งานได้รายการใหม่ (New deployment)</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-[11px] flex-shrink-0 mt-0.5">6</span>
                <span>เลือกประเภท: <strong>เว็บแอป (Web app)</strong> และตั้งค่า Who has access เป็น <strong>ทุกคน (Anyone)</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-[11px] flex-shrink-0 mt-0.5">7</span>
                <span>คัดลอก <strong>URL เว็บแอป (ลงท้ายด้วย /exec)</strong> มากรอกลงในช่อง Webhook ด้านซ้ายมือแล้วกดบันทึก</span>
              </li>
            </ol>
          </div>

        </div>

      </div>

    </div>
  );
};

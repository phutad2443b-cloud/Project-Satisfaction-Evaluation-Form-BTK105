import React, { useState } from 'react';
import { EvaluationResponse, Project, SchoolSettings, UserRole } from '../types';
import { analyzeProjectEvaluations, getInterpretation, ROLE_LABELS } from '../utils/statistics';
import { SchoolLogo } from './SchoolLogo';
import { Printer, Download, ArrowLeft, Building2, CheckCircle2, FileSpreadsheet } from 'lucide-react';

interface PrintReportViewProps {
  projects: Project[];
  responses: EvaluationResponse[];
  settings: SchoolSettings;
  onBack: () => void;
}

export const PrintReportView: React.FC<PrintReportViewProps> = ({
  projects,
  responses,
  settings,
  onBack,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const activeProject = projects.find(p => p.id === selectedProjectId) || projects[0];

  const analysis = activeProject ? analyzeProjectEvaluations(activeProject, responses) : null;
  const projectResponses = responses.filter(r => r.projectId === activeProject?.id);
  const suggestions = projectResponses.filter(r => r.suggestions && r.suggestions.trim().length > 0);

  const handlePrint = () => {
    window.print();
  };

  if (!activeProject || !analysis) {
    return (
      <div className="p-8 text-center text-slate-500">
        ไม่พบข้อมูลโครงการสำหรับการพิมพ์รายงาน
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      
      {/* Non-printable Control Toolbar */}
      <div className="print:hidden bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              รายงานผลการประเมินโครงการ (สำหรับพิมพ์ A4)
            </h3>
            <p className="text-xs text-slate-500">
              จัดรูปแบบเอกสารทางการพร้อมตารางสถิติ ร้อยละความพึงพอใจ และช่องลงนามผู้บริหาร
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={selectedProjectId}
            onChange={e => setSelectedProjectId(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-500"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>
                [{p.code}] {p.title}
              </option>
            ))}
          </select>

          <button
            id="btn-trigger-print"
            onClick={handlePrint}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-pink-600 to-sky-600 hover:from-pink-700 hover:to-sky-700 text-white shadow-md transition-transform active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>สั่งพิมพ์รายงาน (Print A4)</span>
          </button>
        </div>
      </div>

      {/* --- OFFICIAL A4 DOCUMENT PAPER --- */}
      <div className="bg-white p-8 sm:p-12 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-lg print:border-none print:shadow-none print:p-0 print:m-0 text-slate-900 space-y-6">
        
        {/* Official Header with School Emblem */}
        <div className="text-center space-y-1.5 border-b-2 border-slate-900 pb-4">
          <div className="mx-auto mb-2 flex items-center justify-center">
            <SchoolLogo size="lg" />
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight">
            รายงานผลการประเมินความพึงพอใจการดำเนินงานโครงการ
          </h1>
          <h2 className="text-base sm:text-lg font-bold text-slate-800">
            {activeProject.title} (รหัสโครงการ {activeProject.code})
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            {settings.schoolName || 'โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105'} {settings.affiliation || 'สพป.กาญจนบุรี เขต 2'}
          </p>
          <p className="text-xs text-slate-500">
            ประจำปีการศึกษา {activeProject.academicYear} | ผู้รับผิดชอบ: {activeProject.responsiblePerson}
          </p>
        </div>

        {/* Section 1: Project Information & Summary */}
        <div className="space-y-2 text-xs sm:text-sm">
          <h3 className="font-bold text-slate-900 border-l-4 border-slate-900 pl-2">
            ตอนที่ 1: ข้อมูลทั่วไปและการตอบแบบประเมิน
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 print:bg-transparent">
            <div>
              <span className="text-slate-500 block">จำนวนเป้าหมาย:</span>
              <strong className="text-slate-900">{activeProject.targetResponses} ชุด</strong>
            </div>
            <div>
              <span className="text-slate-500 block">จำนวนผู้ตอบทั้งหมด:</span>
              <strong className="text-pink-700">{analysis.totalCount} คน ({activeProject.targetResponses > 0 ? (analysis.totalCount / activeProject.targetResponses * 100).toFixed(1) : 100}%)</strong>
            </div>
            <div>
              <span className="text-slate-500 block">คะแนนเฉลี่ยภาพรวม (x̄):</span>
              <strong className="text-emerald-700">{analysis.overallMean.toFixed(2)} / 5.00</strong>
            </div>
            <div>
              <span className="text-slate-500 block">ระดับความพึงพอใจ:</span>
              <strong className="text-emerald-700 font-bold">{analysis.overallInterpretation}</strong>
            </div>
          </div>

          <div className="text-xs text-slate-600 pt-1">
            จำแนกตามกลุ่มผู้ประเมิน: นักเรียน {analysis.roleCounts.student} คน (x̄ = {analysis.roleMeans.student || '-'}), ครู/บุคลากร {analysis.roleCounts.teacher} คน (x̄ = {analysis.roleMeans.teacher || '-'}), ผู้ปกครอง {analysis.roleCounts.parent} คน (x̄ = {analysis.roleMeans.parent || '-'}), กรรมการสถานศึกษา {analysis.roleCounts.board} คน (x̄ = {analysis.roleMeans.board || '-'})
          </div>
        </div>

        {/* Section 2: Statistical Table (x̄ & S.D.) */}
        <div className="space-y-2 text-xs">
          <h3 className="font-bold text-slate-900 border-l-4 border-slate-900 pl-2 text-xs sm:text-sm">
            ตอนที่ 2: ผลการวิเคราะห์ข้อมูลความพึงพอใจจำแนกตามรายด้านและรายข้อ
          </h3>

          <table className="w-full text-left border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                <th className="p-2 border border-slate-300 w-12 text-center">ลำดับ</th>
                <th className="p-2 border border-slate-300">รายการประเมิน</th>
                <th className="p-2 border border-slate-300 text-center w-20">ค่าเฉลี่ย (x̄)</th>
                <th className="p-2 border border-slate-300 text-center w-20">S.D.</th>
                <th className="p-2 border border-slate-300 text-center w-28">ระดับความพึงพอใจ</th>
              </tr>
            </thead>
            <tbody>
              {analysis.categories.map((cat, catIndex) => (
                <React.Fragment key={catIndex}>
                  <tr className="bg-slate-50/80 font-bold border-b border-slate-300">
                    <td className="p-2 border border-slate-300 text-center font-bold">{catIndex + 1}</td>
                    <td className="p-2 border border-slate-300 font-bold text-slate-900">{cat.category}</td>
                    <td className="p-2 border border-slate-300 text-center font-bold text-slate-900">{cat.mean.toFixed(2)}</td>
                    <td className="p-2 border border-slate-300 text-center">{cat.sd.toFixed(2)}</td>
                    <td className="p-2 border border-slate-300 text-center font-bold">{cat.interpretation}</td>
                  </tr>

                  {cat.questions.map((q, qIndex) => (
                    <tr key={q.question.id} className="border-b border-slate-200">
                      <td className="p-1.5 border border-slate-300 text-center text-slate-500">{catIndex + 1}.{qIndex + 1}</td>
                      <td className="p-1.5 border border-slate-300 pl-4">{q.question.text}</td>
                      <td className="p-1.5 border border-slate-300 text-center font-semibold">{q.mean.toFixed(2)}</td>
                      <td className="p-1.5 border border-slate-300 text-center text-slate-600">{q.sd.toFixed(2)}</td>
                      <td className="p-1.5 border border-slate-300 text-center">{q.interpretation}</td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}

              <tr className="bg-slate-200/80 font-bold border-t-2 border-slate-400">
                <td colSpan={2} className="p-2 border border-slate-300 text-center text-slate-900">
                  เฉลี่ยรวมทุกด้าน
                </td>
                <td className="p-2 border border-slate-300 text-center text-slate-900 font-black">
                  {analysis.overallMean.toFixed(2)}
                </td>
                <td className="p-2 border border-slate-300 text-center text-slate-900">
                  {analysis.overallSD.toFixed(2)}
                </td>
                <td className="p-2 border border-slate-300 text-center text-emerald-800 font-bold">
                  {analysis.overallInterpretation}
                </td>
              </tr>
            </tbody>
          </table>

          <p className="text-[11px] text-slate-500 italic mt-1">
            * เกณฑ์การแปลผล: 4.51–5.00 มากที่สุด, 3.51–4.50 มาก, 2.51–3.50 ปานกลาง, 1.51–2.50 น้อย, 1.00–1.50 น้อยที่สุด
          </p>
        </div>

        {/* Section 3: Qualitative Feedback */}
        {suggestions.length > 0 && (
          <div className="space-y-2 text-xs">
            <h3 className="font-bold text-slate-900 border-l-4 border-slate-900 pl-2 text-xs sm:text-sm">
              ตอนที่ 3: สรุปข้อเสนอแนะเพื่อการพัฒนาและปรับปรุง
            </h3>
            <ul className="list-disc list-inside space-y-1 text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 print:bg-transparent">
              {suggestions.slice(0, 5).map((s, idx) => (
                <li key={idx} className="leading-relaxed">
                  "{s.suggestions}" <span className="text-slate-400">({ROLE_LABELS[s.role]})</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Section 4: Sign-off & Approvals */}
        <div className="grid grid-cols-2 gap-8 pt-8 text-xs text-center">
          <div className="space-y-8">
            <p>ลงชื่อ.............................................................. ผู้รายงาน</p>
            <div>
              <p className="font-semibold">({activeProject.responsiblePerson})</p>
              <p className="text-slate-500">ตำแหน่ง ผู้รับผิดชอบโครงการ</p>
              <p className="text-slate-400 text-[10px]">วันที่ {new Date().toLocaleDateString('th-TH')}</p>
            </div>
          </div>

          <div className="space-y-8">
            <p>ลงชื่อ.............................................................. ผู้รับรองรายงาน</p>
            <div>
              <p className="font-semibold">(นายอดิศักดิ์ มิตรภาพ)</p>
              <p className="text-slate-500">ผู้อำนวยการ{settings.schoolName || 'โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105'}</p>
              <p className="text-slate-400 text-[10px]">วันที่ {new Date().toLocaleDateString('th-TH')}</p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};


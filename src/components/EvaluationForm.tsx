import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { EvaluationResponse, Project, SchoolSettings, UserRole } from '../types';
import { ROLE_LABELS } from '../utils/statistics';
import { SchoolLogo } from './SchoolLogo';
import { 
  Building2, 
  Star, 
  CheckCircle, 
  Send, 
  Sparkles, 
  User, 
  GraduationCap, 
  HeartHandshake, 
  ShieldCheck, 
  MessageSquare,
  AlertCircle,
  RotateCcw,
  Printer
} from 'lucide-react';

interface EvaluationFormProps {
  projects: Project[];
  settings: SchoolSettings;
  onSubmitResponse: (response: EvaluationResponse) => Promise<boolean>;
}

export const EvaluationForm: React.FC<EvaluationFormProps> = ({
  projects,
  settings,
  onSubmitResponse,
}) => {
  const openProjects = projects.filter(p => p.isOpen);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    openProjects[0]?.id || projects[0]?.id || ''
  );

  const currentProject = projects.find(p => p.id === selectedProjectId) || projects[0];

  const [role, setRole] = useState<UserRole>('student');
  const [respondentName, setRespondentName] = useState<string>('');
  const [gradeLevel, setGradeLevel] = useState<string>('');
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [suggestions, setSuggestions] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [lastSubmittedData, setLastSubmittedData] = useState<EvaluationResponse | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Group questions by category
  const categories = currentProject?.categories || Array.from(new Set(currentProject?.questions.map(q => q.category) || []));

  // Progress computation
  const totalQuestions = currentProject?.questions.length || 0;
  const answeredCount = Object.keys(ratings).filter(k => ratings[k] > 0).length;
  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  // Average score preview
  const ratingValues = Object.values(ratings) as number[];
  const currentAvg = ratingValues.length > 0 
    ? (ratingValues.reduce((a: number, b: number) => a + b, 0) / ratingValues.length).toFixed(2)
    : '0.00';

  const handleRatingChange = (questionId: string, score: number) => {
    setRatings(prev => ({
      ...prev,
      [questionId]: score,
    }));
    setValidationError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProject) return;

    // Validate all required questions
    const unanswered = currentProject.questions.filter(q => q.required && !ratings[q.id]);
    if (unanswered.length > 0) {
      setValidationError(`กรุณาตอบแบบประเมินให้ครบทุกข้อ (ยังขาดอีก ${unanswered.length} ข้อ)`);
      // scroll to first missing
      return;
    }

    setIsSubmitting(true);
    const newResponse: EvaluationResponse = {
      id: `resp-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      projectId: currentProject.id,
      submittedAt: new Date().toISOString(),
      role,
      respondentName: respondentName.trim() || undefined,
      gradeLevel: gradeLevel.trim() || undefined,
      ratings,
      suggestions: suggestions.trim() || undefined,
    };

    try {
      await onSubmitResponse(newResponse);
      setLastSubmittedData(newResponse);
      setIsSuccess(true);

      // Trigger Confetti with Pink & Sky Blue!
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#ec4899', '#0ea5e9', '#f472b6', '#38bdf8', '#fbbf24'],
        });
      } catch (err) {
        // ignore if not supported
      }
    } catch (error) {
      setValidationError('เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setRatings({});
    setSuggestions('');
    setRespondentName('');
    setGradeLevel('');
    setIsSuccess(false);
    setLastSubmittedData(null);
    setValidationError(null);
  };

  // SUCCESS CONFIRMATION SCREEN
  if (isSuccess && lastSubmittedData) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-md text-center space-y-5">
          <div className="flex justify-center">
            <SchoolLogo size="lg" />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>บันทึกผลการประเมินสำเร็จแล้ว</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800">
              ขอขอบพระคุณสำหรับความคิดเห็น
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105 จะนำข้อมูลไปใช้พัฒนาโครงการและกิจกรรมทางการศึกษาต่อไป
            </p>
          </div>

          {/* Receipt Card */}
          <div className="bg-slate-50 rounded-xl p-4 sm:p-5 border border-slate-200 text-left space-y-2.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 font-medium text-slate-500">
              <span>โครงการที่ประเมิน</span>
              <span className="font-bold text-slate-800 text-right max-w-xs truncate">{currentProject?.title}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">กลุ่มผู้ประเมิน</span>
              <span className="font-semibold text-pink-600">{ROLE_LABELS[lastSubmittedData.role]}</span>
            </div>
            {lastSubmittedData.respondentName && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500">ชื่อผู้ประเมิน</span>
                <span className="font-medium text-slate-800">{lastSubmittedData.respondentName}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-slate-500">คะแนนเฉลี่ยที่ให้</span>
              <span className="font-bold text-sky-600 text-base">
                {currentAvg} / 5.00 คะแนน
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-[11px] text-slate-400">
              <span>รหัสอ้างอิง: {lastSubmittedData.id}</span>
              <span>{new Date(lastSubmittedData.submittedAt).toLocaleString('th-TH')}</span>
            </div>
          </div>

          <div className="pt-2">
            <button
              id="btn-eval-another"
              onClick={handleResetForm}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-gradient-to-r from-pink-600 to-sky-600 hover:from-pink-700 hover:to-sky-700 text-white shadow-xs transition-transform active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>ทำแบบประเมินอีกครั้ง</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      {/* School Card Header with School Logo & Pink-Sky Blue Theme */}
      <div className="bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a] rounded-2xl p-5 sm:p-7 text-white border border-slate-800 shadow-md relative overflow-hidden">
        {/* Glow ambient background */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-pink-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-sky-500/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-white/10 rounded-2xl border border-pink-500/30 shadow-inner flex-shrink-0">
              <SchoolLogo size="lg" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-pink-500/20 text-pink-300 border border-pink-500/30">
                  <Sparkles className="w-3 h-3 text-pink-400" />
                  <span>สีประจำโรงเรียน: ชมพู - ฟ้า</span>
                </span>
                <span className="text-xs text-sky-300 font-medium hidden sm:inline">
                  {settings.district} {settings.province}
                </span>
              </div>

              <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-white">
                {settings.schoolName}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                แบบประเมินความพึงพอใจโครงการออนไลน์ เพื่อนำผลการประเมินไปใช้ในการพัฒนาคุณภาพการจัดการศึกษา
              </p>
            </div>
          </div>
        </div>

        {/* Project Selector inside banner */}
        <div className="mt-5 pt-4 border-t border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
          <div className="w-full sm:max-w-md">
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              เลือกโครงการที่ต้องการประเมิน:
            </label>
            <select
              id="select-active-project"
              value={selectedProjectId}
              onChange={e => {
                setSelectedProjectId(e.target.value);
                setRatings({});
              }}
              className="w-full bg-slate-800/90 border border-slate-700 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              {projects.map(p => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                  [{p.code}] {p.title} {p.isOpen ? '(เปิดรับ)' : '(ปิดแล้ว)'}
                </option>
              ))}
            </select>
          </div>

          {currentProject && (
            <div className="text-right text-xs">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-bold ${
                currentProject.isOpen ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300'
              }`}>
                {currentProject.isOpen ? '● เปิดรับการประเมิน' : '● ปิดรับการประเมิน'}
              </span>
              <p className="text-slate-400 text-[11px] mt-1">ปีการศึกษา {currentProject.academicYear}</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Assessment Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Step 1: Respondent Role & Profile */}
        <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
            <div className="w-7 h-7 rounded-lg bg-pink-50 text-pink-600 font-bold flex items-center justify-center text-sm border border-pink-200">
              1
            </div>
            <h3 className="font-bold text-slate-800 text-sm sm:text-base">
              ข้อมูลทั่วไปของผู้ตอบแบบประเมิน
            </h3>
          </div>

          {/* Role selector buttons */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              สถานะของผู้ประเมิน <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { id: 'student' as UserRole, label: 'นักเรียน', icon: GraduationCap, activeBg: 'border-pink-500 bg-pink-50 text-pink-900 ring-2 ring-pink-500/20' },
                { id: 'teacher' as UserRole, label: 'ครูและบุคลากร', icon: User, activeBg: 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-500/20' },
                { id: 'parent' as UserRole, label: 'ผู้ปกครอง', icon: HeartHandshake, activeBg: 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20' },
                { id: 'board' as UserRole, label: 'กก.สถานศึกษา/ชุมชน', icon: ShieldCheck, activeBg: 'border-purple-500 bg-purple-50 text-purple-900 ring-2 ring-purple-500/20' },
              ].map(item => {
                const Icon = item.icon;
                const isSelected = role === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                      isSelected
                        ? `${item.activeBg} font-bold shadow-xs`
                        : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100 text-slate-700 font-medium'
                    }`}
                  >
                    <Icon className="w-5 h-5 mb-1 text-slate-600" />
                    <span className="text-xs">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Name & Grade / Class */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                ชื่อ-นามสกุล (ไม่บังคับ / ระบุหรือไม่ก็ได้):
              </label>
              <input
                type="text"
                value={respondentName}
                onChange={e => setRespondentName(e.target.value)}
                placeholder="เช่น ด.ช.สมชาย ใจดี หรือ ผู้ปกครองน้องพลอย"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                ระดับชั้น / สายชั้น / หน่วยงาน:
              </label>
              <input
                type="text"
                value={gradeLevel}
                onChange={e => setGradeLevel(e.target.value)}
                placeholder="เช่น ชั้น ป.5/1 หรือ ครูประจำชั้น"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>
        </div>

        {/* Step 2: Rating Questions */}
        <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 font-bold flex items-center justify-center text-sm border border-sky-200">
                2
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                  แบบประเมินระดับความพึงพอใจ
                </h3>
                <p className="text-xs text-slate-500">
                  เกณฑ์คะแนน: 5 = มากที่สุด, 4 = มาก, 3 = ปานกลาง, 2 = น้อย, 1 = น้อยที่สุด
                </p>
              </div>
            </div>

            {/* Progress indicator */}
            <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200 text-xs font-bold text-slate-700 self-start sm:self-auto">
              <span>ตอบแล้ว {answeredCount}/{totalQuestions} ข้อ</span>
              <span className="text-pink-600 font-bold">({progressPercent}%)</span>
            </div>
          </div>

          {/* Rating Scale Legend */}
          <div className="grid grid-cols-5 gap-1 text-[11px] text-center font-semibold bg-slate-50 p-2 rounded-lg text-slate-600">
            <div className="text-rose-600 font-bold">1: น้อยที่สุด</div>
            <div className="text-orange-600 font-bold">2: น้อย</div>
            <div className="text-amber-600 font-bold">3: ปานกลาง</div>
            <div className="text-sky-600 font-bold">4: มาก</div>
            <div className="text-pink-600 font-bold">5: มากที่สุด</div>
          </div>

          {/* Questions Grouped by Category */}
          <div className="space-y-5">
            {categories.map((cat, catIdx) => {
              const catQuestions = currentProject?.questions.filter(q => q.category === cat) || [];
              if (catQuestions.length === 0) return null;

              return (
                <div key={catIdx} className="space-y-2.5">
                  <div className="bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm px-3.5 py-2 rounded-lg border-l-4 border-pink-500 flex items-center justify-between">
                    <span>{cat}</span>
                    <span className="text-[11px] text-slate-500 font-medium">({catQuestions.length} ข้อ)</span>
                  </div>

                  <div className="space-y-2.5">
                    {catQuestions.map((q, qIndex) => {
                      const selectedScore = ratings[q.id] || 0;
                      return (
                        <div
                          key={q.id}
                          className={`p-3.5 rounded-lg border transition-all ${
                            selectedScore > 0
                              ? 'bg-white border-slate-300 shadow-2xs'
                              : 'bg-slate-50/40 border-slate-200/80 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                            <div className="space-y-0.5 max-w-xl">
                              <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
                                <span className="text-pink-600 font-bold mr-1.5">{qIndex + 1}.</span>
                                {q.text}
                                {q.required && <span className="text-rose-500 ml-1">*</span>}
                              </p>
                            </div>

                            {/* 1-5 Star Button Group */}
                            <div className="flex items-center space-x-1.5 self-center md:self-auto">
                              {[1, 2, 3, 4, 5].map(score => {
                                const isScoreActive = selectedScore >= score;
                                const isExactScore = selectedScore === score;
                                return (
                                  <button
                                    key={score}
                                    type="button"
                                    onClick={() => handleRatingChange(q.id, score)}
                                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex flex-col items-center justify-center font-bold text-xs transition-all active:scale-90 ${
                                      isExactScore
                                        ? 'bg-pink-600 text-white ring-2 ring-pink-400 shadow-xs scale-105'
                                        : isScoreActive
                                        ? 'bg-pink-50 text-pink-800 border border-pink-200'
                                        : 'bg-slate-100 hover:bg-slate-200 text-slate-500'
                                    }`}
                                  >
                                    <Star className={`w-3.5 h-3.5 ${isScoreActive ? 'fill-current text-pink-500' : 'text-slate-400'}`} />
                                    <span className="text-[10px] mt-0.5">{score}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 3: Qualitative Feedback & Suggestions */}
        <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
            <div className="w-7 h-7 rounded-lg bg-pink-50 text-pink-600 font-bold flex items-center justify-center text-sm border border-pink-200">
              3
            </div>
            <h3 className="font-bold text-slate-800 text-sm sm:text-base">
              ข้อเสนอแนะเพิ่มเติมเพื่อการปรับปรุงและพัฒนา
            </h3>
          </div>

          <textarea
            rows={3}
            value={suggestions}
            onChange={e => setSuggestions(e.target.value)}
            placeholder="โปรดระบุความคิดเห็นหรือข้อเสนอแนะเพิ่มเติมที่เป็นประโยชน์ต่อการจัดกิจกรรมในครั้งต่อไป..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>

        {/* Validation Error Message */}
        {validationError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-xs sm:text-sm flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Submit Action Bar */}
        <div className="sticky bottom-4 z-30 bg-white/95 backdrop-blur-md p-4 rounded-xl border border-slate-200 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-3 text-xs sm:text-sm">
            <div className="text-slate-600">
              คะแนนเฉลี่ยที่ท่านให้: <strong className="text-pink-600 font-bold text-base">{currentAvg}</strong> / 5.00
            </div>
            <span className="text-slate-300">|</span>
            <div className="text-slate-500 text-xs">
              ตอบแล้ว {answeredCount}/{totalQuestions} ข้อ
            </div>
          </div>

          <button
            id="btn-submit-evaluation"
            type="submit"
            disabled={isSubmitting || !currentProject?.isOpen}
            className={`w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-2.5 rounded-lg text-xs sm:text-sm font-bold shadow-xs transition-all active:scale-95 ${
              !currentProject?.isOpen
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                : isSubmitting
                ? 'bg-pink-700 text-white opacity-80 cursor-wait'
                : 'bg-gradient-to-r from-pink-600 to-sky-600 hover:from-pink-700 hover:to-sky-700 text-white'
            }`}
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>กำลังบันทึกข้อมูล...</span>
              </>
            ) : !currentProject?.isOpen ? (
              <span>โครงการปิดรับแบบประเมินแล้ว</span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>ส่งแบบประเมินความพึงพอใจ</span>
              </>
            )}
          </button>
        </div>

      </form>

    </div>
  );
};

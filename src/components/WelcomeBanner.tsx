import React, { useState, useEffect } from 'react';
import { SchoolSettings, SystemUser } from '../types';
import { SchoolLogo } from './SchoolLogo';
import { 
  Clock, 
  Calendar, 
  Sparkles, 
  ClipboardCheck, 
  BarChart3, 
  ShieldCheck, 
  Printer, 
  ArrowRight,
  UserCheck,
  Lock
} from 'lucide-react';

interface WelcomeBannerProps {
  settings: SchoolSettings;
  currentUser: SystemUser | null;
  totalResponsesCount: number;
  totalProjectsCount: number;
  onNavigate: (tab: 'evaluate' | 'dashboard' | 'projects' | 'sheets' | 'print' | 'settings' | 'login') => void;
  onOpenLoginModal?: () => void;
}

export const WelcomeBanner: React.FC<WelcomeBannerProps> = ({
  settings,
  currentUser,
  totalResponsesCount,
  totalProjectsCount,
  onNavigate,
  onOpenLoginModal,
}) => {
  const [currentDateTime, setCurrentDateTime] = useState<Date>(new Date());

  // Real-time Clock interval (updates every second)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Format Date in Thai: e.g. วันอังคารที่ 25 สิงหาคม พ.ศ. 2569
  const thaiDays = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];
  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  const dayName = thaiDays[currentDateTime.getDay()];
  const dateNum = currentDateTime.getDate();
  const monthName = thaiMonths[currentDateTime.getMonth()];
  const buddhistYear = currentDateTime.getFullYear() + 543;

  const thaiDateString = `${dayName}ที่ ${dateNum} ${monthName} พ.ศ. ${buddhistYear}`;

  // Time in format: 14:05:09
  const hours = String(currentDateTime.getHours()).padStart(2, '0');
  const minutes = String(currentDateTime.getMinutes()).padStart(2, '0');
  const seconds = String(currentDateTime.getSeconds()).padStart(2, '0');
  const timeString = `${hours}:${minutes}:${seconds}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden relative">
      {/* Decorative Top Accent Bar in School Colors (Pink & Sky Blue) */}
      <div className="h-1.5 w-full bg-gradient-to-r from-pink-500 via-sky-500 to-pink-500" />

      {/* Main Content Area */}
      <div className="p-4 sm:p-6 lg:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Left Column: School Emblem, Greeting & School Info (7 Cols) */}
          <div className="lg:col-span-7 space-y-3.5">
            
            {/* Top Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-pink-50 text-pink-700 border border-pink-200">
                <Sparkles className="w-3.5 h-3.5 text-pink-500" />
                <span>ยินดีต้อนรับสู่ระบบประเมินโครงการ</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200">
                <span>สีประจำโรงเรียน: ชมพู - ฟ้า</span>
              </span>
            </div>

            {/* School Title & Logo */}
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="p-1.5 bg-slate-50 rounded-xl border border-slate-200 shadow-inner flex-shrink-0">
                <SchoolLogo size="md" />
              </div>
              <div>
                <h1 className="text-lg sm:text-2xl font-bold text-slate-800 tracking-tight leading-snug">
                  {settings.schoolName || 'โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  {settings.affiliation || 'สพป.กาญจนบุรี เขต 2'} • {settings.district} {settings.province}
                </p>
              </div>
            </div>

            {/* Subtext description */}
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
              ระบบสารสนเทศวิเคราะห์ผลการประเมินความพึงพอใจโครงการและกิจกรรมทางการศึกษา รองรับการเก็บรวบรวมข้อมูลผ่านระบบออนไลน์ เชื่อมต่อ Google Sheets และพิมพ์รายงานสรุปผลตามระเบียบราชการ
            </p>

            {/* Quick Action Navigation Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                id="welcome-btn-eval"
                onClick={() => onNavigate('evaluate')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-gradient-to-r from-pink-600 to-sky-600 hover:from-pink-700 hover:to-sky-700 text-white shadow-xs transition-transform active:scale-95"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>ทำแบบประเมินออนไลน์</span>
              </button>

              <button
                id="welcome-btn-login"
                onClick={() => onNavigate('login')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-all active:scale-95 ${
                  currentUser
                    ? 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white border-transparent shadow-xs'
                }`}
              >
                {currentUser ? (
                  <>
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    <span>โปรไฟล์แอดมิน ({currentUser.name})</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>เข้าสู่ระบบสำหรับแอดมิน</span>
                  </>
                )}
              </button>

              <button
                id="welcome-btn-print"
                onClick={() => onNavigate('print')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
              >
                <Printer className="w-4 h-4 text-slate-500" />
                <span>พิมพ์รายงาน (A4)</span>
              </button>
            </div>

          </div>

          {/* Right Column: Real-time Date & Time Card (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            
            {/* Clock Card with High-Density Polish */}
            <div className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] rounded-xl p-4 sm:p-5 text-white border border-slate-800 shadow-md relative overflow-hidden">
              
              {/* Subtle ambient light glows */}
              <div className="absolute top-0 right-0 w-28 h-28 bg-pink-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-28 h-28 bg-sky-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 space-y-3">
                
                {/* Header: Live Indicator & Thai Date */}
                <div className="flex items-center justify-between border-b border-slate-700/80 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-pink-500"></span>
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-pink-400">
                      เวลาปัจจุบัน (Real-Time)
                    </span>
                  </div>

                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                    GMT+7 (BKK)
                  </span>
                </div>

                {/* Digital Clock Display */}
                <div className="flex items-baseline justify-center sm:justify-start gap-1 py-1 font-mono">
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white drop-shadow-sm">
                    {hours}
                  </div>
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-pink-400 animate-pulse">
                    :
                  </div>
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white drop-shadow-sm">
                    {minutes}
                  </div>
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-sky-400 animate-pulse">
                    :
                  </div>
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-sky-400 drop-shadow-sm">
                    {seconds}
                  </div>
                  <span className="text-xs font-sans font-bold text-slate-400 ml-1.5">
                    น.
                  </span>
                </div>

                {/* Thai Calendar Date String */}
                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200 bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/60 font-medium">
                  <Calendar className="w-4 h-4 text-sky-400 flex-shrink-0" />
                  <span className="truncate">{thaiDateString}</span>
                </div>

                {/* Bottom Quick Metrics Bar */}
                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div className="bg-slate-800/40 px-2.5 py-1.5 rounded-lg border border-slate-700/40">
                    <span className="text-slate-400 block text-[10px]">โครงการในระบบ</span>
                    <strong className="text-slate-100 text-xs font-bold">{totalProjectsCount} โครงการ</strong>
                  </div>
                  <div className="bg-slate-800/40 px-2.5 py-1.5 rounded-lg border border-slate-700/40">
                    <span className="text-slate-400 block text-[10px]">จำนวนผู้ตอบทั้งหมด</span>
                    <strong className="text-pink-400 text-xs font-bold">{totalResponsesCount.toLocaleString()} รายการ</strong>
                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

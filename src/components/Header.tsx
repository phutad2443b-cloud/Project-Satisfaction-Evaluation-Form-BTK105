import React, { useState } from 'react';
import { SchoolSettings, SystemUser } from '../types';
import { SchoolLogo } from './SchoolLogo';
import { 
  BarChart3, 
  ClipboardCheck, 
  FolderKanban, 
  FileSpreadsheet, 
  Settings, 
  Printer, 
  Lock, 
  LogOut,
  Menu,
  X,
  Download,
  Building2,
  ExternalLink,
  Sparkles
} from 'lucide-react';

interface HeaderProps {
  settings: SchoolSettings;
  activeTab: 'evaluate' | 'dashboard' | 'projects' | 'sheets' | 'print' | 'settings' | 'login';
  setActiveTab: (tab: 'evaluate' | 'dashboard' | 'projects' | 'sheets' | 'print' | 'settings' | 'login') => void;
  currentUser: SystemUser | null;
  onLoginClick: () => void;
  onLogout: () => void;
  totalResponsesCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  activeTab,
  setActiveTab,
  currentUser,
  onLoginClick,
  onLogout,
  totalResponsesCount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return { title: 'ยินดีต้อนรับ & Dashboard วิเคราะห์ผลการประเมิน', sub: 'สถิติคะแนนเฉลี่ย (x̄), S.D., การเปรียบเทียบกลุ่มผู้มีส่วนได้ส่วนเสีย และแนวโน้มรายเวลา' };
      case 'evaluate':
        return { title: 'แบบประเมินความพึงพอใจโครงการออนไลน์', sub: 'กรอกแบบประเมินระดับความพึงพอใจ 5 ระดับ พร้อมคำนวณผลและจัดเก็บทันที' };
      case 'projects':
        return { title: 'จัดการโครงการและชุดคำถาม (Project & Question Bank)', sub: 'เปิด-ปิดรับแบบประเมิน ปรับแต่งรายการคำถาม 4 ด้าน และกำหนดเป้าหมาย' };
      case 'sheets':
        return { title: 'เชื่อมต่อฐานข้อมูล Google Sheets & Apps Script', sub: 'ซิงค์ข้อมูล Real-time ส่งออกข้อมูลดิบ และติดตั้ง Webhook อัตโนมัติ' };
      case 'print':
        return { title: 'พิมพ์รายงานทางการตามแบบฟอร์ม A4 (Official Print Report)', sub: 'จัดหน้าเอกสารพร้อมตารางสถิติ ร้อยละความพึงพอใจ และช่องลงนามผู้บริหาร' };
      case 'settings':
        return { title: 'ตั้งค่าระบบ & สิทธิ์การใช้งาน (Admin Settings & RBAC)', sub: 'เปลี่ยนรหัสผ่านแอดมิน ปรับแต่งตราสัญลักษณ์ และจัดการสิทธิ์ผู้ใช้งาน' };
      case 'login':
        return { title: 'เข้าสู่ระบบสำหรับแอดมิน & ครูผู้รับผิดชอบ', sub: 'ยืนยันตัวตนเพื่อเข้าถึงสิทธิ์การจัดการโครงการ การตั้งค่า และฐานข้อมูลสถานศึกษา' };
    }
  };

  const currentMeta = getTabTitle();

  const handleMobileNav = (tab: HeaderProps['activeTab']) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="h-14 sm:h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 shrink-0 sticky top-0 z-30 shadow-2xs">
        {/* Left: Mobile Menu Toggle & Breadcrumbs / View Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 md:hidden flex-shrink-0"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* School mini logo badge on top left */}
          <div className="hidden sm:flex md:hidden items-center gap-2 pr-2 border-r border-slate-200">
            <SchoolLogo size="xs" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold text-slate-800 truncate leading-tight">
                {currentMeta.title}
              </h1>
              <span className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-pink-50 text-pink-700 border border-pink-200">
                ชมพู-ฟ้า
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate hidden sm:block">
              {currentMeta.sub}
            </p>
          </div>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          {activeTab !== 'evaluate' && (
            <button
              onClick={() => setActiveTab('evaluate')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-pink-700 bg-pink-50 hover:bg-pink-100 border border-pink-200 rounded-lg transition-colors"
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-pink-600" />
              <span>เปิดแบบประเมิน</span>
            </button>
          )}

          {activeTab !== 'print' && (
            <button
              onClick={() => setActiveTab('print')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-gradient-to-r from-sky-600 to-pink-600 hover:from-sky-700 hover:to-pink-700 text-white rounded-lg shadow-xs transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">พิมพ์รายงาน (A4)</span>
              <span className="xs:hidden">พิมพ์</span>
            </button>
          )}

          {/* Quick User Info on desktop topbar if logged in */}
          {currentUser && (
            <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-slate-600 font-medium">{currentUser.name}</span>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-slate-900/60 backdrop-blur-xs flex">
          <div className="w-72 bg-[#0f172a] text-slate-300 h-full flex flex-col p-4 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-1 bg-white/10 rounded-lg border border-pink-500/30">
                  <SchoolLogo size="xs" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-xs">{settings.schoolName}</h2>
                  <p className="text-[10px] text-pink-400 font-medium">สีประจำโรงเรียน: ชมพู - ฟ้า</p>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto text-xs">
              {[
                { id: 'dashboard', label: 'หน้าแรก & Dashboard', icon: BarChart3 },
                { id: 'evaluate', label: 'ทำแบบประเมินออนไลน์', icon: ClipboardCheck },
                { id: 'projects', label: 'จัดการโครงการ & ข้อคำถาม', icon: FolderKanban },
                { id: 'sheets', label: 'เชื่อมต่อ Google Sheets', icon: FileSpreadsheet },
                { id: 'print', label: 'พิมพ์รายงานทางการ (A4)', icon: Printer },
                { id: 'settings', label: 'ตั้งค่าระบบ & สิทธิ์', icon: Settings },
                { id: 'login', label: currentUser ? 'โปรไฟล์ผู้ดูแลระบบ' : 'เข้าสู่ระบบแอดมิน', icon: Lock },
              ].map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleMobileNav(item.id as any)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-colors ${
                      isActive 
                        ? 'bg-gradient-to-r from-pink-600 to-sky-600 text-white font-semibold shadow-xs' 
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-slate-800">
              {currentUser ? (
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="text-white font-semibold">{currentUser.name}</p>
                    <p className="text-[10px] text-pink-400">{currentUser.role === 'admin' ? 'แอดมินสูงสุด' : 'ครูผู้รับผิดชอบ'}</p>
                  </div>
                  <button
                    onClick={() => {
                      onLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="p-2 text-rose-300 hover:bg-slate-800 rounded-md"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    onLoginClick();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 bg-gradient-to-r from-pink-500 to-sky-500 text-white font-bold text-xs rounded-lg text-center shadow-xs"
                >
                  เข้าสู่ระบบแอดมิน
                </button>
              )}
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)}></div>
        </div>
      )}
    </>
  );
};

import React from 'react';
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
  Building2,
  Users,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  settings: SchoolSettings;
  activeTab: 'evaluate' | 'dashboard' | 'projects' | 'sheets' | 'print' | 'settings' | 'login';
  setActiveTab: (tab: 'evaluate' | 'dashboard' | 'projects' | 'sheets' | 'print' | 'settings' | 'login') => void;
  currentUser: SystemUser | null;
  onLoginClick: () => void;
  onLogout: () => void;
  totalResponsesCount: number;
}

interface NavItem {
  id: 'evaluate' | 'dashboard' | 'projects' | 'sheets' | 'print' | 'settings' | 'login';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  subBadge?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  settings,
  activeTab,
  setActiveTab,
  currentUser,
  onLoginClick,
  onLogout,
  totalResponsesCount,
}) => {
  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'หน้าแรก & Dashboard', icon: BarChart3, badge: 'ยินดีต้อนรับ' },
    { id: 'evaluate', label: 'ทำแบบประเมินออนไลน์', icon: ClipboardCheck },
    { id: 'projects', label: 'จัดการโครงการ & ข้อคำถาม', icon: FolderKanban },
    { id: 'sheets', label: 'เชื่อมต่อ Google Sheets', icon: FileSpreadsheet, subBadge: 'Sync' },
    { id: 'print', label: 'พิมพ์รายงานทางการ (A4)', icon: Printer },
    { id: 'settings', label: 'ตั้งค่าระบบ & เกณฑ์', icon: Settings },
    { id: 'login', label: currentUser ? 'โปรไฟล์ผู้ดูแลระบบ' : 'เข้าสู่ระบบแอดมิน', icon: Lock, subBadge: currentUser ? 'Active' : 'Login' },
  ];

  return (
    <aside className="w-64 bg-[#0f172a] text-slate-300 flex flex-col shrink-0 border-r border-slate-800 select-none">
      {/* Brand Header with School Logo and Pink-Sky Blue Theme */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/90 relative overflow-hidden">
        {/* Subtle decorative pink & sky ambient glow */}
        <div className="absolute -top-6 -right-6 w-24 h-24 bg-pink-500/10 rounded-full blur-xl pointer-events-none"></div>
        <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-sky-500/10 rounded-full blur-xl pointer-events-none"></div>

        <div className="flex items-center gap-3 relative z-10">
          <div className="flex-shrink-0 p-1 bg-white/10 rounded-xl border border-pink-500/30 shadow-inner">
            <SchoolLogo size="sm" />
          </div>
          <div className="leading-tight min-w-0">
            <h1 className="text-white font-bold text-xs sm:text-[13px] truncate tracking-tight">
              {settings.schoolName || 'รร.บ้านตลาดเขตฯ 105'}
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[10px] text-pink-400 font-semibold truncate">ชมพู</span>
              <span className="text-[10px] text-slate-500">•</span>
              <span className="text-[10px] text-sky-400 font-semibold truncate">ฟ้า</span>
              <span className="text-[9px] px-1 py-0.2 bg-slate-800 text-slate-400 rounded border border-slate-700">สพป.กจ.2</span>
            </div>
          </div>
        </div>
        
        {/* District & live stats pill */}
        <div className="mt-3 flex items-center justify-between text-[10px] bg-slate-800/80 px-2.5 py-1.5 rounded-lg border border-slate-700/80">
          <span className="text-slate-400 truncate">ระบบประเมินโครงการ</span>
          <span className="text-pink-400 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse"></span>
            {totalResponsesCount.toLocaleString()} ตอบแล้ว
          </span>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 p-3 space-y-1 text-xs font-medium overflow-y-auto">
        <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
          <span>เมนูหลัก (Navigation)</span>
          <span className="text-[9px] text-pink-400 font-normal">สีชมพู-ฟ้า</span>
        </div>

        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`sidebar-tab-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all text-left ${
                isActive
                  ? 'bg-gradient-to-r from-pink-600 to-sky-600 text-white font-semibold shadow-md shadow-pink-500/10'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                  isActive ? 'bg-white/20 text-white' : 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
                }`}>
                  {item.badge}
                </span>
              )}
              {item.subBadge && !isActive && (
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                  {item.subBadge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer User Profile */}
      <div className="p-3.5 border-t border-slate-800 bg-slate-900/80">
        {currentUser ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-sky-500 text-white font-bold flex items-center justify-center text-xs flex-shrink-0 shadow-xs">
                {currentUser.name.charAt(0)}
              </div>
              <div className="min-w-0 text-left">
                <p className="text-white text-xs font-semibold truncate leading-tight">
                  {currentUser.name}
                </p>
                <p className="text-[10px] text-pink-300 truncate">
                  {currentUser.role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'ครูผู้รับผิดชอบ'}
                </p>
              </div>
            </div>
            <button
              id="sidebar-btn-logout"
              onClick={onLogout}
              title="ออกจากระบบ"
              className="p-1.5 text-slate-400 hover:text-rose-300 hover:bg-slate-800 rounded-md transition-colors ml-1"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            id="sidebar-btn-login"
            onClick={onLoginClick}
            className="w-full flex items-center justify-center gap-2 py-2 bg-gradient-to-r from-pink-500 to-sky-500 hover:from-pink-400 hover:to-sky-400 text-white text-xs font-bold rounded-lg transition-all shadow-xs"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>เข้าสู่ระบบแอดมิน</span>
          </button>
        )}
      </div>
    </aside>
  );
};

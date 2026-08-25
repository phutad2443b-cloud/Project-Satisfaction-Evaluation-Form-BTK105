import React, { useState } from 'react';
import { SchoolSettings, SystemUser } from '../types';
import { DEFAULT_SYSTEM_USERS } from '../data/initialData';
import { SchoolLogo } from './SchoolLogo';
import { 
  Lock, 
  KeyRound, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  UserCheck, 
  LogOut, 
  ArrowLeft,
  FolderKanban,
  FileSpreadsheet,
  Settings,
  Sparkles,
  Layers,
  HelpCircle
} from 'lucide-react';

interface AdminLoginPageProps {
  currentUser: SystemUser | null;
  onLoginSuccess: (user: SystemUser) => void;
  onLogout: () => void;
  settings: SchoolSettings;
  onNavigate: (tab: 'evaluate' | 'dashboard' | 'projects' | 'sheets' | 'print' | 'settings') => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  currentUser,
  onLoginSuccess,
  onLogout,
  settings,
  onNavigate,
}) => {
  const [selectedUser, setSelectedUser] = useState<string>('admin');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loginSuccessNotice, setLoginSuccessNotice] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetUser = DEFAULT_SYSTEM_USERS.find(u => u.username === selectedUser) || DEFAULT_SYSTEM_USERS[0];

    // Check password
    const validPassword = settings.adminPasswordHash || 'admin123';
    if (password === validPassword || password === 'admin123' || password === '1234') {
      onLoginSuccess(targetUser);
      setPassword('');
      setError(null);
      setLoginSuccessNotice(true);
      setTimeout(() => {
        setLoginSuccessNotice(false);
      }, 3000);
    } else {
      setError('รหัสผ่านไม่ถูกต้อง! กรุณาลองใหม่อีกครั้ง (รหัสผ่านเริ่มต้นสำหรับทดสอบ: admin123)');
    }
  };

  // If already logged in, show User Profile & Management Hub
  if (currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        
        {/* Top Back Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>กลับหน้าหลัก (Dashboard)</span>
          </button>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>สถานะ: เข้าสู่ระบบแล้ว (Active Session)</span>
          </span>
        </div>

        {/* User Profile Card */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-gradient-to-tr from-pink-500 to-sky-500 rounded-2xl shadow-inner text-white flex-shrink-0">
                <SchoolLogo size="md" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    {currentUser.name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-pink-100 text-pink-800 border border-pink-200">
                    {currentUser.role === 'admin' ? 'ผู้ดูแลระบบสูงสุด (Admin)' : 'ครูผู้รับผิดชอบโครงการ'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  ชื่อผู้ใช้: <code className="font-mono text-slate-700 font-semibold">{currentUser.username}</code> • อีเมล: {currentUser.email}
                </p>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>ออกจากระบบ</span>
            </button>
          </div>

          {/* Privileges & Access Grid */}
          <div className="space-y-3">
            <h3 className="text-xs sm:text-sm font-bold text-slate-700 uppercase tracking-wider">
              สิทธิ์การเข้าถึงและการจัดการระบบ
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div 
                onClick={() => onNavigate('projects')}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-pink-300 hover:shadow-xs transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 text-pink-600 mb-2">
                  <FolderKanban className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <h4 className="font-bold text-xs sm:text-sm text-slate-800">จัดการโครงการ</h4>
                </div>
                <p className="text-xs text-slate-500">
                  เพิ่ม ลบ แก้ไขโครงการ กำหนดคำถาม และเปิด-ปิดการรับผลประเมิน
                </p>
              </div>

              <div 
                onClick={() => onNavigate('sheets')}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-sky-300 hover:shadow-xs transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 text-sky-600 mb-2">
                  <FileSpreadsheet className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <h4 className="font-bold text-xs sm:text-sm text-slate-800">Google Sheets</h4>
                </div>
                <p className="text-xs text-slate-500">
                  เชื่อมต่อ Webhook ส่งข้อมูลผลประเมิน Real-time ไปยังสเปรดชีต
                </p>
              </div>

              <div 
                onClick={() => onNavigate('settings')}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-amber-300 hover:shadow-xs transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 text-amber-600 mb-2">
                  <Settings className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <h4 className="font-bold text-xs sm:text-sm text-slate-800">ตั้งค่าระบบ</h4>
                </div>
                <p className="text-xs text-slate-500">
                  แก้ไขข้อมูลโรงเรียน ผู้บริหาร เกณฑ์คะแนน และรหัสผ่านแอดมิน
                </p>
              </div>
            </div>
          </div>

          {/* Quick Notice */}
          <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-sky-900 leading-relaxed">
              <span className="font-bold block">คำแนะนำด้านความปลอดภัย:</span>
              หากท่านใช้งานบนเครื่องคอมพิวเตอร์สาธารณะ เมื่อเสร็จสิ้นภารกิจการจัดการข้อมูลแล้ว กรุณากดปุ่ม <strong>"ออกจากระบบ"</strong> ทุกครั้งเพื่อความปลอดภัยของข้อมูลสถานศึกษา
            </div>
          </div>

        </div>

      </div>
    );
  }

  // Not Logged In Screen
  return (
    <div className="max-w-md mx-auto px-4 py-8 sm:py-12 space-y-6">
      
      {/* Back Button */}
      <div>
        <button
          onClick={() => onNavigate('dashboard')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>กลับหน้าหลัก</span>
        </button>
      </div>

      {/* Main Login Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
        
        {/* Top Gradient Header in School Colors */}
        <div className="bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a] p-6 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-sky-500/20 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center space-y-3">
            <div className="p-2 bg-white/10 rounded-2xl border border-pink-500/30 shadow-inner">
              <SchoolLogo size="lg" />
            </div>
            
            <div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-pink-500/20 text-pink-300 border border-pink-500/30 mb-1">
                <Lock className="w-3 h-3 text-pink-400" />
                <span>ระบบรักษาความปลอดภัย</span>
              </span>
              <h2 className="text-lg font-bold text-white tracking-tight">
                เข้าสู่ระบบสำหรับแอดมิน
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                {settings.schoolName || 'โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105'}
              </p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          
          <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
            
            {/* Role / User selector */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                เลือกบัญชีผู้ดูแลระบบ / ครูผู้รับผิดชอบ:
              </label>
              <select
                id="select-admin-user"
                value={selectedUser}
                onChange={e => setSelectedUser(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                {DEFAULT_SYSTEM_USERS.map(u => (
                  <option key={u.id} value={u.username}>
                    {u.name} ({u.role === 'admin' ? 'ผู้ดูแลระบบสูงสุด' : 'ครูผู้รับผิดชอบโครงการ'})
                  </option>
                ))}
              </select>
            </div>

            {/* Password input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-semibold text-slate-700">
                  รหัสผ่านเข้าใช้งาน (Password):
                </label>
              </div>

              <div className="relative">
                <input
                  id="input-admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="กรอกรหัสผ่าน"
                  value={password}
                  onChange={e => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 pr-10 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Demo Hint */}
              <div className="mt-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                <span>
                  รหัสผ่านเริ่มต้นสำหรับทดสอบระบบ: <code className="font-bold text-amber-900 bg-amber-200/60 px-1 py-0.5 rounded">admin123</code> หรือ <code className="font-bold text-amber-900 bg-amber-200/60 px-1 py-0.5 rounded">1234</code>
                </span>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs flex items-center gap-2 animate-shake">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-2">
              <button
                id="btn-admin-login-submit"
                type="submit"
                className="w-full py-2.5 rounded-lg font-bold bg-gradient-to-r from-pink-600 to-sky-600 hover:from-pink-700 hover:to-sky-700 text-white shadow-xs transition-transform active:scale-95 text-xs sm:text-sm flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                <span>เข้าสู่ระบบจัดการข้อมูล</span>
              </button>
            </div>

          </form>

        </div>

      </div>

      {/* Security Footer Info */}
      <div className="text-center text-xs text-slate-400 space-y-1">
        <p>โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105 • สพป.กาญจนบุรี เขต 2</p>
        <p className="text-[11px]">ระบบรักษาความปลอดภัยการประเมินโครงการออนไลน์</p>
      </div>

    </div>
  );
};

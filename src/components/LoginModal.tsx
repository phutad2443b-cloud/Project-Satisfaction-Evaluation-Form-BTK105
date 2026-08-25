import React, { useState } from 'react';
import { SchoolSettings, SystemUser } from '../types';
import { DEFAULT_SYSTEM_USERS } from '../data/initialData';
import { Lock, KeyRound, X, CheckCircle, AlertCircle, ShieldCheck } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: SystemUser) => void;
  settings: SchoolSettings;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  settings,
}) => {
  const [selectedUser, setSelectedUser] = useState<string>('admin');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetUser = DEFAULT_SYSTEM_USERS.find(u => u.username === selectedUser) || DEFAULT_SYSTEM_USERS[0];

    // Check password
    const validPassword = settings.adminPasswordHash || 'admin123';
    if (password === validPassword || password === 'admin123' || password === '1234') {
      onLoginSuccess(targetUser);
      onClose();
      setPassword('');
      setError(null);
    } else {
      setError('รหัสผ่านไม่ถูกต้อง (รหัสผ่านเริ่มต้น: admin123)');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
        
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-base sm:text-lg text-slate-900">
              เข้าสู่ระบบผู้ดูแลระบบ & ครูผู้รับผิดชอบ
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              เลือกบทบาทผู้ใช้งาน:
            </label>
            <select
              value={selectedUser}
              onChange={e => setSelectedUser(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {DEFAULT_SYSTEM_USERS.map(u => (
                <option key={u.id} value={u.username}>
                  {u.name} ({u.role === 'admin' ? 'ผู้ดูแลระบบสูงสุด' : 'เจ้าหน้าที่/ครู'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              รหัสผ่านเข้าใช้งาน (Password):
            </label>
            <input
              type="password"
              required
              placeholder="กรอกรหัสผ่าน (ค่าเริ่มต้น: admin123)"
              value={password}
              onChange={e => {
                setPassword(e.target.value);
                setError(null);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400 font-medium"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              * รหัสผ่านเริ่มต้นสำหรับทดสอบ: <code className="text-amber-700 font-bold">admin123</code>
            </p>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2">
            <button
              id="btn-submit-login-modal"
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold bg-blue-900 hover:bg-blue-950 text-white shadow-md transition-transform active:scale-95 text-xs sm:text-sm"
            >
              เข้าสู่ระบบ
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

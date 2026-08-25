import React, { useState } from 'react';
import { SchoolSettings, SystemUser } from '../types';
import { DEFAULT_SYSTEM_USERS } from '../data/initialData';
import { 
  Settings, 
  KeyRound, 
  ShieldCheck, 
  Palette, 
  RotateCcw, 
  UserCheck, 
  Check, 
  AlertCircle,
  Building,
  Sparkles,
  Lock
} from 'lucide-react';

interface AdminSettingsProps {
  settings: SchoolSettings;
  setSettings: React.Dispatch<React.SetStateAction<SchoolSettings>>;
  currentUser: SystemUser | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<SystemUser | null>>;
  onResetMockData: () => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({
  settings,
  setSettings,
  currentUser,
  setCurrentUser,
  onResetMockData,
}) => {
  // Password change state
  const [currentPwd, setCurrentPwd] = useState<string>('');
  const [newPwd, setNewPwd] = useState<string>('');
  const [confirmPwd, setConfirmPwd] = useState<string>('');
  const [pwdMessage, setPwdMessage] = useState<{ success: boolean; text: string } | null>(null);

  // School profile state
  const [schoolName, setSchoolName] = useState<string>(settings.schoolName);
  const [affiliation, setAffiliation] = useState<string>(settings.affiliation);
  const [district, setDistrict] = useState<string>(settings.district);
  const [province, setProvince] = useState<string>(settings.province);
  const [themePreset, setThemePreset] = useState<SchoolSettings['themePreset']>(settings.themePreset || 'royal-blue');
  const [profileSuccess, setProfileSuccess] = useState<boolean>(false);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPwd !== settings.adminPasswordHash && currentPwd !== 'admin123') {
      setPwdMessage({ success: false, text: 'รหัสผ่านเดิมไม่ถูกต้อง' });
      return;
    }
    if (newPwd.length < 4) {
      setPwdMessage({ success: false, text: 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร' });
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdMessage({ success: false, text: 'รหัสผ่านใหม่และการยืนยันไม่ตรงกัน' });
      return;
    }

    setSettings(prev => ({
      ...prev,
      adminPasswordHash: newPwd,
    }));

    setPwdMessage({ success: true, text: 'เปลี่ยนรหัสผ่านผู้ดูแลระบบสำเร็จเรียบร้อยแล้ว!' });
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSettings(prev => ({
      ...prev,
      schoolName: schoolName.trim(),
      affiliation: affiliation.trim(),
      district: district.trim(),
      province: province.trim(),
      themePreset,
    }));
    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 3000);
  };

  const handleSwitchUserRole = (user: SystemUser) => {
    setCurrentUser(user);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center space-x-3">
        <div className="p-2 rounded-xl bg-blue-50 text-blue-900">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            ตั้งค่าระบบ & จัดการสิทธิ์การเข้าถึง (Admin Settings)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            แก้ไขรหัสผ่านแอดมิน, ปรับแต่งข้อมูลและธีมโรงเรียน, สลับบทบาทผู้ใช้งาน (RBAC)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Card 1: Change Admin Password */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
            <KeyRound className="w-5 h-5 text-amber-600" />
            <h3 className="font-bold text-slate-900 text-base">
              แก้ไขรหัสผ่านผู้ดูแลระบบ (Admin Password)
            </h3>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-3.5 text-xs sm:text-sm">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                รหัสผ่านเดิม:
              </label>
              <input
                type="password"
                required
                placeholder="กรอกรหัสผ่านเดิม (ค่าเริ่มต้น: admin123)"
                value={currentPwd}
                onChange={e => setCurrentPwd(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                รหัสผ่านใหม่:
              </label>
              <input
                type="password"
                required
                placeholder="ระบุรหัสผ่านใหม่"
                value={newPwd}
                onChange={e => setNewPwd(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                ยืนยันรหัสผ่านใหม่:
              </label>
              <input
                type="password"
                required
                placeholder="ยืนยันรหัสผ่านใหม่อีกครั้ง"
                value={confirmPwd}
                onChange={e => setConfirmPwd(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            {pwdMessage && (
              <div className={`p-3 rounded-xl border text-xs flex items-center space-x-2 ${
                pwdMessage.success ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                {pwdMessage.success ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                <span>{pwdMessage.text}</span>
              </div>
            )}

            <button
              id="btn-save-new-password"
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-blue-900 hover:bg-blue-950 text-white shadow-md transition-colors"
            >
              บันทึกรหัสผ่านใหม่
            </button>
          </form>
        </div>

        {/* Card 2: Role-Based Access Control (RBAC) */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-base">
              สิทธิ์การเข้าถึงตามบทบาท (RBAC)
            </h3>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            เลือกสลับบัญชีผู้ใช้เพื่อทดสอบการทำงานตามสิทธิ์ (Admin: จัดการทุกส่วน / Staff: ดูผลและจัดการโครงการ / Viewer: ดูผล)
          </p>

          <div className="space-y-2.5">
            {DEFAULT_SYSTEM_USERS.map(user => {
              const isCurrent = currentUser?.id === user.id;
              return (
                <div
                  key={user.id}
                  onClick={() => handleSwitchUserRole(user)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    isCurrent
                      ? 'border-blue-900 bg-blue-50/60 ring-2 ring-blue-900/20 shadow-xs'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-xs sm:text-sm text-slate-900">{user.name}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        user.role === 'admin' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'
                      }`}>
                        {user.role === 'admin' ? 'แอดมินสูงสุด' : 'ครูผู้รับผิดชอบ'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">{user.department} ({user.email})</p>
                  </div>

                  {isCurrent ? (
                    <span className="w-6 h-6 rounded-full bg-blue-900 text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-slate-400">คลิกสลับ</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Card 3: School Profile & Theme Settings */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
            <Building className="w-5 h-5 text-blue-900" />
            <h3 className="font-bold text-slate-900 text-base">
              ข้อมูลหน่วยงานและธีมสีระบบ (School Branding)
            </h3>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ชื่อสถานศึกษา:</label>
                <input
                  type="text"
                  required
                  value={schoolName}
                  onChange={e => setSchoolName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">หน่วยงานต้นสังกัด:</label>
                <input
                  type="text"
                  required
                  value={affiliation}
                  onChange={e => setAffiliation(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">อำเภอ:</label>
                <input
                  type="text"
                  value={district}
                  onChange={e => setDistrict(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">จังหวัด:</label>
                <input
                  type="text"
                  value={province}
                  onChange={e => setProvince(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                />
              </div>
            </div>

            {/* Theme Presets */}
            <div>
              <label className="block font-semibold text-slate-700 mb-2">ธีมสีประจำสถานศึกษา:</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { id: 'pink-sky', label: 'ชมพู - ฟ้า (รร.บ้านตลาดเขตฯ 105)', colors: 'from-pink-500 to-sky-500' },
                  { id: 'royal-blue', label: 'น้ำเงิน - ทอง (คลาสสิก)', colors: 'from-blue-900 to-amber-500' },
                  { id: 'emerald', label: 'เขียวมรกต - ทอง', colors: 'from-emerald-800 to-amber-400' },
                  { id: 'sky', label: 'ฟ้าคราม - ขาว', colors: 'from-sky-700 to-blue-500' },
                  { id: 'purple', label: 'ม่วงเอกลักษณ์ - ชมพู', colors: 'from-purple-900 to-pink-500' },
                ].map(theme => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setThemePreset(theme.id as any)}
                    className={`p-3 rounded-xl border text-left flex items-center space-x-2.5 transition-all ${
                      themePreset === theme.id
                        ? 'border-pink-500 ring-2 ring-pink-500/20 bg-pink-50/50 font-bold text-slate-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full bg-gradient-to-tr ${theme.colors}`}></span>
                    <span className="text-xs truncate">{theme.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {profileSuccess && (
              <div className="text-emerald-700 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200 text-xs font-bold flex items-center space-x-1.5">
                <Check className="w-4 h-4" />
                <span>บันทึกข้อมูลและธีมสถานศึกษาเรียบร้อยแล้ว!</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={onResetMockData}
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>โหลดข้อมูลตัวอย่างใหม่อีกครั้ง (Reset Mock Data)</span>
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl font-bold bg-blue-900 hover:bg-blue-950 text-white shadow-md transition-colors"
              >
                บันทึกการตั้งค่า
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
};

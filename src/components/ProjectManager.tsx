import React, { useState } from 'react';
import { Project, Question, SystemUser } from '../types';
import { 
  FolderKanban, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  ToggleLeft, 
  ToggleRight, 
  Layers, 
  ListPlus, 
  Lock,
  Calendar,
  Users,
  Building2,
  FileText
} from 'lucide-react';

interface ProjectManagerProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  currentUser: SystemUser | null;
  onRequireLogin: () => void;
  responsesCountMap: Record<string, number>;
}

export const ProjectManager: React.FC<ProjectManagerProps> = ({
  projects,
  setProjects,
  currentUser,
  onRequireLogin,
  responsesCountMap,
}) => {
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [selectedProjectForQuestions, setSelectedProjectForQuestions] = useState<Project | null>(projects[0] || null);

  // New question form state
  const [newQuestionText, setNewQuestionText] = useState<string>('');
  const [newQuestionCategory, setNewQuestionCategory] = useState<string>('');

  const canEdit = currentUser && (currentUser.role === 'admin' || currentUser.role === 'staff');

  const handleToggleOpenStatus = (projectId: string) => {
    if (!canEdit) {
      onRequireLogin();
      return;
    }
    setProjects(prev =>
      prev.map(p => (p.id === projectId ? { ...p, isOpen: !p.isOpen } : p))
    );
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;

    if (isCreating) {
      setProjects(prev => [editingProject, ...prev]);
    } else {
      setProjects(prev =>
        prev.map(p => (p.id === editingProject.id ? editingProject : p))
      );
    }

    setEditingProject(null);
    setIsCreating(false);
  };

  const handleDeleteProject = (projectId: string) => {
    if (!canEdit) {
      onRequireLogin();
      return;
    }
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบโครงการนี้? ข้อมูลการประเมินที่เกี่ยวข้องจะไม่ถูกลบออกจากฐานข้อมูล')) {
      setProjects(prev => prev.filter(p => p.id !== projectId));
      if (selectedProjectForQuestions?.id === projectId) {
        setSelectedProjectForQuestions(projects.find(p => p.id !== projectId) || null);
      }
    }
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectForQuestions || !newQuestionText.trim() || !newQuestionCategory.trim()) return;

    const newQ: Question = {
      id: `q_custom_${Date.now()}`,
      category: newQuestionCategory.trim(),
      text: newQuestionText.trim(),
      type: 'rating',
      required: true,
    };

    const updatedCategories = selectedProjectForQuestions.categories.includes(newQuestionCategory.trim())
      ? selectedProjectForQuestions.categories
      : [...selectedProjectForQuestions.categories, newQuestionCategory.trim()];

    const updatedProject: Project = {
      ...selectedProjectForQuestions,
      categories: updatedCategories,
      questions: [...selectedProjectForQuestions.questions, newQ],
    };

    setProjects(prev =>
      prev.map(p => (p.id === updatedProject.id ? updatedProject : p))
    );
    setSelectedProjectForQuestions(updatedProject);
    setNewQuestionText('');
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (!selectedProjectForQuestions) return;
    const updatedProject: Project = {
      ...selectedProjectForQuestions,
      questions: selectedProjectForQuestions.questions.filter(q => q.id !== questionId),
    };
    setProjects(prev =>
      prev.map(p => (p.id === updatedProject.id ? updatedProject : p))
    );
    setSelectedProjectForQuestions(updatedProject);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 rounded-lg bg-blue-50 text-blue-900">
              <FolderKanban className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                จัดการโครงการ & คำถามแบบประเมิน
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                เปิด-ปิดรับการประเมิน กำหนดเกณฑ์คำถาม และปรับแต่งหมวดหมู่การประเมิน
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canEdit ? (
            <button
              id="btn-add-project"
              onClick={() => {
                const newProj: Project = {
                  id: `proj-${Date.now()}`,
                  code: `ACT-67-${projects.length + 1 < 10 ? '0' + (projects.length + 1) : projects.length + 1}`,
                  title: '',
                  description: '',
                  academicYear: '2567',
                  department: 'กลุ่มบริหารวิชาการ',
                  responsiblePerson: currentUser.name,
                  targetResponses: 100,
                  isOpen: true,
                  startDate: new Date().toISOString().slice(0, 10),
                  endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
                  categories: [
                    '1. ด้านกระบวนการและการจัดกิจกรรม',
                    '2. ด้านวิทยากรและการถ่ายทอดความรู้',
                    '3. ด้านสถานที่ อุปกรณ์ และสิ่งอำนวยความสะดวก',
                    '4. ด้านประโยชน์และการนำไปประยุกต์ใช้',
                  ],
                  questions: [
                    { id: `q_${Date.now()}_1`, category: '1. ด้านกระบวนการและการจัดกิจกรรม', text: 'การจัดลำดับขั้นตอนและระยะเวลาในการจัดกิจกรรมมีความเหมาะสม', type: 'rating', required: true },
                    { id: `q_${Date.now()}_2`, category: '2. ด้านวิทยากรและการถ่ายทอดความรู้', text: 'วิทยากรมีความรู้ความสามารถและถ่ายทอดเนื้อหาได้ชัดเจน', type: 'rating', required: true },
                    { id: `q_${Date.now()}_3`, category: '3. ด้านสถานที่ อุปกรณ์ และสิ่งอำนวยความสะดวก', text: 'สถานที่และอุปกรณ์มีความสะอาด ปลอดภัย และพร้อมใช้งาน', type: 'rating', required: true },
                    { id: `q_${Date.now()}_4`, category: '4. ด้านประโยชน์และการนำไปประยุกต์ใช้', text: 'สามารถนำความรู้และทักษะไปประยุกต์ใช้ประโยชน์ได้จริง', type: 'rating', required: true },
                  ],
                };
                setEditingProject(newProj);
                setIsCreating(true);
              }}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-blue-900 hover:bg-blue-950 text-white shadow-md transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่มโครงการใหม่</span>
            </button>
          ) : (
            <button
              onClick={onRequireLogin}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md"
            >
              <Lock className="w-4 h-4" />
              <span>เข้าสู่ระบบเพื่อแก้ไขโครงการ</span>
            </button>
          )}
        </div>
      </div>

      {/* Projects Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map(project => {
          const respCount = responsesCountMap[project.id] || 0;
          const isSelectedForQ = selectedProjectForQuestions?.id === project.id;

          return (
            <div
              key={project.id}
              className={`bg-white rounded-2xl p-5 border transition-all flex flex-col justify-between ${
                isSelectedForQ ? 'border-blue-900 ring-2 ring-blue-900/20 shadow-md' : 'border-slate-200 shadow-xs'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-900">
                    {project.code}
                  </span>
                  <button
                    onClick={() => handleToggleOpenStatus(project.id)}
                    title={project.isOpen ? 'คลิกเพื่อปิดรับการประเมิน' : 'คลิกเพื่อเปิดรับการประเมิน'}
                    className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                      project.isOpen
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full mr-1 ${project.isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                    <span>{project.isOpen ? 'เปิดรับประเมิน' : 'ปิดแล้ว'}</span>
                  </button>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-base line-clamp-2 leading-snug">
                    {project.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {project.description}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">หน่วยงาน/ฝ่าย:</span>
                    <span className="font-semibold text-slate-700 truncate max-w-[170px]">{project.department}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">ผู้รับผิดชอบ:</span>
                    <span className="font-semibold text-slate-700 truncate max-w-[170px]">{project.responsiblePerson}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">ผู้ตอบแล้ว:</span>
                    <span className="font-bold text-blue-900">
                      {respCount} / เป้าหมาย {project.targetResponses} ชุด
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 gap-2">
                <button
                  id={`btn-select-questions-${project.id}`}
                  onClick={() => setSelectedProjectForQuestions(project)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${
                    isSelectedForQ
                      ? 'bg-blue-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <ListPlus className="w-3.5 h-3.5 inline mr-1" />
                  คำถาม ({project.questions.length} ข้อ)
                </button>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => {
                      if (!canEdit) {
                        onRequireLogin();
                        return;
                      }
                      setEditingProject(project);
                      setIsCreating(false);
                    }}
                    title="แก้ไขโครงการ"
                    className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-blue-900 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteProject(project.id)}
                    title="ลบโครงการ"
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Selected Project Question Builder Section */}
      {selectedProjectForQuestions && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center space-x-2">
                <span className="p-1.5 rounded-lg bg-blue-50 text-blue-900">
                  <ListPlus className="w-5 h-5" />
                </span>
                <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                  ชุดคำถามสำหรับ: {selectedProjectForQuestions.title}
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                มีทั้งหมด {selectedProjectForQuestions.questions.length} ข้อคำถาม ใน {selectedProjectForQuestions.categories.length} หมวดหมู่
              </p>
            </div>

            {canEdit && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                โหมดแก้ไขคำถามเปิดใช้งาน
              </span>
            )}
          </div>

          {/* Add New Question Form */}
          {canEdit && (
            <form onSubmit={handleAddQuestion} className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
              <h4 className="font-bold text-xs sm:text-sm text-slate-800 flex items-center space-x-1.5">
                <Plus className="w-4 h-4 text-blue-900" />
                <span>เพิ่มข้อคำถามใหม่ในแบบประเมิน</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    หมวดหมู่การประเมิน:
                  </label>
                  <input
                    type="text"
                    required
                    list="categories-datalist"
                    placeholder="เช่น 1. ด้านวิทยากร..."
                    value={newQuestionCategory}
                    onChange={e => setNewQuestionCategory(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <datalist id="categories-datalist">
                    {selectedProjectForQuestions.categories.map((c, i) => (
                      <option key={i} value={c} />
                    ))}
                  </datalist>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ข้อความคำถาม:
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      required
                      placeholder="ระบุข้อความคำถามประเมิน เช่น กิจกรรมมีความเหมาะสม..."
                      value={newQuestionText}
                      onChange={e => setNewQuestionText(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg text-xs font-bold bg-blue-900 hover:bg-blue-950 text-white shadow-xs whitespace-nowrap"
                    >
                      เพิ่มคำถาม
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* Questions List Grouped */}
          <div className="space-y-4">
            {selectedProjectForQuestions.categories.map((cat, catIdx) => {
              const catQ = selectedProjectForQuestions.questions.filter(q => q.category === cat);
              return (
                <div key={catIdx} className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="bg-slate-100 px-4 py-2 text-xs sm:text-sm font-bold text-slate-800">
                    {cat}
                  </div>
                  <div className="divide-y divide-slate-100 bg-white">
                    {catQ.map((q, qIndex) => (
                      <div key={q.id} className="p-3 sm:px-4 flex items-center justify-between hover:bg-slate-50">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-blue-900">{qIndex + 1}.</span>
                          <span className="text-xs sm:text-sm text-slate-800">{q.text}</span>
                        </div>
                        {canEdit && (
                          <button
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="ลบคำถาม"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* Edit / Create Project Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-xl w-full border border-slate-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900">
                {isCreating ? 'เพิ่มโครงการประเมินใหม่' : 'แก้ไขข้อมูลโครงการ'}
              </h3>
              <button
                onClick={() => setEditingProject(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">รหัสโครงการ:</label>
                  <input
                    type="text"
                    required
                    value={editingProject.code}
                    onChange={e => setEditingProject({ ...editingProject, code: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ปีการศึกษา:</label>
                  <input
                    type="text"
                    required
                    value={editingProject.academicYear}
                    onChange={e => setEditingProject({ ...editingProject, academicYear: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ชื่อโครงการ:</label>
                <input
                  type="text"
                  required
                  value={editingProject.title}
                  onChange={e => setEditingProject({ ...editingProject, title: e.target.value })}
                  placeholder="เช่น โครงการส่งเสริมรักการอ่าน"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">รายละเอียดโครงการ:</label>
                <textarea
                  rows={2}
                  value={editingProject.description}
                  onChange={e => setEditingProject({ ...editingProject, description: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">กลุ่มงาน/กลุ่มสาระ:</label>
                  <input
                    type="text"
                    value={editingProject.department}
                    onChange={e => setEditingProject({ ...editingProject, department: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ผู้รับผิดชอบโครงการ:</label>
                  <input
                    type="text"
                    value={editingProject.responsiblePerson}
                    onChange={e => setEditingProject({ ...editingProject, responsiblePerson: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">เป้าหมายจำนวนผู้ตอบ (คน):</label>
                  <input
                    type="number"
                    value={editingProject.targetResponses}
                    onChange={e => setEditingProject({ ...editingProject, targetResponses: parseInt(e.target.value) || 50 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">สถานะเปิดรับประเมิน:</label>
                  <select
                    value={editingProject.isOpen ? 'open' : 'closed'}
                    onChange={e => setEditingProject({ ...editingProject, isOpen: e.target.value === 'open' })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold"
                  >
                    <option value="open">เปิดรับการประเมิน (Active)</option>
                    <option value="closed">ปิดรับการประเมิน (Closed)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl font-bold bg-blue-900 hover:bg-blue-950 text-white shadow-md"
                >
                  บันทึกข้อมูล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

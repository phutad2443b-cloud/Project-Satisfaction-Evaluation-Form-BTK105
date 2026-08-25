import React, { useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Radar, Doughnut } from 'react-chartjs-2';
import { EvaluationResponse, Project, SchoolSettings, SystemUser, UserRole } from '../types';
import { WelcomeBanner } from './WelcomeBanner';
import { 
  analyzeProjectEvaluations, 
  computeTimelineTrends, 
  exportToCSV, 
  ROLE_LABELS, 
  ROLE_COLORS,
  getInterpretation 
} from '../utils/statistics';
import {
  BarChart3,
  TrendingUp,
  Users,
  Award,
  Download,
  Filter,
  Layers,
  Calendar,
  Sparkles,
  MessageSquare,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  PieChart as PieIcon,
  Search,
  CheckCircle2
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface DashboardProps {
  projects: Project[];
  responses: EvaluationResponse[];
  settings: SchoolSettings;
  currentUser?: SystemUser | null;
  onNavigate?: (tab: 'evaluate' | 'dashboard' | 'projects' | 'sheets' | 'print' | 'settings' | 'login') => void;
  onOpenLoginModal?: () => void;
  onNavigateToProject?: (projectId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  projects,
  responses,
  settings,
  currentUser = null,
  onNavigate = () => {},
  onOpenLoginModal,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || 'all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [timelinePeriod, setTimelinePeriod] = useState<'monthly' | 'quarterly'>('monthly');
  const [activeAnalysisView, setActiveAnalysisView] = useState<'overview' | 'roles' | 'trends' | 'questions' | 'feedback'>('overview');
  const [feedbackSearch, setFeedbackSearch] = useState<string>('');

  // Selected project or fallback
  const activeProject = useMemo(() => {
    if (selectedProjectId === 'all') return projects[0] || null;
    return projects.find(p => p.id === selectedProjectId) || projects[0] || null;
  }, [projects, selectedProjectId]);

  // Filter responses based on selections
  const filteredResponses = useMemo(() => {
    return responses.filter(r => {
      const matchProject = selectedProjectId === 'all' ? true : r.projectId === selectedProjectId;
      const matchRole = roleFilter === 'all' ? true : r.role === roleFilter;
      return matchProject && matchRole;
    });
  }, [responses, selectedProjectId, roleFilter]);

  // Comprehensive statistical analysis
  const projectAnalysis = useMemo(() => {
    if (!activeProject) return null;
    return analyzeProjectEvaluations(activeProject, filteredResponses);
  }, [activeProject, filteredResponses]);

  // Timeline trends
  const timelineData = useMemo(() => {
    return computeTimelineTrends(filteredResponses, timelinePeriod);
  }, [filteredResponses, timelinePeriod]);

  // Suggestions list
  const suggestionsList = useMemo(() => {
    return filteredResponses
      .filter(r => r.suggestions && r.suggestions.trim().length > 0)
      .filter(r => {
        if (!feedbackSearch) return true;
        return r.suggestions?.toLowerCase().includes(feedbackSearch.toLowerCase()) ||
          (r.respondentName && r.respondentName.toLowerCase().includes(feedbackSearch.toLowerCase()));
      });
  }, [filteredResponses, feedbackSearch]);

  // Handle CSV Exports
  const handleExportRawCSV = () => {
    if (!activeProject) return;
    const headers = [
      'ID',
      'รหัสโครงการ',
      'วันที่ส่ง',
      'กลุ่มผู้ประเมิน',
      'ชื่อ/ระดับชั้น',
      ...activeProject.questions.map(q => q.text),
      'ข้อเสนอแนะเพิ่มเติม'
    ];

    const rows = filteredResponses.map(r => {
      const qScores = activeProject.questions.map(q => r.ratings[q.id] ?? '');
      return [
        r.id,
        activeProject.code,
        new Date(r.submittedAt).toLocaleString('th-TH'),
        ROLE_LABELS[r.role],
        r.respondentName || r.gradeLevel || 'ไม่ระบุ',
        ...qScores,
        r.suggestions || ''
      ];
    });

    exportToCSV(`ผลประเมิน_${activeProject.code}_${new Date().toISOString().slice(0, 10)}`, headers, rows);
  };

  const handleExportSummaryCSV = () => {
    if (!activeProject || !projectAnalysis) return;
    const headers = ['ลำดับ', 'หมวดหมู่การประเมิน / ข้อคำถาม', 'จำนวนผู้ตอบ', 'คะแนนเฉลี่ย (x̄)', 'ส่วนเบี่ยงเบนมาตรฐาน (S.D.)', 'ระดับความพึงพอใจ', 'นักเรียน (x̄)', 'ครู (x̄)', 'ผู้ปกครอง (x̄)'];
    
    const rows: (string | number)[][] = [];
    projectAnalysis.categories.forEach(cat => {
      rows.push(['หมวด', cat.category, cat.questions.reduce((a, b) => a + b.responsesCount, 0), cat.mean, cat.sd, cat.interpretation, cat.byRole.student || '-', cat.byRole.teacher || '-', cat.byRole.parent || '-']);
      cat.questions.forEach((q, idx) => {
        rows.push([`${idx + 1}`, q.question.text, q.responsesCount, q.mean, q.sd, q.interpretation, q.byRole.student.mean || '-', q.byRole.teacher.mean || '-', q.byRole.parent.mean || '-']);
      });
    });

    // Overall summary row
    rows.push(['สรุป', 'ภาพรวมผลการประเมินทั้งหมด', projectAnalysis.totalCount, projectAnalysis.overallMean, projectAnalysis.overallSD, projectAnalysis.overallInterpretation, projectAnalysis.roleMeans.student || '-', projectAnalysis.roleMeans.teacher || '-', projectAnalysis.roleMeans.parent || '-']);

    exportToCSV(`สรุปสถิติ_${activeProject.code}_${new Date().toISOString().slice(0, 10)}`, headers, rows);
  };

  // --- CHART CONFIGURATIONS ---

  // 1. Role Comparison Bar Chart
  const roleComparisonChartData = useMemo(() => {
    if (!projectAnalysis) return { labels: [], datasets: [] };
    const labels = projectAnalysis.categories.map(c => c.category.split('. ')[1] || c.category);

    return {
      labels,
      datasets: [
        {
          label: 'นักเรียน',
          data: projectAnalysis.categories.map(c => c.byRole.student || 0),
          backgroundColor: 'rgba(59, 130, 246, 0.85)',
          borderColor: '#2563EB',
          borderWidth: 1.5,
          borderRadius: 6,
        },
        {
          label: 'ครูและบุคลากร',
          data: projectAnalysis.categories.map(c => c.byRole.teacher || 0),
          backgroundColor: 'rgba(16, 185, 129, 0.85)',
          borderColor: '#059669',
          borderWidth: 1.5,
          borderRadius: 6,
        },
        {
          label: 'ผู้ปกครอง',
          data: projectAnalysis.categories.map(c => c.byRole.parent || 0),
          backgroundColor: 'rgba(245, 158, 11, 0.85)',
          borderColor: '#D97706',
          borderWidth: 1.5,
          borderRadius: 6,
        },
        {
          label: 'คณะกรรมการ/ชุมชน',
          data: projectAnalysis.categories.map(c => c.byRole.board || 0),
          backgroundColor: 'rgba(139, 92, 246, 0.85)',
          borderColor: '#7C3AED',
          borderWidth: 1.5,
          borderRadius: 6,
        },
      ],
    };
  }, [projectAnalysis]);

  // 2. Role Comparison Radar Chart
  const roleRadarChartData = useMemo(() => {
    if (!projectAnalysis) return { labels: [], datasets: [] };
    const labels = projectAnalysis.categories.map(c => c.category.split('. ')[1] || c.category);

    return {
      labels,
      datasets: [
        {
          label: 'นักเรียน',
          data: projectAnalysis.categories.map(c => c.byRole.student || 0),
          backgroundColor: 'rgba(59, 130, 246, 0.2)',
          borderColor: '#2563EB',
          pointBackgroundColor: '#2563EB',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#2563EB',
        },
        {
          label: 'ครูและบุคลากร',
          data: projectAnalysis.categories.map(c => c.byRole.teacher || 0),
          backgroundColor: 'rgba(16, 185, 129, 0.2)',
          borderColor: '#059669',
          pointBackgroundColor: '#059669',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#059669',
        },
        {
          label: 'ผู้ปกครอง',
          data: projectAnalysis.categories.map(c => c.byRole.parent || 0),
          backgroundColor: 'rgba(245, 158, 11, 0.2)',
          borderColor: '#D97706',
          pointBackgroundColor: '#D97706',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#D97706',
        },
      ],
    };
  }, [projectAnalysis]);

  // 3. Timeline Trend Chart
  const timelineChartData = useMemo(() => {
    const labels = timelineData.map(t => t.label);

    return {
      labels,
      datasets: [
        {
          type: 'line' as const,
          label: 'คะแนนเฉลี่ยภาพรวม (x̄)',
          data: timelineData.map(t => t.overallMean),
          borderColor: '#1E3A8A',
          backgroundColor: 'rgba(30, 58, 138, 0.08)',
          borderWidth: 3,
          fill: true,
          tension: 0.35,
          pointBackgroundColor: '#1E3A8A',
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
        },
        {
          type: 'line' as const,
          label: 'กลุ่มนักเรียน',
          data: timelineData.map(t => t.studentMean || null),
          borderColor: '#3B82F6',
          borderWidth: 2,
          borderDash: [5, 5],
          tension: 0.3,
          pointRadius: 4,
          fill: false,
        },
        {
          type: 'line' as const,
          label: 'กลุ่มครู/บุคลากร',
          data: timelineData.map(t => t.teacherMean || null),
          borderColor: '#10B981',
          borderWidth: 2,
          borderDash: [3, 3],
          tension: 0.3,
          pointRadius: 4,
          fill: false,
        },
        {
          type: 'line' as const,
          label: 'กลุ่มผู้ปกครอง',
          data: timelineData.map(t => t.parentMean || null),
          borderColor: '#F59E0B',
          borderWidth: 2,
          tension: 0.3,
          pointRadius: 4,
          fill: false,
        },
      ],
    };
  }, [timelineData]);

  // 4. Role Proportion Doughnut Chart
  const roleProportionData = useMemo(() => {
    if (!projectAnalysis) return { labels: [], datasets: [] };
    return {
      labels: ['นักเรียน', 'ครูและบุคลากร', 'ผู้ปกครอง', 'คณะกรรมการ/ชุมชน'],
      datasets: [
        {
          data: [
            projectAnalysis.roleCounts.student,
            projectAnalysis.roleCounts.teacher,
            projectAnalysis.roleCounts.parent,
            projectAnalysis.roleCounts.board,
          ],
          backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'],
          hoverOffset: 4,
          borderWidth: 2,
          borderColor: '#ffffff',
        },
      ],
    };
  }, [projectAnalysis]);

  if (!activeProject || !projectAnalysis) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <p className="text-slate-500">ไม่พบข้อมูลโครงการสำหรับการแสดงผล</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      {/* Welcome Banner with Real-Time Clock & School Emblem */}
      <WelcomeBanner
        settings={settings}
        currentUser={currentUser}
        totalResponsesCount={responses.length}
        totalProjectsCount={projects.length}
        onNavigate={onNavigate}
        onOpenLoginModal={onOpenLoginModal}
      />

      {/* Header Controls & Filters */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Dashboard วิเคราะห์ผลการประเมินเชิงลึก
              </h2>
              <p className="text-xs text-slate-500">
                {settings.schoolName} • สถิติคะแนนเฉลี่ย (x̄), S.D., เปรียบเทียบ 3 กลุ่มผู้ประเมิน และแนวโน้ม
              </p>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Project Select */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              <select
                id="select-dashboard-project"
                value={selectedProjectId}
                onChange={e => setSelectedProjectId(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer max-w-[180px] sm:max-w-xs truncate"
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id}>
                    [{p.code}] {p.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Role Filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                id="select-role-filter"
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="all">ทุกกลุ่มผู้ประเมิน</option>
                <option value="student">เฉพาะนักเรียน</option>
                <option value="teacher">เฉพาะครูและบุคลากร</option>
                <option value="parent">เฉพาะผู้ปกครอง</option>
                <option value="board">เฉพาะคณะกรรมการ/ชุมชน</option>
              </select>
            </div>

            {/* Export Buttons */}
            <div className="flex items-center gap-1.5 ml-auto">
              <button
                id="btn-export-summary-csv"
                onClick={handleExportSummaryCSV}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md hover:bg-slate-50 text-slate-700 transition-colors"
                title="ดาวน์โหลดรายงานสรุปสถิติ (Excel / CSV)"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>สรุปสถิติ CSV</span>
              </button>
              <button
                id="btn-export-raw-csv"
                onClick={handleExportRawCSV}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-xs transition-colors"
                title="ดาวน์โหลดข้อมูลดิบรายบุคคล (Excel / CSV)"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ข้อมูลดิบ CSV</span>
              </button>
            </div>

          </div>

        </div>

        {/* Navigation Sub-Tabs */}
        <div className="flex items-center gap-1 border-t border-slate-100 pt-2.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'overview', label: 'ภาพรวมผลประเมิน', icon: Sparkles },
            { id: 'roles', label: 'เปรียบเทียบ 3 กลุ่ม (นักเรียน/ครู/ผู้ปกครอง)', icon: Users, highlight: true },
            { id: 'trends', label: 'แนวโน้มรายเดือน / ไตรมาส', icon: TrendingUp, highlight: true },
            { id: 'questions', label: 'จำแนกรายข้อ (x̄ & S.D.)', icon: BarChart3 },
            { id: 'feedback', label: `ข้อเสนอแนะ (${suggestionsList.length})`, icon: MessageSquare },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeAnalysisView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveAnalysisView(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.highlight && !isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Highlight Cards (High Density 4-column Grid) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        
        {/* Total Respondents Card */}
        <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Total Responses (ผู้ตอบแบบประเมิน)
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
              {projectAnalysis.totalCount.toLocaleString()}
            </span>
            <span className="text-xs text-emerald-600 font-semibold mb-1">
              +{Math.round((projectAnalysis.totalCount / activeProject.targetResponses) * 100)}% เป้าหมาย
            </span>
          </div>
          <div className="mt-2 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-blue-600 h-full rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(100, (projectAnalysis.totalCount / activeProject.targetResponses) * 100)}%` }}
            />
          </div>
        </div>

        {/* Overall Mean (x̄) */}
        <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Average Score (คะแนนเฉลี่ย x̄)
          </p>
          <div className="flex items-end justify-between">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
                {projectAnalysis.overallMean.toFixed(2)}
              </span>
              <span className="text-xs text-slate-400 font-medium">/ 5.0</span>
            </div>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${getInterpretation(projectAnalysis.overallMean).bg} ${getInterpretation(projectAnalysis.overallMean).color}`}>
              {projectAnalysis.overallInterpretation}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            ระดับความพึงพอใจ: {((projectAnalysis.overallMean / 5) * 100).toFixed(1)}%
          </p>
        </div>

        {/* S.D. (Standard Deviation) */}
        <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Consistency (ค่าความเบี่ยงเบน S.D.)
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
              {projectAnalysis.overallSD.toFixed(2)}
            </span>
            <span className="text-xs text-blue-600 font-medium mb-1">
              {projectAnalysis.overallSD < 0.8 ? 'ความเห็นสอดคล้อง' : 'กระจายตัว'}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            วิเคราะห์จากข้อมูล {projectAnalysis.totalCount} ชุด
          </p>
        </div>

        {/* Satisfaction Rate & Status */}
        <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Satisfaction Rate (ความพึงพอใจ)
          </p>
          <div className="flex items-end justify-between">
            <span className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
              {((projectAnalysis.overallMean / 5) * 100).toFixed(1)}%
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
              activeProject.isOpen ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
            }`}>
              {activeProject.isOpen ? 'OPEN' : 'CLOSED'}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400 truncate">
            ผู้รับผิดชอบ: {activeProject.responsiblePerson}
          </p>
        </div>

      </div>

      {/* --- TAB CONTENT 1: OVERVIEW --- */}
      {activeAnalysisView === 'overview' && (
        <div className="space-y-6">
          
          {/* Main Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Category Dimension Breakdown Bar Chart */}
            <div className="lg:col-span-2 bg-white rounded-xl p-4 sm:p-5 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                    คะแนนความพึงพอใจจำแนกตามรายด้าน (4 ด้าน)
                  </h3>
                  <p className="text-xs text-slate-500">
                    เกณฑ์การประเมินมาตรฐานสถานศึกษา (คะแนนเต็ม 5.00)
                  </p>
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
                  x̄ เฉลี่ยรายด้าน
                </span>
              </div>

              <div className="h-[280px]">
                <Bar
                  data={{
                    labels: projectAnalysis.categories.map(c => {
                      const cleanName = c.category.split('. ')[1] || c.category;
                      return cleanName.length > 22 ? cleanName.slice(0, 22) + '...' : cleanName;
                    }),
                    datasets: [
                      {
                        label: 'คะแนนเฉลี่ย (x̄)',
                        data: projectAnalysis.categories.map(c => c.mean),
                        backgroundColor: [
                          'rgba(30, 58, 138, 0.85)',
                          'rgba(16, 185, 129, 0.85)',
                          'rgba(245, 158, 11, 0.85)',
                          'rgba(139, 92, 246, 0.85)',
                        ],
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: '#E2E8F0',
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      y: {
                        min: 3,
                        max: 5,
                        ticks: { stepSize: 0.5 },
                        grid: { color: '#F1F5F9' },
                      },
                      x: {
                        grid: { display: false },
                        ticks: { font: { size: 11 } },
                      },
                    },
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        callbacks: {
                          label: (context) => `คะแนนเฉลี่ย: ${context.parsed.y.toFixed(2)} (ระดับ${getInterpretation(context.parsed.y).text})`,
                        },
                      },
                    },
                  }}
                />
              </div>

              {/* Dimension Metrics summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs">
                {projectAnalysis.categories.map((c, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="text-slate-500 font-medium truncate">{c.category.split('. ')[1] || c.category}</p>
                    <div className="flex items-baseline space-x-1.5 mt-1">
                      <span className="text-base font-bold text-slate-900">{c.mean.toFixed(2)}</span>
                      <span className={`text-[10px] font-bold ${getInterpretation(c.mean).color}`}>
                        ({c.interpretation})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Respondent Roles Proportion Chart */}
            <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-bold text-slate-800 text-sm sm:text-base">สัดส่วนผู้ประเมิน</h3>
                  <PieIcon className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-xs text-slate-500 mb-3">จำแนกตามบทบาทและกลุ่มเป้าหมาย</p>

                <div className="h-[180px] relative flex items-center justify-center">
                  <Doughnut
                    data={roleProportionData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      cutout: '72%',
                      plugins: {
                        legend: { display: false },
                      },
                    }}
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-2xl font-bold text-slate-800">{projectAnalysis.totalCount}</span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">ผู้ตอบ</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1 mt-3 pt-2.5 border-t border-slate-100 text-xs">
                {[
                  { role: 'student' as UserRole, label: 'นักเรียน', count: projectAnalysis.roleCounts.student, color: 'bg-blue-500' },
                  { role: 'teacher' as UserRole, label: 'ครูและบุคลากร', count: projectAnalysis.roleCounts.teacher, color: 'bg-emerald-500' },
                  { role: 'parent' as UserRole, label: 'ผู้ปกครอง', count: projectAnalysis.roleCounts.parent, color: 'bg-amber-500' },
                  { role: 'board' as UserRole, label: 'คณะกรรมการ/ชุมชน', count: projectAnalysis.roleCounts.board, color: 'bg-purple-500' },
                ].map(item => (
                  <div key={item.role} className="flex items-center justify-between py-0.5">
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${item.color}`}></span>
                      <span className="text-slate-600 font-medium">{item.label}</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className="font-semibold text-slate-800">{item.count} คน</span>
                      <span className="text-slate-400 text-[10px]">
                        ({projectAnalysis.totalCount > 0 ? Math.round((item.count / projectAnalysis.totalCount) * 100) : 0}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>

            </div>

          </div>

          {/* Quick Insights Banner (High Density Dark Theme Box) */}
          <div className="bg-[#1e293b] rounded-xl p-4 sm:p-5 text-slate-200 border border-slate-700/80 shadow-xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400 text-slate-950">
                    ข้อมูลเชิงลึกสรุปสำหรับผู้บริหาร
                  </span>
                  <span className="text-xs text-slate-400">โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105</span>
                </div>
                <h4 className="text-sm sm:text-base font-bold text-white">
                  โครงการได้รับคะแนนความพึงพอใจภาพรวมระดับ "{projectAnalysis.overallInterpretation}" ({projectAnalysis.overallMean.toFixed(2)} / 5.00)
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                  กลุ่มครูและบุคลากรประเมินให้คะแนนเฉลี่ยสูงสุดที่ {projectAnalysis.roleMeans.teacher?.toFixed(2) || '-'} คะแนน 
                  ตามด้วยกลุ่มนักเรียน {projectAnalysis.roleMeans.student?.toFixed(2) || '-'} คะแนน และผู้ปกครอง {projectAnalysis.roleMeans.parent?.toFixed(2) || '-'} คะแนน
                  โดยด้านที่ได้รับความพึงพอใจสูงสุดคือ "{projectAnalysis.categories[0]?.category.split('. ')[1] || 'ด้านกระบวนการ'}"
                </p>
              </div>

              <button
                id="btn-view-role-comparison"
                onClick={() => setActiveAnalysisView('roles')}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3.5 py-2 rounded-lg text-xs shadow-xs transition-colors whitespace-nowrap flex-shrink-0"
              >
                <span>ดูการเปรียบเทียบ 3 กลุ่ม</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      )}

      {/* --- TAB CONTENT 2: IN-DEPTH ROLE COMPARISON (STUDENTS vs TEACHERS vs PARENTS) --- */}
      {activeAnalysisView === 'roles' && (
        <div className="space-y-4">
          
          <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800">
                    การเปรียบเทียบคะแนนเฉลี่ยระหว่างกลุ่มนักเรียน ครู และผู้ปกครอง
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  วิเคราะห์มิติความพึงพอใจจำแนกตามบทบาทผู้มีส่วนได้ส่วนเสีย (Students vs Teachers vs Parents)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500">สเกลคะแนน: 1.00 - 5.00</span>
              </div>
            </div>

            {/* Role Comparison KPI Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 mb-6">
              {[
                { 
                  role: 'student' as UserRole, 
                  label: 'กลุ่มนักเรียน (Student)', 
                  mean: projectAnalysis.roleMeans.student, 
                  count: projectAnalysis.roleCounts.student,
                  color: 'border-blue-500/40 bg-blue-50/40 text-blue-900',
                  badge: 'bg-blue-600 text-white'
                },
                { 
                  role: 'teacher' as UserRole, 
                  label: 'กลุ่มครูและบุคลากร (Teacher)', 
                  mean: projectAnalysis.roleMeans.teacher, 
                  count: projectAnalysis.roleCounts.teacher,
                  color: 'border-emerald-500/40 bg-emerald-50/40 text-emerald-900',
                  badge: 'bg-emerald-600 text-white'
                },
                { 
                  role: 'parent' as UserRole, 
                  label: 'กลุ่มผู้ปกครอง (Parent)', 
                  mean: projectAnalysis.roleMeans.parent, 
                  count: projectAnalysis.roleCounts.parent,
                  color: 'border-amber-500/40 bg-amber-50/40 text-amber-900',
                  badge: 'bg-amber-600 text-white'
                },
                { 
                  role: 'board' as UserRole, 
                  label: 'คณะกรรมการ/ชุมชน (Board)', 
                  mean: projectAnalysis.roleMeans.board, 
                  count: projectAnalysis.roleCounts.board,
                  color: 'border-purple-500/40 bg-purple-50/40 text-purple-900',
                  badge: 'bg-purple-600 text-white'
                },
              ].map(card => (
                <div key={card.role} className={`rounded-xl p-4 border ${card.color} shadow-2xs`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold">{card.label}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${card.badge}`}>
                      {card.count} คน
                    </span>
                  </div>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-2xl font-black">
                      {card.mean > 0 ? card.mean.toFixed(2) : '-'}
                    </span>
                    <span className="text-xs text-slate-500">/ 5.00</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 font-medium">
                    ระดับ{getInterpretation(card.mean).text}
                  </p>
                </div>
              ))}
            </div>

            {/* Charts Grid: Grouped Bar & Radar */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Grouped Bar Chart */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-slate-800 text-sm">
                    แผนภูมิแท่งเปรียบเทียบคะแนนแต่ละด้านตามกลุ่มผู้ประเมิน
                  </h4>
                  <span className="text-[11px] font-semibold text-slate-500">Grouped Bar Chart</span>
                </div>
                <div className="h-[320px]">
                  <Bar
                    data={roleComparisonChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: {
                        y: {
                          min: 3,
                          max: 5,
                          ticks: { stepSize: 0.5 },
                          grid: { color: '#E2E8F0' },
                        },
                        x: {
                          grid: { display: false },
                          ticks: { font: { size: 10 } },
                        },
                      },
                      plugins: {
                        legend: {
                          position: 'top',
                          labels: { boxWidth: 12, font: { size: 11 } },
                        },
                      },
                    }}
                  />
                </div>
              </div>

              {/* Radar Chart */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-slate-800 text-sm">
                    แผนภูมิเรดาร์ความพึงพอใจ 360 องศา
                  </h4>
                  <span className="text-[11px] font-semibold text-slate-500">Radar Analysis</span>
                </div>
                <div className="h-[300px] flex items-center justify-center">
                  <Radar
                    data={roleRadarChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: {
                        r: {
                          min: 3,
                          max: 5,
                          ticks: { stepSize: 0.5, font: { size: 10 } },
                          pointLabels: { font: { size: 11, weight: 'bold' } },
                        },
                      },
                      plugins: {
                        legend: {
                          position: 'bottom',
                          labels: { boxWidth: 12, font: { size: 11 } },
                        },
                      },
                    }}
                  />
                </div>
                <p className="text-center text-[11px] text-slate-500 mt-2">
                  เปรียบเทียบความสอดคล้องของมุมมองระหว่างนักเรียน ครู และผู้ปกครองในแต่ละมิติ
                </p>
              </div>

            </div>

            {/* In-depth Role Breakdown Table */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">มิติการประเมิน</th>
                    <th className="py-3 px-3 text-center text-blue-700">นักเรียน (x̄)</th>
                    <th className="py-3 px-3 text-center text-emerald-700">ครู/บุคลากร (x̄)</th>
                    <th className="py-3 px-3 text-center text-amber-700">ผู้ปกครอง (x̄)</th>
                    <th className="py-3 px-3 text-center">ภาพรวม (x̄)</th>
                    <th className="py-3 px-3 text-center">ระดับผลประเมิน</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {projectAnalysis.categories.map((cat, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {cat.category}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-blue-800">
                        {cat.byRole.student ? cat.byRole.student.toFixed(2) : '-'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-emerald-800">
                        {cat.byRole.teacher ? cat.byRole.teacher.toFixed(2) : '-'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-amber-800">
                        {cat.byRole.parent ? cat.byRole.parent.toFixed(2) : '-'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-black text-slate-900 bg-slate-50/50">
                        {cat.mean.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold ${getInterpretation(cat.mean).bg} ${getInterpretation(cat.mean).color}`}>
                          {cat.interpretation}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {/* --- TAB CONTENT 3: TIMELINE & TREND ANALYTICS (MONTHLY / QUARTERLY) --- */}
      {activeAnalysisView === 'trends' && (
        <div className="space-y-6">
          
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="p-1.5 rounded-lg bg-blue-50 text-blue-800">
                    <TrendingUp className="w-5 h-5" />
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">
                    การแสดงแนวโน้มคะแนนเฉลี่ยรายเดือนหรือรายไตรมาส
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  ติดตามความเปลี่ยนแปลงของคะแนนความพึงพอใจตลอดช่วงเวลาจัดกิจกรรมและการดำเนินงาน
                </p>
              </div>

              {/* Period Selector (Monthly vs Quarterly) */}
              <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 self-start sm:self-auto">
                <button
                  id="btn-period-monthly"
                  onClick={() => setTimelinePeriod('monthly')}
                  className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    timelinePeriod === 'monthly'
                      ? 'bg-white text-blue-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>รายเดือน (Monthly)</span>
                </button>
                <button
                  id="btn-period-quarterly"
                  onClick={() => setTimelinePeriod('quarterly')}
                  className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    timelinePeriod === 'quarterly'
                      ? 'bg-white text-blue-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>รายไตรมาส (Quarterly)</span>
                </button>
              </div>
            </div>

            {/* Timeline Line Chart with Chart.js */}
            <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold text-slate-800 text-sm">
                  กราฟแสดงแนวโน้มคะแนนเฉลี่ยความพึงพอใจ ({timelinePeriod === 'monthly' ? 'รายเดือน' : 'รายไตรมาส'})
                </h4>
                <span className="text-xs font-medium text-slate-500">
                  หน่วย: คะแนนเฉลี่ย (x̄ เต็ม 5)
                </span>
              </div>

              <div className="h-[340px]">
                <Line
                  data={timelineChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      y: {
                        min: 3.5,
                        max: 5,
                        ticks: { stepSize: 0.25 },
                        grid: { color: '#E2E8F0' },
                      },
                      x: {
                        grid: { color: '#F1F5F9' },
                        ticks: { font: { size: 11, weight: 'bold' } },
                      },
                    },
                    plugins: {
                      legend: {
                        position: 'top',
                        labels: { boxWidth: 14, font: { size: 11 } },
                      },
                      tooltip: {
                        mode: 'index',
                        intersect: false,
                      },
                    },
                  }}
                />
              </div>
            </div>

            {/* Timeline Data Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">ช่วงเวลา</th>
                    <th className="py-3 px-3 text-center">จำนวนผู้ตอบ (คน)</th>
                    <th className="py-3 px-3 text-center text-blue-900 font-bold">คะแนนเฉลี่ยภาพรวม (x̄)</th>
                    <th className="py-3 px-3 text-center text-blue-700">นักเรียน (x̄)</th>
                    <th className="py-3 px-3 text-center text-emerald-700">ครู/บุคลากร (x̄)</th>
                    <th className="py-3 px-3 text-center text-amber-700">ผู้ปกครอง (x̄)</th>
                    <th className="py-3 px-3 text-center">ระดับคุณภาพ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {timelineData.map((t, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-slate-900">{t.label}</td>
                      <td className="py-2.5 px-3 text-center font-medium text-slate-700">{t.totalResponses}</td>
                      <td className="py-2.5 px-3 text-center font-black text-blue-950 bg-blue-50/50">
                        {t.overallMean.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-blue-700">
                        {t.studentMean ? t.studentMean.toFixed(2) : '-'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-emerald-700">
                        {t.teacherMean ? t.teacherMean.toFixed(2) : '-'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-amber-700">
                        {t.parentMean ? t.parentMean.toFixed(2) : '-'}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold ${getInterpretation(t.overallMean).bg} ${getInterpretation(t.overallMean).color}`}>
                          {getInterpretation(t.overallMean).text}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {/* --- TAB CONTENT 4: QUESTIONS BREAKDOWN (x̄, S.D., DISTRIBUTIONS) --- */}
      {activeAnalysisView === 'questions' && (
        <div className="space-y-6">
          
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  ผลการประเมินจำแนกรายข้อ (Mean, S.D. และการกระจายของคะแนน)
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  ตามมาตรฐานการประกันคุณภาพการศึกษาภายในสถานศึกษา สพฐ.
                </p>
              </div>

              <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span>ระดับ 5: มากที่สุด</span>
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-500 ml-2"></span>
                <span>ระดับ 4: มาก</span>
              </div>
            </div>

            <div className="space-y-4">
              {projectAnalysis.categories.map((cat, catIdx) => (
                <div key={catIdx} className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="bg-slate-100/90 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <h4 className="font-bold text-slate-800 text-sm sm:text-base">
                      {cat.category}
                    </h4>
                    <div className="flex items-center space-x-3 text-xs font-bold">
                      <span className="text-slate-600">x̄ เฉลี่ยหมวด: <strong className="text-blue-900">{cat.mean.toFixed(2)}</strong></span>
                      <span className="text-slate-600">S.D.: {cat.sd.toFixed(2)}</span>
                      <span className={`px-2 py-0.5 rounded ${getInterpretation(cat.mean).bg} ${getInterpretation(cat.mean).color}`}>
                        {cat.interpretation}
                      </span>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 bg-white">
                    {cat.questions.map((qAnalysis, qIdx) => {
                      const totalQResponses = qAnalysis.responsesCount || 1;
                      return (
                        <div key={qAnalysis.question.id} className="p-4 hover:bg-slate-50/60 transition-colors">
                          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                            
                            <div className="space-y-1 max-w-xl">
                              <div className="flex items-start space-x-2">
                                <span className="font-bold text-blue-900 text-xs bg-blue-50 px-1.5 py-0.5 rounded flex-shrink-0">
                                  ข้อ {qIdx + 1}
                                </span>
                                <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
                                  {qAnalysis.question.text}
                                </p>
                              </div>

                              {/* Rating Distribution Mini-bar */}
                              <div className="flex items-center space-x-2 pt-1">
                                <span className="text-[11px] text-slate-400">การกระจายคะแนน:</span>
                                <div className="flex items-center h-2.5 w-44 rounded-full overflow-hidden bg-slate-100">
                                  <div style={{ width: `${(qAnalysis.distribution[5] / totalQResponses) * 100}%` }} className="bg-emerald-500 h-full" title={`5 ดาว: ${qAnalysis.distribution[5]}`} />
                                  <div style={{ width: `${(qAnalysis.distribution[4] / totalQResponses) * 100}%` }} className="bg-blue-500 h-full" title={`4 ดาว: ${qAnalysis.distribution[4]}`} />
                                  <div style={{ width: `${(qAnalysis.distribution[3] / totalQResponses) * 100}%` }} className="bg-amber-400 h-full" title={`3 ดาว: ${qAnalysis.distribution[3]}`} />
                                  <div style={{ width: `${(qAnalysis.distribution[2] / totalQResponses) * 100}%` }} className="bg-orange-400 h-full" title={`2 ดาว: ${qAnalysis.distribution[2]}`} />
                                  <div style={{ width: `${(qAnalysis.distribution[1] / totalQResponses) * 100}%` }} className="bg-rose-500 h-full" title={`1 ดาว: ${qAnalysis.distribution[1]}`} />
                                </div>
                                <span className="text-[11px] text-emerald-700 font-bold">
                                  5★ ({Math.round((qAnalysis.distribution[5] / totalQResponses) * 100)}%)
                                </span>
                              </div>
                            </div>

                            {/* Stat Numbers */}
                            <div className="flex items-center space-x-4 self-end lg:self-auto text-right">
                              <div>
                                <p className="text-[10px] text-slate-400 font-semibold uppercase">คะแนนเฉลี่ย (x̄)</p>
                                <p className="text-lg font-black text-slate-900">{qAnalysis.mean.toFixed(2)}</p>
                              </div>
                              <div>
                                <p className="text-[10px] text-slate-400 font-semibold uppercase">ส่วนเบี่ยงเบน (S.D.)</p>
                                <p className="text-sm font-bold text-slate-600">{qAnalysis.sd.toFixed(2)}</p>
                              </div>
                              <div>
                                <p className="text-[10px] text-slate-400 font-semibold uppercase">แปลผล</p>
                                <span className={`inline-flex px-2.5 py-1 rounded-md text-xs font-bold ${getInterpretation(qAnalysis.mean).bg} ${getInterpretation(qAnalysis.mean).color}`}>
                                  {qAnalysis.interpretation}
                                </span>
                              </div>
                            </div>

                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>
      )}

      {/* --- TAB CONTENT 5: QUALITATIVE FEEDBACK & SUGGESTIONS --- */}
      {activeAnalysisView === 'feedback' && (
        <div className="space-y-6">
          
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  ข้อเสนอแนะและความคิดเห็นเพิ่มเติมเพื่อการพัฒนา
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  รวบรวมข้อคิดเห็นจากผู้ตอบแบบประเมินสำหรับนำไปปรับปรุงโครงการในรอบต่อไป
                </p>
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="input-search-feedback"
                  type="text"
                  placeholder="ค้นหาข้อความ / ชื่อผู้ตอบ..."
                  value={feedbackSearch}
                  onChange={e => setFeedbackSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {suggestionsList.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-500">ยังไม่มีข้อเสนอแนะที่ตรงกับเงื่อนไขการค้นหา</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {suggestionsList.map((item, idx) => (
                  <div key={item.id || idx} className="bg-slate-50/80 rounded-xl p-4 border border-slate-200/80 flex flex-col justify-between">
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium mb-3">
                      "{item.suggestions}"
                    </p>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/60">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.role === 'student' ? 'bg-blue-100 text-blue-800' :
                          item.role === 'teacher' ? 'bg-emerald-100 text-emerald-800' :
                          item.role === 'parent' ? 'bg-amber-100 text-amber-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {ROLE_LABELS[item.role]}
                        </span>
                        <span className="text-slate-600 font-semibold text-[11px] truncate max-w-[140px]">
                          {item.respondentName || item.gradeLevel || 'ผู้ตอบไม่ระบุชื่อ'}
                        </span>
                      </div>
                      <span className="text-slate-400 text-[10px]">
                        {new Date(item.submittedAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
};

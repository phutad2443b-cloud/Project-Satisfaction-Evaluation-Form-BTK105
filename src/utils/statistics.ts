import { EvaluationResponse, Project, Question, UserRole } from '../types';

export const ROLE_LABELS: Record<UserRole, string> = {
  student: 'นักเรียน',
  teacher: 'ครูและบุคลากร',
  parent: 'ผู้ปกครอง',
  board: 'คณะกรรมการสถานศึกษา/ชุมชน',
};

export const ROLE_COLORS: Record<UserRole, string> = {
  student: '#3B82F6', // Blue
  teacher: '#10B981', // Emerald
  parent: '#F59E0B',  // Amber
  board: '#8B5CF6',   // Purple
};

export function getInterpretation(score: number): { text: string; color: string; bg: string } {
  if (score >= 4.51) return { text: 'มากที่สุด', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' };
  if (score >= 3.51) return { text: 'มาก', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' };
  if (score >= 2.51) return { text: 'ปานกลาง', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' };
  if (score >= 1.51) return { text: 'น้อย', color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200' };
  return { text: 'น้อยที่สุด', color: 'text-rose-700', bg: 'bg-rose-50 border-rose-200' };
}

export function calculateMeanAndSD(values: number[]): { mean: number; sd: number } {
  if (!values || values.length === 0) return { mean: 0, sd: 0 };
  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean = sum / values.length;
  
  if (values.length === 1) return { mean: Number(mean.toFixed(2)), sd: 0 };
  
  const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (values.length - 1);
  const sd = Math.sqrt(variance);
  
  return {
    mean: Number(mean.toFixed(2)),
    sd: Number(sd.toFixed(2)),
  };
}

export interface QuestionAnalysis {
  question: Question;
  responsesCount: number;
  mean: number;
  sd: number;
  interpretation: string;
  levelColor: string;
  distribution: { [score: number]: number };
  byRole: Record<UserRole, { count: number; mean: number; sd: number }>;
}

export interface CategoryAnalysis {
  category: string;
  mean: number;
  sd: number;
  interpretation: string;
  questions: QuestionAnalysis[];
  byRole: Record<UserRole, number>;
}

export function analyzeProjectEvaluations(
  project: Project,
  responses: EvaluationResponse[]
): {
  totalCount: number;
  overallMean: number;
  overallSD: number;
  overallInterpretation: string;
  categories: CategoryAnalysis[];
  questions: QuestionAnalysis[];
  roleCounts: Record<UserRole, number>;
  roleMeans: Record<UserRole, number>;
} {
  const projectResponses = responses.filter(r => r.projectId === project.id);
  const totalCount = projectResponses.length;

  const roleCounts: Record<UserRole, number> = {
    student: 0,
    teacher: 0,
    parent: 0,
    board: 0,
  };

  const roleAllScores: Record<UserRole, number[]> = {
    student: [],
    teacher: [],
    parent: [],
    board: [],
  };

  projectResponses.forEach(r => {
    roleCounts[r.role] = (roleCounts[r.role] || 0) + 1;
    Object.values(r.ratings).forEach(score => {
      if (typeof score === 'number' && score >= 1 && score <= 5) {
        roleAllScores[r.role].push(score);
      }
    });
  });

  const roleMeans: Record<UserRole, number> = {
    student: calculateMeanAndSD(roleAllScores.student).mean,
    teacher: calculateMeanAndSD(roleAllScores.teacher).mean,
    parent: calculateMeanAndSD(roleAllScores.parent).mean,
    board: calculateMeanAndSD(roleAllScores.board).mean,
  };

  const allScores: number[] = [];
  const questionAnalyses: QuestionAnalysis[] = project.questions.map(q => {
    const scores = projectResponses
      .map(r => r.ratings[q.id])
      .filter((s): s is number => typeof s === 'number' && s >= 1 && s <= 5);
    
    allScores.push(...scores);
    const { mean, sd } = calculateMeanAndSD(scores);
    const interp = getInterpretation(mean);

    const distribution: { [score: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    scores.forEach(s => {
      if (distribution[s] !== undefined) distribution[s]++;
    });

    const byRole: Record<UserRole, { count: number; mean: number; sd: number }> = {
      student: { count: 0, mean: 0, sd: 0 },
      teacher: { count: 0, mean: 0, sd: 0 },
      parent: { count: 0, mean: 0, sd: 0 },
      board: { count: 0, mean: 0, sd: 0 },
    };

    (['student', 'teacher', 'parent', 'board'] as UserRole[]).forEach(role => {
      const rScores = projectResponses
        .filter(r => r.role === role)
        .map(r => r.ratings[q.id])
        .filter((s): s is number => typeof s === 'number' && s >= 1 && s <= 5);
      
      const stats = calculateMeanAndSD(rScores);
      byRole[role] = {
        count: rScores.length,
        mean: stats.mean,
        sd: stats.sd,
      };
    });

    return {
      question: q,
      responsesCount: scores.length,
      mean,
      sd,
      interpretation: interp.text,
      levelColor: interp.color,
      distribution,
      byRole,
    };
  });

  const overall = calculateMeanAndSD(allScores);
  const overallInterp = getInterpretation(overall.mean);

  // Group by category
  const categoriesList = project.categories && project.categories.length > 0
    ? project.categories
    : Array.from(new Set(project.questions.map(q => q.category)));

  const categoryAnalyses: CategoryAnalysis[] = categoriesList.map(catName => {
    const catQuestions = questionAnalyses.filter(qa => qa.question.category === catName);
    const catScores: number[] = [];
    
    projectResponses.forEach(r => {
      catQuestions.forEach(q => {
        const s = r.ratings[q.question.id];
        if (typeof s === 'number' && s >= 1 && s <= 5) catScores.push(s);
      });
    });

    const { mean, sd } = calculateMeanAndSD(catScores);
    const interp = getInterpretation(mean);

    const byRole: Record<UserRole, number> = {
      student: 0,
      teacher: 0,
      parent: 0,
      board: 0,
    };

    (['student', 'teacher', 'parent', 'board'] as UserRole[]).forEach(role => {
      const rScores: number[] = [];
      projectResponses.filter(r => r.role === role).forEach(r => {
        catQuestions.forEach(q => {
          const s = r.ratings[q.question.id];
          if (typeof s === 'number' && s >= 1 && s <= 5) rScores.push(s);
        });
      });
      byRole[role] = calculateMeanAndSD(rScores).mean;
    });

    return {
      category: catName,
      mean,
      sd,
      interpretation: interp.text,
      questions: catQuestions,
      byRole,
    };
  });

  return {
    totalCount,
    overallMean: overall.mean,
    overallSD: overall.sd,
    overallInterpretation: overallInterp.text,
    categories: categoryAnalyses,
    questions: questionAnalyses,
    roleCounts,
    roleMeans,
  };
}

export function computeTimelineTrends(responses: EvaluationResponse[], period: 'monthly' | 'quarterly' = 'monthly') {
  if (responses.length === 0) return [];

  const grouped: Record<string, { label: string; scores: number[]; roleScores: Record<UserRole, number[]> }> = {};

  const monthNamesThai = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];

  responses.forEach(r => {
    const date = new Date(r.submittedAt);
    if (isNaN(date.getTime())) return;

    const yearBE = date.getFullYear() + 543;
    const month = date.getMonth();
    
    let key = '';
    let label = '';

    if (period === 'monthly') {
      key = `${date.getFullYear()}-${String(month + 1).padStart(2, '0')}`;
      label = `${monthNamesThai[month]} ${String(yearBE).slice(-2)}`;
    } else {
      const quarter = Math.floor(month / 3) + 1;
      key = `${date.getFullYear()}-Q${quarter}`;
      label = `ไตรมาส ${quarter}/${yearBE}`;
    }

    if (!grouped[key]) {
      grouped[key] = {
        label,
        scores: [],
        roleScores: { student: [], teacher: [], parent: [], board: [] },
      };
    }

    Object.values(r.ratings).forEach(score => {
      if (typeof score === 'number' && score >= 1 && score <= 5) {
        grouped[key].scores.push(score);
        grouped[key].roleScores[r.role].push(score);
      }
    });
  });

  const sortedKeys = Object.keys(grouped).sort();
  return sortedKeys.map(key => {
    const item = grouped[key];
    const overallStats = calculateMeanAndSD(item.scores);
    return {
      key,
      label: item.label,
      totalResponses: item.scores.length,
      overallMean: overallStats.mean,
      studentMean: calculateMeanAndSD(item.roleScores.student).mean,
      teacherMean: calculateMeanAndSD(item.roleScores.teacher).mean,
      parentMean: calculateMeanAndSD(item.roleScores.parent).mean,
      boardMean: calculateMeanAndSD(item.roleScores.board).mean,
    };
  });
}

export function exportToCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  // Add UTF-8 BOM so Microsoft Excel renders Thai text properly
  const BOM = '\uFEFF';
  const csvContent = BOM + [
    headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(','),
    ...rows.map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

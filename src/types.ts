export type UserRole = 'student' | 'teacher' | 'parent' | 'board';

export interface RoleConfig {
  id: UserRole;
  label: string;
  badgeColor: string;
  icon: string;
}

export interface Question {
  id: string;
  category: string;
  text: string;
  required?: boolean;
  type: 'rating' | 'text';
}

export interface Project {
  id: string;
  code: string;
  title: string;
  description: string;
  academicYear: string;
  department: string;
  responsiblePerson: string;
  targetResponses: number;
  isOpen: boolean;
  startDate: string;
  endDate: string;
  categories: string[];
  questions: Question[];
}

export interface EvaluationResponse {
  id: string;
  projectId: string;
  submittedAt: string; // ISO string
  role: UserRole;
  respondentName?: string;
  gradeLevel?: string;
  ratings: Record<string, number>; // questionId -> 1..5
  suggestions?: string;
  syncedToGoogleSheets?: boolean;
}

export interface SchoolSettings {
  schoolName: string;
  affiliation: string;
  district: string;
  province: string;
  logoUrl: string;
  primaryColor: string;
  accentColor: string;
  themePreset: 'pink-sky' | 'royal-blue' | 'emerald' | 'crimson' | 'sky' | 'purple';
  googleSheetWebhookUrl: string;
  googleSheetId: string;
  googleSheetName: string;
  adminPasswordHash: string;
}

export interface SystemUser {
  id: string;
  username: string;
  name: string;
  role: 'admin' | 'staff' | 'viewer';
  department: string;
  email: string;
}

export interface StatisticalSummary {
  mean: number;
  sd: number;
  interpretation: string;
  levelColor: string;
}

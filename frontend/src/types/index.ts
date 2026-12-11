export type Role =
  | 'SuperAdmin'
  | 'School Admin'
  | 'Director'
  | 'Teacher'
  | 'Accountant'
  | 'Parent'
  | 'Student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  schoolId: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: { page: number; limit: number; total: number };
}

export interface DashboardOverview {
  counts: { students: number; teachers: number; parents: number; classes: number };
  finance: { collected: number; paymentCount: number };
  attendance: { total: number; present: number; rate: number };
  pedagogy: { assessments: number; average: number };
}

export interface RiskAlert {
  studentId: string;
  studentName: string;
  score: number;
  severity: 'low' | 'medium' | 'high';
  reasons: string[];
}

export interface AnswerKey {
  [questionNumber: number]: string; // "1": "A", "2": "C"
}

export interface ExamResult {
  id: string;
  timestamp: number;
  score: number;
  maxScore: number;
  answers: Record<string, string>; // Student's answers
  examName: string;
}

export interface Student {
  id: string;
  name: string;
  totalScore: number; // Cumulative score
  examsTaken: number;
  history: ExamResult[];
}

export type ViewState = 'dashboard' | 'scan' | 'students' | 'settings' | 'details' | 'create-exam';

export interface ScanResponse {
  studentId: string | null;
  studentName: string | null;
  answers: Record<string, string>;
}
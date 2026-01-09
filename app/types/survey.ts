export type QuestionType = "multiple_choice" | "multiple_select";

export interface QuestionOption {
  label: string;
  value: string;
  imageUrl?: string; // Optional image URL for category descriptions
}

export interface Question {
  id: string;
  questionText: string;
  questionType: QuestionType;
  options: string[] | QuestionOption[]; // Support both string[] (backward compatible) and QuestionOption[]
  required: boolean;
  order: number;
  isActive: boolean;
  showImages?: boolean; // Whether to display images for options
}

export interface SurveyResponse {
  questionId: string;
  answer: string | string[];
}

export interface SurveyProgress {
  sessionToken: string;
  responses: SurveyResponse[];
  lastSaved: Date;
}

export interface SessionData {
  sessionToken: string;
  expiresAt: Date;
}

export interface AdminStats {
  totalResponses: number;
  completedSessions: number;
  completionRate: number;
  questionStats: QuestionStat[];
}

export interface QuestionStat {
  questionId: string;
  questionText: string;
  questionType: QuestionType;
  totalResponses: number;
  distribution: { [key: string]: number };
}

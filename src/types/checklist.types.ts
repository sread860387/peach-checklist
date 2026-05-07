/**
 * PEACH Checklist Types
 * Type definitions for the PEACH sustainability checklist system
 */

// Department names
export type Department =
  | 'Producer'
  | 'Sustainability'
  | 'Accounting'
  | 'Assistant Directors'
  | 'Art'
  | 'Camera'
  | 'Catering'
  | 'Construction'
  | 'Costume'
  | 'Craft Services'
  | 'Electric'
  | 'Greens'
  | 'Hair & Makeup'
  | 'Locations'
  | 'Production Office'
  | 'Props'
  | 'Set Decoration'
  | 'Sound'
  | 'Special Effects'
  | 'Transportation';

// Impact categories
export type ImpactCategory =
  | 'Energy'
  | 'Materials & Circularity'
  | 'Communications & Leadership'
  | 'Other';

// Answer types
export type AnswerType =
  | 'yes-no-na'           // Standard yes/no/n/a dropdown
  | 'percentage'          // Percentage range (e.g., "50-100%")
  | 'text'                // Text input
  | 'number';             // Numeric input

// Question definition
export interface Question {
  id: number | string;
  department: Department;
  code: string;                    // e.g., "PD1", "CAT1"
  questionText: string;
  basePoints: number;
  innovationPoints?: number;       // Optional innovation bonus points
  answerType?: AnswerType;         // Default: yes-no-na
  percentageOptions?: string[];    // For percentage questions
  impactCategory?: ImpactCategory; // Default: determined by department
  requiresDocumentation?: boolean;
  documentationPrompt?: string;
  requirementText?: string;        // Context/guidance from Excel requirement column
}

// File attachment for documentation
export interface FileAttachment {
  id: string;                      // Unique ID for the file
  fileName: string;                // Original file name
  fileType: string;                // MIME type (e.g., 'image/jpeg')
  fileSize: number;                // Size in bytes
  base64Data: string;              // Base64 encoded file data
  uploadedAt: Date;
}

// Answer for a single question
export interface Answer {
  questionId: number | string;

  // Two-Phase Answers
  prepAnswer: string | null;       // 'yes' | 'no' | 'na' - What was PLANNED in prep
  wrapAnswer: string | null;       // 'yes' | 'no' | 'na' | 'not-yet' - What was COMPLETED by wrap

  // Legacy fields (for backward compatibility)
  prepChecked?: boolean;            // Deprecated
  wrapChecked?: boolean;            // Deprecated
  answer?: string | null;           // Deprecated - use wrapAnswer

  // Documentation
  documentation?: string;          // Evidence or explanation
  attachments?: FileAttachment[];  // Uploaded files (images, PDFs, etc.)
  naExplanation?: string;          // Required if prepAnswer or wrapAnswer is 'na'

  // Tracking
  pointsEarned: number;
  innovationPointsEarned: number;
  answeredBy?: string;             // User who filled this out
  answeredAt?: Date;
  lastModified?: Date;
}

// Department progress summary
export interface DepartmentProgress {
  department: Department;
  totalQuestions: number;
  answeredQuestions: number;
  prepCheckedCount: number;
  wrapCheckedCount: number;
  pointsEarned: number;
  pointsAvailable: number;
  adjustedPointsAvailable: number; // After N/A adjustments
  percentage: number;
  innovationPoints: number;
}

// Impact category score
export interface CategoryScore {
  category: ImpactCategory;
  questionsCount: number;
  pointsEarned: number;
  pointsAvailable: number;
  adjustedPointsAvailable: number;
  percentage: number;
}

// Overall score summary
export interface OverallScore {
  basePoints: number;                // 275 total
  adjustedAvailablePoints: number;   // Base - N/A points
  totalPointsEarned: number;
  percentage: number;
  innovationPoints: number;
  naAnswersCount: number;

  // Breakdowns
  byImpactCategory: CategoryScore[];
  byDepartment: DepartmentProgress[];

  // Metadata
  lastUpdated: Date;
  completionStatus: 'not-started' | 'in-progress' | 'completed';
}

// Checklist state (for Zustand store)
export interface ChecklistState {
  questions: Question[];
  answers: Record<string | number, Answer>; // Keyed by question ID

  // Actions
  updateAnswer: (questionId: number | string, answer: Partial<Answer>) => void;
  togglePrep: (questionId: number | string) => void;
  toggleWrap: (questionId: number | string) => void;
  setDocumentation: (questionId: number | string, documentation: string) => void;
  clearAnswer: (questionId: number | string) => void;
  clearAll: () => void;

  // Computed values
  getOverallScore: () => OverallScore;
  getDepartmentProgress: (department: Department) => DepartmentProgress;
  getCategoryScore: (category: ImpactCategory) => CategoryScore;
}

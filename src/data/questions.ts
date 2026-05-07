/**
 * PEACH Questions Database
 * All 164 questions extracted from PEACH v2.0 Final.xlsx
 */

import type { Question } from '../types/checklist.types';
import questionsData from './questions.json';

// Cast the imported JSON to the Question type
export const questions: Question[] = questionsData as Question[];

// Helper functions to access questions
export function getQuestionById(id: number | string): Question | undefined {
  return questions.find(q => q.id === id);
}

export function getQuestionsByDepartment(department: string): Question[] {
  return questions.filter(q => q.department === department);
}

export function getAllDepartments(): string[] {
  const depts = new Set(questions.map(q => q.department));
  return Array.from(depts).sort();
}

export function getTotalBasePoints(): number {
  return questions.reduce((sum, q) => sum + (q.basePoints || 0), 0);
}

export function getInnovationQuestions(): Question[] {
  return questions.filter(q => q.innovationPoints && q.innovationPoints > 0);
}

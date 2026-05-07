/**
 * Checklist Store
 * Main state management for PEACH checklist answers and scoring
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Answer,
  ChecklistState,
  OverallScore,
  DepartmentProgress,
  CategoryScore,
  Department,
  ImpactCategory
} from '../types/checklist.types';
import { questions } from '../data/questions';

interface ChecklistStoreState extends ChecklistState {}

// Helper to revive Date objects
const reviveDates = (key: string, value: any) => {
  const dateFields = ['answeredAt', 'lastModified'];
  if (dateFields.includes(key) && typeof value === 'string') {
    return new Date(value);
  }
  return value;
};

// Initialize empty answer for a question
const createEmptyAnswer = (questionId: number | string): Answer => ({
  questionId,
  prepAnswer: null,
  wrapAnswer: null,
  pointsEarned: 0,
  innovationPointsEarned: 0
});

export const useChecklistStore = create<ChecklistStoreState>()(
  persist(
    (set, get) => ({
      questions,
      answers: {},

      updateAnswer: (questionId, answerUpdate) => {
        const { answers } = get();
        const currentAnswer = answers[questionId] || createEmptyAnswer(questionId);
        const question = questions.find(q => q.id === questionId);

        if (!question) return;

        // Calculate points based on wrap answer (what was actually completed)
        let pointsEarned = 0;
        let innovationPointsEarned = 0;

        const newWrapAnswer = answerUpdate.wrapAnswer !== undefined
          ? answerUpdate.wrapAnswer
          : currentAnswer.wrapAnswer;

        // Points are earned for 'yes' answers in the wrap phase
        if (newWrapAnswer === 'yes') {
          pointsEarned = question.basePoints || 0;
          if (question.innovationPoints) {
            innovationPointsEarned = question.innovationPoints;
          }
        }

        set({
          answers: {
            ...answers,
            [questionId]: {
              ...currentAnswer,
              ...answerUpdate,
              pointsEarned,
              innovationPointsEarned,
              lastModified: new Date()
            }
          }
        });
      },

      togglePrep: (questionId) => {
        const { answers } = get();
        const currentAnswer = answers[questionId] || createEmptyAnswer(questionId);

        set({
          answers: {
            ...answers,
            [questionId]: {
              ...currentAnswer,
              prepChecked: !currentAnswer.prepChecked,
              lastModified: new Date()
            }
          }
        });
      },

      toggleWrap: (questionId) => {
        const { answers } = get();
        const currentAnswer = answers[questionId] || createEmptyAnswer(questionId);

        set({
          answers: {
            ...answers,
            [questionId]: {
              ...currentAnswer,
              wrapChecked: !currentAnswer.wrapChecked,
              lastModified: new Date()
            }
          }
        });
      },

      setDocumentation: (questionId, documentation) => {
        const { answers } = get();
        const currentAnswer = answers[questionId] || createEmptyAnswer(questionId);

        set({
          answers: {
            ...answers,
            [questionId]: {
              ...currentAnswer,
              documentation,
              lastModified: new Date()
            }
          }
        });
      },

      clearAnswer: (questionId) => {
        const { answers } = get();
        const newAnswers = { ...answers };
        delete newAnswers[questionId];

        set({ answers: newAnswers });
      },

      clearAll: () => {
        set({ answers: {} });
      },

      getOverallScore: (): OverallScore => {
        const { answers } = get();

        let totalPointsEarned = 0;
        let innovationPoints = 0;
        let naAnswersCount = 0;
        let adjustedAvailablePoints = 0;

        questions.forEach(q => {
          const answer = answers[q.id];
          const basePoints = q.basePoints || 0;

          // Use wrap answer for scoring (what was actually completed)
          if (answer?.wrapAnswer === 'na') {
            naAnswersCount++;
            // Don't count N/A questions in available points
          } else {
            adjustedAvailablePoints += basePoints;
            if (answer?.wrapAnswer === 'yes') {
              totalPointsEarned += basePoints;
              if (q.innovationPoints && answer.innovationPointsEarned) {
                innovationPoints += answer.innovationPointsEarned;
              }
            }
          }
        });

        const percentage = adjustedAvailablePoints > 0
          ? (totalPointsEarned / adjustedAvailablePoints) * 100
          : 0;

        // Calculate completion status (based on wrap answers)
        const answeredCount = Object.values(answers).filter(a => a.wrapAnswer !== null && a.wrapAnswer !== undefined).length;
        let completionStatus: 'not-started' | 'in-progress' | 'completed' = 'not-started';
        if (answeredCount === 0) {
          completionStatus = 'not-started';
        } else if (answeredCount < questions.length) {
          completionStatus = 'in-progress';
        } else {
          completionStatus = 'completed';
        }

        return {
          basePoints: questions.reduce((sum, q) => sum + (q.basePoints || 0), 0),
          adjustedAvailablePoints,
          totalPointsEarned,
          percentage,
          innovationPoints,
          naAnswersCount,
          byImpactCategory: [], // TODO: implement
          byDepartment: [], // TODO: implement
          lastUpdated: new Date(),
          completionStatus
        };
      },

      getDepartmentProgress: (department: Department): DepartmentProgress => {
        const { answers } = get();
        const deptQuestions = questions.filter(q => q.department === department);

        let answeredQuestions = 0;
        let prepCheckedCount = 0;
        let wrapCheckedCount = 0;
        let pointsEarned = 0;
        let pointsAvailable = 0;
        let adjustedPointsAvailable = 0;
        let innovationPoints = 0;

        deptQuestions.forEach(q => {
          const answer = answers[q.id];
          const basePoints = q.basePoints || 0;

          // Consider answered if either prep or wrap has a response
          if (answer && (answer.prepAnswer !== null || answer.wrapAnswer !== null)) {
            answeredQuestions++;
          }
          if (answer?.prepAnswer !== null && answer?.prepAnswer !== undefined) {
            prepCheckedCount++;
          }
          if (answer?.wrapAnswer !== null && answer?.wrapAnswer !== undefined) {
            wrapCheckedCount++;
          }

          pointsAvailable += basePoints;

          // Use wrap answer for scoring (what was actually completed)
          if (answer?.wrapAnswer === 'na') {
            // Don't count N/A in adjusted points
          } else {
            adjustedPointsAvailable += basePoints;
            if (answer?.wrapAnswer === 'yes') {
              pointsEarned += basePoints;
              if (q.innovationPoints && answer.innovationPointsEarned) {
                innovationPoints += answer.innovationPointsEarned;
              }
            }
          }
        });

        const percentage = adjustedPointsAvailable > 0
          ? (pointsEarned / adjustedPointsAvailable) * 100
          : 0;

        return {
          department,
          totalQuestions: deptQuestions.length,
          answeredQuestions,
          prepCheckedCount,
          wrapCheckedCount,
          pointsEarned,
          pointsAvailable,
          adjustedPointsAvailable,
          percentage,
          innovationPoints
        };
      },

      getCategoryScore: (category: ImpactCategory): CategoryScore => {
        // TODO: Need to add impact category to questions
        return {
          category,
          questionsCount: 0,
          pointsEarned: 0,
          pointsAvailable: 0,
          adjustedPointsAvailable: 0,
          percentage: 0
        };
      }
    }),
    {
      name: 'peach-checklist-storage',
      version: 3, // Bumped for two-phase answer redesign
      storage: createJSONStorage(() => localStorage, {
        reviver: reviveDates
      })
    }
  )
);

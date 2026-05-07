/**
 * CSV Export Service
 * Export PEACH checklist to CSV format
 */

import Papa from 'papaparse';
import type { Question, Answer, OverallScore } from '../../types/checklist.types';
import type { ProductionInfo } from '../../types/productionInfo.types';

interface ExportData {
  productionInfo: ProductionInfo | null;
  questions: Question[];
  answers: Record<string | number, Answer>;
  score: OverallScore;
}

export function exportChecklistToCSV(data: ExportData) {
  const rows: any[] = [];

  // Production Info Section
  if (data.productionInfo) {
    rows.push({ Section: 'PRODUCTION INFORMATION', Value: '' });
    rows.push({ Section: 'Production Name', Value: data.productionInfo.productionName });
    if (data.productionInfo.season) {
      rows.push({ Section: 'Season', Value: data.productionInfo.season });
    }
    rows.push({ Section: 'Production Type', Value: data.productionInfo.productionType });
    if (data.productionInfo.subType) {
      rows.push({ Section: 'Sub Type', Value: data.productionInfo.subType });
    }
    if (data.productionInfo.primaryLocation) {
      rows.push({ Section: 'Primary Location', Value: data.productionInfo.primaryLocation });
    }
    if (data.productionInfo.sustainabilityLead) {
      rows.push({ Section: 'Sustainability Lead', Value: data.productionInfo.sustainabilityLead });
    }
    if (data.productionInfo.upm) {
      rows.push({ Section: 'UPM', Value: data.productionInfo.upm });
    }
    rows.push({ Section: '', Value: '' });
  }

  // Score Summary
  rows.push({ Section: 'SCORE SUMMARY', Value: '' });
  rows.push({ Section: 'Total Points Earned', Value: data.score.totalPointsEarned.toFixed(2) });
  rows.push({ Section: 'Adjusted Available Points', Value: data.score.adjustedAvailablePoints.toFixed(2) });
  rows.push({ Section: 'Percentage', Value: `${data.score.percentage.toFixed(1)}%` });
  rows.push({ Section: 'Innovation Points', Value: data.score.innovationPoints.toFixed(2) });
  rows.push({ Section: 'N/A Answers Count', Value: data.score.naAnswersCount.toString() });
  rows.push({ Section: '', Value: '' });

  const summaryCSV = Papa.unparse(rows);

  // Detailed Questions Section
  const questionRows: any[] = [];

  data.questions.forEach(q => {
    const answer = data.answers[q.id];

    questionRows.push({
      'Department': q.department,
      'Code': q.code,
      'Question': q.questionText,
      'Base Points': q.basePoints,
      'Innovation Points': q.innovationPoints || '',
      'Answer': answer?.answer || 'Not Answered',
      'Prep Checked': answer?.prepChecked ? 'Yes' : 'No',
      'Wrap Checked': answer?.wrapChecked ? 'Yes' : 'No',
      'Points Earned': answer?.pointsEarned || 0,
      'Documentation': answer?.documentation || '',
      'N/A Explanation': answer?.naExplanation || ''
    });
  });

  const questionsCSV = Papa.unparse(questionRows);

  // Combine sections
  const fullCSV = summaryCSV + '\n\n' + questionsCSV;

  // Download
  const blob = new Blob([fullCSV], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  const filename = data.productionInfo
    ? `PEACH-${data.productionInfo.productionName.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`
    : `PEACH-Export-${new Date().toISOString().split('T')[0]}.csv`;

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportDepartmentToCSV(
  department: string,
  questions: Question[],
  answers: Record<string | number, Answer>
) {
  const rows: any[] = [];

  questions.forEach(q => {
    const answer = answers[q.id];

    rows.push({
      'Code': q.code,
      'Question': q.questionText,
      'Base Points': q.basePoints,
      'Innovation Points': q.innovationPoints || '',
      'Answer': answer?.answer || 'Not Answered',
      'Prep Checked': answer?.prepChecked ? 'Yes' : 'No',
      'Wrap Checked': answer?.wrapChecked ? 'Yes' : 'No',
      'Points Earned': answer?.pointsEarned || 0,
      'Documentation': answer?.documentation || '',
      'N/A Explanation': answer?.naExplanation || ''
    });
  });

  const csv = Papa.unparse(rows);

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `PEACH-${department.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

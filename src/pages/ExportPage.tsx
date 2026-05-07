import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useChecklistStore } from '../store/useChecklistStore';
import { useProductionInfoStore } from '../store/useProductionInfoStore';
import { exportChecklistToPDF } from '../services/export/pdfExport';
import { exportChecklistToCSV } from '../services/export/csvExport';
import { getAllDepartments } from '../data/questions';
import { FileDown, FileText, Table, CheckCircle, AlertCircle } from 'lucide-react';

export function ExportPage() {
  const {
    questions,
    answers,
    getOverallScore,
    getDepartmentProgress
  } = useChecklistStore();
  const { productionInfo } = useProductionInfoStore();

  const score = getOverallScore();
  const departments = getAllDepartments();
  const departmentProgress = departments.map(dept => getDepartmentProgress(dept as any));

  const totalAnswered = Object.values(answers).filter(a => a.answer !== null).length;
  const isReadyForExport = totalAnswered > 0;

  const handlePDFExport = () => {
    exportChecklistToPDF({
      productionInfo,
      questions,
      answers,
      score,
      departmentProgress
    });
  };

  const handleCSVExport = () => {
    exportChecklistToCSV({
      productionInfo,
      questions,
      answers,
      score
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-sea-green">Export Reports</h1>
        <p className="text-sea-green-shadow mt-2">
          Generate PDF and CSV reports for your production sustainability records
        </p>
      </div>

      {/* Export Readiness Alert */}
      {!isReadyForExport && (
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <p className="font-medium text-yellow-900">No questions answered yet</p>
                <p className="text-sm text-yellow-700 mt-1">
                  Start answering questions in the Checklist to generate meaningful reports.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Production Info Check */}
      {!productionInfo && isReadyForExport && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-medium text-blue-900">Production information not entered</p>
                <p className="text-sm text-blue-700 mt-1">
                  Consider adding production information for a complete report.
                </p>
                <a href="#/production-info" className="text-sm text-blue-600 hover:text-blue-800 underline mt-2 inline-block">
                  Go to Production Info →
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Answered</p>
                <p className="text-2xl font-bold text-gray-800">{totalAnswered}</p>
                <p className="text-xs text-gray-500">of {questions.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-peach-100 rounded-full">
                <span className="text-xl">🎯</span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Score</p>
                <p className="text-2xl font-bold text-peach-600">{score.percentage.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-full">
                <span className="text-xl">✓</span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Points</p>
                <p className="text-2xl font-bold text-green-600">{score.totalPointsEarned.toFixed(0)}</p>
                <p className="text-xs text-gray-500">of {score.adjustedAvailablePoints.toFixed(0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-full">
                <span className="text-xl">⭐</span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Innovation</p>
                <p className="text-2xl font-bold text-yellow-600">{score.innovationPoints.toFixed(0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export Options */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* PDF Export */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6 text-red-600" />
              <CardTitle>PDF Report</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              Comprehensive report with all questions, answers, and documentation.
            </p>

            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <p className="text-xs font-medium text-gray-700">Includes:</p>
              <ul className="text-xs text-gray-600 space-y-1 ml-4">
                <li>• Production information</li>
                <li>• Overall score and department breakdown</li>
                <li>• All questions with answers</li>
                <li>• Documentation and evidence</li>
                <li>• Prep and wrap status</li>
              </ul>
            </div>

            <Button
              onClick={handlePDFExport}
              disabled={!isReadyForExport}
              className="w-full"
              variant="primary"
            >
              <FileDown className="w-4 h-4 mr-2" />
              Download PDF Report
            </Button>

            {isReadyForExport && (
              <p className="text-xs text-gray-500 text-center">
                Best for official records and sharing with stakeholders
              </p>
            )}
          </CardContent>
        </Card>

        {/* CSV Export */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Table className="w-6 h-6 text-green-600" />
              <CardTitle>CSV Spreadsheet</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              Detailed data export for analysis in Excel, Google Sheets, or other tools.
            </p>

            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <p className="text-xs font-medium text-gray-700">Includes:</p>
              <ul className="text-xs text-gray-600 space-y-1 ml-4">
                <li>• Production summary</li>
                <li>• Score breakdown</li>
                <li>• All questions and answers</li>
                <li>• Points earned by question</li>
                <li>• Documentation fields</li>
              </ul>
            </div>

            <Button
              onClick={handleCSVExport}
              disabled={!isReadyForExport}
              className="w-full"
              variant="success"
            >
              <FileDown className="w-4 h-4 mr-2" />
              Download CSV Data
            </Button>

            {isReadyForExport && (
              <p className="text-xs text-gray-500 text-center">
                Best for data analysis and internal tracking
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Certification Info - Hidden for now */}
      {false && (
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <CardHeader>
            <CardTitle>Certification Submission</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <p className="text-sm text-gray-700">
                Ready to submit for certification? Follow these steps:
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

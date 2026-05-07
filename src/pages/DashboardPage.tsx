import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useChecklistStore } from '../store/useChecklistStore';
import { useProductionInfoStore } from '../store/useProductionInfoStore';
import { getAllDepartments } from '../data/questions';
import { CheckCircle, XCircle, Clock, Trash2 } from 'lucide-react';

export function DashboardPage() {
  const { getOverallScore, getDepartmentProgress, clearAll } = useChecklistStore();
  const { productionInfo } = useProductionInfoStore();

  const score = getOverallScore();
  const departments = getAllDepartments();

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all answers? This cannot be undone.')) {
      clearAll();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sea-green">Dashboard</h1>
          {productionInfo && (
            <p className="text-sea-green-shadow mt-2">
              {productionInfo.productionName}
              {productionInfo.season && ` - Season ${productionInfo.season}`}
            </p>
          )}
          {!productionInfo && (
            <p className="text-sea-green-shadow mt-2">
              Get started by adding your production information, then click any department tab above to begin answering questions.
            </p>
          )}
          {productionInfo && score.completionStatus === 'not-started' && (
            <p className="text-sea-green-shadow mt-2">
              Click any department tab above to start answering questions.
            </p>
          )}
        </div>
        <Button
          variant="danger"
          size="sm"
          onClick={handleClearAll}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Clear All Data
        </Button>
      </div>

      {/* Overall Score Card */}
      <Card className="bg-gradient-to-r from-sea-green to-sea-green-shadow text-white border-0">
        <CardContent className="p-8">
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-sm opacity-90 mb-2">Points Earned</p>
              <p className="text-4xl font-bold">{score.totalPointsEarned.toFixed(0)}</p>
              <p className="text-xs opacity-75 mt-1">
                of {score.adjustedAvailablePoints.toFixed(0)} available
              </p>
            </div>

            <div className="text-center">
              <p className="text-sm opacity-90 mb-2">Percentage</p>
              <p className="text-4xl font-bold">{score.percentage.toFixed(1)}%</p>
            </div>

            <div className="text-center">
              <p className="text-sm opacity-90 mb-2">Innovation Points</p>
              <p className="text-4xl font-bold">{score.innovationPoints.toFixed(0)}</p>
            </div>

            <div className="text-center">
              <p className="text-sm opacity-90 mb-2">Status</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                {score.completionStatus === 'completed' && (
                  <>
                    <CheckCircle className="w-6 h-6" />
                    <span className="text-lg font-semibold">Complete</span>
                  </>
                )}
                {score.completionStatus === 'in-progress' && (
                  <>
                    <Clock className="w-6 h-6" />
                    <span className="text-lg font-semibold">In Progress</span>
                  </>
                )}
                {score.completionStatus === 'not-started' && (
                  <>
                    <XCircle className="w-6 h-6" />
                    <span className="text-lg font-semibold">Not Started</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Department Progress */}
      <Card className="border-2 border-sea-green">
        <CardHeader>
          <CardTitle>Progress by Department</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {departments.map(dept => {
              const progress = getDepartmentProgress(dept as any);
              const completionPercentage = progress.totalQuestions > 0
                ? (progress.answeredQuestions / progress.totalQuestions) * 100
                : 0;

              return (
                <a
                  key={dept}
                  href={`#/department/${dept}`}
                  className="block p-4 bg-white rounded-lg hover:bg-sea-bright-green/10 hover:border-sea-green border border-transparent transition-all cursor-pointer"
                >
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-800">{dept}</h3>
                      <span className="text-sm text-gray-600">
                        {progress.answeredQuestions} / {progress.totalQuestions} answered
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-sea-bright-green h-2 rounded-full transition-all"
                        style={{ width: `${completionPercentage}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between mt-2 text-xs text-gray-600">
                      <span>
                        Prep: {progress.prepCheckedCount} | Wrap: {progress.wrapCheckedCount}
                      </span>
                      <span className="font-semibold">
                        {progress.pointsEarned.toFixed(0)} / {progress.adjustedPointsAvailable.toFixed(0)} pts
                      </span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

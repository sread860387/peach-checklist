import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { QuestionCard } from '../components/modules/checklist/QuestionCard';
import { useChecklistStore } from '../store/useChecklistStore';
import { getQuestionsByDepartment, getAllDepartments } from '../data/questions';
import { ArrowLeft, CheckCircle, Circle } from 'lucide-react';

export function DepartmentPage() {
  const { departmentName } = useParams<{ departmentName: string }>();
  const navigate = useNavigate();
  const { answers, updateAnswer, togglePrep, toggleWrap, getDepartmentProgress } = useChecklistStore();

  const departments = getAllDepartments();
  const currentDept = departmentName || '';
  const questions = getQuestionsByDepartment(currentDept);
  const progress = getDepartmentProgress(currentDept as any);

  if (!departmentName || !departments.includes(departmentName)) {
    return (
      <div className="space-y-8">
        <h1 className="text-3xl font-bold text-sea-green">Department Not Found</h1>
        <Button onClick={() => navigate('/checklist')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Checklist
        </Button>
      </div>
    );
  }

  const completionPercentage = progress.totalQuestions > 0
    ? (progress.answeredQuestions / progress.totalQuestions) * 100
    : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/checklist')}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Full Checklist
        </Button>

        <h1 className="text-3xl font-bold text-sea-green">{departmentName}</h1>
        <p className="text-sea-green-shadow mt-2">
          {progress.answeredQuestions} of {progress.totalQuestions} questions answered
        </p>
      </div>

      {/* Progress Summary Card */}
      <Card className="bg-gradient-to-r from-peach-50 to-orange-50 border-peach-200">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-4 gap-6">
            {/* Completion */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">Completion</p>
              <p className="text-3xl font-bold text-peach-700">{completionPercentage.toFixed(0)}%</p>
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div
                  className="bg-peach-600 h-2 rounded-full transition-all"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
            </div>

            {/* Prep Status */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">Prep Checked</p>
              <p className="text-3xl font-bold text-gray-800">{progress.prepCheckedCount}</p>
              <p className="text-xs text-gray-500 mt-1">of {progress.totalQuestions}</p>
            </div>

            {/* Wrap Status */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">Wrap Checked</p>
              <p className="text-3xl font-bold text-gray-800">{progress.wrapCheckedCount}</p>
              <p className="text-xs text-gray-500 mt-1">of {progress.totalQuestions}</p>
            </div>

            {/* Points */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">Points Earned</p>
              <p className="text-3xl font-bold text-green-600">{progress.pointsEarned.toFixed(0)}</p>
              <p className="text-xs text-gray-500 mt-1">
                of {progress.adjustedPointsAvailable.toFixed(0)} available
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Question Status Breakdown */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-full">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Answered</p>
                <p className="text-2xl font-bold text-gray-800">{progress.answeredQuestions}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-full">
                <Circle className="w-6 h-6 text-gray-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Unanswered</p>
                <p className="text-2xl font-bold text-gray-800">
                  {progress.totalQuestions - progress.answeredQuestions}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-full">
                <span className="text-2xl">⭐</span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Innovation Points</p>
                <p className="text-2xl font-bold text-yellow-600">{progress.innovationPoints.toFixed(0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">Questions</h2>
          <span className="text-sm text-gray-600">{questions.length} total</span>
        </div>

        {questions.map(question => (
          <QuestionCard
            key={question.id}
            question={question}
            answer={answers[question.id]}
            onUpdateAnswer={updateAnswer}
            onTogglePrep={togglePrep}
            onToggleWrap={toggleWrap}
          />
        ))}
      </div>

      {/* Department Navigation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Other Departments</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid md:grid-cols-4 gap-2">
            {departments.map(dept => {
              const isCurrentDept = dept === departmentName;
              return (
                <Button
                  key={dept}
                  variant={isCurrentDept ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => navigate(`/department/${dept}`)}
                  disabled={isCurrentDept}
                  className="justify-start text-left"
                >
                  {dept}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

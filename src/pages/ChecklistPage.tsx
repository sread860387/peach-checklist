import { useState, useMemo } from 'react';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Input } from '../components/ui/Input';
import { QuestionCard } from '../components/modules/checklist/QuestionCard';
import { useChecklistStore } from '../store/useChecklistStore';
import { getAllDepartments } from '../data/questions';
import { Search, Filter, CheckSquare } from 'lucide-react';

type FilterStatus = 'all' | 'answered' | 'unanswered' | 'prep' | 'wrap';

export function ChecklistPage() {
  const { questions, answers, updateAnswer, togglePrep, toggleWrap, getDepartmentProgress } = useChecklistStore();

  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const departments = getAllDepartments();

  // Filter questions
  const filteredQuestions = useMemo(() => {
    let filtered = [...questions];

    // Filter by department
    if (selectedDepartment !== 'all') {
      filtered = filtered.filter(q => q.department === selectedDepartment);
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(q => {
        const answer = answers[q.id];
        switch (filterStatus) {
          case 'answered':
            return answer?.answer !== null && answer?.answer !== undefined;
          case 'unanswered':
            return !answer || answer.answer === null || answer.answer === undefined;
          case 'prep':
            return answer?.prepChecked === true;
          case 'wrap':
            return answer?.wrapChecked === true;
          default:
            return true;
        }
      });
    }

    // Filter by search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(q =>
        q.questionText.toLowerCase().includes(query) ||
        q.code.toLowerCase().includes(query) ||
        q.department.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [questions, answers, selectedDepartment, filterStatus, searchQuery]);

  // Group questions by department for display
  const questionsByDepartment = useMemo(() => {
    const grouped: Record<string, typeof filteredQuestions> = {};

    filteredQuestions.forEach(q => {
      if (!grouped[q.department]) {
        grouped[q.department] = [];
      }
      grouped[q.department].push(q);
    });

    return grouped;
  }, [filteredQuestions]);

  const totalAnswered = Object.values(answers).filter(a => a.answer !== null).length;
  const totalQuestions = questions.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Full Checklist</h1>
          <p className="text-gray-600 mt-2">
            {totalAnswered} of {totalQuestions} questions answered
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CheckSquare className="w-8 h-8 text-peach-600" />
        </div>
      </div>

      {/* Department Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex overflow-x-auto">
          <button
            onClick={() => setSelectedDepartment('all')}
            className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
              selectedDepartment === 'all'
                ? 'border-peach-600 text-peach-600'
                : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
            }`}
          >
            All Departments ({questions.length})
          </button>
          {departments.map(dept => {
            const deptQuestions = questions.filter(q => q.department === dept);
            const progress = getDepartmentProgress(dept as any);
            return (
              <button
                key={dept}
                onClick={() => setSelectedDepartment(dept)}
                className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  selectedDepartment === dept
                    ? 'border-peach-600 text-peach-600'
                    : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
                }`}
              >
                <span>{dept}</span>
                <span className="ml-2 text-xs">
                  ({progress.answeredQuestions}/{deptQuestions.length})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Search className="w-4 h-4 inline mr-1" />
                Search
              </label>
              <Input
                type="text"
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Filter className="w-4 h-4 inline mr-1" />
                Status
              </label>
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
              >
                <option value="all">All Questions</option>
                <option value="answered">Answered</option>
                <option value="unanswered">Unanswered</option>
                <option value="prep">Prep Checked</option>
                <option value="wrap">Wrap Checked</option>
              </Select>
            </div>
          </div>

          {/* Active Filters Summary */}
          {(filterStatus !== 'all' || searchQuery) && (
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-gray-600">
                Showing {filteredQuestions.length} of {selectedDepartment === 'all' ? totalQuestions : questions.filter(q => q.department === selectedDepartment).length} questions
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setFilterStatus('all');
                  setSearchQuery('');
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Questions List */}
      {Object.keys(questionsByDepartment).length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-gray-500">No questions match your filters</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(questionsByDepartment).map(([dept, deptQuestions]) => (
            <div key={dept} className="space-y-4">
              {/* Department Header - Only show when viewing all departments */}
              {selectedDepartment === 'all' && (
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-gray-800">{dept}</h2>
                  <p className="text-sm text-gray-600">
                    {deptQuestions.length} {deptQuestions.length === 1 ? 'question' : 'questions'}
                  </p>
                </div>
              )}

              {/* Department Questions */}
              <div className="space-y-4">
                {deptQuestions.map(question => (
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

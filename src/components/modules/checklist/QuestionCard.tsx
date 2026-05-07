import { useState } from 'react';
import { Card, CardContent } from '../../ui/Card';
import { Select } from '../../ui/Select';
import { Button } from '../../ui/Button';
import { Lightbulb, Check, X, FileText, Upload, Image as ImageIcon, Trash2, File, Clock } from 'lucide-react';
import type { Question, Answer, FileAttachment } from '../../../types/checklist.types';

interface QuestionCardProps {
  question: Question;
  answer?: Answer;
  onUpdateAnswer: (questionId: number | string, answerData: Partial<Answer>) => void;
  onTogglePrep?: (questionId: number | string) => void; // Legacy, not used
  onToggleWrap?: (questionId: number | string) => void; // Legacy, not used
}

export function QuestionCard({
  question,
  answer,
  onUpdateAnswer
}: QuestionCardProps) {
  const [showDocumentation, setShowDocumentation] = useState(false);
  const [showNAModal, setShowNAModal] = useState(false);
  const [naPhase, setNAPhase] = useState<'prep' | 'wrap' | null>(null);

  const isInnovation = question.innovationPoints && question.innovationPoints > 0;
  const hasAnswer = (answer?.prepAnswer !== null && answer?.prepAnswer !== undefined) ||
                     (answer?.wrapAnswer !== null && answer?.wrapAnswer !== undefined);

  const handlePrepAnswerChange = (newAnswer: string) => {
    if (newAnswer === 'na') {
      setNAPhase('prep');
      setShowNAModal(true);
    } else {
      onUpdateAnswer(question.id, { prepAnswer: newAnswer });
    }
  };

  const handleWrapAnswerChange = (newAnswer: string) => {
    if (newAnswer === 'na') {
      setNAPhase('wrap');
      setShowNAModal(true);
    } else {
      onUpdateAnswer(question.id, { wrapAnswer: newAnswer });
    }
  };

  const handleNAConfirm = (explanation: string) => {
    if (naPhase === 'prep') {
      onUpdateAnswer(question.id, {
        prepAnswer: 'na',
        naExplanation: explanation
      });
    } else if (naPhase === 'wrap') {
      onUpdateAnswer(question.id, {
        wrapAnswer: 'na',
        naExplanation: explanation
      });
    }
    setShowNAModal(false);
    setNAPhase(null);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];

    // Validate file type (images and PDFs)
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload an image file (JPEG, PNG, GIF, WebP) or PDF');
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      alert('File size must be less than 5MB. Please compress your file.');
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Data = e.target?.result as string;

      const newAttachment: FileAttachment = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        base64Data,
        uploadedAt: new Date()
      };

      const currentAttachments = answer?.attachments || [];
      onUpdateAnswer(question.id, {
        attachments: [...currentAttachments, newAttachment]
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAttachment = (attachmentId: string) => {
    const currentAttachments = answer?.attachments || [];
    onUpdateAnswer(question.id, {
      attachments: currentAttachments.filter(a => a.id !== attachmentId)
    });
  };

  const getAnswerColor = () => {
    // Color based on wrap answer (what was actually completed)
    if (!hasAnswer) return 'border-gray-200';
    if (answer?.wrapAnswer === 'yes') return 'border-green-500 bg-green-50';
    if (answer?.wrapAnswer === 'no') return 'border-red-300 bg-red-50';
    if (answer?.wrapAnswer === 'na') return 'border-gray-400 bg-gray-50';
    if (answer?.prepAnswer && !answer?.wrapAnswer) return 'border-blue-300 bg-blue-50'; // Only prep answered
    return 'border-gray-200';
  };

  return (
    <>
      <Card className={`transition-all ${getAnswerColor()}`}>
        <CardContent className="p-4">
          <div className="space-y-4">
            {/* Question Header */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm font-mono font-semibold text-sea-green">
                {question.code}
              </span>
              <span className="text-sm text-gray-500">
                {question.basePoints} {question.basePoints === 1 ? 'pt' : 'pts'}
              </span>
              {isInnovation && (
                <div className="flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                  <Lightbulb className="w-3 h-3" />
                  Innovation +{question.innovationPoints}
                </div>
              )}
            </div>

            {/* Question Text */}
            <p className="text-gray-800 leading-relaxed mb-4">{question.questionText}</p>

            {/* Two-Phase Answer Columns */}
            <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-gray-200">
              {/* PREP Column */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-blue-900">PREP (Planned)</h4>
                  {answer?.prepAnswer && (
                    <span className="text-xs px-2 py-0.5 bg-blue-600 text-white rounded-full">
                      ✓
                    </span>
                  )}
                </div>
                <p className="text-xs text-blue-700 mb-3">Did you plan to do this?</p>
                <Select
                  value={answer?.prepAnswer || ''}
                  onChange={(e) => handlePrepAnswerChange(e.target.value)}
                  className="text-sm w-full"
                >
                  <option value="">Select...</option>
                  <option value="yes">Yes - Planned</option>
                  <option value="no">No</option>
                  <option value="na">N/A</option>
                </Select>
              </div>

              {/* WRAP Column */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-green-900">WRAP (Completed)</h4>
                  {answer?.wrapAnswer && (
                    <span className="text-xs px-2 py-0.5 bg-green-600 text-white rounded-full">
                      ✓
                    </span>
                  )}
                </div>
                <p className="text-xs text-green-700 mb-3">Did you actually complete this?</p>
                <Select
                  value={answer?.wrapAnswer || ''}
                  onChange={(e) => handleWrapAnswerChange(e.target.value)}
                  className="text-sm w-full"
                >
                  <option value="">Select...</option>
                  <option value="yes">Yes - Completed</option>
                  <option value="no">No</option>
                  <option value="not-yet">Not Yet (In Progress)</option>
                  <option value="na">N/A</option>
                </Select>
              </div>
            </div>

            {/* Bottom Row - Documentation Button */}
            <div className="flex items-center gap-6 pt-2 border-t border-gray-200">

              {/* Documentation Toggle */}
              <button
                type="button"
                onClick={() => setShowDocumentation(!showDocumentation)}
                className="flex items-center gap-1 text-sm text-gray-600 hover:text-sea-green ml-auto transition-colors"
              >
                <FileText className="w-4 h-4" />
                Documentation
                {(answer?.documentation || (answer?.attachments && answer.attachments.length > 0)) && (
                  <span className="ml-1 px-1.5 py-0.5 bg-sea-bright-green/20 text-sea-green rounded text-xs">
                    ✓
                    {answer?.attachments && answer.attachments.length > 0 && (
                      <ImageIcon className="w-3 h-3 inline ml-0.5" />
                    )}
                  </span>
                )}
              </button>
            </div>

            {/* Documentation Field */}
            {showDocumentation && (
              <div className="pt-4 border-t border-gray-200 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Evidence or Explanation
                  </label>

                  {/* Requirement Context */}
                  {question.requirementText && (
                    <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-xs font-medium text-blue-800 mb-1">Requirement:</p>
                      <p className="text-sm text-blue-900">{question.requirementText}</p>
                    </div>
                  )}

                  <textarea
                    value={answer?.documentation || ''}
                    onChange={(e) => onUpdateAnswer(question.id, { documentation: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sea-green focus:border-sea-green"
                    placeholder="Provide documentation, evidence, or explanation for this action..."
                  />
                </div>

                {/* File Upload Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Attachments
                  </label>

                  {/* Upload Button */}
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                      <Upload className="w-4 h-4 text-gray-600" />
                      <span className="text-sm text-gray-700">Upload File</span>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                    <span className="text-xs text-gray-500">Max 5MB • Images or PDF</span>
                  </div>

                  {/* Attachments List */}
                  {answer?.attachments && answer.attachments.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 md:grid-cols-3 gap-3">
                      {answer.attachments.map((attachment) => (
                        <div key={attachment.id} className="relative group border border-gray-200 rounded-lg p-2 bg-gray-50">
                          {/* Image Preview */}
                          {attachment.fileType.startsWith('image/') && (
                            <img
                              src={attachment.base64Data}
                              alt={attachment.fileName}
                              className="w-full h-24 object-cover rounded mb-2"
                            />
                          )}

                          {/* PDF Preview */}
                          {attachment.fileType === 'application/pdf' && (
                            <div className="w-full h-24 flex items-center justify-center bg-red-50 rounded mb-2">
                              <File className="w-12 h-12 text-red-600" />
                            </div>
                          )}

                          {/* File Info */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-gray-700 truncate">
                                {attachment.fileName}
                              </p>
                              <p className="text-xs text-gray-500">
                                {(attachment.fileSize / 1024).toFixed(0)} KB
                                {attachment.fileType === 'application/pdf' && ' • PDF'}
                              </p>
                            </div>

                            {/* Delete Button */}
                            <button
                              onClick={() => handleRemoveAttachment(attachment.id)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="Remove attachment"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {answer?.naExplanation && (
                  <div className="p-2 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-xs font-medium text-yellow-800">N/A Explanation:</p>
                    <p className="text-sm text-yellow-700">{answer.naExplanation}</p>
                  </div>
                )}
              </div>
            )}

            {/* Points Earned Indicator */}
            {answer?.wrapAnswer === 'yes' && (
              <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-2 rounded">
                <Check className="w-4 h-4" />
                <span className="font-medium">
                  +{answer.pointsEarned} pts earned
                  {answer.innovationPointsEarned > 0 && ` (+${answer.innovationPointsEarned} innovation)`}
                </span>
              </div>
            )}

            {/* Not Yet Indicator */}
            {answer?.wrapAnswer === 'not-yet' && (
              <div className="flex items-center gap-2 text-sm text-yellow-700 bg-yellow-50 px-3 py-2 rounded">
                <Clock className="w-4 h-4" />
                <span className="font-medium">
                  In progress - Points pending completion
                </span>
              </div>
            )}

            {hasAnswer && answer.answer === 'no' && (
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded">
                <X className="w-4 h-4" />
                <span>No points earned</span>
              </div>
            )}

            {hasAnswer && answer.answer === 'na' && (
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded">
                <span className="font-medium">N/A - Points not counted in total</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* N/A Explanation Modal */}
      {showNAModal && (
        <NAExplanationModal
          onConfirm={handleNAConfirm}
          onCancel={() => setShowNAModal(false)}
        />
      )}
    </>
  );
}

// N/A Explanation Modal Component
interface NAExplanationModalProps {
  onConfirm: (explanation: string) => void;
  onCancel: () => void;
}

function NAExplanationModal({ onConfirm, onCancel }: NAExplanationModalProps) {
  const [explanation, setExplanation] = useState('');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">N/A Explanation Required</h3>

        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-4">
            Please provide an explanation for why this question is not applicable to your production.
          </p>

          <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4">
            <p className="text-xs font-medium text-yellow-800 mb-2">Important:</p>
            <ul className="text-xs text-yellow-700 space-y-1">
              <li>• N/A must be approved by Studio Lead</li>
              <li>• Cannot be used because data is unavailable</li>
              <li>• Cannot be used because supplier didn't provide info</li>
            </ul>
          </div>

          <label className="block text-sm font-medium text-gray-700 mb-2">
            Explanation *
          </label>
          <textarea
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sea-green focus:border-sea-green"
            placeholder="Explain why this question is not applicable..."
          />
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => onConfirm(explanation)}
            disabled={!explanation.trim()}
          >
            Confirm N/A
          </Button>
        </div>
      </div>
    </div>
  );
}

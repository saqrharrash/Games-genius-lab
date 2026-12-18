import type { AnswerFeedback, CategoryDefinition } from '@genius-lab/game-engine';

interface FeedbackOverlayProps {
  feedback: AnswerFeedback;
  categories: CategoryDefinition[];
  onContinue: () => void;
}

export default function FeedbackOverlay({ feedback, categories, onContinue }: FeedbackOverlayProps) {
  const correctCategory = categories.find((category) => category.id === feedback.correctCategoryId);

  return (
    <div className={feedback.isCorrect ? 'feedback-overlay correct' : 'feedback-overlay incorrect'} role="status" aria-live="polite">
      <div className="feedback-card">
        <p className="feedback-kicker">{feedback.isCorrect ? 'إجابة صحيحة' : 'فرصة تعلم'}</p>
        <h2>{feedback.itemName}</h2>
        {feedback.isRecovery && <p className="recovery-pill">محاولة استرداد وتثبيت</p>}
        <p className="feedback-explanation">{feedback.explanation}</p>
        {correctCategory && (
          <p className="correct-category">
            التصنيف الصحيح: <strong>{correctCategory.title}</strong>
          </p>
        )}
        <p className="encouragement">{feedback.encouragement}</p>
        {!feedback.isCorrect && (
          <button type="button" className="primary-action compact" onClick={onContinue} autoFocus>
            فهمت السبب، تابع
          </button>
        )}
      </div>
    </div>
  );
}

import type { GameSnapshot } from '@genius-lab/game-engine';
import type { CurriculumModule } from '../data/curriculum';

interface SummaryScreenProps {
  snapshot: GameSnapshot;
  module: CurriculumModule;
  onRestart: () => void;
  onNewSession: () => void;
}

export default function SummaryScreen({ snapshot, module, onRestart, onNewSession }: SummaryScreenProps) {
  const mistakes = snapshot.events.filter((event) => !event.isCorrect && !event.isRecovery);
  const uniqueMistakes = Array.from(new Map(mistakes.map((event) => [event.itemId, event])).values());
  const participantIds = Array.from(new Set(snapshot.events.map((event) => event.participantId).filter(Boolean))) as string[];
  const teamStats = participantIds.map((participantId) => {
    const participantEvents = snapshot.events.filter((event) => event.participantId === participantId);
    return {
      id: participantId,
      label: participantEvents[0]?.participantLabel ?? participantId,
      score: participantEvents.reduce((total, event) => total + event.scoreDelta, 0),
      correctCount: participantEvents.filter((event) => event.isCorrect).length,
      mistakeCount: participantEvents.filter((event) => !event.isCorrect).length
    };
  }).sort((a, b) => b.score - a.score);

  return (
    <main className="page-shell summary-screen">
      <section className="summary-hero">
        <p className="eyebrow">مراجعة نهاية الجولة</p>
        <h1>{module.title}</h1>
        <div className="summary-metrics">
          <div>
            <span>النتيجة</span>
            <strong>{snapshot.score}</strong>
          </div>
          <div>
            <span>الدقة</span>
            <strong>{snapshot.accuracyPct}%</strong>
          </div>
          <div>
            <span>أفضل تتابع</span>
            <strong>{snapshot.maxCombo}</strong>
          </div>
          <div>
            <span>استرداد ناجح</span>
            <strong>{snapshot.recoveryCorrectCount}</strong>
          </div>
        </div>
      </section>

      {teamStats.length > 0 && (
        <section className="review-panel">
          <h2>نتيجة الفريقين</h2>
          <div className="team-summary-grid">
            {teamStats.map((team, index) => (
              <article key={team.id} className={index === 0 ? 'team-summary winner' : 'team-summary'}>
                <span>{index === 0 ? 'الأعلى نقاطاً' : 'مشاركة قوية'}</span>
                <h3>{team.label}</h3>
                <strong>{team.score}</strong>
                <p>إجابات صحيحة {team.correctCount} — محاولات تحتاج مراجعة {team.mistakeCount}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="review-panel">
        <h2>نقاط تحتاج إلى مراجعة صفية</h2>
        {uniqueMistakes.length === 0 ? (
          <p className="success-message">لم تُسجل أخطاء في المحاولات الأولى. يمكن الانتقال إلى مستوى أسرع أو مفهوم أعمق.</p>
        ) : (
          <div className="mistake-list">
            {uniqueMistakes.map((event) => {
              const item = module.items.find((entry) => entry.id === event.itemId);
              const correctCategory = module.categories.find((category) => category.id === event.correctCategoryId);
              return (
                <article key={event.itemId} className="mistake-card">
                  <h3>{event.itemName}</h3>
                  <p>
                    التصنيف الصحيح: <strong>{correctCategory?.title}</strong>
                  </p>
                  <p>{item?.errorExplanation}</p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="teacher-note">
        <h2>إرشاد تربوي سريع</h2>
        <p>
          ركّز المناقشة على سبب الخطأ لا على اسم الطالب. اسأل الفصل: ما القاعدة التي تساعدنا على تصنيف عنصر مشابه في المرة القادمة؟
        </p>
      </section>

      <div className="summary-actions">
        <button type="button" className="primary-action compact" onClick={onRestart}>إعادة الجولة</button>
        <button type="button" className="secondary-action" onClick={onNewSession}>جلسة جديدة</button>
      </div>
    </main>
  );
}

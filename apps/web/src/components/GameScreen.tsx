import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { ClassificationGameEngine } from '@genius-lab/game-engine';
import type { AnswerFeedback, Difficulty, GameMode, GameSnapshot } from '@genius-lab/game-engine';
import type { CurriculumModule } from '../data/curriculum';
import FeedbackOverlay from './FeedbackOverlay';
import BinIcon from './BinIcon';
import { speakArabic, stopArabicSpeech } from '../utils/speech';

const PhaserStage = lazy(() => import('./PhaserStage'));

interface GameScreenProps {
  module: CurriculumModule;
  difficulty: Difficulty;
  mode: GameMode;
  onFinish: (snapshot: GameSnapshot, module: CurriculumModule) => void;
  onExit: () => void;
}

const difficultyConfig: Record<Difficulty, { timeLimitSec: number; responseWindowMs: number }> = {
  foundation: { timeLimitSec: 240, responseWindowMs: 8000 },
  intermediate: { timeLimitSec: 180, responseWindowMs: 6000 },
  advanced: { timeLimitSec: 120, responseWindowMs: 4500 }
};

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

interface RelayTeam {
  id: string;
  label: string;
  score: number;
  correctCount: number;
  mistakeCount: number;
}

function createRelayTeams(): RelayTeam[] {
  return [
    { id: 'team-a', label: 'الفريق الأول', score: 0, correctCount: 0, mistakeCount: 0 },
    { id: 'team-b', label: 'الفريق الثاني', score: 0, correctCount: 0, mistakeCount: 0 }
  ];
}

function findBinIdAtPoint(clientX: number, clientY: number): string | undefined {
  for (const element of document.querySelectorAll<HTMLElement>('[data-bin-id]')) {
    const rect = element.getBoundingClientRect();
    if (clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom) {
      return element.dataset.binId;
    }
  }
  return undefined;
}

export default function GameScreen({ module, difficulty, mode, onFinish, onExit }: GameScreenProps) {
  const engineRef = useRef<ClassificationGameEngine | null>(null);
  const itemShownAtRef = useRef<number>(0);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [feedback, setFeedback] = useState<AnswerFeedback | undefined>();
  const [secondsLeft, setSecondsLeft] = useState(difficultyConfig[difficulty].timeLimitSec);
  const [isPaused, setIsPaused] = useState(false);
  const [teams, setTeams] = useState<RelayTeam[]>(createRelayTeams);
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef<{ pointerId: number; startX: number; startY: number } | null>(null);

  useEffect(() => {
    const config = difficultyConfig[difficulty];
    const engine = new ClassificationGameEngine({
      moduleId: module.id,
      categories: module.categories,
      items: module.items,
      difficulty,
      mode,
      timeLimitSec: config.timeLimitSec,
      responseWindowMs: config.responseWindowMs,
      seed: Date.now() % 100000,
      allowRecovery: true
    });

    engineRef.current = engine;
    const started = engine.start();
    itemShownAtRef.current = performance.now();
    setSnapshot(started);
    setSecondsLeft(config.timeLimitSec);

    return () => stopArabicSpeech();
  }, [module, difficulty, mode]);

  const finishGame = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) {
      return;
    }
    const finalSnapshot = engine.finish();
    onFinish(finalSnapshot, module);
  }, [module, onFinish]);

  useEffect(() => {
    if (isPaused || !snapshot || snapshot.status === 'completed') {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [finishGame, isPaused, snapshot]);

  useEffect(() => {
    if (secondsLeft === 0) {
      finishGame();
    }
  }, [finishGame, secondsLeft]);

  const advance = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) {
      return;
    }

    const nextSnapshot = engine.advance();
    setFeedback(undefined);
    setSnapshot(nextSnapshot);
    itemShownAtRef.current = performance.now();

    if (mode === 'team-relay' && nextSnapshot.status === 'presenting') {
      setActiveTeamIndex((current) => (current + 1) % 2);
    }

    if (nextSnapshot.status === 'completed') {
      onFinish(nextSnapshot, module);
    }
  }, [mode, module, onFinish]);

  useEffect(() => {
    if (!feedback?.isCorrect || isPaused) {
      return undefined;
    }
    const timeout = window.setTimeout(advance, 900);
    return () => window.clearTimeout(timeout);
  }, [advance, feedback, isPaused]);

  const progress = useMemo(() => {
    if (!snapshot) {
      return 0;
    }
    return Math.min(100, Math.round((snapshot.initialAttemptCount / snapshot.initialItemCount) * 100));
  }, [snapshot]);

  if (!snapshot?.currentItem) {
    return <main className="page-shell loading-screen">جارٍ تجهيز المختبر…</main>;
  }

  const currentItem = snapshot.currentItem;

  const chooseCategory = (categoryId: string) => {
    const engine = engineRef.current;
    if (!engine || feedback || snapshot.status !== 'presenting' || isPaused) {
      return;
    }

    const responseTimeMs = Math.round(performance.now() - itemShownAtRef.current);
    const activeTeam = mode === 'team-relay' ? teams[activeTeamIndex] : undefined;
    const outcome = engine.submitAnswer(
      categoryId,
      responseTimeMs,
      activeTeam ? { id: activeTeam.id, label: activeTeam.label } : undefined
    );
    if (!outcome.accepted) {
      return;
    }

    if (activeTeam && outcome.feedback) {
      setTeams((currentTeams) => currentTeams.map((team, index) => {
        if (index !== activeTeamIndex) {
          return team;
        }
        return {
          ...team,
          score: team.score + outcome.feedback!.scoreDelta,
          correctCount: team.correctCount + (outcome.feedback!.isCorrect ? 1 : 0),
          mistakeCount: team.mistakeCount + (outcome.feedback!.isCorrect ? 0 : 1)
        };
      }));
    }

    setFeedback(outcome.feedback);
    setSnapshot(outcome.snapshot);
  };

  const resetDrag = () => {
    dragStateRef.current = null;
    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
  };

  const handleItemPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (isPaused || feedback || snapshot.status !== 'presenting') {
      return;
    }
    if ((event.target as HTMLElement).closest('button')) {
      return;
    }

    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
  };

  const handleItemPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    setDragOffset({
      x: event.clientX - dragState.startX,
      y: event.clientY - dragState.startY
    });
  };

  const handleItemPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    const binId = findBinIdAtPoint(event.clientX, event.clientY);
    resetDrag();
    if (binId) {
      chooseCategory(binId);
    }
  };

  return (
    <main className="game-screen">
      <header className="game-hud" aria-label="شريط حالة اللعبة">
        <div className="hud-metric">
          <span>النقاط</span>
          <strong>{snapshot.score}</strong>
        </div>
        <div className="hud-metric">
          <span>الدقة</span>
          <strong>{snapshot.accuracyPct}%</strong>
        </div>
        <div className="hud-metric">
          <span>التتابع</span>
          <strong>×{snapshot.combo}</strong>
        </div>
        <div className="hud-metric time">
          <span>الوقت</span>
          <strong>{formatTime(secondsLeft)}</strong>
        </div>
        <button type="button" className="ghost-button" onClick={() => setIsPaused((current) => !current)}>
          {isPaused ? 'استئناف' : 'إيقاف مؤقت'}
        </button>
        <button type="button" className="ghost-button danger" onClick={onExit}>
          إنهاء
        </button>
      </header>

      <div className="progress-track" aria-label="تقدم الجولة">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {mode === 'team-relay' && (
        <div className="relay-scoreboard" aria-label="نتائج الفريقين">
          {teams.map((team, index) => (
            <div key={team.id} className={index === activeTeamIndex ? 'team-score active' : 'team-score'}>
              <span>{team.label}</span>
              <strong>{team.score}</strong>
              <small>صحيح {team.correctCount} — يحتاج مراجعة {team.mistakeCount}</small>
            </div>
          ))}
        </div>
      )}

      <section className="arena" aria-label="ساحة التصنيف">
        <Suspense fallback={null}>
          <PhaserStage />
        </Suspense>

        {isPaused && (
          <div className="pause-overlay">
            <div>
              <h2>اللعبة متوقفة مؤقتاً</h2>
              <p>يمكن للمعلم استخدام هذه اللحظة للشرح أو ضبط الفصل.</p>
            </div>
          </div>
        )}

        <article
          className={isDragging ? 'item-card dragging' : 'item-card'}
          style={{ transform: `translate(${dragOffset.x}px, ${dragOffset.y}px)` }}
          onPointerDown={handleItemPointerDown}
          onPointerMove={handleItemPointerMove}
          onPointerUp={handleItemPointerUp}
          onPointerCancel={resetDrag}
          aria-live="polite"
        >
          {snapshot.currentIsRecovery && <span className="review-badge">إعادة تثبيت</span>}
          {mode === 'team-relay' && <span className="turn-badge">الدور الآن: {teams[activeTeamIndex]?.label}</span>}
          <p className="item-label">صنّف العنصر التالي — اسحب البطاقة أو اضغط الحاوية</p>
          <h1>{currentItem.name}</h1>
          {currentItem.symbol && <p className="item-symbol">{currentItem.symbol}</p>}
          {currentItem.contextNote && <p className="context-note">{currentItem.contextNote}</p>}
          <button type="button" className="speak-button" onClick={() => speakArabic(currentItem.name)}>
            نطق اسم العنصر
          </button>
        </article>

        <div className="bins-row" aria-label="الحاويات الذكية">
          {module.categories.map((category) => (
            <button
              key={category.id}
              type="button"
              data-bin-id={category.id}
              className="smart-bin"
              style={{ '--bin-color': category.colorHex } as CSSProperties}
              onClick={() => chooseCategory(category.id)}
              disabled={isPaused || Boolean(feedback)}
            >
              <span className="bin-icon" aria-hidden="true"><BinIcon name={category.iconName} /></span>
              <strong>{category.title}</strong>
              <small>اضغط هنا للتصنيف</small>
            </button>
          ))}
        </div>
      </section>

      {feedback && <FeedbackOverlay feedback={feedback} categories={module.categories} onContinue={advance} />}
    </main>
  );
}

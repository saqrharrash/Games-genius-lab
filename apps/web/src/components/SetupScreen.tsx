import { useState } from 'react';
import type { Difficulty, GameMode } from '@genius-lab/game-engine';
import type { CurriculumModule } from '../data/curriculum';

interface SetupScreenProps {
  modules: CurriculumModule[];
  onStart: (module: CurriculumModule, difficulty: Difficulty, mode: GameMode) => void;
  onOpenDashboard: () => void;
}

const difficultyLabels: Record<Difficulty, string> = {
  foundation: 'تأسيسي — بطيء',
  intermediate: 'متوسط',
  advanced: 'متقدم — سريع'
};

const modeLabels: Record<GameMode, string> = {
  solo: 'تحدي فردي',
  'team-relay': 'فرق متناوبة',
  'split-screen': 'تحدي ثنائي — قريباً'
};

export default function SetupScreen({ modules, onStart, onOpenDashboard }: SetupScreenProps) {
  const [moduleId, setModuleId] = useState(modules[0]?.id ?? '');
  const [difficulty, setDifficulty] = useState<Difficulty>('foundation');
  const [mode, setMode] = useState<GameMode>('solo');

  const selectedModule = modules.find((module) => module.id === moduleId) ?? modules[0];

  return (
    <main className="setup-screen page-shell">
      <section className="hero-panel">
        <p className="eyebrow">نموذج أولي تعليمي</p>
        <h1>المختبر الافتراضي لتصنيف العناصر</h1>
        <p className="hero-copy">
          نشاط صفّي سريع يجمع بين الاسترجاع النشط، التغذية الراجعة الفورية، وفرصة تصحيح الخطأ دون إحراج الطالب.
        </p>
      </section>

      <section className="setup-card" aria-labelledby="setup-title">
        <h2 id="setup-title">إعداد الجلسة الصفية</h2>

        <div className="field-group">
          <label htmlFor="module-select">الوحدة التعليمية</label>
          <select id="module-select" value={moduleId} onChange={(event) => setModuleId(event.target.value)}>
            {modules.map((module) => (
              <option key={module.id} value={module.id}>
                {module.subject} — {module.grade} — {module.title}
              </option>
            ))}
          </select>
          <p className="module-description">{selectedModule?.description}</p>
        </div>

        <div className="choice-grid" role="radiogroup" aria-label="مستوى الصعوبة">
          {(Object.keys(difficultyLabels) as Difficulty[]).map((level) => (
            <button
              key={level}
              type="button"
              className={difficulty === level ? 'choice selected' : 'choice'}
              onClick={() => setDifficulty(level)}
            >
              {difficultyLabels[level]}
            </button>
          ))}
        </div>

        <div className="choice-grid" role="radiogroup" aria-label="نمط اللعب">
          {(Object.keys(modeLabels) as GameMode[]).map((gameMode) => (
            <button
              key={gameMode}
              type="button"
              disabled={gameMode === 'split-screen'}
              className={mode === gameMode ? 'choice selected' : 'choice'}
              onClick={() => setMode(gameMode)}
            >
              {modeLabels[gameMode]}
            </button>
          ))}
        </div>

        <button type="button" className="primary-action" onClick={() => selectedModule && onStart(selectedModule, difficulty, mode)}>
          بدء الجولة التعليمية
        </button>
        <button type="button" className="secondary-action dashboard-link" onClick={onOpenDashboard}>
          فتح لوحة تحكم المعلم
        </button>
      </section>
    </main>
  );
}

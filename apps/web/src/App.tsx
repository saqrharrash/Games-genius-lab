import { useCallback, useState } from 'react';
import type { Difficulty, GameMode, GameSnapshot } from '@genius-lab/game-engine';
import DashboardScreen from './components/DashboardScreen';
import GameScreen from './components/GameScreen';
import ModuleEditor from './components/ModuleEditor';
import SetupScreen from './components/SetupScreen';
import SummaryScreen from './components/SummaryScreen';
import { curriculumModules, type CurriculumModule } from './data/curriculum';
import {
  createCategoryId,
  createItemId,
  createModuleId,
  loadCurriculumModules,
  resetCurriculumModules,
  saveCurriculumModules
} from './data/curriculumStore';

type ScreenState =
  | { name: 'setup' }
  | { name: 'dashboard' }
  | { name: 'editor'; module: CurriculumModule; isNew: boolean }
  | { name: 'playing'; module: CurriculumModule; difficulty: Difficulty; mode: GameMode; roundKey: number }
  | { name: 'summary'; module: CurriculumModule; snapshot: GameSnapshot; difficulty: Difficulty; mode: GameMode; roundKey: number };

function createBlankModule(): CurriculumModule {
  const moduleId = createModuleId();
  const firstCategoryId = createCategoryId();
  const secondCategoryId = createCategoryId();

  return {
    id: moduleId,
    subject: 'العلوم',
    grade: 'الصف السادس',
    title: 'وحدة جديدة',
    description: 'اكتب وصفاً تعليمياً واضحاً لهذه الوحدة.',
    categories: [
      { id: firstCategoryId, title: 'التصنيف الأول', colorHex: '#38bdf8', iconName: 'cube', sortOrder: 1 },
      { id: secondCategoryId, title: 'التصنيف الثاني', colorHex: '#f59e0b', iconName: 'drop', sortOrder: 2 }
    ],
    items: [
      {
        id: createItemId(),
        moduleId,
        categoryId: firstCategoryId,
        name: 'عنصر جديد',
        difficulty: 1,
        errorExplanation: 'اكتب شرحاً علمياً واضحاً لهذا العنصر.'
      }
    ]
  };
}

export default function App() {
  const [modules, setModules] = useState<CurriculumModule[]>(loadCurriculumModules);
  const [screen, setScreen] = useState<ScreenState>({ name: 'setup' });

  const startGame = useCallback((module: CurriculumModule, difficulty: Difficulty, mode: GameMode) => {
    setScreen({ name: 'playing', module, difficulty, mode, roundKey: Date.now() });
  }, []);

  const finishGame = useCallback((snapshot: GameSnapshot, module: CurriculumModule) => {
    setScreen((current) => ({
      name: 'summary',
      module,
      snapshot,
      difficulty: current.name === 'playing' ? current.difficulty : 'foundation',
      mode: current.name === 'playing' ? current.mode : 'solo',
      roundKey: current.name === 'playing' ? current.roundKey : Date.now()
    }));
  }, []);

  const saveModule = useCallback((nextModule: CurriculumModule) => {
    setModules((currentModules) => {
      const exists = currentModules.some((module) => module.id === nextModule.id);
      const updated = exists
        ? currentModules.map((module) => (module.id === nextModule.id ? nextModule : module))
        : [...currentModules, nextModule];
      saveCurriculumModules(updated);
      return updated;
    });
    setScreen({ name: 'dashboard' });
  }, []);

  const deleteModule = useCallback((moduleId: string) => {
    if (!window.confirm('هل تريد حذف هذه الوحدة نهائياً؟')) {
      return;
    }
    setModules((currentModules) => {
      if (currentModules.length <= 1) {
        return currentModules;
      }
      const updated = currentModules.filter((module) => module.id !== moduleId);
      saveCurriculumModules(updated);
      return updated;
    });
  }, []);

  const resetModules = useCallback(() => {
    if (!window.confirm('سيتم استبدال الوحدات الحالية بالمحتوى الافتراضي. هل تريد المتابعة؟')) {
      return;
    }
    const restored = resetCurriculumModules();
    setModules(restored);
    setScreen({ name: 'dashboard' });
  }, []);

  if (screen.name === 'playing') {
    return (
      <GameScreen
        key={screen.roundKey}
        module={screen.module}
        difficulty={screen.difficulty}
        mode={screen.mode}
        onFinish={finishGame}
        onExit={() => setScreen({ name: 'setup' })}
      />
    );
  }

  if (screen.name === 'summary') {
    return (
      <SummaryScreen
        snapshot={screen.snapshot}
        module={screen.module}
        onRestart={() => setScreen({
          name: 'playing',
          module: screen.module,
          difficulty: screen.difficulty,
          mode: screen.mode,
          roundKey: Date.now()
        })}
        onNewSession={() => setScreen({ name: 'setup' })}
      />
    );
  }

  if (screen.name === 'dashboard') {
    return (
      <DashboardScreen
        modules={modules}
        onEdit={(module) => setScreen({ name: 'editor', module, isNew: false })}
        onNewModule={() => setScreen({ name: 'editor', module: createBlankModule(), isNew: true })}
        onDelete={deleteModule}
        onReset={resetModules}
        onPlay={(module) => startGame(module, 'foundation', 'solo')}
        onExit={() => setScreen({ name: 'setup' })}
      />
    );
  }

  if (screen.name === 'editor') {
    return (
      <ModuleEditor
        key={screen.module.id}
        module={screen.module}
        isNew={screen.isNew}
        onSave={saveModule}
        onCancel={() => setScreen({ name: 'dashboard' })}
      />
    );
  }

  return (
    <SetupScreen
      modules={modules.length > 0 ? modules : curriculumModules}
      onStart={startGame}
      onOpenDashboard={() => setScreen({ name: 'dashboard' })}
    />
  );
}

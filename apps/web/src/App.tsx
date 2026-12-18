import { useCallback, useState } from 'react';
import type { Difficulty, GameMode, GameSnapshot } from '@genius-lab/game-engine';
import GameScreen from './components/GameScreen';
import SetupScreen from './components/SetupScreen';
import SummaryScreen from './components/SummaryScreen';
import { curriculumModules, type CurriculumModule } from './data/curriculum';

type ScreenState =
  | { name: 'setup' }
  | { name: 'playing'; module: CurriculumModule; difficulty: Difficulty; mode: GameMode; roundKey: number }
  | { name: 'summary'; module: CurriculumModule; snapshot: GameSnapshot; difficulty: Difficulty; mode: GameMode; roundKey: number };

export default function App() {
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

  return <SetupScreen modules={curriculumModules} onStart={startGame} />;
}

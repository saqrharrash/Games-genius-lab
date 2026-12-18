export type Difficulty = 'foundation' | 'intermediate' | 'advanced';

export type GameMode = 'solo' | 'team-relay' | 'split-screen';

export type EngineStatus = 'idle' | 'presenting' | 'feedback' | 'completed';

export interface CategoryDefinition {
  id: string;
  title: string;
  colorHex: string;
  iconName: string;
  sortOrder: number;
}

export interface ScienceItemDefinition {
  id: string;
  moduleId: string;
  categoryId: string;
  name: string;
  symbol?: string;
  iconName?: string;
  difficulty: 1 | 2 | 3;
  errorExplanation: string;
  misconceptionId?: string;
  contextNote?: string;
}

export interface GameEngineConfig {
  moduleId: string;
  categories: CategoryDefinition[];
  items: ScienceItemDefinition[];
  difficulty: Difficulty;
  mode: GameMode;
  timeLimitSec: number;
  seed?: number;
  responseWindowMs?: number;
  allowRecovery?: boolean;
}

export interface QueuedItem {
  item: ScienceItemDefinition;
  isRecovery: boolean;
}

export interface ParticipantContext {
  id: string;
  label: string;
}

export interface AttemptEvent {
  sequence: number;
  itemId: string;
  itemName: string;
  selectedCategoryId: string;
  correctCategoryId: string;
  isCorrect: boolean;
  isRecovery: boolean;
  responseTimeMs: number;
  scoreDelta: number;
  comboAfter: number;
  misconceptionId?: string;
  participantId?: string;
  participantLabel?: string;
  timestamp: number;
}

export interface AnswerFeedback {
  itemId: string;
  itemName: string;
  selectedCategoryId: string;
  correctCategoryId: string;
  isCorrect: boolean;
  isRecovery: boolean;
  scoreDelta: number;
  explanation: string;
  encouragement: string;
}

export interface AnswerOutcome {
  accepted: boolean;
  feedback?: AnswerFeedback;
  snapshot: GameSnapshot;
}

export interface GameSnapshot {
  status: EngineStatus;
  moduleId: string;
  mode: GameMode;
  difficulty: Difficulty;
  score: number;
  combo: number;
  maxCombo: number;
  correctCount: number;
  mistakeCount: number;
  recoveryCorrectCount: number;
  accuracyPct: number;
  initialAttemptCount: number;
  currentItem?: ScienceItemDefinition;
  currentIsRecovery: boolean;
  presentedCount: number;
  initialItemCount: number;
  remainingInitialCount: number;
  events: AttemptEvent[];
  feedback?: AnswerFeedback;
}

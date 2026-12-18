import { buildBalancedQueue } from './queue';
import type {
  AnswerOutcome,
  AnswerFeedback,
  AttemptEvent,
  GameEngineConfig,
  GameSnapshot,
  ParticipantContext,
  QueuedItem,
  ScienceItemDefinition
} from './types';

const DEFAULT_RESPONSE_WINDOW_MS = 6000;

function categoryTitles(config: GameEngineConfig): Map<string, string> {
  return new Map(config.categories.map((category) => [category.id, category.title]));
}

export class ClassificationGameEngine {
  private readonly config: GameEngineConfig;
  private readonly initialQueue: ScienceItemDefinition[];
  private queue: QueuedItem[] = [];
  private current?: QueuedItem;
  private status: GameSnapshot['status'] = 'idle';
  private score = 0;
  private combo = 0;
  private maxCombo = 0;
  private correctCount = 0;
  private mistakeCount = 0;
  private recoveryCorrectCount = 0;
  private initialAttemptCount = 0;
  private initialCorrectCount = 0;
  private presentedCount = 0;
  private sequence = 0;
  private events: AttemptEvent[] = [];
  private feedback?: AnswerFeedback;
  private recoveryQueue: QueuedItem[] = [];
  private readonly recoveryEnabled: boolean;

  constructor(config: GameEngineConfig) {
    if (config.categories.length < 2) {
      throw new Error('A classification game requires at least two categories.');
    }
    if (config.items.length === 0) {
      throw new Error('A classification game requires at least one item.');
    }

    const categoryIds = new Set(config.categories.map((category) => category.id));
    const invalidItem = config.items.find((item) => !categoryIds.has(item.categoryId));
    if (invalidItem) {
      throw new Error(`Item "${invalidItem.name}" references an unknown category.`);
    }

    this.config = {
      ...config,
      responseWindowMs: config.responseWindowMs ?? DEFAULT_RESPONSE_WINDOW_MS
    };
    this.recoveryEnabled = config.allowRecovery ?? true;
    this.initialQueue = buildBalancedQueue(config.items, config.categories, config.seed);
  }

  start(): GameSnapshot {
    if (this.status !== 'idle') {
      return this.getSnapshot();
    }

    this.queue = this.initialQueue.map((item) => ({ item, isRecovery: false }));
    this.presentNextItem();
    return this.getSnapshot();
  }

  submitAnswer(selectedCategoryId: string, responseTimeMs: number, participant?: ParticipantContext): AnswerOutcome {
    if (this.status !== 'presenting' || !this.current) {
      return { accepted: false, snapshot: this.getSnapshot() };
    }

    const categoryNames = categoryTitles(this.config);
    if (!categoryNames.has(selectedCategoryId)) {
      throw new Error(`Unknown category selected: ${selectedCategoryId}`);
    }

    const { item, isRecovery } = this.current;
    const isCorrect = selectedCategoryId === item.categoryId;
    const scoreDelta = isCorrect ? this.calculateScore(responseTimeMs, isRecovery) : 0;

    this.sequence += 1;
    this.combo = isCorrect ? this.combo + 1 : 0;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.score += scoreDelta;

    if (isCorrect) {
      this.correctCount += 1;
      if (isRecovery) {
        this.recoveryCorrectCount += 1;
      }
    } else {
      this.mistakeCount += 1;
    }

    if (!isRecovery) {
      this.initialAttemptCount += 1;
      if (isCorrect) {
        this.initialCorrectCount += 1;
      }
    }

    if (!isCorrect && !isRecovery && this.recoveryEnabled) {
      this.queueRecoveryItem(item);
    }

    const correctTitle = categoryNames.get(item.categoryId) ?? item.categoryId;
    const selectedTitle = categoryNames.get(selectedCategoryId) ?? selectedCategoryId;

    this.feedback = {
      itemId: item.id,
      itemName: item.name,
      selectedCategoryId,
      correctCategoryId: item.categoryId,
      isCorrect,
      isRecovery,
      scoreDelta,
      explanation: isCorrect
        ? `أحسنت. ${item.name} ينتمي إلى ${correctTitle}.`
        : `${item.name} لا ينتمي إلى ${selectedTitle}. التصنيف الصحيح هو ${correctTitle}. ${item.errorExplanation}`,
      encouragement: isCorrect
        ? this.combo >= 3
          ? 'تتابع ممتاز؛ استمر بنفس التركيز.'
          : 'إجابة صحيحة.'
        : 'هذا خلط شائع، ومعرفة السبب الآن هي جزء من التعلم.'
    };

    this.events.push({
      sequence: this.sequence,
      itemId: item.id,
      itemName: item.name,
      selectedCategoryId,
      correctCategoryId: item.categoryId,
      isCorrect,
      isRecovery,
      responseTimeMs,
      scoreDelta,
      comboAfter: this.combo,
      misconceptionId: isCorrect ? undefined : item.misconceptionId,
      participantId: participant?.id,
      participantLabel: participant?.label,
      timestamp: Date.now()
    });

    this.status = 'feedback';
    return { accepted: true, feedback: this.feedback, snapshot: this.getSnapshot() };
  }

  advance(): GameSnapshot {
    if (this.status !== 'feedback') {
      return this.getSnapshot();
    }

    this.feedback = undefined;
    this.presentNextItem();
    return this.getSnapshot();
  }

  finish(): GameSnapshot {
    this.status = 'completed';
    this.current = undefined;
    this.feedback = undefined;
    return this.getSnapshot();
  }

  getSnapshot(): GameSnapshot {
    const accuracyPct = this.initialAttemptCount === 0
      ? 0
      : Math.round((this.initialCorrectCount / this.initialAttemptCount) * 100);

    return {
      status: this.status,
      moduleId: this.config.moduleId,
      mode: this.config.mode,
      difficulty: this.config.difficulty,
      score: this.score,
      combo: this.combo,
      maxCombo: this.maxCombo,
      correctCount: this.correctCount,
      mistakeCount: this.mistakeCount,
      recoveryCorrectCount: this.recoveryCorrectCount,
      accuracyPct,
      initialAttemptCount: this.initialAttemptCount,
      currentItem: this.current?.item,
      currentIsRecovery: this.current?.isRecovery ?? false,
      presentedCount: this.presentedCount,
      initialItemCount: this.initialQueue.length,
      remainingInitialCount: this.queue.filter((entry) => !entry.isRecovery).length,
      events: [...this.events],
      feedback: this.feedback
    };
  }

  private calculateScore(responseTimeMs: number, isRecovery: boolean): number {
    if (isRecovery) {
      return 40;
    }

    const responseWindowMs = this.config.responseWindowMs ?? DEFAULT_RESPONSE_WINDOW_MS;
    const clampedTime = Math.max(0, Math.min(responseTimeMs, responseWindowMs));
    const speedBonus = Math.round(30 * (1 - clampedTime / responseWindowMs));
    const comboBonus = Math.min(30, Math.max(0, this.combo) * 5);
    return 100 + speedBonus + comboBonus;
  }

  private queueRecoveryItem(item: ScienceItemDefinition): void {
    const alreadyQueued = this.recoveryQueue.some((entry) => entry.item.id === item.id);
    const inMainQueue = this.queue.some((entry) => entry.item.id === item.id && entry.isRecovery);
    if (!alreadyQueued && !inMainQueue) {
      this.recoveryQueue.push({ item, isRecovery: true });
    }
  }

  private presentNextItem(): void {
    const next = this.queue.shift() ?? this.recoveryQueue.shift();

    if (!next) {
      this.finish();
      return;
    }

    this.current = next;
    this.presentedCount += 1;
    this.status = 'presenting';
  }
}

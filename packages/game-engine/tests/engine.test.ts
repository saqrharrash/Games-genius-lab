import { describe, expect, it } from 'vitest';
import { buildBalancedQueue, ClassificationGameEngine } from '../src';
import type { CategoryDefinition, ScienceItemDefinition } from '../src';

const categories: CategoryDefinition[] = [
  { id: 'solid', title: 'صلب', colorHex: '#2563eb', iconName: 'cube', sortOrder: 1 },
  { id: 'liquid', title: 'سائل', colorHex: '#0891b2', iconName: 'drop', sortOrder: 2 },
  { id: 'gas', title: 'غاز', colorHex: '#7c3aed', iconName: 'cloud', sortOrder: 3 }
];

const items: ScienceItemDefinition[] = [
  {
    id: 'iron',
    moduleId: 'states',
    categoryId: 'solid',
    name: 'حديد',
    difficulty: 1,
    errorExplanation: 'الحديد صلب في درجة حرارة الغرفة.'
  },
  {
    id: 'mercury',
    moduleId: 'states',
    categoryId: 'liquid',
    name: 'زئبق',
    difficulty: 2,
    errorExplanation: 'الزئبق فلز، لكنه سائل في درجة حرارة الغرفة.',
    misconceptionId: 'metals-are-always-solid'
  },
  {
    id: 'helium',
    moduleId: 'states',
    categoryId: 'gas',
    name: 'هيليوم',
    difficulty: 1,
    errorExplanation: 'الهيليوم غاز خامل في الظروف المعتادة.'
  }
];

function createEngine(seed = 7): ClassificationGameEngine {
  return new ClassificationGameEngine({
    moduleId: 'states',
    categories,
    items,
    difficulty: 'foundation',
    mode: 'solo',
    timeLimitSec: 180,
    seed
  });
}

describe('buildBalancedQueue', () => {
  it('keeps every item exactly once', () => {
    const queue = buildBalancedQueue(items, categories, 4);
    expect(queue).toHaveLength(items.length);
    expect(new Set(queue.map((item) => item.id))).toEqual(new Set(items.map((item) => item.id)));
  });

  it('is deterministic for the same seed', () => {
    const first = buildBalancedQueue(items, categories, 9).map((item) => item.id);
    const second = buildBalancedQueue(items, categories, 9).map((item) => item.id);
    expect(first).toEqual(second);
  });
});

describe('ClassificationGameEngine', () => {
  it('starts in presenting state with the first item', () => {
    const engine = createEngine();
    const snapshot = engine.start();

    expect(snapshot.status).toBe('presenting');
    expect(snapshot.currentItem).toBeDefined();
    expect(snapshot.score).toBe(0);
  });

  it('awards score for a correct answer and records an event', () => {
    const engine = createEngine();
    const started = engine.start();
    const outcome = engine.submitAnswer(started.currentItem!.categoryId, 1200, { id: 'team-a', label: 'الفريق الأول' });

    expect(outcome.accepted).toBe(true);
    expect(outcome.feedback?.isCorrect).toBe(true);
    expect(outcome.snapshot.score).toBeGreaterThan(100);
    expect(outcome.snapshot.events).toHaveLength(1);
    expect(outcome.snapshot.events[0].participantId).toBe('team-a');
  });

  it('requeues a mistaken item as a recovery opportunity', () => {
    const engine = createEngine();
    const started = engine.start();
    const wrongCategory = categories.find((category) => category.id !== started.currentItem!.categoryId)!;
    const first = engine.submitAnswer(wrongCategory.id, 1500);

    expect(first.feedback?.isCorrect).toBe(false);
    expect(first.feedback?.explanation).toContain('التصنيف الصحيح');

    engine.advance();
    engine.submitAnswer(engine.getSnapshot().currentItem!.categoryId, 1000);
    engine.advance();
    engine.submitAnswer(engine.getSnapshot().currentItem!.categoryId, 1000);
    engine.advance();

    const reviewSnapshot = engine.getSnapshot();
    expect(reviewSnapshot.currentIsRecovery).toBe(true);
    expect(reviewSnapshot.currentItem?.id).toBe(started.currentItem!.id);
  });

  it('gives reduced recovery points when a previously missed item is corrected', () => {
    const engine = createEngine();
    const firstItem = engine.start().currentItem!;
    const wrongCategory = categories.find((category) => category.id !== firstItem.categoryId)!;
    engine.submitAnswer(wrongCategory.id, 1500);

    while (engine.getSnapshot().status !== 'completed' && !engine.getSnapshot().currentIsRecovery) {
      engine.advance();
      if (engine.getSnapshot().status === 'presenting' && !engine.getSnapshot().currentIsRecovery) {
        engine.submitAnswer(engine.getSnapshot().currentItem!.categoryId, 900);
      }
    }

    const scoreBeforeRecovery = engine.getSnapshot().score;
    const recoveryOutcome = engine.submitAnswer(firstItem.categoryId, 800);
    expect(recoveryOutcome.feedback?.scoreDelta).toBe(40);
    expect(recoveryOutcome.snapshot.score).toBe(scoreBeforeRecovery + 40);
  });

  it('calculates accuracy from first attempts rather than recovery attempts', () => {
    const engine = createEngine();
    const firstItem = engine.start().currentItem!;
    const wrongCategory = categories.find((category) => category.id !== firstItem.categoryId)!;
    engine.submitAnswer(wrongCategory.id, 1000);

    expect(engine.getSnapshot().accuracyPct).toBe(0);
  });
});

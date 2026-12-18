import type { CategoryDefinition, ScienceItemDefinition } from './types';
import { createSeededRandom, shuffleWithRandom } from './random';

/**
 * Builds a round-robin queue so one category does not dominate a round.
 * The shuffle is deterministic when a seed is supplied, which makes sessions testable.
 */
export function buildBalancedQueue(
  items: readonly ScienceItemDefinition[],
  categories: readonly CategoryDefinition[],
  seed = 1
): ScienceItemDefinition[] {
  const random = createSeededRandom(seed);
  const orderedCategories = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const buckets = new Map<string, ScienceItemDefinition[]>();

  for (const category of orderedCategories) {
    buckets.set(category.id, shuffleWithRandom(items.filter((item) => item.categoryId === category.id), random));
  }

  const queue: ScienceItemDefinition[] = [];
  let added = true;

  while (added) {
    added = false;
    for (const category of orderedCategories) {
      const bucket = buckets.get(category.id);
      const next = bucket?.shift();
      if (next) {
        queue.push(next);
        added = true;
      }
    }
  }

  return queue;
}

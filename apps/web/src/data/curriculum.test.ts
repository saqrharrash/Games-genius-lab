import { describe, expect, it } from 'vitest';
import { curriculumModules } from './curriculum';

describe('curriculum content integrity', () => {
  it('provides at least one module with valid categories and items', () => {
    expect(curriculumModules.length).toBeGreaterThan(0);
  });

  it('keeps every item linked to an existing category in its module', () => {
    for (const module of curriculumModules) {
      const categoryIds = new Set(module.categories.map((category) => category.id));
      for (const item of module.items) {
        expect(item.moduleId).toBe(module.id);
        expect(categoryIds.has(item.categoryId)).toBe(true);
        expect(item.name.trim().length).toBeGreaterThan(0);
        expect(item.errorExplanation.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('provides at least two categories per module', () => {
    for (const module of curriculumModules) {
      expect(module.categories.length).toBeGreaterThanOrEqual(2);
      expect(module.items.length).toBeGreaterThan(0);
    }
  });
});

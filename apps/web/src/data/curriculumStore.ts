import { curriculumModules, type CurriculumModule } from './curriculum';

const STORAGE_KEY = 'genius-lab.curriculum.v1';

function isCurriculumModule(value: unknown): value is CurriculumModule {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const module = value as Partial<CurriculumModule>;
  return typeof module.id === 'string'
    && typeof module.title === 'string'
    && Array.isArray(module.categories)
    && Array.isArray(module.items);
}

export function loadCurriculumModules(): CurriculumModule[] {
  if (typeof window === 'undefined') {
    return curriculumModules;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return curriculumModules;
  }

  try {
    const parsed: unknown = JSON.parse(stored);
    if (Array.isArray(parsed) && parsed.every(isCurriculumModule)) {
      return parsed;
    }
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
  }

  return curriculumModules;
}

export function saveCurriculumModules(modules: CurriculumModule[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(modules));
}

export function resetCurriculumModules(): CurriculumModule[] {
  window.localStorage.removeItem(STORAGE_KEY);
  return curriculumModules;
}

export function createModuleId(): string {
  return `module-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createCategoryId(): string {
  return `category-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createItemId(): string {
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

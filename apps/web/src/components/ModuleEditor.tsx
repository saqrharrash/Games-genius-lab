import { useState } from 'react';
import type { CurriculumModule } from '../data/curriculum';
import { createCategoryId, createItemId } from '../data/curriculumStore';

interface ModuleEditorProps {
  module: CurriculumModule;
  isNew: boolean;
  onSave: (module: CurriculumModule) => void;
  onCancel: () => void;
}

const iconOptions = ['cube', 'drop', 'cloud', 'bolt', 'shield', 'leaf', 'paw', 'cycle'];
const difficultyOptions = [1, 2, 3] as const;

export default function ModuleEditor({ module, isNew, onSave, onCancel }: ModuleEditorProps) {
  const [draft, setDraft] = useState(module);
  const [error, setError] = useState('');

  const updateModule = (field: keyof CurriculumModule, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const updateCategory = (index: number, field: keyof CurriculumModule['categories'][number], value: string | number) => {
    setDraft((current) => ({
      ...current,
      categories: current.categories.map((category, categoryIndex) => (
        categoryIndex === index ? { ...category, [field]: value } : category
      ))
    }));
  };

  const removeCategory = (index: number) => {
    const category = draft.categories[index];
    const usedByItems = draft.items.some((item) => item.categoryId === category.id);
    if (usedByItems) {
      setError('لا يمكن حذف حاوية مرتبطة بعناصر. انقل العناصر أو احذفها أولاً.');
      return;
    }

    setError('');
    setDraft((current) => ({
      ...current,
      categories: current.categories.filter((_, categoryIndex) => categoryIndex !== index)
    }));
  };

  const addCategory = () => {
    setError('');
    setDraft((current) => ({
      ...current,
      categories: [
        ...current.categories,
        {
          id: createCategoryId(),
          title: 'حاوية جديدة',
          colorHex: '#38bdf8',
          iconName: 'cube',
          sortOrder: current.categories.length + 1
        }
      ]
    }));
  };

  const updateItem = (index: number, field: keyof CurriculumModule['items'][number], value: string | number) => {
    setDraft((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => (
        itemIndex === index ? { ...item, [field]: value, moduleId: current.id } : item
      ))
    }));
  };

  const addItem = () => {
    const firstCategory = draft.categories[0];
    if (!firstCategory) {
      return;
    }

    setError('');
    setDraft((current) => ({
      ...current,
      items: [
        ...current.items,
        {
          id: createItemId(),
          moduleId: current.id,
          categoryId: firstCategory.id,
          name: 'عنصر جديد',
          difficulty: 1,
          errorExplanation: 'أضف شرحاً تعليمياً واضحاً لهذا العنصر.'
        }
      ]
    }));
  };

  const removeItem = (index: number) => {
    setError('');
    setDraft((current) => ({
      ...current,
      items: current.items.filter((_, itemIndex) => itemIndex !== index)
    }));
  };

  const save = () => {
    const categoryIds = new Set(draft.categories.map((category) => category.id));
    const invalid = draft.items.some((item) => !categoryIds.has(item.categoryId));

    if (!draft.title.trim()) {
      setError('عنوان الوحدة مطلوب.');
      return;
    }
    if (draft.categories.length < 2) {
      setError('يجب أن تحتوي الوحدة على حاويتين على الأقل.');
      return;
    }
    if (draft.items.length === 0) {
      setError('يجب إضافة عنصر علمي واحد على الأقل.');
      return;
    }
    if (invalid || draft.items.some((item) => !item.name.trim() || !item.errorExplanation.trim())) {
      setError('كل عنصر يحتاج اسماً وتفسيراً تعليمياً، ويجب أن يرتبط بحاوية موجودة.');
      return;
    }

    setError('');
    onSave({
      ...draft,
      title: draft.title.trim(),
      subject: draft.subject.trim(),
      grade: draft.grade.trim(),
      description: draft.description.trim(),
      items: draft.items.map((item) => ({ ...item, moduleId: draft.id }))
    });
  };

  return (
    <main className="page-shell editor-screen">
      <header className="editor-header">
        <div>
          <p className="eyebrow">{isNew ? 'وحدة جديدة' : 'تحرير الوحدة'}</p>
          <h1>{draft.title}</h1>
        </div>
        <div className="editor-actions">
          <button type="button" className="secondary-action" onClick={onCancel}>إلغاء</button>
          <button type="button" className="primary-action compact" onClick={save}>حفظ الوحدة</button>
        </div>
      </header>

      {error && <div className="editor-error" role="alert">{error}</div>}

      <section className="editor-card">
        <h2>بيانات الوحدة</h2>
        <div className="editor-grid four">
          <label>
            عنوان الدرس
            <input value={draft.title} onChange={(event) => updateModule('title', event.target.value)} />
          </label>
          <label>
            المادة
            <input value={draft.subject} onChange={(event) => updateModule('subject', event.target.value)} />
          </label>
          <label>
            الصف
            <input value={draft.grade} onChange={(event) => updateModule('grade', event.target.value)} />
          </label>
          <label>
            معرّف الوحدة
            <input value={draft.id} disabled />
          </label>
        </div>
        <label className="wide-field">
          الوصف التعليمي
          <textarea value={draft.description} rows={3} onChange={(event) => updateModule('description', event.target.value)} />
        </label>
      </section>

      <section className="editor-card">
        <div className="section-heading">
          <div>
            <h2>الحاويات</h2>
            <p>تظهر الحاويات أسفل ساحة اللعب، ويجب أن يكون لونها وأيقونتها واضحين ولا يعتمد التصنيف على اللون فقط.</p>
          </div>
          <button type="button" className="secondary-action compact" onClick={addCategory}>إضافة حاوية</button>
        </div>

        <div className="category-editor-grid">
          {draft.categories.map((category, index) => (
            <article key={category.id} className="category-editor-card">
              <label>
                اسم الحاوية
                <input value={category.title} onChange={(event) => updateCategory(index, 'title', event.target.value)} />
              </label>
              <label>
                اللون
                <input type="color" value={category.colorHex} onChange={(event) => updateCategory(index, 'colorHex', event.target.value)} />
              </label>
              <label>
                الأيقونة
                <select value={category.iconName} onChange={(event) => updateCategory(index, 'iconName', event.target.value)}>
                  {iconOptions.map((icon) => <option key={icon} value={icon}>{icon}</option>)}
                </select>
              </label>
              <label>
                الترتيب
                <input type="number" min="1" value={category.sortOrder} onChange={(event) => updateCategory(index, 'sortOrder', Number(event.target.value))} />
              </label>
              <button type="button" className="text-danger" onClick={() => removeCategory(index)}>حذف الحاوية</button>
            </article>
          ))}
        </div>
      </section>

      <section className="editor-card">
        <div className="section-heading">
          <div>
            <h2>العناصر العلمية</h2>
            <p>كل عنصر يحتاج شرح الخطأ؛ لأن هذا هو ما يحول الخطأ إلى لحظة تعلم.</p>
          </div>
          <button type="button" className="secondary-action compact" onClick={addItem} disabled={draft.categories.length === 0}>إضافة عنصر</button>
        </div>

        <div className="item-editor-list">
          {draft.items.map((item, index) => (
            <article key={item.id} className="item-editor-card">
              <div className="item-editor-main">
                <label>
                  اسم العنصر
                  <input value={item.name} onChange={(event) => updateItem(index, 'name', event.target.value)} />
                </label>
                <label>
                  الرمز
                  <input value={item.symbol ?? ''} onChange={(event) => updateItem(index, 'symbol', event.target.value)} />
                </label>
                <label>
                  الحاوية الصحيحة
                  <select value={item.categoryId} onChange={(event) => updateItem(index, 'categoryId', event.target.value)}>
                    {draft.categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.title}</option>
                    ))}
                  </select>
                </label>
                <label>
                  الصعوبة
                  <select value={item.difficulty} onChange={(event) => updateItem(index, 'difficulty', Number(event.target.value) as 1 | 2 | 3)}>
                    {difficultyOptions.map((level) => <option key={level} value={level}>{level}</option>)}
                  </select>
                </label>
                <label>
                  ملاحظة سياقية
                  <input value={item.contextNote ?? ''} onChange={(event) => updateItem(index, 'contextNote', event.target.value)} />
                </label>
                <label>
                  نوع الخطأ الشائع
                  <input value={item.misconceptionId ?? ''} onChange={(event) => updateItem(index, 'misconceptionId', event.target.value)} />
                </label>
              </div>
              <label className="wide-field">
                شرح التصحيح التربوي
                <textarea value={item.errorExplanation} rows={3} onChange={(event) => updateItem(index, 'errorExplanation', event.target.value)} />
              </label>
              <button type="button" className="text-danger" onClick={() => removeItem(index)}>حذف العنصر</button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

import type { CurriculumModule } from '../data/curriculum';

interface DashboardScreenProps {
  modules: CurriculumModule[];
  onEdit: (module: CurriculumModule) => void;
  onNewModule: () => void;
  onDelete: (moduleId: string) => void;
  onReset: () => void;
  onPlay: (module: CurriculumModule) => void;
  onExit: () => void;
}

export default function DashboardScreen({
  modules,
  onEdit,
  onNewModule,
  onDelete,
  onReset,
  onPlay,
  onExit
}: DashboardScreenProps) {
  return (
    <main className="page-shell dashboard-screen">
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">لوحة تحكم المعلم</p>
          <h1>محتوى المختبر العلمي</h1>
          <p>
            أنشئ الوحدات، حدّد الحاويات، أضف العناصر العلمية، واكتب الشرح الذي يظهر للطالب عند الخطأ.
          </p>
        </div>
        <div className="dashboard-actions">
          <button type="button" className="primary-action compact" onClick={onNewModule}>وحدة جديدة</button>
          <button type="button" className="secondary-action" onClick={onReset}>استعادة المحتوى الافتراضي</button>
          <button type="button" className="ghost-button" onClick={onExit}>عودة للعب</button>
        </div>
      </section>

      <section className="module-grid" aria-label="الوحدات التعليمية">
        {modules.map((module) => (
          <article key={module.id} className="module-card">
            <div className="module-card-top">
              <span>{module.subject}</span>
              <small>{module.grade}</small>
            </div>
            <h2>{module.title}</h2>
            <p>{module.description}</p>
            <div className="module-stats">
              <span>{module.categories.length} حاويات</span>
              <span>{module.items.length} عناصر</span>
            </div>
            <div className="module-card-actions">
              <button type="button" className="secondary-action compact" onClick={() => onPlay(module)}>تشغيل</button>
              <button type="button" className="secondary-action compact" onClick={() => onEdit(module)}>تحرير</button>
              <button type="button" className="text-danger" onClick={() => onDelete(module.id)}>حذف</button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

import type { CategoryDefinition, ScienceItemDefinition } from '@genius-lab/game-engine';

export interface CurriculumModule {
  id: string;
  subject: string;
  grade: string;
  title: string;
  description: string;
  categories: CategoryDefinition[];
  items: ScienceItemDefinition[];
}

export const curriculumModules: CurriculumModule[] = [
  {
    id: 'matter-states-foundation',
    subject: 'الكيمياء',
    grade: 'الصف السادس',
    title: 'حالات المادة',
    description: 'تصنيف مواد مألوفة إلى صلبة وسائلة وغازية مع معالجة الخلط الشائع حول الزئبق وبخار الماء.',
    categories: [
      { id: 'solid', title: 'صلب', colorHex: '#2563eb', iconName: 'cube', sortOrder: 1 },
      { id: 'liquid', title: 'سائل', colorHex: '#0891b2', iconName: 'drop', sortOrder: 2 },
      { id: 'gas', title: 'غاز', colorHex: '#7c3aed', iconName: 'cloud', sortOrder: 3 }
    ],
    items: [
      {
        id: 'iron',
        moduleId: 'matter-states-foundation',
        categoryId: 'solid',
        name: 'حديد',
        symbol: 'Fe',
        difficulty: 1,
        errorExplanation: 'الحديد فلز صلب في درجة حرارة الغرفة.',
        misconceptionId: 'state-by-material-type'
      },
      {
        id: 'ice-cube',
        moduleId: 'matter-states-foundation',
        categoryId: 'solid',
        name: 'مكعب ثلج',
        symbol: 'H₂O',
        difficulty: 1,
        errorExplanation: 'مكعب الثلج هو الماء في حالته الصلبة.',
        contextNote: 'عند درجة حرارة أقل من صفر مئوية'
      },
      {
        id: 'wood',
        moduleId: 'matter-states-foundation',
        categoryId: 'solid',
        name: 'خشب',
        difficulty: 1,
        errorExplanation: 'الخشب جسم صلب له شكل وحجم ثابتان.'
      },
      {
        id: 'water',
        moduleId: 'matter-states-foundation',
        categoryId: 'liquid',
        name: 'ماء',
        symbol: 'H₂O',
        difficulty: 1,
        errorExplanation: 'الماء سائل في درجة حرارة الغرفة؛ يأخذ شكل الإناء ويبقى حجمه ثابتاً تقريباً.'
      },
      {
        id: 'mercury',
        moduleId: 'matter-states-foundation',
        categoryId: 'liquid',
        name: 'زئبق',
        symbol: 'Hg',
        difficulty: 2,
        errorExplanation: 'رغم أن الزئبق فلز، فهو سائل في درجة حرارة الغرفة؛ لذلك لا نحكم على الحالة من نوع المادة فقط.',
        misconceptionId: 'metals-are-always-solid'
      },
      {
        id: 'water-vapor',
        moduleId: 'matter-states-foundation',
        categoryId: 'gas',
        name: 'بخار الماء',
        symbol: 'H₂O',
        difficulty: 2,
        errorExplanation: 'بخار الماء هو الماء في الحالة الغازية، وينتشر ليملأ الحيز المتاح.',
        misconceptionId: 'water-is-always-liquid'
      },
      {
        id: 'helium',
        moduleId: 'matter-states-foundation',
        categoryId: 'gas',
        name: 'هيليوم',
        symbol: 'He',
        difficulty: 1,
        errorExplanation: 'الهيليوم غاز خامل في الظروف المعتادة.'
      },
      {
        id: 'air',
        moduleId: 'matter-states-foundation',
        categoryId: 'gas',
        name: 'هواء',
        difficulty: 1,
        errorExplanation: 'الهواء خليط من الغازات وينتشر في الحيز المتاح.'
      }
    ]
  },
  {
    id: 'electric-conductivity',
    subject: 'العلوم العامة',
    grade: 'الصف الخامس',
    title: 'التوصيل الكهربائي',
    description: 'تمييز المواد الموصلة من المواد العازلة مع التركيز على أمثلة واضحة وغير ملتبسة.',
    categories: [
      { id: 'conductor', title: 'مواد موصلة', colorHex: '#f59e0b', iconName: 'bolt', sortOrder: 1 },
      { id: 'insulator', title: 'مواد عازلة', colorHex: '#14b8a6', iconName: 'shield', sortOrder: 2 }
    ],
    items: [
      {
        id: 'copper-wire',
        moduleId: 'electric-conductivity',
        categoryId: 'conductor',
        name: 'سلك نحاس',
        symbol: 'Cu',
        difficulty: 1,
        errorExplanation: 'النحاس من أفضل المواد الموصلة للكهرباء ويستخدم في الأسلاك.'
      },
      {
        id: 'aluminum',
        moduleId: 'electric-conductivity',
        categoryId: 'conductor',
        name: 'ألمنيوم',
        symbol: 'Al',
        difficulty: 1,
        errorExplanation: 'الألمنيوم فلز موصل للكهرباء.'
      },
      {
        id: 'iron-nail',
        moduleId: 'electric-conductivity',
        categoryId: 'conductor',
        name: 'مسمار حديد',
        symbol: 'Fe',
        difficulty: 1,
        errorExplanation: 'الحديد فلز ويمرر التيار الكهربائي.'
      },
      {
        id: 'rubber',
        moduleId: 'electric-conductivity',
        categoryId: 'insulator',
        name: 'مطاط',
        difficulty: 1,
        errorExplanation: 'المطاط عازل شائع ويستخدم في تغطية الأسلاك للحماية.'
      },
      {
        id: 'glass',
        moduleId: 'electric-conductivity',
        categoryId: 'insulator',
        name: 'زجاج',
        difficulty: 2,
        errorExplanation: 'الزجاج في الظروف المعتادة مادة عازلة للكهرباء.',
        contextNote: 'في درجة حرارة الغرفة وفي الحالة الجافة'
      },
      {
        id: 'dry-wood',
        moduleId: 'electric-conductivity',
        categoryId: 'insulator',
        name: 'خشب جاف',
        difficulty: 2,
        errorExplanation: 'الخشب الجاف عازل، لكن الرطوبة قد تغير سلوكه؛ لذلك حددنا أنه جاف.',
        contextNote: 'جاف تماماً'
      },
      {
        id: 'plastic',
        moduleId: 'electric-conductivity',
        categoryId: 'insulator',
        name: 'بلاستيك',
        difficulty: 1,
        errorExplanation: 'معظم أنواع البلاستيك المستخدمة في الأدوات اليومية مواد عازلة.'
      }
    ]
  },
  {
    id: 'food-chain',
    subject: 'الأحياء',
    grade: 'الصف السادس',
    title: 'السلسلة الغذائية',
    description: 'تصنيف الكائنات إلى منتجات ومستهلكات ومحللات وفهم دور كل مجموعة في النظام البيئي.',
    categories: [
      { id: 'producer', title: 'منتجات', colorHex: '#16a34a', iconName: 'leaf', sortOrder: 1 },
      { id: 'consumer', title: 'مستهلكات', colorHex: '#ea580c', iconName: 'paw', sortOrder: 2 },
      { id: 'decomposer', title: 'محللات', colorHex: '#9333ea', iconName: 'cycle', sortOrder: 3 }
    ],
    items: [
      {
        id: 'wheat',
        moduleId: 'food-chain',
        categoryId: 'producer',
        name: 'نبات القمح',
        difficulty: 1,
        errorExplanation: 'القمح نبات يصنع غذاءه بالبناء الضوئي؛ لذلك هو منتج.'
      },
      {
        id: 'algae',
        moduleId: 'food-chain',
        categoryId: 'producer',
        name: 'طحالب',
        difficulty: 2,
        errorExplanation: 'كثير من الطحالب تقوم بالبناء الضوئي وتعد منتجاً في النظم المائية.'
      },
      {
        id: 'rabbit',
        moduleId: 'food-chain',
        categoryId: 'consumer',
        name: 'أرنب',
        difficulty: 1,
        errorExplanation: 'الأرنب يتغذى على النباتات؛ لذلك هو مستهلك أول.'
      },
      {
        id: 'lion',
        moduleId: 'food-chain',
        categoryId: 'consumer',
        name: 'أسد',
        difficulty: 1,
        errorExplanation: 'الأسد يتغذى على كائنات أخرى؛ لذلك هو مستهلك.'
      },
      {
        id: 'frog',
        moduleId: 'food-chain',
        categoryId: 'consumer',
        name: 'ضفدع',
        difficulty: 2,
        errorExplanation: 'الضفدع يتغذى على كائنات صغيرة مثل الحشرات؛ لذلك هو مستهلك.'
      },
      {
        id: 'bacteria',
        moduleId: 'food-chain',
        categoryId: 'decomposer',
        name: 'بكتيريا',
        difficulty: 2,
        errorExplanation: 'كثير من البكتيريا تحلل بقايا الكائنات وتعيد العناصر إلى البيئة.'
      },
      {
        id: 'fungi',
        moduleId: 'food-chain',
        categoryId: 'decomposer',
        name: 'فطريات',
        difficulty: 2,
        errorExplanation: 'الفطريات مثل العفن تعمل كمحللات مهمة في النظام البيئي.'
      }
    ]
  }
];

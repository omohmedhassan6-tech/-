export type ProjectCategory = 'all' | 'architecture' | 'product' | 'motion';

export type ModelPresetId = 'astrolabe' | 'pavilion' | 'helix';

export type FinishId = 'brass' | 'obsidian' | 'titanium';

export interface ShowcaseProject {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  year: string;
  client: string;
  summary: string;
  description: string;
  image: string;
  deliverables: string[];
  metrics: { label: string; value: string }[];
}

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  outcome: string;
  spanWide?: boolean;
}

export interface SocialProfile {
  whatsappPhone: string;
  instagramHandle: string;
  facebookHandle: string;
}

export const DEFAULT_SOCIAL_PROFILE: SocialProfile = {
  whatsappPhone: '+212 600 000 000',
  instagramHandle: '@atlas3d.studio',
  facebookHandle: 'atlas3d.studio',
};

export const MODEL_PRESETS: { id: ModelPresetId; label: string; subtitle: string }[] = [
  {
    id: 'astrolabe',
    label: 'الأسطرلاب الذهبي',
    subtitle: 'حلقات فلكية متحركة',
  },
  {
    id: 'pavilion',
    label: 'البرج الزجاجي',
    subtitle: 'مجسم معماري متعدد الطبقات',
  },
  {
    id: 'helix',
    label: 'الشكل المداري',
    subtitle: 'توازن هندسي نحتي',
  },
];

export const FINISH_PRESETS: {
  id: FinishId;
  label: string;
  swatch: string;
}[] = [
  { id: 'brass', label: 'ذهبي مصقول', swatch: '#D4A853' },
  { id: 'obsidian', label: 'أوبسيديان', swatch: '#2C3340' },
  { id: 'titanium', label: 'تيتانيوم', swatch: '#B8C1CE' },
];

export const CATEGORY_FILTERS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'architecture', label: 'معماري 3D' },
  { id: 'product', label: 'منتجات فاخرة' },
  { id: 'motion', label: 'موشن ويب' },
];

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: 'kinetic-arch',
    title: 'منحوتة الأقواس المدارية',
    category: 'architecture',
    categoryLabel: 'معماري 3D',
    year: '2026',
    client: 'رواق مراكش المعاصر',
    summary: 'تجربة عرض تفاعلية تدمج الأقواس الحجرية مع حلقات نحاسية دوّارة.',
    description:
      'تم تصميم وبناء هذا المجسم التفاعلي لمدخل افتراضي لمعرض فني بالدار البيضاء ومراكش، مع خامات نحاس مصقول وحجر بازلت داكن وإضاءة استوديو دقيقة تمنح الزائر إحساساً حقيقياً بالعمق والملمس من أي زاوية.',
    image: '/src/assets/images/showcase_arch_sculpture_1797632207176.jpg',
    deliverables: ['مجسم تفاعلي للويب', 'إضاءة استوديو واقعية', 'تحكم كامل بالزوايا'],
    metrics: [
      { label: 'مدة التحميل', value: '1.2 ثانية' },
      { label: 'معدل الإطارات', value: '60 إطار' },
      { label: 'دقة الخامات', value: '4K PBR' },
    ],
  },
  {
    id: 'amber-flacon',
    title: 'قنينة عطر العنبر',
    category: 'product',
    categoryLabel: 'منتجات فاخرة',
    year: '2026',
    client: 'دار سافيران للعطور',
    summary: 'تصوير ثلاثي الأبعاد لمنتج فاخر بانعكاسات زجاجية وغطاء نحاسي منحوت.',
    description:
      'تصميم وإخراج رقمي لقنينة عطر حصرية موجهة لحملات إنستغرام ومواقع التجارة الإلكترونية، مع محاكاة دقيقة لانكسار الضوء داخل الزجاج المدخن وملمس المعدن المخرش على قاعدة من البازلت الطبيعي.',
    image: '/src/assets/images/showcase_perfume_3d_1797632207913.jpg',
    deliverables: ['صور إعلانية 4K', 'مقاطع دوران 360°', 'نسخة تفاعلية للمتجر'],
    metrics: [
      { label: 'زيادة التفاعل', value: '+165%' },
      { label: 'زوايا العرض', value: '360°' },
      { label: 'زمن الإنجاز', value: '5 أيام' },
    ],
  },
  {
    id: 'atlas-villa',
    title: 'فيلا النور الأطلسية',
    category: 'architecture',
    categoryLabel: 'معماري 3D',
    year: '2026',
    client: 'استثمارات تافوغالت العقارية',
    summary: 'تجسيد معماري ليلي لفيلا عصرية بلمسة مغربية وإضاءة دافئة على المسبح.',
    description:
      'إظهار معماري متكامل يبرز تناغم الحجر الطبيعي مع الشرفات الهندسية المنحوتة، وإسقاط الإضاءة الدافئة على سطح المياه العاكسة لإعطاء المستثمرين تصوراً واقعياً قبل بداية البناء.',
    image: '/src/assets/images/showcase_villa_3d_1797632207895.jpg',
    deliverables: ['لقطات خارجية وليلية', 'جولة بصرية متحركة', 'ملف عرض للمستثمرين'],
    metrics: [
      { label: 'المساحة المبنية', value: '840 م²' },
      { label: 'عدد اللقطات', value: '18 لقطة' },
      { label: 'سرعة الحجز', value: '3 أضعاف' },
    ],
  },
  {
    id: 'orbital-motion',
    title: 'إيقاع الحلقات الذهبية',
    category: 'motion',
    categoryLabel: 'موشن ويب',
    year: '2026',
    client: 'مؤتمر الابتكار الرقمي',
    summary: 'هوية بصرية متحركة تجمع بين الزجاج المدخن والمعدن المصقول للواجهة الرئيسية.',
    description:
      'مشاهد موشن ثلاثية الأبعاد مخصصة لافتتاحيات المواقع وحسابات التواصل الاجتماعي، مصممة بحركة انسيابية ناعمة تشد انتباه الزائر منذ الثانية الأولى دون إبطاء تصفح الموقع.',
    image: '/src/assets/images/showcase_motion_rings_1797632208279.jpg',
    deliverables: ['موشن للواجهة الرئيسية', 'مقاطع ريلز وإنستغرام', 'خلفية تفاعلية للموقع'],
    metrics: [
      { label: 'نسبة المشاهدة', value: '+210%' },
      { label: 'حجم الملفات', value: 'خفيف جداً' },
      { label: 'التوافق', value: 'هاتف وحاسوب' },
    ],
  },
];

export const SERVICES: ServiceItem[] = [
  {
    number: '01.',
    title: 'مواقع تفاعلية ثلاثية الأبعاد',
    description:
      'نبني مواقع سريعة ومتجاوبة تدمج مجسمات WebGL حقيقية يستطيع الزبون تدويرها وتغيير خاماتها مباشرة من المتصفح.',
    outcome: 'معدل بقاء أطول بـ 3 مرات داخل الصفحة',
    spanWide: true,
  },
  {
    number: '02.',
    title: 'عرض المنتجات الفاخرة 3D',
    description:
      'لقطات ومشاهد 360 درجة للعطور، الساعات، المجوهرات، والأثاث بجودة استوديو تضاعف مبيعاتك.',
    outcome: 'جاهز للمتاجر وحملات إنستغرام',
  },
  {
    number: '03.',
    title: 'إظهار معماري واقعي',
    description:
      'تحويل المخططات الهندسية إلى صور وجولات ليلية ونهارية مذهلة للفلل، الرياضات، والمشاريع العقارية.',
    outcome: 'إقناع سريع للمشترين والمستثمرين',
  },
  {
    number: '04.',
    title: 'حركات موشن للسوشيال ميديا',
    description:
      'تصميم مقاطع قصيرة متناغمة لصفحات إنستغرام وفيسبوك ورسائل واتساب التسويقية تجعل علامتك لا تُنسى.',
    outcome: 'هوية متناسقة على كل المنصات',
    spanWide: true,
  },
];

export const MARQUEE_ITEMS = [
  'تصميم ثلاثي الأبعاد',
  'مواقع تفاعلية سريعة',
  'موشن سينمائي',
  'إظهار معماري فاخر',
  'عرض منتجات 360°',
  'ربط مباشر مع واتساب وإنستغرام وفيسبوك',
];

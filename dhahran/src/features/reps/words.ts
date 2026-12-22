import type { Word } from '@/components/type/Lockup';
import type { Locale } from '@/i18n/routing';

/**
 * Display words with the point where their joining stroke is drawn out, and
 * their width at font-size 1 in Changa 800 (measured in a browser).
 */
type Pair = Record<Locale, Word>;
const w = (ar: Word, en: Word): Pair => ({ ar, en });

export const WORDS = {
  hero: w({ text: 'هنا تبدأ قوّتك', lead: 'هنا تبدأ', a: 'قوّت', b: 'ك', em: 2.59 }, { text: 'Your strength starts here', lead: 'Your strength starts', a: 'Here', em: 2.31 }),
  goals: w({ text: 'ما هدفك؟', lead: 'ما', a: 'هدف', b: 'ك؟', em: 3.45 }, { text: 'What’s your goal?', lead: 'What’s your', a: 'Goal', b: '?', em: 2.9 }),
  hang: w({ text: 'ابدأ بالتعلّق', lead: 'ابدأ', a: 'بالتعلّ', b: 'ق', em: 3.41 }, { text: 'Start with hang time', lead: 'Start with', a: 'Hang time', em: 4.86 }),
  coach: w({ text: 'نواف الصقر', lead: 'نواف', a: 'الصق', b: 'ر', em: 2.52 }, { text: 'Nawaf Al-Saqr', lead: 'Nawaf', a: 'Al', b: 'Saqr', em: 3.58 }),
  people: w({ text: 'لا تصدّقنا. شاهدهم.', lead: 'لا تصدّقنا.', a: 'شاهده', b: 'م', em: 4.16, lift: 0.12 }, { text: 'Don’t take our word for it. Meet the people.', lead: 'Don’t take our word. Meet the', a: 'People', em: 3.33 }),
  kids: w({ text: 'نُريك ما تعلّمه طفلك', lead: 'نُريك ما تعلّمه', a: 'طفل', b: 'ك', em: 2.81 }, { text: 'We show you every new skill', lead: 'We show you every new', a: 'Skill', em: 2.38 }),
  plans: w({ text: 'العضوية', a: 'العضوي', b: 'ة', em: 3.87 }, { text: 'Plans', a: 'Pl', b: 'ans', em: 2.93 }),
  final: w({ text: 'أكملت مجموعتك الأولى. الثانية عندنا.', lead: 'أكملت مجموعتك الأولى.', a: 'الثاني', b: 'ة', after: 'عندنا.', em: 2.69, lift: 0.05 }, { text: 'That’s your first set done. The next one is with us.', lead: 'That’s your first set done.', a: 'Next one', after: 'is with us.', em: 4.37 }),
  // Inner pages. What the stroke turns into on each is drawn in components/type/strokes.tsx.
  programs: w({ text: 'اختر رياضتك', lead: 'اختر', a: 'رياضت', b: 'ك', em: 3.14, lift: 0.1 }, { text: 'Find your style', lead: 'Find your', a: 'Style', em: 2.61 }),
  single: w({ text: 'عضوية واحدة لثلاث رياضات', lead: 'عضوية', a: 'واح', b: 'دة', after: 'لثلاث رياضات', em: 2.69, lift: 0.3 }, { text: 'A single membership for three sports', lead: 'A', a: 'Single', after: 'membership for three sports', em: 3.09 }),
  calisthenics: w({ text: 'الكاليسثنكس', a: 'الكاليسثنك', b: 'س', em: 6.31 }, { text: 'Calisthenics', a: 'Cal', b: 'isthenics', em: 6.2 }),
  hyrox: w({ text: 'هايروكس', a: 'هايروك', b: 'س', em: 4.52 }, { text: 'HYROX', a: 'HYROX', em: 3.15 }),
  crossfit: w({ text: 'كروس فيت', a: 'كروس في', b: 'ت', em: 5.23 }, { text: 'CrossFit', a: 'CrossFit', em: 4.21, top: true }),
  martial: w({ text: 'الفنون القتالية للأطفال', lead: 'الفنون', a: 'القتالي', b: 'ة', after: 'للأطفال', em: 3.36, lift: 0.1 }, { text: 'Kids martial arts', lead: 'Kids', a: 'Martial', after: 'arts', em: 3.95 }),
  football: w({ text: 'أداء لاعبي كرة القدم', lead: 'أداء لاعبي كرة', a: 'الق', b: 'دم', em: 2.57, lift: 0.1 }, { text: 'Football performance', a: 'Football', after: 'performance', em: 4.38 }),
  kidsPage: w({ text: 'هنا يبدأ بطلك', lead: 'هنا يبدأ', a: 'بطل', b: 'ك', em: 2.5, lift: 0.1 }, { text: 'Your little champion starts here', lead: 'Your', a: 'Little', after: 'champion starts here', em: 2.69 }),
  community: w({ text: 'لا أحد يتدرّب وحده هنا', lead: 'لا أحد يتدرّب', a: 'وح', b: 'ده', after: 'هنا.', em: 2.39 }, { text: 'Nobody trains alone here', lead: 'Nobody trains', a: 'Alone', after: 'here.', em: 2.94 }),
  about: w({ text: 'من نحن', a: 'من نح', b: 'ن', em: 3.24 }, { text: 'Who we are', lead: 'Who we', a: 'Are', em: 1.79 }),
  club: w({ text: 'كل ما حول التمرين', lead: 'كل ما حول', a: 'التمري', b: 'ن', em: 3.1, lift: 0.05 }, { text: 'The whole club', lead: 'The', a: 'Whole', after: 'club', em: 3.2 }),
  memberships: w({ text: 'اختر باقتك', lead: 'اختر', a: 'باقت', b: 'ك', em: 2.62, lift: 0.1 }, { text: 'Choose your plan', lead: 'Choose your', a: 'Pl', b: 'an', em: 2.35 }),
  contact: w({ text: 'تواصل معنا', a: 'تواص', b: 'ل', after: 'معنا', em: 2.83 }, { text: 'Talk to us', a: 'Tal', b: 'k', after: 'to us', em: 2.16 }),
  register: w({ text: 'سجّل اهتمامك', lead: 'سجّل', a: 'اهتمام', b: 'ك', em: 4.06, lift: 0.1 }, { text: 'Register your interest', lead: 'Register your', a: 'Inte', b: 'rest', em: 4.2 }),
  visit: w({ text: 'احجز زيارتك الأولى', lead: 'احجز', a: 'زيارت', b: 'ك', after: 'الأولى', em: 2.63, lift: 0.1 }, { text: 'Book your first visit', lead: 'Book your first', a: 'Visit', em: 2.29, top: true }),
  privacy: w({ text: 'إشعار الخصوصية', lead: 'إشعار', a: 'الخصوصي', b: 'ة', em: 4.62, lift: 0.1 }, { text: 'Privacy notice', lead: 'Privacy', a: 'Notice', em: 3.13 }),
  lost: w({ text: 'الصفحة غير موجودة', a: 'الصف', b: 'حة', after: 'غير موجودة', em: 3.45 }, { text: 'Page not found', a: 'Page', after: 'not found', em: 2.3 }),
  place: w({ text: 'هذا مكانك', lead: 'هذا', a: 'مكان', b: 'ك', em: 3.01, lift: 0.25 }, { text: 'This is your place', lead: 'This is your', a: 'Place', em: 2.65 }),
} satisfies Record<string, Pair>;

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
  // The added stroke in the drawn lead keeps the dots of its first two letters apart.
  kidsPage: w({ text: 'هنا يبدأ بطلك', lead: 'هنا يـبدأ', a: 'بطل', b: 'ك', em: 2.5, lift: 0.1 }, { text: 'Your little champion starts here', lead: 'Your little champion starts', a: 'Here', em: 2.31 }),
  community: w({ text: 'لا أحد هنا يتدرّب وحده', lead: 'لا أحد هنا يتدرّب', a: 'وح', b: 'ده', em: 2.39 }, { text: 'No one here trains alone', lead: 'No one here trains', a: 'Alone', em: 2.94 }),
  about: w({ text: 'من نحن', a: 'من نح', b: 'ن', em: 3.24 }, { text: 'Who we are', lead: 'Who we', a: 'Are', em: 1.79 }),
  club: w({ text: 'كل ما حول التمرين', lead: 'كل ما حول', a: 'التمري', b: 'ن', em: 3.1, lift: 0.05 }, { text: 'The whole club', lead: 'The', a: 'Whole', after: 'club', em: 3.2 }),
  memberships: w({ text: 'اختر باقتك', lead: 'اختر', a: 'باقت', b: 'ك', em: 2.62, lift: 0.1 }, { text: 'Choose your plan', lead: 'Choose your', a: 'Pl', b: 'an', em: 2.35 }),
  contact: w({ text: 'تواصل معنا', a: 'تواص', b: 'ل', after: 'معنا', em: 2.83 }, { text: 'Talk to us', a: 'Tal', b: 'k', after: 'to us', em: 2.16 }),
  register: w({ text: 'سجّل اهتمامك', lead: 'سجّل', a: 'اهتمام', b: 'ك', em: 4.06, lift: 0.1 }, { text: 'Register your interest', lead: 'Register your', a: 'Inte', b: 'rest', em: 4.2 }),
  visit: w({ text: 'اطلب زيارتك الأولى', lead: 'اطلب', a: 'زيارت', b: 'ك', after: 'الأولى', em: 2.63, lift: 0.1 }, { text: 'Request your first visit', lead: 'Request your first', a: 'Visit', em: 2.29, top: true }),
  privacy: w({ text: 'إشعار الخصوصية', lead: 'إشعار', a: 'الخصوصي', b: 'ة', em: 4.62, lift: 0.1 }, { text: 'Privacy notice', lead: 'Privacy', a: 'Notice', em: 3.13 }),
  lost: w({ text: 'الصفحة غير موجودة', a: 'الصف', b: 'حة', after: 'غير موجودة', em: 3.45 }, { text: 'Page not found', a: 'Page', after: 'not found', em: 2.3 }),
  // Closing lines: each page ends on its own.
  place: w({ text: 'هذا مكانك', lead: 'هذا', a: 'مكان', b: 'ك', em: 3.01, lift: 0.25 }, { text: 'This is your place', lead: 'This is your', a: 'Place', em: 2.65 }),
  joinIn: w({ text: 'مكانك بينهم', lead: 'مكانك', a: 'بينه', b: 'م', em: 2.56, lift: 0.3 }, { text: 'There’s room for one more', lead: 'There’s room for', a: 'One more', em: 4.67 }),
  dayOne: w({ text: 'كن من الأوائل', lead: 'كن من', a: 'الأوائ', b: 'ل', em: 2.94, lift: 0.1 }, { text: 'Be here from day one', lead: 'Be here from day', a: 'One', em: 1.85 }),
  season: w({ text: 'استعد للموسم', lead: 'استعد', a: 'للموس', b: 'م', em: 3.81, lift: 0.25 }, { text: 'Be ready for the game', lead: 'Be ready for the', a: 'Game', em: 2.55 }),
  bar: w({ text: 'البار ينتظرك', lead: 'البار', a: 'ينت', b: 'ظرك', em: 3.2, lift: 0.1 }, { text: 'The bar is all yours', lead: 'The bar is', a: 'All', after: 'yours.', em: 1.53 }),
  childTurn: w({ text: 'الآن دور طفلك', lead: 'الآن دور', a: 'طفل', b: 'ك', em: 2.81, lift: 0.25 }, { text: 'Your turn, little one', lead: 'Your turn,', a: 'Little one', em: 4.75 }),
  race: w({ text: 'ابدأ سباقك', lead: 'ابدأ', a: 'سباق', b: 'ك', em: 3.32, lift: 0.1 }, { text: 'Start your race', lead: 'Start your', a: 'Race', em: 2.3 }),
  ceiling: w({ text: 'ارفع سقفك', lead: 'ارفع', a: 'سقف', b: 'ك', em: 3.33, lift: 0.1 }, { text: 'Raise your ceiling', lead: 'Raise your', a: 'Ceil', b: 'ing', em: 3.33 }),
  unsure: w({ text: 'محتار؟ نختار معك', lead: 'محتار؟', a: 'نخت', b: 'ار معك', em: 4.53, lift: 0.1 }, { text: 'Not sure? We’ll help you choose', lead: 'Not sure? We’ll help you', a: 'Choose', em: 3.58 }),
} satisfies Record<string, Pair>;

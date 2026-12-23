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
  people: w({ text: 'لا تصدّقنا. شاهدهم.', lead: 'لا تصدّقنا.', a: 'شاهده', b: 'م', em: 4.16, lift: 0.12 }, { text: 'Don’t take our word for it. Meet the people.', lead: 'Don’t take our word. Meet the', a: 'People', em: 3.33 }),
  kids: w({ text: 'نُريك ما تعلّمه طفلك', lead: 'نُريك ما تعلّمه', a: 'طفل', b: 'ك', em: 2.81 }, { text: 'We show you every new skill', lead: 'We show you every new', a: 'Skill', em: 2.38 }),
  final: w({ text: 'أكملت مجموعتك الأولى. وعندنا الثانية', lead: 'أكملت مجموعتك الأولى. وعندنا', a: 'الثاني', b: 'ة', em: 2.69, aw: 2.04, lift: -0.22 }, { text: 'First set done. Do the next one here', lead: 'First set done. Do the next one', a: 'Here', em: 2.31, aw: 2.28 }),
  // Inner pages. What the stroke turns into on each is drawn in components/type/strokes.tsx.
  calisthenics: w({ text: 'الكاليسثنكس', a: 'الكاليسثنك', b: 'س', em: 6.31 }, { text: 'Calisthenics', a: 'Cal', b: 'isthenics', em: 6.2 }),
  hyrox: w({ text: 'هايروكس', a: 'هايروك', b: 'س', em: 4.52 }, { text: 'HYROX', a: 'HYROX', em: 3.15 }),
  crossfit: w({ text: 'كروس فيت', a: 'كروس في', b: 'ت', em: 5.23 }, { text: 'CrossFit', a: 'CrossFit', em: 4.21, top: true }),
  martial: w({ text: 'الفنون القتالية للأطفال', lead: 'الفنون', a: 'القتالي', b: 'ة', after: 'للأطفال', em: 3.36, lift: 0.1 }, { text: 'Kids martial arts', lead: 'Kids', a: 'Martial', after: 'arts', em: 3.95 }),
  football: w({ text: 'أداء لاعبي كرة القدم', lead: 'أداء لاعبي كرة', a: 'الق', b: 'دم', em: 2.57, lift: 0.1 }, { text: 'Football performance', a: 'Football', after: 'performance', em: 4.38 }),
  // The added stroke in the drawn lead keeps the dots of its first two letters apart.
  kidsPage: w({ text: 'هنا يبدأ بطلك', lead: 'هنا يـبدأ', a: 'بطل', b: 'ك', em: 2.5, lift: 0.1 }, { text: 'Your little champion starts here', lead: 'Your little champion starts', a: 'Here', em: 2.31 }),
  community: w({ text: 'لا أحد هنا يتدرّب وحده', lead: 'لا أحد هنا يتدرّب', a: 'وح', b: 'ده', em: 2.39 }, { text: 'No one here trains alone', lead: 'No one here trains', a: 'Alone', em: 2.94 }),
  about: w({ text: 'من نحن', lead: 'من', a: 'نح', b: 'ن', em: 1.67, lift: 0.1 }, { text: 'Who we are', lead: 'Who we', a: 'Are', em: 1.79 }),
  memberships: w({ text: 'اختر باقتك', lead: 'اختر', a: 'باقت', b: 'ك', em: 2.62, lift: 0.1 }, { text: 'Choose your plan', lead: 'Choose your', a: 'Pl', b: 'an', em: 2.35 }),
  contact: w({ text: 'تواصل معنا', a: 'تواص', b: 'ل', after: 'معنا', em: 2.83 }, { text: 'Talk to us', a: 'Tal', b: 'k', after: 'to us', em: 2.16 }),
  register: w({ text: 'سجّل اهتمامك', lead: 'سجّل', a: 'اهتمام', b: 'ك', em: 4.06, lift: 0.1 }, { text: 'Register your interest', lead: 'Register your', a: 'Inte', b: 'rest', em: 4.2 }),
  visit: w({ text: 'اطلب زيارتك الأولى', lead: 'اطلب', a: 'زيارت', b: 'ك', after: 'الأولى', em: 2.63, lift: 0.1 }, { text: 'Request your first visit', lead: 'Request your first', a: 'Visit', em: 2.29, top: true }),
  privacy: w({ text: 'إشعار الخصوصية', lead: 'إشعار', a: 'الخصوصي', b: 'ة', em: 4.62, lift: 0.1 }, { text: 'Privacy notice', lead: 'Privacy', a: 'Notice', em: 3.13 }),
  lost: w({ text: 'الصفحة غير موجودة', a: 'الصف', b: 'حة', after: 'غير موجودة', em: 3.45 }, { text: 'Page not found', a: 'Page', after: 'not found', em: 2.3 }),
  // Closing lines: each page ends on its own, and holds the board with the two ways in.
  place: w({ text: 'هذا مكانك', lead: 'هذا', a: 'مكان', b: 'ك', em: 3.01, aw: 2.08, lift: 0.25 }, { text: 'This is your place', lead: 'This is your', a: 'Place', em: 2.65, aw: 2.6 }),
  joinIn: w({ text: 'مكانك بينهم', lead: 'مكانك', a: 'بينه', b: 'م', em: 2.56, aw: 1.86, lift: 0.3 }, { text: 'There’s room for one more', lead: 'There’s room for', a: 'One more', em: 4.67, aw: 4.59 }),
  dayOne: w({ text: 'كن من الأوائل', lead: 'كن من', a: 'الأوائ', b: 'ل', em: 2.94, aw: 2.26, lift: 0.1 }, { text: 'Be here from day one', lead: 'Be here from day', a: 'One', em: 1.85, aw: 1.83 }),
  season: w({ text: 'استعد للموسم', lead: 'استعد', a: 'للموس', b: 'م', em: 3.81, aw: 3.11, lift: 0.25 }, { text: 'Be ready for the game', lead: 'Be ready for the', a: 'Game', em: 2.55, aw: 2.51 }),
  bar: w({ text: 'العقلة تنتظرك', lead: 'العقلة', a: 'تنت', b: 'ظرك', em: 3.2, aw: 1.08, lift: 0.1 }, { text: 'The bar is waiting. Pull', lead: 'The bar is waiting.', a: 'Pull', em: 2.1, aw: 2.07 }),
  childTurn: w({ text: 'الآن دور طفلك', lead: 'الآن دور', a: 'طفل', b: 'ك', em: 2.81, aw: 1.89, lift: 0.25 }, { text: 'Your turn, little one', lead: 'Your turn,', a: 'Little one', em: 4.75, aw: 4.65 }),
  race: w({ text: 'ابدأ سباقك', lead: 'ابدأ', a: 'سباق', b: 'ك', em: 3.32, aw: 2.4, lift: 0.1 }, { text: 'Start your race', lead: 'Start your', a: 'Race', em: 2.3, aw: 2.26 }),
  ceiling: w({ text: 'ارفع سقفك', lead: 'ارفع', a: 'سقف', b: 'ك', em: 3.33, aw: 2.41, lift: 0.1 }, { text: 'Raise your ceiling', lead: 'Raise your', a: 'Ceil', b: 'ing', em: 3.33, aw: 1.74 }),
  unsure: w({ text: 'محتار؟ نختار معك', lead: 'محتار؟', a: 'نخت', b: 'ار معك', em: 4.53, aw: 1.34, lift: 0.1 }, { text: 'Not sure? We’ll help you choose', lead: 'Not sure? We’ll help you', a: 'Choose', em: 3.58, aw: 3.52 }),
} satisfies Record<string, Pair>;

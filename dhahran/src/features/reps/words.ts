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
} satisfies Record<string, Pair>;

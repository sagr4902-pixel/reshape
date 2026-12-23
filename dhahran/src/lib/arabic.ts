/**
 * Arabic line breaks. Short particles belong to the word after them, a number to
 * its unit and a few pairs to each other; a non-breaking space keeps them on one
 * line at any width. Applied once, where texts are loaded.
 */
const NB = '\u00a0';
const LEAN = 'في|من|مع|عن|على|إلى|لا|ما|لم|لن|أو|أن|إن|كم|كل|أي|يا|هل|قد|ثم|بلا|حتى|هذا|هذه|متى|أين|كيف|بين|غير|أول';
const PARTICLE = new RegExp(`(?<=^|[\\s«("،—])((?:و|ف)?(?:${LEAN})) (?=\\S)`, 'g');
const NUMBER = /(?<=^|[\s«("،—])([\d,.+٠-٩]+) (?=\p{L})/gu;
const PAIRS = /(وليّ|ولي) (?=الأمر|أمر)|(شاهد) (?=لقاءاتهم)|(النفس) (?=الطويل)|(كروس) (?=فيت)|(مسل) (?=أب)|(شاء) (?=الله)|(Sets|&) (?=&|Reps)|(Street) (?=Lifting)/g;

export const tie = (s: string): string => s.replace(PARTICLE, `$1${NB}`).replace(NUMBER, `$1${NB}`).replace(PAIRS, (m) => m.trimEnd() + NB);

/** The same text with ordinary spaces, for messages that leave the page. */
export const untie = (s: string): string => s.replaceAll(NB, ' ');

/** Ties every string of a message tree. Page titles and descriptions stay as they are: they are not set in lines here. */
export function tieMessages<T>(x: T): T {
  if (typeof x === 'string') return tie(x) as T;
  if (Array.isArray(x)) return x.map(tieMessages) as T;
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k.startsWith('meta') ? v : tieMessages(v)])) as T;
  return x;
}

/** Ties the Arabic side of bilingual content records. */
export function tieContent<T>(x: T): T {
  if (Array.isArray(x)) return x.map(tieContent) as T;
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'ar' ? tieMessages(v) : tieContent(v)])) as T;
  return x;
}

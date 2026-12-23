/**
 * Real club material: coaches, member stories, achievements, live media,
 * class times and partners.
 *
 * Every list starts empty on purpose. Names, certificates, results, quotes and
 * photos of real people are never written by the developer — they are added
 * here only when the owner supplies them (and, for stories and photos, when
 * the person has agreed to appear). An empty list hides its section in
 * production; previews show a marked "awaiting content" card instead.
 */
import { tieContent } from '@/lib/arabic';

type L = { ar: string; en: string };
type LL = { ar: string[]; en: string[] };

export interface Coach {
  id: string;
  name: L;
  role: L;
  /** Certificates and licences, as issued. */
  credentials: LL;
  /** Experience and titles, in the coach's own facts. */
  experience: LL;
  /** Path under /public, e.g. /assets/people/coach-x.webp */
  photo?: string;
  /** The head coach is shown first, at full width. */
  lead?: boolean;
  /** A message in the coach's own words. */
  message?: L;
}

export const STORY_KINDS = ['weight-loss', 'age', 'strength', 'first-pull-up', 'muscle-up', 'lifestyle', 'confidence', 'joy', 'mindset', 'competition'] as const;
export interface Story {
  id: string;
  kind: (typeof STORY_KINDS)[number];
  /** First name or initials, as the member wants to be shown. */
  name: L;
  /** The member's own words. */
  quote: L;
  /** A measured, true fact, e.g. "18 kg in 7 months" or "foundation class → Gulf level in two years". */
  result?: L;
  photo?: string;
  /** A closer crop of the same frame, 4:5, where the person shares it with someone else. */
  face?: string;
  /** Path under /public to an MP4, with `photo` as its poster. */
  video?: string;
  /** Second at which this person starts speaking in `video`. */
  start?: number;
  /** Must be true: the member agreed in writing to appear on the site. */
  consent: true;
}

export interface Achievement {
  id: string;
  year: number;
  title: L;
  detail?: L;
}

export interface MediaItem {
  id: string;
  group: 'sessions' | 'championships' | 'community' | 'kids' | 'interviews' | 'workshops';
  kind: 'photo' | 'video';
  src: string;
  poster?: string;
  caption: L;
}

export interface ClassSlot {
  id: string;
  programId: string;
  days: L;
  /** 24-hour local time, e.g. "17:30". */
  start: string;
  end: string;
  audience: L;
}

export interface Partner {
  id: string;
  kind: 'sponsor' | 'partner' | 'recovery';
  name: L;
  logo?: string;
  url?: string;
}

/** Owner, 28 Nov 2026 (titles, experience and message as supplied; English is a translation). */
export const coaches: Coach[] = tieContent([
  {
    id: 'nawaf-alsaqr',
    lead: true,
    name: { ar: 'نواف الصقر', en: 'Nawaf Al-Saqr' },
    role: { ar: 'المدرب الرئيسي — Head Coach', en: 'Head coach' },
    credentials: {
      ar: ['بطل الخليج في رياضة الكاليسثنكس 2021', 'أفضل موهبة في المملكة 2019 — من بين 11 ألف موهبة'],
      en: ['Gulf calisthenics champion, 2021', 'Best talent in Saudi Arabia, 2019 — out of 11,000 talents'],
    },
    experience: {
      ar: [
        'أكثر من 6 سنوات من المنافسة في بطولات الكاليسثنكس',
        'المركز الأول في بطولات محلية ودولية في قطر والإمارات والكويت',
        'الوحيد في الخليج الذي فاز بالمركز الأول في أقسام الكاليسثنكس الأربعة في السنة نفسها',
      ],
      en: [
        'Over 6 years competing in calisthenics championships',
        'First place in local and international championships in Qatar, the UAE and Kuwait',
        'The only athlete in the Gulf to win first place in all four calisthenics categories in the same year',
      ],
    },
    message: {
      ar: 'كرّست نفسي قبل التدريب لخوض جميع أقسام هذه الرياضة الأربعة (Dynamic – Static – Sets & Reps – Street Lifting) للتمكّن منها والخوض في صعابها وعقباتها ومعرفة أسرارها لنقلها لمجتمعي. وبحمد الله، جاءت ثمار هذا التكريس القاسي والخبرة بفوزي بعدة بطولات محلية ودولية في قطر والإمارات والكويت بالمراكز الأولى في جميعها 🥇🥇🥇. وبتوفيقٍ من الله ونِعمه عليّ، أنا الوحيد في الخليج الذي فاز بعدة بطولات في جميع أقسام الكاليسثنكس الأربعة في نفس السنة بالمركز الأول.',
      en: 'Before I ever coached, I committed myself to competing in all four disciplines of this sport — Dynamic, Static, Sets & Reps and Street Lifting — to master them, work through their difficulties and obstacles, and learn their secrets so I could pass them on to my community. Thank God, that hard commitment paid off: I have won several local and international championships in Qatar, the UAE and Kuwait, taking first place in every one 🥇🥇🥇. By God’s grace, I am the only athlete in the Gulf to win first place in championships in all four calisthenics disciplines in the same year.',
    },
  },
]);
/**
 * From the club's own interview clips (owner, 28 Nov 2026: everyone filmed agreed to appear).
 * Quotes are the speakers' words as transcribed from the clip — only filler sounds removed;
 * English is a translation. Names are only shown where the person says them on camera.
 */
const v = (file: string) => `/assets/media/${file}.mp4`;
const poster = (id: string) => `/assets/media/story-${id}.webp`;
export const stories: Story[] = tieContent([
  {
    id: 'majed',
    kind: 'joy',
    name: { ar: 'ماجد جابر', en: 'Majed Jaber' },
    quote: { ar: 'أجواء النادي؟ أسطورية صراحة، أسطورية.', en: 'The club’s atmosphere? Honestly, legendary. Legendary.' },
    result: { ar: 'يتمرّن منذ قرابة ثلاث سنوات', en: 'Training for about three years' },
    video: v('interviews-members'),
    start: 3,
    photo: poster('majed'),
    face: '/assets/site/say-majed.webp',
    consent: true,
  },
  {
    id: 'mohammed',
    kind: 'competition',
    name: { ar: 'محمد عطيش', en: 'Mohammed Atish' },
    quote: { ar: 'المنافسة صعبة، لكن إن شاء الله نقول: النادي الأفضل.', en: 'The competition is tough — but God willing, we’ll say it: the best club.' },
    result: { ar: 'يتمرّن منذ قرابة سنتين', en: 'Training for about two years' },
    video: v('interviews-members'),
    start: 21,
    photo: poster('mohammed'),
    face: '/assets/site/say-mohammed.webp',
    consent: true,
  },
  {
    id: 'seven-years',
    kind: 'lifestyle',
    name: { ar: 'من ضيوف يوم البطولة', en: 'A guest on championship day' },
    quote: {
      ar: 'أول ما شفتها كانت غريبة على مجتمعنا… تابعت عليها ومارستها، الحمد لله، والآن فوق السبع سنوات.',
      en: 'When I first saw it, it was new to our community… I kept following it and took it up — thank God, it’s now been over seven years.',
    },
    result: { ar: 'يمارسها منذ أكثر من سبع سنوات', en: 'Training for over seven years' },
    video: v('interviews-parents'),
    start: 37,
    photo: poster('seven-years'),
    face: '/assets/site/say-seven-years.webp',
    consent: true,
  },
  {
    id: 'energy',
    kind: 'age',
    name: { ar: 'من ضيوف يوم البطولة', en: 'A guest on championship day' },
    quote: {
      ar: 'أنصح بهذه الرياضة: محفّزة وتجدّد الشباب، وتعطيهم طاقة وحيوية بدل ما كانوا يجلسون على الآيباد والكمبيوتر.',
      en: 'I recommend this sport: it motivates, renews youth, and gives them energy and vitality instead of sitting on iPads and computers.',
    },
    video: v('interviews-parents'),
    start: 3,
    photo: poster('energy'),
    face: '/assets/site/say-energy.webp',
    consent: true,
  },
  {
    id: 'confidence',
    kind: 'confidence',
    name: { ar: 'من ضيوف يوم البطولة', en: 'A guest on championship day' },
    quote: { ar: 'من العادات الجيدة اللي لاحظتها: الثقة بالنفس، والتركيز على كل شيء.', en: 'Among the good habits I noticed: self-confidence, and focus on everything.' },
    video: v('interviews-parents'),
    start: 23,
    photo: poster('confidence'),
    face: '/assets/site/say-confidence.webp',
    consent: true,
  },
  {
    id: 'young-fearless',
    kind: 'mindset',
    name: { ar: 'من أبطالنا الصغار — يوم البطولة', en: 'One of our young athletes — championship day' },
    quote: { ar: 'عمري خمس سنوات، وما كنت خايف، بالعكس، كان عندي شغف إني أتمرّن.', en: 'I was about five, and I wasn’t scared — the opposite, I was eager to train.' },
    video: v('interviews-young-athletes'),
    start: 9,
    photo: poster('young-fearless'),
    consent: true,
  },
]);
export const achievements: Achievement[] = [];
/**
 * Club clips supplied by the owner (Nov 2026), compressed to 540p H.264 under /public/assets/media.
 * Their stills are frames of the same clips, picked for the moment they show.
 */
const clip = (id: string, group: MediaItem['group'], ar: string, en: string): MediaItem => ({
  id,
  group,
  kind: 'video',
  src: `/assets/media/${id}.mp4`,
  poster: `/assets/stills/${id}.webp`,
  caption: { ar, en },
});

// Owner, 28 Nov 2026: everyone shown in these clips (including the children's parents and the people interviewed) agreed in advance to appear on the site.
export const media: MediaItem[] = tieContent([
  clip('championships-athletes-day', 'championships', 'يوم البطولة: الرياضيون أمام الحكام', 'Championship day: athletes in front of the judges'),
  clip('championships-highlights', 'championships', 'أبرز لحظات بطولة الكبار', 'Adult championship highlights'),
  clip('championships-judges-clock', 'championships', 'تحدي الوقت في البطولة', 'Racing the clock at the championship'),
  clip('championships-kids-final', 'championships', 'بطولة الأطفال أمام الجمهور', 'The kids championship in front of the crowd'),

  clip('sessions-bar-flow', 'sessions', 'حركات على البار فوق المراتب', 'Bar movement over the mats'),
  clip('sessions-pushup-class', 'sessions', 'حصة جماعية: تمارين الضغط', 'Group class: push-up work'),
  clip('sessions-inverted-rows', 'sessions', 'حصة جماعية: سحب مقلوب', 'Group class: inverted rows'),
  clip('sessions-calisthenics-reel', 'sessions', 'لقطات من تمارين الكاليسثنكس في النادي', 'Calisthenics training at the club'),

  clip('community-open-night', 'community', 'ليلة تدريب مفتوحة مع مجتمع ريشيب', 'An open training night with the RESHAPE community'),
  clip('community-open-gym', 'community', 'تدريب مفتوح للجميع', 'Open gym for everyone'),
  clip('community-tug-of-war', 'community', 'شد الحبل بين الأطفال والآباء', 'Tug of war: kids and dads'),
  clip('community-kids-event', 'community', 'فعالية الأطفال: تحديات وفرحة', 'Kids event: challenges and celebration'),

  clip('kids-one-two-three', 'kids', 'برنامج الأطفال خطوة بخطوة', 'The kids program, step by step'),
  clip('kids-first-skills', 'kids', 'أول المهارات في برنامج الأطفال', 'First skills in the kids program'),
  clip('kids-dead-hang', 'kids', 'تحدي التعلق للأطفال', 'Kids dead-hang challenge'),
  clip('kids-splits-with-coach', 'kids', 'تمارين المرونة مع المدرب', 'Flexibility work with the coach'),

  clip('interviews-young-athletes', 'interviews', 'لقاء مع أبطالنا الصغار يوم البطولة', 'Our young athletes on championship day'),
  clip('interviews-parents', 'interviews', 'ضيوف البطولة: هل تنصح الشباب بهذه الرياضة؟', 'Championship guests: would you recommend the sport?'),
  clip('interviews-supporters', 'interviews', 'الجمهور: لو كنت لاعبًا؟', 'The crowd: what if you were competing?'),
  clip('interviews-members', 'interviews', 'لقاءات من داخل النادي', 'Interviews from inside the club'),
]);
export const schedule: ClassSlot[] = [];
export const partners: Partner[] = [];

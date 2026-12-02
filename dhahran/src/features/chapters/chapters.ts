/** The site is told in four chapters; each has its own page, then the journey ends at the offer. */
export const CHAPTERS = [
  { id: 'about', href: '/about', image: 't-warrior' },
  { id: 'training', href: '/training', image: 't-rig' },
  { id: 'community', href: '/community', image: 't-turf' },
  { id: 'club', href: '/club', image: 't-juice' },
] as const;
export type ChapterId = (typeof CHAPTERS)[number]['id'];

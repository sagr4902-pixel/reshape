/**
 * A clip still in two widths: `<name>-360.webp` beside the full file (540 px, or 720 px for the
 * people who speak). `sizes` says how wide it is drawn, so ordinary screens fetch the small one.
 */
export const still = (src: string, sizes: string) => ({
  src,
  srcSet: `${src.replace('.webp', '-360.webp')} 360w, ${src} ${src.includes('/story-') ? 720 : 540}w`,
  sizes,
});

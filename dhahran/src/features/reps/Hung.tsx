import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { media } from '@/content/club';
import { PlayIcon } from '@/components/ui/icons';
import { still } from '@/lib/still';

/** A silent loop cut from the clip it opens. */
const LOOPS: Record<string, string> = {
  'championships-athletes-day': 'live-bar',
  'community-tug-of-war': 'live-rope',
  'sessions-bar-flow': 'live-flow',
};

/**
 * Clips hung from a page title’s stroke: two on phones, three on wide screens.
 * `loop` ones move silently where they hang (src/lib/enhance/live.ts); pressing
 * any opens the whole clip with sound.
 */
export async function HungClips({ ids, locale, loop }: { ids: string[]; locale: Locale; loop?: boolean }) {
  const h = await getTranslations({ locale, namespace: 'home' });
  const r = await getTranslations({ locale, namespace: 'r.live' });
  const items = ids.map((id) => media.find((m) => m.id === id)!);
  return (
    <span className="hung-row" data-clips="">
      {items.map((m, i) => (
        <button key={m.id} type="button" className="hung" data-clip={m.src} data-poster={m.poster} data-caption={m.caption[locale]}>
          <span className="hung-pic pic">
            {loop ? (
              <video data-live="" src={`/assets/site/${LOOPS[m.id]}.mp4`} poster={`/assets/site/${LOOPS[m.id]}.webp`} width={396} height={704} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
            ) : (
              <img {...still(m.poster!, '(min-width: 1000px) 13vw, 38vw')} alt="" width={540} height={960} {...(i > 1 ? { loading: 'lazy' as const } : { fetchPriority: 'high' as const })} />
            )}
            <span className="play">
              <PlayIcon />
            </span>
          </span>
          <span className="hung-c">
            <span className="sr-only">{h('gallery.play')}: </span>
            {m.caption[locale]}
          </span>
        </button>
      ))}
      {loop && (
        <button type="button" className="hung-stop" data-live-toggle="" data-stop={r('stop')} data-go={r('go')} hidden>
          <i aria-hidden="true" />
          <span>{r('stop')}</span>
        </button>
      )}
    </span>
  );
}

/** Three faces from the club's own championship film: about the club means about its people. Any of them opens the film where they appear. */
export async function HungFaces({ locale }: { locale: Locale }) {
  const h = await getTranslations({ locale, namespace: 'home' });
  const r = await getTranslations({ locale, namespace: 'r.about' });
  const film = media.find((m) => m.id === 'championships-athletes-day')!;
  return (
    <span className="hung-row" data-clips="">
      {[1, 2, 3].map((n) => (
        <button key={n} type="button" className="hung" data-clip={film.src} data-start={6} data-poster={film.poster} data-caption={film.caption[locale]} {...(n > 1 ? { tabIndex: -1, 'aria-hidden': true } : {})}>
          <span className="hung-pic pic">
            <img {...still(`/assets/site/face-${n}.webp`, '(min-width: 1000px) 15vw, 40vw')} alt="" width={540} height={675} {...(n > 2 ? { loading: 'lazy' as const } : { fetchPriority: 'high' as const })} />
            <span className="play">
              <PlayIcon />
            </span>
          </span>
          <span className="hung-c">
            <span className="sr-only">{h('gallery.play')}: </span>
            {r(`film${n}`)}
          </span>
        </button>
      ))}
    </span>
  );
}

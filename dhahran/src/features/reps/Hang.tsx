import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { media } from '@/content/club';
import { PlayIcon } from '@/components/ui/icons';
import { still } from '@/lib/still';
import { WORDS } from './words';

/** The clip runs and the clock counts only while the visitor holds the button (see src/lib/enhance/hold.ts). */
export async function HangGame({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.hang' });
  const words = {
    hold: t('hold'),
    go: t('go'),
    again: t('again'),
    done: t.raw('done') as string,
    share: t.raw('shareText') as string,
    lines: [
      [0, t('l0')],
      [10, t('l10')],
      [30, t('l30')],
      [60, t('l60')],
    ],
  };
  return (
    <div className="game" id="hang" data-hold="" data-words={JSON.stringify(words)} data-testid="hang-game">
      <div className="game-view">
        {/* the still is a lazy picture under the clip: a poster would load with the first screen */}
        {/* cut from the club's adult championship clip, slowed and run back and forth */}
        <img src="/assets/site/hang-adult.webp" alt="" width={540} height={960} loading="lazy" />
        <video src="/assets/site/hang-adult.mp4" width={540} height={960} preload="none" muted playsInline loop aria-label={t('clip')} />
        <p className="game-clock num" data-hold-clock="" data-testid="hang-clock">
          00:00.0
        </p>
      </div>
      <div className="game-txt">
        <h3 className="h3">{t('game')}</h3>
        <button type="button" className="game-btn" data-hold-btn="" aria-pressed="false" data-testid="hang-btn">
          <span>{t('hold')}</span>
        </button>
        <p className="game-say" data-hold-say="" role="status" data-testid="hang-say">
          {t('hint')}
        </p>
        <a className="go" data-hold-share="" href="https://wa.me/" target="_blank" rel="noopener noreferrer" hidden>
          {t('share')}
        </a>
      </div>
    </div>
  );
}

/** Rep 6. Where everybody starts, and what happens after. */
export async function Hang({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.hang' });
  const s = await getTranslations({ locale, namespace: 'story' });
  const h = await getTranslations({ locale, namespace: 'home' });
  const lesson = media.find((m) => m.id === 'sessions-inverted-rows')!;
  return (
    <section className="sec on-fire" data-rep="" aria-labelledby="hang-h">
      <div className="wrap">
        <div className="split-head">
          <h2 id="hang-h" className="h2">
            {WORDS.hang[locale].text}
          </h2>
          <p className="sub">{t('sub')}</p>
        </div>
        <div className="hang-grid">
          <HangGame locale={locale} />
          <div className="after">
            <h3 className="h3">{t('after')}</h3>
            <ol className="steps">
              {(['one', 'two', 'three', 'four'] as const).map((k) => (
                <li key={k}>
                  <span className="d steps-t">{s(`method.steps.${k}.t`)}</span>
                  <span className="soft">{s(`method.steps.${k}.d`)}</span>
                </li>
              ))}
            </ol>
            {/* the group the third step promises, from a real class */}
            <figure className="lesson" data-clips="">
              <button type="button" className="pic" data-clip={lesson.src} data-poster={lesson.poster} data-caption={lesson.caption[locale]}>
                <img {...still(lesson.poster!, '(min-width: 1000px) 34vw, 92vw')} alt="" width={464} height={832} loading="lazy" />
                <span className="play">
                  <PlayIcon />
                </span>
                <span className="sr-only">
                  {h('gallery.play')}: {lesson.caption[locale]}
                </span>
              </button>
              <figcaption className="d">{t('quote')}</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}

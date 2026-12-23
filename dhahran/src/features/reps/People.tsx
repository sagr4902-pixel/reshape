import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { media, stories } from '@/content/club';
import { PlayIcon } from '@/components/ui/icons';
import { still } from '@/lib/still';
import { WORDS } from './words';

const q = (txt: string, locale: Locale) => (locale === 'ar' ? `«${txt}»` : `“${txt}”`);

/** Members' own words, hung in a row. Each opens at the second that person starts to speak. */
export async function StoryRow({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.people' });
  return (
    <ul className="wire" id="stories" data-clips="" data-in="">
      {stories
        .filter((s) => s.consent)
        .map((s) => (
          <li key={s.id} className="story">
            <button type="button" className="story-pic" data-clip={s.video} data-start={s.start} data-poster={s.photo} data-caption={`${q(s.quote[locale], locale)} ${s.name[locale]}`} aria-label={`${t('play')}: ${s.name[locale]}`}>
              <span className="pic">
                <img {...still(s.photo!, '244px')} alt="" width={720} height={1280} loading="lazy" />
                <span className="play">
                  <PlayIcon />
                </span>
              </span>
            </button>
            <blockquote className="story-q">{q(s.quote[locale], locale)}</blockquote>
            <p className="story-n">{s.name[locale]}</p>
            {s.result && <p className="story-r">{s.result[locale]}</p>}
          </li>
        ))}
    </ul>
  );
}

/** Club clips: all of them with tabs, one group, or a few by name. */
export async function ClipStrip({ locale, only, ids }: { locale: Locale; only?: string; ids?: string[] }) {
  const h = await getTranslations({ locale, namespace: 'home' });
  const items = ids ? ids.map((id) => media.find((m) => m.id === id)!) : media.filter((m) => m.kind === 'video' && (!only || m.group === only));
  const groups = ['championships', 'sessions', 'community', 'kids', 'interviews'].filter((g) => items.some((m) => m.group === g));
  return (
    <div data-clips="" data-testid="clips">
      {!only && !ids && (
        <div className="tabs" role="group" aria-label={h('gallery.title')}>
          {['all', ...groups].map((g, i) => (
            <button key={g} type="button" className="tab" data-tab={g} aria-pressed={i === 0} data-testid={`reel-tab-${g}`}>
              {g === 'all' ? h('gallery.all') : h(`gallery.groups.${g}`)}
            </button>
          ))}
        </div>
      )}
      <ul className={`strip-row ${items.length < 7 ? 'strip-few' : ''}`} data-strip="">
        {items.map((m) => (
          <li key={m.id} data-group={m.group}>
            <button type="button" className="clip" data-clip={m.src} data-poster={m.poster} data-caption={m.caption[locale]} data-testid="reel-card">
              <span className="pic">
                <img {...still(m.poster!, '(min-width: 640px) 25vw, 37vw')} alt="" width={540} height={960} loading="lazy" />
                <span className="play">
                  <PlayIcon />
                </span>
              </span>
              <span className="clip-c">
                <span className="sr-only">{h('gallery.play')}: </span>
                {m.caption[locale]}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One dialog plays whatever was picked (see src/lib/enhance/clips.ts). */
export async function Player({ locale }: { locale: Locale }) {
  const h = await getTranslations({ locale, namespace: 'home' });
  return (
    <dialog className="player" data-player="" data-testid="reel-player" aria-label={h('gallery.title')}>
      <div className="player-in">
        <video controls playsInline preload="none" />
        <div className="player-bar">
          <p data-player-text="" />
          <div className="player-acts">
            <button type="button" data-player-step="-1" aria-label={h('gallery.prev')} className="player-btn">
              <span className="arrow">→</span>
            </button>
            <span className="num" data-player-count="" />
            <button type="button" data-player-step="1" aria-label={h('gallery.next')} className="player-btn">
              <span className="arrow">←</span>
            </button>
            <button type="button" data-player-close="" className="btn btn-fire" data-testid="reel-close">
              {h('gallery.close')}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** A few clips for the home page; the rest are on the community page. */
const PICKED = ['championships-highlights', 'championships-kids-final', 'community-tug-of-war', 'sessions-bar-flow', 'community-kids-event', 'championships-athletes-day'];

/** Rep 6. Members and champions, in their own voices. */
export async function People({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.people' });
  return (
    <section className="sec on-sand people" data-rep="" aria-labelledby="people-h">
      <div className="wrap">
        <div className="split-head">
          <h2 id="people-h" className="h2">
            {WORDS.people[locale].text}
          </h2>
          <p className="sub">{t('sub')}</p>
        </div>
      </div>
      <StoryRow locale={locale} />
      <div className="wrap clips-head">
        <h3 className="h3">{t('clips')}</h3>
        <p className="soft">{t('where')}</p>
      </div>
      <ClipStrip locale={locale} ids={PICKED} />
      <div className="wrap">
        <Link href="/community" className="go mt-4">
          {t('all')}
        </Link>
      </div>
    </section>
  );
}

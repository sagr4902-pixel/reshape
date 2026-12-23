import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { perMonthMinor, programById, publicMemberships } from '@/content';
import { formatPrice } from '@/lib/catalog/resolve';
import { still } from '@/lib/still';
import { Banner, Stretch } from '@/components/type/Lockup';
import { HeadActs } from '@/features/reps/JoinButton';
import { NextStep } from '@/features/reps/NextStep';

type Props = { params: Promise<{ locale: Locale }> };

// Prerendered per locale. Environment flags are read at build time (see docs/deployment.md).
export const dynamic = 'error';
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'programs' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/programs', title: t('metaTitle'), description: t('metaDescription'), siteName: m('siteName') });
}

/** Two across on phones, four on wide screens. */
const POSTER = '(min-width: 1000px) 24vw, 44vw';

/**
 * One poster each, printed the same way: the adults' sports in two inks, the children as
 * they are. Pictures of HYROX and CrossFit are owner-supplied stock, never captioned as the
 * club; the other two are from the club's own clips. `lum` opens up the darker ones.
 */
const POSTERS = [
  { id: 'calisthenics', pic: still('/assets/site/poster-pull.webp', POSTER), pos: '50% 20%', lum: 1.2, core: true },
  { id: 'hybrid-endurance', pic: still('/assets/site/poster-sled.webp', POSTER), pos: '50% 50%', lum: 1.8 },
  { id: 'functional-training', pic: still('/assets/site/poster-tire.webp', POSTER), pos: '16% 0%', lum: 1.65 },
  { id: 'kids', pic: still('/assets/stills/championships-kids-final.webp', POSTER), pos: '50% 26%' },
] as const;

/** The choice comes first: the four posters hang in the opening itself, and each one is the way to its page. */
export default async function ProgramsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'r.programs' });
  const r = await getTranslations({ locale, namespace: 'r' });
  const h = await getTranslations({ locale, namespace: 'home' });
  const g = await getTranslations({ locale, namespace: 'programs' });
  const year = publicMemberships(locale).find((m) => m.id === 'gym-12m');
  const per = year ? perMonthMinor(year) : null;

  return (
    <>
      <section className="head phead on-sand head-posters" aria-labelledby="page-h">
        <div className="wrap">
          <Banner as="h1" id="page-h" text={t('title')} em={locale === 'ar' ? 4.95 : 7.5} />
          <ul className="posters" data-in="" aria-label={t('list')}>
            {POSTERS.map((p, i) => (
              <li key={p.id} className="poster">
                <Link href={programById(p.id)!.route}>
                  <span className={`poster-pic ${'lum' in p ? 'duo' : ''}`} aria-hidden="true">
                    <img {...p.pic} alt="" width={480} height={640} fetchPriority={i < 2 ? 'high' : undefined} style={{ objectPosition: p.pos, '--lum': 'lum' in p ? p.lum : undefined } as React.CSSProperties} />
                  </span>
                  {'core' in p && <span className="poster-core">{g('flagship')}</span>}
                  <span className="poster-t d">
                    <Stretch>{t(`tiles.${p.id}.t`)}</Stretch>
                  </span>
                  <span className="poster-s">{t(`tiles.${p.id}.s`)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="phead-txt">
            <p className="sub">{t('sub')}</p>
            <div className="acts">
              <HeadActs locale={locale} price="gym" quiet={{ src: 'program' }} />
            </div>
          </div>
        </div>
      </section>

      <section className="sec on-ink" aria-labelledby="also-h">
        <div className="wrap">
          <h2 id="also-h" className="h2">
            {t('also')}
          </h2>
          <ul className="rows">
            {(['football-performance', 'kids-martial-arts'] as const).map((id) => (
              <li key={id} className="row">
                <Link href={programById(id)!.route}>
                  <span className="row-t d">
                    <Stretch>{t(`tiles.${id}.t`)}</Stretch>
                  </span>
                  <span className="row-s">{t(`tiles.${id}.s`)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec on-chalk" aria-labelledby="method-h">
        <div className="wrap">
          <div className="split-head">
            <h2 id="method-h" className="h2">
              {h('method.title')}
            </h2>
            <p className="sub soft">{h('method.body')}</p>
          </div>
          <ol className="ladder" data-in="">
            {(['one', 'two', 'three', 'four', 'five'] as const).map((k, i) => (
              <li key={k} style={{ '--n': i, '--w': `${(i + 1) * 20}%` } as React.CSSProperties}>
                <i aria-hidden="true" />
                <span className="d ladder-t">{h(`method.steps.${k}.t`)}</span>
                <span className="soft">{h(`method.steps.${k}.d`)}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec on-fire" aria-labelledby="one-h">
        <div className="wrap">
          <h2 id="one-h" className="h2">
            {t('single')}
          </h2>
          <p className="sub mt-4">{t('band')}</p>
          {per !== null && <p className="kids-from">{r('kids.from', { price: formatPrice(per, locale) })}</p>}
          <Link href="/memberships" className="btn btn-line mt-5">
            {r('plans.all')}
          </Link>
        </div>
      </section>

      <NextStep locale={locale} source="program" />
    </>
  );
}

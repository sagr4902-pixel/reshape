import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { perMonthMinor, programById, publicMemberships } from '@/content';
import { formatPrice } from '@/lib/catalog/resolve';
import { still } from '@/lib/still';
import { Lockup, Stretch } from '@/components/type/Lockup';
import { Ball, Belt } from '@/components/type/strokes';
import { WORDS } from '@/features/reps/words';
import { PageHead } from '@/features/reps/PageHead';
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

/** `pos` keeps the athlete in the frame; `zoom` brings a small figure closer. */
const ROW = '(min-width: 1000px) 240px, 84px';
const pic = (file: { src: string; srcSet?: string; sizes?: string }, pos: string, zoom?: number): ReactNode => <img {...file} alt="" width={540} height={540} loading="lazy" style={{ objectPosition: pos, scale: zoom, transformOrigin: pos }} />;

/** The core sport first. Pictures of HYROX and CrossFit are owner-supplied stock, never captioned as the club. */
const ROWS: [id: string, picture: ReactNode][] = [
  ['calisthenics', pic(still('/assets/stills/sessions-bar-flow.webp', ROW), '50% 45%')],
  ['hybrid-endurance', pic({ src: '/assets/site/goal-hyrox.webp' }, '52% 45%', 1.5)],
  ['functional-training', pic({ src: '/assets/site/goal-crossfit.webp' }, '50% 45%')],
  ['kids', pic(still('/assets/stills/kids-one-two-three.webp', ROW), '50% 26%')],
  ['football-performance', <Ball key="b" />],
  ['kids-martial-arts', <Belt key="m" className="" fill="var(--color-panel)" />],
];

export default async function ProgramsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'r.programs' });
  const r = await getTranslations({ locale, namespace: 'r' });
  const h = await getTranslations({ locale, namespace: 'home' });
  const year = publicMemberships(locale).find((m) => m.id === 'gym-12m');
  const per = year ? perMonthMinor(year) : null;

  return (
    <>
      <PageHead
        word={WORDS.programs[locale]}
        tone="fire"
        kind="over"
        fill={58}
        eyebrow={t('eyebrow')}
        sub={t('sub')}
        className="head-stand"
        art={
          <span className="art art-on stand">
            <img src="/assets/site/handstand.svg" alt="" width={470} height={1092} fetchPriority="high" />
          </span>
        }
      >
        <HeadActs locale={locale} price="gym" quiet={{ src: 'program' }} />
      </PageHead>

      <section className="sec on-ink" aria-labelledby="list-h">
        <div className="wrap">
          <h2 id="list-h" className="sr-only">
            {t('list')}
          </h2>
          <ul className="rows">
            {ROWS.map(([id, picture], i) => (
              <li key={id} className={`row row-${i + 1}`}>
                <Link href={programById(id)!.route}>
                  <span className="row-t d">
                    <Stretch>{t(`tiles.${id}.t`)}</Stretch>
                  </span>
                  <span className="row-s">{t(`tiles.${id}.s`)}</span>
                  <span className="row-w" aria-hidden="true">
                    {picture}
                  </span>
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

      <section className="sec on-sand" aria-labelledby="one-h">
        <div className="wrap">
          <Lockup word={WORDS.single[locale]} id="one-h" fill={52} />
          <div className="next-row">
            <p className="sub">
              {t('band')}
              {per !== null && <b className="kids-from block">{r('kids.from', { price: formatPrice(per, locale) })}</b>}
            </p>
            <Link href="/memberships" className="btn btn-line">
              {r('plans.all')}
            </Link>
          </div>
        </div>
      </section>

      <NextStep locale={locale} source="program" />
    </>
  );
}

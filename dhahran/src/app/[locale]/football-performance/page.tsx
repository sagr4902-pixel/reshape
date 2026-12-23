import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { programById, registerHref } from '@/content';
import { GoalNet } from '@/components/type/strokes';
import { WORDS } from '@/features/reps/words';
import { PageHead } from '@/features/reps/PageHead';
import { NextStep } from '@/features/reps/NextStep';
import { Answers, Themes } from '@/features/reps/ProgramBody';

type Props = { params: Promise<{ locale: Locale }> };

// Prerendered per locale. Environment flags are read at build time (see docs/deployment.md).
export const dynamic = 'error';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'football' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/football-performance', title: t('metaTitle'), description: t('metaDescription'), siteName: m('siteName') });
}

/** No packages are sold for this program: the one step is a conversation. */
export default async function FootballPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'football' });
  const program = programById('football-performance')!;
  const cta = registerHref({ program: program.id, intent: 'membership-consultation', src: 'football' });
  return (
    <>
      <PageHead word={WORDS.football[locale]} tone="ink" kind="under" fill={46} sub={program.summary[locale]} className="head-goal" art={<GoalNet />}>
        <Link href={cta} className="btn btn-line" data-testid="football-cta">
          {t('cta')}
        </Link>
      </PageHead>
      <Themes program={program} locale={locale} tone="fire" />
      <section className="sec on-chalk" aria-labelledby="how-h">
        <div className="wrap">
          <h2 id="how-h" className="h2">
            {t('processTitle')}
          </h2>
          <ol className="ladder ladder-3 mt-8" data-in="">
            {(['one', 'two', 'three'] as const).map((k, i) => (
              <li key={k} style={{ '--n': i, '--w': `${(i + 1) * 33}%` } as React.CSSProperties}>
                <i aria-hidden="true" />
                <span className="d ladder-t">{t(`process.${k}.t`)}</span>
                <span className="soft">{t(`process.${k}.d`)}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Answers program={program} locale={locale} location="football">
        <div className="clauses mt-8">
          <h2 className="h3">{t('boundTitle')}</h2>
          <ul className="mt-2">
            {program.boundaries![locale].map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </Answers>
      <NextStep locale={locale} source="football" word="season" second={{ href: cta, label: t('cta') }} sub={program.audienceNote[locale]} />
    </>
  );
}

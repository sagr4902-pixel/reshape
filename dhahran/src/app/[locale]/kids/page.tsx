import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { programById, registerHref } from '@/content';
import { FaqList } from '@/components/ui/Faq';
import { WORDS } from '@/features/reps/words';
import { PageHead } from '@/features/reps/PageHead';
import { HungClips } from '@/features/reps/Hung';
import { NextStep } from '@/features/reps/NextStep';
import { PlanSet } from '@/features/reps/Plans';
import { HeadActs } from '@/features/reps/JoinButton';
import { ClipStrip, Player } from '@/features/reps/People';
import { Say } from '@/features/reps/Say';

type Props = { params: Promise<{ locale: Locale }> };

// Prerendered per locale. Environment flags are read at build time (see docs/deployment.md).
export const dynamic = 'error';
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'kids' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/kids', title: t('metaTitle'), description: t('metaDescription'), siteName: m('siteName') });
}

/** Written for the parent: what the child does, what they will be shown, what it costs. */
export default async function KidsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'kids' });
  const r = await getTranslations({ locale, namespace: 'r' });
  const c = await getTranslations({ locale, namespace: 'common' });
  const kids = programById('kids')!;
  const martial = programById('kids-martial-arts')!;
  const cta = registerHref({ program: 'kids', intent: 'program-inquiry', src: 'kids' });

  return (
    <>
      <PageHead
        word={WORDS.kidsPage[locale]}
        tone="sand"
        kind="under"
        fill={48}
        className="head-kid"
        eyebrow={r('kidsPage.eyebrow')}
        sub={kids.summary[locale]}
        art={<HungClips locale={locale} ids={['championships-kids-final', 'community-kids-event', 'community-tug-of-war']} />}
      >
        <HeadActs locale={locale} to="#plans" price="kids" quiet={{ href: cta, label: t('cta'), testId: 'kids-cta' }} />
      </PageHead>

      <section className="sec on-fire" aria-labelledby="how-h">
        <div className="wrap two">
          <div>
            <h2 id="how-h" className="h2">
              {t('howTitle')}
            </h2>
            <ol className="steps">
              {(['one', 'two', 'three'] as const).map((k) => (
                <li key={k}>
                  <span className="d steps-t">{t(`how.${k}.t`)}</span>
                  <span className="soft">{t(`how.${k}.d`)}</span>
                </li>
              ))}
            </ol>
            <p className="note mt-3">{t('howNote')}</p>
          </div>
          <div>
            <h2 className="h3">{r('kidsPage.learn')}</h2>
            <ul className="plain-list mt-3">
              {kids.themes[locale].map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="d after-q">{r('kidsPage.promise')}</p>
          </div>
        </div>
      </section>

      <section className="sec on-ink" aria-labelledby="watch-h">
        <div className="wrap split-head">
          <h2 id="watch-h" className="h2">
            {r('kids.watch')}
          </h2>
          <p className="soft">{r('people.where')}</p>
        </div>
        <ClipStrip locale={locale} only="kids" />
        <div className="wrap two two-even mt-10" data-clips="">
          <Say id="energy" locale={locale} />
          <Say id="young-fearless" locale={locale} />
        </div>
      </section>

      <section className="sec on-chalk plans-sec" id="plans" aria-labelledby="plans-h">
        <div className="wrap">
          <h2 id="plans-h" className="h2">
            {r('program.plans')}
          </h2>
          <PlanSet locale={locale} source="kids" groups={['kids']} programId="kids" />
        </div>
      </section>

      <section className="sec on-sand" aria-labelledby="ask-h">
        <div className="wrap two two-even">
          <div>
            <h2 id="ask-h" className="h3">
              {t('parentTitle')}
            </h2>
            <FaqList faqs={kids.faqs} locale={locale} />
          </div>
          <div className="stack">
            <div className="clauses">
              <h2 className="h3">{r('kidsPage.data')}</h2>
              <p className="pb-3">{t('dataBody')}</p>
            </div>
            <h2 className="h3 pt-4">{t('martialTitle')}</h2>
            <p>{martial.summary[locale]}</p>
            <Link href={martial.route} className="go">
              {c('viewProgram')}
            </Link>
          </div>
        </div>
      </section>

      <NextStep locale={locale} source="kids" word="childTurn" join="#plans" sub={r('next.subKids')} second={{ href: cta, label: t('cta') }} />
      <Player locale={locale} />
    </>
  );
}

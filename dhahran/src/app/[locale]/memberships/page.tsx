import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { registerHref } from '@/content';
import { WORDS } from '@/features/reps/words';
import { PageHead } from '@/features/reps/PageHead';
import { NextStep } from '@/features/reps/NextStep';
import { Extras, PlanSet } from '@/features/reps/Plans';
import { Player } from '@/features/reps/People';
import { Say } from '@/features/reps/Say';

type Props = { params: Promise<{ locale: Locale }> };

// Prerendered per locale. Environment flags are read at build time (see docs/deployment.md).
export const dynamic = 'error';

// Re-evaluate freshness rules hourly so a stale verified price is withdrawn without a redeploy.
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'memberships' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/memberships', title: t('metaTitle'), description: t('metaDescription'), siteName: m('siteName') });
}

/** Prices first, in the same screen as the title: on wide screens the plates hang from its stroke. */
export default async function MembershipsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'r.members' });
  const f = await getTranslations({ locale, namespace: 'r.final' });
  const m = await getTranslations({ locale, namespace: 'memberships' });

  return (
    <>
      <PageHead
        word={WORDS.memberships[locale]}
        tone="chalk"
        kind="over"
        fill={50}
        cap="min(15rem, 25svh)"
        className="head-load rack"
        extra={
          <div id="plans" className="load-plans">
            <PlanSet locale={locale} source="memberships" />
          </div>
        }
      />
      <section className="sec on-fire says" aria-labelledby="heard-h" data-clips="">
        <div className="wrap">
          <h2 id="heard-h" className="h3">
            {t('heard')}
          </h2>
          <div className="two two-even">
            <Say id="majed" locale={locale} />
            <Say id="mohammed" locale={locale} />
          </div>
        </div>
      </section>
      <section className="sec on-sand" aria-labelledby="extras-h">
        <div className="wrap two two-even">
          <div>
            <h2 id="extras-h" className="h3">
              {t('extras')}
            </h2>
            <p className="soft">{m('groups.extra.body')}</p>
            <Extras locale={locale} />
          </div>
          <div>
            <h2 className="h3">{t('faq')}</h2>
            <div className="faq">
              {(['include', 'pay', 'level', 'where'] as const).map((k) => (
                <details key={k} open={k === 'include'}>
                  <summary>
                    <span>{f(`items.${k}.q`)}</span>
                    <span className="goal-x" aria-hidden="true" />
                  </summary>
                  <p className="soft">{f(`items.${k}.a`)}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
      <NextStep locale={locale} source="memberships" word="unsure" sub={t('help')} join="#plans" second={{ href: registerHref({ intent: 'membership-consultation', src: 'memberships' }), label: m('helpCta') }} />
      <Player locale={locale} />
    </>
  );
}

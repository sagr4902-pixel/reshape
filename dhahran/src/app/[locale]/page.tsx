import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { env } from '@/lib/env';
import { offer, offerState } from '@/content';
import { Lockup } from '@/components/type/Lockup';
import { WORDS } from '@/features/reps/words';
import { Hero } from '@/features/reps/Hero';
import { Goals } from '@/features/reps/Goals';
import { Hang } from '@/features/reps/Hang';
import { CoachRep } from '@/features/reps/CoachRep';
import { People, Player } from '@/features/reps/People';
import { KidsRep } from '@/features/reps/KidsRep';
import { AskLine, OfferSlab, PlanSet } from '@/features/reps/Plans';
import { Final } from '@/features/reps/Final';

type Props = { params: Promise<{ locale: Locale }> };

// Prerendered per locale. Environment flags are read at build time (see docs/deployment.md).
export const dynamic = 'error';

// Re-checked hourly, so the page moves on by itself when an offer ends or a price is due for review.
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '', title: t('titleDefault'), description: t('description'), siteName: t('siteName'), absoluteTitle: true });
}

/**
 * The home page is one training set of eight repetitions: strength, goal, start,
 * coach, people, child, price, and the next set. Each part answers the question
 * the one before it raises, and the counter in the header and dock keeps score.
 */
export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const r = await getTranslations({ locale, namespace: 'r.plans' });
  return (
    <>
      <Hero locale={locale} />
      <Goals locale={locale} />
      <Hang locale={locale} />
      <CoachRep locale={locale} />
      <People locale={locale} />
      <KidsRep locale={locale} />
      <section className="sec on-chalk plans-sec" id="plans" data-rep="" aria-labelledby="plans-h">
        <div className="wrap">
          <OfferSlab locale={locale} state={offerState(offer, env().appEnv)} />
          <Lockup word={WORDS.plans[locale]} id="plans-h" fill={64} />
          <PlanSet locale={locale} source="home" />
          <div className="plans-end">
            <AskLine locale={locale} location="home" />
            <Link href="/memberships" className="go">
              {r('all')}
            </Link>
          </div>
        </div>
      </section>
      <Final locale={locale} />
      <Player locale={locale} />
    </>
  );
}

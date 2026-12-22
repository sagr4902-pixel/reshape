import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { env } from '@/lib/env';
import { registerHref } from '@/content';
import { achievements } from '@/content/club';
import { Awaiting } from '@/components/ui/Awaiting';
import { WORDS } from '@/features/reps/words';
import { PageHead } from '@/features/reps/PageHead';
import { HungClips } from '@/features/reps/Hung';
import { NextStep } from '@/features/reps/NextStep';
import { ClipStrip, Player, StoryRow } from '@/features/reps/People';

type Props = { params: Promise<{ locale: Locale }> };

export const dynamic = 'error';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'chapters' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/community', title: t('community.title'), description: t('community.sub'), siteName: m('siteName') });
}

/** The people: their clips move in the title, their own words come next. */
export default async function CommunityPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const h = await getTranslations({ locale, namespace: 'home' });
  const c = await getTranslations({ locale, namespace: 'chapters' });
  const r = await getTranslations({ locale, namespace: 'r' });
  const preview = env().appEnv !== 'production';
  return (
    <>
      <PageHead word={WORDS.community[locale]} tone="ink" kind="under" fill={44} className="head-live" eyebrow={r('community.eyebrow')} sub={c('community.sub')} art={<HungClips locale={locale} loop ids={['championships-athletes-day', 'community-tug-of-war', 'sessions-bar-flow']} />}>
        <Link href={registerHref({ intent: 'trial-request' })} className="btn btn-fire">
          {r('hero.visit')}
        </Link>
      </PageHead>

      <section className="sec on-fire" aria-labelledby="stories-h">
        <div className="wrap split-head">
          <h2 id="stories-h" className="h2">
            {r('community.stories')}
          </h2>
          <p className="sub">{r('people.sub')}</p>
        </div>
        <StoryRow locale={locale} />
      </section>

      <section className="sec on-sand" aria-labelledby="clips-h">
        <div className="wrap">
          <h2 id="clips-h" className="h2">
            {r('community.clips')}
          </h2>
        </div>
        <ClipStrip locale={locale} />
      </section>

      <section className="sec on-ink" aria-labelledby="team-h">
        <div className="wrap two">
          <div>
            <h2 id="team-h" className="h2">
              {r('community.teamT')}
            </h2>
            <p className="sub soft mt-4">{h('team.body')}</p>
          </div>
          <ol className="steps mt-0">
            {(['one', 'two', 'three', 'four'] as const).map((k) => (
              <li key={k}>
                <span className="d steps-t">{h(`team.items.${k}.t`)}</span>
                <span className="soft">{h(`team.items.${k}.d`)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="wrap">
          {achievements.length > 0 ? (
            <ul className="extras">
              {[...achievements]
                .sort((a, b) => b.year - a.year)
                .map((a) => (
                  <li key={a.id}>
                    <span className="extras-t">
                      {a.title[locale]}
                      {a.detail && <span className="soft block">{a.detail[locale]}</span>}
                    </span>
                    <span className="num">{a.year}</span>
                  </li>
                ))}
            </ul>
          ) : (
            preview && <Awaiting label={h('awaiting.label')} needs={h('awaiting.achievements')} />
          )}
        </div>
      </section>

      <section className="sec on-chalk" aria-labelledby="changes-h">
        <div className="wrap">
          <h2 id="changes-h" className="h2">
            {r('community.changes')}
          </h2>
          <ul className="nine">
            {(['pullup', 'strength', 'weight', 'confidence', 'muscleup', 'lifestyle', 'age', 'joy', 'mindset'] as const).map((k) => (
              <li key={k}>
                <span className="d">{h(`outcomes.items.${k}.t`)}</span>
                <span className="soft">{h(`outcomes.items.${k}.d`)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <NextStep locale={locale} source="home" />
      <Player locale={locale} />
    </>
  );
}

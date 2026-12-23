import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { achievements } from '@/content/club';
import { WORDS } from '@/features/reps/words';
import { PageHead } from '@/features/reps/PageHead';
import { HungClips } from '@/features/reps/Hung';
import { HeadActs } from '@/features/reps/JoinButton';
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

const CHANGES = ['pullup', 'strength', 'confidence', 'weight', 'muscleup', 'lifestyle', 'age', 'joy', 'mindset'] as const;

/** The people: their clips move in the title, their own words come next. */
export default async function CommunityPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const h = await getTranslations({ locale, namespace: 'home' });
  const c = await getTranslations({ locale, namespace: 'chapters' });
  const r = await getTranslations({ locale, namespace: 'r' });
  return (
    <>
      <PageHead word={WORDS.community[locale]} tone="ink" kind="under" fill={44} className="head-live" eyebrow={r('community.eyebrow')} sub={c('community.sub')} art={<HungClips locale={locale} loop ids={['championships-athletes-day', 'community-tug-of-war', 'sessions-bar-flow']} />}>
        <HeadActs locale={locale} quiet={{ src: 'home' }} />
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
        <div className="wrap split-head">
          <h2 id="clips-h" className="h2">
            {r('community.clips')}
          </h2>
          <p className="soft">{r('people.where')}</p>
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
        {achievements.length > 0 && (
          <div className="wrap">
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
          </div>
        )}
      </section>

      <section className="sec on-chalk" aria-labelledby="changes-h">
        <div className="wrap">
          <h2 id="changes-h" className="h2">
            {r('community.changes')}
          </h2>
          {[CHANGES.slice(0, 3), CHANGES.slice(3)].map((list, i) => {
            const items = (
              <ul className={i === 0 ? 'nine nine-top' : 'nine'}>
                {list.map((k) => (
                  <li key={k}>
                    <span className="d">{h(`outcomes.items.${k}.t`)}</span>
                    <span className="soft">{h(`outcomes.items.${k}.d`)}</span>
                  </li>
                ))}
              </ul>
            );
            return i === 0 ? (
              <div key={i}>{items}</div>
            ) : (
              <details key={i} className="rest">
                <summary className="btn btn-line">{r('community.rest')}</summary>
                {items}
              </details>
            );
          })}
        </div>
      </section>

      <NextStep locale={locale} source="home" word="joinIn" />
      <Player locale={locale} />
    </>
  );
}

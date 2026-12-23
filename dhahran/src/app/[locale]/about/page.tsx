import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { programById } from '@/content';
import { coaches, media, partners, schedule } from '@/content/club';
import { still } from '@/lib/still';
import { PlayIcon } from '@/components/ui/icons';
import { ReBoard } from '@/components/type/strokes';
import { WORDS } from '@/features/reps/words';
import { PageHead } from '@/features/reps/PageHead';
import { HungFaces } from '@/features/reps/Hung';
import { Bibs, CoachName } from '@/features/reps/CoachRep';
import { Player } from '@/features/reps/People';
import { HeadActs } from '@/features/reps/JoinButton';
import { NextStep } from '@/features/reps/NextStep';

type Props = { params: Promise<{ locale: Locale }> };

export const dynamic = 'error';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'chapters' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/about', title: t('about.title'), description: t('about.sub'), siteName: m('siteName') });
}

const RE = ['build', 'create', 'think', 'start', 'connect', 'shape'] as const;
const FOUR = ['king', 'warrior', 'magician', 'lover'] as const;

/** Its people first, then who leads them, what the club believes and what surrounds the training. */
export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const h = await getTranslations({ locale, namespace: 'home' });
  const s = await getTranslations({ locale, namespace: 'story' });
  const r = await getTranslations({ locale, namespace: 'r' });
  const coach = coaches.find((c) => c.lead)!;
  const film = media.find((m) => m.id === 'championships-athletes-day')!;
  return (
    <>
      <PageHead word={WORDS.about[locale]} tone="fire" kind="under" fill={locale === 'ar' ? 44 : 34} cap="min(11rem, 17svh)" className="head-faces" eyebrow={r('about.eyebrow')} sub={r('about.sub')} art={<HungFaces locale={locale} />}>
        <HeadActs locale={locale} quiet={{ src: 'home' }} />
      </PageHead>

      <section className="sec on-ink coach" id="coach" aria-labelledby="coach-h" data-testid={`coach-${coach.id}`}>
        <div className="wrap">
          <p className="coach-role">{r('coach.role')}</p>
          <CoachName locale={locale} />
          <Bibs locale={locale} />
          <blockquote className="coach-q d">{locale === 'ar' ? `«${s('coach.quote')}»` : `“${s('coach.quote')}”`}</blockquote>
          <details className="letter-more">
            <summary className="btn btn-line">{r('coach.full')}</summary>
            <p className="letter">{/* the medals already hang above as figures */ coach.message?.[locale].replace(/\s*\p{Extended_Pictographic}+/gu, '')}</p>
          </details>
        </div>
      </section>

      <section className="sec on-chalk" aria-labelledby="origin-h">
        <div className="wrap two origin-row">
          <div>
            <h2 id="origin-h" className="origin">
              {s('origin.q')}
            </h2>
            <p className="sub mt-5">{s('origin.a')}</p>
          </div>
          {/* championship day, from the club's own film: the people the question is about */}
          <figure className="crowd" data-clips="">
            <button type="button" className="pic" data-clip={film.src} data-start={23} data-poster={film.poster} data-caption={film.caption[locale]}>
              <img {...still('/assets/site/crowd.webp', '(min-width: 1000px) 38vw, 92vw')} alt="" width={540} height={675} loading="lazy" />
              <span className="play">
                <PlayIcon />
              </span>
              <span className="sr-only">
                {h('gallery.play')}: {film.caption[locale]}
              </span>
            </button>
          </figure>
        </div>
        <div className="wrap re" data-in="">
          <ReBoard words={['Build', 'Create', 'Think', 'Start', 'Connect', 'Shape']} />
          <div>
            <h3 className="h3">{r('about.board')}</h3>
            <ul className="res">
              {RE.map((k) => (
                <li key={k}>
                  <span className="num" lang="en">
                    {h(`identity.words.${k}.w`)}
                  </span>
                  <span className="font-semibold">{h(`identity.words.${k}.t`)}</span>
                  <span className="soft">{h(`identity.words.${k}.d`)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="sec on-sand" aria-labelledby="why-h">
        <div className="wrap two">
          <div>
            <h2 id="why-h" className="h2">
              {s('why.big')}
            </h2>
            <table className="versus">
              <thead>
                <tr>
                  <th scope="col">{s('why.usual')}</th>
                  <th scope="col">{s('why.us')}</th>
                </tr>
              </thead>
              <tbody>
                {(['one', 'two', 'three', 'four', 'five'] as const).map((k) => (
                  <tr key={k}>
                    <td>{s(`why.rows.${k}.a`)}</td>
                    <td>{s(`why.rows.${k}.b`)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3 className="h3">{s('why.promiseTitle')}</h3>
            <ul className="plain-list mt-3">
              {(['one', 'two', 'three', 'four'] as const).map((k) => (
                <li key={k}>{s(`why.promise.${k}`)}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="sec on-ink" id="club" aria-labelledby="club-h">
        <div className="wrap">
          <div className="two club-row">
            {/* the owner's juice bar pictures, cut out to stand on the bar */}
            <div className="shelf">
              <img src="/assets/site/shaker.webp" alt="" width={231} height={512} loading="lazy" decoding="async" />
              <img src="/assets/site/glass.webp" alt="" width={498} height={738} loading="lazy" decoding="async" />
              <img src="/assets/site/jar.webp" alt="" width={282} height={462} loading="lazy" decoding="async" />
            </div>
            <div>
              <h2 id="club-h" className="h2">
                {r('about.club')}
              </h2>
              <ul className="around">
                {(['juice', 'facilities'] as const).map((k) => (
                  <li key={k}>
                    <span className="h3 d">{r(k === 'juice' ? 'about.juice' : 'about.care')}</span>
                    <span className="soft">{h(`${k}.body`)}</span>
                  </li>
                ))}
                {(['recovery', 'workshops', 'partners', 'merch'] as const).map((k) => (
                  <li key={k}>
                    <span className="h3 d">{h(`beyond.items.${k}.t`)}</span>
                    <span className="soft">{h(`beyond.items.${k}.d`)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {partners.length > 0 && (
            <>
              <h3 className="h3 mt-10">{h('beyond.partnersTitle')}</h3>
              <ul className="partners">
                {partners.map((p) => (
                  <li key={p.id}>{p.logo ? <img src={p.logo} alt={p.name[locale]} height={56} loading="lazy" /> : <span className="d">{p.name[locale]}</span>}</li>
                ))}
              </ul>
            </>
          )}
          {schedule.length > 0 && (
            <>
              <h3 className="h3 mt-10">{h('schedule.rail')}</h3>
              <ul className="extras" id="schedule">
                {schedule.map((x) => (
                  <li key={x.id}>
                    <span className="extras-t">
                      {programById(x.programId)?.shortTitle[locale] ?? x.programId}
                      <span className="soft block">{x.audience[locale]}</span>
                    </span>
                    <span>{x.days[locale]}</span>
                    <span className="num">
                      {x.start} – {x.end}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <section className="sec on-chalk" aria-labelledby="four-h">
        <div className="wrap">
          <h2 id="four-h" className="h2">
            {s('four.kicker')}
          </h2>
          <ul className="tags tags-4" data-in="" tabIndex={0} aria-labelledby="four-h">
            {FOUR.map((k) => (
              <li key={k}>
                <p className="d">{s(`four.items.${k}.t`)}</p>
                <p className="font-semibold">{s(`four.items.${k}.q`)}</p>
                <p className="text-mute">{s(`four.items.${k}.d`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <NextStep locale={locale} source="home" word="dayOne" />
      <Player locale={locale} />
    </>
  );
}

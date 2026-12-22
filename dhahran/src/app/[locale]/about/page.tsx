import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { env } from '@/lib/env';
import { programById, registerHref } from '@/content';
import { coaches, partners, schedule } from '@/content/club';
import { designImage } from '@/content/design';
import { Awaiting } from '@/components/ui/Awaiting';
import { DesignPicture } from '@/components/ui/DesignPicture';
import { Lockup } from '@/components/type/Lockup';
import { ReBoard } from '@/components/type/strokes';
import { WORDS } from '@/features/reps/words';
import { PageHead } from '@/features/reps/PageHead';
import { Bibs } from '@/features/reps/CoachRep';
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

/** Who runs the club, what it believes and what surrounds the training. */
export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const h = await getTranslations({ locale, namespace: 'home' });
  const s = await getTranslations({ locale, namespace: 'story' });
  const r = await getTranslations({ locale, namespace: 'r' });
  const preview = env().appEnv !== 'production';
  const coach = coaches.find((c) => c.lead)!;
  return (
    <>
      <PageHead word={WORDS.about[locale]} tone="chalk" kind="under" fill={locale === 'ar' ? 52 : 34} className="head-board" eyebrow={r('about.eyebrow')} sub={r('about.sub')} art={<ReBoard words={['Build', 'Create', 'Think', 'Start', 'Connect', 'Shape']} />}>
        <Link href={registerHref({ intent: 'trial-request' })} className="btn btn-ink">
          {r('hero.visit')}
        </Link>
      </PageHead>

      <section className="sec on-fire coach" id="coach" aria-labelledby="coach-h" data-testid={`coach-${coach.id}`}>
        <div className="wrap">
          <p className="coach-role">{r('coach.role')}</p>
          <Lockup word={WORDS.coach[locale]} id="coach-h" fill={62} />
          <Bibs locale={locale} />
          <blockquote className="letter">{coach.message?.[locale]}</blockquote>
        </div>
      </section>

      <section className="sec on-ink" aria-labelledby="origin-h">
        <div className="wrap">
          <h2 id="origin-h" className="origin">
            {s('origin.q')}
          </h2>
          <p className="sub soft mt-5">{s('origin.a')}</p>
          <h3 className="h3 mt-12">{r('about.board')}</h3>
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
      </section>

      <section className="sec on-chalk" aria-labelledby="why-h">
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

      <section className="sec on-sand" id="club" aria-labelledby="club-h">
        <div className="wrap">
          <Lockup word={WORDS.club[locale]} id="club-h" />
          <div className="two mt-8">
            <div>
              <div className="shelf">
                {(['juice-shaker', 'juice-splash', 'juice-oats'] as const).map((x) => (
                  <img key={x} src={`/assets/phone/${x}.webp`} alt="" width={640} height={x === 'juice-shaker' ? 646 : 960} loading="lazy" decoding="async" />
                ))}
              </div>
              <h3 className="h3 mt-4">{r('about.juice')}</h3>
              <p>{h('juice.body')}</p>
            </div>
            <div>
              <div className="hooks">
                {(['t-vanity', 't-lockers'] as const).map((x) => {
                  const img = designImage(x);
                  return <DesignPicture key={x} image={img} alt={img.alt[locale]} sizes="(min-width: 1000px) 22vw, 46vw" />;
                })}
              </div>
              <h3 className="h3 mt-4">{r('about.care')}</h3>
              <p>{h('facilities.body')}</p>
              <p className="note mt-1">{h('offer.teaserNote')}</p>
            </div>
          </div>
          <h3 className="h3 mt-12">{r('about.more')}</h3>
          <ul className="four">
            {(['recovery', 'workshops', 'partners', 'merch'] as const).map((k) => (
              <li key={k}>
                <span className="font-semibold">{h(`beyond.items.${k}.t`)}</span>
                <span className="soft">{h(`beyond.items.${k}.d`)}</span>
              </li>
            ))}
          </ul>
          {partners.length > 0 ? (
            <>
              <h3 className="h3 mt-10">{h('beyond.partnersTitle')}</h3>
              <ul className="partners">
                {partners.map((p) => (
                  <li key={p.id}>{p.logo ? <img src={p.logo} alt={p.name[locale]} height={56} loading="lazy" /> : <span className="d">{p.name[locale]}</span>}</li>
                ))}
              </ul>
            </>
          ) : (
            preview && <Awaiting label={h('awaiting.label')} needs={h('awaiting.partners')} />
          )}
          {schedule.length > 0 ? (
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
          ) : (
            preview && <Awaiting label={h('awaiting.label')} needs={h('awaiting.schedule')} />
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

      <NextStep locale={locale} source="home" />
    </>
  );
}

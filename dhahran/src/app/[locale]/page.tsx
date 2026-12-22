import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { env } from '@/lib/env';
import { designImage, offer, offerState, programById } from '@/content';
import { coaches, media, stories } from '@/content/club';
import { FacadeHero } from '@/features/home/FacadeHero';
import { OfferSwitch } from '@/features/offer/Countdown';
import { OfferBar } from '@/features/offer/OfferBar';
import { OfferSection, Teaser } from '@/features/home/StorySections';
import { GalleryReel } from '@/features/gallery/GalleryReel';
import { StoryRail } from '@/features/story/StoryRail';

type Props = { params: Promise<{ locale: Locale }> };

// Prerendered per locale. Environment flags are read at build time (see docs/deployment.md).
export const dynamic = 'error';

// Re-checked hourly, so the page moves on by itself when the offer ends.
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '', title: t('titleDefault'), description: t('description'), siteName: t('siteName'), absoluteTitle: true });
}

const SCENES = ['s-start', 's-origin', 's-soul', 's-base', 's-four', 's-method', 's-coach', 's-people', 's-kids', 's-why', 'offer'] as const;

/** One full screen of the story: a small kicker, one big idea, and as little else as possible. */
function Scene({ id, tone, kicker, children, wide = false }: { id: string; tone: 'dark' | 'light' | 'stone' | 'accent'; kicker: string; children: ReactNode; wide?: boolean }) {
  return (
    <section id={id} className={`scene scene-${tone} ${tone === 'dark' ? 'on-dark' : ''}`} aria-labelledby={`${id}-h`}>
      <div className={`wrap scene-inner ${wide ? 'scene-wide' : ''}`}>
        <p className="scene-kicker">{kicker}</p>
        {children}
      </div>
    </section>
  );
}

/** The four archetype marks (crown, helmet, spark, heart), drawn simply. */
const MARKS: Record<string, ReactNode> = {
  king: <path d="M4 18h16l1.5-10-5 4L12 5l-4.5 7-5-4z" />,
  warrior: <path d="M12 3c-4.4 0-7 3-7 7.5V21h4.5v-6.5L12 17l2.5-2.5V21H19V10.5C19 6 16.4 3 12 3zm-2 6h4v4l-2 2-2-2z" />,
  magician: <path d="M12 2c.6 4.8 2.7 8.2 9 10-6.3 1.8-8.4 5.2-9 10-.6-4.8-2.7-8.2-9-10 6.3-1.8 8.4-5.2 9-10z" />,
  lover: <path d="M12 21 3.6 12.6a5.2 5.2 0 0 1 7.4-7.4l1 1 1-1a5.2 5.2 0 0 1 7.4 7.4z" />,
};

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const s = await getTranslations({ locale, namespace: 'story' });
  const h = await getTranslations({ locale, namespace: 'home' });
  const c = await getTranslations({ locale, namespace: 'common' });
  const ch = await getTranslations({ locale, namespace: 'chapters' });
  const e = env();
  const preopening = e.launchStage === 'preopening';
  const state = offerState(offer, e.appEnv);
  const coach = coaches.find((x) => x.lead) ?? coaches[0];
  const sports = ['calisthenics', 'hybrid-endurance', 'functional-training'].map((id) => programById(id)!);
  const quotes = ['young-fearless', 'seven-years', 'majed'].map((id) => stories.find((x) => x.id === id)).filter((x) => !!x);
  const q = (txt: string) => (locale === 'ar' ? `«${txt}»` : `“${txt}”`);
  const arrow = <span className="arrow" aria-hidden="true">→</span>;
  const steps = SCENES.map((id) => ({ id, label: id === 's-start' ? h('hero.facadeLabel') : s(`${id === 'offer' ? 'offer' : id.slice(2)}.label`) }));
  const heroOffer = (
    <a href="#offer" className="btn btn-primary" data-testid="hero-offer">
      {h('hero.ctaOffer')}
    </a>
  );
  const heroPlans = (
    <Link href="/memberships" className="btn btn-primary" data-testid="hero-memberships">
      {h('offer.openCta')}
    </Link>
  );
  const groups = ['championships', 'sessions', 'community', 'kids', 'interviews'].filter((g) => media.some((m) => m.group === g));

  return (
    <>
      {(state.kind === 'announced' || state.kind === 'live' || state.kind === 'ended') && (
        <OfferBar
          endsAt={state.endsAt}
          title={offer.title[locale]}
          cta={state.kind === 'announced' ? h('offer.ctaInterest') : h('offer.cta')}
          dayLabel={h('offer.days')}
          after={{ title: h('offer.openTitle'), cta: h('offer.openCta'), href: `/${locale}/memberships` }}
        />
      )}
      <StoryRail steps={steps} label={s('nav.label')} of={s('nav.of')} />

      {/* 01 — The facade */}
      <div id="s-start">
        <FacadeHero alt={designImage('facade').alt[locale]} facadeLabel={h('hero.facadeLabel')} note={c('conceptNote')}>
          <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="ltr">{s('hero.eyebrow')}</span>
            {preopening && <span className="tag text-paper">{c('preopening')}</span>}
          </p>
          <h1 className="t-hero mt-3">{h('hero.title')}</h1>
          <div className="bar mt-5 w-[min(100%,300px)] text-paper" aria-hidden="true" />
          <p className="lead max-w-xl">{s('hero.sub')}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {state.kind === 'live' || state.kind === 'announced' ? (
              <OfferSwitch endsAt={state.endsAt} ended={heroPlans}>
                {heroOffer}
              </OfferSwitch>
            ) : state.kind === 'ended' ? (
              heroPlans
            ) : (
              heroOffer
            )}
            <a href="#s-origin" className="btn btn-line" data-testid="hero-story">
              {s('hero.start')} <span aria-hidden="true">↓</span>
            </a>
            <a href="/phone.html" className="btn btn-line" data-testid="hero-phone">
              {s('hero.phone')} <span aria-hidden="true">📱</span>
            </a>
          </div>
        </FacadeHero>
      </div>
      <div className="chevron-band" aria-hidden="true" />

      {/* 02 — Where it began: the question, then who we are */}
      <Scene id="s-origin" tone="dark" kicker={s('origin.kicker')}>
        <h2 id="s-origin-h" className="scene-big scene-question">
          {s('origin.q')}
        </h2>
        <p className="scene-lead">{s('origin.a')}</p>
        <p className="scene-who">{s('origin.who')}</p>
        <ul className="scene-trio">
          {(['why', 'what', 'where'] as const).map((k) => (
            <li key={k}>
              <span className="scene-trio-t">{s(`origin.items.${k}.t`)}</span>
              <span className="scene-trio-d">{s(`origin.items.${k}.d`)}</span>
            </li>
          ))}
        </ul>
      </Scene>

      {/* 03 — The spirit of the place */}
      <Scene id="s-soul" tone="light" kicker={s('soul.kicker')} wide>
        <div className="scene-split">
          <div>
            <h2 id="s-soul-h" className="scene-big">
              {s('soul.big')}
            </h2>
            <p className="scene-lead">{s('soul.body')}</p>
            <p className="scene-pull">{s('soul.line')}</p>
          </div>
          <Teaser id="t-chevron" locale={locale} />
        </div>
      </Scene>

      {/* 04 — The foundation */}
      <Scene id="s-base" tone="dark" kicker={s('base.kicker')} wide>
        <div className="scene-split">
          <div>
            <h2 id="s-base-h" className="scene-big">
              {s('base.big')}
            </h2>
            <p className="scene-lead">{s('base.body')}</p>
            <ul className="scene-chips" aria-label={s('base.kicker')}>
              {sports.map((p) => (
                <li key={p.id}>
                  <Link href={p.route}>{p.shortTitle[locale]}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Teaser id="t-rig" locale={locale} />
            <p className="scene-small mt-6">{s('base.layersTitle')}</p>
            <ol className="layers">
              {(['one', 'two', 'three', 'four'] as const).map((k, i) => (
                <li key={k}>
                  <span className="layers-no ltr">{i + 1}</span>
                  <span className="layers-t">{s(`base.layers.${k}.t`)}</span>
                  <span className="layers-d">{s(`base.layers.${k}.d`)}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Scene>

      {/* 05 — The four archetypes */}
      <Scene id="s-four" tone="stone" kicker={s('four.kicker')} wide>
        <h2 id="s-four-h" className="scene-big max-w-4xl">
          {s('four.big')}
        </h2>
        <p className="scene-lead">{s('four.body')}</p>
        <ul className="archetypes">
          {(['king', 'warrior', 'magician', 'lover'] as const).map((k) => (
            <li key={k} className="archetype">
              <svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true" className="archetype-mark">
                {MARKS[k]}
              </svg>
              <span className="archetype-t">{s(`four.items.${k}.t`)}</span>
              <span className="archetype-q">{s(`four.items.${k}.q`)}</span>
              <span className="archetype-d">{s(`four.items.${k}.d`)}</span>
            </li>
          ))}
        </ul>
      </Scene>

      {/* 06 — Never lost */}
      <Scene id="s-method" tone="dark" kicker={s('method.kicker')}>
        <h2 id="s-method-h" className="scene-big scene-quote">
          {q(s('method.big'))}
        </h2>
        <ol className="journey">
          {(['one', 'two', 'three', 'four'] as const).map((k, i) => (
            <li key={k}>
              <span className="journey-no ltr">{String(i + 1).padStart(2, '0')}</span>
              <span className="journey-t">{s(`method.steps.${k}.t`)}</span>
              <span className="journey-d">{s(`method.steps.${k}.d`)}</span>
            </li>
          ))}
        </ol>
      </Scene>

      {/* 07 — Who leads you */}
      <Scene id="s-coach" tone="accent" kicker={s('coach.kicker')} wide>
        <div className="scene-coach">
          <div>
            <p className="scene-small">{s('coach.role')}</p>
            <h2 id="s-coach-h" className="scene-name">
              {coach.name[locale]}
            </h2>
            <blockquote className="scene-pull mt-6">{q(s('coach.quote'))}</blockquote>
            <Link href={{ pathname: '/about', hash: 'coaches-h' }} className="link-arrow mt-6 inline-block">
              {s('coach.more')} {arrow}
            </Link>
          </div>
          <ul className="record-grid">
            {(['gulf', 'talent', 'years', 'four'] as const).map((k) => (
              <li key={k} className="record-item">
                <span className="record-num ltr">{ch(`record.items.${k}.n`)}</span>
                <span className="record-label">{ch(`record.items.${k}.l`)}</span>
              </li>
            ))}
          </ul>
        </div>
      </Scene>

      {/* 08 — Our community: watch them */}
      <Scene id="s-people" tone="dark" kicker={s('people.kicker')} wide>
        <h2 id="s-people-h" className="scene-big">
          {s('people.big')}
        </h2>
        <p className="scene-lead">{s('people.body')}</p>
        <div className="mt-8">
          <GalleryReel
            items={media.filter((m) => m.kind === 'video').map((m) => ({ id: m.id, group: m.group, src: m.src, poster: m.poster, caption: m.caption[locale] }))}
            groups={groups.map((g) => ({ id: g, label: h(`gallery.groups.${g}`) }))}
            labels={{
              all: h('gallery.all'),
              play: h('gallery.play'),
              close: h('gallery.close'),
              prev: h('gallery.prev'),
              next: h('gallery.next'),
              scrollPrev: h('gallery.scrollPrev'),
              scrollNext: h('gallery.scrollNext'),
              count: h('gallery.count'),
            }}
          />
        </div>
        {quotes.length > 0 && (
          <ul className="voices">
            {quotes.map((x) => (
              <li key={x!.id}>
                <p className="voices-q">{q(x!.quote[locale])}</p>
                <p className="voices-n">{x!.name[locale]}</p>
              </li>
            ))}
          </ul>
        )}
        <Link href={{ pathname: '/community', hash: 'stories' }} className="link-arrow mt-8 inline-block">
          {s('people.stories')} {arrow}
        </Link>
      </Scene>

      {/* 09 — For kids */}
      <Scene id="s-kids" tone="light" kicker={s('kids.kicker')} wide>
        <div className="scene-split">
          <div>
            <h2 id="s-kids-h" className="scene-big">
              {s('kids.big')}
            </h2>
            <p className="scene-lead">{s('kids.body')}</p>
            <Link href="/kids" className="btn btn-dark mt-8">
              {s('kids.cta')} {arrow}
            </Link>
          </div>
          <Teaser id="t-turf" locale={locale} />
        </div>
      </Scene>

      {/* 10 — Why RESHAPE: the difference, and what we promise */}
      <Scene id="s-why" tone="dark" kicker={s('why.kicker')} wide>
        <h2 id="s-why-h" className="scene-big">
          {s('why.big')}
        </h2>
        <div className="versus" role="table" aria-label={s('why.big')}>
          <div className="versus-row versus-head" role="row">
            <span role="columnheader">{s('why.usual')}</span>
            <span role="columnheader">{s('why.us')}</span>
          </div>
          {(['one', 'two', 'three', 'four', 'five'] as const).map((k) => (
            <div key={k} className="versus-row" role="row">
              <span role="cell" className="versus-a">
                {s(`why.rows.${k}.a`)}
              </span>
              <span role="cell" className="versus-b">
                {s(`why.rows.${k}.b`)}
              </span>
            </div>
          ))}
        </div>
        <p className="scene-small mt-12">{s('why.promiseTitle')}</p>
        <ul className="promises">
          {(['one', 'two', 'three', 'four'] as const).map((k) => (
            <li key={k}>{s(`why.promise.${k}`)}</li>
          ))}
        </ul>
      </Scene>

      {/* 11 — The offer */}
      <OfferSection locale={locale} no="11" />

      <nav className="deeper wrap" aria-label={s('deeper.title')}>
        <p className="font-semibold">{s('deeper.title')}</p>
        <ul>
          {(['about', 'training', 'community', 'club'] as const).map((k) => (
            <li key={k}>
              <Link href={`/${k}`}>{s(`deeper.${k}`)}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

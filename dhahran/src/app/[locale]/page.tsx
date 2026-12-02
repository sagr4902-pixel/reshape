import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { env } from '@/lib/env';
import { designImage, offer, offerState, programById } from '@/content';
import { DesignPicture } from '@/components/ui/DesignPicture';
import { FacadeHero } from '@/features/home/FacadeHero';
import { OfferBar } from '@/features/offer/OfferBar';
import { Gallery } from '@/features/home/ClubSections';
import { OfferSection } from '@/features/home/StorySections';
import { CHAPTERS } from '@/features/chapters/chapters';

type Props = { params: Promise<{ locale: Locale }> };

// Prerendered per locale. Environment flags are read at build time (see docs/deployment.md).
export const dynamic = 'error';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '', title: t('titleDefault'), description: t('description'), siteName: t('siteName'), absoluteTitle: true });
}

/**
 * The home page is the lobby: the facade, the four chapters as doors, the
 * head coach's record, the club's own clips, and the offer. Everything else
 * lives in its chapter page.
 */
export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const c = await getTranslations({ locale, namespace: 'common' });
  const ch = await getTranslations({ locale, namespace: 'chapters' });
  const e = env();
  const preopening = e.launchStage === 'preopening';
  const state = offerState(offer, e.appEnv);
  const preview = e.appEnv !== 'production';
  const sports = ['calisthenics', 'hybrid-endurance', 'functional-training'].map((id) => programById(id)!);
  const two = (n: number) => String(n).padStart(2, '0');

  return (
    <>
      {(state.kind === 'announced' || state.kind === 'live') && (
        <OfferBar endsAt={state.endsAt} title={offer.title[locale]} cta={state.kind === 'live' ? t('offer.cta') : t('offer.ctaInterest')} dayLabel={t('offer.days')} />
      )}
      {/* 1 — The facade, exactly as designed */}
      <FacadeHero alt={designImage('facade').alt[locale]} facadeLabel={t('hero.facadeLabel')} note={c('conceptNote')}>
        <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>{t('hero.eyebrow')}</span>
          {preopening && <span className="tag text-paper">{c('preopening')}</span>}
        </p>
        <h1 className="t-hero mt-3">{t('hero.title')}</h1>
        <div className="bar mt-5 w-[min(100%,300px)] text-paper" aria-hidden="true" />
        <p className="lead max-w-xl">{t('hero.sub')}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#offer" className="btn btn-primary" data-testid="hero-offer">
            {t('hero.ctaOffer')}
          </a>
          <Link href="/about" className="btn btn-line">
            {t('hero.ctaAbout')}
          </Link>
        </div>
        <a href="#gallery" className="hero-watch mt-5" data-testid="hero-watch">
          <span className="hero-watch-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16">
              <path d="M8 5v14l11-7z" fill="currentColor" />
            </svg>
          </span>
          {t('hero.ctaWatch')}
        </a>
      </FacadeHero>
      <div className="chevron-band chevron-run" aria-hidden="true" />
      {/* Moving strip of what the club is about (decorative: every item is said in full below) */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <ul key={k}>
              {[...sports.map((p) => p.shortTitle[locale]), 'Re.Build', 'Re.Create', 'Re.Shape', t('hybrid.rail'), t('zone.items.one.t'), t('juice.rail')].map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>


      {/* The four chapters, as doors */}
      <section className="doors-sec on-dark" aria-labelledby="doors-h">
        <div className="wrap">
          <p className="eyebrow">{ch('lobby.eyebrow')}</p>
          <h2 id="doors-h" className="t-1 mt-3 max-w-3xl">
            {ch('lobby.title')}
          </h2>
          <ol className="doors mt-10">
            {CHAPTERS.map((d, i) => (
              <li key={d.id}>
                <Link href={d.href} className="door" data-testid={`door-${d.id}`}>
                  <span className="door-img" aria-hidden="true">
                    <DesignPicture image={designImage(d.image)} alt="" sizes="(min-width: 1024px) 1400px, (min-width: 640px) 50vw, 100vw" className="h-full w-full object-cover" />
                  </span>
                  <span className="door-shade" aria-hidden="true" />
                  <span className="door-no ltr" aria-hidden="true">
                    {two(i + 1)}
                  </span>
                  <span className="door-text">
                    <span className="door-title">{ch(`${d.id}.title`)}</span>
                    <span className="door-sub">{ch(`${d.id}.teaser`)}</span>
                    <span className="door-go">
                      {ch('enter')} <span aria-hidden="true">←</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The head coach's record, in big numbers */}
      <section className="record" aria-labelledby="record-h">
        <div className="wrap">
          <h2 id="record-h" className="record-head">
            {ch('record.title')}
          </h2>
          <ul className="record-grid">
            {(['gulf', 'talent', 'years', 'four'] as const).map((k) => (
              <li key={k} className="record-item">
                <span className="record-num ltr">{ch(`record.items.${k}.n`)}</span>
                <span className="record-label">{ch(`record.items.${k}.l`)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8">
            <Link href={{ pathname: '/about', hash: 'coaches-h' }} className="link-arrow">
              {ch('record.more')} <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>

      {/* The club's own clips */}
      <Gallery locale={locale} no="" preview={preview} />

      {/* The offer */}
      <OfferSection locale={locale} no="★" />
    </>
  );
}

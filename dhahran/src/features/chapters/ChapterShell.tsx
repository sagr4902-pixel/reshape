import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { designImage, offer, offerState } from '@/content';
import { env } from '@/lib/env';
import { DesignPicture } from '@/components/ui/DesignPicture';
import { OfferBar } from '@/features/offer/OfferBar';
import { CHAPTERS, type ChapterId } from './chapters';

/**
 * A chapter page: a full-screen opening with the chapter number and its
 * sections, the content, then a large "next chapter" door. The last chapter
 * opens onto the offer.
 */
export async function ChapterShell({ locale, id, sections, children }: { locale: Locale; id: ChapterId; sections: { href: string; label: string }[]; children: ReactNode }) {
  const t = await getTranslations({ locale, namespace: 'chapters' });
  const h = await getTranslations({ locale, namespace: 'home' });
  const i = CHAPTERS.findIndex((c) => c.id === id);
  const me = CHAPTERS[i];
  const next = CHAPTERS[i + 1];
  const img = designImage(me.image);
  const state = offerState(offer, env().appEnv);
  const two = (n: number) => String(n).padStart(2, '0');

  return (
    <>
      {(state.kind === 'announced' || state.kind === 'live' || state.kind === 'ended') && (
        <OfferBar
          endsAt={state.endsAt}
          title={offer.title[locale]}
          cta={state.kind === 'announced' ? h('offer.ctaInterest') : h('offer.cta')}
          dayLabel={h('offer.days')}
          href={`/${locale}#offer`}
          after={{ title: h('offer.openTitle'), cta: h('offer.openCta'), href: `/${locale}/memberships` }}
        />
      )}

      <section className="chapter-hero on-dark" aria-labelledby="chapter-h" data-chapter={id}>
        <div className="chapter-hero-bg" aria-hidden="true">
          <DesignPicture image={img} alt="" sizes="100vw" priority className="h-full w-full object-cover" />
        </div>
        <div className="wrap chapter-hero-inner">
          <ol className="chapter-progress" aria-label={t('progress')}>
            {CHAPTERS.map((c, k) => (
              <li key={c.id} aria-current={k === i ? 'step' : undefined}>
                <Link href={c.href} className="chapter-progress-link">
                  <span className="ltr">{two(k + 1)}</span>
                  <span className="chapter-progress-label">{t(`${c.id}.nav`)}</span>
                </Link>
              </li>
            ))}
          </ol>
          <p className="chapter-no ltr" aria-hidden="true">
            {two(i + 1)}
            <span>/{two(CHAPTERS.length)}</span>
          </p>
          <h1 id="chapter-h" className="t-hero chapter-title">
            {t(`${id}.title`)}
          </h1>
          <p className="lead chapter-sub">{t(`${id}.sub`)}</p>
          <nav aria-label={t('inThisChapter')} className="mt-8">
            <ul className="chapter-jumps">
              {sections.map((s) => (
                <li key={s.href}>
                  <a href={s.href} className="chapter-jump">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <span className="chapter-scroll" aria-hidden="true" />
      </section>
      <div className="chevron-band" aria-hidden="true" />

      {children}

      {next ? (
        <Link href={next.href} className="chapter-next on-dark" data-testid="chapter-next">
          <span className="chapter-next-bg" aria-hidden="true">
            <DesignPicture image={designImage(next.image)} alt="" sizes="100vw" className="h-full w-full object-cover" />
          </span>
          <span className="wrap chapter-next-inner">
            <span className="eyebrow">{t('next')}</span>
            <span className="chapter-next-no ltr">{two(i + 2)}</span>
            <span className="t-1 chapter-next-title">{t(`${next.id}.title`)}</span>
            <span className="chapter-next-go" aria-hidden="true">
              ←
            </span>
          </span>
        </Link>
      ) : (
        <Link href={{ pathname: '/', hash: 'offer' }} className="chapter-next chapter-next-offer on-dark" data-testid="chapter-next">
          <span className="wrap chapter-next-inner">
            <span className="eyebrow">{t('finale')}</span>
            <span className="t-1 chapter-next-title">{offer.title[locale]}</span>
            <span className="chapter-next-go" aria-hidden="true">
              ←
            </span>
          </span>
        </Link>
      )}
    </>
  );
}

import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Lockup } from '@/components/type/Lockup';
import { HeadActs } from './JoinButton';
import { WORDS } from './words';

/**
 * Rep 1. The athlete hangs from the stretched letter of the headline. The figure is
 * drawn from one of the club’s own championship clips, reduced to three flat inks.
 */
export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.hero' });
  return (
    <section className="head hero on-fire" data-rep="" aria-labelledby="hero-h">
      <div className="wrap hero-body">
        <Lockup word={WORDS.hero[locale]} as="h1" id="hero-h">
          <span className="puff" style={{ left: '22%' }} />
          <span className="puff" style={{ left: '78%' }} />
          {/* the shadow falls on the wall, behind the letters */}
          <span className="hang hang-sh">
            <img src="/assets/site/hang-flat.svg" alt="" width={730} height={1875} fetchPriority="high" />
          </span>
          <span className="hang">
            <img src="/assets/site/hang.svg" alt="" width={730} height={1875} fetchPriority="high" />
          </span>
        </Lockup>
        <div className="hero-txt on-ink">
          <p className="sub">{t('sub')}</p>
          <div className="acts">
            <HeadActs locale={locale} to="#plans" price="gym" testId="hero-join" note={t('visitNote')} quiet={{ src: 'home', testId: 'hero-visit' }} />
          </div>
        </div>
      </div>
    </section>
  );
}

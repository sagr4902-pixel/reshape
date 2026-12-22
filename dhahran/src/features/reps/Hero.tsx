import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { registerHref } from '@/content';
import { Lockup, Stretch } from '@/components/type/Lockup';
import { WORDS } from './words';

/**
 * Rep 1. The athlete hangs from the stretched letter of the headline. The figure is
 * drawn from one of the club’s own championship clips, reduced to three flat inks.
 */
export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.hero' });
  const n = await getTranslations({ locale, namespace: 'nav' });
  return (
    <section className="head hero on-fire" data-rep="" aria-labelledby="hero-h">
      <div className="wrap hero-body">
        <Lockup word={WORDS.hero[locale]} as="h1" id="hero-h">
          <span className="puff" style={{ left: '22%' }} />
          <span className="puff" style={{ left: '78%' }} />
          <span className="hang">
            <img src="/assets/site/hang-flat.svg" alt="" width={730} height={1875} fetchPriority="high" className="hang-sh" />
            <img src="/assets/site/hang.svg" alt="" width={730} height={1875} fetchPriority="high" />
          </span>
        </Lockup>
        <div className="hero-txt">
          <p className="sub">{t('sub')}</p>
          <div className="acts">
            <a href="#plans" className="btn btn-ink hero-join" data-testid="hero-join">
              <Stretch>{n('join')}</Stretch>
            </a>
            <Link href={registerHref({ intent: 'trial-request', src: 'home' })} className="btn btn-chalk hero-visit" data-testid="hero-visit">
              {t('visit')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

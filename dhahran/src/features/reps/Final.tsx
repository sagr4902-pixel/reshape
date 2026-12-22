import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { designImage, registerHref } from '@/content';
import { DesignPicture } from '@/components/ui/DesignPicture';
import { Lockup, Stretch } from '@/components/type/Lockup';
import { WORDS } from './words';

/** The club's front, as designed: hung like a shop sign, always with the note that it is a design. */
export async function Sign({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.final' });
  const c = await getTranslations({ locale, namespace: 'common' });
  const img = designImage('facade');
  return (
    <figure className="sign facade" data-in="">
      <DesignPicture image={img} alt={img.alt[locale]} sizes="(min-width: 1000px) 56vw, 100vw" />
      <figcaption>
        <span className="d">{t('sign')}</span>
        <span className="facade-note">{c('conceptNote')}</span>
      </figcaption>
    </figure>
  );
}

/** Rep 8. The last questions, then the way in. */
export async function Final({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.final' });
  const h = await getTranslations({ locale, namespace: 'r.hero' });
  const n = await getTranslations({ locale, namespace: 'nav' });
  return (
    <section className="sec on-ink final" data-rep="" aria-labelledby="final-h">
      <div className="wrap">
        <div className="final-grid">
          <Sign locale={locale} />
          <div>
            <h3 className="h3">{t('faq')}</h3>
            <div className="faq">
              {(['where', 'level', 'include', 'pay'] as const).map((k) => (
                <details key={k}>
                  <summary>
                    <span>{t(`items.${k}.q`)}</span>
                    <span className="goal-x" aria-hidden="true" />
                  </summary>
                  <p className="soft">{t(`items.${k}.a`)}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
        <Lockup word={WORDS.final[locale]} id="final-h" fill={56} className="final-lock" />
        <div className="acts">
          <a href="#plans" className="btn btn-fire" data-testid="final-join">
            <Stretch>{n('join')}</Stretch>
          </a>
          <Link href={registerHref({ intent: 'trial-request', src: 'home' })} className="go">
            {h('visit')}
          </Link>
          <a href="/phone.html" className="go" data-testid="final-phone">
            {n('phone')}
          </a>
        </div>
      </div>
    </section>
  );
}

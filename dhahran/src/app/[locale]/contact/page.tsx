import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { registerHref, site } from '@/content';
import { Out } from '@/components/ui/Out';
import { Pulse } from '@/components/type/strokes';
import { WORDS } from '@/features/reps/words';
import { PageHead } from '@/features/reps/PageHead';
import { whatsappHref } from '@/features/leads/whatsapp-message';

type Props = { params: Promise<{ locale: Locale }> };

// Prerendered per locale. Environment flags are read at build time (see docs/deployment.md).
export const dynamic = 'error';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'contact' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/contact', title: t('metaTitle'), description: t('metaDescription'), siteName: m('siteName') });
}

/** Three ways in, large enough to hit with a thumb. */
export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'contact' });
  const r = await getTranslations({ locale, namespace: 'r.contact' });
  const c = await getTranslations({ locale, namespace: 'common' });
  const rows = [
    { label: t('whatsapp'), hint: r('write'), value: site.channels.whatsapp.e164, href: whatsappHref(site.channels.whatsapp.url, t('fabMsg')), event: 'contact_click' as const },
    { label: t('instagram'), hint: r('follow'), value: site.channels.instagram.handle, href: site.channels.instagram.url, event: 'contact_click' as const },
    { label: t('store'), hint: r('shop'), value: 'reshape-sa.com', href: site.channels.store.url, event: 'membership_outbound_click' as const },
  ];
  return (
    <>
      <PageHead word={WORDS.contact[locale]} tone="fire" sub={r('sub')} cap="11rem" className="head-call" art={<Pulse />} />
      <section className="sec on-fire channels" aria-labelledby="ch-h">
        <div className="wrap">
          <h2 id="ch-h" className="sr-only">
            {t('channelsTitle')}
          </h2>
          <ul className="rows">
            {rows.map((x) => (
              <li key={x.value} className="row chan">
                <Out href={x.href} event={x.event} location="contact">
                  <span className="d row-t">{x.label}</span>
                  <span className="row-s">
                    {x.hint}: <bdi className="ltr">{x.value}</bdi>
                    <span className="sr-only"> ({c('opensNewTab')})</span>
                  </span>
                </Out>
              </li>
            ))}
          </ul>
          <p className="note mt-3">{t('channelsNote')}</p>
        </div>
      </section>
      <section className="sec on-ink" aria-label={r('soon')}>
        <div className="wrap three">
          <div>
            <h2 className="h3">{t('locationTitle')}</h2>
            <p className="soft">{t('locationBody')}</p>
          </div>
          <div>
            <h2 className="h3">{t('hoursTitle')}</h2>
            <p className="soft">{t('hoursBody')}</p>
          </div>
          <div>
            <h2 className="h3">{t('registerTitle')}</h2>
            <Link href={registerHref({ src: 'contact' })} className="btn btn-line mt-3">
              {c('registerInterest')}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { site } from '@/content/site';
import { Out } from '@/components/ui/Out';
import { Mark } from '@/components/ui/icons';
import { MORE, NAV } from './nav';

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const n = await getTranslations({ locale, namespace: 'nav' });
  const c = await getTranslations({ locale, namespace: 'contact' });
  return (
    <footer className="ftr on-ink">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <span className="ftr-logo">
              <Mark />
              <img src="/assets/brand/reshape-word.webp" alt="RESHAPE" width={136} height={29} loading="lazy" />
            </span>
            <p className="soft mt-3 max-w-sm">{t('stage')}</p>
          </div>
          <nav aria-label={t('explore')}>
            <ul>
              {[...NAV, ...MORE].map(([href, key]) => (
                <li key={href}>
                  <Link href={href}>{n(key)}</Link>
                </li>
              ))}
              <li>
                <a href="/phone.html">{n('phone')}</a>
              </li>
            </ul>
          </nav>
          <ul className="ftr-ch" aria-label={t('channels')}>
            <li>
              <Out href={site.channels.whatsapp.url} event="contact_click" location="footer">
                {c('whatsapp')} <bdi className="ltr soft">{site.channels.whatsapp.e164}</bdi>
              </Out>
            </li>
            <li>
              <Out href={site.channels.instagram.url} event="contact_click" location="footer">
                {c('instagram')} <bdi className="ltr soft">{site.channels.instagram.handle}</bdi>
              </Out>
            </li>
            <li>
              <Out href={site.channels.store.url} event="membership_outbound_click" location="footer">
                {c('store')} <bdi className="ltr soft">reshape-sa.com</bdi>
              </Out>
            </li>
          </ul>
        </div>
        <div className="ftr-end">
          <p className="flex min-h-11 items-center">{t('rights', { year: new Date().getFullYear() })}</p>
          <a href={site.developer.url} target="_blank" rel="noopener">
            {site.developer.label[locale]}
          </a>
        </div>
      </div>
    </footer>
  );
}

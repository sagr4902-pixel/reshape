import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { site } from '@/content/site';
import { Out } from '@/components/ui/Out';
import { WhatsAppIcon } from '@/components/ui/icons';
import { Stretch } from '@/components/type/Lockup';
import { whatsappHref } from '@/features/leads/whatsapp-message';
import { LocaleSwitch } from './LocaleSwitch';
import { JoinLink, NavLink } from './NavLink';
import { MORE, NAV } from './nav';

/** Top of every page. On phones it scrolls away and the dock takes over; on wide screens it stays. */
export async function Header({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'nav' });
  const c = await getTranslations({ locale, namespace: 'contact' });
  return (
    <div className="hdr-wrap">
      <header className="hdr" data-hdr="">
        <div className="wrap hdr-in">
          <Link href="/" className="hdr-home" aria-label={t('logoAlt')}>
            <img src="/assets/brand/reshape-wordmark-light.png" alt="" width={98} height={29} className="logo" />
          </Link>
          <span className="hdr-tag">{t('soon')}</span>
          <nav aria-label={t('main')} className="hdr-nav">
            {NAV.map(([href, key]) => (
              <NavLink key={href} href={href}>
                {t(key)}
              </NavLink>
            ))}
          </nav>
          <div className="hdr-end">
            <span className="ticks" data-ticks="" aria-hidden="true" hidden>
              {Array.from({ length: 8 }, (_, i) => (
                <i key={i} />
              ))}
            </span>
            <LocaleSwitch locale={locale} label={t('switchLabel')} aria={t('switchAria')} />
            <Out href={whatsappHref(site.channels.whatsapp.url, c('fabMsg'))} event="contact_click" location="header" className="hdr-wa" label={c('fab')}>
              <WhatsAppIcon />
            </Out>
            <JoinLink className="btn btn-ink hdr-cta" join={<Stretch>{t('join')}</Stretch>} help={t('help')} testId="header-join" />
          </div>
        </div>
      </header>
    </div>
  );
}

/** Phones: menu, the one main button and WhatsApp, always under the thumb. */
export async function Dock({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'nav' });
  const c = await getTranslations({ locale, namespace: 'contact' });
  return (
    <div className="dock" data-testid="dock">
      <span className="ticks dock-ticks" data-ticks="" aria-hidden="true" hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
      <details className="menu" data-menu="">
        <summary className="dock-btn" aria-label={t('menu')} data-testid="menu">
          <span className="dock-lines" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span aria-hidden="true">{t('menu')}</span>
        </summary>
        <nav aria-label={t('main')} className="sheet on-fire">
          <ul className="sheet-main">
            <li>
              <NavLink href="/">
                <Stretch>{t('sheet.home')}</Stretch>
              </NavLink>
            </li>
            {NAV.map(([href, key]) => (
              <li key={href}>
                <NavLink href={href}>
                  <Stretch>{t(`sheet.${key}`)}</Stretch>
                </NavLink>
              </li>
            ))}
          </ul>
          <ul className="sheet-more">
            {MORE.map(([href, key]) => (
              <li key={href}>
                <Link href={href}>{t(key)}</Link>
              </li>
            ))}
            <li>
              <a href="/phone.html">{t('phone')}</a>
            </li>
          </ul>
        </nav>
      </details>
      <JoinLink className="btn btn-fire" join={<Stretch>{t('join')}</Stretch>} help={t('help')} testId="dock-join" />
      <Out href={whatsappHref(site.channels.whatsapp.url, c('fabMsg'))} event="contact_click" location="dock" className="dock-btn" testId="dock-whatsapp" label={c('fab')}>
        <WhatsAppIcon size={26} />
        <span aria-hidden="true">{c('whatsapp')}</span>
      </Out>
    </div>
  );
}

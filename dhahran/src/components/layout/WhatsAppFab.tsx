import { getTranslations } from 'next-intl/server';
import { site } from '@/content/site';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { whatsappHref } from '@/features/leads/whatsapp-message';
import type { Locale } from '@/i18n/routing';

/** Always-visible WhatsApp shortcut with a ready-written first message. */
export async function WhatsAppFab({ locale }: { locale: Locale }) {
  const c = await getTranslations({ locale, namespace: 'contact' });
  const href = whatsappHref(site.channels.whatsapp.url, c('fabMsg'));
  return (
    <ExternalLink href={href} event="contact_click" location="fab" className="wa-fab" testId="wa-fab">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.5-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.7 3.7 0 0 0-1.1 2.7 6.5 6.5 0 0 0 1.3 3.4 14.8 14.8 0 0 0 5.7 5c2.1.9 2.9 1 4 .8a3.4 3.4 0 0 0 2.2-1.6 2.8 2.8 0 0 0 .2-1.6c-.1-.1-.3-.2-.6-.4z" />
      </svg>
      <span className="sr-only">{c('fab')}</span>
    </ExternalLink>
  );
}

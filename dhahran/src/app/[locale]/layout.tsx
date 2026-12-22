import type { ReactNode } from 'react';
import type { Viewport } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, dirOf, type Locale } from '@/i18n/routing';
import { env } from '@/lib/env';
import { offer, offerState } from '@/content';
import { Dock, Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { OfferStrip } from '@/components/layout/OfferStrip';
import { Enhance } from '@/components/layout/Enhance';
import '@/styles/globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: '#121110', width: 'device-width', initialScale: 1 };

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const l = locale as Locale;
  const t = await getTranslations({ locale, namespace: 'nav' });
  const state = offerState(offer, env().appEnv);

  return (
    <html lang={locale} dir={dirOf(l)} data-offer={state.kind === 'live' ? 'live' : 'ended'} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/assets/brand/reshape-mark.png" type="image/png" />
        {/* The two faces this language paints first. */}
        {(locale === 'ar' ? ['changa-ar-800', 'plex-ar-600'] : ['changa-lat-800', 'plex-lat-600']).map((f) => (
          <link key={f} rel="preload" as="font" type="font/woff2" href={`/fonts/${f}.woff2`} crossOrigin="anonymous" />
        ))}
      </head>
      <body>
        <a href="#main" className="skip">
          {t('skip')}
        </a>
        {/* Only the namespaces client components need are sent to the browser. */}
        <NextIntlClientProvider messages={null}>
          {state.kind === 'live' && <OfferStrip locale={l} endsAt={state.endsAt} />}
          <Header locale={l} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer locale={l} />
          <Dock locale={l} />
          <Enhance />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

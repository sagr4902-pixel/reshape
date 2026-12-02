import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { env } from '@/lib/env';
import { ChapterShell } from '@/features/chapters/ChapterShell';
import { AboutSection } from '@/features/home/StorySections';
import { Coaches, Identity } from '@/features/home/ClubSections';

type Props = { params: Promise<{ locale: Locale }> };

export const dynamic = 'error';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'chapters' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/about', title: t('about.title'), description: t('about.sub'), siteName: m('siteName') });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const preview = env().appEnv !== 'production';
  const sections = [
    { href: '#about-h', label: t('about.rail') },
    { href: '#identity-h', label: t('identity.rail') },
    { href: '#coaches-h', label: t('coaches.rail') },
  ];
  return (
    <ChapterShell locale={locale} id="about" sections={sections}>
      <AboutSection locale={locale} no="01" />
      <Identity locale={locale} no="02" />
      <Coaches locale={locale} no="03" preview={preview} />
    </ChapterShell>
  );
}

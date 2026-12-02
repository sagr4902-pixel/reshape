import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { ChapterShell } from '@/features/chapters/ChapterShell';
import { HybridSection, SportsSection, ZoneSection } from '@/features/home/StorySections';
import { Method } from '@/features/home/ClubSections';

type Props = { params: Promise<{ locale: Locale }> };

export const dynamic = 'error';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'chapters' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/training', title: t('training.title'), description: t('training.sub'), siteName: m('siteName') });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const sections = [
    { href: '#sports-h', label: t('sports.rail') },
    { href: '#method-h', label: t('method.rail') },
    { href: '#hybrid-h', label: t('hybrid.rail') },
    { href: '#zone-h', label: t('zone.rail') },
  ];
  return (
    <ChapterShell locale={locale} id="training" sections={sections}>
      <SportsSection locale={locale} no="01" />
      <Method locale={locale} no="02" />
      <HybridSection locale={locale} no="03" />
      <ZoneSection locale={locale} no="04" />
    </ChapterShell>
  );
}

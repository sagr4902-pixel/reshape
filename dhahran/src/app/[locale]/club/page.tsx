import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { env } from '@/lib/env';
import { ChapterShell } from '@/features/chapters/ChapterShell';
import { FacilitiesSection, JuiceSection } from '@/features/home/StorySections';
import { Beyond, Schedule } from '@/features/home/ClubSections';

type Props = { params: Promise<{ locale: Locale }> };

export const dynamic = 'error';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'chapters' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/club', title: t('club.title'), description: t('club.sub'), siteName: m('siteName') });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const preview = env().appEnv !== 'production';
  const sections = [
    { href: '#juice-h', label: t('juice.rail') },
    { href: '#fac-h', label: t('facilities.rail') },
    { href: '#beyond-h', label: t('beyond.rail') },
    { href: '#schedule-h', label: t('schedule.rail') },
  ];
  return (
    <ChapterShell locale={locale} id="club" sections={sections}>
      <JuiceSection locale={locale} no="01" />
      <FacilitiesSection locale={locale} no="02" />
      <Beyond locale={locale} no="03" preview={preview} />
      <Schedule locale={locale} no="04" preview={preview} />
    </ChapterShell>
  );
}

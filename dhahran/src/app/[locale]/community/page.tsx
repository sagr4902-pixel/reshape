import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { env } from '@/lib/env';
import { ChapterShell } from '@/features/chapters/ChapterShell';
import { Gallery, Outcomes, Team } from '@/features/home/ClubSections';

type Props = { params: Promise<{ locale: Locale }> };

export const dynamic = 'error';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'chapters' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/community', title: t('community.title'), description: t('community.sub'), siteName: m('siteName') });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const preview = env().appEnv !== 'production';
  const sections = [
    { href: '#gallery-h', label: t('gallery.rail') },
    { href: '#outcomes-h', label: t('outcomes.rail') },
    { href: '#team-h', label: t('team.rail') },
  ];
  return (
    <ChapterShell locale={locale} id="community" sections={sections}>
      <Gallery locale={locale} no="01" preview={preview} />
      <Outcomes locale={locale} no="02" preview={preview} />
      <Team locale={locale} no="03" preview={preview} />
    </ChapterShell>
  );
}

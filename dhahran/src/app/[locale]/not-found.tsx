import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { NAV } from '@/components/layout/nav';
import { Snapped } from '@/components/type/strokes';
import { WORDS } from '@/features/reps/words';
import { PageHead } from '@/features/reps/PageHead';

/** The bar gave way: say so, and offer somewhere to go. */
export default async function NotFound() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('errors');
  const n = await getTranslations('nav');
  const r = await getTranslations('r');
  return (
    <>
      <title>{`${WORDS.lost[locale].text} | RESHAPE`}</title>
      <PageHead word={WORDS.lost[locale]} tone="ink" className="head-lost" sub={t('notFoundBody')} art={<Snapped />}>
        <Link href="/" className="btn btn-line">
          {t('home')}
        </Link>
        <nav className="lost-nav" aria-label={r('lost')}>
          <p className="soft">{r('lost')}</p>
          <ul>
            {NAV.map(([href, key]) => (
              <li key={href}>
                <Link href={href} className="go">
                  {n(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PageHead>
    </>
  );
}

import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { stories } from '@/content/club';

/** One person’s own words beside a decision. */
export async function Say({ id, locale }: { id: string; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'memberships' });
  const s = stories.find((x) => x.id === id && x.consent);
  if (!s) return null;
  return (
    <figure className="say" data-testid="plan-quote">
      <img src={s.photo} alt="" width={74} height={92} loading="lazy" decoding="async" />
      <div>
        <blockquote>{locale === 'ar' ? `«${s.quote.ar}»` : `“${s.quote.en}”`}</blockquote>
        <figcaption>
          {s.name[locale]}
          {s.result && <span> · {s.result[locale]}</span>}{' '}
          <Link href="/community#stories" className="underline">
            {t('quotes.more')}
          </Link>
        </figcaption>
      </div>
    </figure>
  );
}

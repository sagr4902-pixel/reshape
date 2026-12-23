import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { stories } from '@/content/club';
import { PlayIcon } from '@/components/ui/icons';
import { still } from '@/lib/still';

/** One person’s own words beside a decision; the picture plays them. The page needs a <Player />. */
export async function Say({ id, locale }: { id: string; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.people' });
  const s = stories.find((x) => x.id === id && x.consent);
  if (!s) return null;
  const words = locale === 'ar' ? `«${s.quote.ar}»` : `“${s.quote.en}”`;
  return (
    <figure className="say" data-testid="plan-quote">
      <button type="button" className="pic" data-clip={s.video} data-start={s.start} data-poster={s.photo} data-caption={`${words} ${s.name[locale]}`} aria-label={`${t('play')}: ${s.name[locale]}`}>
        <img {...still(s.face ?? s.photo!, '(min-width: 640px) 178px, 105px')} alt="" width={540} height={675} loading="lazy" decoding="async" />
        <span className="play">
          <PlayIcon />
        </span>
      </button>
      <div>
        <blockquote className="d">{words}</blockquote>
        <figcaption>
          <b>{s.name[locale]}</b>
          {s.result && <span className="soft"> {s.result[locale]}</span>}
        </figcaption>
      </div>
    </figure>
  );
}

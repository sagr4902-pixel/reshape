import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { offer } from '@/content';

/** While an offer runs: its name and the time left, on every page. Gone by the visitor's own clock when it ends. */
export async function OfferStrip({ locale, endsAt }: { locale: Locale; endsAt: string }) {
  const t = await getTranslations({ locale, namespace: 'r.offer' });
  return (
    <Link href={{ pathname: '/', hash: 'offer' }} className="strip" data-while="live" data-testid="offer-strip">
      <span>{offer.title[locale]}</span>
      <span>
        {t('left')}{' '}
        <span className="num" data-clock={endsAt} data-form="line">
          …
        </span>
      </span>
    </Link>
  );
}

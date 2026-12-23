import type { Locale } from '@/i18n/routing';
import { perMonthMinor, publicMemberships } from '@/content';
import { formatPrice } from '@/lib/catalog/resolve';

/**
 * What a year costs and what that comes to a month, for one line of text. The two
 * always appear together, so the monthly figure never reads as the amount to pay.
 * Null while the price may not be shown.
 */
export function yearPrice(id: 'gym-12m' | 'kids-12m', locale: Locale): { total: string; price: string } | null {
  const m = publicMemberships(locale).find((x) => x.id === id);
  const per = m ? perMonthMinor(m) : null;
  if (!m || per === null || m.action.kind !== 'purchase' || m.action.price.kind !== 'exact') return null;
  return { total: formatPrice(m.action.price.amountMinor, locale), price: formatPrice(per, locale) };
}

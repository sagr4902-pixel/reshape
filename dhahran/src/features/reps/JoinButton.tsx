import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { perMonthMinor, publicMemberships, registerHref } from '@/content';
import { formatPrice } from '@/lib/catalog/resolve';
import { Stretch } from '@/components/type/Lockup';

/** A section of this page, or another page. */
const go = (to: string, p: { className: string; children: React.ReactNode; 'data-testid'?: string }) => (to.startsWith('#') ? <a href={to} {...p} /> : <Link href={to} {...p} />);

/**
 * The site's one main button: same words and same colour on every page. It goes
 * to the prices, on this page when it has them. In a page head it shows on wide
 * screens only: on phones the dock already carries it.
 */
export async function JoinButton({ locale, to = '/memberships', head, testId }: { locale: Locale; to?: string; head?: boolean; testId?: string }) {
  const n = await getTranslations({ locale, namespace: 'nav' });
  return go(to, { className: `btn btn-fire ${head ? 'wide-only' : ''}`, 'data-testid': testId, children: <Stretch>{n('join')}</Stretch> });
}

/**
 * What a page's opening offers, always in this order: the lowest monthly price
 * (while it is known), the main button, and the way in that costs nothing: a first
 * visit, or something closer to the page's reader.
 */
export async function HeadActs({ locale, to = '/memberships', price, note, quiet, testId }: { locale: Locale; to?: string; price?: 'gym' | 'kids'; /** One line beside the quiet way in: what happens after it. */ note?: string; quiet: { href?: string; label?: string; src?: string; program?: string; testId?: string }; testId?: string }) {
  const h = await getTranslations({ locale, namespace: 'r.hero' });
  const year = price && publicMemberships(locale).find((m) => m.id === `${price}-12m`);
  const per = year ? perMonthMinor(year) : null;
  return (
    <>
      {per !== null && go(to, { className: 'from', 'data-testid': 'head-from', children: h('from', { price: formatPrice(per, locale) }) })}
      <JoinButton locale={locale} to={to} head testId={testId} />
      <Link href={quiet.href ?? registerHref({ program: quiet.program, intent: 'trial-request', src: quiet.src })} className="btn btn-line" data-testid={quiet.testId}>
        {quiet.label ?? h('visit')}
      </Link>
      {note && <p className="act-note">{note}</p>}
    </>
  );
}

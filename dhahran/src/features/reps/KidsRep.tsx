import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { perMonthMinor, publicMemberships } from '@/content';
import { media } from '@/content/club';
import { formatPrice } from '@/lib/catalog/resolve';
import { Lockup } from '@/components/type/Lockup';
import { PlayIcon } from '@/components/ui/icons';
import { WORDS } from './words';

const PICS = ['kids-first-skills', 'kids-splits-with-coach', 'community-tug-of-war'];

/** Rep 6. For parents: what the child does, and what they will be shown. */
export async function KidsRep({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.kids' });
  const year = publicMemberships(locale).find((m) => m.id === 'kids-12m');
  const per = year ? perMonthMinor(year) : null;
  const pics = PICS.map((id) => media.find((m) => m.id === id)!);
  return (
    <section className="sec on-sand" data-rep="" aria-labelledby="kids-h" data-testid="kids">
      <div className="wrap kids-grid">
        <div>
          <Lockup word={WORDS.kids[locale]} id="kids-h" />
          <p className="sub">{t('sub')}</p>
          {per !== null && <p className="kids-from">{t('from', { price: formatPrice(per, locale) })}</p>}
          <Link href="/kids" className="btn btn-ink">
            {t('cta')}
          </Link>
        </div>
        <ul className="prints" data-clips="" data-in="">
          {pics.map((m) => (
            <li key={m.id}>
              <button type="button" className="print" data-clip={m.src} data-poster={m.poster} data-caption={m.caption[locale]}>
                <img src={m.poster} alt="" width={540} height={960} loading="lazy" />
                <span className="play">
                  <PlayIcon size={18} />
                </span>
                <span className="print-c">{m.caption[locale]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

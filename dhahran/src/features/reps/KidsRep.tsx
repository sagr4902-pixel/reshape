import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { perMonthMinor, publicMemberships } from '@/content';
import { media } from '@/content/club';
import { formatPrice } from '@/lib/catalog/resolve';
import { PlayIcon } from '@/components/ui/icons';
import { still } from '@/lib/still';
import { WORDS } from './words';

const PICS = ['kids-first-skills', 'kids-splits-with-coach', 'championships-kids-final'];

/** Rep 7. For parents: what the child does, and what they will be shown. */
export async function KidsRep({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.kids' });
  const year = publicMemberships(locale).find((m) => m.id === 'kids-12m');
  const per = year ? perMonthMinor(year) : null;
  const pics = PICS.map((id) => media.find((m) => m.id === id)!);
  return (
    <section className="sec on-chalk" data-rep="" aria-labelledby="kids-h" data-testid="kids">
      <div className="wrap kids-grid">
        <div>
          <h2 id="kids-h" className="h2">
            {WORDS.kids[locale].text}
          </h2>
          <p className="sub">{t('sub')}</p>
          {per !== null && <p className="kids-from">{t('from', { price: formatPrice(per, locale) })}</p>}
          <Link href="/kids" className="btn btn-line">
            {t('cta')}
          </Link>
        </div>
        <ul className="prints" data-clips="" data-in="">
          {pics.map((m) => (
            <li key={m.id}>
              <button type="button" className="print" data-clip={m.src} data-poster={m.poster} data-caption={m.caption[locale]}>
                <span className="pic">
                  <img {...still(m.poster!, '(min-width: 1000px) 13vw, 28vw')} alt="" width={540} height={960} loading="lazy" />
                  <span className="play">
                    <PlayIcon />
                  </span>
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

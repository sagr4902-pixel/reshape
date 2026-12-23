import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { Lockup } from '@/components/type/Lockup';
import { WORDS } from './words';

/** The coach's results, pinned up like competition numbers. No photograph until one is supplied. */
export async function Bibs({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.coach' });
  return (
    <ul className="bibs" data-in="">
      {(['gulf', 'talent', 'four', 'years'] as const).map((k) => (
        <li key={k} className="bib">
          <span className="bib-n num">{t(`items.${k}.n`)}</span>
          <span className="bib-l">{t(`items.${k}.l`)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Rep 4. Who leads the training. */
export async function CoachRep({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.coach' });
  const s = await getTranslations({ locale, namespace: 'story' });
  return (
    <section className="sec on-ink coach" data-rep="" aria-labelledby="coach-h" data-testid="coach">
      <div className="wrap">
        <p className="coach-role">{t('role')}</p>
        <Lockup word={WORDS.coach[locale]} id="coach-h" fill={62} />
        <Bibs locale={locale} />
        <blockquote className="coach-q d">{locale === 'ar' ? `«${s('coach.quote')}»` : `“${s('coach.quote')}”`}</blockquote>
        <Link href="/about#coach" className="go">
          {t('full')}
        </Link>
      </div>
    </section>
  );
}

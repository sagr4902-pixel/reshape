import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { registerHref } from '@/content';
import { Lockup } from '@/components/type/Lockup';
import { JoinButton } from './JoinButton';
import { WORDS } from './words';

/**
 * The end of every inner page: its own closing line, the main button, and one
 * quieter way in (a first visit, unless the page has something closer to its reader).
 */
export async function NextStep({ locale, source, program, word = 'place', sub, join, second }: { locale: Locale; source: string; program?: string; word?: keyof typeof WORDS; sub?: string; join?: string; second?: { href: string; label: string } }) {
  const h = await getTranslations({ locale, namespace: 'r.hero' });
  const t = await getTranslations({ locale, namespace: 'r.next' });
  const quiet = second ?? { href: registerHref({ program, intent: 'trial-request', src: source }), label: h('visit') };
  return (
    <section className="sec next on-ink" aria-labelledby="next-h">
      <div className="wrap">
        <Lockup word={WORDS[word][locale]} id="next-h" fill={58} className="final-lock" />
        <div className="next-row">
          <p className="sub">{sub ?? t('sub')}</p>
          <div className="acts">
            <JoinButton locale={locale} to={join} testId="next-join" />
            <Link href={quiet.href} className="go" data-testid="next-visit">
              {quiet.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

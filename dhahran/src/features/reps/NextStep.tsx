import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { registerHref } from '@/content';
import { Lockup } from '@/components/type/Lockup';
import { JoinButton } from './JoinButton';
import { WORDS } from './words';

/**
 * A closing word that holds up the two ways in: a board with the main button and
 * the way that costs nothing, hung by two straps from the word's stretched stroke.
 */
export async function Closing({ locale, id, word, sub, join, joinId, quiet }: { locale: Locale; id: string; word: keyof typeof WORDS; sub?: string; join?: string; joinId: string; quiet: { href: string; label?: string; testId?: string } }) {
  const h = await getTranslations({ locale, namespace: 'r.hero' });
  const t = await getTranslations({ locale, namespace: 'r.next' });
  return (
    <Lockup
      word={WORDS[word][locale]}
      id={id}
      fill={58}
      className="final-lock holds"
      below={
        <div className="bill">
          <p>{sub ?? t('sub')}</p>
          <div className="bill-acts">
            <JoinButton locale={locale} to={join} testId={joinId} />
            <Link href={quiet.href} className="btn btn-line" data-testid={quiet.testId}>
              {quiet.label ?? h('visit')}
            </Link>
          </div>
        </div>
      }
    />
  );
}

/** Closing words with a sentence of their own; the others are given theirs by the page. */
const OWN = ['place', 'joinIn', 'dayOne', 'bar', 'race', 'ceiling'] as const;
type Own = (typeof OWN)[number];

/** The end of every inner page: its own closing line and its two ways in (the second is a first visit, unless the page has something closer to its reader). */
export async function NextStep({ locale, source, program, word = 'place', sub, join, second }: { locale: Locale; source: string; program?: string; word?: keyof typeof WORDS; sub?: string; join?: string; second?: { href: string; label: string } }) {
  const t = await getTranslations({ locale, namespace: 'r.next.own' });
  const own = OWN.includes(word as Own) ? t(word as Own) : undefined;
  return (
    <section className="sec next on-ink" aria-labelledby="next-h">
      <div className="wrap">
        <Closing locale={locale} id="next-h" word={word} sub={sub ?? own} join={join} joinId="next-join" quiet={{ ...(second ?? { href: registerHref({ program, intent: 'trial-request', src: source }) }), testId: 'next-visit' }} />
      </div>
    </section>
  );
}

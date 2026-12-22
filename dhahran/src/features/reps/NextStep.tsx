import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { registerHref } from '@/content';
import { Lockup, Stretch, type Word } from '@/components/type/Lockup';
import { WORDS } from './words';

/** Every inner page ends the same way: join now, or book a first visit. */
export async function NextStep({ locale, source, program, word, sub, tone = 'fire', join = '/memberships', first }: { locale: Locale; source: string; program?: string; word?: Word; sub?: string; tone?: 'fire' | 'ink'; join?: string; first?: { href: string; label: string } }) {
  const n = await getTranslations({ locale, namespace: 'nav' });
  const h = await getTranslations({ locale, namespace: 'r.hero' });
  const t = await getTranslations({ locale, namespace: 'r.next' });
  const cls = `btn ${tone === 'fire' ? 'btn-ink' : 'btn-fire'}`;
  return (
    <section className={`sec next on-${tone}`} aria-labelledby="next-h">
      <div className="wrap">
        <Lockup word={word ?? WORDS.place[locale]} id="next-h" fill={58} />
        <div className="next-row">
          <p className="sub">{sub ?? t('sub')}</p>
          <div className="acts">
            {first ? (
              <Link href={first.href} className={cls} data-testid="next-join">
                {first.label}
              </Link>
            ) : join.startsWith('#') ? (
              <a href={join} className={cls} data-testid="next-join">
                <Stretch>{n('join')}</Stretch>
              </a>
            ) : (
              <Link href={join} className={cls} data-testid="next-join">
                <Stretch>{n('join')}</Stretch>
              </Link>
            )}
            {!first && (
              <Link href={registerHref({ program, intent: 'trial-request', src: source })} className="btn btn-line" data-testid="next-visit">
                {h('visit')}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { Lockup, Stretch } from '@/components/type/Lockup';
import { WORDS } from './words';

/** What the visitor wants, in their own words, and where it leads. Pictures of HYROX and CrossFit are owner-supplied stock, never captioned as the club. */
const GOALS = [
  { k: 'pullup', href: '/programs/calisthenics', img: '/assets/site/goal-pullup.webp', w: 540, h: 432, pos: '50% 50%' },
  { k: 'engine', href: '/programs/hybrid-endurance', img: '/assets/site/goal-hyrox.webp', w: 640, h: 640, pos: '50% 50%' },
  { k: 'strength', href: '/programs/functional-training', img: '/assets/site/goal-crossfit.webp', w: 640, h: 640, pos: '50% 45%' },
  { k: 'compete', href: '/programs/calisthenics#pathways', img: '/assets/site/dip.svg', w: 700, h: 1572, pos: '50% 0', print: true },
  { k: 'pitch', href: '/football-performance', img: null },
  { k: 'child', href: '/kids', img: '/assets/media/kids-one-two-three.webp', w: 540, h: 960, pos: '50% 45%' },
] as const;

/** Rep 2. Native disclosure rows: only one stays open, and they work without scripts. */
export async function Goals({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.goals' });
  return (
    <section className="sec on-ink" id="goals" data-rep="" aria-labelledby="goals-h">
      <div className="wrap">
        <div className="split-head">
          <Lockup word={WORDS.goals[locale]} id="goals-h" />
          <p className="sub soft">{t('sub')}</p>
        </div>
        <div className="goals">
          {GOALS.map((g) => (
            <details key={g.k} name="goal" className="goal" data-testid={`goal-${g.k}`}>
              <summary>
                <span className="goal-t">
                  <Stretch>{t(`items.${g.k}.t`)}</Stretch>
                </span>
                <span className="goal-s">{t(`items.${g.k}.s`)}</span>
                <span className="goal-x" aria-hidden="true" />
              </summary>
              <div className={`goal-in ${g.img ? '' : 'goal-in-plain'}`}>
                {g.img && <img src={g.img} alt="" width={g.w} height={g.h} loading="lazy" className={'print' in g ? 'goal-print' : undefined} style={{ objectPosition: g.pos }} />}
                <div>
                  <p className="sub">{t(`items.${g.k}.d`)}</p>
                  <Link href={g.href} className="btn btn-fire">
                    {t('more')}
                    <span className="sr-only">: {t(`items.${g.k}.s`)}</span>
                  </Link>
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { Stretch } from '@/components/type/Lockup';
import { WORDS } from './words';

/** What the visitor wants, in their own words, and where it leads. Pictures of HYROX and CrossFit are owner-supplied stock, never captioned as the club; the ball is a drawing, as there is no picture of the football program yet. */
const GOALS = [
  { k: 'pullup', href: '/programs/calisthenics', img: '/assets/stills/sessions-bar-flow.webp', w: 540, h: 960, pos: '50% 42%' },
  { k: 'engine', href: '/programs/hybrid-endurance', img: '/assets/site/goal-sled.webp', w: 1000, h: 800, pos: '50% 50%' },
  { k: 'strength', href: '/programs/functional-training', img: '/assets/site/goal-tire.webp', w: 880, h: 704, pos: '50% 50%' },
  { k: 'compete', href: '/programs/calisthenics#pathways', img: '/assets/stills/championships-highlights.webp', w: 540, h: 960, pos: '50% 38%' },
  { k: 'pitch', href: '/football-performance', img: '/assets/site/aim-pitch.svg', w: 336, h: 252, pos: '50% 50%' },
  { k: 'child', href: '/kids', img: '/assets/stills/kids-one-two-three.webp', w: 540, h: 960, pos: '50% 28%' },
] as const;

/** Rep 3. Native disclosure rows: only one stays open, and they work without scripts. */
export async function Goals({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'r.goals' });
  return (
    <section className="sec on-sand" id="goals" data-rep="" aria-labelledby="goals-h">
      <div className="wrap">
        <div className="split-head">
          <h2 id="goals-h" className="h2">
            {WORDS.goals[locale].text}
          </h2>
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
                <span className="goal-pic" aria-hidden="true">
                  <img src={`/assets/site/aim-${g.k}.${g.k === 'pitch' ? 'svg' : 'webp'}`} alt="" width={272} height={204} loading="lazy" decoding="async" />
                  <span className="goal-x" />
                </span>
              </summary>
              <div className="goal-in">
                <img src={g.img} alt="" width={g.w} height={g.h} loading="lazy" style={{ objectPosition: g.pos }} />
                <div>
                  <p className="sub">{t(`items.${g.k}.d`)}</p>
                  <Link href={g.href} className="btn btn-line">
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

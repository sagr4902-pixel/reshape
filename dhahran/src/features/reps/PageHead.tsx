import type { CSSProperties, ReactNode } from 'react';
import { Lockup, type Word } from '@/components/type/Lockup';

/**
 * Opening of an inner page. The stretched stroke of its title always does a job
 * there: someone stands on it, a net hangs from it, a belt is tied in it.
 *
 * kind: plain (words only) · over (a figure stands on the stroke, words beside it)
 * · under (something hangs from the stroke, words beside it) · photo (a picture behind).
 *
 * On orange the words and buttons stand on a block of ink, so the orange button
 * never sinks into the page: the block grows out of the header or the next section.
 */
export function PageHead({
  word,
  tone,
  kind = 'plain',
  eyebrow,
  sub,
  fill,
  cap = '15rem',
  className = '',
  vars,
  art,
  extra,
  children,
}: {
  word: Word;
  tone: 'ink' | 'fire' | 'chalk' | 'sand';
  kind?: 'plain' | 'over' | 'under' | 'photo';
  eyebrow?: string;
  sub?: string;
  fill?: number;
  cap?: string;
  className?: string;
  /** Sizes for this opening, as custom properties. */
  vars?: Record<`--${string}`, string>;
  /** Drawn inside the title’s stroke. */
  art?: ReactNode;
  /** Drawn in the opening itself. */
  extra?: ReactNode;
  /** Buttons. */
  children?: ReactNode;
}) {
  return (
    <section className={`head phead phead-${kind} on-${tone} ${className}`} aria-labelledby="page-h" style={vars as CSSProperties}>
      {kind === 'photo' && extra}
      <div className="wrap phead-in">
        <Lockup word={word} as="h1" id="page-h" fill={fill} cap={cap}>
          {art}
        </Lockup>
        {(eyebrow || sub || children) && (
          <div className={`phead-txt ${tone === 'fire' && children ? 'phead-block on-ink' : ''}`}>
            {eyebrow && <p className="phead-eye">{eyebrow}</p>}
            {sub && <p className="sub">{sub}</p>}
            {children && <div className="acts">{children}</div>}
          </div>
        )}
        {kind !== 'photo' && extra}
      </div>
    </section>
  );
}

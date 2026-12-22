import type { CSSProperties, ReactNode } from 'react';

/**
 * A word whose joining stroke is stretched into a bar: the site's signature.
 *
 * Arabic letters may be lengthened where they join. In a heavy, squared face
 * that stroke is a straight bar, so it doubles as the pull-up bar that athletes,
 * rings and plates hang from. In English the foot of a final E or L is drawn out.
 *
 * `a` and `b` are the letters on either side of the stroke (`b` empty in English)
 * and `em` is their width at font-size 1, measured once, so the word can be sized
 * to its line without scripts. The whole phrase is given to assistive technology.
 */
export interface Word {
  text: string;
  lead?: string;
  a: string;
  b?: string;
  after?: string;
  em: number;
  /** How far the lead sits down into the word, in its own size; less where the letters below carry dots. */
  lift?: number;
}

const ZWJ = '\u200d';

export function Lockup({
  word,
  as: Tag = 'h2',
  id,
  fill,
  cap,
  className = '',
  children,
}: {
  word: Word;
  as?: 'h1' | 'h2' | 'p';
  id?: string;
  /** Share of the line taken by the letters, in percent; the bar gets the rest. */
  fill?: number;
  /** Largest font size, any CSS length. */
  cap?: string;
  className?: string;
  /** Decoration attached to the bar. */
  children?: ReactNode;
}) {
  const style = { '--em': word.em, ...(word.lift !== undefined ? { '--lift': word.lift } : {}), ...(fill ? { '--fill': fill } : {}), ...(cap ? { '--cap': cap } : {}) } as CSSProperties;
  return (
    <div className={`lock ${className}`} data-in="">
      <Tag id={id} className="lock-in" style={style}>
        <span className="sr-only">{word.text}</span>
        <span aria-hidden="true">
          {word.lead && <span className="lock-lead">{word.lead}</span>}
          <span className="lock-word">
            <span>
              {word.a}
              {word.b && ZWJ}
            </span>
            <span className="kash">
              <b />
              {children}
            </span>
            {word.b && (
              <span className="lock-tail">
                {ZWJ}
                {word.b}
              </span>
            )}
          </span>
          {word.after && <span className="lock-after">{word.after}</span>}
        </span>
      </Tag>
    </div>
  );
}

/** The same stroke inside ordinary text, closed until its row or button is chosen. `~` marks where it goes. */
export function Stretch({ children }: { children: string }) {
  const [a, b] = children.split('~');
  if (b === undefined) return children;
  return (
    <>
      <span className="sr-only">{a + b}</span>
      <span aria-hidden="true">
        {a}
        {ZWJ}
        <i className="k" />
        {ZWJ}
        {b}
      </span>
    </>
  );
}

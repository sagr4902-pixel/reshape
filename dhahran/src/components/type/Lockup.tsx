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
 * to its line without scripts. The heading itself is the whole phrase as plain text;
 * the drawn word beside it is hidden from assistive technology, letter by letter, so
 * that what hangs from the stroke may still be pressed.
 */
export interface Word {
  text: string;
  lead?: string;
  a: string;
  b?: string;
  after?: string;
  em: number;
  /** Width of `a` alone, for words that hold a board: it hangs under the middle of the stroke. */
  aw?: number;
  /** How far the lead sits down into the word, in its own size; less where the letters below carry dots. */
  lift?: number;
  /** The stroke leaves from the top of the last letter: a final T has no foot to draw out. */
  top?: boolean;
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
  below,
}: {
  word: Word;
  as?: 'h1' | 'h2' | 'p';
  id?: string;
  /** Share of the line taken by the letters, in percent; the bar gets the rest. */
  fill?: number;
  /** Largest font size, any CSS length. */
  cap?: string;
  className?: string;
  /** Whatever stands on the bar or hangs from it. */
  children?: ReactNode;
  /** A board held by two straps from the bar, in the flow of the page. */
  below?: ReactNode;
}) {
  const style = { '--em': word.em, ...(word.aw ? { '--aw': word.aw } : {}), ...(word.lift !== undefined ? { '--lift': word.lift } : {}), ...(fill ? { '--fill': fill } : {}), ...(cap ? { '--cap': cap } : {}) } as CSSProperties;
  return (
    <div className={`lock ${className}`} data-in="">
      <Tag id={id} className="sr-only">
        {word.text}
      </Tag>
      <div className="lock-in" style={style}>
        {word.lead && (
          <span aria-hidden="true" className="lock-lead">
            {word.lead}
          </span>
        )}
        <span className="lock-word">
          <span aria-hidden="true">
            {word.a}
            {word.b && ZWJ}
          </span>
          <span className={word.top ? 'kash kash-top' : 'kash'}>
            <b />
            {children}
          </span>
          {word.b && (
            <span aria-hidden="true" className="lock-tail">
              {ZWJ}
              {word.b}
            </span>
          )}
        </span>
        {word.after && (
          <span aria-hidden="true" className="lock-after">
            {word.after}
          </span>
        )}
      </div>
      {below && (
        <div className="lock-in below" style={style}>
          {below}
        </div>
      )}
    </div>
  );
}

/** A name set as wide as the line allows, its letters as they are: nothing hangs from it, so nothing is stretched. */
export function Banner({ text, em, id, as: Tag = 'h2' }: { text: string; em: number; id?: string; as?: 'h1' | 'h2' }) {
  return (
    <Tag id={id} className="banner d">
      <span style={{ '--em': em } as CSSProperties}>{text}</span>
    </Tag>
  );
}

/** The same stroke inside ordinary text, closed until its row or button is chosen. `~` marks where it goes. */
export function Stretch({ children }: { children: string }) {
  const [a, b] = children.split('~');
  if (b === undefined) return children;
  // The stretched word itself never breaks over two lines.
  const from = a.lastIndexOf(' ') + 1;
  const to = b.includes(' ') ? b.indexOf(' ') : b.length;
  return (
    <>
      <span className="sr-only">{a + b}</span>
      <span aria-hidden="true">
        {a.slice(0, from)}
        <span className="whitespace-nowrap">
          {a.slice(from)}
          {ZWJ}
          <i className="k" />
          {ZWJ}
          {b.slice(0, to)}
        </span>
        {b.slice(to)}
      </span>
    </>
  );
}

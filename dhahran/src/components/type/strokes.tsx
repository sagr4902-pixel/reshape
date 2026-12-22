/**
 * What the stretched stroke of a page title turns into. Each is drawn inside the
 * stroke itself (its size is the title's own, in em), so it follows the word at any
 * width. All decorative: the title is read out as plain words.
 */

/** HYROX: three running lanes. */
export const Lanes = () => (
  <>
    <i className="lane" />
    <i className="lane" />
    <i className="lane" />
  </>
);

/** CrossFit: a loaded barbell. */
export const Barbell = () => (
  <>
    <span className="load load-a">
      <i />
      <i />
    </span>
    <span className="load load-b">
      <i />
      <i />
    </span>
  </>
);

/** Martial arts: a belt, tied. */
export const Belt = ({ className = 'belt', fill = 'var(--color-accent)' }: { className?: string; fill?: string }) => (
  <svg className={className} viewBox="0 -14 150 190" aria-hidden="true">
    <path d="M62 44 L22 158 L56 168 L92 46Z M88 44 L128 146 L96 164 L62 50Z" fill={fill} stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" />
    <path d="M44 -8 L106 -8 L116 24 L104 58 L46 58 L34 24Z" fill={fill} stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" />
    <path d="M52 2 L98 48" stroke="var(--color-ink)" strokeWidth="5" />
  </svg>
);

export const Ball = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="29" fill="var(--color-panel)" stroke="var(--color-ink)" strokeWidth="5" />
    <path d="M32 19 L44.5 28 L39.7 42.6 L24.3 42.6 L19.5 28Z" fill="var(--color-ink)" />
    <path d="M32 19V4 M44.5 28L58 22 M39.7 42.6L48 55 M24.3 42.6L16 55 M19.5 28L6 22" stroke="var(--color-ink)" strokeWidth="4.5" />
  </svg>
);

/** Football: the crossbar, its posts and the net. */
export const GoalNet = () => (
  <span className="net">
    <span className="net-mesh" />
    <Ball className="net-ball" />
  </span>
);

/** About: a board that spells out the club’s own words. */
export const ReBoard = ({ words }: { words: string[] }) => (
  <span className="art board" aria-hidden="true">
    <span className="board-in num" lang="en">
      <span className="board-re">Re.</span>
      <span className="board-win">
        <span className="board-roll">
          {[...words, words[0]].map((w, i) => (
            <span key={i}>{w}</span>
          ))}
        </span>
      </span>
    </span>
  </span>
);

/** Contact: a line with a call running along it. */
export const Pulse = () => <i className="pulse" />;

/** Register: a line to write on. */
export const Caret = () => <i className="caret" />;

/** 404: the bar gave way. */
export const Snapped = () => (
  <>
    <i className="snap snap-a" />
    <i className="snap snap-b" />
  </>
);

export const WhatsAppIcon = ({ size = 28 }: { size?: number }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
    <path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.5-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.7 3.7 0 0 0-1.1 2.7 6.5 6.5 0 0 0 1.3 3.4 14.8 14.8 0 0 0 5.7 5c2.1.9 2.9 1 4 .8a3.4 3.4 0 0 0 2.2-1.6 2.8 2.8 0 0 0 .2-1.6c-.1-.1-.3-.2-.6-.4z" />
  </svg>
);
/** The club's mark, traced from its logo file, in the ink of whatever it stands on. */
export const Mark = ({ className = 'mark' }: { className?: string }) => (
  <svg viewBox="0 0 118 114" className={className} aria-hidden="true">
    <path fill="currentColor" d="M54.1.2 49.6 2.9 8.1 42.4 5.6 48.2.6 67.6.1 72.2.7 74.8 2.5 76.6 5.5 77.9 75.7 78 78.5 81.4 95.7 112.4 97.7 113.8 100.1 113.8 101.4 112.4 117.7 49.4 117.3 46 115.1 43.5 112.5 42.4 55.5 42.1 55.3 41.2 98.3.6 97.5 0z" />
  </svg>
);
export const PlayIcon = ({ size = 22 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
  </svg>
);
export const CheckIcon = () => (
  <svg viewBox="0 0 20 20" width={20} height={20} aria-hidden="true">
    <path d="M2.5 10.5 8 16 17.5 4.5" fill="none" stroke="currentColor" strokeWidth="4" />
  </svg>
);
/** Tally strokes, the way a set is counted on the wall. */
export const Tally = ({ n }: { n: number }) => (
  <svg viewBox="0 0 44 40" width={44} height={40} aria-hidden="true" className="tally">
    {Array.from({ length: Math.min(n, 4) }, (_, i) => (
      <path key={i} d={`M${37 - i * 10} 4 L${35.5 - i * 10} 36`} stroke="currentColor" strokeWidth="5.5" />
    ))}
    {n > 4 && <path d="M42 11 L2 30" stroke="currentColor" strokeWidth="5.5" />}
  </svg>
);

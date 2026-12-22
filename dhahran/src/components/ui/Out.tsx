import type { ReactNode } from 'react';
import type { EventName } from '@/lib/analytics';

/**
 * Outbound link without its own script. `src/lib/enhance` adds the labels of the
 * post that brought the visit and reports the click; without scripts it is a
 * plain link. An outbound click is never counted as a sale.
 */
export function Out({ href, children, className, event, location, programId, testId, label }: { href: string; children: ReactNode; className?: string; event?: EventName; location?: string; programId?: string; testId?: string; label?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} data-out={href} data-event={event} data-loc={location} data-program={programId} data-testid={testId} aria-label={label}>
      {children}
    </a>
  );
}

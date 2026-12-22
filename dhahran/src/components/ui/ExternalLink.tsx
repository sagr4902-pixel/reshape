'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { track, type EventName } from '@/lib/analytics';
import { currentCampaign, withCampaign } from '@/lib/campaign';

const never = () => () => {};

/** Outbound link. An outbound click is never counted as a sale. */
export function ExternalLink({
  href,
  children,
  className,
  event,
  location,
  programId,
  testId,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  event?: EventName;
  location?: string;
  programId?: string;
  testId?: string;
}) {
  // Server and first paint use the plain link; the post's labels join once the page is live.
  const campaign = useSyncExternalStore(never, currentCampaign, () => '');
  return (
    <a
      href={withCampaign(href, campaign)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      data-testid={testId}
      onClick={() => event && track(event, { ctaLocation: location, programId })}
    >
      {children}
    </a>
  );
}

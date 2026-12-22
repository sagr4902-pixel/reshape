'use client';

import type { ReactNode } from 'react';
import { Link, usePathname } from '@/i18n/navigation';

/** A link that knows when its page (or a page under it) is open. */
export function NavLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const path = usePathname();
  const here = path === href || path.startsWith(`${href}/`);
  return (
    <Link href={href} className={className} aria-current={here ? 'page' : undefined}>
      {children}
    </Link>
  );
}

/**
 * The one button that is always within reach. On the home page it goes to the
 * prices already on that page, on the prices page it offers help choosing, and
 * everywhere else it opens the prices.
 */
export function JoinLink({ className, join, help, testId }: { className: string; join: ReactNode; help: string; testId: string }) {
  const path = usePathname();
  if (path === '/')
    return (
      <a href="#plans" className={className} data-testid={testId}>
        {join}
      </a>
    );
  if (path === '/memberships' || path === '/register')
    return (
      <Link href={path === '/register' ? '/memberships' : '/register?intent=membership-consultation&src=header'} className={className} data-testid={testId}>
        {path === '/register' ? join : help}
      </Link>
    );
  return (
    <Link href="/memberships" className={className} data-testid={testId}>
      {join}
    </Link>
  );
}

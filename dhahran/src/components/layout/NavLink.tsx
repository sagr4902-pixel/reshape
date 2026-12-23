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

/** Pages that carry their own prices, under #plans. */
const PRICED = /^\/$|^\/memberships$|^\/kids$|^\/programs\/./;

/** The one button that is always within reach: it opens the prices, on this page when it has them. */
export function JoinLink({ className, children, testId }: { className: string; children: ReactNode; testId: string }) {
  const path = usePathname();
  const p = { className, 'data-testid': testId, children };
  return PRICED.test(path) ? <a href="#plans" {...p} /> : <Link href="/memberships" {...p} />;
}

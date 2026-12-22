'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { enhance } from '@/lib/enhance';

/** Brings the server-rendered page to life, again after every navigation. */
export function Enhance() {
  const pathname = usePathname();
  useEffect(() => enhance(), [pathname]);
  return null;
}

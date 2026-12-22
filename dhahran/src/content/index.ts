import { programs } from './programs';
import { pathways } from './pathways';
import { memberships } from './memberships';
import { resolveMembershipAction, type MembershipAction } from '@/lib/catalog/resolve';
import type { Locale, Membership, Program } from '@/lib/catalog/types';

export { programs, pathways, memberships };
export { offer, offerState, type OfferState } from './offer';
export { site } from './site';
export { designImage, designImages, type DesignImage } from './design';

export const programById = (id: string): Program | undefined => programs.find((p) => p.id === id);
export const programBySlug = (slug: string): Program | undefined => programs.find((p) => p.slug === slug);
export const programIds = programs.map((p) => p.id);
/** The site no longer presents club zones; the lead API keeps the (now empty) allow-list so stray context is dropped. */
export const zoneIds: string[] = [];
export const pathwaysFor = (programId: string) => pathways.filter((p) => p.programId === programId);

/** Programs with their own page under /programs/[slug]. */
export const detailPrograms = programs.filter((p) => p.route.startsWith('/programs/'));

/**
 * Public membership view. Only records that are planned for Dhahran or that
 * resolve to a purchase are exposed; evidence notes and unapproved prices
 * never leave the server.
 */
export interface PublicMembership {
  id: string;
  title: string;
  group: 'adult' | 'kids' | 'extra';
  programIds: string[];
  /** Length in months, when the package has one. */
  months?: number;
  action: MembershipAction;
}
export function publicMemberships(locale: Locale, now = new Date()): PublicMembership[] {
  return memberships
    .filter((m: Membership) => m.branchScope === 'dhahran' || m.branchScope === 'all-confirmed')
    .map((m) => ({ id: m.id, title: m.title[locale], group: m.group ?? 'adult', programIds: m.programIds, ...(m.duration?.unit === 'month' ? { months: m.duration.value } : {}), action: resolveMembershipAction(m, { now }) }));
}
export function membershipsForProgram(programId: string, locale: Locale): PublicMembership[] {
  return publicMemberships(locale).filter((m) => m.programIds.includes(programId));
}

/** What a package costs per month, rounded up to a whole riyal so it is never understated. */
export function perMonthMinor(m: PublicMembership): number | null {
  if (m.action.kind !== 'purchase' || m.action.price.kind !== 'exact' || !m.months) return null;
  return Math.ceil(m.action.price.amountMinor / 100 / m.months) * 100;
}

/** Build a registration href carrying only allow-listed, non-personal context IDs. */
export function registerHref(ctx: { program?: string; zone?: string; intent?: string; src?: string } = {}): string {
  const q = new URLSearchParams();
  if (ctx.program) q.set('program', ctx.program);
  if (ctx.zone) q.set('zone', ctx.zone);
  if (ctx.intent) q.set('intent', ctx.intent);
  if (ctx.src) q.set('src', ctx.src);
  const s = q.toString();
  return s ? `/register?${s}` : '/register';
}

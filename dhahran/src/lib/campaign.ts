/**
 * Which of our posts brought this visit.
 *
 * Links we publish carry utm_* labels. The labels stay in this browser tab
 * (sessionStorage) and are added to the store or WhatsApp link the visitor
 * chooses to open, so a sale or a message can be matched to a post. They
 * describe the post, never the person, and nothing is sent from here.
 * `public/phone.html` uses the same key and rules.
 */
export const CAMPAIGN_KEY = 'rs-campaign';
const LABELS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const;
const SAFE = /^[a-z0-9][a-z0-9_-]{0,39}$/i;

/** Keeps only the known labels with short, plain values. Returns a query string, or ''. */
export function cleanCampaign(search: string): string {
  const from = new URLSearchParams(search);
  const out = new URLSearchParams();
  for (const k of LABELS) {
    const v = from.get(k);
    if (v && SAFE.test(v)) out.set(k, v);
  }
  return out.toString();
}

let cached: string | undefined;
/** Browser only. The labels in the address win; otherwise the ones this tab arrived with. */
export function currentCampaign(): string {
  if (cached !== undefined) return cached;
  let c = cleanCampaign(window.location.search);
  try {
    if (c) window.sessionStorage.setItem(CAMPAIGN_KEY, c);
    else c = cleanCampaign(window.sessionStorage.getItem(CAMPAIGN_KEY) ?? '');
  } catch {
    /* storage blocked: the labels last for this page only */
  }
  return (cached = c);
}

/** Store links get the labels; a ready-written WhatsApp message gets the post's code, e.g. "#reel-1". */
export function withCampaign(href: string, campaign: string): string {
  if (!campaign) return href;
  const c = new URLSearchParams(campaign);
  let u: URL;
  try {
    u = new URL(href);
  } catch {
    return href;
  }
  if (u.hostname === 'reshape-sa.com') {
    c.forEach((v, k) => {
      if (!u.searchParams.has(k)) u.searchParams.set(k, v);
    });
    return u.toString();
  }
  const code = c.get('utm_content');
  const text = u.searchParams.get('text');
  if (u.hostname === 'wa.me' && code && text) return `${u.origin}${u.pathname}?text=${encodeURIComponent(`${text} #${code}`)}`;
  return href;
}

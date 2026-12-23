import { track, type EventName } from '@/lib/analytics';
import { currentCampaign, withCampaign } from '@/lib/campaign';
import { clips } from './clips';
import { hold } from './hold';
import { live } from './live';

/**
 * Everything on the page that moves or reacts, attached to server-rendered
 * markup by data attributes. Nothing here is needed to read, navigate or buy:
 * without scripts the page is complete and still. Returns a function that
 * removes the listeners, so it can run again after each navigation.
 */
type Off = () => void;
const $$ = <T extends HTMLElement>(q: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(q));

/** Less motion was asked for, data is being saved, the line is slow or the phone is weak: show the page still. */
export const calm = () => {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!n.connection?.saveData || /2g/.test(n.connection?.effectiveType ?? '') || (n.deviceMemory ?? 8) <= 2;
};

/** Words stretch and things are hung as they come into view. */
function reveal(): Off {
  const root = document.documentElement;
  const items = $$('[data-in]');
  if (calm() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return () => {};
  }
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { rootMargin: '0px 0px -14% 0px' });
  root.classList.add('motion');
  items.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

/** The home page is one set of eight; each part counts a repetition. */
function reps(): Off {
  const parts = $$('[data-rep]');
  const sets = $$('[data-ticks]').map((t) => {
    t.hidden = !parts.length;
    return $$('i', t);
  });
  if (!parts.length) return () => {};
  let raf = 0;
  const update = () => {
    raf = 0;
    const line = window.innerHeight * 0.55;
    const n = parts.filter((p) => p.getBoundingClientRect().top < line).length;
    sets.forEach((marks) => marks.forEach((m, i) => m.toggleAttribute('data-on', i < n)));
  };
  const on = () => (raf ||= requestAnimationFrame(update));
  update();
  addEventListener('scroll', on, { passive: true });
  addEventListener('resize', on);
  return () => {
    removeEventListener('scroll', on);
    removeEventListener('resize', on);
    cancelAnimationFrame(raf);
  };
}

/** Time left, by the visitor's clock: pages are prerendered and may be older than the deadline. */
function clocks(): Off {
  const els = $$('[data-clock]');
  const root = document.documentElement;
  const two = (n: number) => String(n).padStart(2, '0');
  const draw = () => {
    let live = false;
    for (const el of els) {
      const ms = Date.parse(el.dataset.clock!) - Date.now();
      if (ms <= 0) continue;
      live = true;
      const s = Math.floor(ms / 1000);
      const [d, h, m, ss] = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
      if (el.dataset.form === 'line') el.textContent = `${d ? `${d}:` : ''}${two(h)}:${two(m)}:${two(ss)}`;
      else
        $$('[data-u]', el).forEach((u) => {
          const v = two({ d, h, m, s: ss }[u.dataset.u as 'd']);
          if (u.textContent !== v) u.textContent = v;
        });
      el.dataset.ready = 'true';
    }
    if (els.length) root.dataset.offer = live ? 'live' : 'ended';
    return live;
  };
  if (!draw()) return () => {};
  const id = setInterval(() => draw() || clearInterval(id), 1000);
  return () => clearInterval(id);
}

/** Labels of the post that brought the visit join the store and WhatsApp links. */
function outbound(): Off {
  const c = currentCampaign();
  $$<HTMLAnchorElement>('a[data-out]').forEach((a) => (a.href = withCampaign(a.dataset.out!, c)));
  const on = (e: MouseEvent) => {
    const a = (e.target as Element | null)?.closest<HTMLElement>('[data-event]');
    if (a) track(a.dataset.event as EventName, { ctaLocation: a.dataset.loc, programId: a.dataset.program });
  };
  document.addEventListener('click', on);
  return () => document.removeEventListener('click', on);
}

function menu(): Off {
  const m = document.querySelector<HTMLDetailsElement>('[data-menu]');
  if (!m) return () => {};
  m.open = false;
  const lock = () => (document.body.style.overflow = m.open ? 'hidden' : '');
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !m.open) return;
    m.open = false;
    m.querySelector('summary')?.focus();
  };
  const click = (e: Event) => (e.target as Element).closest('a') && (m.open = false);
  m.addEventListener('toggle', lock);
  m.addEventListener('click', click);
  document.addEventListener('keydown', key);
  return () => {
    m.open = false;
    document.body.style.overflow = '';
    m.removeEventListener('toggle', lock);
    m.removeEventListener('click', click);
    document.removeEventListener('keydown', key);
  };
}

/**
 * Opening one goal closes the one above it: the row that was tapped stays where the finger left it.
 * Only what the closing row takes away is given back, so any other scrolling is left alone.
 */
function goals(): Off {
  const root = document.documentElement;
  let raf = 0;
  const stop = () => {
    cancelAnimationFrame(raf);
    root.style.overflowAnchor = '';
  };
  const on = (e: Event) => {
    const row = (e.target as Element).closest<HTMLElement>('.goal > summary');
    if (!row || (row.parentElement as HTMLDetailsElement).open) return;
    const place = () => row.getBoundingClientRect().top + window.scrollY;
    const end = performance.now() + 700;
    let was = place();
    let owed = 0;
    const keep = () => {
      const now = place();
      owed += now - was;
      was = now;
      if (Math.abs(owed) >= 1) {
        const from = window.scrollY;
        window.scrollBy({ top: owed, behavior: 'instant' });
        owed -= window.scrollY - from;
        // what is left is a rounded-off fraction, unless the page has ended
        if (Math.abs(owed) >= 1) owed = 0;
      }
      if (performance.now() < end) raf = requestAnimationFrame(keep);
      else stop();
    };
    stop();
    root.style.overflowAnchor = 'none';
    raf = requestAnimationFrame(keep);
  };
  document.addEventListener('click', on);
  addEventListener('wheel', stop, { passive: true });
  addEventListener('touchmove', stop, { passive: true });
  return () => {
    stop();
    document.removeEventListener('click', on);
    removeEventListener('wheel', stop);
    removeEventListener('touchmove', stop);
  };
}

export function enhance(): Off {
  const offs = [reveal(), reps(), clocks(), outbound(), menu(), goals(), clips(), hold(), live(calm())];
  return () => offs.forEach((off) => off());
}

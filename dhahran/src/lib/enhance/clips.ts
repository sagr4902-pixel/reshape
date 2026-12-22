/**
 * Club clips. Cards are buttons over a still picture; nothing downloads until
 * one is opened, then it plays with sound in a dialog with previous and next.
 */
const $$ = <T extends HTMLElement>(q: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(q));

export function clips(): () => void {
  const dlg = document.querySelector<HTMLDialogElement>('[data-player]');
  const cards = $$<HTMLButtonElement>('[data-clip]');
  if (!dlg || !cards.length) return () => {};
  const video = dlg.querySelector('video')!;
  const text = dlg.querySelector<HTMLElement>('[data-player-text]')!;
  const count = dlg.querySelector<HTMLElement>('[data-player-count]')!;
  let list: HTMLButtonElement[] = [];
  let at = 0;

  const show = (i: number) => {
    at = (i + list.length) % list.length;
    const c = list[at];
    const from = Number(c.dataset.start ?? 0);
    video.poster = c.dataset.poster ?? '';
    video.src = c.dataset.clip! + (from ? `#t=${from}` : '');
    video.play().catch(() => {}); // the controls remain if the browser refuses
    text.textContent = c.dataset.caption ?? '';
    count.textContent = `${at + 1} / ${list.length}`;
  };
  const click = (e: MouseEvent) => {
    const el = e.target as Element;
    const card = el.closest<HTMLButtonElement>('[data-clip]');
    if (card) {
      list = $$<HTMLButtonElement>('[data-clip]', card.closest('[data-clips]') ?? document).filter((x) => x.getClientRects().length); // only what is shown now
      dlg.showModal();
      return show(list.indexOf(card));
    }
    const tab = el.closest<HTMLButtonElement>('[data-tab]');
    if (tab) {
      const box = tab.closest('[data-clips]')!;
      $$('[data-tab]', box).forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
      $$('[data-group]', box).forEach((li) => (li.hidden = tab.dataset.tab !== 'all' && li.dataset.group !== tab.dataset.tab));
      box.querySelector('[data-strip]')?.scrollTo({ left: 0 });
      return;
    }
    if (!dlg.contains(el)) return;
    if (el.closest('[data-player-close]') || el === dlg) dlg.close();
    const step = el.closest<HTMLElement>('[data-player-step]');
    if (step) show(at + Number(step.dataset.playerStep));
  };
  const key = (e: KeyboardEvent) => {
    if (!dlg.open) return;
    const fwd = document.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') show(at + (e.key === fwd ? 1 : -1));
  };
  const closed = () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    list[at]?.focus();
  };
  document.addEventListener('click', click);
  document.addEventListener('keydown', key);
  dlg.addEventListener('close', closed);
  return () => {
    if (dlg.open) dlg.close();
    document.removeEventListener('click', click);
    document.removeEventListener('keydown', key);
    dlg.removeEventListener('close', closed);
  };
}

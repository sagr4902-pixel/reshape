/**
 * "How long can you hang?" — the clip runs and the clock counts only while the
 * visitor holds the button. Keyboard and switch users press once to start and
 * once to stop. The time stays on the page; it is sent nowhere.
 */
export function hold(): () => void {
  const box = document.querySelector<HTMLElement>('[data-hold]');
  if (!box) return () => {};
  const btn = box.querySelector<HTMLButtonElement>('[data-hold-btn]')!;
  const clock = box.querySelector<HTMLElement>('[data-hold-clock]')!;
  const say = box.querySelector<HTMLElement>('[data-hold-say]')!;
  const share = box.querySelector<HTMLAnchorElement>('[data-hold-share]')!;
  const video = box.querySelector('video')!;
  const words = JSON.parse(box.dataset.words!) as { hold: string; go: string; again: string; done: string; share: string; lines: [number, string][] };
  let from = 0;
  let raf = 0;
  const show = (ms: number) => (clock.textContent = `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${Math.floor(ms / 100) % 10}`);
  const tick = () => {
    show(performance.now() - from);
    raf = requestAnimationFrame(tick);
  };
  const start = () => {
    if (from) return;
    from = performance.now();
    box.dataset.state = 'on';
    btn.setAttribute('aria-pressed', 'true');
    btn.firstElementChild!.textContent = words.go;
    say.textContent = '';
    share.hidden = true;
    video.play().catch(() => {});
    tick();
  };
  const stop = () => {
    if (!from) return;
    const ms = performance.now() - from;
    from = 0;
    cancelAnimationFrame(raf);
    video.pause();
    show(ms);
    box.dataset.state = 'done';
    btn.setAttribute('aria-pressed', 'false');
    btn.firstElementChild!.textContent = words.again;
    const s = Math.floor(ms / 1000);
    say.textContent = `${words.done.replace('{s}', String(s))} ${words.lines.filter(([n]) => s >= n).at(-1)![1]}`;
    share.href = `https://wa.me/?text=${encodeURIComponent(`${words.share.replace('{s}', String(s)).replaceAll('\u00a0', ' ')}\n${location.origin}${location.pathname}#hang`)}`;
    share.hidden = s < 3;
  };
  const down = (e: PointerEvent) => {
    if (e.button) return;
    btn.setPointerCapture(e.pointerId);
    start();
  };
  // detail 0: the click came from a keyboard or assistive technology, which cannot hold
  const click = (e: MouseEvent) => e.detail === 0 && (from ? stop() : start());
  const hide = () => document.hidden && stop();
  const menu = (e: Event) => e.preventDefault(); // a long press must not open the phone's menu
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointercancel', stop);
  btn.addEventListener('contextmenu', menu);
  btn.addEventListener('click', click);
  document.addEventListener('visibilitychange', hide);
  return () => {
    stop();
    btn.removeEventListener('pointerdown', down);
    btn.removeEventListener('pointerup', stop);
    btn.removeEventListener('pointercancel', stop);
    btn.removeEventListener('contextmenu', menu);
    btn.removeEventListener('click', click);
    document.removeEventListener('visibilitychange', hide);
  };
}

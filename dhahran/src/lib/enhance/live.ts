/**
 * Silent loops. They run only while they are on screen, one button stops them
 * all, and they stay still for visitors who prefer less motion or save data.
 */
export function live(calm: boolean): () => void {
  const vids = Array.from(document.querySelectorAll<HTMLVideoElement>('video[data-live]'));
  const btn = document.querySelector<HTMLButtonElement>('[data-live-toggle]');
  if (!vids.length || calm || !('IntersectionObserver' in window)) return () => {};
  const seen = new Set<Element>();
  let on = true;
  const sync = () =>
    vids.forEach((v) => {
      if (on && seen.has(v) && !document.hidden) v.play().catch(() => {}); // the still picture remains if the browser refuses
      else v.pause();
    });
  const io = new IntersectionObserver(
    (es) => {
      es.forEach((e) => seen[e.isIntersecting ? 'add' : 'delete'](e.target));
      sync();
    },
    { threshold: 0.2 },
  );
  vids.forEach((v) => io.observe(v));
  const press = () => {
    on = !on;
    btn!.lastElementChild!.textContent = (on ? btn!.dataset.stop : btn!.dataset.go) ?? '';
    btn!.toggleAttribute('data-off', !on);
    sync();
  };
  if (btn) btn.hidden = false;
  btn?.addEventListener('click', press);
  document.addEventListener('visibilitychange', sync);
  return () => {
    io.disconnect();
    btn?.removeEventListener('click', press);
    document.removeEventListener('visibilitychange', sync);
  };
}

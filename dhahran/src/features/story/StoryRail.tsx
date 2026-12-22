'use client';

import { useEffect, useState } from 'react';

/**
 * Where you are in the story: a numbered rail on the side (desktop) and a thin
 * bar at the top (phones). Clicking a step jumps to that scene. While the story
 * page is open, scrolling settles gently on each scene.
 */
export function StoryRail({ steps, label, of }: { steps: { id: string; label: string }[]; label: string; of: string }) {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('story-snap');
    const els = steps.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    els.forEach((e) => io.observe(e));
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const max = root.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      root.classList.remove('story-snap');
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [steps]);

  const two = (n: number) => String(n).padStart(2, '0');
  return (
    <>
      <div className="story-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
      <nav className="story-rail" data-hidden={active === 0} aria-label={label} data-testid="story-rail">
        <ol>
          {steps.map((s, i) => (
            <li key={s.id} aria-current={i === active ? 'step' : undefined}>
              <a href={`#${s.id}`} className="story-rail-link">
                <span className="story-rail-dot" aria-hidden="true" />
                <span className="story-rail-label">
                  <span className="ltr">{two(i + 1)}</span> {s.label}
                </span>
              </a>
            </li>
          ))}
        </ol>
        <p className="story-rail-count ltr" aria-live="off">
          {two(active + 1)} <span>/ {two(steps.length)}</span>
          <span className="sr-only">
            {' '}
            {of}
          </span>
        </p>
      </nav>
    </>
  );
}

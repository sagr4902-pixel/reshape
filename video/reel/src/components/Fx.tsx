import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { C, clamp, W, H } from "../theme";

/** Animated film grain: SVG turbulence re-seeded every frame. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.11 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity, pointerEvents: "none" }}>
      <svg width={W} height={H}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame * 7 + 3} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.62 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 85% 70% at 50% 46%, rgba(0,0,0,0) 45%, rgba(8,8,10,${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

/** Shared film grade so stills, generated clips and renders sit in one look. */
export const Grade: React.FC<{ children: React.ReactNode; warm?: number }> = ({ children, warm = 0.2 }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: "contrast(1.1) saturate(0.92) brightness(0.97)" }}>{children}</AbsoluteFill>
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, rgba(236,87,46,${warm * 0.55}) 0%, rgba(17,17,19,0) 45%, rgba(20,28,36,${warm}) 100%)`,
        mixBlendMode: "soft-light",
      }}
    />
  </AbsoluteFill>
);

/** One-frame-ish white/orange flash used on hard beats. */
export const Flash: React.FC<{ at: number; color?: string; len?: number; peak?: number }> = ({
  at,
  color = "#fff",
  len = 7,
  peak = 0.55,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: color,
        mixBlendMode: "screen",
        pointerEvents: "none",
        opacity: interpolate(frame, [at - 1, at, at + len], [0, peak, 0], clamp),
      }}
    />
  );
};

/** Bottom/top darkening so type stays readable over photography. */
export const Scrim: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.55, bottom = 0.8 }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(10,10,12,${top}) 0%, rgba(10,10,12,0) 26%, rgba(10,10,12,0) 52%, rgba(10,10,12,${bottom}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

/**
 * The club's signature chevron band (orange / white / concrete), drawn as SVG.
 * `dir` 1 points right, -1 points left.
 */
export const ChevronBand: React.FC<{
  width: number;
  height: number;
  shift?: number;
  dir?: 1 | -1;
  colors?: string[];
  pitch?: number;
}> = ({ width, height, shift = 0, dir = -1, colors = [C.orange, "#f4efe9", "#8f8a86"], pitch }) => {
  const p = pitch ?? height * 0.42;
  const n = Math.ceil(width / p) + colors.length * 2 + 4;
  const tip = height * 0.5 * dir;
  const off = ((shift % (p * colors.length)) + p * colors.length) % (p * colors.length);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: "block" }}>
      {Array.from({ length: n }).map((_, i) => {
        const x = (i - colors.length - 2) * p + off;
        return (
          <polygon
            key={i}
            fill={colors[i % colors.length]}
            points={`${x},0 ${x + p + 1},0 ${x + p + 1 + tip},${height / 2} ${x + p + 1},${height} ${x},${height} ${x + tip},${height / 2}`}
          />
        );
      })}
    </svg>
  );
};

/** Thin red/white hazard strip used as a divider on the website. */
export const HazardStrip: React.FC<{ width: number; height?: number; shift?: number }> = ({
  width,
  height = 18,
  shift = 0,
}) => (
  <div style={{ width, height, overflow: "hidden" }}>
    <ChevronBand width={width} height={height} shift={shift} dir={-1} colors={[C.orange, "#f7f0e9", C.deep]} pitch={height * 0.9} />
  </div>
);

/**
 * Brand transition: stacked chevron bands race across the frame and clear.
 * progress 0 → frame untouched, 0.5 → fully covered, 1 → cleared.
 */
export const ChevronWipe: React.FC<{ start: number; duration: number; dir?: 1 | -1 }> = ({ start, duration, dir = -1 }) => {
  const frame = useCurrentFrame();
  const rows = 6;
  const rh = H / rows;
  if (frame < start - 1 || frame > start + duration + 1) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: rows }).map((_, r) => {
        const delay = r * 1.2;
        const x = interpolate(frame, [start + delay, start + delay + duration - 7], [-(W * 2.2), W * 1.25], {
          ...clamp,
          easing: Easing.bezier(0.6, 0, 0.3, 1),
        });
        return (
          <div key={r} style={{ position: "absolute", top: r * rh - 1, left: 0, width: W * 2.2, height: rh + 2, translate: `${dir === -1 ? -x - W * 1.2 : x}px 0px` }}>
            <ChevronBand
              width={W * 2.2}
              height={rh + 2}
              dir={dir}
              colors={r % 2 === 0 ? [C.orange, "#f4efe9", C.deep, C.orange] : [C.deep, C.orange, "#f4efe9", C.deep]}
              pitch={rh * 0.62}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Small legal/honesty tag (matches the website's own disclaimer on renders). */
export const ConceptTag: React.FC<{ text?: string; y?: number }> = ({ text = "تصوّر مبدئي للنادي · قبل الافتتاح", y = 1458 }) => (
  <div
    style={{
      position: "absolute",
      top: y,
      right: 90,
      direction: "rtl",
      fontFamily: "'RS Text', sans-serif",
      fontWeight: 400,
      fontSize: 23,
      color: "rgba(247,240,233,0.72)",
      background: "rgba(17,17,19,0.5)",
      padding: "6px 14px",
      borderRadius: 4,
      letterSpacing: 0,
    }}
  >
    {text}
  </div>
);

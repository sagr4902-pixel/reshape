import React from "react";
import { AbsoluteFill, Easing, interpolate, spring } from "remotion";
import TLJ from "./timeline.json";

// Design tokens and motion helpers for the Personal Assistant launch film.
// Every time in this folder is in seconds (timeline.json is the single source of truth,
// also read by scripts/launch/build_audio.py so picture and sound stay locked).

export const FPS = TLJ.fps;
export const END = TLJ.end;
export const B = TLJ.b as Record<string, number>;
export const frames = (t: number) => Math.round(t * FPS);

export const C = {
  bg: "#0D0F14",
  or: "#FF5420",
  white: "#FFFFFF",
  sec: "#BFC3CC",
  red: "#E71C2B",
  ink: "#1C1B1C",
} as const;

export const FONT = {
  display: "Zain, 'IBM Plex Sans Arabic', sans-serif",
  body: "'IBM Plex Sans Arabic', Zain, sans-serif",
  latin: "'Barlow Semi Condensed', 'IBM Plex Sans Arabic', sans-serif",
  ui: "'IBM Plex Sans Arabic', 'Barlow Semi Condensed', sans-serif",
} as const;

export const EASE = {
  out: Easing.bezier(0.22, 1, 0.36, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  cam: Easing.bezier(0.5, 0, 0.12, 1),
  soft: Easing.bezier(0.33, 0, 0.2, 1),
  in: Easing.bezier(0.55, 0, 1, 0.45),
  lin: (x: number) => x,
};

/** 0→1 between a and b (seconds), clamped and eased. */
export const prog = (t: number, a: number, b: number, e: (x: number) => number = EASE.out) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
/** Physically-based settle, started at `at` (seconds). */
export const sp = (t: number, at: number, damping = 16, mass = 0.7, stiffness = 120) =>
  t < at ? 0 : spring({ frame: (t - at) * FPS, fps: FPS, config: { damping, mass, stiffness } });

// ---------------------------------------------------------------- camera
// The phone is placed by a focus point on its screen (fx, fy in app CSS px, status bar included)
// that lands on a frame point (vx, vy) at scale s (frame px per CSS px). Zoom is interpolated in
// log space so a push-in feels uniform; each key eases in with its own curve.
export type CamKey = { t: number; fx: number; fy: number; vx: number; vy: number; s: number; rx?: number; ry?: number; e?: (x: number) => number };
export type Cam = Required<Omit<CamKey, "e" | "t">>;

export const camAt = (keys: CamKey[], t: number): Cam => {
  const full = (k: CamKey): Cam => ({ fx: k.fx, fy: k.fy, vx: k.vx, vy: k.vy, s: k.s, rx: k.rx ?? 0, ry: k.ry ?? 0 });
  if (t <= keys[0].t) return full(keys[0]);
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (t <= b.t) {
      const p = (b.e ?? EASE.cam)((t - a.t) / (b.t - a.t));
      const A = full(a);
      const Bk = full(b);
      return {
        fx: mix(A.fx, Bk.fx, p),
        fy: mix(A.fy, Bk.fy, p),
        vx: mix(A.vx, Bk.vx, p),
        vy: mix(A.vy, Bk.vy, p),
        s: A.s * Math.pow(Bk.s / A.s, p),
        rx: mix(A.rx, Bk.rx, p),
        ry: mix(A.ry, Bk.ry, p),
      };
    }
  }
  return full(keys[keys.length - 1]);
};
/** Frame position of a point on the phone screen (rotation ignored: used where the phone is flat). */
export const toFrame = (cam: Cam, x: number, y: number) => ({ x: cam.vx + cam.s * (x - cam.fx), y: cam.vy + cam.s * (y - cam.fy) });

// ---------------------------------------------------------------- type
type Seg = { t: string; c?: string; latin?: boolean };
/**
 * Kinetic Arabic line: words rise into place with a short blur (reads as motion blur), staggered
 * right-to-left in reading order. `out` sends the whole line up and away.
 */
export const KLine: React.FC<{
  t: number;
  at: number;
  out?: number;
  segs: Seg[];
  size: number;
  top: number;
  color?: string;
  weight?: number;
  font?: string;
  stagger?: number;
  lh?: number;
  rise?: number;
}> = ({ t, at, out = 1e9, segs, size, top, color = C.white, weight = 900, font = FONT.display, stagger = 0.065, lh = 1.18, rise = 0.42 }) => {
  if (t < at - 0.05 || t > out + 0.5) return null;
  const words: { w: string; c?: string; latin?: boolean }[] = [];
  segs.forEach((s) => s.t.split(" ").filter(Boolean).forEach((w) => words.push({ w, c: s.c, latin: s.latin })));
  const o = prog(t, out, out + 0.38, EASE.in);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 60,
        right: 60,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        direction: "rtl",
        columnGap: size * 0.26,
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        lineHeight: lh,
        color,
        opacity: 1 - o,
        transform: `translateY(${-o * 46}px)`,
        filter: o > 0 ? `blur(${o * 9}px)` : undefined,
      }}
    >
      {words.map((x, i) => {
        const p = sp(t, at + i * stagger, 17, 0.8, 140);
        const bl = Math.max(0, 1 - p) * 12;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              color: x.c ?? color,
              opacity: Math.min(1, p * 1.25),
              transform: `translateY(${(1 - p) * size * rise}px)`,
              filter: bl > 0.05 ? `blur(${bl}px)` : undefined,
              ...(x.latin ? { fontFamily: FONT.latin, fontWeight: 700, direction: "ltr", letterSpacing: "0.01em" } : {}),
            }}
          >
            {x.w}
          </span>
        );
      })}
    </div>
  );
};

/** Supporting line (medium weight, secondary colour) that fades up as one piece. */
export const SubLine: React.FC<{ t: number; at: number; out?: number; text: string; top: number; size?: number; color?: string }> = ({
  t,
  at,
  out = 1e9,
  text,
  top,
  size = 42,
  color = C.sec,
}) => {
  if (t < at - 0.05 || t > out + 0.5) return null;
  const p = prog(t, at, at + 0.55);
  const o = prog(t, out, out + 0.35, EASE.in);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 80,
        right: 80,
        textAlign: "center",
        direction: "rtl",
        fontFamily: FONT.body,
        fontWeight: 500,
        fontSize: size,
        lineHeight: 1.45,
        color,
        opacity: p * (1 - o),
        transform: `translateY(${(1 - p) * 22 - o * 30}px)`,
        filter: p < 1 ? `blur(${(1 - p) * 6}px)` : o > 0 ? `blur(${o * 6}px)` : undefined,
      }}
    >
      {text}
    </div>
  );
};

/** 4-point sparkle, the same idea as the assistant's icon in the app. */
export const Sparkle: React.FC<{ size: number; color?: string; style?: React.CSSProperties }> = ({ size, color = "#fff", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", ...style }}>
    <path d="M12 1.5c.5 4.9 2.9 8.9 9.5 10.5-6.6 1.6-9 5.6-9.5 10.5-.5-4.9-2.9-8.9-9.5-10.5C9.1 10.4 11.5 6.4 12 1.5z" fill={color} />
  </svg>
);

/** Brand pill («جديد في RESHAPE»). */
export const Pill: React.FC<{ t: number; at: number; out?: number; top: number }> = ({ t, at, out = 1e9, top }) => {
  if (t < at - 0.05 || t > out + 0.5) return null;
  const p = sp(t, at, 15, 0.7, 150);
  const o = prog(t, out, out + 0.35, EASE.in);
  const shine = prog(t, at + 0.35, at + 1.15, EASE.inOut);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, p * 1.3) * (1 - o), transform: `translateY(${-o * 30}px)` }}>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          gap: 18,
          direction: "rtl",
          padding: "16px 40px 18px",
          borderRadius: 999,
          background: C.or,
          boxShadow: "0 18px 40px -14px rgba(255,84,32,0.65), inset 0 1px 0 rgba(255,255,255,0.28)",
          transform: `scale(${0.82 + 0.18 * p})`,
          filter: p < 0.98 ? `blur(${(1 - p) * 5}px)` : undefined,
        }}
      >
        <span style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 50, color: "#fff", lineHeight: 1 }}>جديد في</span>
        <span style={{ fontFamily: FONT.latin, fontWeight: 700, fontSize: 50, color: "#fff", lineHeight: 1, direction: "ltr", letterSpacing: "0.04em" }}>RESHAPE</span>
        <Sparkle size={34} />
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: 140,
            left: `${mix(-30, 130, shine)}%`,
            background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0) 100%)",
            opacity: shine > 0 && shine < 1 ? 1 : 0,
          }}
        />
      </div>
    </div>
  );
};

/** One of the accumulating detail tags under a headline; active = solid orange, then settles to outline. */
export const Tag: React.FC<{ t: number; at: number; until: number; out: number; text: string }> = ({ t, at, until, out, text }) => {
  const p = t < at ? 0 : sp(t, at, 14, 0.6, 160);
  const settle = prog(t, until, until + 0.35);
  const o = prog(t, out, out + 0.35, EASE.in);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 24px 12px",
        borderRadius: 999,
        fontFamily: FONT.body,
        fontWeight: 600,
        fontSize: 31,
        lineHeight: 1.1,
        whiteSpace: "nowrap",
        color: settle > 0.5 ? "#FFC2AC" : "#fff",
        background: `rgba(255,84,32,${mix(1, 0.13, settle)})`,
        border: `1.5px solid rgba(255,84,32,${mix(1, 0.55, settle)})`,
        boxShadow: settle < 1 ? `0 14px 30px -14px rgba(255,84,32,${0.7 * (1 - settle)})` : undefined,
        opacity: Math.min(1, p * 1.3) * (1 - o),
        transform: `scale(${0.85 + 0.15 * p}) translateY(${-o * 20}px)`,
      }}
    >
      {text}
    </span>
  );
};

// ---------------------------------------------------------------- backdrop
/** Dark technical stage: subtle grid with parallax, controlled orange key light, floor bounce. */
export const Backdrop: React.FC<{ cam: Cam; light: number; keyX: number; keyY: number; floor: number; floorY: number }> = ({
  cam,
  light: k,
  keyX,
  keyY,
  floor,
  floorY,
}) => {
  const px = (cam.vx - 540) * 0.04 - cam.fx * 0.02;
  const py = (cam.vy - 1100) * 0.04 - cam.fy * 0.02;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          backgroundPosition: `${px}px ${py}px`,
          WebkitMaskImage: "radial-gradient(ellipse 80% 62% at 50% 42%, #000 20%, rgba(0,0,0,0.35) 60%, transparent 92%)",
          maskImage: "radial-gradient(ellipse 80% 62% at 50% 42%, #000 20%, rgba(0,0,0,0.35) 60%, transparent 92%)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 78% 46% at ${keyX}% ${keyY}%, rgba(255,84,32,${0.5 * k}) 0%, rgba(232,64,29,${0.2 * k}) 34%, rgba(255,84,32,0) 72%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 30% 16% at ${keyX - 6}% ${keyY - 2}%, rgba(255,150,100,${0.16 * k}) 0%, rgba(255,84,32,0) 100%)`,
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 42% 7% at 50% ${floorY}%, rgba(255,84,32,${0.26 * floor}) 0%, rgba(255,84,32,${0.08 * floor}) 45%, rgba(255,84,32,0) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

import React from "react";
import { Img, staticFile } from "remotion";
import shots from "./shots.json";
import { C, EASE, FONT, mix, prog, sp } from "./kit";

// The device and the real app screens. All units here are the app's CSS px (390 wide); the camera
// scales the whole device. Screens are Playwright captures of reshape-online.com at 3x with the
// site's own fonts (public/launch/v2, see README); nothing in the app UI is redrawn.

export const SB = 47; // status bar above the app viewport
export const SCR = { w: 390, h: 891 } as const;
const BEZ = 11;
const RIM = 4.5;
const RAD = 55;

export const shot = (n: string) => staticFile(`launch/v2/${n}.png`);
export type Rect = { x: number; y: number; w: number; h: number };
export const G = shots as unknown as {
  dash: { card: Rect; chip: Rect; scrollY: number; nav: Rect };
  busy1: { spin: Rect; load: Rect; input: Rect; send: Rect };
  today: { ans: Rect; input: Rect; hl: Record<string, Rect[]> };
  typed: { input: Rect; send: Rect; inputPad: { r: number; l: number; bw: number }; prefix: number[] };
  busy2: { spin: Rect; load: Rect };
  howto: { ans: Rect; chips: (Rect & { t: string })[]; hl: Record<string, Rect[]> };
};

/** Union of the client rects that sit on one visual line (bidi runs come back split). */
export const lines = (rs: Rect[] | undefined): Rect[] => {
  if (!rs) return [];
  const by: Record<string, Rect> = {};
  rs.forEach((r) => {
    const k = String(Math.round(r.y));
    const u = by[k];
    if (!u) by[k] = { ...r };
    else {
      const x0 = Math.min(u.x, r.x);
      const x1 = Math.max(u.x + u.w, r.x + r.w);
      by[k] = { x: x0, y: u.y, w: x1 - x0, h: Math.max(u.h, r.h) };
    }
  });
  return Object.values(by);
};

// ---------------------------------------------------------------- phone
const StatusBar: React.FC<{ dark: number }> = ({ dark }) => {
  const col = `rgb(${Math.round(mix(12, 255, dark))},${Math.round(mix(12, 255, dark))},${Math.round(mix(14, 255, dark))})`;
  // Arabic iOS mirrors the status bar: clock on the right, battery on the left.
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: SCR.w, height: SB, color: col, pointerEvents: "none" }}>
      <div style={{ position: "absolute", right: 38, top: 15, fontFamily: FONT.ui, fontWeight: 600, fontSize: 16.5, letterSpacing: "0.01em", direction: "ltr" }}>9:41</div>
      <div style={{ position: "absolute", left: 30, top: 17, display: "flex", alignItems: "center", gap: 6, direction: "ltr" }}>
        <svg width="26" height="12.5" viewBox="0 0 26 12.5">
          <rect x="0.5" y="0.5" width="22" height="11.5" rx="3.4" fill="none" stroke={col} strokeOpacity="0.4" />
          <rect x="2.2" y="2.2" width="16.5" height="8.1" rx="1.9" fill={col} />
          <path d="M24 4.3v3.9c.8-.3 1.4-1.1 1.4-1.95S24.8 4.6 24 4.3z" fill={col} fillOpacity="0.45" />
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12">
          <path d="M8 2.6c2.2 0 4.2.85 5.7 2.25l1.1-1.15C13 2 10.6 1 8 1S3 2 1.2 3.7l1.1 1.15C3.8 3.45 5.8 2.6 8 2.6z" fill={col} />
          <path d="M8 6c1.3 0 2.5.5 3.4 1.35l1.1-1.15C11.3 5.05 9.7 4.4 8 4.4s-3.3.65-4.5 1.8l1.1 1.15C5.5 6.5 6.7 6 8 6z" fill={col} />
          <path d="M8 9.4c.45 0 .87.17 1.18.46L8 11.1 6.82 9.86c.31-.29.73-.46 1.18-.46z" fill={col} />
        </svg>
        <svg width="18" height="12" viewBox="0 0 18 12">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 4.6} y={8.6 - i * 2.6} width="3.2" height={3.4 + i * 2.6} rx="0.9" fill={col} />
          ))}
        </svg>
      </div>
    </div>
  );
};

/**
 * Realistic handset: titanium band, black bezel, Dynamic Island, side keys, glass reflection and a
 * warm rim light from the key light. `on` fades the display from black (wake).
 */
export const Phone: React.FC<{ on: number; sbDark: number; rim: number; glare: number; sheen?: number; children: React.ReactNode }> = ({ on, sbDark, rim, glare, sheen = -1, children }) => {
  const W = SCR.w + 2 * (BEZ + RIM);
  const H = SCR.h + 2 * (BEZ + RIM);
  const R = RAD + BEZ + RIM;
  const key = (side: "l" | "r", top: number, h: number) => (
    <div
      style={{
        position: "absolute",
        [side === "l" ? "left" : "right"]: -2.6,
        top,
        width: 4,
        height: h,
        borderRadius: 2,
        background: "linear-gradient(90deg, #2a2b2f, #6d7077 45%, #26272b)",
        boxShadow: side === "r" ? `1px 0 0 rgba(255,120,72,${0.5 * rim})` : undefined,
      }}
    />
  );
  return (
    <div style={{ position: "absolute", left: -(BEZ + RIM), top: -(BEZ + RIM), width: W, height: H }}>
      {key("l", 168, 34)}
      {key("l", 232, 62)}
      {key("l", 306, 62)}
      {key("r", 262, 96)}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: R,
          background: "linear-gradient(158deg, #7a7d84 0%, #34363b 9%, #17181b 34%, #1b1c20 62%, #393b40 88%, #8a8d94 100%)",
          boxShadow:
            "0 70px 120px -30px rgba(0,0,0,0.9), 0 30px 60px -20px rgba(0,0,0,0.75), inset 0 0 0 0.75px rgba(255,255,255,0.22), inset 0 0 0 2px rgba(0,0,0,0.55)",
        }}
      />
      <div style={{ position: "absolute", inset: RIM, borderRadius: R - RIM, background: "#040405", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.05)" }} />
      <div style={{ position: "absolute", left: BEZ + RIM, top: BEZ + RIM, width: SCR.w, height: SCR.h, borderRadius: RAD, overflow: "hidden", background: "#020203" }}>
        <div style={{ position: "absolute", inset: 0, opacity: on }}>
          {children}
          <StatusBar dark={sbDark} />
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: `linear-gradient(116deg, rgba(255,255,255,${0.13 * glare}) 0%, rgba(255,255,255,${0.045 * glare}) 24%, rgba(255,255,255,0) 40%)`,
          }}
        />
        {sheen > -0.3 && sheen < 1.3 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              mixBlendMode: "screen",
              background: `linear-gradient(118deg, rgba(255,170,130,0) ${sheen * 140 - 40}%, rgba(255,190,150,0.16) ${sheen * 140 - 22}%, rgba(255,226,205,0.30) ${sheen * 140 - 18}%, rgba(255,170,130,0.10) ${sheen * 140 - 12}%, rgba(255,170,130,0) ${sheen * 140}%)`,
            }}
          />
        ) : null}
      </div>
      <div style={{ position: "absolute", left: BEZ + RIM + SCR.w / 2 - 61, top: BEZ + RIM + 11, width: 122, height: 35, borderRadius: 18, background: "#000" }}>
        <div style={{ position: "absolute", right: 19, top: 11.5, width: 12, height: 12, borderRadius: 6, background: "radial-gradient(circle at 35% 35%, #2b3447 0%, #0b0d12 60%)" }} />
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: R,
          pointerEvents: "none",
          boxShadow: `inset -2.4px 2px 0 rgba(255,126,80,${0.75 * rim}), inset 1.2px 0 0 rgba(255,255,255,0.10), 0 0 34px -4px rgba(255,84,32,${0.22 * rim})`,
        }}
      />
    </div>
  );
};

// ---------------------------------------------------------------- screens
/**
 * Training dashboard built from layers so it can scroll like the real page: the content strip
 * (header and tab bar hidden), the sticky header in both states, and the tab bar, each with the
 * site's own glass background (backdrop blur) recreated here.
 */
export const DashScreen: React.FC<{ scroll: number; scrolled: number }> = ({ scroll, scrolled }) => (
  <div style={{ position: "absolute", left: 0, top: SB, width: SCR.w, height: 844, overflow: "hidden", background: "rgb(243,242,240)" }}>
    <Img src={shot("dash_strip")} style={{ position: "absolute", left: 0, top: -scroll, width: SCR.w, height: 897 }} />
    <div style={{ position: "absolute", left: 0, top: 0, width: SCR.w, height: 67 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: scrolled,
          background: "rgba(243,242,240,0.72)",
          backdropFilter: "blur(22px) saturate(1.4)",
          WebkitBackdropFilter: "blur(22px) saturate(1.4)",
          borderBottom: "1px solid rgba(28,27,28,0.09)",
          boxShadow: "0 10px 30px -18px rgba(0,0,0,0.6)",
        }}
      />
      <Img src={shot("head_top")} style={{ position: "absolute", inset: 0, width: SCR.w, height: 67, opacity: 1 - scrolled }} />
      <Img src={shot("head_scrolled")} style={{ position: "absolute", inset: 0, width: SCR.w, height: 67, opacity: scrolled }} />
    </div>
    <div style={{ position: "absolute", left: 0, top: 766, width: SCR.w, height: 78 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(243,242,240,0.9)",
          backdropFilter: "blur(24px) saturate(1.5)",
          WebkitBackdropFilter: "blur(24px) saturate(1.5)",
          borderTop: "1px solid rgba(20,18,16,0.08)",
        }}
      />
      <Img src={shot("nav")} style={{ position: "absolute", inset: 0, width: SCR.w, height: 78 }} />
    </div>
  </div>
);

/** Status-bar background: the page's own top row continued upward (dark hero, glass header, light page). */
export const SbBg: React.FC<{ name: string; opacity?: number }> = ({ name, opacity = 1 }) => (
  <Img src={shot(name)} style={{ position: "absolute", left: 0, top: 0, width: SCR.w, height: SB, opacity }} />
);

/** A full assistant-screen capture (header and tab bar included). */
export const AskShot: React.FC<{ name: string; opacity?: number; dy?: number }> = ({ name, opacity = 1, dy = 0 }) =>
  opacity <= 0 ? null : (
    <Img src={shot(name)} style={{ position: "absolute", left: 0, top: SB + dy, width: SCR.w, height: 844, opacity }} />
  );

/** The app's loading spinner (hidden in the capture, redrawn with its computed style so it turns). */
export const Spinner: React.FC<{ r: Rect; t: number }> = ({ r, t }) => (
  <div
    style={{
      position: "absolute",
      left: r.x,
      top: r.y + SB,
      width: r.w,
      height: r.h,
      boxSizing: "border-box",
      borderRadius: "50%",
      border: "2px solid rgb(231,227,223)",
      borderTopColor: "rgb(214,58,18)",
      transform: `rotate(${(t / 0.8) * 360}deg)`,
    }}
  />
);

/** Finger: a soft disc that lands, presses and leaves a ripple. `at` = moment of the press. */
export const Touch: React.FC<{ x: number; y: number; t: number; at: number }> = ({ x, y, t, at }) => {
  const a = at - 0.22;
  if (t < a || t > at + 0.6) return null;
  const inP = prog(t, a, at, EASE.out);
  const press = t < at ? 1 - 0.15 * prog(t, at - 0.08, at) : 0.85 + 0.15 * prog(t, at, at + 0.12);
  const fade = prog(t, at + 0.12, at + 0.42);
  const rip = prog(t, at, at + 0.5, EASE.out);
  return (
    <div style={{ position: "absolute", left: x, top: y + SB, width: 0, height: 0, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: -26,
          top: -26,
          width: 52,
          height: 52,
          borderRadius: 26,
          border: "2px solid rgba(255,255,255,0.95)",
          transform: `scale(${1 + rip * 1.1})`,
          opacity: t >= at ? (1 - rip) * 0.8 : 0,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -22,
          top: -22,
          width: 44,
          height: 44,
          borderRadius: 22,
          background: "rgba(28,28,30,0.28)",
          border: "2px solid rgba(255,255,255,0.92)",
          boxShadow: "0 6px 16px rgba(0,0,0,0.28)",
          transform: `scale(${(0.6 + 0.4 * inP) * press})`,
          opacity: inP * (1 - fade),
        }}
      />
    </div>
  );
};

/**
 * Highlighter over real text: a peach band multiplied onto the capture (text stays crisp and dark),
 * swept in right-to-left like reading. `dim` softens it once the next detail takes over.
 */
export const Marker: React.FC<{ rs: Rect[]; t: number; at: number; dim?: number; out?: number }> = ({ rs, t, at, dim = 1e9, out = 1e9 }) => {
  if (t < at) return null;
  const o = 1 - prog(t, out, out + 0.3);
  if (o <= 0) return null;
  const d = mix(1, 0.42, prog(t, dim, dim + 0.35));
  return (
    <>
      {lines(rs).map((r, i) => {
        const p = prog(t, at + i * 0.07, at + i * 0.07 + 0.32, EASE.out);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: r.x - 3,
              top: r.y + SB + 1.5,
              width: r.w + 6,
              height: r.h - 2,
              borderRadius: 5,
              background: "#FFB79C",
              mixBlendMode: "multiply",
              transformOrigin: "100% 50%",
              transform: `scaleX(${p})`,
              opacity: d * o,
            }}
          />
        );
      })}
    </>
  );
};

/** Focus ring around a UI element (rounded), drawn on with two strokes meeting at the bottom. */
export const Ring: React.FC<{ r: Rect; t: number; at: number; out?: number; pad?: number; rad?: number; glow?: number; width?: number }> = ({
  r,
  t,
  at,
  out = 1e9,
  pad = 6,
  rad = 18,
  glow = 1,
  width = 2.4,
}) => {
  if (t < at) return null;
  const p = prog(t, at, at + 0.75, EASE.inOut);
  const o = 1 - prog(t, out, out + 0.3);
  if (o <= 0) return null;
  const x = r.x - pad;
  const y = r.y + SB - pad;
  const w = r.w + 2 * pad;
  const h = r.h + 2 * pad;
  const R2 = Math.min(rad, h / 2);
  // two half outlines from top-centre to bottom-centre (right side, then left side)
  const right = `M ${x + w / 2} ${y} H ${x + w - R2} A ${R2} ${R2} 0 0 1 ${x + w} ${y + R2} V ${y + h - R2} A ${R2} ${R2} 0 0 1 ${x + w - R2} ${y + h} H ${x + w / 2}`;
  const left = `M ${x + w / 2} ${y} H ${x + R2} A ${R2} ${R2} 0 0 0 ${x} ${y + R2} V ${y + h - R2} A ${R2} ${R2} 0 0 0 ${x + R2} ${y + h} H ${x + w / 2}`;
  const pulse = glow * (0.35 + 0.25 * Math.sin(Math.max(0, t - at - 0.75) * 3.2));
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: SCR.w, height: SCR.h, overflow: "visible", pointerEvents: "none", opacity: o }}>
      {[right, left].map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke={C.or} strokeWidth={width * 3.2} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} opacity={pulse} style={{ filter: "blur(5px)" }} />
          <path d={d} fill="none" stroke={C.or} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
        </g>
      ))}
    </svg>
  );
};

/** Soft dimming of everything but one rectangle (controlled light on the feature). */
export const Spot: React.FC<{ r: Rect; a: number; pad?: number; rad?: number }> = ({ r, a, pad = 10, rad = 22 }) =>
  a <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: r.x - pad,
        top: r.y + SB - pad,
        width: r.w + 2 * pad,
        height: r.h + 2 * pad,
        borderRadius: rad,
        boxShadow: `0 0 46px 1400px rgba(6,7,10,${a})`,
        pointerEvents: "none",
      }}
    />
  );

/**
 * Text inside the assistant's input, drawn live with the site's own font and metrics so Arabic letters
 * join exactly as they do while someone types (a crop of the final text would show the wrong forms).
 * Calibrated against the capture ask_focus_typed (scripts/launch/calibrate_input.py).
 */
export const INPUT_TEXT = { right: 344, top: 320.48 };
export const InputText: React.FC<{ text: string; caret?: boolean }> = ({ text, caret = false }) => (
  <div
    style={{
      position: "absolute",
      right: SCR.w - INPUT_TEXT.right,
      top: SB + INPUT_TEXT.top,
      height: 22,
      lineHeight: "22px",
      whiteSpace: "pre",
      direction: "rtl",
      fontFamily: "'IBM Plex Sans Arabic'",
      fontWeight: 400,
      fontSize: 15,
      color: "rgb(28,27,28)",
    }}
  >
    {text}
    {/* caret at the insertion point (end of the text, i.e. its left edge in RTL) */}
    <span style={{ display: "inline-block", width: 1.7, height: 21, marginInlineStart: 0.6, verticalAlign: "top", marginTop: 0.5, borderRadius: 1, background: "rgb(28,27,28)", opacity: caret ? 1 : 0 }} />
  </div>
);

/** Gentle 4-frame cross-dissolve helper for UI state changes. */
export const xf = (t: number, at: number, len = 4 / 60) => prog(t, at, at + len, EASE.lin);
export { sp };

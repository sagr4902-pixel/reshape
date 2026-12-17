import React from "react";
import { Img, staticFile } from "remotion";

const TILE = 780; // css px per captured tile
const TILES = 13;
const VW = 390;
const VH = 844;
const STATUS = 50;
const HEADER = 65;

/**
 * The real website (captured from the Next.js build at 390×844 @3x) inside a phone body.
 * `scrollY` is in CSS pixels of the page; `s` is device px per CSS px.
 */
export const SiteScreen: React.FC<{ scrollY: number; s: number; blur?: number }> = ({ scrollY, s, blur = 0 }) => {
  const pageH = VH - STATUS - HEADER;
  return (
    <div style={{ width: VW * s, height: VH * s, position: "relative", overflow: "hidden", background: "#292929" }}>
      <div style={{ position: "absolute", top: (STATUS + HEADER) * s, left: 0, width: VW * s, height: pageH * s, overflow: "hidden" }}>
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <filter id="vblur" x="0" y="-10%" width="100%" height="120%">
            <feGaussianBlur stdDeviation={`0 ${blur}`} />
          </filter>
        </svg>
        <div style={{ filter: blur > 0.3 ? "url(#vblur)" : undefined, position: "absolute", inset: 0 }}>
          {Array.from({ length: TILES }).map((_, i) => {
            const top = (i * TILE - scrollY) * s;
            if (top > pageH * s + 50 || top + TILE * s < -50) return null;
            return <Img key={i} src={staticFile(`site/t${String(i).padStart(2, "0")}.jpg`)} style={{ position: "absolute", top, left: 0, width: VW * s, height: TILE * s }} />;
          })}
        </div>
      </div>
      {/* sticky site header */}
      <Img src={staticFile("site/hdr.png")} style={{ position: "absolute", top: STATUS * s, left: 0, width: VW * s, height: HEADER * s }} />
      {/* status bar */}
      <div style={{ position: "absolute", top: 0, left: 0, width: VW * s, height: STATUS * s, background: "#292929", display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${6 * s}px ${30 * s}px 0`, boxSizing: "border-box", fontFamily: "'RS Condensed', sans-serif", fontWeight: 600, color: "#f7f0e9", fontSize: 16 * s, direction: "ltr" }}>
        <span>9:41</span>
        <span style={{ display: "flex", gap: 5 * s, alignItems: "center" }}>
          <span style={{ display: "flex", gap: 1.6 * s, alignItems: "flex-end" }}>
            {[5, 7, 9, 11].map((h) => (
              <i key={h} style={{ width: 3 * s, height: h * s, background: "#f7f0e9", borderRadius: s, display: "block" }} />
            ))}
          </span>
          <span style={{ width: 25 * s, height: 12 * s, border: `${1.2 * s}px solid rgba(247,240,233,.6)`, borderRadius: 4 * s, boxSizing: "border-box", padding: 1.4 * s, display: "block" }}>
            <i style={{ display: "block", width: "78%", height: "100%", background: "#f7f0e9", borderRadius: 2 * s }} />
          </span>
        </span>
      </div>
      {/* dynamic island */}
      <div style={{ position: "absolute", top: 11 * s, left: (VW / 2 - 60) * s, width: 120 * s, height: 33 * s, borderRadius: 20 * s, background: "#050505" }} />
    </div>
  );
};

export const PHONE = { VW, VH, bezel: 11 };

/** Phone body around the site screen with a moving glass glare. */
export const Phone: React.FC<{ scrollY: number; s: number; glare: number; blur?: number; frameOpacity?: number }> = ({ scrollY, s, glare, blur, frameOpacity = 1 }) => {
  const b = PHONE.bezel * s;
  const r = 58 * s;
  return (
    <div style={{ position: "relative", width: VW * s + b * 2, height: VH * s + b * 2 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: r + b,
          background: "linear-gradient(135deg,#6b6660 0%,#1c1b1b 18%,#3d3a37 50%,#141414 82%,#77716a 100%)",
          boxShadow: "0 90px 160px rgba(0,0,0,.75), 0 0 0 2px rgba(255,255,255,.06) inset, 0 0 120px rgba(236,87,46,.16)",
          opacity: frameOpacity,
        }}
      />
      <div style={{ position: "absolute", top: b, left: b, borderRadius: r * frameOpacity, overflow: "hidden", boxShadow: frameOpacity > 0.5 ? "0 0 0 3px #050505" : undefined }}>
        <SiteScreen scrollY={scrollY} s={s} blur={blur} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(115deg, rgba(255,255,255,0) ${glare - 22}%, rgba(255,255,255,.16) ${glare}%, rgba(255,255,255,0) ${glare + 22}%)`,
            opacity: frameOpacity,
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

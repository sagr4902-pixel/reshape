import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { C, FONT, clamp } from "../theme";

const OUT = Easing.bezier(0.16, 1, 0.3, 1);

/** A line of type that rises out of a mask. Padding keeps Arabic marks (shadda, tanween) unclipped. */
export const MaskLine: React.FC<{
  at: number;
  out?: number;
  dur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ at, out, dur = 14, children, style }) => {
  const frame = useCurrentFrame();
  const o = out ?? 1e9;
  return (
    <div style={{ overflow: "hidden", padding: "0.3em 0.12em 0.22em", margin: "-0.3em -0.12em -0.22em" }}>
      <div
        style={{
          ...style,
          translate: `0px ${interpolate(frame, [at, at + dur, o, o + 9], [118, 0, 0, -118], { ...clamp, easing: OUT })}%`,
          opacity: interpolate(frame, [at, at + 3, o + 5, o + 9], [0, 1, 1, 0], clamp),
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Latin micro-label in the site's condensed face. */
export const Label: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({
  children,
  color = C.orange,
  size = 30,
  style,
}) => (
  <div style={{ fontFamily: FONT.latin, fontWeight: 600, fontSize: size, letterSpacing: "0.26em", color, direction: "ltr", textTransform: "uppercase", ...style }}>
    {children}
  </div>
);

/** Giant single word that slams in on a beat, with an index + Latin tag. */
export const BeatWord: React.FC<{
  at: number;
  out: number;
  word: string;
  en: string;
  idx: string;
  top: number;
  align?: "right" | "left";
  size?: number;
}> = ({ at, out, word, en, idx, top, align = "right", size = 330 }) => {
  const frame = useCurrentFrame();
  if (frame < at - 1 || frame > out + 1) return null;
  const inP = interpolate(frame, [at, at + 7], [0, 1], { ...clamp, easing: OUT });
  const fade = interpolate(frame, [out - 4, out], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top, left: 80, right: 80, textAlign: align, direction: "rtl", opacity: fade }}>
      <div style={{ display: "flex", flexDirection: "row-reverse", justifyContent: align === "right" ? "flex-end" : "flex-start", alignItems: "center", gap: 18, direction: "ltr", opacity: inP, translate: `${(1 - inP) * (align === "right" ? 60 : -60)}px 0px` }}>
        <Label size={34} color={C.paper}>{en}</Label>
        <div style={{ width: 70 * inP, height: 4, background: C.orange }} />
        <Label size={34}>{idx}</Label>
      </div>
      <div
        style={{
          fontFamily: FONT.display,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.05,
          color: C.paper,
          scale: String(interpolate(inP, [0, 1], [1.55, 1])),
          transformOrigin: align === "right" ? "85% 60%" : "15% 60%",
          filter: `blur(${(1 - inP) * 22}px)`,
          opacity: interpolate(frame, [at, at + 3], [0, 1], clamp),
          textShadow: "0 10px 60px rgba(0,0,0,0.55)",
          marginTop: -20,
        }}
      >
        {word}
      </div>
      <div style={{ height: 10, width: interpolate(frame, [at + 3, at + 14], [0, 300], { ...clamp, easing: OUT }), background: C.orange, marginTop: -8, marginRight: align === "right" ? 6 : "auto", marginLeft: align === "left" ? 6 : "auto" }} />
    </div>
  );
};

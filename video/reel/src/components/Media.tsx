import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { clamp } from "../theme";

type Move = { from: number; to: number; scale: [number, number]; x?: [number, number]; y?: [number, number]; ease?: "out" | "lin" | "inout" };

const useMove = (m: Move) => {
  const frame = useCurrentFrame();
  const easing = m.ease === "lin" ? Easing.linear : m.ease === "inout" ? Easing.bezier(0.65, 0, 0.35, 1) : Easing.bezier(0.16, 1, 0.3, 1);
  const o = { ...clamp, easing };
  return {
    scale: String(interpolate(frame, [m.from, m.to], m.scale, o)),
    translate: `${interpolate(frame, [m.from, m.to], m.x ?? [0, 0], o)}px ${interpolate(frame, [m.from, m.to], m.y ?? [0, 0], o)}px`,
  };
};

/** Full-bleed vertical clip with a camera move on top. */
export const Clip: React.FC<{ src: string; move: Move; startFrom?: number; rate?: number; origin?: string }> = ({ src, move, startFrom = 0, rate = 1, origin = "50% 50%" }) => {
  const mv = useMove(move);
  return (
    <AbsoluteFill style={{ ...mv, transformOrigin: origin }}>
      <OffthreadVideo src={staticFile(src)} trimBefore={startFrom} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

/**
 * A landscape photo shown in the vertical frame: it is scaled to full height and the
 * camera travels across it (focusX 0..1 is the horizontal point kept in the centre).
 */
export const PanPhoto: React.FC<{ src: string; move: Move; focus: [number, number]; aspect?: number; fy?: number }> = ({ src, move, focus, aspect = 16 / 9, fy = 0.5 }) => {
  const frame = useCurrentFrame();
  const mv = useMove(move);
  const w = 1920 * aspect;
  const f = interpolate(frame, [move.from, move.to], focus, { ...clamp, easing: Easing.bezier(0.3, 0, 0.3, 1) });
  const left = Math.min(0, Math.max(1080 - w, 540 - f * w));
  return (
    <AbsoluteFill style={{ ...mv, transformOrigin: `50% ${fy * 100}%` }}>
      <Img src={staticFile(src)} style={{ position: "absolute", top: 0, left, width: w, height: 1920, maxWidth: "none" }} />
    </AbsoluteFill>
  );
};

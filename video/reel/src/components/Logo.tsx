import React from "react";
import paths from "../logoPaths.json";
import { C } from "../theme";

export const LOGO_RATIO = paths.h / paths.w;

/** RESHAPE logo, vector-traced from the brand's own logo file. */
export const Logo: React.FC<{ width: number; color?: string; part?: "all" | "mark" | "word"; style?: React.CSSProperties }> = ({
  width,
  color = C.red,
  part = "all",
  style,
}) => (
  <svg width={width} height={width * LOGO_RATIO} viewBox={`0 0 ${paths.w} ${paths.h}`} style={{ display: "block", overflow: "visible", ...style }}>
    {part !== "word" && <path d={paths.mark} fill={color} fillRule="evenodd" />}
    {part !== "mark" && <path d={paths.word} fill={color} fillRule="evenodd" />}
  </svg>
);

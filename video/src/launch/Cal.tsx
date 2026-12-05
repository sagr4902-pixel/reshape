import React from "react";
import { AbsoluteFill } from "remotion";
import { loadBrandFonts } from "../lib/fonts";
import { AskShot, InputText } from "./device";

loadBrandFonts();
// Calibration only: the empty focused input + live text at the capture's 3x scale, to diff against
// public/launch/v2/ask_focus_typed.png (scripts/launch/calibrate_input.py). Not part of the film.
export const LaunchCal: React.FC<{ text: string }> = ({ text }) => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <div style={{ position: "absolute", left: 0, top: -47 * 3, width: 390, height: 891, transform: "scale(3)", transformOrigin: "0 0" }}>
      <AskShot name="ask_focus_empty" />
      <InputText text={text} />
    </div>
  </AbsoluteFill>
);

import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { C, FONT, clamp } from "../theme";
import { Clip } from "../components/Media";
import { Grade, Scrim } from "../components/Fx";
import { MaskLine } from "../components/Type";

/** 00:00–00:02 — through the curtain. The question lands with the first hit. */
export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.deep }}>
      <Grade warm={0.28}>
        <Clip src="clips/curtain.mp4" move={{ from: 0, to: 66, scale: [1.22, 1.04], ease: "out" }} origin="50% 40%" />
      </Grade>
      <Scrim top={0.35} bottom={0.9} />
      {/* opening iris: black bars snap open on the first hit */}
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(frame, [0, 5], [0.9, 0], clamp) }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 880, direction: "rtl", textAlign: "right", fontFamily: FONT.display, fontWeight: 800, color: C.paper, lineHeight: 1.08, textShadow: "0 8px 50px rgba(0,0,0,.6)" }}>
        <MaskLine at={7} out={52} dur={12} style={{ fontSize: 178 }}>وش حدود</MaskLine>
        <MaskLine at={13} out={54} dur={12} style={{ fontSize: 236, color: C.orange, marginTop: -30 }}>قوّتك؟</MaskLine>
      </div>
      <div
        style={{
          position: "absolute",
          right: 86,
          top: 856,
          height: 8,
          background: C.orange,
          width: interpolate(frame, [5, 20, 50, 56], [0, 150, 150, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
        }}
      />
    </AbsoluteFill>
  );
};

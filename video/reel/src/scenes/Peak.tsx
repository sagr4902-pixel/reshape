import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, interpolate } from "remotion";
import { C, FONT, clamp } from "../theme";
import { Clip } from "../components/Media";
import { ConceptTag, Flash, Grade, Scrim } from "../components/Fx";
import { MaskLine } from "../components/Type";

const Line: React.FC<{ at: number; out: number; a: string; b: string }> = ({ at, out, a, b }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top: 1085, direction: "rtl", textAlign: "right", fontFamily: FONT.display, fontWeight: 800, lineHeight: 1.1, textShadow: "0 8px 50px rgba(0,0,0,.65)" }}>
    <MaskLine at={at} out={out} dur={12} style={{ fontSize: 168, color: C.paper }}>{a}</MaskLine>
    <MaskLine at={at + 5} out={out + 2} dur={12} style={{ fontSize: 208, color: C.orange, marginTop: -30 }}>{b}</MaskLine>
  </div>
);

/** 00:14–00:20 — the people. Coaching, effort, and the circle after the session. */
export const Peak: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.deep }}>
      <Sequence durationInFrames={60}>
        <Grade warm={0.2}>
          <Clip src="clips/coach.mp4" move={{ from: 0, to: 60, scale: [1.02, 1.14], ease: "lin" }} origin="50% 38%" />
        </Grade>
      </Sequence>
      <Sequence from={60} durationInFrames={45}>
        <Grade warm={0.2}>
          <Clip src="clips/pushup.mp4" move={{ from: 0, to: 45, scale: [1.16, 1.03], x: [-30, 20], ease: "lin" }} origin="45% 60%" />
        </Grade>
      </Sequence>
      <Sequence from={105} durationInFrames={45}>
        <Grade warm={0.24}>
          <Clip src="clips/circle.mp4" move={{ from: 0, to: 45, scale: [1.03, 1.13], ease: "lin" }} origin="55% 38%" />
        </Grade>
      </Sequence>
      <Sequence from={150} durationInFrames={30}>
        <Grade warm={0.24}>
          <Clip src="clips/smile.mp4" move={{ from: 0, to: 30, scale: [1.04, 1.2], ease: "inout" }} origin="52% 30%" />
        </Grade>
      </Sequence>
      <Scrim top={0.4} bottom={0.9} />
      <Line at={8} out={96} a="تتمرّن" b="معهم" />
      <Line at={108} out={170} a="وتتقدّم" b="معهم" />
      <Flash at={0} color={C.orange} peak={0.85} len={9} />
      <Flash at={60} peak={0.35} />
      <Flash at={105} peak={0.4} />
      <Flash at={150} peak={0.35} />
      {/* ramp to white-hot before the final hit */}
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: interpolate(frame, [172, 180], [0, 0.9], clamp), mixBlendMode: "screen" }} />
      <ConceptTag />
    </AbsoluteFill>
  );
};

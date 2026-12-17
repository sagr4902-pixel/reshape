import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { C } from "../theme";
import { Clip, PanPhoto } from "../components/Media";
import { ConceptTag, Flash, Grade, Scrim } from "../components/Fx";
import { BeatWord } from "../components/Type";

/** 00:04–00:09 — the drop. Three words, three movements, cut on the kick. */
export const Energy: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.deep }}>
      <Sequence durationInFrames={45}>
        <Grade warm={0.3}>
          <Clip src="clips/sprint.mp4" move={{ from: 0, to: 45, scale: [1.18, 1.02], ease: "out" }} origin="45% 45%" />
        </Grade>
      </Sequence>
      <Sequence from={45} durationInFrames={45}>
        <Grade warm={0.18}>
          <Clip src="clips/pullup.mp4" move={{ from: 0, to: 45, scale: [1.04, 1.16], y: [30, -20], ease: "lin" }} origin="55% 30%" />
        </Grade>
      </Sequence>
      <Sequence from={90} durationInFrames={30}>
        <Grade warm={0.22}>
          <Clip src="clips/muscleup.mp4" move={{ from: 0, to: 30, scale: [1.2, 1.05], ease: "out" }} origin="50% 35%" />
        </Grade>
      </Sequence>
      {/* two-hit stutter into the website section */}
      <Sequence from={120} durationInFrames={15}>
        <Grade warm={0.25}>
          <PanPhoto src="photos/p07.jpg" focus={[0.8, 0.8]} move={{ from: 0, to: 15, scale: [1.1, 1.2], ease: "lin" }} />
        </Grade>
      </Sequence>
      <Sequence from={135} durationInFrames={15}>
        <Grade warm={0.25}>
          <PanPhoto src="photos/p13.jpg" focus={[0.5, 0.5]} move={{ from: 0, to: 15, scale: [1.22, 1.36], ease: "lin" }} fy={0.4} />
        </Grade>
      </Sequence>
      <Scrim top={0.4} bottom={0.85} />
      <BeatWord at={2} out={45} word="قوّة" en="Strength" idx="01" top={1000} align="right" />
      <BeatWord at={47} out={90} word="تحكّم" en="Control" idx="02" top={1040} align="left" size={300} />
      <BeatWord at={92} out={146} word="تحدّي" en="Challenge" idx="03" top={1000} align="right" size={310} />
      <Flash at={0} peak={0.7} len={8} color="#ffd9c2" />
      <Flash at={45} peak={0.4} />
      <Flash at={90} peak={0.4} />
      <Flash at={120} peak={0.4} len={5} />
      <Flash at={135} peak={0.4} len={5} />
      <ConceptTag />
    </AbsoluteFill>
  );
};

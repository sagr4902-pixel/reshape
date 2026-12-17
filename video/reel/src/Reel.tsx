import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { C } from "./theme";
import { Hook } from "./scenes/Hook";
import { Reveal } from "./scenes/Reveal";
import { Energy } from "./scenes/Energy";
import { Site } from "./scenes/Site";
import { Peak } from "./scenes/Peak";
import { End } from "./scenes/End";
import { ChevronWipe, Grain, Vignette } from "./components/Fx";

export const REEL_FRAMES = 735;

// 120 BPM → a beat every 15 frames. Music hits: 0 (open), 120 (drop), 600 (logo).
const T = { hook: 0, reveal: 60, energy: 120, site: 270, peak: 420, end: 600 };

const Sfx: React.FC<{ at: number; src: string; vol?: number }> = ({ at, src, vol = 1 }) => (
  <Sequence from={at} layout="none">
    <Audio src={staticFile(`audio/${src}.wav`)} volume={vol} />
  </Sequence>
);

export const Reel: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.deep }}>
      <Sequence from={T.hook} durationInFrames={74} premountFor={30}><Hook /></Sequence>
      <Sequence from={T.reveal} durationInFrames={60} premountFor={30}><Reveal /></Sequence>
      <Sequence from={T.energy} durationInFrames={150} premountFor={30}><Energy /></Sequence>
      <Sequence from={T.site} durationInFrames={150} premountFor={30}><Site /></Sequence>
      <Sequence from={T.peak} durationInFrames={180} premountFor={30}><Peak /></Sequence>
      <Sequence from={T.end} durationInFrames={135} premountFor={30}><End /></Sequence>

      {/* the brand chevrons physically wipe the hook away */}
      <ChevronWipe start={50} duration={22} dir={1} />

      <Vignette />
      <Grain />

      <Audio src={staticFile("audio/music.wav")} volume={0.92} />
      <Sfx at={0} src="impact" vol={0.85} />
      <Sfx at={0} src="curtain" vol={0.9} />
      <Sfx at={22} src="breath" vol={0.3} />
      <Sfx at={49} src="riser" vol={0.5} />
      <Sfx at={50} src="whoosh" vol={0.6} />
      <Sfx at={120} src="impact" vol={0.6} />
      <Sfx at={121} src="steps" vol={0.45} />
      <Sfx at={165} src="bar" vol={0.4} />
      <Sfx at={210} src="bar" vol={0.4} />
      <Sfx at={265} src="whoosh" vol={0.7} />
      <Sfx at={415} src="whoosh" vol={0.6} />
      <Sfx at={420} src="impact" vol={0.5} />
      <Sfx at={529} src="riser" vol={0.55} />
      <Sfx at={600} src="impact" vol={0.9} />
      <Sfx at={598} src="logo" vol={0.8} />
    </AbsoluteFill>
  );
};

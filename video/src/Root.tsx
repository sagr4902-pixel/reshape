import React from "react";
import { AbsoluteFill, Composition, Still } from "remotion";
import { Lab } from "./cgi/Lab";
import { TypeTest } from "./components/TypeTest";
import { MotionLab } from "./motion/Lab";
import { MotionCommercial, M_SCENES, Stage } from "./motion/MotionCommercial";
import { M_DURATION, mscene } from "./motion/timeline";
import { Commercial, SCENES } from "./Commercial";
import { Grain, Vignette } from "./components/Finish";
import { VIDEO } from "./lib/brand";
import { DURATION_FRAMES, scene } from "./lib/timeline";
import { Cinematic } from "./cine/Cinematic";
import { CINE_DURATION } from "./cine/timeline";
import { OneDay } from "./oneday/OneDay";
import { OD_DURATION } from "./oneday/timeline";
import { Hype, HYPE_DURATION } from "./hype/Hype";
import { Study, STUDY_DURATION } from "./study/Study";
import { PullCore, PULLCORE_DURATION } from "./toon/PullCore";
import { PullCoreV2, PC2_DURATION } from "./toon/PullCoreV2";
import { AssistantLaunch, LAUNCH_DURATION } from "./launch/AssistantLaunch";
import { LaunchCal } from "./launch/Cal";

// A single scene rendered in isolation (with the global finish), for look-dev and review.
const ScenePreview: React.FC<{ Component: React.FC }> = ({ Component }) => (
  <AbsoluteFill>
    <Component />
    <Grain />
    <Vignette strength={0.55} />
  </AbsoluteFill>
);

export const RemotionRoot = () => {
  return (
    <>
      <Composition id="AssistantLaunch" component={AssistantLaunch} durationInFrames={LAUNCH_DURATION} fps={60} width={1080} height={1920} defaultProps={{ voice: true }} />
      <Composition id="AssistantLaunchNoVO" component={AssistantLaunch} durationInFrames={LAUNCH_DURATION} fps={60} width={1080} height={1920} defaultProps={{ voice: false }} />
      <Still id="AssistantLaunchThumb" component={AssistantLaunch} width={1080} height={1920} defaultProps={{ voice: false, at: 8.4, dy: 90 }} />
      <Composition id="LaunchCal" component={LaunchCal} durationInFrames={1} fps={60} width={1170} height={2532} defaultProps={{ text: "كيف أسوي العقلة الأفقية؟" }} />
      <Composition id="ToonPullCoreV2916" component={PullCoreV2} durationInFrames={PC2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="ToonPullCore916" component={PullCore} durationInFrames={PULLCORE_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="ReshapeStudy916" component={Study} durationInFrames={STUDY_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="ReshapeHype916" component={Hype} durationInFrames={HYPE_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="ReshapeCinematic169" component={Cinematic} durationInFrames={CINE_DURATION} fps={30} width={1920} height={1080} defaultProps={{ portrait: false }} />
      <Composition id="ReshapeOneDay169" component={OneDay} durationInFrames={OD_DURATION} fps={30} width={1920} height={1080} defaultProps={{ portrait: false }} />
      <Composition id="ReshapeOneDay916" component={OneDay} durationInFrames={OD_DURATION} fps={30} width={1080} height={1920} defaultProps={{ portrait: true }} />
      <Composition id="ReshapeCinematic916" component={Cinematic} durationInFrames={CINE_DURATION} fps={30} width={1080} height={1920} defaultProps={{ portrait: true }} />
      <Composition
        id="ReshapeCommercial"
        component={Commercial}
        durationInFrames={DURATION_FRAMES}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{ safeArea: false }}
      />
      {SCENES.map(({ id, Component }) => (
        <Composition
          key={id}
          id={`Scene-${id}`}
          component={() => <ScenePreview Component={Component} />}
          durationInFrames={scene(id).duration}
          fps={VIDEO.fps}
          width={VIDEO.width}
          height={VIDEO.height}
        />
      ))}
      <Composition id="TypeTest" component={TypeTest} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition
        id="ReshapeMotionGraphics"
        component={MotionCommercial}
        durationInFrames={M_DURATION}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
      />
      {M_SCENES.map(({ id, Component }) => (
        <Composition
          key={`m-${id}`}
          id={`Motion-${id}`}
          component={() => (
            <AbsoluteFill>
              <Stage />
              <Component />
            </AbsoluteFill>
          )}
          durationInFrames={mscene(id).duration}
          fps={VIDEO.fps}
          width={VIDEO.width}
          height={VIDEO.height}
        />
      ))}
      <Composition id="MotionLab" component={MotionLab} durationInFrames={60} fps={30} width={1080} height={1920} />
      <Composition id="Lab" component={Lab} durationInFrames={60} fps={30} width={1080} height={1920} defaultProps={{ shot: 0 }} />
    </>
  );
};

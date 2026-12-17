import React from "react";
import { Composition, Still, continueRender, delayRender } from "remotion";
import { fontsReady } from "./fonts";
import { Reel, REEL_FRAMES } from "./Reel";
import { Cover } from "./Cover";

const handle = delayRender("fonts");
fontsReady.then(() => continueRender(handle)).catch(() => continueRender(handle));

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={REEL_FRAMES} />
    <Still id="Cover" component={Cover} width={1080} height={1920} />
  </>
);

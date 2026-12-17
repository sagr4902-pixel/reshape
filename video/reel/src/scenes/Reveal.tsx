import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { C, FONT, clamp } from "../theme";
import { PanPhoto } from "../components/Media";
import { ConceptTag, Grade, Scrim } from "../components/Fx";
import { Label, MaskLine } from "../components/Type";

/** 00:02–00:04 — the club facade (the website's own hero render) and the site's headline. */
export const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.deep }}>
      <Grade warm={0.22}>
        <PanPhoto src="site/facade.jpg" aspect={1672 / 941} focus={[0.3, 0.385]} move={{ from: 0, to: 62, scale: [1.0, 1.1], ease: "lin" }} fy={0.4} />
      </Grade>
      <Scrim top={0.5} bottom={0.92} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,10,12,0) 40%, rgba(10,10,12,.86) 60%, rgba(10,10,12,.94) 100%)" }} />
      {/* light sweep across the facade sign */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(105deg, rgba(255,255,255,0) 35%, rgba(255,214,170,.28) 50%, rgba(255,255,255,0) 65%)`,
          mixBlendMode: "screen",
          translate: `${interpolate(frame, [10, 44], [-900, 900], clamp)}px 0px`,
        }}
      />
      <div style={{ position: "absolute", left: 80, right: 80, top: 1040, direction: "rtl", textAlign: "right" }}>
        <MaskLine at={12} dur={12}>
          <div style={{ display: "flex", justifyContent: "flex-start", alignItems: "center", gap: 16, direction: "rtl" }}>
            <div style={{ width: 56, height: 4, background: C.orange }} />
            <Label size={30} color={C.orange}>The Champions Chamber</Label>
            <span style={{ fontFamily: FONT.text, fontWeight: 600, fontSize: 30, color: C.paper }}>· الظهران</span>
          </div>
        </MaskLine>
        <div style={{ fontFamily: FONT.display, fontWeight: 800, color: C.paper, lineHeight: 1.1, marginTop: 14, textShadow: "0 8px 50px rgba(0,0,0,.6)" }}>
          <MaskLine at={16} dur={13} style={{ fontSize: 168 }}>هنا تبدأ</MaskLine>
          <MaskLine at={21} dur={13} style={{ fontSize: 204, marginTop: -26 }}>قوّتك</MaskLine>
        </div>
      </div>
      <ConceptTag />
    </AbsoluteFill>
  );
};

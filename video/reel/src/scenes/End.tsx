import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { C, FONT, clamp, W } from "../theme";
import { Logo, LOGO_RATIO } from "../components/Logo";
import { HazardStrip } from "../components/Fx";
import { Label, MaskLine } from "../components/Type";

const OUT = Easing.bezier(0.16, 1, 0.3, 1);

/** 00:20–00:24.5 — signature: the mark is cut out of the dark by a blade of light. */
export const End: React.FC = () => {
  const frame = useCurrentFrame();
  const LW = 800;
  const LH = LW * LOGO_RATIO;
  const cut = interpolate(frame, [2, 20], [-25, 135], { ...clamp, easing: Easing.bezier(0.5, 0, 0.2, 1) });
  const settle = interpolate(frame, [0, 40], [1.16, 1], { ...clamp, easing: OUT });
  return (
    <AbsoluteFill style={{ backgroundColor: C.deep }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 38% at 50% 34%, rgba(230,27,42,.20) 0%, rgba(17,17,19,0) 70%)", opacity: interpolate(frame, [4, 30], [0, 1], clamp) }} />
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: interpolate(frame, [0, 9], [0.95, 0], clamp) }} />

      <div style={{ position: "absolute", top: 268, left: 0 }}>
        <div style={{ width: interpolate(frame, [8, 34], [0, W], { ...clamp, easing: OUT }), overflow: "hidden", marginLeft: "auto" }}>
          <HazardStrip width={W} height={20} shift={frame * 2.2} />
        </div>
      </div>

      {/* logo */}
      <div style={{ position: "absolute", top: 470, left: (W - LW) / 2, width: LW, height: LH, scale: String(settle) }}>
        <div style={{ clipPath: `polygon(0% 0%, ${cut}% 0%, ${cut - 22}% 100%, 0% 100%)`, WebkitClipPath: `polygon(0% 0%, ${cut}% 0%, ${cut - 22}% 100%, 0% 100%)` }}>
          <Logo width={LW} />
        </div>
        {/* blade of light riding the cut edge */}
        <div
          style={{
            position: "absolute",
            top: -60,
            height: LH + 120,
            width: 26,
            left: `${cut - 11}%`,
            background: "linear-gradient(180deg, rgba(255,255,255,0), #fff 30%, #ffd0b8 70%, rgba(255,255,255,0))",
            filter: "blur(6px)",
            rotate: "10deg",
            opacity: interpolate(frame, [2, 6, 18, 23], [0, 1, 1, 0], clamp),
          }}
        />
      </div>

      <div style={{ position: "absolute", top: 705, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 22 }}>
        <div style={{ height: 3, background: C.orange, width: interpolate(frame, [22, 40], [0, 84], { ...clamp, easing: OUT }) }} />
        <MaskLine at={20} dur={12}>
          <Label size={42} color={C.paper} style={{ letterSpacing: "0.3em", marginRight: "-0.3em" }}>The Champions Chamber</Label>
        </MaskLine>
        <div style={{ height: 3, background: C.orange, width: interpolate(frame, [22, 40], [0, 84], { ...clamp, easing: OUT }) }} />
      </div>

      <div style={{ position: "absolute", top: 858, left: 40, right: 40, textAlign: "center", direction: "rtl" }}>
        <MaskLine at={28} dur={13} style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 128, color: C.paper, lineHeight: 1.25, whiteSpace: "nowrap" }}>
          قريبًا في الظهران
        </MaskLine>
      </div>

      {/* CTA — styled like the website's primary button */}
      <div style={{ position: "absolute", top: 1105, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            direction: "rtl",
            background: C.orange,
            color: C.ink,
            fontFamily: FONT.text,
            fontWeight: 600,
            fontSize: 56,
            padding: "26px 64px 30px",
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            gap: 22,
            opacity: interpolate(frame, [36, 44], [0, 1], clamp),
            scale: String(interpolate(frame, [36, 50], [0.86, 1], { ...clamp, easing: Easing.bezier(0.34, 1.4, 0.64, 1) }) + Math.max(0, Math.sin((frame - 60) / 9)) * 0.018 * (frame > 60 ? 1 : 0)),
            boxShadow: `0 0 0 ${interpolate(frame, [50, 62, 78], [0, 10, 0], clamp)}px rgba(236,87,46,.3), 0 24px 70px rgba(236,87,46,.28)`,
          }}
        >
          <span>سجّل اهتمامك الآن</span>
          <span style={{ fontSize: 50, translate: `${-Math.max(0, Math.sin((frame - 52) / 7)) * 8}px 0px` }}>←</span>
        </div>
      </div>

      <div style={{ position: "absolute", top: 1290, left: 0, right: 0, textAlign: "center", opacity: interpolate(frame, [46, 56], [0, 1], clamp) }}>
        <div style={{ fontFamily: FONT.latin, fontWeight: 600, fontSize: 50, color: C.stone, letterSpacing: "0.06em", direction: "ltr" }}>@reshape.sa</div>
      </div>

      <div style={{ position: "absolute", top: 1432, left: 0 }}>
        <div style={{ width: interpolate(frame, [12, 38], [0, W], { ...clamp, easing: OUT }), overflow: "hidden" }}>
          <HazardStrip width={W} height={20} shift={-frame * 2.2} />
        </div>
      </div>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(frame, [127, 135], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

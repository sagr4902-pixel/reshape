import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { C, FONT, clamp } from "../theme";
import { Phone } from "../components/Phone";
import { ChevronBand } from "../components/Fx";
import { MaskLine } from "../components/Type";

const IO = Easing.bezier(0.65, 0, 0.35, 1);
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

// scroll keyframes (frame → page scroll in CSS px); section offsets measured on the live page
const KF: [number, number][] = [
  [0, 65],
  [26, 65],
  [52, 2636], // «ابدأ بالتعلّق. تعلّم التحكّم. وابنِ من هناك.»
  [70, 2700],
  [96, 4786], // «لن تكون ضائعًا» — steps 01–04
  [116, 4880],
  [140, 5850], // coach section (orange)
  [150, 5868],
];
const scrollAt = (f: number) => {
  for (let i = 0; i < KF.length - 1; i++) {
    const [f0, y0] = KF[i];
    const [f1, y1] = KF[i + 1];
    if (f <= f1) return interpolate(f, [f0, f1], [y0, y1], { ...clamp, easing: y1 - y0 > 300 ? IO : Easing.linear });
  }
  return KF[KF.length - 1][1];
};

/** 00:09–00:14 — the website as a product: a phone in the dark, then we fall into the screen. */
export const Site: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 1.36;
  const scroll = scrollAt(frame);
  const vel = Math.abs(scrollAt(frame + 0.5) - scrollAt(frame - 0.5));
  const push = interpolate(frame, [108, 150], [0, 1], { ...clamp, easing: Easing.bezier(0.7, 0, 0.2, 1) });
  const enter = interpolate(frame, [0, 22], [0, 1], { ...clamp, easing: OUT });
  const K = interpolate(push, [0, 1], [1, 1.93]);
  const rotY = interpolate(enter, [0, 1], [-46, -19]) + interpolate(frame, [22, 108], [0, 9], clamp) + push * 10;
  const rotX = interpolate(enter, [0, 1], [24, 9]) - interpolate(frame, [22, 108], [0, 4], clamp) - push * 5;
  const rotZ = interpolate(enter, [0, 1], [-9, 2.5]) - push * 2.5;
  const tx = interpolate(enter, [0, 1], [520, 0]);
  const ty = interpolate(enter, [0, 1], [760, 0]) + Math.sin(frame / 17) * 7 * (1 - push) + push * -250;

  return (
    <AbsoluteFill style={{ backgroundColor: C.deep, overflow: "hidden" }}>
      {/* environment: warm practical light + the club's chevrons out of focus */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 42% at ${62 - frame * 0.08}% 58%, rgba(236,87,46,.42) 0%, rgba(236,87,46,.10) 45%, rgba(17,17,19,0) 75%)` }} />
      <div style={{ position: "absolute", top: 1180, left: -300, rotate: "-14deg", opacity: 0.2 * (1 - push), filter: "blur(9px)" }}>
        <ChevronBand width={1900} height={230} shift={frame * 5} dir={-1} />
      </div>
      {/* desktop version of the same page, far behind, for depth */}
      <div
        style={{
          position: "absolute",
          top: 560,
          left: -330,
          width: 900,
          opacity: interpolate(frame, [6, 26, 100, 122], [0, 0.5, 0.5, 0], clamp),
          filter: "blur(5px) brightness(.8)",
          transform: `perspective(1800px) rotateY(34deg) rotateX(6deg) translateY(${-frame * 0.9}px)`,
          borderRadius: 14,
          overflow: "hidden",
          boxShadow: "0 40px 120px rgba(0,0,0,.6)",
        }}
      >
        <Img src={staticFile("site/desktop.jpg")} style={{ width: 900, display: "block" }} />
      </div>

      <div
        style={{
          position: "absolute",
          left: 540,
          top: 1170,
          width: 0,
          height: 0,
          transform: `perspective(2600px) translate(${tx}px, ${ty}px) scale(${K}) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
        }}
      >
        <div style={{ position: "absolute", translate: "-50% -50%" }}>
          <Phone scrollY={scroll} s={s} glare={interpolate(frame, [8, 70], [-30, 140], clamp)} blur={Math.min(13, vel * 0.045)} frameOpacity={interpolate(push, [0.55, 0.95], [1, 0], clamp)} />
        </div>
      </div>

      {/* headline */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 268, direction: "rtl", textAlign: "center", opacity: 1 - interpolate(push, [0, 0.35], [0, 1], clamp) }}>
        <MaskLine at={24} dur={12}>
          <div style={{ fontFamily: FONT.text, fontWeight: 600, fontSize: 34, color: C.orange }}>تعرّف على النادي قبل ما يفتح</div>
        </MaskLine>
        <MaskLine at={30} dur={13} style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 106, color: C.paper, lineHeight: 1.2, marginTop: 4, whiteSpace: "nowrap" }}>
          كل خطوة محسوبة
        </MaskLine>
      </div>
      {/* entry whip streak */}
      <AbsoluteFill style={{ background: `linear-gradient(100deg, rgba(236,87,46,0) 30%, rgba(236,87,46,.55) 50%, rgba(236,87,46,0) 70%)`, mixBlendMode: "screen", translate: `${interpolate(frame, [0, 12], [900, -1300], clamp)}px 0px`, opacity: interpolate(frame, [0, 12], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

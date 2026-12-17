import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FONT } from "./theme";
import { Logo } from "./components/Logo";
import { Grain, HazardStrip, Vignette } from "./components/Fx";
import { Label } from "./components/Type";

/** Reel cover — composed for the 1:1 profile-grid crop (centre 1080×1080) as well as 9:16. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.deep }}>
    <Img src={staticFile("cover-bg.png")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.1) saturate(1.05) brightness(.82)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(17,17,19,.55) 0%, rgba(17,17,19,0) 30%, rgba(17,17,19,.25) 52%, rgba(17,17,19,.94) 78%)" }} />
    <AbsoluteFill style={{ background: C.orange, mixBlendMode: "soft-light", opacity: 0.22 }} />
    <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <Logo width={330} />
    </div>
    <div style={{ position: "absolute", left: 70, right: 70, top: 1020, direction: "rtl", textAlign: "center", fontFamily: FONT.display, fontWeight: 800, lineHeight: 1.05, textShadow: "0 8px 50px rgba(0,0,0,.7)" }}>
      <div style={{ fontSize: 150, color: C.paper }}>هنا تبدأ</div>
      <div style={{ fontSize: 236, color: C.orange, marginTop: -34 }}>قوّتك</div>
    </div>
    <div style={{ position: "absolute", top: 1412, left: 0, right: 0, textAlign: "center" }}>
      <Label size={36} color={C.paper} style={{ letterSpacing: "0.3em" }}>The Champions Chamber · Dhahran</Label>
    </div>
    <div style={{ position: "absolute", top: 1500, left: 0 }}><HazardStrip width={1080} height={18} shift={0} /></div>
    <div style={{ position: "absolute", top: 1580, left: 0, right: 0, textAlign: "center", direction: "rtl", fontFamily: FONT.text, fontWeight: 600, fontSize: 44, color: C.stone }}>قريبًا في الظهران</div>
    <Vignette />
    <Grain />
  </AbsoluteFill>
);

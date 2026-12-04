import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Grain } from "../components/Finish";
import { LogoLockup } from "../components/Logo";
import { FONTS } from "../lib/brand";
import { loadBrandFonts } from "../lib/fonts";
import TL from "./pullcore_v2.json";

loadBrandFonts();

// v2 of "He does pull-ups every day… and forgets his core": the approved RESHAPE character (orange reshape
// tee, sunglasses — the studies-reel actor) in generated MAGI-2 clips, full frame on their flat peach set;
// words "بول أب", brand spoken /riːˈʃeɪp/, and an end card on the character instead of a black screen.
// Clips (public/toon/pc/): pull.mp4 (two pull-ups), fail.mp4 (front lever → hips sag), hold.mp4 (solid
// front lever), proud.mp4 (slouch → arms crossed, from the studies reel). Scene starts: pullcore_v2.json.

const OR = "#FF5420", RED = "#E71C2B", GREEN = "#1FB866", INK = "#17181A", WHITE = "#FFFFFF";
export const PC2_FPS = 30;
const S = (k: keyof typeof TL) => Math.round((TL as Record<string, number>)[k] * PC2_FPS);
export const PC2_DURATION = S("end");
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const prog = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

const Clip: React.FC<{ name: string; rate?: number; start?: number; style?: React.CSSProperties; loop?: boolean }> = ({ name, rate = 1, start = 0, style }) => (
  <OffthreadVideo src={staticFile(`toon/pc/${name}.mp4`)} muted playbackRate={rate} startFrom={start}
    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", ...style }} />
);

const Title: React.FC<{ children: React.ReactNode; y: number; f: number; at?: number; size?: number; color?: string; plate?: boolean }> = ({ children, y, f, at = 0, size = 92, color = INK, plate = false }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 14, mass: 0.6 } });
  return (
    <div style={{ position: "absolute", top: y, left: 50, right: 50, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 1.4) }}>
      <div style={{ textAlign: "center", direction: "rtl", fontFamily: FONTS.display, fontWeight: 900, fontSize: size, color, lineHeight: 1.12,
        ...(plate ? { background: "rgba(255,255,255,0.88)", borderRadius: 36, padding: "14px 40px", boxShadow: "0 16px 40px rgba(23,24,26,0.12)" } : {}) }}>{children}</div>
    </div>
  );
};
const Pill: React.FC<{ children: React.ReactNode; x: number; y: number; bg: string; f: number; at?: number; size?: number; color?: string }> = ({ children, x, y, bg, f, at = 0, size = 64, color = WHITE }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 12, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: bg, color, borderRadius: 60, padding: "14px 44px",
      fontFamily: FONTS.display, fontWeight: 900, fontSize: size, direction: "rtl", whiteSpace: "nowrap", boxShadow: "0 14px 30px rgba(23,24,26,0.25)" }}>{children}</div>
  );
};
const Hl: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = OR }) => <span style={{ color: c }}>{children}</span>;

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Clip name="pull" />
      <Title y={1390} f={f} plate size={74}>يسوّي <Hl>بول أب</Hl> كل يوم{"\u00a0"}💪</Title>
    </AbsoluteFill>
  );
};

const WEEKS = [{ k: "w1", label: "الأسبوع 1", n: 8 }, { k: "w2", label: "الأسبوع 2", n: 12 }, { k: "w4", label: "الأسبوع 4", n: 20 }] as const;
const Weeks: React.FC = () => {
  const f = useCurrentFrame();
  const base = S("weeks");
  const idx = WEEKS.reduce((acc, w, i) => (f + base >= S(w.k) ? i : acc), 0);
  const w = WEEKS[idx];
  const at = S(w.k) - base;
  return (
    <AbsoluteFill>
      <Clip name="pull" />
      <Pill key={w.k + "l"} x={540} y={1395} bg={INK} f={f} at={at} size={60}>{w.label}</Pill>
      <div key={w.k + "n"} style={{ position: "absolute", top: 1440, left: 0, right: 0, textAlign: "center", fontFamily: FONTS.latin, fontWeight: 800, fontStyle: "italic", fontSize: 170,
        color: idx === 2 ? GREEN : INK, transform: `scale(${spring({ frame: f - at, fps: 30, config: { damping: 9 } })})` }}>{w.n}<span style={{ fontFamily: FONTS.display, fontStyle: "normal", fontSize: 70, marginRight: 18 }}> بول أب</span></div>
      <Pill x={540} y={1735} bg={RED} f={f} at={18} size={50}>تمارين الكور: 0 ❌</Pill>
    </AbsoluteFill>
  );
};

const FLDay: React.FC = () => {
  const f = useCurrentFrame();
  const fall = S("fall") - S("fl");
  const shake = f > fall && f < fall + 14 ? Math.sin(f * 2.4) * 14 * (1 - (f - fall) / 14) : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <Clip name="fail" start={16} />
      <Title y={250} f={f} plate>يوم <Hl>الفرونت ليفر</Hl> 😎</Title>
      {f >= fall ? <Pill x={540} y={1560} bg={RED} f={f} at={fall} size={90}>الحوض طاح! 😅</Pill> : null}
    </AbsoluteFill>
  );
};

const Why: React.FC = () => {
  const f = useCurrentFrame();
  const t = Math.max(0, f - 16) / 30;
  const half = (side: "l" | "r"): React.CSSProperties => ({ position: "absolute", top: 0, bottom: 0, width: 540, [side === "l" ? "left" : "right"]: 0, overflow: "hidden" });
  return (
    <AbsoluteFill style={{ background: "#F4DCC8" }}>
      <div style={half("l")}><Clip name="fail" start={100} rate={0.4} style={{ width: 540, height: 960, top: 420, filter: "saturate(0.35)" }} /></div>
      <div style={half("r")}><Clip name="hold" style={{ width: 540, height: 960, top: 420 }} /></div>
      <div style={{ position: "absolute", left: 537, top: 0, bottom: 0, width: 6, background: WHITE }} />
      <Pill x={270} y={330} bg="#5A5E66" f={f} size={50}>بول أب بس</Pill>
      <Pill x={810} y={330} bg={OR} f={f} at={6} size={50}>بول أب + كور</Pill>
      <Pill x={270} y={1330} bg={RED} f={f} at={14} size={60}>❌</Pill>
      <Pill x={810} y={1330} bg={GREEN} f={f} at={14} size={60}>0:{String(Math.min(10, Math.floor(t))).padStart(2, "0")} ✅</Pill>
      <Title y={1480} f={f} at={22} size={60} plate>مو بس <Hl>سحب</Hl>… يبي له <Hl c={GREEN}>كور قوي</Hl></Title>
    </AbsoluteFill>
  );
};

// End card on the character: he straightens up and crosses his arms while the logo, line and URL land.
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 4, fps, config: { damping: 13 } });
  return (
    <AbsoluteFill>
      <Clip name="proud" rate={0.97} style={{ transformOrigin: "50% 0%", transform: `translateY(230px) scale(${1 + 0.02 * prog(f, 0, 120)})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(249,221,198,1) 0%, rgba(249,221,198,1) 14%, rgba(249,221,198,0) 26%, rgba(249,221,198,0) 66%, rgba(249,221,198,0.96) 80%)" }} />
      <div style={{ position: "absolute", top: 140, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
        <LogoLockup width={620} wordReveal={prog(f, 6, 24)} wordColor={INK} />
      </div>
      <Title y={1470} f={f} at={12} size={64} plate>برنامج <Hl>متوازن</Hl> يوصلك للمهارة</Title>
      <div style={{ position: "absolute", top: 1610, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: prog(f, 22, 34), transform: `translateY(${(1 - prog(f, 22, 34)) * 30}px)` }}>
        <div style={{ background: OR, borderRadius: 70, padding: "20px 60px", fontFamily: FONTS.latin, fontWeight: 700, fontSize: 64, color: WHITE, direction: "ltr", boxShadow: "0 18px 40px rgba(255,84,32,0.35)" }}>reshape-online.com</div>
      </div>
      <Title y={1745} f={f} at={30} size={46} color="#6E6A66">الرابط في البايو 👆</Title>
    </AbsoluteFill>
  );
};

export const PullCoreV2: React.FC = () => (
  <AbsoluteFill style={{ background: "#F9DDC6" }}>
    <Sequence from={0} durationInFrames={S("weeks")}><Hook /></Sequence>
    <Sequence from={S("weeks")} durationInFrames={S("fl") - S("weeks")}><Weeks /></Sequence>
    <Sequence from={S("fl")} durationInFrames={S("why") - S("fl")}><FLDay /></Sequence>
    <Sequence from={S("why")} durationInFrames={S("cta") - S("why")}><Why /></Sequence>
    <Sequence from={S("cta")} durationInFrames={S("end") - S("cta")}><Cta /></Sequence>
    <Audio src={staticFile("audio/toon/pullcore_v2_mix.wav")} />
    <Grain opacity={0.02} />
  </AbsoluteFill>
);

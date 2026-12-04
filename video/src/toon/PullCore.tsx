import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Grain } from "../components/Finish";
import { LogoLockup } from "../components/Logo";
import { FONTS } from "../lib/brand";
import { loadBrandFonts } from "../lib/fonts";
import { Character } from "../hype/Character";
import { lerpPose, Pose, solve } from "../motion/Athlete";
import TL from "./pullcore.json";

loadBrandFonts();

// "He does pull-ups every day… and forgets his core" — a free, code-animated reel (1080x1920, 30 fps).
// Format reference: a cartoon story reel (one habit repeated for weeks, then the weak link shows up in one
// skill), with a comparison and a CTA. Original content for RESHAPE; voice = the coach (ElevenLabs).
// Scene starts come from pullcore.json (seconds), set to the voice-over.

const OR = "#FF5420", RED = "#E71C2B", GREEN = "#2BD67B", INK = "#0E1220", WHITE = "#FFFFFF";
export const PULLCORE_FPS = 30;
const S = (k: keyof typeof TL) => Math.round((TL as Record<string, number>)[k] * PULLCORE_FPS);
export const PULLCORE_DURATION = S("end");

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const prog = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

// ------------------------------------------------------------------ poses (side view, faces +x)
const HANG: Pose = { torso: 0, head: 0, armN: [180, 180], armF: [176, 176], legN: [8, -6], legF: [2, -10] };
const TOP: Pose = { torso: 4, head: -6, armN: [46, 178], armF: [40, 174], legN: [14, -4], legF: [8, -8] };
const FL: Pose = { torso: -90, head: 0, armN: [182, 182], armF: [178, 178], legN: [90, 90], legF: [88, 88] };
const SAG: Pose = { torso: -52, head: 8, armN: [180, 180], armF: [176, 176], legN: [30, 10], legF: [24, 4] };

/** A character hanging from the bar: placed so the near hand sits on (bx, by). */
const Hanger: React.FC<{ pose: Pose; bx: number; by: number; scale: number; tone?: number }> = ({ pose, bx, by, scale, tone = 1 }) => {
  const s = solve(pose);
  const h = s.armN[2];
  return <Character pose={pose} x={bx - h[0] * scale} y={by - h[1] * scale} scale={scale} shadow={false} tone={tone} />;
};

const pullPose = (phase: number) => lerpPose(HANG, TOP, 0.5 - 0.5 * Math.cos(phase * 2 * Math.PI));

// ------------------------------------------------------------------ set
const Gym: React.FC<{ dim?: number }> = ({ dim = 0 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24304F" /><stop offset="1" stopColor="#141A2E" /></linearGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5D7BB8" /><stop offset="1" stopColor="#9DB6E0" /></linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A2F3D" /><stop offset="1" stopColor="#151821" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#wall)" />
    {/* window with a skyline */}
    <rect x={60} y={520} width={960} height={930} rx={10} fill="url(#sky)" />
    {[[60, 1120, 120], [190, 1020, 90], [290, 1160, 140], [440, 980, 110], [560, 1080, 150], [720, 1000, 100], [830, 1130, 190]].map(([x, y, w], i) => (
      <rect key={i} x={x} y={y} width={w} height={1450 - y} fill="#7D93C2" opacity={0.75} />
    ))}
    {[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 320} y={520} width={12} height={930} fill="#1B2236" />)}
    <rect x={60} y={940} width={960} height={10} fill="#1B2236" />
    {/* floor */}
    <rect y={1450} width={1080} height={470} fill="url(#floor)" />
    {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={540} y1={1450} x2={-600 + i * 456} y2={1920} stroke="#363C4C" strokeWidth={3} />)}
    {/* dumbbell rack */}
    <rect x={40} y={1380} width={260} height={18} rx={6} fill="#3A4152" />
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={70 + i * 50} cy={1365} r={18} fill="#1E222C" />)}
    <rect width={1080} height={1920} fill="#05070D" opacity={dim} />
  </svg>
);

const Rig: React.FC<{ cx: number; by: number; w: number; h: number }> = ({ cx, by, w, h }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <rect x={cx - w / 2 - 14} y={by - 30} width={22} height={h + 30} fill="#3B4255" />
    <rect x={cx + w / 2 - 8} y={by - 30} width={22} height={h + 30} fill="#3B4255" />
    <rect x={cx - w / 2 - 20} y={by - 10} width={w + 40} height={18} rx={9} fill="#C9CEDA" />
  </svg>
);

// ------------------------------------------------------------------ type
const Title: React.FC<{ children: React.ReactNode; y: number; f: number; at?: number; size?: number; color?: string }> = ({ children, y, f, at = 0, size = 92, color = WHITE }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 14, mass: 0.6 } });
  return (
    <div style={{ position: "absolute", top: y, left: 60, right: 60, textAlign: "center", direction: "rtl", fontFamily: FONTS.display, fontWeight: 900, fontSize: size,
      color, lineHeight: 1.1, transform: `scale(${0.6 + 0.4 * s})`, opacity: clamp01(s * 1.4), textShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>{children}</div>
  );
};
const Pill: React.FC<{ children: React.ReactNode; x: number; y: number; bg: string; f: number; at?: number; size?: number; color?: string }> = ({ children, x, y, bg, f, at = 0, size = 64, color = WHITE }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 12, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: bg, color, borderRadius: 60, padding: "14px 44px",
      fontFamily: FONTS.display, fontWeight: 900, fontSize: size, direction: "rtl", whiteSpace: "nowrap", boxShadow: "0 14px 0 rgba(0,0,0,0.3)" }}>{children}</div>
  );
};
const Hl: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = OR }) => <span style={{ color: c }}>{children}</span>;

// ------------------------------------------------------------------ scenes
const BAR = { cx: 540, by: 690, w: 520, h: 760 };

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const reps = Math.floor(f / 18);
  return (
    <AbsoluteFill>
      <Gym />
      <Rig {...BAR} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Hanger pose={pullPose(f / 18)} bx={540 - 50} by={BAR.by} scale={1.6} /></svg>
      <Title y={250} f={f}>يسوّي <Hl>عقلة</Hl><br />كل يوم 💪</Title>
      <Pill x={540} y={1600} bg={OR} f={f} at={6} size={80}>عقلة {reps}</Pill>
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
  const speed = 18 - idx * 4;
  return (
    <AbsoluteFill>
      <Gym />
      <Rig {...BAR} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Hanger pose={pullPose(f / speed)} bx={490} by={BAR.by} scale={1.6} /></svg>
      <Pill key={w.k + "l"} x={540} y={300} bg={INK} f={f} at={at} size={70}>{w.label}</Pill>
      <div key={w.k + "n"} style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", fontFamily: FONTS.latin, fontWeight: 800, fontStyle: "italic",
        fontSize: 230, color: idx === 2 ? GREEN : WHITE, transform: `scale(${spring({ frame: f - at, fps: 30, config: { damping: 9 } })})`, textShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>{w.n}</div>
      <Pill x={540} y={1600} bg="rgba(231,28,43,0.92)" f={f} at={20} size={56}>تمارين الكور: 0 ❌</Pill>
    </AbsoluteFill>
  );
};

const FLDay: React.FC = () => {
  const f = useCurrentFrame();
  const fall = S("fall") - S("fl");
  // hang → front lever (0..22), hold, then the hips sag and he drops
  const up = prog(f, 4, 26);
  const sag = prog(f, fall - 10, fall + 8);
  const drop = prog(f, fall + 30, fall + 46);
  let pose = lerpPose(HANG, FL, up);
  pose = lerpPose(pose, SAG, sag);
  pose = lerpPose(pose, HANG, drop);
  const shake = f > fall && f < fall + 14 ? Math.sin(f * 2.4) * 14 * (1 - (f - fall) / 14) : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <Gym />
      <Rig {...BAR} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Hanger pose={pose} bx={540} by={BAR.by} scale={1.6} /></svg>
      <Title y={250} f={f}>يوم <Hl>الفرونت ليفر</Hl> 😎</Title>
      {f >= fall ? <Pill x={540} y={1600} bg={RED} f={f} at={fall} size={92}>الحوض طاح! 😅</Pill> : null}
    </AbsoluteFill>
  );
};

const Why: React.FC = () => {
  const f = useCurrentFrame();
  const L = { cx: 285, by: 860, w: 380, h: 590 }, R = { cx: 795, by: 860, w: 380, h: 590 };
  const t = Math.max(0, f - 20) / 30;
  const wob = Math.sin(f / 5) * 0.06;
  return (
    <AbsoluteFill>
      <Gym dim={0.25} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><line x1={540} y1={420} x2={540} y2={1560} stroke="rgba(255,255,255,0.25)" strokeWidth={4} strokeDasharray="14 14" /></svg>
      <Rig {...L} />
      <Rig {...R} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Hanger pose={lerpPose(FL, SAG, 0.75 + wob)} bx={L.cx + 30} by={L.by} scale={1.12} tone={0.55} />
        <Hanger pose={FL} bx={R.cx + 30} by={R.by} scale={1.12} />
      </svg>
      <Pill x={285} y={500} bg="#3B4255" f={f} size={54}>عقلة بس</Pill>
      <Pill x={795} y={500} bg={OR} f={f} at={6} size={54}>عقلة + كور</Pill>
      <Pill x={285} y={1530} bg={RED} f={f} at={16} size={60}>❌</Pill>
      <Pill x={795} y={1530} bg={GREEN} f={f} at={16} size={60} color={INK}>0:{String(Math.min(10, Math.floor(t))).padStart(2, "0")} ✅</Pill>
      <Title y={1610} f={f} at={24} size={74}>مو بس <Hl>سحب</Hl>…<br />يبي له <Hl c={GREEN}>كور قوي</Hl></Title>
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 13 } });
  return (
    <AbsoluteFill style={{ background: "#0B0E17", alignItems: "center" }}>
      <div style={{ marginTop: 520, transform: `scale(${s})` }}><LogoLockup width={760} wordReveal={prog(f, 4, 22)} wordColor={WHITE} /></div>
      <Title y={860} f={f} at={10} size={96}>برنامج <Hl>متوازن</Hl><br />يوصلك للمهارة</Title>
      <div style={{ position: "absolute", top: 1240, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: prog(f, 22, 34) }}>
        <div style={{ background: OR, borderRadius: 70, padding: "22px 64px", fontFamily: FONTS.latin, fontWeight: 700, fontSize: 70, color: WHITE, direction: "ltr" }}>reshape-online.com</div>
      </div>
      <Title y={1400} f={f} at={30} size={60} color="#C9CEDA">الرابط في البايو 👆</Title>
    </AbsoluteFill>
  );
};

export const PullCore: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0E17" }}>
    <Sequence from={0} durationInFrames={S("weeks")}><Hook /></Sequence>
    <Sequence from={S("weeks")} durationInFrames={S("fl") - S("weeks")}><Weeks /></Sequence>
    <Sequence from={S("fl")} durationInFrames={S("why") - S("fl")}><FLDay /></Sequence>
    <Sequence from={S("why")} durationInFrames={S("cta") - S("why")}><Why /></Sequence>
    <Sequence from={S("cta")} durationInFrames={S("end") - S("cta")}><Cta /></Sequence>
    <Audio src={staticFile("audio/toon/pullcore_mix.wav")} />
    <Grain opacity={0.03} />
  </AbsoluteFill>
);

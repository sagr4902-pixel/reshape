import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Grain, Vignette } from "../components/Finish";
import { LogoLockup } from "../components/Logo";
import { loadBrandFonts } from "../lib/fonts";
import { AskShot, DashScreen, G, InputText, Marker, Phone, Rect, Ring, SB, SbBg, SCR, Spinner, Spot, Touch, xf } from "./device";
import { B, Backdrop, C, Cam, camAt, CamKey, EASE, END, FONT, FPS, KLine, mix, Pill, prog, sp, SubLine, Tag, toFrame } from "./kit";
import TLJ from "./timeline.json";

loadBrandFonts();

// RESHAPE — Personal Assistant launch (1080×1920, 60 fps, 35.8 s).
// 01 hook · 02 announcement (dashboard → assistant card) · 03 «وش تمرين اليوم؟» · 04 «كيف أسوي العقلة
// الأفقية؟» · 05 what else it answers · 06 end card. All timings live in timeline.json, which the audio
// mix (scripts/launch/build_audio.py) reads too, so picture and sound stay locked.

export const LAUNCH_DURATION = Math.round(END * FPS);

// ---------------------------------------------------------------- camera path (screen coords: app y + status bar)
const CARD_FY = G.dash.card.y - G.dash.scrollY + G.dash.card.h / 2 + SB; // assistant card on the dashboard
const ANS1_FY = G.today.ans.y + G.today.ans.h / 2 + SB; // answer to «وش تمرين اليوم؟»
const ANS2_FY = G.howto.ans.y + G.howto.ans.h / 2 + SB; // answer to «كيف أسوي العقلة الأفقية؟»
const IN_FY = G.typed.input.y + G.typed.input.h / 2 + SB; // the question field
const MID = SCR.h / 2;
const CAM: CamKey[] = [
  { t: 0, fx: 195, fy: 445, vx: 540, vy: 1318, s: 1.2, rx: 9, ry: -19 },
  { t: 3.9, fx: 195, fy: 445, vx: 548, vy: 1290, s: 1.27, rx: 4.5, ry: -9, e: EASE.soft },
  { t: 5.0, fx: 195, fy: 445, vx: 540, vy: 1172, s: 1.42, rx: 0, ry: 0, e: EASE.cam },
  { t: B.pushA, fx: 195, fy: 445, vx: 540, vy: 1162, s: 1.44, e: EASE.soft },
  { t: B.pushB, fx: 195, fy: CARD_FY, vx: 540, vy: 1250, s: 2.0, e: EASE.cam },
  { t: B.cam3A, fx: 195, fy: CARD_FY, vx: 540, vy: 1246, s: 2.03, e: EASE.lin },
  { t: B.cam3B, fx: 195, fy: ANS1_FY, vx: 540, vy: 1135, s: 2.3, e: EASE.cam },
  { t: B.cam4A, fx: 195, fy: ANS1_FY, vx: 540, vy: 1131, s: 2.33, e: EASE.lin },
  { t: B.cam4B, fx: 212, fy: IN_FY, vx: 540, vy: 880, s: 2.45, e: EASE.cam },
  { t: B.cam4C, fx: 212, fy: IN_FY, vx: 540, vy: 878, s: 2.48, e: EASE.lin },
  { t: B.cam4D, fx: 195, fy: ANS2_FY, vx: 540, vy: 1135, s: 2.3, e: EASE.cam },
  { t: B.cam5A, fx: 195, fy: ANS2_FY, vx: 540, vy: 1131, s: 2.33, e: EASE.lin },
  { t: B.cam5B, fx: 195, fy: MID, vx: 540, vy: 1110, s: 1.0, e: EASE.cam },
  { t: B.exitA, fx: 195, fy: MID, vx: 540, vy: 1098, s: 1.03, e: EASE.lin },
  { t: B.exitB, fx: 195, fy: MID, vx: 540, vy: 1480, s: 0.9, e: EASE.in },
  { t: END, fx: 195, fy: MID, vx: 540, vy: 1480, s: 0.9, e: EASE.lin },
];

// dashboard scroll (just enough to bring the whole assistant card up) and the header's scrolled state
const scrollAt = (t: number) => G.dash.scrollY * prog(t, B.scrollA, B.scrollB, EASE.inOut);
const T_SCROLLED = (() => {
  for (let f = Math.round(B.scrollA * FPS); f < Math.round(B.scrollB * FPS); f++) if (scrollAt(f / FPS) > 8) return f / FPS;
  return B.scrollB;
})();

// ---------------------------------------------------------------- the question field
const Q1 = "وش تمرين اليوم؟";
const Q2: string = TLJ.q2;
const KEYS: number[] = TLJ.keys; // one key time per character of Q2 (also drives the key clicks)
// clearing the previous question: backspace held (two letters, then whole words); offsets in timeline.json
const DEL_TXT = ["وش تمرين اليوم", "وش تمرين اليو", "وش تمرين ", "وش ", ""];
const DEL: [number, string][] = (TLJ.del as number[]).map((o, i) => [B.tapIn + o, DEL_TXT[i]]);
const fieldText = (t: number) => {
  if (t >= B.typeA) return Q2.slice(0, KEYS.filter((k) => t >= k).length);
  let s = Q1;
  DEL.forEach(([at, txt]) => {
    if (t >= at) s = txt;
  });
  return s;
};

// ---------------------------------------------------------------- the phone's screen over time
const Screen: React.FC<{ t: number }> = ({ t }) => {
  const vt = B.vt1;
  const dashOut = prog(t, vt, vt + 0.18, EASE.in);
  const askIn = prog(t, vt, vt + 0.34, EASE.out);
  const scrolled = prog(t, T_SCROLLED, T_SCROLLED + 0.35, EASE.lin);
  const card: Rect = { ...G.dash.card, y: G.dash.card.y - G.dash.scrollY };
  const chipC = { x: G.dash.chip.x + G.dash.chip.w / 2, y: G.dash.chip.y - G.dash.scrollY + G.dash.chip.h / 2 };
  const focused = t >= B.tapIn && t < B.busy2;
  const typing = (t >= B.tapIn && t < B.tapIn + 0.35) || (t >= B.typeA && t < B.typeB + 0.3);
  const caretOn = focused && t < B.tapSend && (typing || Math.floor((t - B.tapIn) / 0.53) % 2 === 0);
  return (
    <>
      {t < vt + 0.2 ? (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - dashOut, transform: `translateY(${-6 * dashOut}px)` }}>
          <SbBg name="sb_dash" />
          <SbBg name="sb_dash_scr" opacity={scrolled} />
          <DashScreen scroll={scrollAt(t)} scrolled={scrolled} />
          <Spot r={card} a={0.5 * prog(t, B.outline - 0.25, B.outline + 0.7) * (1 - prog(t, B.tap1 - 0.1, B.tap1 + 0.1))} pad={9} rad={26} />
          <Ring r={card} t={t} at={B.outline} out={B.tap1 - 0.05} pad={7} rad={25} />
          <Touch x={chipC.x} y={chipC.y} t={t} at={B.tap1} />
        </div>
      ) : null}
      {t >= vt ? (
        <div style={{ position: "absolute", inset: 0, opacity: askIn, transform: `translateY(${10 * (1 - askIn)}px)` }}>
          <SbBg name="sb_ask" />
          <AskShot name="ask_busy1" opacity={t < B.ans1 + 0.1 ? 1 : 0} />
          {t < B.ans1 + 0.1 ? <Spinner r={G.busy1.spin} t={t} /> : null}
          <AskShot name="ask_today" opacity={t < B.tapIn + 0.1 ? xf(t, B.ans1) : 0} />
          <AskShot name="ask_focus_empty" opacity={focused ? xf(t, B.tapIn, 3 / 60) : 0} />
          {focused ? <InputText text={fieldText(t)} caret={caretOn} /> : null}
          <AskShot name="ask_busy2" opacity={t >= B.busy2 && t < B.ans2 + 0.1 ? xf(t, B.busy2, 3 / 60) : 0} />
          {t >= B.busy2 && t < B.ans2 + 0.1 ? <Spinner r={G.busy2.spin} t={t} /> : null}
          <AskShot name="ask_howto" opacity={xf(t, B.ans2)} />
          {/* 03 — the answer arrives, then its three details in reading order */}
          <Ring r={G.today.ans} t={t} at={B.ans1 + 0.05} out={B.hlEx + 0.2} pad={5} rad={16} glow={0.6} width={2} />
          <Marker rs={["ex1", "ex2", "ex3", "ex4"].flatMap((k) => G.today.hl[k])} t={t} at={B.hlEx} dim={B.hlDose} out={B.s3out} />
          <Marker rs={["ds1", "ds2", "ds3", "ds4"].flatMap((k) => G.today.hl[k])} t={t} at={B.hlDose} dim={B.hlRest} out={B.s3out} />
          <Marker rs={G.today.hl.rs1} t={t} at={B.hlRest} out={B.s3out} />
          {/* 04 — dose from the plan, the coach's note, the performance video */}
          <Ring r={G.howto.ans} t={t} at={B.ans2 + 0.05} out={B.hlDoseB + 0.2} pad={5} rad={16} glow={0.6} width={2} />
          <Marker rs={G.howto.hl.dose} t={t} at={B.hlDoseB} dim={B.hlNote} out={B.s4out} />
          <Marker rs={G.howto.hl.note} t={t} at={B.hlNote} dim={B.hlVideo} out={B.s4out} />
          <Marker rs={[...G.howto.hl.video, ...G.howto.hl.link]} t={t} at={B.hlVideo} out={B.s4out} />
          {G.howto.hl.link.map((r, i) => (
            <Ring key={i} r={r} t={t} at={B.link} out={B.s4out} pad={4} rad={8} width={2} />
          ))}
          <Touch x={300} y={G.typed.input.y + G.typed.input.h / 2} t={t} at={B.tapIn} />
          <Touch x={G.typed.send.x + G.typed.send.w / 2} y={G.typed.send.y + G.typed.send.h / 2} t={t} at={B.tapSend} />
          {/* 05 — each question leaves from its own chip */}
          {QS.map((q) => (
            <Ring key={q.t} r={chipRect(q.t)} t={t} at={q.at - 0.08} out={q.at + 0.45} pad={2} rad={18} width={2} glow={0.5} />
          ))}
        </div>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------- 05 bubbles
const QS = [
  { t: "وش وجباتي اليوم؟", at: B.q1, x: 772, y: 664 },
  { t: "كيف تقدّمي؟", at: B.q2, x: 282, y: 852 },
  { t: "متى حصتي الجاية؟", at: B.q3, x: 780, y: 1040 },
  { t: "كم متوسط نومي؟", at: B.q4, x: 288, y: 1228 },
  { t: "متى ينتهي اشتراكي؟", at: B.q5, x: 764, y: 1416 },
];
const chipRect = (q: string): Rect => G.howto.chips.find((c) => c.t === q) as Rect;
const BUB_H = 80; // final bubble height in frame px

const Bubbles: React.FC<{ t: number }> = ({ t }) => {
  if (t < B.q1 - 0.1 || t > B.exitB + 0.4) return null;
  const ex = prog(t, B.exitA, B.exitB, EASE.in);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {QS.map((q, i) => {
        if (t < q.at) return null;
        const r = chipRect(q.t);
        const cam0 = camAt(CAM, q.at);
        const from = toFrame(cam0, r.x + r.w / 2, r.y + r.h / 2 + SB);
        const s0 = (r.h * cam0.s) / BUB_H;
        const p = sp(t, q.at, 15, 0.75, 110);
        const pl = prog(t, q.at, q.at + 0.55, EASE.out);
        const fl = Math.sin((t - q.at) * 1.35 + i * 1.7) * 6 * prog(t, q.at + 0.4, q.at + 1.2);
        const side = q.x > 540 ? 1 : -1;
        const x = mix(from.x, q.x, pl) + side * ex * 90;
        const y = mix(from.y, q.y, pl) + fl - ex * 40;
        const blur = Math.max(0, (1 - pl) * 3) + ex * 8;
        return (
          <div
            key={q.t}
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: `translate(-50%, -50%) scale(${mix(s0, 1, p)})`,
              opacity: prog(t, q.at, q.at + 0.12) * (1 - ex),
              filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
            }}
          >
            <div
              style={{
                height: BUB_H,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                padding: "0 34px 4px",
                borderRadius: 999,
                whiteSpace: "nowrap",
                direction: "rtl",
                background: "#FFFFFF",
                border: "1.5px solid #E6E0DA",
                color: C.ink,
                fontFamily: FONT.body,
                fontWeight: 600,
                fontSize: 35,
                boxShadow: "0 26px 50px -20px rgba(0,0,0,0.8), 0 0 0 6px rgba(255,255,255,0.04)",
              }}
            >
              {q.t}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 06 end card
const EndCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < B.logo - 0.05) return null;
  const m = sp(t, B.logo, 13, 0.8, 120);
  const word = prog(t, B.logo + 0.2, B.logo + 0.8, EASE.inOut);
  const glow = prog(t, B.logo, B.logo + 0.4) * (1 - 0.55 * prog(t, B.logo + 0.4, B.logo + 1.6));
  const urlP = sp(t, B.url, 15, 0.7, 140);
  const ctaP = sp(t, B.cta, 16, 0.7, 140);
  const bob = Math.sin((t - B.cta - 0.6) * 5.4) * 7 * prog(t, B.cta + 0.6, B.cta + 1.0);
  const sweep = prog(t, B.url + 0.5, B.url + 1.5, EASE.inOut);
  const drift = 1 + 0.018 * prog(t, B.logo, END, EASE.lin);
  return (
    <AbsoluteFill style={{ transform: `scale(${drift})` }}>
      <div style={{ position: "absolute", top: 455, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            position: "absolute",
            top: -70,
            width: 760,
            height: 280,
            borderRadius: "50%",
            background: "radial-gradient(ellipse at center, rgba(231,28,43,0.30), rgba(255,84,32,0.11) 45%, rgba(0,0,0,0) 72%)",
            opacity: glow,
            filter: "blur(10px)",
          }}
        />
        <div style={{ transform: `scale(${0.7 + 0.3 * m})`, opacity: Math.min(1, m * 1.4), filter: m < 0.97 ? `blur(${(1 - m) * 8}px)` : undefined }}>
          <LogoLockup width={600} color={C.red} wordColor="#FFFFFF" wordReveal={word} />
        </div>
      </div>
      <KLine t={t} at={B.t6a} segs={[{ t: "مساعدك" }]} size={124} top={655} />
      <KLine t={t} at={B.t6a + 0.14} segs={[{ t: "الشخصي", c: C.or }]} size={124} top={800} />
      <SubLine t={t} at={B.t6b} text="متاح الآن داخل التطبيق" top={975} size={46} />
      {t >= B.cta - 0.05 ? (
        <div
          style={{
            position: "absolute",
            top: 1100,
            left: 40,
            right: 40,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 16,
            direction: "rtl",
            opacity: Math.min(1, ctaP * 1.3),
            transform: `translateY(${(1 - ctaP) * 40}px)`,
            filter: ctaP < 0.98 ? `blur(${(1 - ctaP) * 8}px)` : undefined,
          }}
        >
          <span style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 62, lineHeight: 1.25, color: C.or }}>حدّث الصفحة وجرّبه الحين</span>
          <span style={{ display: "inline-block", fontSize: 54, lineHeight: 1, transform: `translateY(${bob}px)` }}>👇</span>
        </div>
      ) : null}
      <div style={{ position: "absolute", top: 1232, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, urlP * 1.3), transform: `translateY(${(1 - urlP) * 36}px)` }}>
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            padding: "18px 56px 24px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.07)",
            border: "1.5px solid rgba(255,255,255,0.18)",
            boxShadow: "0 24px 60px -24px rgba(255,84,32,0.55), inset 0 1px 0 rgba(255,255,255,0.12)",
            fontFamily: FONT.latin,
            fontWeight: 700,
            fontSize: 78,
            lineHeight: 1,
            letterSpacing: "0.01em",
            color: "#fff",
            direction: "ltr",
          }}
        >
          reshape-online.com
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              width: 220,
              left: `${mix(-35, 120, sweep)}%`,
              background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.16) 50%, rgba(255,255,255,0) 100%)",
              opacity: sweep > 0 && sweep < 1 ? 1 : 0,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const TagRow: React.FC<{ t: number; out: number; items: [string, number, number][] }> = ({ t, out, items }) => {
  if (t < items[0][1] - 0.1 || t > out + 0.5) return null;
  return (
    <div style={{ position: "absolute", top: 486, left: 30, right: 30, display: "flex", justifyContent: "center", gap: 14, direction: "rtl" }}>
      {items.map(([txt, at, until]) => (
        <Tag key={txt} t={t} at={at} until={until} out={out} text={txt} />
      ))}
    </div>
  );
};

// the phone fades into the dark under the headlines while the camera is close (top edge in frame px)
const maskTop = (t: number) =>
  interpolate(t, [B.pushA, B.pushA + 0.45, B.s2out, B.s2out + 0.45, B.cam5A, B.cam5B - 0.3], [-420, 670, 670, 560, 560, -420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// ---------------------------------------------------------------- composition
/** voice: with or without the voiceover mix. at/dy: freeze one moment and lift the foreground (cover image). */
export const AssistantLaunch: React.FC<{ voice?: boolean; at?: number; dy?: number }> = ({ voice = true, at, dy = 0 }) => {
  const f = useCurrentFrame();
  const t = at ?? f / FPS;
  const cam: Cam = camAt(CAM, t);
  const light = prog(t, 0.1, 2.2, EASE.soft);
  const toEnd = prog(t, B.exitA, B.logo + 0.4, EASE.inOut);
  const on = prog(t, B.wake, B.wake + 0.3, EASE.soft);
  const sbDark = t < B.vt1 ? 1 - prog(t, T_SCROLLED, T_SCROLLED + 0.35, EASE.lin) : 0;
  const phoneOut = prog(t, B.exitA, B.exitB - 0.05, EASE.in);
  const bright = mix(0.42, 1, prog(t, 0.2, 2.4, EASE.soft)); // the phone comes out of the dark with the key light
  const sheen = t < B.wake ? mix(-0.25, 1.25, prog(t, 0.45, 3.3, EASE.inOut)) : -1;
  // subtle motion blur along the camera's travel (screen centre's speed in frame px per frame)
  const c0 = toFrame(cam, 195, MID);
  const c1 = toFrame(camAt(CAM, t + 1 / FPS), 195, MID);
  const mbx = Math.min(2.4, Math.abs(c1.x - c0.x) * 0.16);
  const mby = Math.min(2.4, Math.abs(c1.y - c0.y) * 0.16);
  const mb = mbx > 0.25 || mby > 0.25;
  const mT = maskTop(t);
  const mask = mT > -400 ? `linear-gradient(180deg, transparent 0px, transparent ${mT}px, #000 ${mT + 175}px)` : undefined;
  const flat = Math.abs(cam.rx) < 0.01 && Math.abs(cam.ry) < 0.01;
  const tf = flat
    ? `translate(${cam.vx}px, ${cam.vy}px) scale(${cam.s}) translate(${-cam.fx}px, ${-cam.fy}px)`
    : `translate(${cam.vx}px, ${cam.vy}px) perspective(2400px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) scale(${cam.s}) translate(${-cam.fx}px, ${-cam.fy}px)`;
  const phoneBottom = cam.vy + cam.s * (SCR.h + 15 - cam.fy);
  const filters = [bright < 0.999 ? `brightness(${bright})` : "", mb ? "url(#launch-mb)" : ""].filter(Boolean).join(" ");

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="launch-mb" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation={`${mbx.toFixed(2)} ${mby.toFixed(2)}`} />
        </filter>
      </svg>
      <Backdrop
        cam={cam}
        light={light * mix(1, 1.15, toEnd)}
        keyX={mix(84, 50, toEnd)}
        keyY={mix(5, 33, toEnd)}
        floor={light * (1 - phoneOut) * (1 - prog(phoneBottom, 1700, 2050, EASE.lin))}
        floorY={(phoneBottom / 1920) * 100 + 1.2}
      />
      <AbsoluteFill style={dy ? { transform: `translateY(${dy}px)` } : undefined}>
      {phoneOut < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - phoneOut, WebkitMaskImage: mask, maskImage: mask }}>
          <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: tf, filter: filters || undefined }}>
            <Phone on={on} sbDark={sbDark} rim={light * 0.9} glare={1} sheen={sheen}>
              {t >= B.wake ? <Screen t={t} /> : null}
            </Phone>
          </div>
        </AbsoluteFill>
      ) : null}
      <Bubbles t={t} />

      {/* 01 — hook */}
      <KLine t={t} at={B.l1} out={B.s1out} segs={[{ t: "كل اللي تحتاجه" }]} size={108} top={300} />
      <KLine t={t} at={B.l1 + 0.2} out={B.s1out + 0.04} segs={[{ t: "في رحلتك التدريبية" }]} size={108} top={424} />
      <KLine t={t} at={B.l2} out={B.s1out + 0.08} segs={[{ t: "صار" }, { t: "أقرب", c: C.or }, { t: "لك." }]} size={108} top={560} stagger={0.09} />

      {/* 02 — announcement */}
      <Pill t={t} at={B.pill} out={B.s2out} top={196} />
      <KLine t={t} at={B.head2} out={B.s2out} segs={[{ t: "مساعدك" }]} size={128} top={300} />
      <KLine t={t} at={B.head2 + 0.14} out={B.s2out + 0.03} segs={[{ t: "الشخصي", c: C.or }]} size={128} top={446} />
      <SubLine t={t} at={B.sub2} out={B.s2out} text="اسأله عن جدولك، تمارينك، وجباتك وتقدّمك" top={612} size={40} />

      {/* 03 — today's session */}
      <KLine t={t} at={B.head3} out={B.s3out} segs={[{ t: "تمرينك اليوم…" }]} size={102} top={226} />
      <KLine t={t} at={B.head3 + 0.22} out={B.s3out} segs={[{ t: "بضغطة وحدة.", c: C.or }]} size={102} top={344} />
      <TagRow t={t} out={B.s3out} items={[["التمارين", B.hlEx, B.hlDose], ["المجموعات والتكرارات", B.hlDose, B.hlRest], ["أوقات الراحة", B.hlRest, B.s3out - 0.6]]} />

      {/* 04 — exercise guidance */}
      <KLine t={t} at={B.head4} out={B.s4out} segs={[{ t: "اكتب اسم التمرين…" }]} size={102} top={226} />
      <KLine t={t} at={B.head4 + 0.25} out={B.s4out} segs={[{ t: "ويشرح لك.", c: C.or }]} size={102} top={344} />
      <TagRow t={t} out={B.s4out} items={[["الجرعة من جدولك", B.hlDoseB, B.hlNote], ["ملاحظة الكابتن", B.hlNote, B.hlVideo], ["فيديو الأداء", B.hlVideo, B.s4out - 0.6]]} />

      {/* 05 — more than training */}
      <KLine t={t} at={B.head5} out={B.s5out} segs={[{ t: "مساعدك يعرف" }]} size={94} top={214} />
      <KLine t={t} at={B.head5 + 0.2} out={B.s5out} segs={[{ t: "تفاصيل رحلتك.", c: C.or }]} size={94} top={322} />
      <SubLine t={t} at={B.sub5} out={B.s5out} text="إجابات من جدولك وسجلاتك" top={440} size={40} />

      {/* 06 — end card */}
      <EndCard t={t} />
      </AbsoluteFill>

      <Vignette strength={0.5} />
      <Grain opacity={0.03} />
      {at === undefined ? <Audio src={staticFile(`audio/launch/${voice ? "mix_vo" : "mix_novo"}.wav`)} /> : null}
    </AbsoluteFill>
  );
};

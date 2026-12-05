# RESHAPE — إطلاق «مساعدك الشخصي» (35.8 ث)

فيديو إعلان إطلاق المساعد الشخصي داخل تطبيق ريشيب. الشاشات لقطات حقيقية من التطبيق (بحساب تجريبي «خالد»، بدون أي بيانات عميل)، صوت سعودي، مؤثرات بدون موسيقى.

## الملفات

| File | Spec | Use |
| --- | --- | --- |
| `RESHAPE-Personal-Assistant-Launch.mp4` | 1080×1920, 60 fps, H.264 High, CRF 14, AAC 320k, −14 LUFS / ≤ −1 dBTP | Master (voice) |
| `RESHAPE-Personal-Assistant-Launch_Reels-HQ.mp4` | 1080×1920, 30 fps (frame-blended), CRF 16, AAC 256k | Instagram / TikTok / Snap upload |
| `RESHAPE-Personal-Assistant-Launch_WhatsApp.mp4` | 720×1280, 30 fps, 2-pass ~2.4 Mb/s, AAC 128k, < 16 MB | WhatsApp status / broadcast |
| `RESHAPE-Personal-Assistant-Launch_NoVO.mp4` | Same picture as master, effects + bed only (−16 LUFS) | Captions-only posts, re-voicing |
| `RESHAPE-Personal-Assistant-Launch_Thumbnail.png` / `.jpg` | 1080×1920, key text inside the 3:4 grid crop | Reel cover |

## Storyboard (as built)

| Time | Scene | On screen | Voice |
| --- | --- | --- | --- |
| 0.0–4.5 | 1 Hook | Phone in 3D tilt, warm sheen. «كل اللي تحتاجه / في رحلتك التدريبية / صار أقرب لك.» | «تبي تعرف وش تمرينك اليوم؟ أو محتار كيف تؤدي تمرين معيّن؟» |
| 4.5–9.4 | 2 Reveal | Screen wakes, pill, «مساعدك الشخصي», sub «اسأله عن جدولك، تمارينك، وجباتك وتقدّمك»; camera pushes to the assistant card on the dashboard | «الحين مع ريشيب، مساعدك الشخصي صار داخل التطبيق.» |
| 9.4–16.4 | 3 Today | Tap the «وش تمرين اليوم؟» chip → app's own view transition → busy → answer. Highlights: exercises → sets×reps → rest. Tags: التمارين / المجموعات والتكرارات / أوقات الراحة | «بضغطة وحدة، يطلع لك تمرينك بالتفصيل…» |
| 16.4–23.6 | 4 How-to | Old question deleted, «كيف أسوي العقلة الأفقية؟» typed live, send → answer: dose from the plan → coach note → performance video link | «وإذا ما تعرف طريقة تمرين، اكتب اسمه…» |
| 23.6–29.3 | 5 More | Five questions fly out of the input: وجباتي، تقدّمي، حصتي الجاية، نومي، اشتراكي. «مساعدك يعرف تفاصيل رحلتك.» | «وحتى وجباتك، وتقدّمك، وحصصك الجاية، تقدر تسأله عنها.» |
| 29.3–35.8 | 6 End | Logo hit, «مساعدك الشخصي / متاح الآن داخل التطبيق», CTA «حدّث الصفحة وجرّبه الحين 👇», reshape-online.com | «مساعدك الشخصي في ريشيب… متاح الحين.» · «حدّث الصفحة وجرّبه.» |

## Accuracy

- **Real app, not a redesign.** Every screen is a Playwright capture of reshape-online.com at 3× (mocked backend, synthetic trainee). The only live-drawn layers are the spinner, the caret and the typed question, which uses the site's font and was checked pixel-exact against a capture (`scripts/launch/calibrate_input.py`).
- **Answers.** The assistant's replies on screen are written in the server's real reply templates (`supabase/functions/api/lib.ts`, `assistAthlete`: today list `N. name — sets × reps · rest`, exercise answer `في جدولك / ملاحظة الكابتن / 🎥 فيديو الأداء`), filled with the demo plan. They are not a recording of a live server call. The coach note and video link in scene 4 are example values that print only when the coach's plan has them.
- **Claims.** Only topics the assistant actually answers (today's session, next session, exercise how-to, progress, sleep, meals, subscription). Nothing says it changes programs, replaces the coach or gives medical advice. Prescriptions, reps, rest and notes are shown exactly as in the plan.

## Editable source (repo `video/`)

| Path | Contents |
| --- | --- |
| `src/launch/AssistantLaunch.tsx` | The composition: camera keys, scenes, texts, end card |
| `src/launch/device.tsx` | Phone body, screens, live input text, rings, markers, touches |
| `src/launch/kit.tsx` | Palette, fonts, easing, camera model, headline / tag / pill components |
| `src/launch/timeline.json` | Every beat and voice cue (edit times here; audio and picture both read it) |
| `src/launch/Cal.tsx` | Calibration still for the typed text |
| `src/launch/shots.json` | Measured boxes of every screen element |
| `public/launch/v2/` | App captures |
| `public/audio/launch/` | `mix_vo.wav`, `mix_novo.wav` |
| `audio-src/launch/` | Voice takes and stems (`voice`, `effects`, `bed` FLAC) |
| `scripts/launch/` | `capture.spec.js` (Playwright capture), `stitch_dashboard.py`, `calibrate_input.py`, `build_audio.py`, `stills.mjs`, `make_deliverables.sh` |

Compositions in `src/Root.tsx`: `AssistantLaunch` (voice), `AssistantLaunchNoVO`, `AssistantLaunchThumb` (still), `LaunchCal`.

## Rebuild

```bash
cd video
python3 scripts/launch/build_audio.py
npx remotion render AssistantLaunch out/launch/master_vo.mp4 --codec=h264 --crf=14 --audio-codec=aac \
  --audio-bitrate=320k --pixel-format=yuv420p --color-space=bt709 --concurrency=4 --image-format=png
npx remotion still AssistantLaunchThumb out/launch/thumbnail.png --image-format=png
bash scripts/launch/make_deliverables.sh
```

## Audio credits

- Voice: ElevenLabs, voice «mohammed alsagr», Saudi dialect, brand said /riːˈʃeɪp/.
- Effects: ElevenLabs text-to-sound library (`public/ad/sfx`) plus UI sounds synthesized in `build_audio.py`.
- Bed: an original synthesized pad (no music, nothing licensed).

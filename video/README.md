# RESHAPE — launch reel

`reel/` is a Remotion project that renders the 24.5 s vertical reel (1080×1920, 30 fps) and its cover.

```
cd reel && npm i
npx remotion render Reel out/reel.mp4 --crf=8 --jpeg-quality=96
npx remotion still Cover out/cover.png
# loudness for Instagram
ffmpeg -i out/reel.mp4 -c:v libx264 -crf 17 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 256k -movflags +faststart reel_instagram.mp4
```

If Remotion cannot download its own browser, set `REMOTION_BROWSER=/path/to/chrome`.

- `reel/src/scenes` — Hook, Reveal, Energy, Site, Peak, End (timings in `src/Reel.tsx`)
- `reel/public` — clips, site captures, fonts, logo, audio
- `reel-src` — source clips, audio stems and capture scripts
- `deliverables/` — rendered reel and cover (the master file is too large for git)

## Caption

وش حدود قوّتك؟ 🔥
ريشيب — The Champions Chamber
نادي يقوده الكاليسثنكس، تتمرّن فيه بخطة ومع ناس تعرفهم.
قريبًا في الظهران.

سجّل اهتمامك الآن من الرابط في البايو 👆
@reshape.sa

#ريشيب #الظهران #كاليسثنكس #الشرقية #لياقة #RESHAPE #Calisthenics #Dhahran

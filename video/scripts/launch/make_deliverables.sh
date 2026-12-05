#!/usr/bin/env bash
# Delivery files for the Personal Assistant launch film, built from the rendered master.
# Run from video/ after:
#   python3 scripts/launch/build_audio.py
#   npx remotion render AssistantLaunch out/launch/master_vo.mp4 --codec=h264 --crf=14 --audio-codec=aac \
#     --audio-bitrate=320k --pixel-format=yuv420p --color-space=bt709 --concurrency=4 --image-format=png
#   npx remotion still AssistantLaunchThumb out/launch/thumbnail.png --image-format=png
set -euo pipefail
OUT=../deliverables/launch-assistant
N=RESHAPE-Personal-Assistant-Launch
M=out/launch/master_vo.mp4
mkdir -p "$OUT"
COLOR=(-colorspace bt709 -color_primaries bt709 -color_trc bt709)

# 1) Master: 1080×1920, 60 fps, voice. Same streams, moov atom moved to the front.
ffmpeg -y -v error -i "$M" -c copy -movflags +faststart "$OUT/$N.mp4"

# 2) No-voice version: identical picture, the effects + bed mix.
ffmpeg -y -v error -i "$M" -i public/audio/launch/mix_novo.wav -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "$OUT/${N}_NoVO.mp4"

# 3) Reels HQ: 30 fps (each pair of 60 fps frames blended, i.e. natural motion blur), high bitrate so
#    Instagram's own re-encode starts from a clean source.
ffmpeg -y -v error -i "$M" -vf "tmix=frames=2,fps=30" -c:v libx264 -preset slow -profile:v high -level 4.2 \
  -crf 16 -maxrate 16M -bufsize 32M -pix_fmt yuv420p "${COLOR[@]}" -c:a aac -b:a 256k -ar 48000 \
  -movflags +faststart "$OUT/${N}_Reels-HQ.mp4"

# 4) WhatsApp: 720×1280, 30 fps, two-pass ~2.4 Mb/s (about 11 MB, under WhatsApp's 16 MB limit).
VF="tmix=frames=2,fps=30,scale=720:1280:flags=lanczos"
ffmpeg -y -v error -i "$M" -vf "$VF" -c:v libx264 -preset slow -profile:v main -b:v 2400k -pass 1 \
  -passlogfile out/launch/wa2pass -an -f mp4 /dev/null
ffmpeg -y -v error -i "$M" -vf "$VF" -c:v libx264 -preset slow -profile:v main -b:v 2400k -maxrate 3600k \
  -bufsize 4800k -pass 2 -passlogfile out/launch/wa2pass -pix_fmt yuv420p "${COLOR[@]}" \
  -c:a aac -b:a 128k -ar 44100 -movflags +faststart "$OUT/${N}_WhatsApp.mp4"
rm -f out/launch/wa2pass*

# 5) Cover / thumbnail (key text kept inside the 3:4 profile-grid crop).
cp out/launch/thumbnail.png "$OUT/${N}_Thumbnail.png"
ffmpeg -y -v error -i out/launch/thumbnail.png -q:v 2 "$OUT/${N}_Thumbnail.jpg"

# Report: specs + loudness of every video.
for f in "$OUT"/*.mp4; do
  echo "== $(basename "$f")  $(du -h "$f" | cut -f1)"
  ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,codec_name,profile,bit_rate \
    -show_entries format=duration -of compact=p=0:nk=0 "$f"
  ffmpeg -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tr -s ' ' | tr '\n' ' '
  echo
done

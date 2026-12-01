#!/usr/bin/env bash
# 3D-Erklärvideo bauen: ./make3d.sh videos3d/e01 Name
set -euo pipefail
V=$1; NAME=${2:-final}
cd "$(dirname "$0")"
[ -f "$V/audio/voice.wav" ] || python3 engine/prep_audio.py "$V" 1.0
node engine3d/render3d.mjs "$V"
python3 engine/audio.py "$V"
ffmpeg -v error -y -i "$V/video_noaudio.mp4" -i "$V/audio/mix.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -crf 23 -maxrate 6M -bufsize 12M -pix_fmt yuv420p \
  -af "loudnorm=I=-14:TP=-1.0:LRA=11" -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$V/$NAME.mp4"
ls -la "$V/$NAME.mp4"  # Ziel < 50 MB (TikTok/Download)
echo "Fertig: $V/$NAME.mp4"

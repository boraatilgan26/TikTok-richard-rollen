#!/usr/bin/env bash
# Video bauen: ./make3d.sh videos2d/m01 Name   (auch für videos3d/eXX)
# Export immer 1080×1920 (Wunsch des Nutzers). Nur neu exportieren ohne Rendern: SKIP_RENDER=1 ./make3d.sh ...
set -euo pipefail
V=$1; NAME=${2:-final}
cd "$(dirname "$0")"
[ -f "$V/audio/voice.wav" ] || python3 engine/prep_audio.py "$V" 1.0
if [ "${SKIP_RENDER:-0}" != "1" ]; then
  node engine3d/render3d.mjs "$V"
  python3 engine/audio.py "$V"
fi
ffmpeg -v error -y -i "$V/video_noaudio.mp4" -i "$V/audio/mix.wav" -map 0:v -map 1:a \
  -vf "scale=1080:1920:flags=lanczos" -c:v libx264 -preset slow -crf 23 -maxrate 5M -bufsize 10M -pix_fmt yuv420p \
  -af "loudnorm=I=-14:TP=-1.0:LRA=11" -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$V/$NAME.mp4"
ls -la "$V/$NAME.mp4"  # Ziel < 50 MB (Download)
echo "Fertig: $V/$NAME.mp4"

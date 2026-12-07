#!/bin/sh
# Rebuild "One Stone", the demo of the Marvel Style, from scratch: sh build.sh
# Everything generated goes to $OUT (default: ./out in the film's project folder; a temp folder when run from a
# style's demo/ folder), so the source folder is never changed. FINAL = where the finished film goes.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
case "$HERE" in
  */demo) OUT=${OUT:-${TMPDIR:-/tmp}/marvel-style-demo}; FINAL=${FINAL:-$OUT/test.mp4} ;;
  *)      OUT=${OUT:-$HERE/out}; FINAL=${FINAL:-$HERE/one-stone.mp4} ;;
esac
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
export LIB OUT
mkdir -p "$OUT/voice"
PY="$LIB/.venv/bin/python"
cd "$LIB"
"$PY" core/audio/sampler.py --need "$HERE/audio/score.py"                                   # sample libraries first
"$PY" core/tts/tts.py "$HERE/lines.json" "$OUT/voice"                                       # 1. narration (Kokoro am_onyx)
"$PY" core/tts/asr_check.py "$HERE/lines.json" "$OUT/voice" --lang en --model small.en      # 2. every line transcribes back
"$PY" "$HERE/tools/timeline.py"                                                             # 3. word timings → captions
node core/render/events.mjs "$HERE" --size 1080x1920 --out "$OUT/events.json"                # 4. sound events from the page
"$PY" "$HERE/audio/score.py"                                                                # 5. score
"$PY" "$HERE/audio/mix.py"                                                                  # 6. voice + foley + ambience + score
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1080x1920 --out "$OUT/video.mp4"   # 7. picture
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$FINAL" 30 0                          # 8. mux, −14 LUFS (grain is in the page)
"$PY" core/render/srt.py "$OUT/cues.json" "$(dirname "$FINAL")/subtitles_en.srt"              # 9. subtitles (also burned in)
echo "film: $FINAL"

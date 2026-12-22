#!/bin/bash
# Build an independently playable, range-seekable MP4 of the release. The
# leading moov index lets the native decoder start before the download ends.
set -euo pipefail
master=${1:+$(realpath "$1")}
cd "$(dirname "$0")/.."
release=$(sed -n "s|.*const filmRoot = 'music-video/assets/film/\([0-9a-f]*\)/';.*|\1|p" player.js)
[[ "${#release}" == 12 ]]
mkdir -p stream
out=stream/true-nature-$release.mp4
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
d=assets/film/$release/wide
# The clean master avoids a second generation of compression during a
# studio release. A checkout alone can still rebuild from its widest track.
if [[ $# -gt 0 ]]; then
  ln -s "$master" "$work/master.mp4"
else
  cat "$d/start.mp4" "$d"/[0-9][0-9].m4s > "$work/master.mp4"
fi
focus=$(python3 -c "import runpy; print(runpy.run_path('studio/stage-player.py')['detail_map']('direct'))")
ffmpeg -v error -nostdin -xerror -threads 3 -i "$work/master.mp4" -i assets/true-nature.mp3 \
  -map 0:v:0 -map 1:a:0 -map_metadata -1 -c:v libx264 -preset medium -threads 3 -filter_threads 1 \
  -vf "scale=1920:1080:flags=lanczos,setsar=121/80:max=200,$focus" -pix_fmt yuv420p -profile:v high -level:v 4.0 \
  -b:v 255k -maxrate 355k -bufsize 490k -g 120 -sc_threshold 0 -flags +cgop \
  -x264-params 'aq-mode=2:aq-strength=0.84:rc-lookahead=48:me=hex:subme=8:deblock=1,1:trellis=2:psy-rd=0.5,0:ipratio=1.65' \
  -video_track_timescale 15360 -c:a aac -b:a 88k -ar 48000 -ac 2 -movflags +faststart \
  -metadata title='True Nature' "$work/direct.mp4"
# Give the first closed GOP a separate budget. The illuminated waterfall
# and moving gulls need more bits than a typical four seconds of the film.
# Match SPS/PPS and decoder delay, then copy all remaining samples.
ln -s "$work/master.mp4" "$work/first.mp4"
(
  cd "$work"
  ffmpeg -v error -nostdin -xerror -threads 2 -i first.mp4 -map 0:v:0 -map_metadata -1 -an -filter_threads 1 \
    -vf 'scale=1920:1080:flags=lanczos,setsar=121/80:max=200,addroi=1248:80:400:208:-0.23,addroi=1168:32:592:272:-0.08,addroi=336:384:160:304:-0.105' \
    -c:v libx264 -profile:v high -level:v 4.0 -pix_fmt yuv420p -preset medium -threads 1 -g 120 -sc_threshold 0 -flags +cgop \
    -b:v 375k -maxrate 460k -bufsize 562k \
    -x264-params 'deblock=1,1:aq-mode=2:aq-strength=0.6:chroma-qp-offset=-2:psy=0:ipratio=1.0:fast-pskip=0:me=umh:subme=9:trellis=2:partitions=all:rc-lookahead=56:zones=0,0,b=0.84/1,34,b=1.05/35,119,b=1.0' \
    -frames:v 120 -video_track_timescale 15360 -movflags +faststart lead.mp4
  ffmpeg -nostdin -v error -xerror -ss 4 -i direct.mp4 -map 0:v -an -c copy -video_track_timescale 15360 tail.mp4
  avc_config() {
    ffprobe -v error -select_streams v:0 -show_entries stream=extradata_hash -show_data_hash sha256 -of csv=p=0 "$1"
  }
  test "$(avc_config lead.mp4)" = "$(avc_config tail.mp4)"
  printf 'file lead.mp4\nfile tail.mp4\n' > join.txt
  ffmpeg -nostdin -v error -xerror -f concat -safe 1 -auto_convert 0 -i join.txt -i direct.mp4 \
    -map 0:v -map 1:a -map_metadata -1 -c copy -video_track_timescale 15360 -movflags +faststart -metadata title='True Nature' joined.mp4
  test "$(wc -c < joined.mp4)" -lt 12500000
  mv joined.mp4 direct.mp4
)
ffprobe -v error -show_entries 'stream=codec_name,nb_frames,width,height,display_aspect_ratio,duration,start_time,avg_frame_rate' -of compact "$work/direct.mp4"
test "$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "$work/direct.mp4")" = 8300
mv "$work/direct.mp4" "$out"

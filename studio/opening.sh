#!/usr/bin/env bash
# Build the two-second lean opener from the supplied release's highest-quality stream.
# Run with the active film directory as $1 and an empty output directory as $2.
# This changes no manifests or repository files.
set -euo pipefail
input=$(realpath "$1")
mkdir -p "$2"
cd "$2"
temp_dir=$(mktemp -d)
trap 'rm -rf "$temp_dir"' EXIT
cat "$input"/wide/{start.mp4,00.m4s,01.m4s} > "$temp_dir/master.mp4"
# Reserve detail in the flight path and spray. Grade surrounding sky separately
# so the animated feather tips survive even when the rest is heavily quantized.
ffmpeg -nostdin -v error -xerror -threads 1 -i "$temp_dir/master.mp4" -map 0:v:0 -map_metadata -1 -map_chapters -1 -an -sn -dn -filter_threads 1 \
 -vf 'fps=15:round=up,scale=1920:1080:flags=lanczos,setsar=121/80:max=200,addroi=1240:128:220:158:-0.53,addroi=1248:80:352:200:-0.25,addroi=1168:32:528:272:-0.12,addroi=336:384:160:304:-0.08' \
 -c:v libx264 -profile:v high -level:v 4.0 -pix_fmt yuv420p -preset fast -threads 1 -g 30 -sc_threshold 0 -flags +cgop -fps_mode passthrough \
 -b:v 258k -maxrate 317k -bufsize 415k \
 -x264-params 'b-pyramid=none:deblock=2,2:aq-mode=2:aq-strength=0.6:psy=0:ipratio=1.0:fast-pskip=0:me=umh:subme=9:trellis=2:partitions=all:rc-lookahead=37:zones=0,0,b=0.88/1,8,b=1.39/9,15,b=1.08/16,29,b=0.88' \
 -frames:v 30 -f hls -hls_segment_type fmp4 -hls_time 2 -hls_list_size 0 -hls_segment_options video_track_timescale=15360 -hls_playlist_type vod -hls_flags independent_segments -hls_segment_filename '%02d.m4s' index.m3u8
python3 - "$input/lean/init.mp4" <<'PY'
from pathlib import Path
import struct,sys
original=Path(sys.argv[1]).read_bytes()
h=bytearray(Path('init.mp4').read_bytes())
o=original.index(b'btrt')
h[o+12:o+16]=original[o+12:o+16]
assert original==h
f=Path('00.m4s').read_bytes()
assert len(f)<=65000
pos=struct.unpack_from('>I',f)[0]
assert f[pos+4:pos+9]==b'sidx\x01'
assert struct.unpack_from('>IQ',f,pos+16)==(15360,0)
assert struct.unpack_from('>I',f,pos+44)==(30720,)
assert struct.unpack_from('>I',f,f.index(b'trun')+8)==(30,)
PY
sha256sum 00.m4s

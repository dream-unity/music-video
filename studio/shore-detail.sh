#!/usr/bin/env bash
# Re-encode 2–14 seconds from this release’s most detailed stream. Use
# a single encoder thread to keep ABR and GOP boundaries repeatable.
# Arguments are the active film directory, output directory and optional full master.
set -euo pipefail
src=$(realpath "$1")
studio=$(dirname "$(realpath "$0")")
master=${3:+$(realpath "$3")}
mkdir -p "$2"
cd "$2"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
if [[ -n "$master" ]]; then
    ffmpeg -v error -nostdin -xerror -i "$master" -map 0:v:0 -frames:v 600 -an -c copy -map_metadata -1 -map_chapters -1 "$work/wide.mp4"
else
    cat "$src"/wide/{start.mp4,00.m4s,01.m4s,02.m4s,03.m4s} > "$work/wide.mp4"
fi
focus=$(python3 - "$studio/stage-player.py" <<'FOCUS'
import runpy,sys
print(runpy.run_path(sys.argv[1])['detail_map']('cascade'))
FOCUS
)
# Give the spray, ring, sea and bright section of the sky an explicit
# quantization budget. Use 20 seconds for rate control, keeping only seconds 2–14.
ffmpeg -v error -nostdin -xerror -threads 1 -i "$work/wide.mp4" -map 0:v:0 -map_metadata -1 -map_chapters -1 -an -sn -dn -filter_threads 1 \
 -vf "fps=15:round=up,scale=1920:1080:flags=lanczos,setsar=121/80:max=200,hqdn3d=0.3:0.5:1.2:1.2,$focus" \
 -c:v libx264 -profile:v high -level:v 4.0 -pix_fmt yuv420p -preset fast -threads 1 -g 30 -sc_threshold 0 -flags +cgop -fps_mode passthrough \
 -b:v 311k -maxrate 323k -bufsize 428k \
 -x264-params 'b-pyramid=none:deblock=2,2:aq-mode=2:aq-strength=0.70:psy=0:me=umh:subme=9:trellis=2:partitions=all:ipratio=1.38:rc-lookahead=42' \
 -frames:v 300 -f hls -hls_segment_type fmp4 -hls_time 2 -hls_list_size 0 -hls_segment_options video_track_timescale=15360 -hls_playlist_type vod -hls_flags independent_segments -hls_segment_filename "$work/%02d.m4s" "$work/index.m3u8"
python3 - "$src/lean" "$work" <<'PY'
from pathlib import Path
import struct,math,sys
base,d=map(Path,sys.argv[1:])
head=bytearray((d/'init.mp4').read_bytes())
ref=(base/'init.mp4').read_bytes()
at=ref.index(b'btrt')
# The short pass has a different buffer size and max/average rates.
# Ignore only btrt fields. Keep AVC config, edit list and timescale identical.
assert head.index(b'btrt')==at and ref[at-4:at]==(20).to_bytes(4,'big')
head[at+4:at+16]=ref[at+4:at+16]
assert head==ref
sizes=[]
for index in [1,2]:
    offsets=[]
    group=b''
    for pos in range(3):
        number=3*index-2+pos
        data=(d/f'{number:02d}.m4s').read_bytes()
        skip=struct.unpack_from('>I',data)[0]
        assert data[skip+4:skip+9]==b'sidx\x01'
        assert struct.unpack_from('>IQ',data,skip+16)==(15360,number*30720)
        assert struct.unpack_from('>I',data,skip+44)==(30720,)
        assert struct.unpack_from('>I',data,data.index(b'trun')+8)==(30,)
        if pos:
            offsets.append(len(group))
        group+=data[skip:] if pos else data
    assert len(group)*8/6<355000
    sizes.append(len(group))
    print(f'lean/{index:02d}.m4s',len(group),'bytes, seekOffsets',offsets)
    Path(f'{index:02d}.m4s').write_bytes(group)
total=sum(p.stat().st_size for p in base.glob('*.m4s') if p.name not in ('01.m4s','02.m4s'))+sum(sizes)
print('AVERAGE-BANDWIDTH',math.ceil(total*240/8300))
PY
sha256sum 01.m4s 02.m4s

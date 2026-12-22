#!/usr/bin/env bash
# Re-encode 2–14 seconds from this release’s most detailed stream. Use
# a single encoder thread to keep ABR and GOP boundaries repeatable.
# Arguments are the active film directory and an empty output directory.
set -euo pipefail
src=$(realpath "$1")
mkdir -p "$2"
cd "$2"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cat "$src"/wide/{start.mp4,00.m4s,01.m4s,02.m4s,03.m4s} > "$work/wide.mp4"
# Give the spray, ring, sea and bright section of the sky an explicit
# quantization budget. Encode a guard GOP on both sides, keeping neither.
ffmpeg -v error -nostdin -xerror -threads 2 -i "$work/wide.mp4" -map 0:v:0 -map_metadata -1 -map_chapters -1 -an -sn -dn -filter_threads 1 \
 -vf 'fps=15:round=up,scale=1920:1080:flags=lanczos,setsar=121/80:max=200,addroi=758:144:400:412:-0.044,addroi=334:356:180:316:-0.06,addroi=520:574:1280:336:-0.048,addroi=1160:0:736:330:-0.042' \
 -c:v libx264 -profile:v high -level:v 4.0 -pix_fmt yuv420p -preset fast -threads 1 -g 30 -sc_threshold 0 -flags +cgop -fps_mode passthrough \
 -b:v 295k -maxrate 308k -bufsize 390k \
 -x264-params 'b-pyramid=none:deblock=2,2:aq-mode=2:psy=0:me=umh:subme=9:trellis=2:partitions=all:rc-lookahead=42:aq-strength=0.86:ipratio=1.62:zones=0,29,b=0.70/30,59,b=1.08/60,209,b=1.0' \
 -frames:v 240 -f hls -hls_segment_type fmp4 -hls_time 2 -hls_list_size 0 -hls_segment_options video_track_timescale=15360 -hls_playlist_type vod -hls_flags independent_segments -hls_segment_filename "$work/%02d.m4s" "$work/index.m3u8"
python3 - "$src/lean" "$work" <<'PY'
from pathlib import Path
import struct,math,sys
base,d=map(Path,sys.argv[1:])
head=bytearray((d/'init.mp4').read_bytes())
ref=(base/'init.mp4').read_bytes()
at=ref.index(b'btrt')
head[at+12:at+16]=ref[at+12:at+16]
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
    assert len(group)*8/6<324487
    sizes.append(len(group))
    print(f'lean/{index:02d}.m4s',len(group),'bytes, seekOffsets',offsets)
    Path(f'{index:02d}.m4s').write_bytes(group)
total=sum(p.stat().st_size for p in base.glob('*.m4s') if p.name not in ('01.m4s','02.m4s'))+sum(sizes)
print('AVERAGE-BANDWIDTH',math.ceil(total*240/8300))
PY
sha256sum 01.m4s 02.m4s

#!/usr/bin/env python3
"""Build the review movie as a disposable copy of the real web player.

Run in the music-video checkout with Python 3, FFmpeg 7, Node 22 and
CHROME_BIN pointing at a local Chrome executable. Only a new temporary
directory is written. Nothing here can publish or update the live player.
"""

import argparse
import base64
import concurrent.futures
import hashlib
import json
import math
from pathlib import Path
import re
import shutil
import struct
import subprocess
import tempfile
from typing import NamedTuple

ROOT = Path(__file__).resolve().parents[1]
FPS = 30
FRAMES = 8300
CLOCK = 15360
GOP = 2 * FPS
# The opener is one closed GOP. Later requests bundle up to three GOPs to
# cut network round trips while retaining precise two-second seek points.
STARTS = [0] + list(range(GOP, FRAMES, 3 * GOP))
BOUNDARIES = list(zip(STARTS, STARTS[1:] + [FRAMES]))


class Variant(NamedTuple):
    width: int
    height: int
    sar: str
    level: str
    fps: int
    rate: int  # kbps
    peak: int  # VBV maxrate in kbps
    buffer: int  # kbits
    threads: int
    opening_rate: int
    opening_weight: float


# All four renditions display the same 121:45 canvas.
# The three 1920-wide encodes use non-square samples to fit AVC Level 4.0.
VARIANTS = {
    'lean': Variant(1920, 1080, '121/80', '4.0', 15, 300, 317, 415, 2, 205, 0.78),
    'flow': Variant(1920, 1080, '121/80', '4.0', 15, 900, 1000, 1250, 2, 610, 0.78),
    'small': Variant(1920, 1080, '121/80', '4.0', 30, 2700, 3200, 4100, 3, 1510, 0.62),
    'wide': Variant(2904, 1080, '1/1', '5.0', 30, 5200, 6600, 8800, 5, 3900, 0.49),
}


def verify(value, message):
    if not value:
        raise ValueError(message)


def probe(path, fields, data=None):
    command = ['ffprobe', '-v', 'error', '-show_entries', fields, '-of', 'json', str(path)]
    return json.loads(subprocess.check_output(command, input=data))


def check_avif(path):
    data = path.read_bytes()
    ispe = data.find(b'ispe')
    verify(data[4:12] == b'ftypavif' and ispe > 0 and
           struct.unpack_from('>II', data, ispe+8) == (2904, 1080), f'Invalid AVIF dimensions in {path.name}')


def check_master(path):
    info = probe(path, 'stream=codec_type,nb_frames,start_time,duration,avg_frame_rate,width,height,time_base')
    videos = [i for i in info['streams'] if i['codec_type'] == 'video']
    verify(len(videos) == 1, 'The master needs exactly one video stream')
    video = videos[0]
    verify(video.get('nb_frames') == str(FRAMES) and video['avg_frame_rate'] == f'{FPS}/1',
           f'Expected {FRAMES} frames at {FPS} fps')
    verify((video['width'], video['height']) == VARIANTS['wide'][:2], 'Expected 2904 × 1080 master')
    verify(video['time_base'] == f'1/{CLOCK}' and abs(float(video['duration']) - FRAMES / FPS) < 1 / CLOCK,
           'Incorrect master clock or duration')
    verify(float(video['start_time']) == 0, 'Video must start at zero')
    for poster in ['coast-hd.avif', 'coast-economy.avif']:
        check_avif(ROOT / 'assets' / poster)
    for version in ['true-nature.mp3', 'true-nature-stream.mp3', 'true-nature-lite.mp3']:
        song = ROOT / 'assets' / version
        seconds = float(probe(song, 'format=duration')['format']['duration'])
        verify(abs(seconds - FRAMES / FPS) < 1 / FPS, f'Song length mismatch in {song.name}')


def normalize_header(header):
    # FFmpeg compensates B-frame reordering with the media edit. A separate
    # initial *empty* edit can delay the first frame on both HLS and MSE.
    # Clear only that empty edit. Reject unsupported box layouts.
    buf = bytearray(header)
    pos = buf.find(b'elst')
    verify(pos >= 4 and buf[pos + 4] == 0, 'Missing version 0 MP4 edit list')
    count, duration, time = struct.unpack_from('>IIi', buf, pos + 8)
    if duration != 0:
        verify(count == 2 and time == -1 and duration < 100, 'Unexpected edit layout')
        struct.pack_into('>I', buf, pos + 12, 0)
    return bytes(buf)


def package_fragments(raw, out):
    """Write one HLS segment per request, keeping the internal random access points."""
    playlist = (raw / 'index.m3u8').read_text()
    parts = re.findall(r'#EXTINF:([.0-9]+),\s+([0-9]+\.m4s)', playlist)
    verify(len(parts) == math.ceil(FRAMES / GOP), 'Unexpected closed GOP count')
    prefix = playlist.split('#EXTINF:', 1)[0]
    verify('#EXT-X-INDEPENDENT-SEGMENTS' in prefix and '#EXT-X-TARGETDURATION:2\n' in prefix
           and 'URI="init.mp4"' in prefix, 'Unexpected fMP4 playlist layout')
    prefix = prefix.replace('#EXT-X-TARGETDURATION:2\n', '#EXT-X-TARGETDURATION:6\n')
    lines = [prefix.replace('URI="init.mp4"', 'URI="start.mp4"')]
    for index, (start, end) in enumerate(BOUNDARIES):
        name = f'{index:02d}.m4s'
        with (out / name).open('wb') as merged:
            for first in range(start, end, GOP):
                duration, fragment = parts[first // GOP]
                count = min(GOP, end - first)
                verify(abs(float(duration) - count / FPS) < 1e-6, f'Bad GOP duration in {fragment}')
                data = (raw / fragment).read_bytes()
                # Only the segment type is shared. Each sidx is relative to
                # its own moof/mdat, so the time and byte offsets stay valid.
                size = int.from_bytes(data[:4], 'big')
                verify(data[4:8] == b'styp' and 8 <= size <= len(data) - 52
                       and data[size + 4:size + 9] == b'sidx\x01', f'Unexpected fragment {fragment}')
                scale, timestamp = struct.unpack_from('>IQ', data, size + 16)
                length, = struct.unpack_from('>I', data, size + 44)
                verify(scale == CLOCK and timestamp * FPS == first * CLOCK
                       and length * FPS == count * CLOCK, f'Incorrect seek index in {fragment}')
                merged.write(data if first == start else data[size:])
        lines.append(f'#EXTINF:{(end - start) / FPS:.6f},\n{name}\n')
    lines.append('#EXT-X-ENDLIST\n')
    (out / 'index.m3u8').write_text(''.join(lines))


def detail_map(name):
    """Allocate bits by subject at shot boundaries without touching the pixels.

    All coordinates refer to the 1920 x 1080 coded frame. Each branch is a
    reference to the same picture with its own x264 ROI metadata. Keeping all
    branches on one frame clock avoids duplicate pictures at scene changes.
    """
    # The order within each region list matters: the most specific wins.
    ring = (752, 96, 416, 592, 3.5)
    falls = (300, 332, 200, 336, 6 if name == 'cascade' else 3)
    shore = (32, 530, 392, 330, 2.4)
    water = (545, 555, 1344, 275, 3 if name == 'cascade' else 1.8)
    sky = (1160, 38, 608, 320, 2.5)
    island = (1200, 386, 710, 380, 3.5)
    fields = {
        'shore': [falls, ring, sky, shore, water],
        'rain': [ring, (16, 474, 662, 380, 3), falls, sky, water],
        'sea': [ring, (1160, 150, 746, 584, 3.4), falls, shore],
        'herd': [(1330, 546, 555, 218, 6.6), (1240, 300, 656, 384, 4.8),
                 (1090, 0, 492, 235, 3.5), ring, falls, shore],
        'forest': [ring, island, shore, falls, sky],
        'ice': [(1160, 412, 744, 376, 5), ring, falls, shore, water],
        'village': [ring, (1200, 425, 712, 292, 3.4), shore, sky, falls],
        'hands': [(742, 238, 445, 304, 6.3), ring, sky, falls, water]
    }
    changes = [(0, 'shore'), (18, 'rain'), (58, 'sea'), (78, 'forest'),
               (108, 'herd'), (144, 'forest'), (164, 'ice'),
               (208, 'village'), (246, 'hands')]
    scale = {'lean': 1, 'flow': .74, 'small': .46, 'direct': 1, 'cascade': 1}[name]
    commands = ';'.join(f'{at} streamselect@focus map {list(fields).index(label)}'
                        for at, label in changes)
    sources = ''.join(f'[i{i}]' for i in range(len(fields)))
    outputs = ''.join(f'[o{i}]' for i in range(len(fields)))
    branches = []
    for i, regions in enumerate(fields.values()):
        filters = ','.join(f'addroi={x}:{y}:{w}:{h}:-{strength*scale/51:.5f}'
                           for x,y,w,h,strength in regions)
        branches.append(f'[i{i}]{filters}[o{i}]')
    return ';'.join([f"sendcmd=c='{commands}',split={len(fields)}{sources}", *branches,
                     f'{outputs}streamselect@focus=inputs={len(fields)}:map=0'])


def encode(master, root, name):
    variant = VARIANTS[name]
    width, height, sar, level, fps = variant[:5]
    # BOUNDARIES and the sidx checks remain in 30 fps master units. Only
    # the packet counts, sample durations and encoder zones are per tier.
    stride = FPS // fps
    verify(FPS % fps == 0 and CLOCK % fps == 0 and FRAMES % stride == 0 and GOP % stride == 0,
           f'Unaligned frame rate for {name}')
    gop = GOP // stride
    frames = FRAMES // stride
    out = root / name
    out.mkdir()
    raw = out / 'parts'
    raw.mkdir()
    # Only the two-second opening shares a special first-paint budget.
    # The following shot receives the normal rate, including on phones.
    # The default setsar denominator limit rounds 121:80, skewing the
    # circles during quality changes. Keep the exact display geometry.
    filters = [f'scale={width}:{height}:flags=lanczos', f'setsar={sar}:max=200']
    # Preserve AVC headers across releases, including the chroma QP offset.
    tuning = 'aq-mode=3:aq-strength=0.82:deblock=-1,-1:subme=8:trellis=2'
    if fps == 15:
        # Keep frames 0, 2, 4, ... of each closed GOP. One B-frame delay
        # at 15 fps matches the 30 fps decoder delay of two samples. This
        # keeps DTS continuous even across a switch between frame rates.
        filters.insert(0, 'fps=15:round=up')
        tuning = ('b-pyramid=none:deblock=1,1:aq-mode=2:aq-strength=0.82:'
                  'chroma-qp-offset=2:psy-rd=0.46,0:me=umh:subme=9:trellis=2:partitions=all:'
                  'ipratio=1.65:rc-lookahead=42')
    if name != 'wide':
        filters.append(detail_map(name))
    encoder = [
        'ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-threads', '1',
        '-i', str(Path(master).resolve()), '-map', '0:v:0', '-map_metadata', '-1', '-map_chapters', '-1',
        '-an', '-sn', '-dn', '-filter_threads', '1',
        '-vf', ','.join(filters),
        '-c:v', 'libx264', '-profile:v', 'high', '-level:v', level, '-pix_fmt', 'yuv420p',
        '-preset', 'fast' if fps == 15 else 'medium', '-threads', str(variant.threads),
        '-g', str(gop), '-sc_threshold', '0',
        '-flags', '+cgop', '-fps_mode', 'passthrough',
    ]
    output = [
        '-f', 'hls', '-hls_segment_type', 'fmp4', '-hls_time', '2', '-hls_list_size', '0',
        '-hls_segment_options', f'video_track_timescale={CLOCK}',
        '-hls_playlist_type', 'vod', '-hls_flags', 'independent_segments',
        '-hls_segment_filename', '%02d.m4s', 'index.m3u8'
    ]

    def write(target, bitrate, params, opener=False):
        options = ['-b:v', f'{bitrate}k', '-maxrate', f'{variant.peak}k', '-bufsize', f'{variant.buffer}k']
        settings = ':'.join(filter(None, (tuning, params)))
        if settings:
            options += ['-x264-params', settings]
        if opener:
            options += ['-frames:v', str(gop)]
        subprocess.run(encoder + options + output, cwd=target, check=True)

    write(raw, variant.rate, '')
    # The opening dissolve sits over an already decoded print. Budget the
    # first keyframe separately, preserving movement in the first 400 ms.
    # Require an identical decoder configuration and identical sample clock.
    with tempfile.TemporaryDirectory() as folder:
        lead = Path(folder)
        early = 12 // stride
        zones = f'0,0,b={variant.opening_weight}/1,{early},b=1.12/{early+1},{gop-1},b=1.1'
        write(lead, variant.opening_rate, 'ipratio=1.0:fast-pskip=0:zones=' + zones, opener=True)
        base = (raw / 'init.mp4').read_bytes()
        intro = bytearray((lead / 'init.mp4').read_bytes())
        # The last field of the btrt box describes average bitrate only.
        offset = base.find(b'btrt')
        verify(offset > 0, 'Missing bitrate box')
        intro[offset+12:offset+16] = base[offset+12:offset+16]
        verify(intro == base, 'Opener requires a different decoder configuration')
        shutil.copyfile(lead / '00.m4s', raw / '00.m4s')
    (raw / 'init.mp4').replace(out / 'init.mp4')
    header = normalize_header((out / 'init.mp4').read_bytes())
    (out / 'start.mp4').write_bytes(header)
    package_fragments(raw, out)
    shutil.rmtree(raw)
    content = (out / 'index.m3u8').read_text()
    entries = re.findall(r'#EXTINF:([.0-9]+),\s+([0-9]+\.m4s)', content)
    verify(len(entries) == len(BOUNDARIES), f'{name} segment count')
    film = bytearray(header)
    rates = []
    for i, ((duration, item), (first, end)) in enumerate(zip(entries, BOUNDARIES)):
        verify(item == f'{i:02d}.m4s', f'Unexpected segment {item}')
        verify(abs(float(duration) - (end - first) / FPS) < 0.000001, 'Playlist duration mismatch')
        chunk = (out / item).read_bytes()
        rates.append(len(chunk) * 8 * FPS / (end - first))
        film.extend(chunk)
    details = probe('pipe:0',
        'stream=codec_name,profile,level,width,height,sample_aspect_ratio,display_aspect_ratio,'
        'start_time,time_base:packet=pts,dts,duration,flags', film)
    verify(len(details['streams']) == 1, 'Expected silent video track')
    stream = details['streams'][0]
    verify(stream['codec_name'] == 'h264' and stream['profile'] == 'High' and
           stream['level'] == int(level.replace('.', '')), 'MSE format mismatch')
    verify(stream['width'] == width and stream['height'] == height, 'Invalid dimensions')
    verify(stream['sample_aspect_ratio'] == sar.replace('/', ':') and stream['display_aspect_ratio'] == '121:45',
           f'{name} presentation geometry mismatch')
    verify(float(stream['start_time']) == 0 and stream['time_base'] == f'1/{CLOCK}', 'Incorrect movie clock')
    packets = details['packets']
    ticks = CLOCK // fps
    verify(len(packets) == frames, f'{name} incorrect frame count')
    verify(packets[0]['dts'] == -2 * CLOCK // FPS, f'{name} incompatible decoder delay')
    verify(all(p['duration'] == ticks for p in packets), f'{name} incorrect frame duration')
    for first in range(0, frames, gop):
        end = min(first + gop, frames)
        group = packets[first:end]
        verify('K' in group[0]['flags'] and group[0]['pts'] == first * ticks, 'Missing leading keyframe')
        verify(sorted(p['pts'] for p in group) == list(range(first * ticks, end * ticks, ticks)),
               f'{name} frame gap, overlap or timestamp drift at {first}')
    for before, after in zip(packets, packets[1:]):
        verify(after['dts'] - before['dts'] == ticks, 'Broken decoder timeline')
    # HLS bandwidth excludes the unusually short opening segment per its
    # target duration window. The final 4.67 s fragment is still included.
    maxbps = math.ceil(max(rates[1:]))
    avgbps = math.ceil((len(film) - len(header)) * 8 * FPS / FRAMES)
    codec = 'avc1.6400' + format(stream['level'], '02x')
    entry = (f'#EXT-X-STREAM-INF:BANDWIDTH={maxbps},AVERAGE-BANDWIDTH={avgbps},'
             f'RESOLUTION={width}x{height},FRAME-RATE={fps:.3f},CODECS="{codec}"\n'
             f'{name}/index.m3u8?v=2\n')
    print(f'{name}: {len(entries)} shards, {len(packets)} frames, {len(film)} bytes, '
          f'{avgbps} bps average, {maxbps} bps peak', flush=True)
    return name, base64.b64encode(header).decode('ascii'), entry


def extended_smoke_check(module):
    """Keep the usual player tests and measure settled playback separately."""
    source = (ROOT / 'check-playback.mjs').read_text()
    marker = 'const quality=v.getVideoPlaybackQuality();'
    verify(source.count(marker) == 1, 'Smoke-test hook changed')
    # Only instrument the disposable Chrome test, never the player.
    sample = """
  jump(28.5);
  await until(()=>audio.currentTime>29 && audio.currentTime<30 && sync() && !v.paused,'Gull cue');
  const baseline=v.getVideoPlaybackQuality(), errors=[];
  for(let k=0;k<20;k++){
    await wait(100);
    errors.push(Math.abs(v.currentTime-audio.currentTime));
  }
  const settled=v.getVideoPlaybackQuality();
  const interval = {
    width:v.videoWidth, samples:errors.length,
    frames:settled.totalVideoFrames-baseline.totalVideoFrames,
    dropped:settled.droppedVideoFrames-baseline.droppedVideoFrames,
    maxDriftMs:Math.round(1000*Math.max(...errors))
  };
  // Allow 10% scheduling slack at the slowest tier (15 fps for 2 seconds).
  if(interval.frames-interval.dropped<27 || interval.maxDriftMs>175) throw Error(JSON.stringify(interval));
    """
    marker2 = 'return {width:innerWidth,firstAudio,'
    verify(source.count(marker2) == 1, 'Smoke-test reporting changed')
    source = source.replace(marker, marker + sample)
    source = source.replace(marker2, marker2 + 'gullCue:interval,')
    (module / 'check-playback.mjs').write_text(source)


def compact_still(source, target):
    """Produce the same cue in AVIF for connections too slow for a video tier."""
    # Retry only unusually detailed frames, always from the original WebP.
    for crf in range(51, 64, 2):
        subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-nostdin', '-y', '-threads', '1',
                        '-i', str(source), '-map', '0:v:0', '-filter_threads', '1',
                        '-c:v', 'libaom-av1', '-crf', str(crf), '-b:v', '0', '-pix_fmt', 'yuv420p',
                        '-still-picture', '1', '-row-mt', '1', '-threads', '2', '-cpu-used', '6',
                        '-frames:v', '1', str(target)], check=True)
        if target.stat().st_size <= 90_000:
            check_avif(target)
            return
    raise ValueError(f'AVIF cue {target.name} exceeds 90 kB')


def sequence(master, film, player):
    """One full-resolution print per lyric or interlude in two formats."""
    interludes = json.loads(re.search(r'const interludes = (\[.*?\]);', player)[1])
    score = ROOT / 'studio/timings/lyrics.tsv'
    onsets = sorted(interludes + [float(line.split('\t')[1]) for line in score.read_text().splitlines()])
    verify(len(onsets) == len(set(onsets)) == 80, 'Review the alternate sequence when changing lyrics')
    # Sample within the phrase. Place "impact" before the dust cloud and
    # hold the instant of contact until the first branch emerges.
    take = {143.1: 143.35, 145.4: 146.2, 267: 267.2, 271.77: 274.4}
    frames = [round(FPS*take.get(t, t+min(1.4, (end-t)*.43)))
              for t, end in zip(onsets, onsets[1:]+[FRAMES/FPS])]
    verify(len(set(frames)) == len(frames) and frames == sorted(frames), 'Invalid print timing')
    directory = film / 'frames'
    directory.mkdir()
    stills = film / 'stills'
    stills.mkdir()
    select = 'select=' + '+'.join(f'eq(n\\,{n})' for n in frames)
    subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-nostdin', '-threads', '1',
                    '-i', str(master), '-map', '0:v:0', '-filter_threads', '1',
                    '-vf', select, '-fps_mode', 'vfr', '-c:v', 'libwebp', '-quality', '56',
                    '-compression_level', '4', '-threads', '1', '-start_number', '0',
                    str(directory / 'take-%03d.webp')], check=True)
    for i, t in enumerate(onsets):
        path = directory / f'take-{i:03d}.webp'
        data = path.read_bytes()
        vp8 = data.find(b'VP8 ')
        verify(0 < vp8 and struct.unpack_from('<HH', data, vp8+14) == (2904, 1080), 'Bad cue print')
        cue = str(round(t*100))
        webp = path.rename(directory / f'{cue}.webp')
        compact_still(webp, stills / f'{cue}.avif')
    print(f'Prepared {len(onsets)} alternate cue prints in WebP and AVIF', flush=True)


def detail_opening(film, variants, master):
    """Protect moving detail in the lean stream without a larger first key."""
    with tempfile.TemporaryDirectory() as work:
        subprocess.run(['bash', str(ROOT / 'studio/opening.sh'), str(film), work], check=True)
        lean = film / 'lean'
        subprocess.run(['bash', str(ROOT / 'studio/shore-detail.sh'), str(film), work,
                        str(master)], check=True)
        for item in ('00.m4s', '01.m4s', '02.m4s'):
            shutil.copyfile(Path(work) / item, lean / item)
    # Retain the URL pattern used by already open players.
    playlist = lean / 'index.m3u8'
    content, count = re.subn(r'^(0[012]\.m4s)$', r'\1?v=3', playlist.read_text(), flags=re.M)
    verify(count == 3, 'Unexpected opening playlist')
    playlist.write_text(content)
    groups = sorted(lean.glob('*.m4s'))
    avg = math.ceil(sum(p.stat().st_size for p in groups) * 8 * FPS / FRAMES)
    peak = math.ceil(max(p.stat().st_size * 8 * FPS / (end - start)
                         for p, (start, end) in zip(groups[1:], BOUNDARIES[1:])))
    return [(name, header, re.sub(r':BANDWIDTH=\d+,AVERAGE-BANDWIDTH=\d+',
             f':BANDWIDTH={peak},AVERAGE-BANDWIDTH={avg}', info) if name == 'lean' else info)
            for name, header, info in variants]


def prepare_film(master, film, jobs=3):
    """Encode a standalone film tree and return its revision and MSE headers."""
    film.mkdir(parents=True, exist_ok=True)
    verify(not any(film.iterdir()), f'Output must be empty: {film}')
    player = (ROOT / 'player.js').read_text()
    with concurrent.futures.ThreadPoolExecutor(max_workers=jobs) as pool:
        # Start the expensive full-rate tiers first on smaller machines.
        # Preserve the HLS ordering independently of job completion order.
        backup = pool.submit(sequence, master, film, player)
        tasks = {name: pool.submit(encode, master, film, name) for name in reversed(VARIANTS)}
        # Native clients that start at the first variant should receive
        # the 30 fps Level 4.0 picture before bandwidth is known.
        variants = [tasks[name].result() for name in ('small','wide','flow','lean')]
        backup.result()
    variants = detail_opening(film, variants, master)
    headers = {name: raw for name, raw, _ in variants}
    adaptive = '#EXTM3U\n#EXT-X-VERSION:7\n#EXT-X-INDEPENDENT-SEGMENTS\n'
    (film / 'adaptive.m3u8').write_text(adaptive + ''.join(v[2] for v in variants))
    fingerprint = hashlib.sha256()
    for file in sorted(film.rglob('*')):
        if file.is_file():
            fingerprint.update(file.relative_to(film).as_posix().encode())
            fingerprint.update(file.read_bytes())
    return fingerprint.hexdigest()[:12], headers


def seek_offsets(film):
    """Map each independent keyframe to its sidx box for short range seeks."""
    offsets = {}
    for name in VARIANTS:
        table = []
        for i, (first, last) in enumerate(BOUNDARIES):
            data = (film / name / f'{i:02d}.m4s').read_bytes()
            position, indices = 0, []
            while position < len(data):
                size, atom = struct.unpack_from('>I4s', data, position)
                verify(8 <= size <= len(data) - position, f'Corrupt {name} MP4 box')
                if atom == b'sidx':
                    indices.append(position)
                position += size
            verify(len(indices) == math.ceil((last-first) / GOP), f'Incomplete seek table {name}/{i}')
            table.append(indices[1:])
        offsets[name] = table
    return json.dumps(offsets, separators=(',', ':'))


def make_stage(master, destination, jobs=3):
    player = (ROOT / 'player.js').read_text()
    reference = re.search(r"const filmRoot = 'music-video/assets/film/([0-9a-f]{12})/';", player)
    verify(reference, 'Expected a revisioned film path in player.js')
    old = reference[1]
    module = destination / 'music-video'
    assets = module / 'assets'
    film = assets / 'film' / 'prepared'
    assets.mkdir(parents=True)
    for original in (ROOT / 'assets').iterdir():
        if original.is_file():
            shutil.copyfile(original, assets / original.name)
    revision, headers = prepare_film(master, film, jobs)
    # A byte-identical rebuild is valid. The stage has its own empty film directory.
    film.rename(film.with_name(revision))
    # Derive the staged player and its tests from local, unchanged sources.
    updated = player.replace(old, revision)
    updated, count = re.subn(r'const headers = \{[^\n]+\};',
                             'const headers = ' + json.dumps(headers, separators=(',', ':')) + ';', updated)
    verify(count == 1, 'Player headers have changed')
    updated, count = re.subn(r'const seekOffsets = \{[^\n]+\};',
                             'const seekOffsets = ' + seek_offsets(film.with_name(revision)) + ';', updated)
    verify(count == 1, 'Missing short seek table')
    compact_size = (film.with_name(revision) / 'small' / '00.m4s').stat().st_size
    updated, count = re.subn(r'const openingBytes=\d+;', f'const openingBytes={compact_size};', updated)
    verify(count == 1, 'Missing compact opener length')
    (module / 'player.js').write_text(updated)
    shutil.copytree(ROOT / 'tests', module / 'tests')
    shutil.copytree(ROOT / 'studio' / 'timings', module / 'studio' / 'timings')
    for suite in ('player.test.cjs', 'song-start.test.cjs'):
        test = module / 'tests' / suite
        test.write_text(test.read_text().replace(old, revision))
    extended_smoke_check(module)
    # Only the host slots needed by the actual player. No main-site files.
    (destination / 'index.html').write_text('''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>True Nature — private player verification</title>
<style>body{margin:0;background:#f4e9d4;color:#43311a}</style>
<script defer src="/music-video/player.js"></script></head>
<body><main id="view-journey"><div id="homepage-feature"></div></main></body></html>''')
    files = [f for f in assets.rglob('*') if f.is_file()]
    # Nine shared assets, one adaptive playlist, 80 pairs of cue prints,
    # plus a playlist, two init sections and 47 segments per rendition.
    expected = 9 + 1 + 2 * 80 + len(VARIANTS) * (3 + len(BOUNDARIES))
    verify(len(files) == expected, f'Expected {expected} staged assets, found {len(files)}')
    print(f'Staged {revision} with {len(files)} assets in {destination}', flush=True)
    return module


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('master', type=Path)
    parser.add_argument('--jobs', type=int, choices=range(1, 6), default=3,
                        help='Concurrent video and cue encoders (default: 3)')
    parser.add_argument('--keep', action='store_true', help='Keep the isolated temporary copy after tests')
    parser.add_argument('--without-browser', action='store_true', help='Only run packet and Node checks')
    args = parser.parse_args()
    master = args.master.resolve(strict=True)
    try:
        check_master(master)
    except (ValueError, subprocess.CalledProcessError) as error:
        parser.error(str(error))
    temporary = Path(tempfile.mkdtemp(prefix='true-nature-review-'))
    try:
        module = make_stage(master, temporary, args.jobs)
        tests = sorted((module / 'tests').glob('*.test.cjs'))
        subprocess.run(['node', '--test', *tests], cwd=module, check=True)
        if not args.without_browser:
            subprocess.run(['node', 'check-playback.mjs'], cwd=module, check=True)
    finally:
        if not args.keep:
            shutil.rmtree(temporary)


if __name__ == '__main__':
    main()

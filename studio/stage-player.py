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

ROOT = Path(__file__).resolve().parents[1]
FPS = 30
FRAMES = 8300
CLOCK = 15360
GOP = 2 * FPS
# The opener is one closed GOP. Later requests bundle up to three GOPs to
# cut network round trips while retaining precise two-second seek points.
STARTS = [0] + list(range(GOP, FRAMES, 3 * GOP))
BOUNDARIES = list(zip(STARTS, STARTS[1:] + [FRAMES]))
# Both encodes preserve the 121:45 composition. The lower bandwidth variant
# fits a Level 4.0 decoder by storing non-square samples, like anamorphic film.
# width, height, sample aspect ratio, AVC level, kbps, peak, buffer, encoder threads
VARIANTS = {
    'wide': (2904, 1080, '1/1', '5.0', 5200, 6600, 8800, 5),
    'small': (1920, 1080, '121/80', '4.0', 2700, 3200, 4100, 3),
}


def verify(value, message):
    if not value:
        raise ValueError(message)


def probe(path, fields, data=None):
    command = ['ffprobe', '-v', 'error', '-show_entries', fields, '-of', 'json', str(path)]
    return json.loads(subprocess.check_output(command, input=data))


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
    for version in ['true-nature.mp3', 'true-nature-stream.mp3']:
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


def encode(master, root, name):
    width, height, sar, level, rate, peak, buffer, threads = VARIANTS[name]
    out = root / name
    out.mkdir()
    raw = out / 'parts'
    raw.mkdir()
    # The song's initial transfer shares the tablet's downlink. Budget
    # fewer bits for the soft opening dissolve and ramp up across the
    # first four requests, maintaining the 1080 lines and every frame.
    # After the opener the panoramic track always uses full-rate settings.
    startup = (['-x264-params', 'zones=0,59,b=0.34/60,239,b=0.37/240,419,b=0.47/420,599,b=0.77']
               if name == 'small' else [])
    # The default setsar denominator limit rounds 121:80, skewing the
    # circles during quality changes. Keep the exact display geometry.
    encoder = [
        'ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-threads', '1',
        '-i', str(Path(master).resolve()), '-map', '0:v:0', '-map_metadata', '-1', '-map_chapters', '-1',
        '-an', '-sn', '-dn', '-filter_threads', '1',
        '-vf', f'scale={width}:{height}:flags=lanczos,setsar={sar}:max=200',
        '-c:v', 'libx264', '-profile:v', 'high', '-level:v', level, '-pix_fmt', 'yuv420p',
        '-preset', 'medium', '-threads', str(threads), '-g', str(GOP), '-sc_threshold', '0',
        '-flags', '+cgop', '-fps_mode', 'passthrough',
    ]
    output = [
        '-f', 'hls', '-hls_segment_type', 'fmp4', '-hls_time', '2', '-hls_list_size', '0',
        '-hls_segment_options', f'video_track_timescale={CLOCK}',
        '-hls_playlist_type', 'vod', '-hls_flags', 'independent_segments',
        '-hls_segment_filename', '%02d.m4s', 'index.m3u8'
    ]
    def write(target, bitrate, options):
        subprocess.run(encoder + ['-b:v', f'{bitrate}k', '-maxrate', f'{peak}k',
                                  '-bufsize', f'{buffer}k'] + options + output, cwd=target, check=True)
    write(raw, rate, startup)
    # The opening dissolve sits over an already decoded print. Budget the
    # first keyframe separately, preserving movement in the first 12 frames.
    # Require an identical decoder configuration and identical sample clock.
    with tempfile.TemporaryDirectory() as folder:
        lead = Path(folder)
        opening_rate, weight = (1510, '0.62') if name == 'small' else (3900, '0.49')
        zones = f'0,0,b={weight}/1,12,b=1.12/13,59,b=1.1'
        write(lead, opening_rate, ['-x264-params', 'ipratio=1.0:fast-pskip=0:zones=' + zones,
                                   '-frames:v', str(GOP)])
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
    ticks = CLOCK // FPS
    verify(len(packets) == FRAMES, 'Incorrect frame count')
    for first in range(0, FRAMES, GOP):
        end = min(first + GOP, FRAMES)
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
             f'RESOLUTION={width}x{height},FRAME-RATE={FPS:.3f},CODECS="{codec}"\n'
             f'{name}/index.m3u8?v=2\n')
    print(f'{name}: {len(entries)} shards, {len(packets)} frames, {len(film)} bytes, {avgbps} bps', flush=True)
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
  if(interval.frames<30 || interval.maxDriftMs>175) throw Error(JSON.stringify(interval));
    """
    marker2 = 'return {width:innerWidth,firstAudio,'
    verify(source.count(marker2) == 1, 'Smoke-test reporting changed')
    source = source.replace(marker, marker + sample)
    source = source.replace(marker2, marker2 + 'gullCue:interval,')
    (module / 'check-playback.mjs').write_text(source)


def sequence(master, film, player):
    """One independent print per lyric or interlude, only for failed video."""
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
        path.rename(directory / f'{round(t*100)}.webp')
    print(f'Prepared {len(onsets)} alternate cue prints', flush=True)


def make_stage(master, destination):
    player = (ROOT / 'player.js').read_text()
    reference = re.search(r"const filmRoot = 'music-video/assets/film/([0-9a-f]{12})/';", player)
    verify(reference, 'Expected a revisioned film path in player.js')
    old = reference[1]
    module = destination / 'music-video'
    assets = module / 'assets'
    film = assets / 'film' / 'prepared'
    film.mkdir(parents=True)
    for original in (ROOT / 'assets').iterdir():
        if original.is_file():
            shutil.copyfile(original, assets / original.name)
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        backup = pool.submit(sequence, master, film, player)
        variants = list(pool.map(lambda name: encode(master, film, name), VARIANTS))
        backup.result()
    headers = {name: raw for name, raw, _ in variants}
    adaptive = '#EXTM3U\n#EXT-X-VERSION:7\n#EXT-X-INDEPENDENT-SEGMENTS\n'
    (film / 'adaptive.m3u8').write_text(adaptive + ''.join(v[2] for v in variants))
    fingerprint = hashlib.sha256()
    for file in sorted(film.rglob('*')):
        if file.is_file():
            fingerprint.update(file.relative_to(film).as_posix().encode())
            fingerprint.update(file.read_bytes())
    revision = fingerprint.hexdigest()[:12]
    # A byte-identical rebuild is valid. The stage has its own empty film directory.
    film.rename(film.with_name(revision))
    # Derive the staged player and its tests from local, unchanged sources.
    updated = player.replace(old, revision).replace('The Returning Tide', 'The Living Shore')
    updated, count = re.subn(r'const headers = \{[^\n]+\};',
                             'const headers = ' + json.dumps(headers, separators=(',', ':')) + ';', updated)
    verify(count == 1, 'Player headers have changed')
    compact_size = (film.with_name(revision) / 'small' / '00.m4s').stat().st_size
    updated, count = re.subn(r'const openingBytes=\d+;', f'const openingBytes={compact_size};', updated)
    verify(count == 1, 'Missing compact opener length')
    (module / 'player.js').write_text(updated)
    shutil.copytree(ROOT / 'tests', module / 'tests')
    shutil.copytree(ROOT / 'studio' / 'timings', module / 'studio' / 'timings')
    test = module / 'tests' / 'player.test.cjs'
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
    verify(len(files) == 189, 'Unexpected staged asset count')
    print(f'Staged {revision} with {len(files)} assets in {destination}', flush=True)
    return module


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('master', type=Path)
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
        module = make_stage(master, temporary)
        tests = sorted((module / 'tests').glob('*.test.cjs'))
        subprocess.run(['node', '--test', *tests], cwd=module, check=True)
        if not args.without_browser:
            subprocess.run(['node', 'check-playback.mjs'], cwd=module, check=True)
    finally:
        if not args.keep:
            shutil.rmtree(temporary)


if __name__ == '__main__':
    main()

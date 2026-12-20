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
FPS = 24
FRAMES = 6640
# The web player prefetches a two-second opener followed by 6 s per request.
STARTS = [0] + list(range(2 * FPS, FRAMES, 6 * FPS))
BOUNDARIES = list(zip(STARTS, STARTS[1:] + [FRAMES]))
VARIANTS = {
    'wide': (1920, 714, '4.0', 2700, 3200, 4000, 6),
    'small': (864, 322, '3.0', 540, 660, 920, 2),
}


def verify(value, message):
    if not value:
        raise ValueError(message)


def probe(path, fields, data=None):
    command = ['ffprobe', '-v', 'error', '-show_entries', fields, '-of', 'json', str(path)]
    return json.loads(subprocess.check_output(command, input=data))


def check_master(path):
    info = probe(path, 'stream=codec_type,nb_frames,start_time,duration,avg_frame_rate,width,height')
    videos = [i for i in info['streams'] if i['codec_type'] == 'video']
    verify(len(videos) == 1, 'The master needs exactly one video stream')
    video = videos[0]
    verify(video.get('nb_frames') == str(FRAMES) and video['avg_frame_rate'] == '24/1',
           'Expected 6640 frames at 24 fps')
    verify((video['width'], video['height']) == VARIANTS['wide'][:2], 'Expected 1920 × 714 master')
    verify(float(video['start_time']) == 0, 'Video must start at zero')
    for version in ['true-nature.mp3', 'true-nature-stream.mp3']:
        song = ROOT / 'assets' / version
        seconds = float(probe(song, 'format=duration')['format']['duration'])
        verify(abs(seconds - FRAMES / FPS) < 1 / FPS, f'Song length mismatch in {song.name}')


def normalize_header(header):
    # FFmpeg compensates B-frame reordering with the media edit. A separate
    # initial *empty* edit can add 83 ms of silence to both HLS and MSE.
    # Clear only that empty edit. Reject unsupported box layouts.
    buf = bytearray(header)
    pos = buf.find(b'elst')
    verify(pos >= 4 and buf[pos + 4] == 0, 'Missing version 0 MP4 edit list')
    count, duration, time = struct.unpack_from('>IIi', buf, pos + 8)
    if duration != 0:
        verify(count == 2 and time == -1 and duration < 100, 'Unexpected edit layout')
        struct.pack_into('>I', buf, pos + 12, 0)
    return bytes(buf)


def encode(master, root, name):
    width, height, level, rate, peak, buffer, threads = VARIANTS[name]
    out = root / name
    out.mkdir()
    # Force exactly the keys the web player requests. HLS cuts on the next
    # available key, so the 2 s threshold also serves the later 6 s shots.
    subprocess.run([
        'ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-threads', '2',
        '-i', str(master), '-map', '0:v:0', '-map_metadata', '-1', '-map_chapters', '-1',
        '-an', '-sn', '-dn', '-filter_threads', '1',
        '-vf', f'scale={width}:{height}:flags=lanczos,setsar=1',
        '-c:v', 'libx264', '-profile:v', 'high', '-level:v', level, '-pix_fmt', 'yuv420p',
        '-preset', 'fast', '-threads', str(threads), '-g', '144', '-sc_threshold', '0',
        '-flags', '+cgop', '-force_key_frames', ','.join(str(f // FPS) for f in STARTS[1:]),
        '-b:v', f'{rate}k', '-maxrate', f'{peak}k', '-bufsize', f'{buffer}k',
        '-f', 'hls', '-hls_segment_type', 'fmp4', '-hls_time', '2', '-hls_list_size', '0',
        '-hls_playlist_type', 'vod', '-hls_flags', 'independent_segments',
        '-hls_segment_filename', '%02d.m4s', 'index.m3u8'
    ], cwd=out, check=True)
    raw = (out / 'init.mp4').read_bytes()
    header = normalize_header(raw)
    (out / 'start.mp4').write_bytes(header)
    playlist = out / 'index.m3u8'
    content = playlist.read_text().replace('URI="init.mp4"', 'URI="start.mp4"')
    playlist.write_text(content)
    entries = re.findall(r'#EXTINF:([.0-9]+),\s+([0-9]+\.m4s)', content)
    verify(len(entries) == len(BOUNDARIES) == 47, f'{name} segment count')
    film = bytearray(header)
    rates = []
    for i, ((duration, item), (first, end)) in enumerate(zip(entries, BOUNDARIES)):
        verify(item == f'{i:02d}.m4s', f'Unexpected segment {item}')
        verify(abs(float(duration) - (end - first) / FPS) < 0.000001, 'Playlist duration mismatch')
        chunk = (out / item).read_bytes()
        rates.append(len(chunk) * 8 * FPS / (end - first))
        film.extend(chunk)
    details = probe('pipe:0',
        'stream=codec_name,profile,level,width,height,start_time,time_base:packet=pts,dts,duration,flags', film)
    verify(len(details['streams']) == 1, 'Expected silent video track')
    stream = details['streams'][0]
    verify(stream['codec_name'] == 'h264' and stream['profile'] == 'High' and
           stream['level'] == int(level.replace('.', '')), 'MSE format mismatch')
    verify(stream['width'] == width and stream['height'] == height, 'Invalid dimensions')
    verify(float(stream['start_time']) == 0 and stream['time_base'] == '1/12288', 'Incorrect movie clock')
    packets = details['packets']
    ticks = 12288 // FPS
    verify(len(packets) == FRAMES, 'Incorrect frame count')
    for first, end in BOUNDARIES:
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
             f'RESOLUTION={width}x{height},FRAME-RATE=24.000,CODECS="{codec}"\n'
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
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        variants = list(pool.map(lambda name: encode(master, film, name), VARIANTS))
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
    notice = (ROOT / 'studio' / 'LICENSE.md').read_text()
    if '/* Traveller adapted from Microsoft Rocketbox.' not in updated:
        updated += '\n/* Traveller adapted from Microsoft Rocketbox.\n' + notice + '*/\n'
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
    verify(len(files) == 106, 'Unexpected staged asset count')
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

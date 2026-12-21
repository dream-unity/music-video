#!/usr/bin/env python3
"""Assemble a new, disposable True Nature render workspace outside the player."""
import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
LAYERS = ('environment', 'life', 'evolution')
LOCAL = (
    'player.js', 'assets/true-nature.mp3', 'assets/parchment-texture.svg',
    'studio/draft/encode', 'studio/draft/mux', 'studio/review.cjs',
    'studio/test.cjs', 'studio/timings/lyrics.tsv', 'studio/timings/words.tsv',
    'studio/visuals.lock.json', 'studio/LICENSE.md',
)


def git(repo, *args):
    return subprocess.check_output(['git', '-C', str(repo), *args])


def export_layer(name, layer, build):
    commit = layer['commit']
    if not re.fullmatch('[a-f0-9]{40}', commit):
        raise ValueError(f'{name} needs a full commit ID')
    url = f'https://github.com/dream-unity/music-video-{name}.git'
    with tempfile.TemporaryDirectory() as repo:
        git(repo, 'init', '-q')
        git(repo, 'fetch', '-q', '--no-tags', '--depth=1', url, commit)
        if git(repo, 'rev-parse', 'FETCH_HEAD').decode().strip() != commit:
            raise RuntimeError(f'{name} revision mismatch')
        entries = {}
        for row in git(repo, 'ls-tree', '-rz', commit, '--', 'studio', 'assets').split(b'\0'):
            if not row:
                continue
            meta, path = row.decode().split('\t', 1)
            mode, kind, oid = meta.split()
            if kind != 'blob' or mode not in ('100644', '100755') or '..' in Path(path).parts:
                raise ValueError(f'Unexpected entry {name}/{path}')
            entries[path] = (mode, oid)
        if sorted(entries) != sorted(layer['files']) or not entries:
            raise ValueError(f'Check the file inventory for {name}')
        for path, (mode, oid) in entries.items():
            target = build / path
            target.parent.mkdir(parents=True, exist_ok=True)
            # Exclusive creation also catches collisions between repositories.
            with target.open('xb') as output:
                output.write(git(repo, 'cat-file', 'blob', oid))
            if mode == '100755':
                target.chmod(0o755)
        print(f'{name} {commit} ({len(entries)} files)')


def assemble(destination):
    dest = destination.resolve()
    if dest == ROOT or ROOT in dest.parents or dest.exists():
        raise ValueError('Choose a new build directory outside music-video')
    lock = json.loads((ROOT / 'studio/visuals.lock.json').read_text())
    if set(lock) != set(LAYERS):
        raise ValueError('Expected exactly three visual repositories')
    # Only expose the build when every fetch and copy has succeeded.
    with tempfile.TemporaryDirectory(dir=dest.parent) as work:
        build = Path(work) / 'build'
        for path in LOCAL:
            (build / path).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / path, build / path)
        for name in LAYERS:
            export_layer(name, lock[name], build)
        subprocess.run(["node", str(build / "studio/inspect-time.cjs"),
                        str(build / "studio/review.cjs")], check=True)
        build.rename(dest)
    print(f'Render from {dest / "studio/draft"}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path)
    assemble(parser.parse_args().destination)

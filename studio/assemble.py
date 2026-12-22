"""Reproduce the three source regions without any requests at playback."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
player = root / "player.js"
lock = root / "studio/visuals.lock.json"
sources = {"environment": "water.js", "life": "gulls.js", "evolution": "score.js"}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--check", action="store_true", help="Check the player without rewriting it")
parser.add_argument("--local", type=Path, help="Folder of sibling music-video-* checkouts")
parser.add_argument("--pin", action="store_true", help="Select clean local HEADs for a new release")
args = parser.parse_args()
if args.pin and (args.check or not args.local):
    parser.error("--pin requires --local and writes a new release")

def git(folder, *cmd):
    return subprocess.check_output(["git", "-C", str(folder), *cmd]).decode().strip()

def source(layer, name, pinned):
    repo = "music-video-" + layer
    if args.local:
        folder = (args.local / repo).resolve()
        rev = git(folder, "rev-parse", "HEAD")
        if args.pin:
            if git(folder, "status", "--porcelain"):
                raise SystemExit(f"Commit pending edits in {repo} before pinning")
            pinned[layer] = {"commit": rev}
        if pinned[layer]["commit"] != rev:
            raise SystemExit(f"Wrong revision in {repo}")
        raw = (folder / name).read_bytes()
    else:
        rev = pinned[layer]["commit"]
        if not re.fullmatch("[0-9a-f]{40}", rev):
            raise SystemExit(f"Invalid revision for {repo}")
        with tempfile.TemporaryDirectory() as folder:
            git(folder, "init", "--quiet")
            git(folder, "fetch", "--quiet", "--no-tags", "--depth=1",
                "https://github.com/dream-unity/" + repo + ".git", rev)
            raw = subprocess.check_output(["git", "-C", folder, "show", "FETCH_HEAD:" + name])
    digest = hashlib.sha256(raw).hexdigest()
    if args.pin:
        pinned[layer]["sha256"] = digest
    if pinned[layer]["sha256"] != digest:
        raise SystemExit(f"Source mismatch in {repo}/{name}")
    return raw.decode().strip() + "\n"

pinned = {} if args.pin else json.loads(lock.read_text())
parts = [source(key, file, pinned) for key, file in sources.items()]
text = player.read_text()
start, end = '  // BEGIN SHORE SOURCES\n', '  // END SHORE SOURCES'
if text.count(start) != 1 or text.count(end) != 1:
    raise SystemExit("Missing source markers")
result = text.split(start)[0] + start + "\n".join(parts) + end + text.split(end)[1]
if args.check:
    if text != result:
        raise SystemExit("Reassemble player.js before publishing")
else:
    subprocess.run(["node", "--check"], input=result.encode(), check=True)
    player.write_text(result)
    if args.pin:
        lock.write_text(json.dumps(pinned, indent=2) + "\n")
print("Verified water, two gulls and the lyric score.")

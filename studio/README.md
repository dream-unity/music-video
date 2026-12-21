# True Nature · The Living Shore

The 2904 × 1080 release master lasts 8,300 frames at 30 fps and uses the original 48 kHz song as its clock. The separate HTML review contains a smaller copy of the same cut, optional line and word highlighting, 17 chapter thumbnails and a waveform derived from its audio. Open a downloaded copy in a modern browser. No network requests are needed. Choose a chapter or lyric to seek to the recorded performance. Scrubbing pauses the audio until release and then restores the previous play state. A comma steps one frame back and a period steps one frame forward. Arrow keys move five seconds, or one second with Shift.

The shore tells the story through different generations. Its people, plants, animals and water share the same moving sunlight. A visible change on each bank carries the emotional arc of a passage, from the darkening flood to a widening path of light.

## Review points

| Time | Action |
| --- | --- |
| 0:00–0:13 | The still opens into surf, a night sky and three generations at the headland. |
| 0:13–0:27 | The shoreline rises and falls. Curves in the seal resolve into a fingerprint. A gust scatters salt and rain bends the cane. |
| 0:27–0:40 | Gulls cross the stone. Their arcs give way to shoots and a helix. |
| 0:43–0:56 | Reflections gather below the bank. Light leaves the helix and traces the first footprints. |
| 0:56–1:38 | A marine cross-section rises with the chorus. The tide passes through the first land habitats. |
| 1:46–2:15 | Moonlight on the river turns to tree rings. Dinosaurs cross the mossy bank. An ochre handprint and a bright mineral seam mark the wound. |
| 2:17–2:32 | Crystal facets resolve, then the impact at 2:23 throws up a pressure front and ash. A surviving seed opens. |
| 2:32–3:11 | Mammals, foraging groups, migration, a glacier, and a herd on the opposite bank. |
| 3:12–3:38 | The valley darkens. People reach across the rising water and gather around driftwood and fire. Reflected ancestral profiles appear. |
| 3:39–4:21 | Four profiles frame a branching tree. Shelter, fishing nets, ships, a city, the family and a returning eagle mark time. |
| 4:21–4:37 | The two index fingers meet at 4:27. The last words bring roots and a crown from the point of contact. |

The chronology compresses deep time poetically. Marine life, dinosaurs and the human story span far more than a million years. The engraved figures represent selected stages and communities. The recorded vocal onsets are estimates, particularly where voices overlap.

## Rebuild the film

Place this studio directory in a checkout of music-video beside its existing assets directory. The master uses assets/true-nature.mp3 and the player uses assets/parchment-texture.svg. Use a Linux system with Bash, a C++17 compiler, Cairo development headers, pkg-config, Node 20 or newer, FFmpeg with libx264 and libwebp and ffprobe. Run from studio.

```bash
cd draft
./compile
./render -s 0 20.5 36.4 92.8 124.6 143.4 210.4 267.6 274
g++ -O2 -std=c++17 check-motion.cpp $(pkg-config --cflags --libs cairo) -o /tmp/check-motion
/tmp/check-motion
seq 0 13 | xargs -n 1 -P 4 ./encode
./mux
cd ..
node test.cjs
```

Frame ranges can be rendered independently. Each unit has 600 frames except the last one, which has 500. The full MP4 and self-contained HTML appear in draft. These commands leave the public player, published assets and deployment configuration alone. To regenerate the three WebP images in the assets directory separately, run `./cover` in draft after compiling. This updates the player’s embedded preview and both print hashes. Regenerate the host links separately.

## Editing

- The timing sheets drive subtitles, lyric highlighting and seek points. The online player embeds the line starts and the instrumental breaks from the same score. The website tests compare the caption arrays with the source. Adjust the pose and scene timings as well when changing the recording.
- `draft/kin.hpp` articulates groups of people, walking cycles, contacts and work. `draft/lineage.hpp` builds a relief from the original four engraved profiles. `draft/meeting.hpp` models the hands with joints and depth-tested surfaces. Their common contact point is the origin of the branching in `draft/wisdom.h`.
- The fixed projection in `draft/lens.h` has no pan or zoom channels. The atmosphere and coast use the existing 1440 × 536 plate, with mountain detail registered from the 1819 × 865 print by `draft/print.hpp`. Geometry, lighting and detail layers render onto a 2904 × 1080 surface. The sky, weather and lyrical motifs are in `draft/light.hpp`, `draft/fronts.hpp`, `draft/trace.hpp` and `draft/passage.hpp`. Sun and shadows use `draft/daylight.h`.
- The landscape is built from the existing coastal print, sky, terrain and creature plates. Water, flight, land animals, plants, weather and light are controlled in draft/water.h, draft/flight.h, draft/fauna.h, draft/plants.hpp, draft/world.hpp and draft/story.hpp. The glassy sea and bird movements are procedural approximations.
- The MP4 includes optional timed lyrics and chapter markers. The interactive review is built by review.cjs. test.cjs checks frame timestamps, keyframe intervals, caption text, onset times and the embedded review bytes.

## Optional playback checks

The motion test checks the complete camera path, finger travel, the approach and 290 frames of contact, plus selected weather cues. Distances are measured in the fixed 1440 × 536 scene coordinates.

To check the website player privately, run the following command from the studio directory in a full music-video checkout with Python 3, FFmpeg 7, Node 22 and Chrome installed.

```bash
CHROME_BIN=/path/to/chrome python3 stage-player.py draft/True-Nature-The-Living-Shore.mp4
```

The script creates an isolated copy of the existing player, builds both streaming sizes, checks both sets of 47 delivery files, their 139 independent seek points per stream and all 80 recovery prints and opens the temporary player locally in Chrome. The temporary copy is removed afterward unless the command includes `--keep`. The script has no deployment step.


### Release checks

1. Run the staging command with `--keep`. It verifies both MP3 durations, the complete decoder and presentation timelines, the coded and displayed geometry, and real Chrome playback on two viewports.
2. Copy the versioned film directory, player, and tests from the same stage. The two-second opener has its own rate budget and passes the same decoder-header checks as the longer segments. The stage records the measured compact opener length in the player so it can judge whether a switch will finish before the next keyframe.
3. For the two retired players listed in `continuity.js`, run `node studio/continuity.cjs` from the repository root after replacing the old segments. This prepares compatible playlists and 26 seconds of the current cut at the retired addresses, so an open tab can start while its service worker updates. The worker resolves subsequent requests against the current release. Recheck compatibility before changing the decoder headers or the list of retired players. Check the combined size of all pinned site components before publication.
4. Run `node --test tests/*.test.cjs` at the repository root. The tests include rejected range requests, offline handovers, delayed responses, missing media, aspect ratios, adaptive switching and all 66 phrase starts.
5. Advance the host pin and rebuild the cache keys together. Run the host tests and the browser check. Verify the public HTTPS media with the hosted media workflow after deployment.

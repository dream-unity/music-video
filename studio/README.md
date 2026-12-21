# True Nature · The Living Shore

The 2904 × 1080 release master lasts 8,300 frames at 30 fps and uses the original 48 kHz song as its clock. The separate HTML review contains a smaller copy of the same cut, optional line and word highlighting, 17 chapter thumbnails and a waveform derived from its audio. Open a downloaded copy in a modern browser. No network requests are needed. Choose a chapter or lyric to seek to the recorded performance. Scrubbing pauses the audio until release and then restores the previous play state. A comma steps one frame back and a period steps one frame forward. Arrow keys move five seconds, or one second with Shift.

Rain, erosion, plant growth, ice and flood change the entire shore. Traces left by life link one era to the next. The only faces appear within one short evolutionary time lapse.

## Review points

| Time | Action |
| --- | --- |
| 0:00–0:13 | The still opens into surf, a sun glint, dolphins and a night sky above the empty headland. |
| 0:13–0:27 | The shoreline rises and falls. Curves in the seal resolve into a fingerprint. A gust scatters salt and rain bends the cane. |
| 0:27–0:40 | Gulls cross the stone. Their arcs give way to shoots and a helix. |
| 0:43–0:56 | Reflections gather below the bank. Light leaves the helix and traces the first footprints. |
| 0:56–1:38 | The chorus reveals a sea of early organisms. A curved, moving opacity field feathers the water and light around the seal. |
| 1:46–2:15 | Moonlight on the river turns to tree rings. Dinosaurs cross the mossy bank. An ochre handprint and a bright mineral seam mark the wound. |
| 2:17–2:32 | Crystal facets resolve, then the impact at 2:23 throws up a pressure front and ash. A surviving seed opens. |
| 2:32–3:11 | The land regrows around a fossil. Mammals migrate as the glacier advances. |
| 3:12–3:38 | The flood covers a flint. Receding water carries driftwood to the fire. From 212.43 to 218.88 seconds a single profile passes through four stages. |
| 3:39–4:21 | The branching tree, shelter, fishing nets, ships, a city and the returning eagle mark time. |
| 4:21–4:37 | The two index fingers meet at 4:27. The last words bring roots and a crown from the point of contact. |

The chronology compresses deep time poetically. Marine life, dinosaurs and the human story span far more than a million years. The profiles are artistic interpretations of selected stages. The recorded vocal onsets are estimates, particularly where voices overlap.

## Rebuild the film

Use Linux with Git, Python 3.9 or newer, Bash, a C++17 compiler, Cairo development headers, pkg-config, Node 22, FFmpeg with libx264, libwebp and libaom, and ffprobe. Start in the music-video repository root. Choose a new directory outside the checkout. Its parent must exist.

The assembly script fetches three exact commits, checks their file inventories and combines them with a copy of the recording, timing sheets and release tools. It rejects incomplete source trees and overlapping paths. The render workspace is disposable. Make permanent edits in the [source repositories](../README.md#visual-source). Update the appropriate commit in `studio/visuals.lock.json` and its file list if paths changed. Assemble into a fresh directory and run the motion and playback checks before releasing.

```bash
python3 studio/assemble.py ../shore-build
cd ../shore-build/studio/draft
node standby.cjs --check
./compile
./render -s 0 20.5 36.4 92.8 124.6 143.4 210.4 267.6 274
g++ -O2 -std=c++17 check-motion.cpp $(pkg-config --cflags --libs cairo) -o check-motion
./check-motion
seq 0 13 | xargs -n 1 -P 4 ./encode
./mux
cd ..
node test.cjs
```

Frame ranges can be rendered independently. Each unit has 600 frames except the last one, which has 500. The full MP4 and self-contained HTML appear in draft. These commands leave the public player, published assets and deployment configuration alone. Run `./cover` in the assembled draft after compiling to regenerate the two full-height AVIFs, their WebP alternatives, preview and embedded backup. This updates the build copy of `player.js`. If publishing new artwork, transfer only the five generated covers (`coast-hd.avif`, `coast-economy.avif`, `coast-2904.webp`, `coast-2904-light.webp`, `coast-preview.webp`) and the corresponding player changes to music-video before staging. Keep the two source prints in Environment.

The online standby animation comes from Environment’s `studio/draft/standby.css`. To change it without rerendering the film, pin the new Environment commit, assemble a new build, and run `node standby.cjs` in its draft folder. Copy the generated player back into the release and test it. The renderer job verifies that the bundled effect matches the pinned source. No extra stylesheet request is needed.

The constrained connection path depends on a 48 kHz constant-rate MP3 with 240-byte frames and a Xing header. Recreate it from the repository root with the following command. Recheck byte counts, frame offsets and duration after changing encoders.

```bash
ffmpeg -i assets/true-nature.mp3 -map 0:a:0 -map_metadata -1 -metadata title='True Nature' -vn -c:a libmp3lame -compression_level 0 -b:a 80k -joint_stereo 1 -ar 48000 -ac 2 -write_xing 1 -threads 1 assets/true-nature-lite.mp3
```

## Editing

The paths below are relative to the assembled studio. The locked file list identifies which repository owns each file.

- The timing sheets drive subtitles, lyric highlighting and seek points. The online player embeds the line starts and the instrumental breaks from the same score. The website tests compare the caption arrays with the source. Adjust the pose and scene timings as well when changing the recording.
- `draft/relics.hpp` draws material traces of habitation. `draft/lineage.hpp` sequences the four profiles. `draft/meeting.hpp` models the hands with joints and depth-tested surfaces. Their common contact point is the origin of the branching in `draft/wisdom.h`.
- The fixed projection in `draft/lens.h` has no pan or zoom channels. The atmosphere and coast use the existing 1440 × 536 plate, with mountain detail registered from the 1819 × 865 print by `draft/print.hpp`. Geometry, lighting and detail layers render onto a 2904 × 1080 surface. The sky, weather and lyrical motifs are in `draft/light.hpp`, `draft/fronts.hpp`, `draft/trace.hpp` and `draft/passage.hpp`. Sun and shadows use `draft/daylight.h`.
- The landscape is built from the existing coastal print, sky, terrain and creature plates. Water, flight, land animals, plants, weather and light are controlled in draft/water.h, draft/flight.h, draft/fauna.h, draft/plants.hpp, draft/world.hpp and draft/story.hpp. The glassy sea and bird movements are procedural approximations.
- The MP4 includes optional timed lyrics and chapter markers. The interactive review is built by review.cjs. test.cjs checks frame timestamps, keyframe intervals, caption text, onset times and the embedded review bytes.

## Optional playback checks

The motion test checks all 8,300 camera positions, the 194 profile frames, the timing and travel of the fingertips, 290 frames of contact and selected weather cues. It measures the marine opacity gradient using two neutral reference fields, separating the edge from the engraved waves.

To check the website player privately, run the following command from the root of the original music-video checkout with Python 3, FFmpeg 7, Node 22 and Chrome installed.

```bash
CHROME_BIN=/path/to/chrome python3 studio/stage-player.py ../shore-build/studio/draft/True-Nature-The-Living-Shore.mp4
```

The script creates an isolated copy of the existing player and builds four streams. It checks all 47 transfers and 139 seek points per stream, both formats of all 80 recovery prints and the three audio durations. It opens the temporary player locally in Chrome. The temporary copy is removed afterward unless the command includes `--keep`. The script has no deployment step.


### Release checks

1. Run the staging command with `--keep`. It verifies all MP3 durations, the complete decoder and presentation timelines, the coded and displayed geometry, and real Chrome playback on two viewports.
2. Copy the versioned film directory, player, and tests from the same stage. The two-second opener has its own rate budget and passes the same decoder-header checks as the longer segments. The stage records the measured compact opener length in the player so it can judge whether a switch will finish before the next keyframe.
3. Move earlier film trees out of the public path before running `node studio/continuity.cjs`. Keep the previous ID first in the list of retired players in `continuity.js`. The script prepares native playlists and the first 26 seconds of the replacement film for the previous player and eight seconds for two earlier versions. The service worker directs later requests to the current release. Check header compatibility and combined checkout size before publishing.
4. Run `node --test tests/*.test.cjs` at the repository root. The tests include rejected range requests, offline handovers, delayed responses, missing media, aspect ratios, adaptive switching and all 66 phrase starts.
5. Advance the host pin and rebuild the cache keys together. Run the host tests and the browser check. Verify the public HTTPS media with the hosted media workflow after deployment.

### Slow tablet regression

From the prepared host checkout, run `node music-video/check-playback.mjs --slow` with `CHROME_BIN` set as above. This serves a cold local page at 1280 × 606. All resources share a 500 kbps budget with 350 ms request latency. The test taps Play as soon as the page is ready. It checks audio stalls, first motion, the decoded picture at 0:23 and the 95th percentile audio/video drift. Add `--delayed` to tap after three seconds, when background transfers used to compete with the opening. Add `--full` to check playback through the final audio sample. The test rejects sustained picture freezes, reduced resolution, early endings and stalls. Use the normal browser check separately for navigation, full-rate playback, captions and scrubbing.

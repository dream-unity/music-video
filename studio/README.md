# True Nature · The Living Shore

The 2904 × 1080 release master lasts 8,300 frames at 30 fps and uses the original 48 kHz song as its clock. The separate HTML review contains a smaller copy of the same cut, optional line and word highlighting, 17 chapter thumbnails and a waveform derived from its audio. Open a downloaded copy in a modern browser. No network requests are needed. Choose a chapter or lyric to seek to the recorded performance. Scrubbing pauses the audio until release and then restores the previous play state. A comma steps one frame back and a period steps one frame forward. Arrow keys move five seconds, or one second with Shift.

The design keeps a single traveller moving at human speed in an accelerated landscape. The body follows a continuous pose curve, weight-bearing foot contacts and separate head, gaze, breathing, blink and hand cues. A shared sky light, atmospheric scattering, darkening wet ground and reflection pass tie him to the coast. Spray breaks from the gull and eagle wing tips. A river traces the seal, then growth rings advance as shadows pass. The impact builds a pressure front and rising ash. New roots, fungi, animals and human settlement follow. The last reach holds until the final frame.

## Review points

| Time | Action |
| --- | --- |
| 0:00–0:13 | Swell, falling water, an opening walk and an eagle crossing the headland |
| 0:20–0:27 | His fingers dislodge salt from the rail, then raindrops strike his open palm |
| 0:27–0:40 | His eyes follow the gulls, then his hand finds the shoot |
| 0:43–0:56 | His reflection gathers below him and a light passes from his chest to the path |
| 0:56–1:38 | Marine life, the approach to land and a hand dipping to the tide |
| 1:46–2:15 | Moonlit river, ancient pine, dinosaurs, moss and a gentler hand |
| 2:17–2:32 | The incoming body, impact at 2:23, a shielding gesture and recovery |
| 2:32–3:11 | Early mammals, ice, a herd crossing and a second tidal reach |
| 3:12–3:38 | The flood, deer, driftwood and flame |
| 3:39–4:21 | Human forms, settlement, the opposite figure in the seal and the returning eagle |
| 4:21–4:37 | Index fingers meet at 4:27. The last words bring roots and a crown from the point of contact. |

The million-year passage is a poetic compression. Selected marine, terrestrial and human lineages evoke a much longer span. The chronology, the changing human figure and the shoreline are artistic interpretations. Vocal onsets were estimated from the performance. Some word boundaries are ambiguous where voices overlap, especially before the last chorus.

## Rebuild the film

Place this studio directory in a checkout of music-video beside its existing assets directory. The master uses assets/true-nature.mp3 and the player uses assets/parchment-texture.svg. Use a Linux system with Bash, a C++17 compiler, Cairo development headers, pkg-config, Node 20 or newer, FFmpeg with libx264 and ffprobe. Run from studio.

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

Frame ranges can be rendered independently. Each unit has 600 frames except the last one, which has 500. The full MP4 and self-contained HTML appear in draft. These commands leave the public player, published assets and deployment configuration alone. To regenerate the three WebP images in the assets directory separately, run `./cover` in draft after compiling and update their content hashes in the player and host.

## Editing

- The timing sheets drive subtitles, lyric highlighting and seek points. The online player embeds the line starts and the instrumental breaks from the same score. The website tests compare the caption arrays with the source. Adjust the pose and scene timings as well when changing the recording.
- The 80-bone traveller uses a textured 3D mesh, joint weights, a two-link solve for each arm and leg, pose-dependent light and a depth buffer with 3 × 3 subpixel sampling. See draft/skin.h, draft/man.hpp and draft/cue.h. The rolled sleeves, woven cloth and moving hem are defined in draft/wardrobe.h. The wind response, beard and skull-bound locks are in draft/hair.h. The source for the adapted mesh is [Microsoft Rocketbox, Male Adult 20](https://github.com/microsoft/Microsoft-Rocketbox/tree/0943055db6ec570bcef9f2c8b41c9e5467c808f9/Assets/Avatars/Adults/Male_Adult_20). The included MIT notice applies to that asset.
- The fixed projection in draft/lens.h has no pan or zoom channels. The atmosphere and coast use the existing 1440 × 536 plate, with mountain detail registered from the 1819 × 865 print by draft/print.hpp. The scene geometry and skinned figure render at 2904 × 1080. The lighting, sky and natural-history motifs are in draft/light.hpp, draft/fronts.hpp and draft/passage.hpp. The sun and shadows use draft/daylight.h, and draft/contact.h controls the particles at the rail. The answering figure, based on the existing engraved artwork, and the final tree are in draft/echo.hpp and draft/wisdom.h.
- The landscape is built from the existing coastal print, sky, terrain and creature plates. Water, flight, land animals, plants, weather and light are controlled in draft/water.h, draft/flight.h, draft/fauna.h, draft/plants.hpp, draft/world.hpp and draft/story.hpp. The glassy sea and bird movements are procedural approximations.
- The MP4 includes optional timed lyrics, chapter markers and the figure credit. The interactive review is built by review.cjs. test.cjs checks frame timestamps, keyframe intervals, caption text, onset times and the embedded review bytes.

## Optional playback checks

The pose test checks every frame for motion jumps, bone lengths, ground slip, placement of the camera and contact with the rail, sprout, moss, surf, driftwood and answering finger. Its distances are measured in the fixed 1440 × 536 scene coordinates. Each frame must use the full composition.

To check the website player privately, run the following command from the studio directory in a full music-video checkout with Python 3, FFmpeg 7, Node 22 and Chrome installed.

```bash
CHROME_BIN=/path/to/chrome python3 stage-player.py draft/True-Nature-The-Living-Shore.mp4
```

The script creates an isolated copy of the existing player, builds both streaming sizes, checks both sets of 47 delivery files and their 139 independent seek points per stream and opens the temporary player locally in Chrome. The temporary copy is removed afterward unless the command includes `--keep`. The script has no deployment step.


### Release checks

1. Run the staging command with `--keep`. It verifies both MP3 durations, the complete decoder and presentation timelines, the coded and displayed geometry, and real Chrome playback on two viewports.
2. Copy the new content-addressed film directory, the matching inline MP4 initialization segments, and the revision in the player and its tests together. Keep the preceding release available to active tabs. Check the combined size of the website and all of its pinned components before publication.
3. Run `node --test tests/*.test.cjs` at the repository root. The tests include rejected range requests, offline handovers, delayed responses, missing media, aspect ratios, adaptive switching and all 66 phrase starts.
4. Advance the host pin and rebuild the cache keys together. Run the host tests and the browser check. Verify the public HTTPS media with the hosted media workflow after deployment.

# True Nature

The [homepage](https://www.philosophyofintelligence.life/) and [standalone player](https://www.philosophyofintelligence.life/music-video/) share one sepia engraving, one recording and one clock. Play moves the waterfall, ripples, shoreline wash and two gulls. The camera button returns to the original still while the recording continues. CC shows the lyrics. Reduced motion starts with the picture still.

## How the shore works

The browser displays the original 2904 × 1080 image throughout the song. A small preview covers the initial download. AVIF and WebP variants have the same geometry. Three transparent drawing surfaces cover the water, waterfall and gull flight. Their backing sizes follow the display scale up to the original print resolution. A pause holds the pose. Seeking samples the new time directly. A hidden tab or a scene outside the viewport stops drawing.

The song begins independently of the artwork. The player can use either of two constant-rate MP3s and a full recording. A separate audio-only AAC copy provides a final fallback. No animation frames or movie segments are downloaded. The standalone player offers the recording directly for browsers without JavaScript.

## Editing and testing

| Repository | Source | Contribution |
| --- | --- | --- |
| [Environment](https://github.com/dream-unity/music-video-environment) | water.js | Water currents, shore wash and waterfall |
| [Life](https://github.com/dream-unity/music-video-life) | gulls.js | Flight and the transition from the two printed gulls |
| [Evolution](https://github.com/dream-unity/music-video-evolution) | score.js | Caption timing and gentle emphasis at lyric boundaries |

The player includes the three sources between markers. Edit each source in its own repository. With those three clean checkouts side by side, run `python3 studio/assemble.py --local /path/to/parent --pin` to select a new release. To verify the pinned revisions using Git, run `python3 studio/assemble.py --check`. Run `node --test tests/*.test.cjs` to test the audio, artwork and animation.

The host repository pins this folder as a submodule. After advancing that pin, run `node scripts/prepare-homepage.mjs` there to version the script and offline cache. Run `node music-video/check-playback.mjs` with Chrome installed. Append `--slow` to simulate a shared 500 kbps connection and `--full` for the whole recording under that limit. The practice downloads on the offline branch remain print only.

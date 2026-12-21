# True Nature · The Living Shore

The [Philosophy of Intelligence homepage](https://www.philosophyofintelligence.life/) serves the coastal print, song, player and animation from this repository at `/music-video/`. Press Play to bring the shore to life. Choose CC for the recorded lyrics or the corner icon for full screen. Full screen keeps the same audio and video elements. Browsers without element fullscreen support expand the film within the page.

The tide erases a trail, exposes a fossil and carries driftwood to a fire. The changing valley, plants and animals tell the story. A single relief passes through four profiles from 3:32.43 to 3:38.88. The shore has no recurring human figures. At 4:27 the fingers of an ancestral hand and a modern hand meet. From that contact a tree grows into the sky and the sea.

## Playback

The camera stays fixed through the entire 276.67-second film. The song drives the film, pauses, seeks and 66 caption cues. The browser chooses a starting rendition from recent transfers, network hints and decoder support. A single MediaSource can change rendition on a closed keyframe. Native HLS uses the adaptive playlist.

| Rendition | Encoded picture | Frames per second | Target video rate |
| --- | --- | ---: | ---: |
| wide | 2904 × 1080 | 30 | 5200 kbps |
| small | 1920 × 1080 | 30 | 2700 kbps |
| flow | 1920 × 1080 | 15 | 900 kbps |
| lean | 1920 × 1080 | 15 | 295 kbps |

All four show the same 121∶45 panorama. The 1920-wide versions use a 121∶80 pixel aspect ratio. The shortest transfer covers the first two seconds. Subsequent transfers contain at most three independent two-second groups. The encoder checks every frame timestamp and seek point.

- The preview is 7.5 KB, with a 2.2 KB backup inside the player. Each full cover is 2904 × 1080. Browsers can use AVIF or WebP. On a slow link the player can suspend an unfinished poster transfer during startup.
- The standard MP3 stream uses 128 kbps. On slow connections the 80 kbps stream shares the link with video in short byte ranges where the browser supports MP3 MediaSource. The first audio append may wait up to 1.5 seconds for the opening picture. The player retains a native path and an ordinary download for servers rejecting range requests.
- At 500 kbps the lightest film and recording target about 375 kbps together, leaving some room for timing and transport overhead. That is a design budget. Link speed, device decoding and server latency all matter. When a link cannot sustain the film or a decoder is unavailable, 80 full-height prints follow the lyrics and interludes with dissolves. These are a fallback with limited motion. The motion preference takes precedence.

## Visual source

The three linked repositories contain the authoring code and original artwork. The player serves the finished film, posters, recovery frames and audio together on the website. A visitor never has to fetch source files from GitHub.

| Repository | What to edit |
| --- | --- |
| [Environment](https://github.com/dream-unity/music-video-environment) | Landscape, sea, light, weather, plants and camera projection |
| [Life](https://github.com/dream-unity/music-video-life) | Animal artwork, motion and flight |
| [Evolution](https://github.com/dream-unity/music-video-evolution) | Scene composition, visual timeline, human history and the finale |

To rebuild the exact source combination, run `python3 studio/assemble.py ../shore-build` from this checkout. The [source lock](studio/visuals.lock.json) records the three commits and their file inventories. New commits in the source repositories take effect only when explicitly selected and rendered.

## Build and verify

The [studio notes](studio/README.md) cover the animation, recording cues, motion tests and release process. Run `node --test tests/*.test.cjs` in this checkout.

For release, pin the host's `music-video` submodule at the tested commit. Run `node scripts/prepare-homepage.mjs` and `node music-video/check-playback.mjs` in the host checkout with Chrome installed. Commit the site link, versioned preload URLs and service worker cache key together. After deployment, **Validate hosted media** compares the current release with the hosted files and checks all three MP3 range responses. Prior releases remain in Git history.

The `offline` branch supplies the historical print-only standalone downloads through the site's `dist` submodule. Their content is independent of the streaming release.

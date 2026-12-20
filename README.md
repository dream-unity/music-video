# True Nature · The Living Shore

The [Philosophy of Intelligence homepage](https://www.philosophyofintelligence.life/) serves its coastal print, music and animation from this repository at `/music-video/`. The original print remains visible before playback. Press Play for the film, CC to show timed lyrics, and the corner icon to enter or leave full screen. Entering full screen keeps the same audio and video decoders. On browsers without element fullscreen support the film opens in the page.

The audio clock drives a 6,640-frame film at 24 fps. The player streams H.264 at 1920 × 714 or 864 × 322 depending on display density, decoder support, bandwidth and data-saving preferences. A short opening segment precedes the six-second segments. Native HLS and Media Source playback use the same encoded media. The two original MP3 encodings, both landscape prints and the paper texture are unchanged.

## Build and verify

The [studio notes](studio/README.md) describe the animation sources, recording cues, frame and motion tests, and packaging process. The figure is adapted from Microsoft Rocketbox under the [MIT licence](studio/LICENSE.md).

Run `node --test tests/*.test.cjs` in this checkout. In a checkout of the host website, advance the pinned `music-video` submodule, run `node scripts/prepare-homepage.mjs`, then run `node music-video/check-playback.mjs` with Chrome installed. Commit the site link, revised player hash and service worker cache key together. After publication, **Validate hosted media** compares the current release against the hosted files and checks both MP3 range responses. The previous film directory remains available to already open tabs. The player requests a single revision.

The `offline` branch supplies the historical print-only standalone downloads through the site's `dist` submodule. Their content is independent of the streaming release.

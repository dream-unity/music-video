# True Nature · The Living Shore

The [Philosophy of Intelligence homepage](https://www.philosophyofintelligence.life/) serves its coastal print, music and animation from this repository at `/music-video/`. The original print remains visible before playback. Press Play for the film, CC to show timed lyrics, and the corner icon to enter or leave full screen. Entering full screen keeps the same audio and video decoders. On browsers without element fullscreen support the film opens in the page.

The camera stays fixed through all 8,300 frames. The 30 fps film and the captions follow the recording, including after a seek or a network interruption. Both H.264 streams fill the same 121∶45 panorama. The main stream carries 2904 × 1080 square pixels. The lower-bandwidth stream stores 1920 × 1080 samples with a 121∶80 pixel aspect ratio to preserve the same field of view on Full HD decoders. The stream choice responds to measured delivery and sustained decoder load. Six-second transfers each contain up to three independently decodable two-second sections. The opening request contains only two seconds.

A 7.6 KiB preview can paint as the page arrives. It remains behind the artwork until the full 2904 × 1080 print decodes. The print stays behind the film until the player has a frame. The two original MP3s play independently of video buffering. If both native byte-range requests fail, the player can fetch the compact recording as a normal response and resume from the last requested time.

## Build and verify

The [studio notes](studio/README.md) describe the animation sources, recording cues, frame and motion tests, and packaging process. The figure is adapted from Microsoft Rocketbox under the [MIT licence](studio/LICENSE.md).

Run `node --test tests/*.test.cjs` in this checkout. In a checkout of the host website, advance the pinned `music-video` submodule, run `node scripts/prepare-homepage.mjs`, then run `node music-video/check-playback.mjs` with Chrome installed. Commit the site link, revised player hash and service worker cache key together. After publication, **Validate hosted media** compares the current release against the hosted files and checks both MP3 range responses. Keep the preceding film directory for existing tabs when rotating releases. The current player requests one revision. Older media remains in Git history.

The `offline` branch supplies the historical print-only standalone downloads through the site's `dist` submodule. Their content is independent of the streaming release.

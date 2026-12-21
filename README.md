# True Nature · The Living Shore

The [Philosophy of Intelligence homepage](https://www.philosophyofintelligence.life/) serves the coastal print, song, player and animation from this repository at `/music-video/`. Press Play to bring the shore to life. Choose CC for the recorded lyrics or the corner icon for full screen. Full screen keeps the same audio and video elements. Browsers without element fullscreen support expand the film within the page.

Three generations gather on the headland. Their tracks appear among the tides, plant life and rock strata. Later communities weather an ice age, form a chain across the flood, tend a fire, build shelter and weave a net. Inside the seal, four engraved profiles surface in the water. An ancestral hand and a modern hand touch at 4:27. From their fingertips a tree grows simultaneously into the sky and the sea.

## Playback

- The camera stays fixed through all 8,300 frames. At 30 fps the film follows the recording, including after a seek. Both H.264 streams display the same 121∶45 panorama. The main stream carries 2904 × 1080 square pixels. A second stream uses 1920 × 1080 samples with a 121∶80 pixel aspect ratio so a Full HD decoder can display the entire panorama. The player measures transfer speed and decoder load. Each six-second request contains up to three independent two-second sections. The first transfer is only two seconds.
- The first cover can come from either the initial image preload or a 2.2 KB preview in the player. A 2904 × 1080 print stays behind the film until the first frame is ready. When both video delivery methods are unavailable or a decoder remains stalled, the player shows 1080-line stills selected by the recording. It never needs to request those stills while video is playing normally.
- The MP3s play independently of video buffering. When both native byte-range requests fail, the player requests an ordinary response and checks its length. Browsers with MP3 MediaSource support can begin to play that response while the remainder arrives. Other browsers play the validated download. A transient server error gets a delayed, cancellable retry.

## Build and verify

The [studio notes](studio/README.md) cover the animation, recording cues, motion tests and release process. Run `node --test tests/*.test.cjs` in this checkout.

For release, pin the host's `music-video` submodule at the tested commit. Run `node scripts/prepare-homepage.mjs` and `node music-video/check-playback.mjs` in the host checkout with Chrome installed. Commit the site link, versioned preload URLs and service worker cache key together. After deployment, **Validate hosted media** compares the current release with the hosted files and checks both MP3 range responses. Prior releases remain in Git history.

The `offline` branch supplies the historical print-only standalone downloads through the site's `dist` submodule. Their content is independent of the streaming release.

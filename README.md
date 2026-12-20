# True Nature

The [Philosophy of Intelligence homepage](https://www.philosophyofintelligence.life/) loads the entire feature from this repository at `/music-video/`. The main branch contains the shared paper texture, both original WebP prints, the compact and full MP3 recordings, and two synchronized H.264 streams. Each stream contains 6,640 frames at 24 fps. The player keeps audio as its clock and chooses a film size based on display density and connection quality.

## Release checks

Run `node --test tests/*.test.cjs` here. In a checkout of the main website, advance the pinned `music-video` submodule, run `node scripts/prepare-homepage.mjs`, then run `node music-video/check-playback.mjs` with Chrome installed. Commit the site link, revised homepage hashes and service worker together. Once GitHub Pages publishes the site, run **Validate hosted media** to verify all 106 files, MP3 byte ranges and the deployed player.

The separate `offline` branch supplies both historical offline download URLs through the site's `dist` submodule. Rebuild the standalone editions from the site using `npm run build`. Publish both HTML files on that branch and advance the site's `dist` pin together.

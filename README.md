# True Nature · The Changing Shore

The [Philosophy of Intelligence homepage](https://www.philosophyofintelligence.life/) serves the coastal print, song, player and animation from this repository at `/music-video/`. Press Play to bring the shore to life. Choose CC for the recorded lyrics or the corner icon for full screen. Full screen keeps the same audio and video elements. Browsers without element fullscreen support expand the film within the page.

## Opening and picture quality

The opening print already contains the light and two gulls. Extra reflections and birds stay hidden during buffering and throughout the first shot. If playback needs the recovery pictures, reflections can start when the 4.2-second picture decodes. Recovery birds first appear at the 27.06-second lyric. The film itself carries its own continuous animation.

The player measures how quickly the first groups arrive. It can upgrade at the two-second or eight-second boundary and reassesses the connection during the song and after a seek. It keeps the current image and audio clock during a quality change. Native HLS offers the 30 fps Full HD track first.

On supported MediaSource browsers, select **HD** to prefer the most detailed stream the device can decode. This choice uses more data and overrides Data Saver for this viewing. Select HD again for automatic selection. When paused on a scene, the player can fetch just the two-second group at that position and replace the picture without restarting the song. A slow connection or an overloaded decoder can still trigger a lower rate.

All streams carry 1080 lines. The wider stream preserves the native engraving. Smaller streams reserve extra detail for subjects as they move through the scene, including the gulls and waterfall, the herd and the closing hands. The lowest rates still lose texture when many parts move together.

## Playback

The camera stays fixed through the entire 276.67-second film. The song drives the film, pauses, seeks and 66 caption cues. The browser chooses a starting rendition from recent transfers, network hints and decoder support. A single MediaSource can change rendition on a closed keyframe. Native HLS uses the adaptive playlist.

| Rendition | Encoded picture | Frames per second | Target video rate |
| --- | --- | ---: | ---: |
| wide | 2904 × 1080 | 30 | 5200 kbps |
| small | 1920 × 1080 | 30 | 2700 kbps |
| flow | 1920 × 1080 | 15 | 900 kbps |
| lean | 1920 × 1080 | 15 | 300 kbps |

All four show the same 121∶45 panorama. The 1920-wide versions use a 121∶80 pixel aspect ratio. The shortest transfer covers the first two seconds. Subsequent transfers contain at most three independent two-second groups. Every rendition can seek to the preceding two-second keyframe by byte range. The encoder checks every frame timestamp and seek point.

- The preview is under 9 KB, with a sub-3 KB backup inside the player. Each full cover is 2904 × 1080. Browsers can use AVIF or WebP. Play can suspend an unfinished poster transfer. Once the poster loads, a visible player can prime the first two seconds on MediaSource browsers. This skips Data Saver, reduced motion and hidden pages. Audio requires a user gesture.
- The standard MP3 stream uses 128 kbps. Slow connections use 80 kbps. On supported browsers, both recordings can use short byte ranges to leave bandwidth for the film. The player measures the first video packets and keeps more buffered footage on marginal links. The first audio append may wait up to 1.5 seconds for the opening picture. The player retains a native path and an ordinary download for servers rejecting range requests.
- At 500 kbps the lightest film and recording target about 380 kbps together, leaving some room for timing and transport overhead. That is a design budget. Link speed, device decoding and server latency all matter. When a link cannot sustain the film or a decoder is unavailable, 80 full-height prints follow the lyrics and interludes with dissolves. These are a fallback with limited motion. The motion preference takes precedence.

### Native player and interrupted connections

The [direct player](https://www.philosophyofintelligence.life/music-video/) uses browser controls, a single progressive H.264 and AAC file, optional English WebVTT and a download link. It works without JavaScript, MediaSource or playlist support. This compact 1920 × 1080, 30 fps copy favours reliable delivery on mobile connections. The homepage can deliver considerably more picture detail.

An old connection estimate alone can no longer switch the player to prints. A real request measures the opening. When segments repeatedly fail or stop arriving, a native MP4 decoder can take over at the current song position. If the song URLs also fail, the AAC track supplies an independent recording. The host worker handles old media paths, retaining native byte ranges. An already open canvas edition can request `legacy.js` to follow the same audio clock.

Rebuild the compact file with `bash studio/direct-movie.sh /path/to/master.mp4` from the release checkout. Omit the argument to rebuild from the published wide stream when the master is unavailable. Generate the subtitles with `node studio/review.cjs --markers lyrics.srt chapters.txt` in the assembled studio. Convert the SRT time separators to decimal points and add the WebVTT header. Test that all 66 cues align before release. Run `node music-video/check-playback.mjs --slow --full` in the host checkout to time the entire song under a shared 500 kbps budget with 350 ms request latency.

## Visual source

The three linked repositories contain the authoring code and original artwork. The player serves the finished film, posters, recovery frames and audio together on the website. A visitor never has to fetch source files from GitHub.

| Repository | What to edit |
| --- | --- |
| [Environment](https://github.com/dream-unity/music-video-environment) | Landscape, sea, light, weather, camera projection and motion over the standby print |
| [Life](https://github.com/dream-unity/music-video-life) | Animal and plant artwork, life cycles, growth, motion and flight |
| [Evolution](https://github.com/dream-unity/music-video-evolution) | Scene composition, visual timeline, chapters, human history and the finale |

To rebuild the exact source combination, run `python3 studio/assemble.py ../shore-build` from this checkout. The [source lock](studio/visuals.lock.json) records the three commits and their file inventories. New commits in the source repositories take effect only when explicitly selected and rendered.

## Build and verify

The [studio notes](studio/README.md) cover the animation, recording cues, motion tests and release process. Run `node --test tests/*.test.cjs` in this checkout.

For release, pin the host's `music-video` submodule at the tested commit. Run `node scripts/prepare-homepage.mjs` and `node music-video/check-playback.mjs` in the host checkout with Chrome installed. Commit the site link, versioned preload URLs and service worker cache key together. After deployment, **Validate hosted media** compares the current release with the hosted files and checks all three MP3 range responses. Prior releases remain in Git history.

The `offline` branch supplies the historical print-only standalone downloads through the site's `dist` submodule. Their content is independent of the streaming release.

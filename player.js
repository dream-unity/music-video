// True Nature • One fixed engraving, one song clock.
// The three marked source sections are assembled by studio/assemble.py.
(() => {
  'use strict';
  const artwork = `        <div class="coast-hero">
        <div class="coast-stack">
        <div class="coast-scene">
          <div class="coast-frame">
            <picture class="coast-paper">
            <template id="coast-images">
              <img class="coast-print" loading="lazy" src="music-video/assets/coast-2904.webp?v=19b5a5110634" width="2904" height="1080" alt="Three sketched circles with light shining through the centre on the ocean horizon between a mountain waterfall and a breaking wave" draggable="false">
              <img class="coast-print" loading="lazy" src="music-video/assets/coast-2904-light.webp?v=09e322f56b18" width="2904" height="1080" alt="Three sketched circles with light shining through the centre on the ocean horizon between a mountain waterfall and a breaking wave" draggable="false">
              ${typeof document === 'undefined' ? '' : `<img src="music-video/assets/coast-hd.avif?v=b555120d0529" alt="">
              <img src="music-video/assets/coast-economy.avif?v=0ab9fd4ede64" alt="">`}
            </template>
            </picture>
          </div>
        </div>
            <!-- controls -->
        </div>
        </div>
`;
  const controls = `  <details id="site-music-panel" class="site-music-panel" open>
  <summary>Music</summary>
  <aside class="site-music" aria-label="True Nature music player">
    <div class="music-player-window">
    <template id="site-song-source">
      <audio id="site-song" data-src="music-video/assets/true-nature.mp3" data-lite="music-video/assets/true-nature-lite.mp3" data-stream="music-video/assets/true-nature-stream.mp3" preload="metadata" title="True Nature"></audio>
      <button class="nature-play" type="button" aria-label="Play True Nature">
        <svg viewBox="0 0 70 70" aria-hidden="true" fill="none" stroke="currentColor">
          <circle cx="35" cy="35" r="32" stroke-width=".65"/>
          <circle cx="35" cy="35" r="29" stroke-width="4" stroke-dasharray=".7 2.55"/>
          <path d="M35 0l3 8h-6zM35 70l3-8h-6zM0 35l8-3v6zM70 35l-8-3v6z" fill="currentColor" stroke="none"/>
          <circle cx="35" cy="35" r="24" fill="currentColor"/>
          <circle cx="35" cy="35" r="21" stroke="#d7bd85" stroke-width=".8"/>
          <path class="play-symbol" d="M30 25l15 10-15 10z" fill="#fff2d2" stroke="none"/>
          <path class="pause-symbol" d="M31 26v18m8-18v18" stroke="#fff2d2" stroke-width="5"/>
        </svg>
        <span>True Nature</span>
      </button>
      <span class="nature-clock">4:37</span>
      <div class="nature-tools">
        <button type="button" class="nature-video-toggle" aria-label="Video" aria-pressed="true" title="Turn video off">
          <svg width="22" height="20" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.7"
               stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
            <rect x="1.7" y="5" width="13.5" height="12" rx="2.2"/>
            <path d="M15.2 9.5 22 5.8v10.4l-6.8-3.7"/>
            <path class="video-slash" d="M4 1.7 20 20.3" stroke-width="2.4"/>
          </svg>
        </button>
        <button type="button" class="nature-cc" title="Show lyrics" aria-label="Lyrics" aria-pressed="false">
          <svg width="21" height="17" viewBox="0 0 22 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <rect x="1" y="2" width="20" height="14" rx="2"/>
            <path d="M9.5 7a3 3 0 1 0 0 4m7.3-4a3 3 0 1 0 0 4"/>
          </svg>
        </button>
        <button type="button" class="nature-size" title="Full screen" aria-label="Full screen" aria-pressed="false">
          <svg width="19" height="18" viewBox="0 0 20 19" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true">
            <path class="enter-corners" d="M2 7V2h5m6 0h5v5m0 5v5h-5m-6 0H2v-5"/>
            <path class="exit-corners" d="M7 2v5H2m16 0h-5V2m0 15v-5h5M2 12h5v5"/>
          </svg>
        </button>
      </div>
      <div class="nature-track">
        <svg viewBox="0 0 216 24" preserveAspectRatio="none" aria-hidden="true"><path stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M1 9v6M4 9v6M7 9v6M10 9v6M13 8v8M16 8v8M19 9v6M22 7v10M25 8v8M28 8v8M31 8v8M34 6v12M37 6v12M40 6v12M43 7v10M46 5v14M49 6v12M52 6v12M55 6v12M58 5v14M61 6v12M64 4v16M67 4v16M70 4v16M73 4v16M76 6v12M79 5v14M82 5v14M85 6v12M88 6v12M91 5v14M94 6v12M97 6v12M100 5v14M103 4v16M106 3v18M109 5v14M112 2v20M115 1v22M118 3v18M121 4v16M124 4v16M127 4v16M130 3v18M133 3v18M136 1v22M139 2v20M142 4v16M145 3v18M148 1v22M151 8v8M154 8v8M157 8v8M160 6v12M163 6v12M166 5v14M169 3v18M172 5v14M175 7v10M178 7v10M181 7v10M184 3v18M187 3v18M190 3v18M193 1v22M196 3v18M199 3v18M202 1v22M205 2v20M208 8v8M211 7v10M214 9v6"/></svg>
        <input type="range" aria-label="Seek in True Nature" min="0" max="276.67" value="0" step="0.1">
      </div>
      <span class="nature-error" role="status"></span>
      <a class="nature-direct" href="music-video/assets/true-nature-stream.mp3">Play the recording directly</a>
    </template>
    </div>
  </aside>
  </details>
`;
  const landscape = `/* Size the coast from the page width alone. A shorter window must
   never introduce vertical seams, resize the print or cut off the wave. */
.coast-hero { --print-shape: 2904 / 1080; width: 100%; position: relative; }
.coast-stack { display: flex; flex-direction: column; width: 100%; margin-inline: auto; }
.coast-scene {
  position: relative; width: 100%; aspect-ratio: 1819 / 506;
  pointer-events: none;
}
/* The parent reserves physical safe areas for its links. Paint through
   both insets on a landscape tablet without displacing the controls. */
.coast-hero:not(.nature-theatre) .coast-scene {
  width:calc(100% + env(safe-area-inset-left,0px) + env(safe-area-inset-right,0px));
  margin-left:calc(-1 * env(safe-area-inset-left,0px));
}
.coast-frame {
  position: absolute; inset: 0 0 auto; aspect-ratio: var(--print-shape);
  overflow: hidden;
}
/* Feather a static strip into the page. This keeps masks, animated
   filters and transforms off the full-resolution print. */
.coast-frame::after {
  /* Overdraw the blend inside the clip so fractional DPR never leaves a rule. */
  content: ''; position: absolute; inset: auto 0 -2px; height: calc(14% + 2px);
  background: linear-gradient(transparent, #ebe4d5 calc(100% - 2px));
}
.coast-paper { position: absolute; inset: 0; }
.coast-motion { position:absolute; inset:0; pointer-events:none; contain:layout paint; }
.coast-motion canvas { position:absolute; display:block; pointer-events:none; }
.coast-print { display: block; width: 100%; height: 100%; opacity: 0; }
/* Older offline prints contain painted controls below the horizon. */
.coast-print[width="1819"], .coast-print[width="858"] {
  height: auto;
  --old-print: linear-gradient(black 52%, transparent 58.8%),
    linear-gradient(to right,black 31%,transparent 37.4%,transparent 62.6%,black 69%);
  -webkit-mask-image: var(--old-print); mask-image: var(--old-print);
}
.coast-stack #site-music-panel { position: relative; margin: 5px auto 6px; }
.coast-stack .music-player-window { background-color: #f0e9d8f5; }
@media (min-width:701px) {
  /* At very large widths keep the level links below the full picture. */
  .coast-scene { aspect-ratio: 1819 / 546; min-height: calc(37.19vw - 91px); }
}
@media (max-width:700px) {
  .coast-stack #site-music-panel { margin-top: 9vw; }
}
.coast-scene:last-child, .coast-stack:has(> #site-music-panel[hidden]) .coast-scene {
  aspect-ratio: var(--print-shape); min-height: 0;
}
`;
  const playerStyles = `
.coast-paper:not(.printed) {
  background: var(--first-coast, url("music-video/assets/coast-preview.webp?v=65223a96927b")) center / 100% 100% no-repeat;
}
.nature-play[aria-busy="true"] {color:#865119}
.site-music-panel>summary{display:none}
body[data-view="practice"] .site-music-panel{width:min(1080px,90%);margin:0 auto}
body[data-view="practice"] .site-music-panel>summary{display:list-item;cursor:pointer;font-size:13px;color:var(--muted);padding:8px 0;min-height:36px}
body[data-view="practice"] .site-music-panel .site-music{margin-top:0;margin-bottom:8px}
.site-music { width: min(292px, calc(100% - 24px)); min-height: 0; margin: 12px auto 0; }
#site-music-panel { width: min(316px, 92vw); margin: 6px auto; }
#site-music-panel .site-music { width: 100%; margin: 0; }
.music-player-window {
  position: relative; min-height: 80px; color: #392e20;
  background: linear-gradient(105deg,#b998571a,#fff8e655 52%,#baa77d18);
  border: 3px double #97815a; border-radius: 48px 5px 5px 48px;
  box-shadow: 0 3px 9px #513d1512, inset 0 1px #fff9;
}
.nature-play {
  background: transparent; padding: 2px; display: flex; gap: 11px; align-items: center;
  color: inherit; font: italic 23px/1.2 var(--serif); border-radius: 48px 0 0 48px;
}
.nature-play svg { width: 70px; height: 70px; }
.nature-play span { align-self: flex-start; margin-top: 9px; }
.nature-play:hover, .nature-play.playing { color: #865119; }
.nature-play.playing .play-symbol, .nature-play:not(.playing) .pause-symbol { display: none; }
.nature-clock { position: absolute; top: 17px; right: 15px; font: 13px var(--serif); font-variant-numeric: tabular-nums; }
.nature-track { position: absolute; left: 85px; right: 15px; top: 38px; height: 36px; }
.nature-track svg { width: 100%; height: 22px; margin-top: 5px; color: #846e49; }
.nature-track::after { content: ''; position: absolute; left: var(--position,0%); top: 2px; height: 28px; width: 2px; background: #44240e; }
.nature-track input { position: absolute; inset: 0; margin: 0; padding: 0; height: 100%; opacity: 0; cursor: pointer; z-index: 1; }
.nature-track:focus-within { outline: 2px solid #785120; }
.nature-direct {display:none}
.nature-error:not(:empty) + .nature-direct {
  display:block;margin:4px auto 10px;text-align:center;color:#603912;font:16px/1.5 var(--serif)
}
.nature-error:not(:empty) { display: block; margin: 0 12px 10px 45px; font-size: 13px; }
@media(max-width:310px) { .nature-play {font-size:18px} .nature-clock {right:7px} }
html.pwa-standalone #site-music-panel,
body.pwa-standalone #site-music-panel { display: none !important; }
/* Give the dial and the title separate hit areas above and beside the waveform. */
.music-player-window .nature-play {width:74px;height:74px;padding:2px;justify-content:center;touch-action:manipulation}
.music-player-window .nature-play span {
  position:absolute;left:83px;top:0;height:41px;margin:0;
  display:flex;align-items:center;white-space:nowrap;touch-action:manipulation
}
.music-player-window .nature-track {top:43px;height:31px}
.music-player-window .nature-track svg {margin-top:1px}
.music-player-window .nature-track::after {top:0;height:25px}
.music-player-window .nature-clock {top:14px}
.music-player-window .nature-play[aria-busy="true"] ~ .nature-clock {font-size:12px}
@media(max-width:310px){.music-player-window .nature-play[aria-busy="true"] ~ .nature-clock {font-size:0}}
.music-player-window .nature-play span {font-size:20px}
.music-player-window .nature-clock {right:10px}
.music-player-window .nature-play[aria-busy="true"] ~ .nature-clock {font-size:0}
.music-player-window .nature-play[aria-busy="true"] ~ .nature-clock::after {content:"…";font-size:14px}
.nature-tools {position:absolute;right:44px;top:0;display:flex;gap:2px}
.nature-tools button {
  width:36px;height:41px;display:grid;place-items:center;padding:0;border:none;
  border-radius:5px;background:none;color:#665239;cursor:pointer;touch-action:manipulation;
}
.nature-tools button[hidden] {display:none}
.nature-video-toggle[aria-pressed=true] .video-slash {display:none}
.nature-tools button:is(:hover,:focus-visible) {color:#3a2711;background:#80501a20}
.nature-tools button[aria-pressed=true]:not(.nature-video-toggle) {color:#fff8ed;background:#775020}
.nature-tools button:focus-visible {outline:2px solid currentColor;outline-offset:-3px}
.nature-size:not([aria-pressed=true]) .exit-corners,.nature-size[aria-pressed=true] .enter-corners {display:none}
.nature-lyric:not([hidden]) {
  position:relative;display:grid;place-items:center;text-align:center;
  padding-inline:8px;min-height:2em;color:#3f301d;line-height:1.18;
  font:italic clamp(16px,2.1vw,26px)/1.15 var(--serif);text-shadow:0 0 7px #fff8ed;
}
/* On a short screen, keep the controls in reach until the coast itself
   leaves the page. Toggling captions never resizes the picture. */
.coast-hero:not(.nature-theatre) .coast-stack {
  --gap:max(6px,env(safe-area-inset-bottom,0px));
  --caption-height:clamp(23px,2.9vw,36px);
  --player-offset:var(--gap);
}
.coast-hero:not(.nature-theatre) .coast-stack.with-lyrics {
  --player-offset:calc(var(--gap) + 6px + var(--caption-height));
}
.coast-hero:not(.nature-theatre) #site-music-panel {
  position:sticky;bottom:var(--player-offset);
}
.coast-hero:not(.nature-theatre) .nature-lyric:not([hidden]) {
  order:1;position:sticky;bottom:var(--gap);min-height:var(--caption-height);
  width:fit-content;max-width:100%;margin-inline:auto;
  --edge:min(2.5em,7vw);padding-inline:var(--edge);
  background:linear-gradient(to right,transparent,#ebe4d5ec var(--edge),#ebe4d5ec calc(100% - var(--edge)),transparent);
}
@media(max-width:390px){.coast-hero:not(.nature-theatre) .coast-stack{--caption-height:38px}}
.nature-theatre .coast-stack .coast-scene {aspect-ratio:var(--print-shape);min-height:0}
html.nature-open {overflow:hidden}
.coast-hero.nature-theatre {
  position:fixed;z-index:9999;inset:0;display:grid;place-items:center;
  grid-template-columns:minmax(0,1fr);place-items:safe center;
  padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);
  width:100%;height:100%;overflow:auto;overscroll-behavior:contain;background:#110f0d;
}
.nature-theatre .coast-stack {
  --controls:98px;--dock:var(--controls);
  width:min(100%,calc((100vh - var(--dock)) * var(--print-shape)));
  width:min(100%,calc((100dvh - env(safe-area-inset-bottom,0px) - env(safe-area-inset-top,0px) - var(--dock)) * var(--print-shape)));
  min-width:min(100%,305px);padding:0;
}
.nature-theatre .coast-stack.with-lyrics {--dock:calc(var(--controls) + clamp(38px,4.2vw,52px))}
@media(max-height:260px) {
  /* Keep the controls and captions inside very short landscape windows. */
  .nature-theatre .coast-stack {min-width:min(100%,250px)}
}
.nature-theatre .coast-frame::after {content:none}
.nature-theatre .coast-frame {background:#f3e9d4}
.nature-theatre .coast-stack #site-music-panel:not([hidden]) {display:block!important;margin:9px auto;width:min(316px,98%)}
.nature-theatre .music-player-window {background:#eee3ce}
.nature-theatre .nature-lyric {color:#f7edd8;text-shadow:none}
@media(max-width:335px){
  .music-player-window .nature-play span {font-size:17px;left:78px}
  .nature-tools {right:38px}
  .nature-tools button {width:31px}
  .music-player-window .nature-clock {right:6px;font-size:12px}
}
@media(max-width:294px){
  .music-player-window .nature-play span {font-size:15px;left:74px}
  .nature-tools {right:1px}
  .music-player-window .nature-clock {display:none}
}
/* Keep all three controls available on native video and MSE alike. */
.coast-stack #site-music-panel {width:min(360px,96vw)}
.nature-theatre .coast-stack #site-music-panel:not([hidden]) {width:min(360px,98%)}
.music-player-window {container-type:inline-size}
@container (max-width:342px) {
  .music-player-window .nature-play span {font-size:17px;left:78px}
  .nature-tools {right:39px;gap:0}
  .nature-tools button {width:32px}
  .music-player-window .nature-clock {right:6px;font-size:12px}
}
@container (max-width:302px) {
  .music-player-window .nature-play span {font-size:15px;left:74px}
  .nature-tools button {width:29px}
}
@container (max-width:280px) {
  .nature-tools {right:2px}
  .music-player-window .nature-clock {display:none}
}
@container (max-width:244px) {
  .music-player-window .nature-play span {display:none}
}
@media print { .site-music { display: none; } }
`;

  function mountPrint() {
    const slot = document.getElementById('coast-images');
    const [full, light, hd, economy] = slot.content.children;
    // The single-file export already contains the complete WebP locally.
    if (!hd) {
      full.loading = 'eager';
      full.style.opacity = '1';
      slot.replaceWith(full);
      return;
    }
    // Honour a preload already in flight. When there is no estimate, the
    // initial script and preview give us a sample of the actual connection.
    const hint = document.getElementById('hero-image');
    const net = window.navigator?.connection;
    function limitedLink() {
      return net?.saveData || /(?:2g|3g)$/.test(net?.effectiveType) ||
        net?.downlink < 3 || net?.rtt >= 300;
    }
    function slowStart() {
      if (limitedLink()) return true;
      const samples = window.performance?.getEntriesByType?.('resource') || [];
      return samples.some(row => /\/music-video\/(?:player\.js|assets\/coast-preview\.webp)(?:\?|$)/.test(row.name) &&
        row.transferSize > 6000 && row.responseStart > 0 &&
        row.responseEnd - row.responseStart > Math.max(150, row.transferSize * 8 / 3000));
    }
    const limited = slowStart();
    const offline = window.navigator?.onLine === false;
    const small = offline || (hint
      ? hint.getAttribute('href') === economy.getAttribute('src')
      : limited);
    const image = small ? light : full;
    const fallback = light.getAttribute('src');
    const source = document.createElement('source');
    source.type = 'image/avif';
    source.srcset = (small ? economy : hd).getAttribute('src');
    const frame = slot.closest('.coast-frame');
    const practice = document.documentElement.classList.contains('opening-practice');
    image.decoding = 'async';
    let generation = 0, timer, printed = false, failed = false, retried = false;
    // This is also the animation's background. Never suspend or cancel it on Play.
    image.fetchPriority = practice ? 'low' : 'high';
    function after(ms, callback) {
      clearTimeout(timer);
      timer = setTimeout(callback, ms);
    }
    function watch() {
      // A lazy print may legitimately remain unloaded on a practice page.
      if (practice || window.navigator?.onLine === false) return;
      const compact = image.getAttribute('src') === fallback;
      after(compact ? 18000 : 6000, () => {
        if (image.complete && image.naturalWidth) return show();
        // Give a transfer with a valid header time to finish, including
        // the WebP fallback over a very slow radio.
        if (image.naturalWidth) return after(45000, restore);
        if (compact) return restore();
        // A stale speed estimate can leave the larger pair unresponsive.
        source.srcset = economy.getAttribute('src');
        image.src = fallback;
        watch();
      });
    }
    function show() {
      ++generation;
      clearTimeout(timer);
      printed = true;
      image.style.opacity = '1';
      image.parentElement?.classList.add('printed');
      if (typeof Event==='function') frame.dispatchEvent(new Event('coastprinted'));
      window.removeEventListener('online', retry);
      refine();
    }
    function refine() {
      // The compact AVIF is already 1080p. Only spend a second transfer
      // on finer linework when this print is visible and playback is idle.
      if (!small || practice || !source.parentElement || image.currentSrc === image.src ||
          source.srcset !== economy.getAttribute('src') || typeof Image !== 'function') return;
      const audio = document.getElementById('site-song');
      const samples = window.performance?.getEntriesByName?.(image.currentSrc);
      const last = samples?.[samples.length - 1];
      let kbps = last?.transferSize > 6000 && last.responseStart > 0 ?
        last.transferSize * 8 / Math.max(1, last.responseEnd - last.responseStart) : 0;
      const events = [[net,'change'],[window,'online'],[document,'visibilitychange'],
        [audio,'pause']];
      function ready() {
        return window.navigator?.onLine !== false && !limitedLink() &&
          (kbps || net?.downlink * 1000) >= 3000 && !document.hidden &&
          !document.getElementById('view-journey')?.hidden &&
          (!audio || (audio.paused && !audio.seeking));
      }
      function schedule(event) {
        // A different network invalidates a measurement from the old one.
        if (event?.type === 'change' || event?.type === 'online') kbps = 0;
        clearTimeout(timer);
        if (ready()) after(1200, enhance);
      }
      function enhance() {
        if (!ready()) return;
        for (const [target,type] of events) target?.removeEventListener?.(type,schedule);
        const detail = new Image();
        detail.fetchPriority = 'low';
        detail.decoding = 'async';
        detail.onload = async () => {
          try { await detail.decode?.(); } catch { return; }
          if (detail.naturalHeight >= 1080) source.srcset = detail.src;
        };
        detail.src = hd.getAttribute('src');
      }
      for (const [target,type] of events) target?.addEventListener?.(type,schedule);
      schedule();
    }
    image.addEventListener('load', () => {
      if (printed) return;
      // Keep the preview through decode. Some engines can leave decode()
      // pending even after load has delivered a drawable image.
      if (typeof image.decode !== 'function') return show();
      const attempt = ++generation;
      after(900, () => image.complete && image.naturalWidth ? show() : restore());
      image.decode().then(() => {
        if (attempt === generation) show();
      }, () => {
        if (attempt === generation) restore();
      });
    });
    function restore() {
      if (printed || failed) return;
      ++generation;
      clearTimeout(timer);
      // A supported but corrupt AVIF needs an explicit WebP fallback.
      if (source.parentElement && image.currentSrc !== image.src) source.remove();
      else if (image.getAttribute('src') !== fallback) image.src = fallback;
      else {
        failed = true;
        // Retry a transient outage once without requiring an online event.
        if (!retried && window.navigator?.onLine !== false) {
          retried = true;
          after(1200, retry);
        }
        return;
      }
      watch();
    }
    function retry() {
      if (!failed || window.navigator?.onLine === false) return;
      failed = false;
      source.srcset = economy.getAttribute('src');
      if (!source.parentElement) image.before(source);
      image.src = fallback;
      watch();
    }
    window.addEventListener('online', retry);
    image.addEventListener('error', restore);
    if (offline) slot.replaceWith(image); // The installed WebP needs no network probe.
    else slot.replaceWith(source, image);
    // WebKit would start the fallback too if made eager outside <picture>.
    if (!practice) image.loading = 'eager';
    watch();
  }

  function mountSong() {
    const source = document.getElementById('site-song-source');
    const panel = source.parentElement;
    const nav = typeof navigator !== 'undefined' ? navigator : window.navigator;
    const isStandalone = () => Boolean(
      (typeof window.matchMedia === 'function' && (
        window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: minimal-ui)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.matchMedia('(display-mode: window-controls-overlay)').matches
      )) ||
      (nav && nav.standalone === true)
    );
    const isOffline = () => Boolean(nav && nav.onLine === false);
    const details = typeof panel.closest === 'function' ? panel.closest('#site-music-panel') : null;
    let observer;
    function mount() {
      if (!source.isConnected || isStandalone() || isOffline()) return;
      observer?.disconnect();
      window.removeEventListener('hashchange', onReturn);
      panel.removeEventListener('pointermove', mount);
      panel.removeEventListener('pointerdown', mount);
      panel.removeEventListener('focusin', mount);
      panel.removeAttribute('tabindex');
      source.replaceWith(source.content);
      const audio = panel.querySelector('#site-song');
      if (!audio) return;
      const toggle = panel.querySelector('button');
      const seek = panel.querySelector('.nature-track input');
      const clock = panel.querySelector('.nature-clock');
      const error = panel.querySelector('.nature-error');
      const time = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
      let wanted = false, waiting = false, attempt = 0, watchdog, slowChecks = 0;
      let fallback = false, resume = null, restart = false;
      let recovery, localSong, reconnectUntil = 0, headerCheck = false;
      let progress = 0, requestedAt = 0;
      // The navigation is a useful estimate of a cold request on this
      // same host. Give slow links more time without racing a second MP3.
      const navigation = performance.getEntriesByType?.('navigation')?.[0];
      const latency = navigation ? Math.max(0, navigation.responseStart - navigation.requestStart) || 0 : 0;
      // An Android browser may report "4g" even on very congested Wi-Fi.
      // Count only recent transfers from this player, excluding cache hits.
      const connection = nav?.connection;
      const slow = /(?:2g|3g)$/.test(connection?.effectiveType);
      const transfer = performance.getEntriesByType?.('resource')?.filter(entry =>
        entry.transferSize > 0 && entry.encodedBodySize >= 16384 &&
        entry.responseStart > 0 && entry.responseEnd > entry.responseStart &&
        performance.now() - entry.responseEnd < 10000 &&
        /\/music-video\/(?:player\.js|assets\/coast)/.test(entry.name)
      ).pop();
      const measured = transfer && transfer.encodedBodySize * .008 / (transfer.responseEnd - transfer.responseStart);
      const limited = Boolean(audio.dataset.lite && (connection?.saveData || slow ||
        (connection?.downlink > 0 && connection.downlink <= 2) || (measured && measured <= 2)));
      // The connection API can keep a stale fast Wi-Fi estimate.
      // Give the homepage the observed capacity for background downloads.
      if (measured && measured<3) audio.dataset.constrained='true';
      const primary = limited ? audio.dataset.lite : audio.dataset.stream;
      const backup = limited ? audio.dataset.stream : audio.dataset.src;
      const canDownload = window.fetch && window.AbortController && window.URL?.createObjectURL;
      function canStream() {
        // A platform may expose MediaSource but deny its use in this tab.
        // The controls and a native first tap must still work.
        try { return canDownload && window.MediaSource?.isTypeSupported?.('audio/mpeg'); }
        catch { return false; }
      }
      let pacing;
      // Bound speculation over slower links, especially while the print loads.
      const paceStandard = measured ? measured < 20 : connection?.downlink > 0 && connection.downlink < 10;
      let paceFirst = (limited || paceStandard) && canStream();
      // A stuck MediaSource or unanswered range should not consume the
      // whole cold-CDN budget before trying native playback. Allow for
      // real round trips and keep a slow response once packets arrive.
      const headerBudget = Math.min(12000, Math.max(slow ? 9500 : 7600, latency * 4 + 600));
      const firstByteBudget = Math.min(headerBudget, Math.max(slow ? 3600 : 2100,
        latency * 4 + 850, (connection?.rtt || 0) * 6 + 850));
      const headerLimit = () => !progress && !fallback &&
        (pacing || (!localSong && (transfer || connection?.rtt > 0))) ? firstByteBudget : headerBudget;
      let seekTimer, lastSeek = -Infinity;
      let heard = 0, heardAt = -Infinity;
      let atTail = false, automaticRewind = 0, lastLabel, lastBusy, lastSecond, lastPosition;
      function update() {
        const t = resume ?? (audio.ended ? 0 : audio.currentTime);
        if (lastLabel !== wanted) {
          toggle.classList.toggle('playing', wanted);
          toggle.setAttribute('aria-label', (wanted ? 'Pause' : 'Play') + ' True Nature');
          lastLabel = wanted;
        }
        if (lastBusy !== waiting) {
          toggle.setAttribute('aria-busy', String(waiting));
          lastBusy = waiting;
        }
        if (Number.isFinite(audio.duration) && audio.duration > 0 && +seek.max !== audio.duration) seek.max = audio.duration;
        if (Number(seek.value) !== t) seek.value = t;
        if (lastSecond !== Math.floor(t)) {
          lastSecond = Math.floor(t);
          seek.setAttribute('aria-valuetext', time(t) + ' of 4:37');
        }
        const label = waiting ? 'Loading…' : (t || wanted ? time(t) : '4:37');
        if (clock.textContent !== label) clock.textContent = label;
        const position = 100 * t / seek.max;
        if (position !== lastPosition) {
          seek.parentElement.style.setProperty('--position', position + '%');
          lastPosition = position;
        }
      }
      function disarm() {
        clearTimeout(watchdog);
        watchdog = undefined;
        headerCheck = false;
        slowChecks = 0;
      }
      function stop(message = '') {
        // A pause after playback has started keeps the same buffered
        // recording available for seeking and instant resumption.
        const keep = recovery?.streaming && !message && !waiting && !audio.error && !audio.ended;
        ++attempt;
        wanted = waiting = atTail = false;
        heardAt = -Infinity;
        reconnectUntil = 0;
        disarm();
        // A seek before the first tap has a nonzero byte offset even
        // when not a single sample has arrived. Cancel that request too.
        if (pacing && (message || (!pacing.appended && !audio.readyState) || audio.error || audio.ended)) {
          resume ??= audio.ended ? 0 : audio.currentTime;
          cancelPacing();
          paceFirst = !message && (!audio.readyState || resume === 0);
          restart = true;
        }
        if (recovery && !keep) {
          if (recovery.streaming) {
            resume ??= audio.currentTime;
            restart = true;
          }
          clearTimeout(recovery.timer);
          recovery.controller?.abort();
          recovery = null;
        }
        audio.pause();
        error.textContent = message;
        update();
      }
      function connect(reload = false) {
        const path = localSong || (fallback ? backup : primary);
        const change = audio.getAttribute('src') !== path;
        if (!change && !reload && !audio.error) return;
        requestedAt = performance.now();
        progress = 0;
        if (change) audio.src = path;
        else audio.load();
      }
      // Metadata requests can fail before the first tap. Use that tap
      // for the other copy, without waiting for the same URL to fail twice.
      function retrySource() {
        // A metadata request may already have spent the entire startup
        // budget before the tap. A suspended preload is safe to resume.
        const hung = !fallback && !audio.readyState && audio.networkState === 2 &&
          !progress && performance.now() - requestedAt >= headerLimit();
        if (!restart && !audio.error && !hung) return false;
        if (pacing) cancelPacing();
        if (localSong) {
          if (localSong.startsWith('blob:')) window.URL.revokeObjectURL(localSong);
          localSong = null;
        }
        resume ??= audio.currentTime;
        fallback = !restart && audio.getAttribute('src') === primary;
        restart = false;
        return true;
      }
      let triedAAC=false;
      function interrupted() {
        if (wanted && !triedAAC && !isOffline() &&
            audio.canPlayType?.('audio/mp4; codecs="mp4a.40.2"')) {
          triedAAC=true;
          resume ??= audio.currentTime || 0;
          if (recovery) {
            clearTimeout(recovery.timer);
            recovery.controller?.abort();
            recovery=null;
          }
          if (pacing) cancelPacing();
          if (localSong?.startsWith('blob:')) window.URL.revokeObjectURL(localSong);
          localSong='music-video/stream/true-nature.m4a';
          restart=false;
          play();
          return;
        }
        restart = true;
        stop('Playback interrupted. Tap play to retry.');
      }
      // Both MP3 copies have fixed lengths. A proxy can return the first
      // frame and advertise a full song even when most samples are missing.
      const liteBytes = 2767027;
      const streamBytes = 4427203;
      const wire = limited
        ? {length:liteBytes, header:307, frame:240, first:49152, next:65536}
        : {length:streamBytes, header:451, frame:384, first:65536, next:196608};
      function waitFor(signal, target, event, begin) {
        return new Promise((resolve, reject) => {
          function finish(e) {
            target.removeEventListener(event, finish);
            target.removeEventListener('error', finish);
            signal.removeEventListener('abort', finish);
            if (e.type === event) resolve();
            else reject(new Error('Audio stream closed'));
          }
          target.addEventListener(event, finish);
          target.addEventListener('error', finish);
          signal.addEventListener('abort', finish);
          try { begin(); }
          catch { finish({type:'error'}); }
        });
      }
      // Both 48 kHz MP3s have the same encoder delay and gapless trim.
      let zeroOrigin = false;
      const mp3Offset = (start = 0) => !start && zeroOrigin ? 0 : start - 1105 / 48000;
      function batchReady(bytes, initial, steadySize, responseAt) {
        // 8 KiB of the compact recording plays for about 0.75 s. Allow
        // more lead if those packets alone took half a second to arrive.
        if (initial) return bytes >= (limited && performance.now() - responseAt < 500 ? 8192 : 16384);
        // Feed smaller packets only while the decoder is short of sound.
        return bytes >= steadySize || (bytes >= 8192 && bufferedThrough() < audio.currentTime + 1.5);
      }
      async function appendAudio(signal, buffer, bytes, written, size) {
        const append = from => waitFor(signal, buffer, 'updateend',
          () => buffer.appendBuffer(bytes.subarray(from,size)));
        await append(written);
        // Before metadata a parser may still hold this packet. Appending
        // it again would repeat the beginning of the song.
        if (signal.aborted || buffer.timestampOffset >= 0 || !buffer.buffered || !audio.readyState) return;
        const ranges = buffer.buffered;
        if (ranges.length && ranges.start(0) < .024) return;
        // Some WebKit decoders accept the negative timestamp but discard
        // every sample without an error. Reuse the same packet at zero,
        // before the empty buffer can trigger a download of the whole song.
        const end = buffer.appendWindowEnd;
        buffer.abort();
        buffer.timestampOffset = 0;
        buffer.appendWindowEnd = end;
        await append(0);
        if (signal.aborted) return;
        if (!buffer.buffered.length || buffer.buffered.start(0) >= .024) throw new Error('No MP3 samples');
        zeroOrigin = true;
      }
      function openStream(task) {
        const signal = task.controller.signal;
        const source = new window.MediaSource();
        localSong = window.URL.createObjectURL(source);
        task.streaming = true;
        restart = false;
        // Keep both play() and native fallback on construction failure
        // inside the original tap, before awaiting network work.
        return waitFor(signal, source, 'sourceopen', () => wanted ? play() : connect()).then(() => {
          if (signal.aborted) throw new Error('Stream cancelled');
          const buffer = source.addSourceBuffer('audio/mpeg');
          source.duration = 276.64;
          buffer.timestampOffset = mp3Offset(task.start);
          buffer.appendWindowEnd = source.duration;
          return {source,buffer};
        });
      }
      function cancelPacing() {
        clearTimeout(pacing.timer);
        pacing.controller.abort();
        pacing = null;
        if (localSong) window.URL.revokeObjectURL(localSong);
        localSong = null;
      }
      // A browser or server without byte-accurate range support can still
      // stream the same recording natively on this authorised decoder.
      function useNative() {
        resume ??= audio.currentTime;
        cancelPacing();
        if (wanted) play();
        else connect();
      }
      async function startPacing(target = 0, media) {
        // Both recordings are CBR. Each 24 ms frame holds exactly 1152
        // samples at 48 kHz. Include 12 frames of decoder preroll
        // for the bit reservoir, then let the decoder seek sample-accurately.
        const frame = Math.max(0, Math.floor(target / .024) - 12);
        const offset = frame ? wire.header + frame * wire.frame : 0;
        if (pacing) {
          clearTimeout(pacing.timer);
          pacing.controller.abort();
        }
        const task = pacing = {controller:new window.AbortController(), offset, target, start:frame * .024};
        const signal = task.controller.signal;
        try {
          task.media = media || await openStream(task);
          if (signal.aborted) return;
          const {source,buffer} = task.media;
          if (media) {
            // After a seek near the outro this decoder may have consumed
            // the last MP3 frame. abort() is illegal on an ended source.
            // Setting timestampOffset reopens it for a backward jump.
            if (source.readyState !== 'ended') buffer.abort();
            buffer.timestampOffset = mp3Offset(task.start);
            buffer.appendWindowEnd = source.duration;
          }
          let fetching = false, first = true, retries = 0;
          task.pump = async () => {
            if (signal.aborted || fetching || task.offset === wire.length) return;
            // A Wi-Fi handover can outlast both short HTTP retries. Spend
            // the available samples before dropping this decoder.
            // Fill the audio reserve progressively once the opening packet arrives.
            const running = Math.max(0, audio.currentTime - task.target);
            const reserve = 4.5 + Math.min(6,Math.max(0,running-6)*.5);
            const lead = isOffline() ? .25 : document.hidden ? 20 : reserve;
            // A paused seek may load one passage. Retries and prefetches
            // after a pause wait for the next explicit Play gesture.
            if (!wanted && (!first || retries)) return;
            if (!first && bufferedThrough() > audio.currentTime + lead) return;
            fetching = true;
            try {
              task.timer = setTimeout(() => { if (pacing === task) useNative(); }, 15000);
              const start = task.offset;
              const end = Math.min(start + (first ? wire.first : wire.next),wire.length);
              const response = await window.fetch(primary, {
                mode:'same-origin', redirect:'error', headers:{Range:'bytes=' + start + '-' + (end - 1)},
                priority:'high', signal
              });
              if ([408,500,502,503,504].includes(response.status) && !response.headers?.get('Retry-After')) {
                throw new TypeError('Temporary failure');
              }
              if (response.status !== 206 || !response.body?.getReader || !audioType(response.headers.get('Content-Type')) ||
                  response.headers.get('Content-Range') !== 'bytes ' + start + '-' + (end - 1) + '/' + wire.length) {
                throw new Error('Range unavailable');
              }
              const responseAt = performance.now();
              const bytes = new Uint8Array(end - start);
              const reader = response.body.getReader();
              let size = 0, written = 0;
              for (;;) {
                const {done,value} = await reader.read();
                if (signal.aborted) return;
                if (done) break;
                bytes.set(value,size);
                size += value.byteLength;
                progress++;
                if (size < bytes.length && !batchReady(size - written, first && !written, 16384, responseAt)) continue;
                if (signal.aborted) return;
                await appendAudio(signal, buffer, bytes, written, size);
                written = size;
                task.offset = start + written;
                task.appended = true;
              }
              if (size !== bytes.length) throw new Error('Short range');
              if (!start && buffer.buffered?.length === 0) throw new Error('No MP3 samples');
              clearTimeout(task.timer);
              first = false;
              retries = 0;
              if (end === wire.length) {
                source.endOfStream();
                if (!offset) pacing = null;
                return;
              }
              fetching = false;
              task.pump();
            } catch (error) {
              if (pacing !== task) return;
              clearTimeout(task.timer);
              if (isOffline() && bufferedThrough() > audio.currentTime + .25) {
                fetching = false;
                return;
              }
              // Keep already-decoded audio moving through a brief outage.
              // Retry at the first unappended byte, including split frames.
              if (error?.name === 'TypeError' && retries < 2) {
                task.timer = setTimeout(() => {
                  fetching = false;
                  task.pump();
                }, retries++ ? 1100 : 300);
              } else useNative();
            }
          };
          task.pump();
        } catch {
          if (pacing === task) useNative();
        }
      }
      const audioType = type => /^audio\/(?:mpeg|mp3)\b/i.test(type);
      const waitingForCopy = () => recovery && !recovery.streaming;
      // Some networks block byte-range requests for both copies. An
      // ordinary GET can still feed the same authorised audio decoder.
      async function readCopy(response, task) {
        const songBytes = task.bytes;
        if (!response.body?.getReader) return response.blob();
        const type = response.headers.get('Content-Type');
        const size = Number(response.headers.get('Content-Length'));
        if (!audioType(type)) throw new TypeError('Invalid recording');
        if (size && size !== songBytes) throw new TypeError('Incomplete recording');
        const reader = response.body.getReader(), signal = task.controller.signal;
        const data = new Uint8Array(songBytes);
        let total = 0, written = 0, source, buffer;
        const progressive = !task.blobOnly && canStream();
        const responseAt = performance.now(), deadline = responseAt + 330000;
        for (;;) {
          const {done, value} = await reader.read();
          if (signal.aborted) throw new Error('Stream cancelled');
          if (done) break;
          if (total + value.byteLength > songBytes) throw new Error('Invalid recording');
          data.set(value, total);
          total += value.byteLength;
          // Batch small packets. Avoid waking the media pipeline for
          // every network read, and retain useful slow downloads.
          clearTimeout(task.timer);
          const remaining = Math.min(12500, deadline - performance.now());
          task.timer = setTimeout(() => task.controller.abort(), remaining);
          if (total < songBytes && !batchReady(total - written, !written, 32768, responseAt)) continue;
          if (progressive && (source || total < songBytes)) {
            if (!source) {
              ({source,buffer} = await openStream(task));
            }
            await appendAudio(signal, buffer, data, written, total);
          }
          written = total;
        }
        if (total !== songBytes) throw new TypeError('Incomplete recording');
        if (!source) return new window.Blob([data], {type});
        source.endOfStream();
      }
      async function downloadSong(retry = 0, blobOnly = false) {
        const path = audio.dataset.lite && retry !== 1 ? audio.dataset.lite : audio.dataset.stream;
        const songBytes = path === audio.dataset.lite ? liteBytes : streamBytes;
        ++attempt;
        disarm();
        restart = true;
        waiting = true;
        const controller = new window.AbortController();
        const task = recovery = {controller, bytes:songBytes, blobOnly, timer:setTimeout(interrupted, 18000)};
        audio.removeAttribute('src');
        audio.load();
        update();
        try {
          const response = await window.fetch(path, {
            mode:'same-origin', redirect:'error', cache:'no-store',
            priority:'high', signal:controller.signal
          });
          if (task !== recovery) return;
          const range = response.headers?.get('Content-Range');
          // Both native sources failed and the independent GET confirmed
          // the file is missing. Try the muxed recording without backoff.
          if ((response.status===404 || response.status===410) &&
              !triedAAC && audio.canPlayType?.('audio/mp4; codecs="mp4a.40.2"')) {
            interrupted();
            return;
          }
          if ([403,404,408,500,502,503,504].includes(response.status) && !response.headers?.get('Retry-After')) {
            throw new TypeError('Temporary failure');
          }
          if (response.status !== 200 &&
              !(response.status === 206 && range === 'bytes 0-' + (songBytes - 1) + '/' + songBytes)) {
            throw new Error('Missing recording');
          }
          const body = await readCopy(response, task);
          if (task !== recovery) return;
          if (!task.streaming) {
            if (!audioType(body.type)) throw new TypeError('Invalid recording');
            if (body.size !== songBytes) throw new Error('Invalid recording');
            localSong = window.URL.createObjectURL(body);
          }
          clearTimeout(task.timer);
          recovery = null;
          restart = false;
          if (task.streaming) watchClock();
          else play();
        } catch (e) {
          if (task !== recovery) return;
          clearTimeout(task.timer);
          controller.abort();
          const streamed = task.streaming;
          if (streamed) {
            resume ??= audio.currentTime;
            task.streaming = false;
            restart = true;
            ++attempt;
            audio.removeAttribute('src');
            audio.load();
            window.URL.revokeObjectURL(localSong);
            localSong = null;
          }
          if (!wanted || isOffline()) {
            recovery = null;
            recover();
          } else if (retry < 2 && ((streamed && !retry) || e?.name === 'TypeError')) {
            // The OS can report Wi-Fi throughout an outage. Space the
            // last retries apart so one short burst cannot defeat every
            // source. Pause cancels it, and a waveform seek still wins.
            waiting = true;
            update();
            const retryBy = performance.now() + 4000;
            task.timer = setTimeout(() => {
              if (!wanted || recovery !== task) return;
              if (performance.now() > retryBy) interrupted();
              else downloadSong(retry + 1, blobOnly || (streamed && e?.name !== 'TypeError'));
            }, retry ? 2000 : 1000);
          } else interrupted();
        }
      }
      function recover() {
        if (pacing) { useNative(); return; }
        if (recovery?.streaming) {
          // The reader owns the retry and the current playback position.
          recovery.controller.abort();
          return;
        }
        if (!wanted || recovery) return;
        resume ??= audio.currentTime;
        if (localSong) { interrupted(); return; }
        if (isOffline()) {
          // During a Wi-Fi handover the old range request can fail just
          // before the next network becomes usable. Honour this tap for
          // four seconds only. Pause cancels the pending retry.
          ++attempt;
          disarm();
          waiting = true;
          update();
          const now = performance.now();
          if (!reconnectUntil) reconnectUntil = now + 4000;
          if (now >= reconnectUntil) { interrupted(); return; }
          recovery = {offline:true, timer:setTimeout(interrupted, reconnectUntil - now)};
          return;
        }
        if (fallback) {
          if (canDownload) downloadSong();
          else interrupted();
          return;
        }
        // Don't spend a second timeout on the same stalled URL.
        fallback = true;
        play();
      }
      function bufferedThrough() {
        const ranges = audio.buffered;
        const t = resume ?? audio.currentTime;
        for (let i = 0; i < ranges.length; i++) {
          if (ranges.start(i) <= t + .1 && ranges.end(i) >= t) return ranges.end(i);
        }
        return 0;
      }
      // "playing" alone doesn't guarantee the decoder clock started.
      // Keep one low-frequency check running even if no "waiting" event
      // follows, without polling media state on each animation frame.
      function watchClock() {
        if (!wanted || recovery || watchdog !== undefined || document.hidden) return;
        const token = attempt;
        const start = resume ?? audio.currentTime, buffered = bufferedThrough(), received = progress;
        // During src selection Chrome may temporarily report EMPTY or
        // NO_SOURCE before the first LOADING event.
        const pendingHeader = !audio.readyState && (Boolean(pacing) || [0,2,3].includes(audio.networkState));
        headerCheck = pendingHeader;
        const delay = pendingHeader ?
          Math.max(900, headerLimit() - (performance.now() - requestedAt)) :
          fallback ? 6500 : slow || limited ? 4200 : 2200;
        watchdog = setTimeout(() => {
          watchdog = undefined;
          if (token !== attempt || !wanted || document.hidden || audio.ended) return;
          if (!audio.paused && !audio.seeking && audio.currentTime > start) {
            slowChecks = 0;
            if (waiting && audio.readyState >= 2) playing();
            else watchClock();
          } else if (audio.readyState < 3 && (bufferedThrough() > buffered + .1 ||
              ((progress > received || (pendingHeader && audio.readyState > 0)) && slowChecks === 0)) && ++slowChecks < 5) {
            // Retain downloaded data while it grows. Bound the grace
            // period in case the decoder never accepts its first sample.
            watchClock();
          } else recover();
        }, delay);
      }
      function buffering() {
        if (!wanted || waitingForCopy()) return;
        pacing?.pump?.();
        watchClock();
        if (waiting) return;
        waiting = true;
        update();
      }
      function play(reload = false) {
        const token = ++attempt;
        disarm();
        automaticRewind = 0;
        heardAt = -Infinity;
        wanted = true;
        waiting = false;
        error.textContent = '';
        audio.preload = 'auto';
        connect(reload);
        function failed(e) {
          if (token !== attempt || !wanted) return;
          if (e?.name === 'NotAllowedError') stop('Tap play to start the song.');
          else if (e?.name === 'AbortError' && audio.paused && !audio.error) stop();
          else recover();
        }
        // Submit play before any artwork, practice or layout work.
        // A pause or another tap invalidates this particular promise.
        try {
          const result = audio.play();
          if (token === attempt && wanted) buffering();
          result?.then(() => {
            if (token === attempt && wanted && waiting) playing();
          }, failed);
        } catch (e) { failed(e); }
      }
      function prime() {
        if (wanted || isOffline() || paceFirst || nav?.connection?.saveData || audio.error) return;
        if (audio.preload !== 'auto') audio.preload = 'auto';
      }
      // A refresh link is allowed to reopen an old, idle page after
      // installation. Never let that navigation interrupt this player.
      function keepSession() {
        if (/^\?refresh=[a-f0-9]{12}$/i.test(location.search)) {
          history.replaceState(history.state, '', location.pathname + location.hash);
        }
      }
      // Start buffering as soon as the user reaches the whole player.
      // Only its click handler starts sound, in the original gesture.
      panel.addEventListener('pointerdown', prime, {passive:true});
      panel.addEventListener('touchstart', prime, {passive:true});
      toggle.addEventListener('focus', prime);
      panel.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse') prime();
      });
      toggle.addEventListener('click', () => {
        if (wanted) { stop(); return; }
        triedAAC=false;
        if (paceFirst) {
          paceFirst = false;
          wanted = true;
          startPacing(resume ?? 0);
        } else play(retrySource());
        keepSession();
      });
      function seekPaced(t) {
        if (!pacing?.media || Math.abs(pacing.target - t) < .001) return;
        // A past seek can leave a separate playable region far beyond
        // the current fetch. Continue from the passage the listener
        // chose, without downloading the minutes between the two.
        const fetchedThrough = Math.max(0, pacing.offset - wire.header) * .024 / wire.frame;
        if (t < pacing.target || t > fetchedThrough || t > bufferedThrough()) startPacing(t, pacing.media);
      }
      function applySeek() {
        clearTimeout(seekTimer);
        seekTimer = undefined;
        if (!waitingForCopy() && resume !== null && audio.readyState >= 1) {
          const position = Math.min(resume, audio.duration || resume);
          resume = null;
          const moved = Math.abs(audio.currentTime - position) > .001;
          if (moved) audio.currentTime = position;
          // A drag back to zero before metadata changes the requested
          // passage even though the element's clock has never moved.
          seekPaced(position);
          if (moved) {
            lastSeek = performance.now();
            disarm();
            if (wanted) buffering();
          }
        }
        update();
      }
      seek.addEventListener('input', () => {
        keepSession();
        atTail = false;
        resume = Number(seek.value);
        if (paceFirst) {
          paceFirst = false;
          audio.preload = 'metadata';
          startPacing(resume);
          update();
          return;
        }
        if (waitingForCopy()) { update(); return; }
        if (audio.preload === 'none') audio.preload = 'metadata';
        connect(retrySource());
        // Show every drag position immediately, but avoid issuing a
        // separate decoder seek and range request for every pointer pixel.
        const delay = 75 - (performance.now() - lastSeek);
        if (delay > 0 && audio.readyState >= 1) {
          if (seekTimer === undefined) seekTimer = setTimeout(applySeek, delay);
          update();
          return;
        }
        applySeek();
      });
      seek.addEventListener('change', applySeek);
      audio.addEventListener('loadedmetadata', applySeek);
      function suppressRestart() {
        if (wanted || performance.now() >= automaticRewind) return false;
        audio.pause();
        if (audio.currentTime > 0) audio.currentTime = 0;
        return true;
      }
      audio.addEventListener('play', () => {
        // Respect native media keys as well as the on-screen button.
        if (!suppressRestart() && !wanted && !audio.paused && !audio.ended) {
          wanted = true;
          buffering();
        }
      });
      function playing() {
        if (wanted) pacing?.pump?.();
        if (waitingForCopy() || suppressRestart() || !wanted || audio.paused || audio.seeking || audio.readyState < 2) return;
        // A partial response can contain a valid duration but end before
        // the first timeupdate. Anchor the false-end check at first sound
        // and again after a deliberate seek, even at time zero.
        if (!Number.isFinite(heardAt) && !audio.ended && audio.currentTime < audio.duration - .35) {
          heard = audio.currentTime;
          heardAt = performance.now();
        }
        // Switch from a first-byte deadline to the playback clock once.
        // Repeated waiting/playing events alone must not postpone a stall.
        if (headerCheck) disarm();
        reconnectUntil = 0;
        waiting = false;
        watchClock();
        error.textContent = '';
        update();
      }
      audio.addEventListener('playing', playing);
      audio.addEventListener('waiting', buffering);
      audio.addEventListener('progress', () => { progress++; });
      audio.addEventListener('stalled', () => {
        if (audio.readyState < 3) buffering();
      });
      audio.addEventListener('seeked', () => {
        if (wanted && audio.readyState >= 3) playing();
      });
      audio.addEventListener('seeking', () => {
        seekPaced(audio.currentTime);
        heardAt = -Infinity;
        // Some mobile decoders rewind on their own before "ended".
        // An intentional waveform seek clears atTail first.
        if (atTail && wanted && audio.currentTime === 0) {
          automaticRewind = performance.now() + 650;
          stop();
        } else if (wanted) {
          disarm();
          watchClock();
        }
      });
      audio.addEventListener('timeupdate', () => {
        if (wanted) pacing?.pump?.();
        if (audio.ended && !audio.paused) audio.pause();
        atTail = wanted && !audio.seeking && audio.currentTime >= audio.duration - .35;
        if (wanted && !atTail && !audio.paused && !audio.seeking && audio.currentTime > 0) {
          heard = audio.currentTime;
          heardAt = performance.now();
        }
        if (waiting && !audio.seeking && !audio.paused && audio.currentTime > 0 && audio.readyState >= 3) {
          playing();
          return;
        }
        update();
      });
      audio.addEventListener('pause', () => {
        if (!waitingForCopy() && wanted && audio.paused && !audio.error && !audio.ended) stop();
      });
      audio.addEventListener('ended', () => {
        if (!audio.ended) return;
        // A truncated native MP3 can jump straight from its last sample
        // to the advertised duration with no error. Recover only when
        // normal playback cannot account for the jump. A seek resets it.
        const elapsed = (performance.now() - heardAt) * Math.max(1, audio.playbackRate || 1) / 1000;
        if (wanted && !localSong && !document.hidden && !audio.seeking &&
            resume === null && audio.currentTime - heard > elapsed + 2) {
          atTail = false;
          resume = heard;
          recover();
          return;
        }
        resume = null;
        stop();
      });
      audio.addEventListener('error', () => { if (audio.error && wanted) recover(); });
      function restoreClock() {
        // A frozen page's elapsed wall time says nothing about the stream.
        disarm();
        if (wanted) pacing?.pump?.();
        if (!wanted || recovery || document.hidden) return;
        if (audio.paused) stop();
        else watchClock();
      }
      document.addEventListener('visibilitychange', restoreClock);
      // The initial pageshow can arrive several seconds after a Play
      // gesture. Only a restored page needs to reset its stall check.
      window.addEventListener('pageshow', event => {
        if (event.persisted) restoreClock();
      });
      window.addEventListener('online', () => {
        if (wanted) pacing?.pump?.();
        if (!recovery?.offline) return;
        clearTimeout(recovery.timer);
        recovery = null;
        // Background tabs can deliver the online event before an expired
        // timer. A late reconnection must never start music on its own.
        if (performance.now() >= reconnectUntil) interrupted();
        else recover();
      });
      window.addEventListener('offline', () => {
        // Preserve the active request or locally available samples.
        if (wanted || localSong || (audio.readyState >= 2 && !audio.error)) return;
        resume ??= audio.currentTime;
        restart = true;
        stop();
      });
      if (nav?.connection?.saveData || paceFirst) audio.preload = 'none';
      if (audio.preload !== 'none') connect();
      update();
    }
    function onReturn() {
      if (!isOffline() && !isStandalone() && !/^#(?:practice|studio)(?:\/|$)/.test(location.hash)) {
        if (details) details.hidden = false;
        mount();
      }
    }
    // A temporary fullscreen session can return to the regular site.
    // The installed and offline editions continue to omit streaming.
    if (isStandalone()) {
      if (details) details.hidden = true;
      window.matchMedia?.('(display-mode: fullscreen)').addEventListener?.('change', onReturn);
      return;
    }
    if (isOffline() && details) {
      details.hidden = true;
    }
    if (!isOffline() && !/^#(?:practice|studio)(?:\/|$)/.test(location.hash)) {
      mount();
      return;
    }
    panel.tabIndex = 0;
    panel.addEventListener('pointermove', mount);
    panel.addEventListener('pointerdown', mount);
    panel.addEventListener('focusin', mount);
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('hashchange', onReturn);
      window.addEventListener('online', () => {
        if (isStandalone()) return;
        if (details) details.hidden = false;
        mount();
      });
    }
    if (!('IntersectionObserver' in window)) {
      mount();
      return;
    }
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) mount();
    });
    observer.observe(panel);
  }

  // BEGIN SHORE SOURCES
// Coordinates follow the 2904 × 1080 copperplate. The image itself stays still.
function createWater(image) {
  const {sin, cos, sqrt, PI, min, max} = Math;
  const tau = PI * 2;
  const foam = '#fff6dc', umber = '#70543a';
  // Stable brush positions. No state accumulates between frames or across seeks.
  let seed = 1250;
  function unit() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function ease(x) {
    x = max(0, min(1, x));
    return x*x*(3 - 2*x);
  }
  function cycle(n) {
    return n - Math.floor(n);
  }
  // A tapered horizontal cut, darker on the underside of a wave.
  function cut(ctx, x, y, w, h, rise) {
    ctx.moveTo(x-w, y);
    ctx.bezierCurveTo(x-w*.35, y-h+rise, x+w*.35, y-h-rise, x+w, y);
    ctx.bezierCurveTo(x+w*.35, y+h*.55-rise, x-w*.35, y+h*.55+rise, x-w, y);
  }

  const ripples = [];
  function inlet(n, left, right, far, near) {
    for (let i=0; i<n; i++) {
      const x = left + (right-left)*unit();
      const y = far + (near-far)*unit();
      const d = (y-600)/300;
      const radius = (8+26*unit())*(.59+d);
      // Let the horizon, cliffs, seal, beach and fading edge of the print show through.
      const bank = x < 1500 ? min(766, 785 - max(0, x-940)*.125) : 895;
      const edge = ease((bank-y)/42)*ease((y-far)/15);
      const depth = 200*Math.log((y-470)/170);
      const long = (x*.19+depth*6)*.017;
      const short = (x*.61-depth*3.7)*.045;
      ripples.push({x, y, radius, edge, d, long, short, a:unit()*tau, b:unit()*tau});
    }
  }
  inlet(115, 621, 1235, 678, 767);
  inlet(45, 576, 944, 720, 765);
  inlet(312, 1800, 2904, 636, 894);
  inlet(49, 1645, 1870, 703, 802);

  const lace = Array.from({length:32}, (_,i) => ({
    x: 578 + i*10.2, r: 4+8*unit(), a: unit()*tau, dy: unit()*5
  }));
  function sea(ctx, t, cue) {
    ctx.save();
    const alpha = ctx.globalAlpha*ease(t/.38);
    const wind = .9 + .25*cue.swell;
    // Gravity-wave dispersion at the scale of the engraving, w² = g k.
    const lowTime = t*sqrt(130*.017), highTime = t*sqrt(130*.045);
    // Two oblique wave trains cross each other. The vertical excursion of
    // their apparent surface grows nearer the eye. The crests break into
    // short engraved strokes rather than displacing any part of the plate.
    for (const p of ripples) {
      const u = p.long - lowTime;
      const v = p.short + highTime;
      const swell = sin(u);
      const x = p.x + wind*(.48+p.d)*(6*cos(u) + 3*sin(v) + 3*cos(t*1.51+p.a));
      const y = p.y + wind*(.45+p.d)*(2*swell + .8*cos(v) + .35*sin(t*1.73+p.b));
      p.px=x;
      p.py=y;
      p.width = p.radius*(.84 + .17*sin(p.a+v) + .12*cos(p.b+u));
      p.rise = .86*sin(p.b+v) + .47*swell;
      p.height = p.edge*(1.06+p.d)*wind*(1+.3*cos(u+p.b)+.25*sin(v+p.a)+.15*swell);
    }
    // Two batches keep the number of paint operations constant.
    ctx.beginPath();
    for (const p of ripples) cut(ctx,p.px,p.py+1.8,p.width*.94,p.height,p.rise);
    ctx.fillStyle=umber;
    ctx.globalAlpha=alpha*.145;
    ctx.fill();
    ctx.beginPath();
    for (const p of ripples) cut(ctx,p.px,p.py,p.width,p.height*.94,p.rise);
    ctx.fillStyle=foam;
    ctx.globalAlpha=alpha*(.29+.10*cue.glint);
    ctx.fill();

    // Shallow wash sweeps toward the printed diagonal of the near beach.
    for (let i=0;i<2;i++) {
      const a = cycle(t/7.8 + i*.5 + .23);
      const pulse = sin(a*PI);
      ctx.beginPath();
      for (const p of lace) {
        const front = .177*(p.x-620) + 722 + 26*a;
        const x = p.x + 6*sin(t*.77+p.a*.25) - 18*a;
        const y = front + 1.4*sin(p.x*.057-t*1.26) + p.dy;
        cut(ctx,x,y,p.r*(.92+.2*cos(p.a+t*2.4)),1.75+.52*sin(t*3+p.a),-1);
        cut(ctx,x+3,y+2.3,p.r*.57,.8,-.58);
      }
      ctx.globalAlpha = alpha*(.42+.12*cue.swell)*pulse*pulse;
      ctx.fill();
    }
    ctx.restore();
  }

  const threads = Array.from({length:68}, () => ({
    u:unit(), offset:unit(), speed:.63+unit()*.18, length:.044+.13*unit(), width:.54+unit()*1.25
  }));
  const spray = Array.from({length:55}, () => ({
    x:603+unit()*61, vx:(unit()-.5)*76, offset:unit(), speed:.63+unit()*.55, apex:5+unit()*17
  }));
  function falls(ctx, t, cue) {
    ctx.save();
    const alpha = ctx.globalAlpha*ease(t/.38);
    const flow = .92+.28*cue.flow;
    // Streamlets spill over the lip with horizontal momentum. Free fall
    // lengthens each thread as it enters the mist at the foot of the cliff.
    for (let ink=0;ink<2;ink++) {
      ctx.beginPath();
      for (let i=ink;i<threads.length;i+=2) {
        const p=threads[i], a=cycle(t*p.speed+p.offset);
        const x=599+29*p.u, vx=10+24*p.u;
        const width=p.width*ease(a*7)*ease((1-a)*6);
        const l=a*(1-p.length), r=l+p.length;
        const x0=x+vx*l, x1=x+vx*r;
        const y0=464+3*p.u + 12*l + 171*l*l;
        const y1=464+3*p.u + 12*r + 171*r*r;
        const mid=(x0+x1)*.5;
        const y=464+3*p.u + 6*(l+r) + 171*l*r;
        ctx.moveTo(x0,y0);
        ctx.quadraticCurveTo(mid-width,y,x1,y1);
        ctx.quadraticCurveTo(mid+width,y,x0,y0);
      }
      ctx.fillStyle=ink?foam:umber;
      ctx.globalAlpha=alpha*flow*(ink ? .55 : .155);
      ctx.fill();
    }

    // Spindrift rises from the pool and falls back into it.
    ctx.beginPath();
    for (const p of spray) {
      const a=cycle(t*p.speed+p.offset);
      const y=665 - 4*flow*p.apex*a*(1-a);
      const x=p.x+p.vx*a, r=sin(a*PI);
      cut(ctx,x,y,2.4*r,1.8*r,r*(a-.5));
    }
    ctx.globalAlpha=alpha*flow*.53;
    ctx.fill();

    // Outward rings at water level disperse into the existing highlights.
    for(let i=0;i<4;i++) {
      const a=cycle(t*.29+i*.25);
      const width=28+92*a;
      ctx.beginPath();
      cut(ctx,635,666+20*a,width,2.35-a,-.3);
      cut(ctx,637+width*.55,669+20*a,width*.55,1.3-a,.5);
      ctx.globalAlpha=alpha*flow*.44*sin(PI*a);
      ctx.fill();
    }
    ctx.restore();
  }
  return {sea,falls};
}

// True Nature • Two gulls in the upper-right sky of the 2904 × 1080 print.
// Everything runs from recording time, including the lag of the outer feathers.
function createGulls(image) {
  const {sin, cos, PI, min, max} = Math;
  const scaleX = (image.naturalWidth || image.width) / 2904;
  const scaleY = (image.naturalHeight || image.height) / 1080;
  function print(c,x,y,w,h,px,py) {
    c.drawImage(image,x*scaleX,y*scaleY,w*scaleX,h*scaleY,px,py,w,h);
  }
  const paper = '#fff3da', quill = '#79644e', ink = '#5a4837';

  // Only the ink footprints are covered. Sample parallel hatching a little
  // above or below each bird. Soft edges keep the grain of the actual print.
  function repair(x,y,w,h,dx,dy,strokes,r) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    c.lineJoin = c.lineCap = 'round';
    c.beginPath();
    for (const points of strokes) {
      c.moveTo(points[0]-x,points[1]-y);
      for (let i=2; i<points.length; i+=2) c.lineTo(points[i]-x,points[i+1]-y);
    }
    for (let i=5; i>=0; --i) {
      c.lineWidth = 2*(r+i);
      c.globalAlpha = 1/(i+1);
      c.stroke();
    }
    c.globalCompositeOperation = 'source-in';
    print(c,x+dx,y+dy,w,h,0,0);
    return {x,y,canvas};
  }
  const patches = [
    repair(1995,128,160,88,6,42,[
      [2013,198,2042,184,2052,182,2070,182,2080,184,2090,190,2096,187],
      [2079,191,2077,181,2092,166,2114,155,2137,146]
    ],9),
    repair(1894,215,112,76,41,27,[
      [1908,276,1928,265,1939,261,1953,261,1964,264,1969,263],
      [1956,261,1963,249,1973,239,1990,229]
    ],6)
  ];

  function gull(c,x,y,size,heading,bank,phase,power) {
    c.save();
    c.translate(x,y);
    c.scale(size,size);
    c.lineJoin = c.lineCap = 'round';
    function stroke(colour,width) {
      c.strokeStyle = colour;
      c.lineWidth = width;
      c.stroke();
    }
    function wash(colour) {
      c.fillStyle = colour;
      c.fill();
    }

    // Orthographic view of the orbit, with the eye just above the water.
    // Foreshortening and banking come from the same heading as the flight.
    const fx=cos(heading), fz=-sin(heading), fy=-.21*fz;
    const sx=fz*cos(bank), sy=sin(bank)+.21*fx*cos(bank);
    const ux=fz*sin(bank), uy=-cos(bank)+.21*fx*sin(bank);
    const arm=.31*power*sin(phase), hand=.49*power*sin(phase-.83);
    const reach=cos(arm), span=cos(hand), lift=sin(arm), tip=sin(hand);
    function wing(side) {
      // Shoulder to wrist and wrist to wingtip rotate independently.
      // The first coordinate measures span, the next camber, the last sweep.
      function p(r,u,f) {
        f*=1-.83*Math.abs(fz);
        const a=min(32,r), b=r-a;
        const s=side*(a*reach+b*span), h=u+a*lift+b*tip;
        return [s*sx+h*ux+f*fx,s*sy+h*uy+f*fy];
      }
      c.beginPath();
      c.moveTo(...p(3,2,4));
      c.bezierCurveTo(...p(19,16,8),...p(31,14,7),...p(42,12,4));
      c.quadraticCurveTo(...p(57,9,1),...p(71,10,-6));
      c.quadraticCurveTo(...p(60,5,-6),...p(51,4,-5));
      c.bezierCurveTo(...p(33,2,-6),...p(19,3,-8),...p(3,-4,-7));
      wash('#c8b499');
      stroke(quill,1.16);
      c.beginPath();
      c.moveTo(...p(4,2,3));
      c.quadraticCurveTo(...p(24,16,7),...p(46,10,3));
      stroke(paper,1.6);
      c.beginPath();
      c.moveTo(...p(5,-1,-5));
      c.quadraticCurveTo(...p(26,8,1),...p(47,7,-4));
      for (let i=0;i<4;i++) {
        c.moveTo(...p(40+i*4,8,-1));
        c.quadraticCurveTo(...p(51+i*2,7.5-i,-4),...p(71-i*4.7,10-i*1.43,-6));
      }
      for (let i=11; i<36; i+=3) {
        c.moveTo(...p(i,6-3.4*(1-i/36)**2,1));
        c.lineTo(...p(i+6,2.3-4*(1-i/36)**2,-6));
      }
      stroke('rgba(91,68,46,.55)',.86);
    }

    const near = fx<0 ? -1 : 1;
    wing(-near);
    const tx=-31*fx, ty=-31*fy;
    c.beginPath();
    c.moveTo(0,-3);
    c.quadraticCurveTo(tx*.73,ty-3,tx+7*sx,ty+7*sy);
    c.quadraticCurveTo(tx-fx*6,ty-fy*6,tx-7*sx,ty-7*sy);
    c.quadraticCurveTo(tx*.5,ty+5,0,4);
    wash('#bba78e');
    stroke(quill,1.28);
    c.beginPath();
    c.ellipse(-4*fx,-4*fy,5.8+10*Math.abs(fx),5,-.43*fx*fz,0,2*PI);
    wash('#dbc6a6');
    stroke(quill,1.15);
    c.beginPath();
    c.moveTo(0,2.5);
    c.quadraticCurveTo(-14*fx,-14*fy+5,tx,ty);
    c.moveTo(-2*fx,0);
    c.lineTo(tx,ty-1);
    stroke('rgba(112,88,63,.6)',.8);
    wing(near);

    // A light crown, a tapered bill and one pen mark for the eye.
    const hx=12*fx, hy=12*fy-2.5;
    c.beginPath();
    c.moveTo(hx+2*fx,hy+1);
    c.lineTo(hx+11*fx,hy+5*fy+1);
    c.lineTo(hx+2*fx,hy-1.4);
    wash(ink);
    c.beginPath();
    c.ellipse(hx,hy,4.4,3.35,0,.35*PI,2.1*PI);
    wash(paper);
    stroke('rgba(101,77,54,.55)',.93);
    c.beginPath();
    c.arc(hx+fx*2.25,hy-.44,.74,0,2*PI);
    wash(ink);
    c.restore();
  }

  function draw(c,t,cue) {
    const length=276.64, ramp=.84;
    const age=max(0,min(t,length-t)), v=min(1,age/ramp);
    const s=max(0,min(length-ramp,t-ramp/2+(t<length/2?1:-1)*ramp*(1-v)**2/2));
    const u=2*PI*s/(length-ramp);
    const mix=min(1,age/.32), wind=(cue?.flight || 0)*v;
    const start=-2.005;
    const angle=start+15*u+.23*sin(4*u)+.12*sin(13*u);
    const sway=16*sin(6*u)+11*sin(19*u);
    const rise=18*(cos(angle)-cos(start))+9*sin(21*u)+6*sin(11*u)
      -12*(1-cos(5*u))-15*wind;
    if (mix>0) {
      for (let n=0; n<2; n++) {
        const a=angle+n*(.12*sin(17*u)-.077*sin(9*u));
        const x=2074-120*n+215*(sin(a)-sin(start))+sway+n*17*sin(12*u);
        const y=182+78*n+rise+n*(10*sin(16*u)+7*sin(27*u)-8*wind-5*(1-cos(14*u)));
        const size=(n ? .664 : 1)*(1-.116*(cos(a)-cos(start))+.033*sin(8*u));
        const bend=min(1,s/4,(length-ramp-s)/4);
        const bank=-.29-.12*n+bend*(2-bend)*(.72+.12*n+.12*sin(31*u+2*n)+.085*wind);
        const burst=max(0,cos(27*u+1.32*n+.53*sin(8*u)))**2;
        const power=v*v*(.058+.68*burst+.32*wind);
        const phase=2*PI*(1.52+.13*n)*s+.86*sin(26*u)+2.1*n;
        gull(c,x,y-1.15*power*sin(phase-.8),size,a,bank,phase,power);
      }
    }
    // Settle onto the exact printed linework when the recording ends.
    if (mix<1) {
      c.save();
      c.globalAlpha*=1-mix;
      for (const {x,y,canvas} of patches)
        print(c,x,y,canvas.width,canvas.height,x,y);
      c.restore();
    }
  }
  return {patches,draw};
}

// True Nature. The caption boundaries below also cue the water and gulls.
// Times are seconds on the recording. An empty caption clears the previous line.
const lines = [[13.12,"I watched the shoreline breathe"],[16.85,"Like it knew my name"],[19.9,"Salt on the wooden rail"],[24,"Rain in the cane"],[27.06,"The gulls cut silver arcs"],[31.08,"Over sleeping stone"],[34.28,"And every root below"],[37.54,"Was learning how to grow"],[40.83,""],[42.88,"Then the water rose"],[45.61,"The reflections meet its eyes"],[49.1,"Pulled the core from my bones"],[50.96,"Laid the light at my feet for me to walk"],[56.33,"True Nature unfolding"],[59.86,"True Nature unfolding"],[63.56,"The seas growing tall"],[66.21,"In wisdom like trees"],[70.04,"oh, true nature"],[72.7,""],[77.1,"oh, true nature"],[79.9,""],[84.6,"True Nature unfolding"],[88.17,"True Nature unfolding"],[91.91,"I bend to the tide"],[94.35,"And it bends me free"],[97.6,""],[105.84,"A river wore the moon"],[109.27,"Like a ring of glass"],[112.64,"I saw the old pine stand"],[115.96,"Watching shadows pass"],[119.32,"The hill kept its silence"],[123.4,"But the moss still sang"],[127.03,"Every wound I hid"],[130.03,"Found a gentler hand"],[134.71,"Then the water rose"],[136.75,"And the sky came near"],[138.56,"Every broken part of me"],[140.63,"Started crystal-clear"],[144.7,""],[148.2,"True Nature unfolding"],[151.75,"True Nature unfolding"],[155.58,"The seas growing tall"],[158.1,"In wisdom like trees"],[161.95,"oh, true nature"],[164.7,""],[169.35,"oh, true nature"],[171.8,""],[176.38,"True Nature unfolding"],[179.85,"True Nature unfolding"],[183.62,"I bend to the tide"],[186.05,"And it bends me free"],[189.45,""],[191.92,"I used to call it loss"],[195.62,"When the flood came in"],[198.76,"Now I see the wide, wild way"],[201.72,"A beginning lives within"],[205.62,"One hand to the driftwood"],[209.18,"One hand to the flame"],[212.43,"The whole world humming low"],[216.56,"Saying I'm the same"],[218.88,"True Nature unfolding"],[222.39,"True Nature unfolding"],[226.24,"The seas growing tall"],[228.98,"In wisdom like trees"],[232.86,"oh, true nature"],[235.4,""],[240.04,"oh, true nature"],[242.6,""],[247.28,"True Nature unfolding"],[250.85,"True Nature unfolding"],[254.78,"I bend to the tide"],[257.21,"And it bends me free"],[261.55,"True Nature unfolding"],[265.09,"True Nature unfolding"],[268.99,"The seas growing tall"],[271.77,"In wisdom like trees"]];

// Each row names a caption index and the strength of four accents at its onset.
// Zero means the artist's ordinary current or glide continues unchanged.
const shoreKeys = [
  // line  swell  flow  glint  flight
  [ 0,    .46,   .09,  .06,   .08], // shoreline breath
  [ 1,    .07,   .03,  .02,   .12],
  [ 2,    .14,   .12,  .21,   .08],
  [ 3,    .20,   .66,  .06,   .10], // rain
  [ 4,    .12,   .26,  .31,  1.00], // gulls cut silver arcs
  [ 5,    .02,   .02,  .04,   .18],
  [ 7,    .14,   .22,  .06,   .04],
  [ 9,    .70,   .48,  .16,   .00], // water rises
  [10,    .38,   .16,  .60,   .06], // reflections
  [11,    .12,   .11,  .09,   .04],
  [12,    .17,   .15,  .67,   .06], // light on the water
  [13,    .19,   .13,  .15,   .20],
  [14,    .32,   .19,  .20,   .14],
  [15,    .65,   .33,  .28,   .08], // seas growing tall
  [16,    .16,   .14,  .10,   .11],
  [18,    .00,   .00,  .00,   .00],
  [19,    .10,   .05,  .15,   .12],
  [20,    .01,   .00,  .02,   .07],
  [22,    .26,   .10,  .12,   .06],
  [23,    .56,   .22,  .16,   .11], // bend to the tide
  [24,    .21,   .08,  .27,   .47], // free
  [25,    .00,   .00,  .04,   .08],
  [26,    .28,   .78,  .36,   .00], // river
  [27,    .09,   .22,  .62,   .06], // glass
  [28,    .04,   .10,  .12,   .08],
  [29,    .02,   .08,  .03,   .20],
  [30,    .00,   .00,  .00,   .00], // silence
  [31,    .03,   .23,  .10,   .04],
  [33,    .06,   .03,  .05,   .02],
  [34,    .73,   .54,  .10,   .04], // water rises
  [35,    .51,   .27,  .27,   .43], // sky
  [36,    .23,   .13,  .12,   .26],
  [37,    .15,   .11,  .71,   .08], // crystal-clear
  [38,    .00,   .00,  .00,   .00],
  [40,    .36,   .22,  .12,   .18],
  [41,    .69,   .36,  .24,   .11],
  [42,    .17,   .13,  .10,   .05],
  [44,    .00,   .00,  .00,   .00],
  [45,    .13,   .09,  .12,   .15],
  [46,    .02,   .02,  .03,   .06],
  [48,    .30,   .16,  .15,   .04],
  [49,    .60,   .23,  .19,   .12],
  [50,    .19,   .09,  .28,   .53],
  [52,    .00,   .00,  .00,   .00],
  [53,    .82,   .89,  .15,   .14], // flood
  [54,    .52,   .34,  .26,   .58], // wide, wild way
  [55,    .15,   .12,  .11,   .22],
  [56,    .35,   .16,  .06,   .09],
  [57,    .17,   .12,  .46,   .06], // flame
  [58,    .07,   .06,  .05,   .04],
  [59,    .02,   .01,  .02,   .04],
  [61,    .37,   .24,  .15,   .15],
  [62,    .73,   .38,  .28,   .12],
  [63,    .18,   .14,  .09,   .04],
  [65,    .00,   .00,  .00,   .00],
  [66,    .12,   .10,  .14,   .15],
  [67,    .01,   .00,  .00,   .06],
  [69,    .29,   .15,  .16,   .05],
  [70,    .62,   .25,  .16,   .11],
  [71,    .19,   .10,  .31,   .55],
  [72,    .17,   .12,  .12,   .17],
  [73,    .30,   .20,  .10,   .10],
  [74,    .58,   .29,  .21,   .04],
  [75,    .10,   .06,  .08,   .03]
].map(([i, ...levels]) => [lines[i][0], ...levels]);
shoreKeys.unshift([lines[0][0] - 4, 0, 0, 0, 0]);
shoreKeys.push([276.6, 0, 0, 0, 0]);

// The song clock is the only input. A seek, stall or skipped paint therefore
// lands on the same accent as uninterrupted playback. Hermite interpolation
// eases into and out of each lyric with zero velocity and no overshoot.
function shoreCue(t) {
  let lo = 0, hi = shoreKeys.length - 1;
  if (!(t > shoreKeys[lo][0] && t < shoreKeys[hi][0])) {
    return {swell: 0, flow: 0, glint: 0, flight: 0};
  }
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (shoreKeys[mid][0] <= t) lo = mid;
    else hi = mid;
  }
  const a = shoreKeys[lo], b = shoreKeys[hi];
  const u = (t - a[0]) / (b[0] - a[0]);
  const k = u * u * (3 - 2 * u);
  return {
    swell:  a[1] + (b[1] - a[1]) * k,
    flow:   a[2] + (b[2] - a[2]) * k,
    glint:  a[3] + (b[3] - a[3]) * k,
    flight: a[4] + (b[4] - a[4]) * k
  };
}
  // END SHORE SOURCES

  // The print always remains in the DOM at full detail. These three
  // transparent windows are the only surfaces repainted by the player.
  function mountShore(song) {
    const frame=host.querySelector('.coast-frame');
    const image=frame.querySelector('.coast-print');
    const toggle=host.querySelector('.nature-video-toggle');
    const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const home=document.getElementById('view-journey');
    let active=!motion?.matches, manual=false, visible=true, away=false;
    let view=null, handle=0, previousTime=-1, lastTick=-Infinity;
    let gulls, water, preview, original='', invalid=false;
    const layer = (box,name,scale) => {
      const [x,y,w,h]=box;
      const canvas=document.createElement('canvas');
      canvas.className='coast-'+name;
      canvas.style.cssText='left:'+100*x/2904+'%;top:'+100*y/1080+'%;width:'+100*w/2904+'%;height:'+100*h/1080+'%';
      canvas.width=Math.ceil(w*scale);
      canvas.height=Math.ceil(h*scale);
      const ctx=canvas.getContext('2d');
      if (!ctx) throw Error('Canvas unavailable');
      const sx=canvas.width/w, sy=canvas.height/h;
      ctx.setTransform(sx,0,0,sy,-x*sx,-y*sy);
      return {canvas, paint(draw,t,cue) {
        ctx.clearRect(x-1,y-1,w+2,h+2);
        draw(ctx,t,cue);
      }};
    };
    function release() {
      if (view) view.root.remove();
      view=null;
      previousTime=-1;
    }
    function prepare() {
      const scale=Math.min(1,Math.max(.35,Math.ceil(frame.clientWidth*(window.devicePixelRatio||1)/2904*8)/8));
      if (view && view.scale===scale) return;
      const root=document.createElement('div');
      root.className='coast-motion';
      root.setAttribute('aria-hidden','true');
      const sea=layer([320,600,2584,305],'sea',scale);
      const falls=layer([500,430,380,310],'falls',scale);
      const sky=layer([1760,0,950,385],'sky',scale);
      root.append(sea.canvas,falls.canvas,sky.canvas);
      release();
      view={root,sea,falls,sky,scale};
      water ||= createWater(image);
    }
    function paint(t) {
      if (!view || invalid) {
        prepare();
        invalid=false;
        previousTime=-1;
      }
      const {root,sky,sea,falls}=view;
      // Wait for the actual artwork to decode. Erasing the printed gulls
      // and painting their moving silhouettes must happen in the same paint.
      const ready=image.complete && image.naturalWidth===2904 &&
        image.parentElement.classList.contains('printed');
      if (!ready && !preview) {
        // Reuse the small first paint on cold starts. Its gulls share
        // exactly the same coordinates as the full print. Flight continues
        // through the resolution upgrade without a second take-off.
        preview=new Image();
        preview.onload=sync;
        preview.src='music-video/assets/coast-preview.webp?v=65223a96927b';
      }
      const paper=ready ? image : preview;
      const src=paper.currentSrc || paper.src;
      if (paper.complete && paper.naturalWidth && src && original!==src) {
        gulls=createGulls(paper);
        original=src;
        previousTime=-1;
      }
      if (previousTime===t) return;
      const cue=shoreCue(t);
      sea.paint(water.sea,t,cue);
      falls.paint(water.falls,t,cue);
      if (gulls) {
        sky.paint((ctx,time,accent)=>{
          for (const patch of gulls.patches) ctx.drawImage(patch.canvas,patch.x,patch.y);
          gulls.draw(ctx,time,accent);
        },t,cue);
      }
      if (!root.parentNode) frame.append(root);
      previousTime=t;
    }
    function stop() {
      if (handle) cancelAnimationFrame(handle);
      handle=0;
    }
    function onScreen() {
      return visible && !away && !document.hidden && !home?.hidden &&
        !document.documentElement.classList.contains('opening-practice');
    }
    function tick(now) {
      handle=0;
      if (!active || !onScreen()) return;
      if (song.ended || (song.paused && !song.currentTime)) { release();return; }
      if (song.seeking) return;
      if (!song.paused && song.readyState>=2) handle=requestAnimationFrame(tick);
      // Cadence is bounded on high-refresh phones. Each frame samples the
      // music directly, including after a seek or a background-tab pause.
      if (now-lastTick<1000/30-1 && handle) return;
      lastTick=now;
      try { paint(song.currentTime); }
      catch (e) {
        // The drawing surface can be unavailable on memory-constrained
        // devices. The cover, audio, transcript and controls still work.
        stop();
        release();
        active=false;
        indicate();
        console.warn('Coast animation unavailable',e);
      }
    }
    function sync() {
      stop();
      lastTick=-Infinity;
      if (!active || song.ended || (song.paused && !song.currentTime)) { release();return; }
      if (onScreen() && !song.seeking) handle=requestAnimationFrame(tick);
    }
    function indicate() {
      frame.dataset.video=active?'on':'off';
      toggle.setAttribute('aria-pressed',String(active));
      toggle.title=active?'Turn video off':'Turn video on';
    }
    function set(on) {
      active=on;
      indicate();
      if (!on) { gulls=null;original='';water=null; }
      sync();
    }
    toggle.addEventListener('click',()=>{ manual=true;set(!active); });
    const preference=()=>{if(!manual)set(!motion.matches);};
    if (motion?.addEventListener) motion.addEventListener('change',preference);
    else motion?.addListener?.(preference);
    for (const type of ['play','playing','loadeddata','seeked','seeking','pause','ended','emptied','canplay']) {
      song.addEventListener(type,sync);
    }
    for (const type of ['waiting','stalled']) song.addEventListener(type,()=>{
      if (song.readyState<2) stop();
    });
    image.addEventListener('load',sync);
    frame.addEventListener('coastprinted',sync);
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('pagehide',()=>{away=true;stop();});
    window.addEventListener('pageshow',()=>{away=false;sync();});
    window.addEventListener('hashchange',sync);
    const resize=()=>{invalid=true;sync();};
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(frame);
    else window.addEventListener('resize',resize);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(frame);
    }
    if (home && 'MutationObserver' in window) {
      new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:['hidden']});
    }
    set(active);
  }

  function mountViewing() {
    const stack=host.querySelector('.coast-stack');
    const stage=host.querySelector('.coast-hero');
    const player=host.querySelector('#site-music-panel');
    const caption=document.createElement('div');
    caption.className='nature-lyric';
    caption.hidden=true;
    caption.lang='en';
    stack.insertBefore(caption,player);
    let bound=false;
    function connect() {
      const song=host.querySelector('audio');
      if (!song || bound) return;
      bound=true;
      mountShore(song);
      const cc=host.querySelector('.nature-cc');
      const resize=host.querySelector('.nature-size');
      let enabled=false, alarm, previous='', expanded=false, native=false;
      function sync(){
        clearTimeout(alarm);
        if(!enabled || document.hidden)return;
        const t=song.currentTime, next=lines.findIndex(line=>line[0]>t);
        const text=song.ended?'':lines[(next<0?lines.length:next)-1]?.[1]||'';
        if(text!==previous){caption.textContent=previous=text;}
        if(!song.paused && !song.seeking && next>=0 && song.readyState>=2){
          alarm=setTimeout(sync,Math.max(32,1000*(lines[next][0]-t)/(song.playbackRate||1)+4));
        }
      }
      cc.addEventListener('click',()=>{
        enabled=!enabled;
        cc.setAttribute('aria-pressed',String(enabled));
        cc.title=enabled?'Hide lyrics':'Show lyrics';
        caption.hidden=!enabled;
        stack.classList.toggle('with-lyrics',enabled);
        sync();
      });
      for(const event of ['play','pause','timeupdate','seeking','seeked','playing','ratechange','ended']){
        song.addEventListener(event,()=>{if(enabled)sync();});
      }
      document.addEventListener('visibilitychange',sync);
      // The same picture and audio stay mounted when entering theatre view.
      // A fixed stage also works in browsers without element fullscreen.
      function display(on) {
        expanded=on;
        stage.classList.toggle('nature-theatre',on);
        document.documentElement.classList.toggle('nature-open',on);
        resize.setAttribute('aria-pressed',String(on));
        resize.title=on?'Exit full screen':'Full screen';
        const levels=document.getElementById('stage-path');
        if(levels)levels.inert=on;
        if(!on)resize.focus({preventScroll:true});
      }
      function close(){
        if(!expanded)return;
        if(document.fullscreenElement===stage)document.exitFullscreen().catch(()=>{});
        native=false;
        display(false);
      }
      resize.addEventListener('click',()=>{
        if(expanded){close();return;}
        display(true);
        if(stage.requestFullscreen && document.fullscreenEnabled) {
          try {
            stage.requestFullscreen().catch(()=>{}); // retain the in-page stage
          } catch {}
        }
      });
      document.addEventListener('fullscreenchange',()=>{
        if(document.fullscreenElement===stage)native=true;
        else if(native)close();
      });
      document.addEventListener('keydown',e=>{
        if(!expanded || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey)return;
        if(e.key==='Escape') {e.preventDefault();close();}
        else if(e.key===' ' && e.target===document.body) {
          e.preventDefault();host.querySelector('.nature-play').click();
        }
      });
      for (const event of ['hashchange','pagehide']) window.addEventListener(event,close);
    }
    connect();
    if (!bound && 'MutationObserver' in window) {
      const watch=new MutationObserver(()=>{connect();if(bound)watch.disconnect();});
      watch.observe(player,{childList:true,subtree:true});
    }
  }

  // The offline practice export embeds the print alone.
  if (typeof module !== 'undefined' && module.exports && typeof document === 'undefined') {
    module.exports = {
      offline: '<style>' + landscape + '</style>' + artwork.replace('<!-- controls -->', '') +
        '<script>(' + mountPrint.toString() + ')();</script>'
    };
    return;
  }

  const host = document.getElementById('homepage-feature');
  if (!host || host.hasChildNodes()) return;
  const styles = document.createElement('style');
  styles.textContent = landscape + playerStyles;
  document.head.append(styles);
  host.innerHTML = artwork.replace('<!-- controls -->', () => controls);
  mountPrint();
  mountSong();
  mountViewing();

  // Display-mode changes must never leave a hidden recording playing.
  const panel = document.getElementById('site-music-panel');
  const modes = ['standalone', 'minimal-ui', 'fullscreen', 'window-controls-overlay']
    .map(mode => window.matchMedia?.('(display-mode: ' + mode + ')'));
  function syncPanel() {
    const standalone = window.navigator.standalone === true || modes.some((mode,i) => mode?.matches && !(i===2 && host.querySelector('.nature-theatre')));
    // Keep Pause accessible for buffered playback during a connection
    // change. An offline first visit still has no mounted song.
    panel.hidden = standalone || (navigator.onLine === false && !panel.querySelector('audio'));
    if (standalone) panel.querySelector('audio')?.pause();
  }
  for (const mode of modes) mode?.addEventListener?.('change', syncPanel);
  for (const type of ['online','offline','appinstalled']) window.addEventListener(type, syncPanel);
  syncPanel();
  // Tell the practice scheduler when it can spend bandwidth on future lessons.
  const print = host.querySelector('img');
  const media = () => host.querySelector('audio');
  Object.defineProperties(host, {
    constrained: {get() { return media()?.dataset.constrained==='true'; }},
    playing: {get() {
      const audio = media();
      return Boolean(audio && (!audio.paused || audio.seeking));
    }},
    busy: {get() {
      const audio = media();
      return !print.complete || Boolean(audio && audio.preload !== 'none' && audio.readyState < 2 && !audio.error);
    }}
  });
  const notify = () => host.dispatchEvent(new Event('ready'));
  for (const type of ['load','error','loadeddata','pause']) host.addEventListener(type, notify, true);
  notify();
})();

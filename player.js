// True Nature • The Living Shore
// One deferred script keeps the artwork, controls and synchronized film together.
// The host preloads just one print. No iframe, cross-origin fetch or extra player.
(() => {
  'use strict';
  const artwork = `        <div class="coast-hero">
        <div class="coast-stack">
        <div class="coast-scene">
          <div class="coast-frame">
            <div class="coast-paper">
            <template id="coast-images">
              <img class="coast-print" loading="lazy" src="music-video/assets/coast-1819.webp?v=36685d6554f0" width="1819" height="865" alt="Three sketched circles with light shining through the centre on the ocean horizon between a mountain waterfall and a breaking wave" fetchpriority="high" draggable="false">
              <img class="coast-print" loading="lazy" src="music-video/assets/coast-858.webp?v=b9ec2e891008" width="1819" height="865" alt="Three sketched circles with light shining through the centre on the ocean horizon between a mountain waterfall and a breaking wave" fetchpriority="high" draggable="false">
            </template>
            </div>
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
      <audio id="site-song" data-src="music-video/assets/true-nature.mp3" data-stream="music-video/assets/true-nature-stream.mp3" preload="metadata" title="True Nature"></audio>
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
      <label class="nature-motion-choice"><input type="checkbox" autocomplete="off">Animate the landscape</label>
    </template>
    </div>
  </aside>
  </details>
`;
  const landscape = `/* The art extends behind the player. Fade the painted controls out of the
   reference so the live waveform and level links are the only controls. */
.coast-hero { width: 100%; position: relative; }
.coast-stack { width: 100%; margin-inline: auto; }
.coast-scene {
  position: relative; width: 100%; aspect-ratio: 1819 / 506;
  pointer-events: none; isolation: isolate;
}
.coast-frame {
  position: absolute; inset: 0 0 auto; min-height: 0; aspect-ratio: 1819 / 676;
  overflow: hidden;
}
.coast-paper {
  position:absolute;inset:0;
  --tide: linear-gradient(black 78%, transparent 100%);
  -webkit-mask-image: var(--tide); mask-image: var(--tide);
}
.coast-film { position:absolute; inset:0; width:100%; height:100%; opacity:0; pointer-events:none; }
.coast-film { display:block; object-fit:fill; }
.coast-film {
  --fade: linear-gradient(black 86%, transparent);
  -webkit-mask-image:var(--fade);mask-image:var(--fade);
}
.coast-film {transition:opacity .15s linear}
.coast-frame.filming .coast-film {opacity:1}
/* Keep the print solid until the moving frame covers it. Fading both
   layers at once exposes the pale page in the middle of the transition. */
.coast-frame.filming .coast-paper {opacity:0;transition:opacity .1s linear .15s}
@media (prefers-reduced-motion:no-preference) {
  .coast-frame:is(.first-swell,.filming) .coast-paper { animation:first-tide 2.8s ease-out both }
  @keyframes first-tide {to {transform:scale(1.012); filter:brightness(1.035)}}
}
/* Reserve the engraving's space, but never paint a stretched thumbnail
   or a partially downloaded image underneath the finished print. */
.coast-print {
  display: block; width: 100%; height: auto; opacity: 0;
  --paper: linear-gradient(black 52%, transparent 58.8%),
    linear-gradient(to right,black 31%,transparent 37.4%,transparent 62.6%,black 69%);
  -webkit-mask-image: var(--paper); mask-image: var(--paper);
}
.coast-stack #site-music-panel { position: relative; margin: 5px auto 6px; }
@media (min-width:701px) {
  /* Place the controls just below the walker's feet on the new headland. */
  .coast-scene { aspect-ratio: 1819 / 546; }
  .coast-stack .music-player-window { background-color: #f0e9d8f5; }
  .coast-stack {
    width: min(100%, max(720px, calc((100vh - 235px) * 3.33)));
    width: min(100%, max(720px, calc((100svh - 235px - env(safe-area-inset-bottom, 0px) - env(safe-area-inset-top, 0px)) * 3.33)));
  }
}
@media (min-aspect-ratio: 11/5) {
  .coast-scene {
    --sides: linear-gradient(to right,transparent, black 7%,black 93%,transparent);
    -webkit-mask-image: var(--sides); mask-image: var(--sides);
    padding-bottom: 9%;
    box-sizing: content-box;
    margin-bottom: -9%;
  }
}
@media (max-width:700px) {
  .coast-stack #site-music-panel { margin-top: 9vw; }
}
`;
  const playerStyles = `.nature-play[aria-busy="true"] {color:#865119}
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
.nature-error:not(:empty) { display: block; margin: 0 12px 10px 45px; font-size: 13px; }
@media(max-width:310px) { .nature-play {font-size:18px} .nature-clock {right:7px} }
html.pwa-standalone #site-music-panel,
body.pwa-standalone #site-music-panel,
html.pwa-offline #site-music-panel,
body.pwa-offline #site-music-panel { display: none !important; }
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
.nature-motion-choice {display:none}
@media (prefers-reduced-motion: reduce) {
  .nature-motion-choice {
    display:flex;gap:8px;align-items:center;justify-content:center;min-height:44px;
    cursor:pointer;font:15px var(--serif);color:inherit
  }
  .nature-motion-choice input {accent-color:#665742;width:17px;height:17px;margin:0}
}
@media(max-width:310px){.music-player-window .nature-play[aria-busy="true"] ~ .nature-clock {font-size:0}}
.music-player-window .nature-play span {font-size:20px}
.music-player-window .nature-clock {right:10px}
.music-player-window .nature-play[aria-busy="true"] ~ .nature-clock {font-size:0}
.music-player-window .nature-play[aria-busy="true"] ~ .nature-clock::after {content:"…";font-size:14px}
.nature-tools {position:absolute;right:44px;top:0;display:flex}
.nature-tools button {
  width:32px;height:41px;display:grid;place-items:center;padding:0;border:none;
  border-radius:5px;background:none;color:#665239;cursor:pointer;touch-action:manipulation;
}
.nature-tools button:is(:hover,:focus-visible),.nature-tools button[aria-pressed=true] {color:#3a2711;background:#80501a20}
.nature-tools button:focus-visible {outline:2px solid currentColor;outline-offset:-3px}
.nature-size:not([aria-pressed=true]) .exit-corners,.nature-size[aria-pressed=true] .enter-corners {display:none}
.nature-lyric:not([hidden]) {
  position:relative;display:grid;place-items:center;text-align:center;
  padding-inline:8px;min-height:2em;color:#3f301d;line-height:1.18;
  font:italic clamp(16px,2.1vw,26px)/1.15 var(--serif);text-shadow:0 0 7px #fff8ed;
}
.coast-stack.with-lyrics .coast-scene {aspect-ratio:1819 / 676; padding-bottom:0;margin:0}
.coast-stack.with-lyrics #site-music-panel {margin-top:3px}
html.nature-open {overflow:hidden}
.coast-hero.nature-theatre {
  position:fixed;z-index:9999;inset:0;display:grid;place-items:center;
  width:100%;height:100%;overflow:auto;overscroll-behavior:contain;background:#110f0d;
}
.nature-theatre .coast-stack {
  --dock:98px;
  width:min(100%,calc((100vh - var(--dock)) * 2.689));
  width:min(100%,calc((100dvh - env(safe-area-inset-bottom,0px) - env(safe-area-inset-top,0px) - var(--dock)) * 2.689));
  min-width:min(100%,305px);padding:0;
}
.nature-theatre .coast-stack.with-lyrics {--dock:154px}
.nature-theatre .coast-stack .coast-scene {aspect-ratio:1819/676; padding:0; margin:0; mask-image:none; -webkit-mask-image:none}
.nature-theatre .coast-film {mask-image:none;-webkit-mask-image:none}
.nature-theatre .coast-frame {background:#f3e9d4}
.nature-theatre .coast-stack #site-music-panel:not([hidden]) {display:block!important;margin:9px auto;width:min(316px,98%)}
.nature-theatre .music-player-window {background:#eee3ce}
.nature-theatre .nature-lyric {color:#f7edd8;text-shadow:none}
@media(max-width:335px){
  .music-player-window .nature-play span {font-size:17px;left:78px}
  .nature-tools {right:38px}
  .nature-tools button {width:29px}
  .music-player-window .nature-clock {right:6px;font-size:12px}
}
@media(max-width:282px){
  .music-player-window .nature-play span {font-size:15px;left:74px}
  .nature-tools {right:1px}
  .music-player-window .nature-clock {display:none}
}
@media(prefers-reduced-motion:reduce){
  .nature-theatre .coast-stack {--dock:144px}
  .nature-theatre .coast-stack.with-lyrics {--dock:202px}
}
@media print { .site-music { display: none; } }
`;

  function mountPrint() {
    const slot = document.getElementById('coast-images');
    // Reuse the exact preload. A direct practice link and the offline
    // edition skip that request, so choose a print here instead.
    const hint = document.getElementById('hero-image');
    const small = hint
      ? hint.getAttribute('href') === slot.content.children[1].getAttribute('src')
      : window.innerWidth * (window.devicePixelRatio || 1) <= 858 || navigator.connection?.saveData;
    const image = slot.content.children[small ? 1 : 0];
    const fallback = slot.content.children[small ? 0 : 1].getAttribute('src');
    if (!document.documentElement.classList.contains('opening-practice')) {
      image.fetchPriority = 'high';
      image.loading = 'eager';
    }
    image.decoding = 'async';
    image.addEventListener('load', () => {
      image.style.opacity = '1';
    }, {once:true});
    image.addEventListener('error', () => {
      image.src = fallback;
    }, {once:true});
    slot.replaceWith(image);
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
      let progress = 0, requestedAt = 0;
      // The navigation is a useful estimate of a cold request on this
      // same host. Give slow links more time without racing a second MP3.
      const navigation = performance.getEntriesByType?.('navigation')?.[0];
      const latency = navigation ? navigation.responseStart - navigation.requestStart : 0;
      const slow = /(?:2g|3g)$/.test(nav?.connection?.effectiveType);
      const headerBudget = Math.min(5800, Math.max(slow ? 4600 : 3400, latency * 4 + 600));
      let seekTimer, lastSeek = -Infinity;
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
        slowChecks = 0;
      }
      function stop(message = '') {
        ++attempt;
        wanted = waiting = atTail = false;
        disarm();
        audio.pause();
        error.textContent = message;
        update();
      }
      function connect(reload = false) {
        const path = fallback ? audio.dataset.src : audio.dataset.stream;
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
          !progress && performance.now() - requestedAt >= headerBudget;
        if (!restart && !audio.error && !hung) return false;
        resume ??= audio.currentTime;
        fallback = !restart && audio.getAttribute('src') === audio.dataset.stream;
        restart = false;
        return true;
      }
      function recover() {
        if (!wanted) return;
        resume ??= audio.currentTime;
        if (fallback || isOffline()) {
          restart = true;
          stop('Connection interrupted. Press play to retry.');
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
        if (!wanted || watchdog !== undefined || document.hidden) return;
        const token = attempt;
        const start = resume ?? audio.currentTime, buffered = bufferedThrough(), received = progress;
        const pendingHeader = !audio.readyState && audio.networkState === 2;
        const delay = fallback ? 6500 : pendingHeader ?
          Math.max(900, headerBudget - (performance.now() - requestedAt)) :
          slow ? 4200 : 2200;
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
        if (!wanted) return;
        watchClock();
        if (waiting) return;
        waiting = true;
        update();
      }
      function play(reload = false) {
        const token = ++attempt;
        disarm();
        automaticRewind = 0;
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
        if (wanted || isOffline() || nav?.connection?.saveData || audio.error) return;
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
        play(retrySource());
        keepSession();
      });
      function applySeek() {
        clearTimeout(seekTimer);
        seekTimer = undefined;
        if (resume !== null && audio.readyState >= 1) {
          const position = Math.min(resume, audio.duration || resume);
          resume = null;
          if (Math.abs(audio.currentTime - position) > .001) {
            audio.currentTime = position;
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
        if (suppressRestart() || !wanted || audio.paused || audio.seeking || audio.readyState < 2) return;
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
        if (audio.ended && !audio.paused) audio.pause();
        atTail = wanted && !audio.seeking && audio.currentTime >= audio.duration - .35;
        if (waiting && !audio.seeking && !audio.paused && audio.currentTime > 0 && audio.readyState >= 3) {
          playing();
          return;
        }
        update();
      });
      audio.addEventListener('pause', () => {
        if (wanted && audio.paused && !audio.error && !audio.ended) stop();
      });
      audio.addEventListener('ended', () => {
        if (!audio.ended) return;
        resume = null;
        stop();
      });
      audio.addEventListener('error', () => { if (audio.error && wanted) recover(); });
      function restoreClock() {
        // A frozen page's elapsed wall time says nothing about the stream.
        disarm();
        if (!wanted || document.hidden) return;
        if (audio.paused) stop();
        else watchClock();
      }
      document.addEventListener('visibilitychange', restoreClock);
      // The initial pageshow can arrive several seconds after a Play
      // gesture. Only a restored page needs to reset its stall check.
      window.addEventListener('pageshow', event => {
        if (event.persisted) restoreClock();
      });
      window.addEventListener('offline', () => {
        resume ??= audio.currentTime;
        restart = true;
        stop();
      });
      if (nav?.connection?.saveData) audio.preload = 'none';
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

  function mountFilm() {
    // A continuous, silent H.264 timeline. Music has its own priority and
    // never waits for images, source-buffer operations, or a second player.
    const home = document.getElementById('view-journey');
    const frame = document.querySelector('.coast-frame');
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const net = navigator.connection;
    const constrained = () => Boolean(net?.saveData || /(?:2g|3g)$/.test(net?.effectiveType) || net?.downlink < 3.6);
    let limited = constrained();
    // Keep the playlist, decoder header and every frame on the same film revision.
    const filmRoot = 'music-video/assets/film/9a76a60ea801/';
    const duration = 6640/24, end = 46;
    const part = t => t < 2 ? 0 : Math.min(end, 1 + Math.floor((t-2)/6));
    const start = i => i === 0 ? 0 : 2 + (i-1)*6;
    const filename = i => String(i).padStart(2,'0') + '.m4s';
    let audio, choice, film, track, visible=true, away=false, engaged=false;
    // Keep the decoder capability and transfer budget in step with the
    // two encodes. Level 4.0 is required for 1920 × 714 at 24 fps.
    const codec = {small:'video/mp4; codecs="avc1.64001e"',wide:'video/mp4; codecs="avc1.640028"'};
    const supported = type => window.MediaSource?.isTypeSupported?.(type);
    const wideSupported = !window.MediaSource || supported(codec.wide);
    const preferWide = () => wideSupported && !limited && innerWidth * (window.devicePixelRatio || 1) > 864;
    let small=!preferWide(), blocked=false, denied=false;
    // Keep both small, zero-origin decoder headers in the page. No extra
    // round trip on Play, a seek, or a change of resolution.
    const headers = {"wide":"AAAAHGZ0eXBpc281AAACAGlzbzVpc282bXA0MQAAAzVtb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACOHRyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAHgAAAAsoAAAAAADBlZHRzAAAAKGVsc3QAAAAAAAAAAgAAAAD/////AAEAAAAAAAAAAAQAAAEAAAAAAaRtZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAADAAAAAAAFXEAAAAAAAtaGRscgAAAAAAAAAAdmlkZQAAAAAAAAAAAAAAAFZpZGVvSGFuZGxlcgAAAAFPbWluZgAAABR2bWhkAAAAAQAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABD3N0YmwAAADDc3RzZAAAAAAAAAABAAAAs2F2YzEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAHgALKAEgAAABIAAAAAAAAAAEVTGF2YzYxLjE5LjEwMSBsaWJ4MjY0AAAAAAAAAAAAAAAY//8AAAA5YXZjQwFkACj/4QAdZ2QAKKzZQHgFv5MBagQEAoAAAAMAgAAAGAeMGMsBAAVo6uyyLP34+AAAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAB6EgADDUAAApMuAAAAAQc3R0cwAAAAAAAAAAAAAAEHN0c2MAAAAAAAAAAAAAABRzdHN6AAAAAAAAAAAAAAAAAAAAEHN0Y28AAAAAAAAAAAAAAChtdmV4AAAAIHRyZXgAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAABhdWR0YQAAAFltZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAACxpbHN0AAAAJKl0b28AAAAcZGF0YQAAAAEAAAAATGF2ZjYxLjcuMTAz","small":"AAAAHGZ0eXBpc281AAACAGlzbzVpc282bXA0MQAAAzZtb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACOXRyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAADYAAAAUIAAAAAADBlZHRzAAAAKGVsc3QAAAAAAAAAAgAAAAD/////AAEAAAAAAAAAAAQAAAEAAAAAAaVtZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAADAAAAAAAFXEAAAAAAAtaGRscgAAAAAAAAAAdmlkZQAAAAAAAAAAAAAAAFZpZGVvSGFuZGxlcgAAAAFQbWluZgAAABR2bWhkAAAAAQAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABEHN0YmwAAADEc3RzZAAAAAAAAAABAAAAtGF2YzEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAADYAFCAEgAAABIAAAAAAAAAAEVTGF2YzYxLjE5LjEwMSBsaWJ4MjY0AAAAAAAAAAAAAAAY//8AAAA6YXZjQwFkAB7/4QAeZ2QAHqzZQNgr+IwFqBAQCgAAAwACAAADAGAeLFssAQAFaOrssiz9+PgAAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0AAHBOAAKEiAACD1gAAAAEHN0dHMAAAAAAAAAAAAAABBzdHNjAAAAAAAAAAAAAAAUc3RzegAAAAAAAAAAAAAAAAAAABBzdGNvAAAAAAAAAAAAAAAobXZleAAAACB0cmV4AAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAYXVkdGEAAABZbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAsaWxzdAAAACSpdG9vAAAAHGRhdGEAAAABAAAAAExhdmY2MS43LjEwMw=="};
    const initBytes = size => Uint8Array.from(atob(headers[size]), ch=>ch.charCodeAt(0));
    let align=true, lastJump=-Infinity, lastTrim=0, running=false, stopped=false;
    // Decode work grows with the distance from the fragment's keyframe.
    // Learn the cost from completed running seeks only. Paused frame
    // inspection, cold starts and stalls always use the exact soundtrack time.
    const decoding = new Map();
    let sample=null, playingSeek=false;
    function measuredSeek() {
      const job=sample;
      sample=null;
      if(!job || track!==job.track || !animate() || !show() || film.seeking ||
          Math.abs(film.currentTime-job.target)>.05 || film.videoWidth!==job.width) return;
      const spent=position()-job.start;
      if(spent<0 || spent>.60 || job.distance<.65) return;
      const cost=Math.min(.105,spent/(job.distance+.25));
      const previous=decoding.get(job.width);
      decoding.set(job.width,previous==null?cost:.58*previous+.42*cost);
      trimRate(spent-(job.target-job.start));
    }
    function trimRate(drift) {
      const speed=audio.playbackRate || 1;
      const limit=Math.abs(drift) > .115 ? .14 : .08;
      const rate=speed+(Math.abs(drift)<.025?0:Math.max(-limit,Math.min(limit,drift*1.17)));
      if(Math.abs(rate-film.playbackRate)>.007)film.playbackRate=rate;
    }
    const allowed = () => !motion?.matches || choice?.checked;
    const inView = () => visible && !away && !document.hidden && !home.hidden &&
      !document.documentElement.classList.contains('opening-practice');
    const show = () => allowed() && inView() && !stopped;
    const animate = () => !audio.paused && !audio.seeking && !audio.ended && !blocked && audio.readyState >= 2;
    const position = () => Math.max(0,Math.min(duration-.04, audio.currentTime || 0));
    function contains(ranges,t) {
      for (let i=0; i<ranges.length; i++) {
        if (ranges.start(i)<=t+.002 && ranges.end(i)>t) return true;
      }
      return false;
    }
    function sleep(reset=false) {
      sample=null;
      if (film && !film.paused) film.pause();
      if (reset) frame.classList.remove('filming','first-swell');
      else frame.classList.remove('first-swell');
      align=true;
    }
    function dispose() {
      if (!track) return;
      track.pending?.abort();
      track.next?.controller.abort();
      clearTimeout(track.timer);
      if (track.url) URL.revokeObjectURL(track.url);
      track=null;
    }
    function fallback(s) {
      if (s !== track) return;
      dispose();
      // Keep the opening movement uninterrupted during a bitrate probe.
      if (frame.classList.contains('filming')) sleep(true);
      else align=true;
      if (!small) { small=true; update(); }
      else if (!s.native && film.canPlayType('application/vnd.apple.mpegurl')) {
        openStream(true);
      } else stopped=true;
    }
    // On a slow link, change at a keyframe on the same timeline. Retain
    // buffered frames, decoder and the still-visible image through the switch.
    function selectSize(s,size) {
      if (s!==track || s.native || !s.buffer || s.buffer.updating || s.size===size) return false;
      s.next?.controller.abort();
      s.next=null;
      interrupt(s);
      small=size==='small';
      s.size=size;
      s.initialised=false;
      s.fast=0;
      s.changedAt=performance.now();
      fill(s);
      return true;
    }
    // Each part starts on a keyframe with its original presentation time.
    async function readPart(s, file, controller) {
      if (!['small','wide'].includes(s.size) || !/^\d{2}\.m4s$/.test(file)) throw Error('Invalid film asset');
      const urgent=engaged && animate() && !limited && start(parseInt(file,10)) <= position()+2;
      const response = await fetch(filmRoot + s.size + '/' + file, {
        signal:controller.signal, credentials:'same-origin', mode:'same-origin',
        cache:'force-cache', priority:urgent?'auto':'low', redirect:'error'
      });
      if (!response.ok) throw Error('Film unavailable');
      return response;
    }
    function interrupt(s) {
      const controller=s.pending;
      s.pending=null;
      controller?.abort();
      if (s.partial.has(s.loading)) {
        // Drop any unfinished MP4 box before feeding another keyframe.
        try { s.buffer.abort(); } catch {}
        s.initialised=false;
      }
    }
    // Overlap at most one request on high-latency links. Two sequential
    // round trips can outlast the two-second opening and starve the next cut.
    // Always append in order, even if the second response wins the race.
    function queueNext(s) {
      const i=s.loading+1;
      if (s.next || !engaged || !animate() || !show() || i>end ||
          start(i)>position()+8 || contains(s.buffer.buffered,start(i)+.10)) return;
      const controller=new AbortController();
      const began=performance.now();
      const next={i,controller,began};
      next.response=readPart(s,filename(i),controller).then(response=>{
        next.arrived=performance.now();
        return response;
      },()=>null);
      s.next=next;
    }
    // Feed complete chunks to MSE as they arrive, in order. Waiting for
    // a full six-second transfer before decoding starves the opening shot.
    async function appendPart(s,i,controller) {
      const b=s.buffer;
      const current=()=>s===track && s.pending===controller;
      const write=chunk=>new Promise((resolve,reject)=>{
        b.addEventListener('updateend',resolve,{once:true});
        try { b.appendBuffer(chunk); }
        catch(error) { b.removeEventListener('updateend',resolve);reject(error); }
      });
      let timer;
      const refresh=()=>{
        clearTimeout(timer);
        // A late first byte is latency, not a measurement of bitrate.
        // Once bytes flow, keep the tighter stall limit on the wide stream.
        timer=setTimeout(()=>controller.abort(),s.size==='wide'?(s.headerWait!=null?7500:4200):9800);
      };
      try {
        const queued=s.next?.i===i ? s.next : null;
        const began=s.headerWait=queued?.began ?? performance.now();
        refresh();
        const request=queued ? queued.response : readPart(s,filename(i),controller);
        s.next=null;
        if (queued && performance.now()-began>900) queueNext(s);
        const header=s.initialised ? null : initBytes(s.size);
        const response=await request;
        if (!current()) return;
        s.headerWait=null;
        if (!response) throw Error('Missing film segment');
        const expected=Number(response.headers?.get('Content-Length'));
        const reader=response.body?.getReader?.();
        let block=new Uint8Array((header?.byteLength || 0) + 65536);
        let n=0, total=0, firstBytes=0, sampleTime;
        if (header) { block.set(header);n=header.byteLength; }
        for (;;) {
          const {value,done}=reader ? await reader.read() :
            {value:new Uint8Array(await response.arrayBuffer()),done:true};
          if (!current()) return;
          refresh();
          if (value?.length) {
            total+=value.length;
            if (!firstBytes) { firstBytes=total; sampleTime=performance.now(); }
            if (n+value.length>block.length) {
              const bigger=new Uint8Array(n+value.length);
              bigger.set(block.subarray(0,n));block=bigger;
            }
            block.set(value,n);n+=value.length;
          }
          // Measure delivery after the first packet, on every segment.
          // A fast opening is no guarantee that bandwidth will hold.
          if (s.size==='wide' && firstBytes && !done && total>firstBytes && total>=32768) {
            const now=performance.now(), elapsed=now-sampleTime;
            const initial=i===0 && !s.initialised;
            // When the next shot is also receiving bytes the first one
            // may get half the link. Count only the actual overlap, not
            // the time spent waiting on the other request's headers.
            const overlap=now-Math.max(sampleTime,s.next?.arrived??now);
            const budget=(elapsed-.5*overlap)*(initial?450:407);
            // Allow 3.6 Mbps for the opening and 3.25 Mbps in steady
            // playback. Do not restart a nearly completed transfer because
            // a single delayed packet made the average dip below target.
            const remaining=expected-total;
            const nearEnd=remaining>=0 && remaining<131072 && total>=131072;
            if (!nearEnd && elapsed>(initial?125:550) && total-firstBytes<budget) {
              // If even a compact opening would arrive after the two-second
              // cut, use that round trip to fetch the first playable shot.
              // Keep the moving print and the uninterrupted audio in front.
              const firstPaintMS=sampleTime-began + 49152*elapsed/(total-firstBytes);
              s.joinAtTwo=initial && animate() && position()+firstPaintMS/1000>1.58;
              if (selectSize(s,'small')) return;
            }
          }
          if (n && (done || n>=49152)) {
            s.partial.add(i);
            await write(block.subarray(0,n));
            if (!current()) return;
            n=0;
            s.initialised=true;
            if (i===0) queueNext(s);
          }
          if (done) break;
        }
        if (!total) throw Error('Empty film segment');
        s.partial.delete(i);
        s.pending=null;
        s.errors=0;
        // Promote only after repeated fast transfers with twelve seconds
        // of headroom. Include request latency in the upgrade estimate.
        if (s.size==='small' && preferWide() && !s.next && animate()) {
          const now=performance.now();
          s.fast=total>560*(now-began) ? s.fast+1 : 0;
          if (s.fast>=3 && now-s.changedAt>10000 && contains(b.buffered,position()+12) &&
              selectSize(s,'wide')) return;
        }
        fill(s);
      } catch {
        if (!current()) return;
        if (show() && s.size==='wide' && selectSize(s,'small')) return;
        interrupt(s);
        if (!show()) return;
        if (++s.errors>1 || (!small && i===part(position()))) { fallback(s);return; }
        s.timer=setTimeout(()=>{s.timer=0;fill(s)},350);
      } finally {
        clearTimeout(timer);
      }
    }
    function fill(s) {
      if (s !== track || !s.buffer || s.buffer.updating || s.pending || s.timer || !show()) return;
      const t=position(), b=s.buffer, current=part(t);
      if (current || !animate()) s.joinAtTwo=false;
      let i=s.joinAtTwo ? 1 : current;
      const ahead = !engaged || !animate() ? 0 : limited ? 9 : 15;
      const ranges=b.buffered;
      while (i<=end && !s.partial.has(i) && contains(ranges,start(i)+.10)) i++;
      if (i>end || (i>current && start(i)>t+ahead)) return;
      // Keep the complete opening on disk in the browser cache, and a
      // bounded working set in the video decoder. Seek directly across gaps.
      if (ranges.length && ranges.start(0)<t-35 && current>4) {
        b.remove(0,start(current-4));
        return;
      }
      // Backward scrubs can otherwise leave several disconnected HD
      // ranges in mobile memory. Trim only on complete key boundaries.
      const future=start(current+6);
      if (ranges.length && future<duration && ranges.end(ranges.length-1)>future+.01) {
        b.remove(future,duration);
        return;
      }
      if (!preferWide() && s.size==='wide' && selectSize(s,'small')) return;
      if (s.next && s.next.i!==i) {s.next.controller.abort();s.next=null;}
      const controller=s.next?.controller || new AbortController();
      s.pending=controller;
      s.loading=i;
      appendPart(s,i,controller);
    }
    function openStream(native=false) {
      if (!film) {
        film=document.createElement('video');
        film.className='coast-film';
        film.setAttribute('aria-hidden','true');
        film.setAttribute('playsinline','');
        film.setAttribute('muted','');
        film.playsInline=film.defaultMuted=film.muted=true;
        film.disablePictureInPicture=film.disableRemotePlayback=true;
        film.tabIndex=-1;
        for (const name of ['loadedmetadata','loadeddata','canplay','seeked','playing']) {
          film.addEventListener(name,update);
        }
        film.addEventListener('seeked',measuredSeek);
        film.addEventListener('waiting',()=>{
          if (!track || !engaged || !animate() || film.seeking || align ||
              !frame.classList.contains('filming') || contains(film.buffered,film.currentTime+.15)) return;
          // With the last frames buffered there is no further segment.
          // A seek here can flash an earlier frame under the final note.
          if (film.currentTime>duration-.2 && contains(film.buffered,duration-.04)) return;
          // On native HLS the browser controls the fetch. Wait for the
          // decoder to become ready, then rejoin at the current lyric.
          if (track.native) {track.starved=true;return;}
          // A starved decoder must resume at the current lyric. It must
          // not run stale frames for several seconds before jumping ahead.
          sleep();
          update();
        });
        film.addEventListener('error',()=>{if (track && film.error) fallback(track);});
        frame.append(film);
      }
      const mime=small ? codec.small : codec.wide;
      const s=track={size:small?'small':'wide',initialised:false,errors:0,partial:new Set(),
        changedAt:performance.now(),fast:0,retarget:false};
      film.preload='auto';
      if (native || !supported(mime)) {
        if (!film.canPlayType('application/vnd.apple.mpegurl')) {stopped=true;return;}
        s.native=true;
        film.src=filmRoot+(small?'small/index.m3u8?v=2':'adaptive.m3u8');
        return;
      }
      const source=new MediaSource();
      source.addEventListener('sourceopen',()=>{
        if (s!==track) return;
        try {
          s.buffer=source.addSourceBuffer(mime);
          source.duration=duration;
          s.buffer.addEventListener('updateend',()=>{
            if (s!==track) return;
            update();fill(s);
          });
          s.buffer.addEventListener('error',()=>fallback(s));
          fill(s);
        } catch { fallback(s); }
      },{once:true});
      film.src=s.url=URL.createObjectURL(source);
    }
    function run() {
      if (running || !film.paused || denied || film.ended) return;
      running=true;
      const s=track;
      try {
        Promise.resolve(film.play()).catch(e=>{
          if (s!==track || e.name==='AbortError') return;
          if (e.name==='NotAllowedError') denied=true;
          else fallback(s);
        }).finally(()=>{running=false;});
      } catch {running=false; fallback(s);}
    }
    function update() {
      if (!audio || !engaged) return;
      if (audio.ended || (!audio.currentTime && audio.paused) || !allowed()) { sleep(true);return; }
      if (!show() || audio.seeking) {
        if (track) track.retarget=true;
        sleep();return;
      }
      if (!audio.readyState) return;
      if (!track) {
        // A play gesture must never compete with the song's first bytes.
        if (audio.readyState<2 && !audio.paused) return;
        openStream();if(track?.native && animate()) run();return;
      }
      const t=position(), s=track;
      if (!s.native) {
        if (!s.buffer) return;
        // If the opening has expired without even a header, hand its
        // slot to the eight-second cut. The next shot must already be
        // in flight. Never discard a partial body on a normal crossing.
        if (s.pending && s.loading===0 && s.headerWait!=null && s.next?.i===1 &&
            t>=2 && t<8 && animate()) interrupt(s);
        if (s.pending && (s.retarget || part(t)>s.loading+1) &&
            s.loading!==part(t) && !contains(s.buffer.buffered,t)) interrupt(s);
        s.retarget=false;
        fill(s);
        if (s.pending && s.headerWait!=null && performance.now()-s.headerWait>=650) queueNext(s);
        if (!contains(s.buffer.buffered,t)) return;
        // Start with a short runway, even if the song has crossed a
        // fragment boundary while waiting. Paused scrubs need one frame.
        if (align && animate() && !contains(s.buffer.buffered,Math.min(t+.42,duration-.04))) return;
      }
      if (film.readyState<1) {
        if (s.native && animate()) run();
        return;
      }
      if (s.starved) {
        if (!align && film.readyState<3) return;
        s.starved=false;
        align=true;
      }
      const difference=t-film.currentTime;
      // A new user seek can replace an earlier seek to an evicted frame.
      // Only consume the target once, even if seeked is delayed.
      if (align) {
        align=false;
        lastJump=performance.now();
        if (film.playbackRate!==(audio.playbackRate||1)) film.playbackRate=audio.playbackRate||1;
        const scrubbing=playingSeek;
        playingSeek=false;
        if (Math.abs(difference)>1/24) {
          let target=t;
          if(scrubbing && !s.native && animate() && film.videoWidth && Math.abs(difference)>.7) {
            const width=film.videoWidth, segment=part(t);
            const distance=t-start(segment), cost=decoding.get(width)||0;
            const ahead=Math.min(.31,(distance+.25)*cost/(1-cost));
            // Do not extrapolate beyond a fragment edge or a buffer gap.
            if(part(t+ahead)===segment && t+ahead<duration-.35 && contains(s.buffer.buffered,t+ahead+.10))
              target+=ahead;
            sample={track:s,width,start:t,target,distance:target-start(segment)};
          }
          film.currentTime=target;
          return;
        }
      }
      if (film.seeking) return;
      if (film.readyState>=2 && !frame.classList.contains('filming')) {
        frame.classList.add('filming');
        frame.classList.remove('first-swell');
      }
      if (animate()) run();
      else if (!film.paused) film.pause();
    }
    // Only the audio clock can correct real drift. A decoder's own seeked
    // event must never issue another seek. Normal frame jitter is ignored.
    function beat() {
      update();
      if (!engaged || !track || !show() || !animate() || film.paused || film.seeking ||
          align || !contains(film.buffered,position())) return;
      const now=performance.now(), drift=position()-film.currentTime;
      if (Math.abs(drift)>.55 && now-lastJump>2400) {
        lastJump=now;
        film.currentTime=position();
        return;
      }
      if (film.readyState<3 || now-lastTrim<180) return;
      lastTrim=now;
      // Ease small decode delays back to within one film frame, without
      // seeking or varying the pitch or speed of the actual recording.
      trimRate(drift);
    }
    function bind(media) {
      if (!media || media===audio || media.id!=='site-song') return;
      audio=media;
      choice=media.parentElement.querySelector('.nature-motion-choice input');
      choice?.addEventListener('change',update);
      const button=media.parentElement.querySelector('.nature-play');
      let interested=false;
      const hint=()=>{
        interested=true;
        if (!track && !engaged && !limited && audio.readyState>=2 && show() &&
            supported(small?codec.small:codec.wide)) openStream();
      };
      button.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') hint(); });
      button.addEventListener('pointerdown',hint,{passive:true});
      button.addEventListener('focus',hint);
      for (const name of ['pointerleave','pointercancel','blur']) {
        button.addEventListener(name,()=>{interested=false;});
      }
      // On a cold page, intent can arrive before the first audio packet.
      audio.addEventListener('loadeddata',()=>{if(interested)hint();});
      function begin(){
        engaged=true;
        if (show() && !frame.classList.contains('filming')) frame.classList.add('first-swell');
        update();
      }
      button.addEventListener('click',()=>{
        if (audio.paused || audio.ended) return;
        if (stopped) {dispose();stopped=false;}
        denied=false;
        begin();
      });
      audio.addEventListener('play',begin);
      audio.addEventListener('playing',()=>{blocked=false;begin();});
      audio.addEventListener('waiting',()=>{blocked=true;sleep();});
      audio.addEventListener('seeking',()=>{
        playingSeek=!audio.paused && !audio.ended;
        engaged=true;
        if (track) {track.retarget=true;track.joinAtTwo=false;}
        sleep();
      });
      audio.addEventListener('seeked',()=>{blocked=false;align=true;update();});
      audio.addEventListener('timeupdate',()=>{if (audio.readyState>=3) blocked=false;beat();});
      audio.addEventListener('pause',()=>{if (audio.paused) sleep(audio.ended || !audio.currentTime);});
      audio.addEventListener('ended',()=>{if (audio.ended) {sleep(true);engaged=false;}});
      audio.addEventListener('loadedmetadata',update);
      audio.addEventListener('loadeddata',update);
      if (!audio.paused || audio.currentTime) begin();
    }
    motion?.addEventListener?.('change',update);
    function refreshBudget() {
      limited=constrained();
      if (!track) small=!preferWide();
      // Existing streams follow the new budget at keyframes. No resize
      // should reset a running decoder or force a competing download.
      else if (!preferWide()) track.fast=0;
    }
    window.addEventListener('resize',refreshBudget);
    net?.addEventListener?.('change',refreshBudget);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('pagehide',()=>{away=true;sleep();});
    window.addEventListener('pageshow',()=>{away=false;update();});
    window.addEventListener('online',()=>{if(stopped){dispose();stopped=false;} update();});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries=>{
        visible=entries[entries.length-1].isIntersecting; update();
      }).observe(frame);
    }
    if ('MutationObserver' in window) new MutationObserver(update).observe(home,{attributes:true,attributeFilter:['hidden']});
    for(const type of ['play','seeking','loadedmetadata']) document.addEventListener(type,e=>bind(e.target),true);
    bind(document.getElementById('site-song'));
  }

  // Caption timing follows the song through stalls, scrubs and quality
  // switches. Only schedule the next boundary, never a separate frame loop.
  const lines = [[13.12,"I watched the shoreline breathe"],[16.85,"Like it knew my name"],[19.9,"Salt on the wooden rail"],[24,"Rain in the cane"],[27.06,"The gulls cut silver arcs"],[31.08,"Over sleeping stone"],[34.28,"And every root below"],[37.54,"Was learning how to grow"],[40.83,""],[42.88,"Then the water rose"],[45.61,"The reflections meet its eyes"],[49.1,"Pulled the core from my bones"],[50.96,"Laid the light at my feet for me to walk"],[56.33,"True Nature unfolding"],[59.86,"True Nature unfolding"],[63.56,"The seas growing tall"],[66.21,"In wisdom like trees"],[69.86,"oh, true nature"],[72.7,""],[77.1,"oh, true nature"],[79.9,""],[84.6,"True Nature unfolding"],[88.17,"True Nature unfolding"],[91.91,"I bend to the tide"],[94.35,"And it bends me free"],[97.6,""],[105.84,"A river wore the moon"],[109.27,"Like a ring of glass"],[112.64,"I saw the old pine stand"],[115.96,"Watching shadows pass"],[119.32,"The hill kept its silence"],[123.4,"But the moss still sang"],[127.03,"Every wound I hid"],[130.03,"Found a gentler hand"],[134.71,"Then the water rose"],[136.75,"And the sky came near"],[138.56,"Every broken part of me"],[140.63,"Started crystal-clear"],[144.7,""],[148.2,"True Nature unfolding"],[151.75,"True Nature unfolding"],[155.58,"The seas growing tall"],[158.1,"In wisdom like trees"],[162.12,"oh, true nature"],[164.7,""],[169.35,"oh, true nature"],[171.8,""],[176.38,"True Nature unfolding"],[179.85,"True Nature unfolding"],[183.62,"I bend to the tide"],[186.05,"And it bends me free"],[189.45,""],[191.92,"I used to call it loss"],[195.62,"When the flood came in"],[198.76,"Now I see the wide, wild way"],[201.72,"A beginning lives within"],[205.62,"One hand to the driftwood"],[209.18,"One hand to the flame"],[212.43,"The whole world humming low"],[216.56,"Saying I'm the same"],[218.88,"True Nature unfolding"],[222.39,"True Nature unfolding"],[226.24,"The seas growing tall"],[228.98,"In wisdom like trees"],[232.86,"oh, true nature"],[235.4,""],[240.04,"oh, true nature"],[242.6,""],[247.28,"True Nature unfolding"],[250.85,"True Nature unfolding"],[254.78,"I bend to the tide"],[257.21,"And it bends me free"],[261.55,"True Nature unfolding"],[265.09,"True Nature unfolding"],[268.99,"The seas growing tall"],[271.77,"In wisdom like trees"]];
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
      // The same DOM and decoder stay mounted when entering theatre view.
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
      for (const event of ['hashchange','pagehide','offline']) window.addEventListener(event,close);
    }
    connect();
    if (!bound && 'MutationObserver' in window) {
      const watch=new MutationObserver(()=>{connect();if(bound)watch.disconnect();});
      watch.observe(player,{childList:true,subtree:true});
    }
  }

  // Standalone downloads embed the print alone. They have no streaming code.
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
  mountFilm();
  mountViewing();

  // Display-mode changes must never leave a hidden recording playing.
  const panel = document.getElementById('site-music-panel');
  const modes = ['standalone', 'minimal-ui', 'fullscreen', 'window-controls-overlay']
    .map(mode => window.matchMedia?.('(display-mode: ' + mode + ')'));
  function syncPanel() {
    const standalone = window.navigator.standalone === true || modes.some((mode,i) => mode?.matches && !(i===2 && host.querySelector('.nature-theatre')));
    panel.hidden = standalone || navigator.onLine === false;
    if (standalone) panel.querySelector('audio')?.pause();
  }
  for (const mode of modes) mode?.addEventListener?.('change', syncPanel);
  for (const type of ['online','offline','appinstalled']) window.addEventListener(type, syncPanel);
  syncPanel();
  // Tell the practice scheduler when it can spend bandwidth on future lessons.
  const print = host.querySelector('img');
  const media = () => host.querySelector('audio');
  Object.defineProperties(host, {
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

/* Traveller adapted from Microsoft Rocketbox.
MIT License

Copyright (c) 2020 Microsoft

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

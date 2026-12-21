// True Nature • The Living Shore
// One deferred script keeps the artwork, controls and synchronized film together.
// The host requests one small preview and one print. All playback is same-origin.
(() => {
  'use strict';
  const artwork = `        <div class="coast-hero">
        <div class="coast-stack">
        <div class="coast-scene">
          <div class="coast-frame">
            <div class="coast-paper">
            <template id="coast-images">
              <img class="coast-print" loading="lazy" src="music-video/assets/coast-2904.webp?v=4ee2c9563d6a" width="2904" height="1080" alt="Three sketched circles with light shining through the centre on the ocean horizon between a mountain waterfall and a breaking wave" fetchpriority="high" draggable="false">
              <img class="coast-print" loading="lazy" src="music-video/assets/coast-2904-light.webp?v=042ae5194195" width="2904" height="1080" alt="Three sketched circles with light shining through the centre on the ocean horizon between a mountain waterfall and a breaking wave" fetchpriority="high" draggable="false">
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
  const landscape = `/* Size the coast from the page width alone. A shorter window must
   never introduce vertical seams, resize the print or cut off the wave. */
.coast-hero { --film-shape: 2904 / 1080; width: 100%; position: relative; }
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
  position: absolute; inset: 0 0 auto; aspect-ratio: var(--film-shape);
  overflow: hidden;
}
/* Feather a static strip into the page. This keeps masks, animated
   filters and transforms off the full-resolution video surface. */
.coast-frame::after {
  /* Overdraw the blend inside the clip so fractional DPR never leaves a rule. */
  content: ''; position: absolute; inset: auto 0 -2px; height: calc(14% + 2px);
  background: linear-gradient(transparent, #ebe4d5 calc(100% - 2px));
}
.coast-paper { position: absolute; inset: 0; }
.coast-film {
  display: block; position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: fill; opacity: .001; pointer-events: none;
}
/* The stationary print stays behind the film until a real frame is ready. */
.coast-frame.filming .coast-film { opacity: 1; }
@media (prefers-reduced-motion: no-preference) {
  .coast-film { transition: opacity .15s linear; }
  /* A single reflection gathers at the centre of the still while the
     opening fragment arrives. No zoom, resampling or JS animation loop. */
  .coast-frame.first-swell:not(.filming) .coast-paper::after {
    content: ''; position: absolute; pointer-events: none;
    inset: 27% 41% 23%;
    background:
      radial-gradient(ellipse 46% 24% at 50% 21%, #fffefaac, transparent),
      radial-gradient(ellipse 27% 52% at 50% 68%, #fff7cd73, transparent);
    opacity: 0;
    animation: coast-light 2.6s ease-in-out infinite;
  }
  @keyframes coast-light { 0%,100% {opacity:0} 38% {opacity:1} }
}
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
  aspect-ratio: var(--film-shape); min-height: 0;
}
`;
  const playerStyles = `
.coast-cue {
  display:block; position:absolute; inset:0; width:100%; height:100%;
  pointer-events:none;
}
.coast-frame.filming .coast-cue { display:none; }
.coast-paper:not(.printed) {
  background: /* first paint */ url(data:image/webp;base64,UklGRnoIAABXRUJQVlA4IG4IAAAwNwCdASryAFoAPtliqE+oJaOiKLMcOQAbCWkA1Fe5+0BX+4T/mMpHg7dM5+qybxBfNBjGrPEurnvS7n3sEVow89Ymv9nqzRFA4d8Y+cdDtTadgHoDREyL4wicz/ztO08N+vE7aPV+/niI4K5a4JNwm+HrtEemvD/yTs2migSDeM/+h80xfReExSd5E8N2vodaKwZXzU6VuSWn3Bq2WNC/JV4uUCctLXiePGVRn04erMP/qyYDahgLIegyMe9zgRKIPFjJMIqFcnXgPvuKlj2K+06SQdBsfruvs8xdoIo2VpRcLRGu2HWp2FzrrCOe40GoBCzlEKzwPbRMI1nMbiAPU07hltFoTvffRNA5ImbNspNNV2p5QNqLRE5o9uyle5O2OKMKIg07qF8Ri+sVjVounao1GXnPJ+qHGDit1qWmnM2lww+gq7M3SAAlNFE27wcJaxgK4RMw11S81Sq9Ug1mRXxKAJ8suhrzIDOYp8EfYgEbxYQXbWMJyrP4y75tfyvmU8IMjGJG2o4qJo8GCUfOBJjHE+IaBgbMCPn+pcJT7+Q38/eCGNhPx8/diVQMHmeCiqKPN/b9ugUFqqIgY9bAYuAA/u+yNuyHlcfw3d+teNMTmUQ2oyhr+gwYtWf4jDW61RRQYg1E8g0xxeiNI9lVuzKlzRz89EDpg5f8TrfuIVVVG2UfSL2H7JllVsoTIzXStewbWumMF9me3Vb4dBjRIU0UP57bzppqy0I5SoRvved7YTIaiGVxoDwPMg0Hn37CR37QqGiIRR+i51wvygEXeaa4u2y7GIQCtqvaTxIIssLVxdYatac7TfWTXoQG+yeJWgKeYl7nJKA7O9xHI+rJrwDNv96olwyekkZB0flLjRCROOt9a9KHCVcC3i6NkkxiA7u7r089NQYa8TE2PEkN7rAOyvKdbr38yO6GgsEdRfqqMPOBDd9/dS4Oiu+ix7ILY7JfGYoSTbCPaDZfz+jWLkykzw45ZLOfKWcvnogVXw2wmJMVOyTFGiNn/dopKywLHCzeBxILT6Xq5Oy0urX5d/PrZqnvEeIR8XcxVsopir81AOMuY7s1nE/wLphYE255I/bfVKXS87y+pPUsgx3lMSdrjxZ2FUA/hf2Qdpc/1pvO79RYKVbFzXgljY2W5ISbkehm0ZIjUptv7bO0drowLQr66O3qBi8wYuye9Cr96U1e8UhRyaWrS0h9jb/uN+VhAyVuiaEWFFD8s/lsHo1chzp4PZ1jTW9Af94/rj5Z6VPuVNTXD7GI5y7L+KD1l9Dhvs4QUKYGv0iWNfYbsVGw2C61t65knzRGamu5xFzCdeePu0eZXhF+Cqu5n10dsVKGZupUTPeV3AdIVx7AWffwcUFle28NN/1oQsW2h/L4qFbilAgYJaLyWpzq7ZhXyXDvAyB/kLK6N5cDnH6iFo+0DWDTMonN1cD26OOqUg53HnbsfnWvPvoNs8Cs3jKrNExZBOAgBvHmjexqo6gpeUmKKkSgpOCaz+9O3bDsP6SSDQN7RuUV6cgn88UAjkh94M6laMhOOzpBIco1QbOxyKyv2Q/cRzwfvcz9UtLL8v0laJ4j3S5n2z2H/qCtgI9BUZwU67pIMho4ur2pLi2D4pIg4L7cF2sdAa+x6l/nNZ7VSACxGY/Yue4uArGRUAXBUnFh+a0IZmE3cAMQHqEEhq6zXC8m3dL/QM7oMbF8Q9xT7yoR5EAiw95k7YtOBVGIooI8rJw7J5F4J6az4Zjfc51WojQ5mmODkEqDHX9Ud7uDL2+jPQoCRgemFvwrrQ8ITYM2HNqUKeGmI7eNkfn0N0o0qIWCWI5JbRv6awL+CpmdYEuOTb+11I6Jk5YMcLbv4X3nLBefeKVWW/PubEr41ub4vIaipeyzuu3zWslpcxQi1WWBuNMJNZ88WUhyIfgu4ULuYMBeP/aXkeEgFsSVmHvN+4sCV5qFGPu1f93KyXfY7okw0bMCibDp0XBp0gHfsScOd+Q7enAJI2uBSEQY/wRsef8aJjgmPGIk0RP6o7BB2/v30yEfm0vZ28j0442D+xYyS7cVbwKUFnwbIcx5cKzFtXQrmfhNJW+YI+yDRHov3a72Sjg2y1BkTH9QgneQNS16Nuvp0IFSW0u4xvD6czccIkL2gtc1m8b7IwRtbf5e5lxHl7yuuasSxL9nfKKKOZ3B8XbQS+2CmtoibU49a3zlqT6KTyFOP37/Sb9hZRn0h5Cly8nF+Da849iKRvUAPJ0yU79SzvU+8EsiRK8vwAkKCYoAtGlvZ6Sc6tpyYc+HEkI0uI8x9dgXFHEvRJUaIL6+xbT8y29610OqsXaOp13DTX5Cme1Aclf2G/o1fSemIxOgJCHMmEAWVwtufD6HBGuQeYFqT//COkdooXrJC9axGC2evfBKaMlgxMeNlYh7ofLhRRUA1G14hFyiYskyBJ0zDrrf/wpyiWxM5w+kfRWwHlvcWXmDrBQxR0NMs1LSGXPJ/lDWJQuJGLzLGeVe67bY0xs3en33t2yElE+nmf9GSMFcaiiNp7L7Jif96FwT40mpZds1L/x4dRBThibr9Gt49lO3KuFzn8z5QiKKoaTWDAYz9LptKJdN3I5TJdWw3uDSumS1MxgVhHAoDIujd9X+QVrShc4bEV5dnHCIKMfSGxJHD5TIgzdf1Z158dz0piUhvHmxETOlKGRqyzowleLh7fQ7NQ8/OUFeXdLbu/gitO/ll6ZynYpzxQk8h9q14kFTuaoFvUWA6bgVNEn+k/dONeiEN4K0YrOKhoGqB6nUbAKI8MWLV2rIvGRJ62tNeHG7F5jTCRZeHNAB66tFh79nVNBkAYU15IJOfVIyyYxKj5SjEJktip/11V4UZGz3hID1VILoyYACPEDuJQAA) center / 100% 100% no-repeat;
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
.nature-tools {position:absolute;right:44px;top:0;display:flex;gap:2px}
.nature-tools button {
  width:36px;height:41px;display:grid;place-items:center;padding:0;border:none;
  border-radius:5px;background:none;color:#665239;cursor:pointer;touch-action:manipulation;
}
.nature-tools button:is(:hover,:focus-visible) {color:#3a2711;background:#80501a20}
.nature-tools button[aria-pressed=true] {color:#fff8ed;background:#775020}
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
.nature-theatre .coast-stack .coast-scene {aspect-ratio:var(--film-shape);min-height:0}
html.nature-open {overflow:hidden}
.coast-hero.nature-theatre {
  position:fixed;z-index:9999;inset:0;display:grid;place-items:center;
  grid-template-columns:minmax(0,1fr);place-items:safe center;
  padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);
  width:100%;height:100%;overflow:auto;overscroll-behavior:contain;background:#110f0d;
}
.nature-theatre .coast-stack {
  --controls:98px;--dock:var(--controls);
  width:min(100%,calc((100vh - var(--dock)) * var(--film-shape)));
  width:min(100%,calc((100dvh - env(safe-area-inset-bottom,0px) - env(safe-area-inset-top,0px) - var(--dock)) * var(--film-shape)));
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
@media(prefers-reduced-motion:reduce){
  .nature-theatre .coast-stack {--controls:144px}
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
      : Boolean(navigator.connection?.saveData);
    const image = slot.content.children[small ? 1 : 0];
    const fallback = slot.content.children[small ? 0 : 1].getAttribute('src');
    const primary = image.getAttribute('src');
    if (!document.documentElement.classList.contains('opening-practice')) {
      image.fetchPriority = 'high';
      image.loading = 'eager';
    }
    image.decoding = 'async';
    image.addEventListener('load', () => {
      // "load" can precede the first drawable frame by several paints on
      // Android. Keep the smaller rendering behind it through async decode.
      const show=()=>{
        image.style.opacity = '1';
        image.parentElement?.classList.add('printed');
      };
      if (typeof image.decode === 'function') image.decode().then(show,show);
      else show();
    }, {once:true});
    let retried=false;
    function restore() {
      if (image.naturalWidth) return;
      if (!retried) {
        retried=true;
        image.src=fallback;
      } else {
        // Preserve the immediate preview through a failed download, then
        // try the full-size print again once connectivity actually returns.
        window.addEventListener?.('online',()=>{
          if (!image.naturalWidth) {
            retried=false;
            image.src=primary;
          }
        },{once:true});
      }
    }
    image.addEventListener('error',restore);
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
      let recovery, localSong, reconnectUntil = 0, headerCheck = false;
      let progress = 0, requestedAt = 0;
      // The navigation is a useful estimate of a cold request on this
      // same host. Give slow links more time without racing a second MP3.
      const navigation = performance.getEntriesByType?.('navigation')?.[0];
      const latency = navigation ? navigation.responseStart - navigation.requestStart : 0;
      const slow = /(?:2g|3g)$/.test(nav?.connection?.effectiveType);
      // Both encodings use the same origin. Cancelling a valid first
      // response on a cold CDN edge just pays that latency a second time.
      // Explicit failures still switch immediately, without a timer.
      const headerBudget = Math.min(12000, Math.max(slow ? 9500 : 7600, latency * 4 + 600));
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
        const path = localSong || (fallback ? audio.dataset.src : audio.dataset.stream);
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
        if (localSong) {
          window.URL.revokeObjectURL(localSong);
          localSong = null;
        }
        resume ??= audio.currentTime;
        fallback = !restart && audio.getAttribute('src') === audio.dataset.stream;
        restart = false;
        return true;
      }
      function interrupted() {
        restart = true;
        stop('Playback interrupted. Tap play to retry.');
      }
      // The compact MP3 has a fixed length. A proxy can return its first
      // frame and advertise a full song even when most samples are missing.
      const songBytes = 4427203;
      const audioType = type => /^audio\/(?:mpeg|mp3)\b/i.test(type);
      const waitingForCopy = () => recovery && !recovery.streaming;
      // Some networks block byte-range requests for both copies. An
      // ordinary GET can still feed the same authorised audio decoder.
      async function readCopy(response, task) {
        if (!response.body?.getReader) return response.blob();
        const type = response.headers.get('Content-Type');
        const size = Number(response.headers.get('Content-Length'));
        if (!audioType(type)) throw new Error('Invalid recording');
        if (size && size !== songBytes) throw new TypeError('Incomplete recording');
        const reader = response.body.getReader(), signal = task.controller.signal;
        const data = new Uint8Array(songBytes);
        let total = 0, written = 0, source, buffer;
        const progressive = !task.blobOnly && size === songBytes &&
          window.MediaSource?.isTypeSupported?.('audio/mpeg');
        const deadline = performance.now() + (progressive ? 330000 : 90000);
        function waitFor(target, event, begin) {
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
            begin();
          });
        }
        for (;;) {
          const {done, value} = await reader.read();
          if (signal.aborted) throw new Error('Stream cancelled');
          if (done) break;
          data.set(value, total);
          total += value.byteLength;
          // Batch small packets. Avoid waking the media pipeline for
          // every network read, and retain useful slow downloads.
          if (total - written < 65536 && total !== songBytes) continue;
          clearTimeout(task.timer);
          const remaining = Math.min(12500, deadline - performance.now());
          task.timer = setTimeout(() => task.controller.abort(), remaining);
          if (progressive && (source || total < songBytes)) {
            if (!source) {
              source = new window.MediaSource();
              localSong = window.URL.createObjectURL(source);
              task.streaming = true;
              restart = false;
              await waitFor(source, 'sourceopen', () => play());
              if (signal.aborted) throw new Error('Stream cancelled');
              buffer = source.addSourceBuffer('audio/mpeg');
              // Match the native gapless trim on this 48 kHz recording.
              source.duration = 276.64;
              buffer.timestampOffset = -1105 / 48000;
              buffer.appendWindowEnd = source.duration;
            }
            await waitFor(buffer, 'updateend', () => buffer.appendBuffer(data.subarray(written,total)));
          }
          written = total;
        }
        if (total !== songBytes) throw new TypeError('Incomplete recording');
        if (!source) return new window.Blob([data], {type});
        source.endOfStream();
      }
      async function downloadSong(retried = false, blobOnly = false) {
        ++attempt;
        disarm();
        restart = true;
        waiting = true;
        const controller = new window.AbortController();
        const task = recovery = {controller, blobOnly, timer:setTimeout(interrupted, 18000)};
        audio.removeAttribute('src');
        audio.load();
        update();
        try {
          const response = await window.fetch(audio.dataset.stream, {
            mode:'same-origin', redirect:'error', cache:'no-store',
            priority:'high', signal:controller.signal
          });
          if (task !== recovery) return;
          const range = response.headers?.get('Content-Range');
          if ([408,500,502,503,504].includes(response.status) && !response.headers?.get('Retry-After')) {
            throw new TypeError('Temporary failure');
          }
          if (response.status !== 200 &&
              !(response.status === 206 && range === 'bytes 0-' + (songBytes - 1) + '/' + songBytes)) {
            throw new Error('Missing recording');
          }
          const body = await readCopy(response, task);
          if (task !== recovery) return;
          if (!task.streaming) {
            if (body.size !== songBytes || !audioType(body.type)) throw new Error('Invalid recording');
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
          } else if (!retried && (streamed || e?.name === 'TypeError')) {
            // The OS can report Wi-Fi throughout an outage. Space the
            // final retry apart so one short burst cannot defeat every
            // source. Pause cancels it, and a waveform seek still wins.
            waiting = true;
            update();
            const retryBy = performance.now() + 4000;
            task.timer = setTimeout(() => {
              if (!wanted || recovery !== task) return;
              if (performance.now() > retryBy) interrupted();
              else downloadSong(true, streamed);
            }, 1000);
          } else interrupted();
        }
      }
      function recover() {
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
          if (window.fetch && window.AbortController && window.URL?.createObjectURL) downloadSong();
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
        const pendingHeader = !audio.readyState && [0,2,3].includes(audio.networkState);
        headerCheck = pendingHeader;
        const delay = pendingHeader ?
          Math.max(900, headerBudget - (performance.now() - requestedAt)) :
          fallback ? 6500 : slow ? 4200 : 2200;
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
        if (!waitingForCopy() && resume !== null && audio.readyState >= 1) {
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
    // Respect Data Saver. A browser's old cellular speed estimate can stick
    // after switching to fast Wi-Fi. Measure the actual transfers instead.
    let limited=Boolean(net?.saveData);
    // Keep the playlist, decoder header and every frame on the same film revision.
    const filmRoot = 'music-video/assets/film/b2fa161b098f/';
    if(frame.dataset)frame.dataset.frames=filmRoot+'frames/';
    const fps=30, duration=8300/fps, end=46;
    const part = t => t < 2 ? 0 : Math.min(end, 1 + Math.floor((t-2)/6));
    const start = i => i === 0 ? 0 : 2 + (i-1)*6;
    const filename = i => String(i).padStart(2,'0') + '.m4s';
    let audio, choice, film, track, visible=true, away=false, engaged=false;
    // Both variants display the same 121:45 frame with 1080 rows. The
    // anamorphic encode fits chips limited to 1920 coded samples per line.
    const codec = {small:'video/mp4; codecs="avc1.640028"',wide:'video/mp4; codecs="avc1.640032"'};
    const supported = type => window.MediaSource?.isTypeSupported?.(type);
    const wideSupported = !window.MediaSource || supported(codec.wide);
    let weakDecoder=false;
    const preferWide = () => wideSupported && !weakDecoder && !limited &&
      (innerWidth>=900 || (innerWidth>=680 && innerWidth*(window.devicePixelRatio||1)>=1360));
    let small=!preferWide(), blocked=false, denied=false;
    // This probe runs off the critical path. A missing API or an uncertain
    // prediction must never delay a tap or disable hardware that works.
    async function checkDecoder() {
      if (!window.MediaSource || !wideSupported || !navigator.mediaCapabilities?.decodingInfo) return;
      const query=(type,width,bitrate)=>navigator.mediaCapabilities.decodingInfo({
        type:'media-source', video:{contentType:type,width,height:1080,bitrate,framerate:fps}
      });
      try {
        const [wide,compact]=await Promise.all([
          query(codec.wide,2904,5200000),query(codec.small,1920,2700000)
        ]);
        if (compact.supported && (!wide.supported || (!wide.smooth && compact.smooth) ||
            (compact.smooth && !wide.powerEfficient && compact.powerEfficient))) {
          weakDecoder=true;
          refreshBudget();
        }
      } catch {}
    }
    // Keep both small, zero-origin decoder headers in the page. No extra
    // round trip on Play, a seek, or a change of resolution.
    const headers = {"wide":"AAAAHGZ0eXBpc281AAACAGlzbzVpc282bXA0MQAAAzZtb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACOXRyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAALWAAABDgAAAAAADBlZHRzAAAAKGVsc3QAAAAAAAAAAgAAAAD/////AAEAAAAAAAAAAAQAAAEAAAAAAaVtZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAADwAAAAAAFXEAAAAAAAtaGRscgAAAAAAAAAAdmlkZQAAAAAAAAAAAAAAAFZpZGVvSGFuZGxlcgAAAAFQbWluZgAAABR2bWhkAAAAAQAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABEHN0YmwAAADEc3RzZAAAAAAAAAABAAAAtGF2YzEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAALWAQ4AEgAAABIAAAAAAAAAAEVTGF2YzYxLjE5LjEwMSBsaWJ4MjY0AAAAAAAAAAAAAAAY//8AAAA6YXZjQwFkADL/4QAeZ2QAMqzZQC2AieWXAWoEBAKAAAADAIAAAB4HjBjLAQAFaOvssiz9+PgAAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0ABDI4ABktUAAT1iAAAAAEHN0dHMAAAAAAAAAAAAAABBzdHNjAAAAAAAAAAAAAAAUc3RzegAAAAAAAAAAAAAAAAAAABBzdGNvAAAAAAAAAAAAAAAobXZleAAAACB0cmV4AAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAYXVkdGEAAABZbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAsaWxzdAAAACSpdG9vAAAAHGRhdGEAAAABAAAAAExhdmY2MS43LjEwMw==","small":"AAAAHGZ0eXBpc281AAACAGlzbzVpc282bXA0MQAAAzptb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACPXRyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAALWAAABDgAAAAAADBlZHRzAAAAKGVsc3QAAAAAAAAAAgAAAAD/////AAEAAAAAAAAAAAQAAAEAAAAAAaltZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAADwAAAAAAFXEAAAAAAAtaGRscgAAAAAAAAAAdmlkZQAAAAAAAAAAAAAAAFZpZGVvSGFuZGxlcgAAAAFUbWluZgAAABR2bWhkAAAAAQAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABFHN0YmwAAADIc3RzZAAAAAAAAAABAAAAuGF2YzEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAHgAQ4AEgAAABIAAAAAAAAAAEVTGF2YzYxLjE5LjEwMSBsaWJ4MjY0AAAAAAAAAAAAAAAY//8AAAA+YXZjQwFkACj/4QAiZ2QAKKzZQHgCJ+X/wB5AFBqBAQCgAAADACAAAAeB4wYywAEABWjr7LIs/fj4AAAAABBwYXNwAAAAeQAAAFAAAAAUYnRydAAH0fQAMNQAACky4AAAABBzdHRzAAAAAAAAAAAAAAAQc3RzYwAAAAAAAAAAAAAAFHN0c3oAAAAAAAAAAAAAAAAAAAAQc3RjbwAAAAAAAAAAAAAAKG12ZXgAAAAgdHJleAAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAGF1ZHRhAAAAWW1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAALGlsc3QAAAAkqXRvbwAAABxkYXRhAAAAAQAAAABMYXZmNjEuNy4xMDM="};
    const initBytes = size => Uint8Array.from(atob(headers[size]), ch=>ch.charCodeAt(0));
    let align=true, lastJump=-Infinity, lastTrim=0, running=null, stopped=false;
    let reconnectAt=0, restarts=0, offline=false;
    // The grouped transfers contain a new closed keyframe every two
    // seconds. The two decoders share a display width, so key cost by size.
    // Learn the cost from completed running seeks only. Paused frame
    // inspection, cold starts and stalls always use the exact soundtrack time.
    const decoding = new Map();
    let sample=null, playingSeek=false;
    function measuredSeek() {
      const job=sample;
      sample=null;
      if(!job || track!==job.track || !animate() || !show() || film.seeking ||
          Math.abs(film.currentTime-job.target)>.05 || track.size!==job.size) return;
      const spent=position()-job.start;
      if(spent<0 || spent>.55 || job.distance<.18) return;
      const cost=Math.min(.20,spent/(job.distance+.25));
      const previous=decoding.get(job.size);
      decoding.set(job.size,previous==null?cost:.58*previous+.42*cost);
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
    const position = () => Math.max(0,Math.min(duration-1/fps, audio.currentTime || 0));
    function contains(ranges,t) {
      for (let i=0; i<ranges.length; i++) {
        if (ranges.start(i)<=t+.002 && ranges.end(i)>t) return true;
      }
      return false;
    }
    function sleep(reset=false) {
      sample=null;
      if (track) {
        track.quality=null;
        track.holdSince=0;
        track.frozenAt=null;
      }
      if (film && !film.paused) film.pause();
      if (reset) frame.classList.remove('filming','first-swell');
      else frame.classList.remove('first-swell');
      align=true;
    }
    function stopRequests(s) {
      if (!s || s.native) return;
      clearTimeout(s.timer);
      s.timer=0;
      s.next?.controller.abort();
      s.next=null;
      if (s.pending) interrupt(s);
    }
    function dispose() {
      if (!track) return;
      running=null;
      stopRequests(track);
      if (track.url) URL.revokeObjectURL(track.url);
      track=null;
    }
    function fallback(s) {
      if (s !== track) return;
      dispose();
      if (frame.classList.contains('filming')) sleep(true);
      else align=true;
      // Reserve a decoder replacement for actual codec/source failures.
      // Normal network errors retain the buffer, picture and audio clock.
      restarts++;
      if (!small) { small=true; weakDecoder=true; update(); }
      else if (restarts<=2 && !s.native && film.canPlayType('application/vnd.apple.mpegurl')) {
        openStream(true);
      } else {
        // The song's low-frequency clock will retry at the current lyric
        // even if the browser never emits another "online" notification.
        reconnectAt=performance.now()+Math.min(8000,500*2**Math.min(4,restarts-1));
      }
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
      s.slow=0;
      s.quality=null;
      s.dropWindows=0;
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
        cache:s.errors?'reload':'force-cache', priority:urgent?'auto':'low', redirect:'error'
      });
      if (!response.ok || response.status===206) throw Error('Incomplete film transfer');
      return response;
    }
    function interrupt(s) {
      const controller=s.pending;
      s.pending=null;
      s.headerWait=null;
      controller?.abort();
      if (controller && s.partial.has(s.loading)) {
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
      if (s.next || offline || !engaged || !animate() || !show() || i>end ||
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
        // Bound an unresponsive reader, including a decoder that stopped
        // completing appends. Time to the first byte is not throughput.
        timer=setTimeout(()=>{
          if (!current()) return;
          controller.abort();
          if (b.updating) fallback(s);
        },s.size==='wide'?(s.headerWait!=null?5700:3300):7200);
      };
      try {
        const queued=s.next?.i===i ? s.next : null;
        const began=s.headerWait=queued?.began ?? performance.now();
        refresh();
        const request=queued ? queued.response : readPart(s,filename(i),controller);
        s.next=null;
        // A prefetched response whose headers are already here is a
        // ready transfer, not another slow server. Let it use the link.
        if (queued && queued.arrived==null && performance.now()-began>900) queueNext(s);
        const header=s.initialised ? null : initBytes(s.size);
        const response=await request;
        if (!current()) return;
        s.headerWait=null;
        if (!response) throw Error('Missing film segment');
        const expected=Number(response.headers?.get('Content-Length'));
        const reader=response.body?.getReader?.();
        // Feed the first packets promptly. Once there is a runway, group
        // network chunks to avoid hundreds of main-thread buffer events.
        let block=new Uint8Array(262144);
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
          if (firstBytes && !done && total>firstBytes && total>=32768) {
            const now=performance.now(), elapsed=now-sampleTime;
            const initial=i===0;
            // When the next shot is also receiving bytes the first one
            // may get half the link. Count only the actual overlap, not
            // the time spent waiting on the other request's headers.
            const overlap=now-Math.max(sampleTime,s.next?.arrived??now);
            const available=Math.max(1,elapsed-.5*overlap);
            const bytesPerMs=(total-firstBytes)/available;
            const remaining=expected-total;
            const nearEnd=expected>0 && (remaining<196608 || total>expected*.80);
            // Give startup contention a chance to clear. Later, switch if
            // the remaining transfer will overrun the current buffer.
            const runway=Math.max(0,start(i)-position());
            const late=!expected || remaining/bytesPerMs>Math.max(0,runway-.75)*1000;
            // Hide the next round trip behind this segment's last packets
            // on thin links, without launching two full downloads at once.
            if (!initial && s.size==='small' && !s.next && nearEnd &&
                start(i+1)<position()+3 && bytesPerMs<680 && remaining>0 &&
                remaining/bytesPerMs<Math.min(600,sampleTime-began+20)) queueNext(s);
            // Two seconds is the entire opening. When the song and movie
            // share a slow cold connection, the first shot can finish after
            // its deadline. Start buffering the next independent group now
            // instead of spending the following verse catching up.
            if (initial && elapsed>300 && !nearEnd && !s.next && !b.updating &&
                animate() && !playingSeek && position()>.25 && position()<2 &&
                !frame.classList.contains('filming') && bytesPerMs<510 &&
                !contains(b.buffered,position()+.1)) {
              // The opener has a separate bit budget. Allow for a new
              // request only when changing tracks. A compact transfer
              // already in flight needs only its remaining bytes.
              const openingBytes=353748;
              const restartMS=s.size==='wide'?sampleTime-began:0;
              const need=s.size==='wide'?openingBytes:(expected||openingBytes)-total;
              if (need>0 && position()+(restartMS+need/bytesPerMs)/1000>1.68) {
                s.joinAt=1;
                if (s.size==='wide' && selectSize(s,'small')) return;
                interrupt(s);
                fill(s);
                return;
              }
            }
            if (s.size==='wide' && !nearEnd && elapsed>(initial?330:800) && bytesPerMs<(initial?850:705) &&
                (initial || late) && !contains(b.buffered,start(i)+.1)) {
              const firstPaintMS=sampleTime-began + 163840/bytesPerMs;
              if (initial && animate() && position()>.36 && position()+firstPaintMS/1000>1.31)
                s.joinAt=1;
              if (selectSize(s,'small')) return;
            }
            // Even the compact stream can outrun a congested link.
            // If delivery is falling further behind the song, spend the
            // next bytes on a future keyframe instead of obsolete footage.
            if (s.size==='small' && !nearEnd && elapsed>1200 && bytesPerMs<330 &&
                animate() && !s.retarget && !b.updating) {
              const t=position(), current=part(t);
              if (i<=current && t>start(i)+1.5 && !contains(b.buffered,t) &&
                  !contains(b.buffered,t-.90) && !contains(b.buffered,t+.25)) {
                const next=current+1+(start(current+1)-t<2.5?1:0);
                if (next<=end && start(next)<=t+8.5) {
                  s.joinAt=next;
                  interrupt(s);
                  sleep();
                  fill(s);
                  return;
                }
              }
            }
          }
          const needsFrames=!contains(b.buffered,Math.min(position()+.75,duration-1/fps));
          // Avoid holding back a full quarter second of a slow 1080p
          // connection when the decoder is already waiting for samples.
          const target=needsFrames ? (s.size==='small'?32768:65536) : 196608;
          if (n && (done || n>=target)) {
            s.partial.add(i);
            await write(block.subarray(0,n));
            if (!current()) return;
            n=0;
            s.initialised=true;
            // The first HD key alone can exceed 300 KiB. Do not force
            // the next request to compete with it before it can display.
            if (i===0 && (done || contains(b.buffered,position()+.56))) queueNext(s);
          }
          if (done) break;
        }
        if (!total || (expected>0 && total!==expected && !response.headers?.get('Content-Encoding')))
          throw Error('Incomplete film segment');
        s.partial.delete(i);
        s.pending=null;
        s.errors=0;
        // Let Chrome present a paused seek into the final fraction of
        // a second. Subsequent appends reopen this same MediaSource.
        if (i===end && s.source.readyState==='open' && !b.updating && contains(b.buffered,duration-1/fps)) {
          try { s.source.endOfStream(); } catch {}
        }
        // Promote only after repeated fast transfers with twelve seconds
        // of headroom. Include request latency in the upgrade estimate.
        const now=performance.now();
        if (s.size==='wide' && i===0 && now-began>1600 && !s.next && animate() &&
            !contains(b.buffered,position()+.1) && selectSize(s,'small')) return;
        if (s.size==='small' && preferWide() && !s.next && animate()) {
          s.fast=total>985*(now-began) ? s.fast+1 : 0;
          if (s.fast>=3 && now-s.changedAt>10000 && contains(b.buffered,position()+12) &&
              selectSize(s,'wide')) return;
        } else if (s.size==='wide' && !s.next && animate() && i>0) {
          // Never discard a playable shot due to one CPU pause or packet.
          // Consecutive slow transfers can change the *next* keyframe.
          s.slow=total<720*(now-began) ? s.slow+1 : 0;
          if (s.slow>=2 && !contains(b.buffered,position()+10) && selectSize(s,'small')) return;
        }
        fill(s);
      } catch (error) {
        if (!current()) return;
        if (error?.name==='QuotaExceededError') s.lowMemory=true;
        // Retain buffered video while backing off. A couple of missing
        // packets used to disable animation until the next Play gesture.
        s.errors++;
        s.next?.controller.abort();
        s.next=null;
        if (show() && s.size==='wide' && selectSize(s,'small')) return;
        interrupt(s);
        if (!show() || offline) return;
        if (s.source.readyState==='closed' || error?.name==='InvalidStateError' ||
            (s.lowMemory && s.errors>2)) {
          fallback(s);
          return;
        }
        if (!engaged || (audio.paused && s.errors>2)) return;
        const delay=Math.min(4500,180*2**Math.min(5,s.errors-1));
        s.timer=setTimeout(()=>{s.timer=0;fill(s)},delay);
      } finally {
        clearTimeout(timer);
      }
    }
    function fill(s) {
      if (s !== track || !s.buffer || s.buffer.updating || s.pending || s.timer || offline || denied || !show()) return;
      const t=position(), b=s.buffer, current=part(t);
      if (current>=s.joinAt || !animate()) s.joinAt=0;
      let i=s.joinAt || current;
      const ahead = !engaged || !animate() ? 0 : s.lowMemory ? 5 : limited ? 9 : 15;
      const ranges=b.buffered;
      while (i<=end && !s.partial.has(i) && contains(ranges,start(i)+.10)) i++;
      if (i>end || (i>current && start(i)>t+ahead)) return;
      // Keep roughly two previous transfers and at most three ahead. On
      // a tight mobile quota retain the current segment and its neighbour.
      const before=start(Math.max(0,current-(s.lowMemory?0:2)));
      const future=start(current+(s.lowMemory?2:4));
      if (ranges.length && ranges.start(0)<before-.01) {
        try { b.remove(0,before); } catch { fallback(s); }
        return;
      }
      // Backward scrubs can otherwise leave several disconnected HD
      // ranges in mobile memory. Trim only on complete key boundaries.
      if (ranges.length && future<duration && ranges.end(ranges.length-1)>future+.01) {
        try { b.remove(future,duration); } catch { fallback(s); }
        return;
      }
      if (!preferWide() && s.size==='wide' && selectSize(s,'small')) return;
      if (s.next && s.next.i!==i) {s.next.controller.abort();s.next=null;}
      const controller=s.next?.controller || new AbortController();
      s.pending=controller;
      s.loading=i;
      appendPart(s,i,controller);
    }
    // On a cold tablet the player, artwork and song share the same link.
    // Estimate the opening budget from this page's largest recent transfer.
    // Skip cache hits and old observations, and let completed film segments
    // drive all later decisions. Both initial choices have 1080 rows.
    function constrainedStart() {
      const now=performance.now();
      let sample;
      for (const row of performance.getEntriesByType?.('resource') || []) {
        if (!row.transferSize || row.encodedBodySize<16384 || now-row.responseEnd>10000 ||
            !/\/music-video\/(?:assets\/coast-[^/]+\.webp|player\.js)(?:\?|$)/.test(row.name)) continue;
        if (!sample || row.encodedBodySize>sample.encodedBodySize) sample=row;
      }
      return sample && sample.encodedBodySize<1100*(sample.responseEnd-sample.responseStart);
    }
    function openStream(native=false) {
      if (!film && !small && supported(codec.small) && constrainedStart()) small=true;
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
          if (track.native) {
            track.starved=true;
            track.starvedAt??=performance.now();
            return;
          }
          // A starved decoder must resume at the current lyric. It must
          // not run stale frames for several seconds before jumping ahead.
          sleep();
          update();
        });
        film.addEventListener('error',()=>{if (track && film.error) fallback(track);});
        frame.append(film);
      }
      const mime=small ? codec.small : codec.wide;
      const s=track={size:small?'small':'wide',initialised:false,errors:0,partial:new Set(),joinAt:0,
        changedAt:performance.now(),fast:0,slow:0,dropWindows:0,retarget:false};
      film.preload='auto';
      if (native || !supported(mime)) {
        if (!film.canPlayType('application/vnd.apple.mpegurl')) {dispose();stopped=true;return;}
        s.native=true;
        film.src=filmRoot+(small?'small/index.m3u8?v=2':'adaptive.m3u8');
        return;
      }
      let source;
      try { source=s.source=new MediaSource(); }
      catch { fallback(s);return; }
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
      try { film.src=s.url=URL.createObjectURL(source); }
      catch { fallback(s); }
    }
    function run() {
      if (running || !film.paused || denied || film.ended) return;
      const s=running=track;
      try {
        Promise.resolve(film.play()).catch(e=>{
          if (s!==track || e.name==='AbortError') return;
          if (e.name==='NotAllowedError') {
            denied=true;
            suspend(true);
          } else fallback(s);
        }).finally(()=>{if (running===s) running=null;});
      } catch {running=null; fallback(s);}
    }
    // Suspend network work as well as decoding when the visitor turns
    // motion off or leaves the coast. On return seek to the song clock.
    function suspend(reset=false) {
      stopRequests(track);
      sleep(reset);
    }
    function update() {
      if (!audio || !engaged || denied) return;
      if (audio.ended || (!audio.currentTime && audio.paused) || !allowed()) { suspend(true);return; }
      if (!show()) {suspend();return;}
      if (audio.seeking) {
        if (track) track.retarget=true;
        sleep();return;
      }
      if (!audio.readyState) return;
      if (!track) {
        // A play gesture must never compete with the song's first bytes.
        if (offline || performance.now()<reconnectAt) return;
        if (audio.readyState<2 && !audio.paused) return;
        openStream();if(track?.native && animate()) run();return;
      }
      const t=position(), s=track;
      if (!s.native) {
        if (!s.buffer) {
          if (animate() && performance.now()-s.changedAt>5000) fallback(s);
          return;
        }
        if (s.retarget && s.timer && s.loading!==part(t)) {
          clearTimeout(s.timer);
          s.timer=0;
          s.errors=0;
        }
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
        if (align && animate() && !contains(s.buffer.buffered,Math.min(t+.26,duration-1/fps))) return;
      }
      if (film.readyState<1) {
        if (s.native && animate()) run();
        return;
      }
      if (s.starved) {
        if (!align && film.readyState<3) return;
        s.starved=false;
        s.starvedAt=null;
        align=true;
      }
      const difference=t-film.currentTime;
      // A new user seek can replace an earlier seek to an evicted frame.
      // Only consume the target once, even if seeked is delayed.
      if (align) {
        if (blocked && !audio.paused && !playingSeek) return;
        align=false;
        lastJump=performance.now();
        const scrubbing=playingSeek;
        playingSeek=false;
        // An audio underrun may leave only two or three frames between the
        // clocks. Re-seeking near the end of a GOP can turn that into a full
        // second of decoding. Retain those pictures and close the gap gently.
        const resumeBuffered=!scrubbing && animate() && !film.seeking && film.readyState>=3 &&
          frame.classList.contains('filming') && Math.abs(difference)<.15;
        if (resumeBuffered) trimRate(difference);
        else if (film.playbackRate!==(audio.playbackRate||1)) film.playbackRate=audio.playbackRate||1;
        if (!resumeBuffered && Math.abs(difference)>1/fps) {
          let target=t;
          if(scrubbing && !s.native && animate() && film.videoWidth && Math.abs(difference)>.7) {
            const size=s.size, key=Math.floor(t/2)*2;
            const distance=t-key, cost=decoding.get(size)||0;
            const ahead=Math.min(.23,(distance+.25)*cost/(1-cost));
            // Do not extrapolate beyond a fragment edge or a buffer gap.
            if(t+ahead<key+2 && t+ahead<duration-.35 && contains(s.buffer.buffered,t+ahead+.10))
              target+=ahead;
            sample={track:s,size,start:t,target,distance:target-key};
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
    // Use settled decode windows, excluding the throwaway frames of
    // startup and seeking. One busy gesture must not lock the entire film
    // to the lower rate. No extra animation timer is needed.
    function checkFrames(s,now) {
      if (s.native || s.size!=='wide' || weakDecoder || !film.getVideoPlaybackQuality ||
          now-lastJump<1600 || film.readyState<3 || !contains(film.buffered,position()+.7)) return;
      if (s.quality && now-s.quality.at<1600) return;
      const q=film.getVideoPlaybackQuality(), previous=s.quality;
      s.quality={at:now,frames:q.totalVideoFrames,dropped:q.droppedVideoFrames};
      if (!previous || now-previous.at>2800) { s.dropWindows=0;return; }
      const frames=q.totalVideoFrames-previous.frames;
      const dropped=q.droppedVideoFrames-previous.dropped;
      // Repeated loss of even two frames per second is visible in the
      // breaking surf. Respond in two windows to that much pressure, or
      // in four to a lighter persistent load. A clean window clears it.
      const loss=frames>=24 ? dropped/frames : 0;
      if (loss<.035) s.dropWindows=0;
      else s.dropWindows+=loss>=.06?2:1;
      if (s.dropWindows<4) return;
      weakDecoder=true;
      // A fast link can queue another 21 seconds of frames the device
      // cannot draw smoothly. After sustained loss keep at least three
      // seconds up to a closed keyframe and replace only the distant tail.
      // Preserve every buffered frame on slow or Data Saver connections.
      if (loss<.06 || limited || s.slow || !s.buffer || s.buffer.updating) return;
      const t=position();
      let next=part(t)+1;
      if (start(next)-t<3) next++;
      const cut=start(next);
      if (next>end || !contains(s.buffer.buffered,cut+.1) ||
          !contains(s.buffer.buffered,t+2.8) || (s.pending && s.loading<next)) return;
      stopRequests(s);
      // updateend calls fill(), which uses the lower-load stream on the
      // existing MediaSource. If trimming fails, switch on the next fill.
      try { s.buffer.remove(cut,duration); } catch {}
    }
    // Only the audio clock can correct real drift. A decoder's own seeked
    // event must never issue another seek. Normal frame jitter is ignored.
    function beat() {
      update();
      if (!engaged || !track || !show() || !animate() || denied) return;
      const now=performance.now(), drift=position()-film.currentTime;
      const s=track;
      // Keep the last good picture through short network hiccups. If the
      // current lyric is still unavailable after three seconds, release
      // the visual layer to the timed fallback without disturbing the
      // song or the transfer. update() restores the film when ready.
      if (align || s.starved || (!contains(film.buffered,position()) && Math.abs(drift)>.4)) {
        s.frozenAt??=now;
        if (now-s.frozenAt>3000 && position()<duration-.25) frame.classList.remove('filming');
      } else s.frozenAt=null;
      if (offline) return;
      // A decoder can remain in "seeking" or "waiting" indefinitely
      // despite having the requested footage. Bound recovery and keep
      // the audio clock running throughout it.
      if (s.native && ((s.starved && now-s.starvedAt>8000) ||
          (film.readyState<2 && now-s.changedAt>8000 && !film.currentTime))) {
        fallback(s);
        return;
      }
      if (align || !contains(film.buffered,position())) {
        s.holdSince=0;
        return;
      }
      if (film.seeking || film.paused || s.lastTime===film.currentTime) {
        if (!s.holdSince) s.holdSince=now;
        else if (now-s.holdSince>3200 && position()<duration-.25) fallback(s);
        return;
      }
      s.holdSince=0;
      s.lastTime=film.currentTime;
      if (now-s.changedAt>4500) restarts=0;
      checkFrames(s,now);
      if (Math.abs(drift)>.55 && now-lastJump>2400) {
        lastJump=now;
        s.quality=null;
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
        if (!track && !engaged && !limited && !offline && audio.readyState>=2 && show() &&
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
        reconnectAt=0;
        if (denied) align=true;
        denied=false;
        begin();
      });
      // On mobile power-saving modes a muted autoplay can still be
      // refused. Reuse the next genuine player gesture to unlock it.
      const unlock=()=>{
        if (!denied || !track || !show() || !animate()) return;
        denied=false;
        align=true;
        update();
        run();
      };
      media.parentElement.addEventListener?.('pointerdown',unlock,{passive:true});
      media.parentElement.addEventListener?.('keydown',unlock);
      audio.addEventListener('play',begin);
      audio.addEventListener('playing',()=>{blocked=false;begin();});
      audio.addEventListener('waiting',()=>{blocked=true;sleep();});
      audio.addEventListener('seeking',()=>{
        playingSeek=!audio.paused && !audio.ended;
        engaged=true;
        if (track) {track.retarget=true;track.joinAt=0;}
        sleep();
      });
      audio.addEventListener('seeked',()=>{blocked=false;align=true;update();});
      audio.addEventListener('timeupdate',()=>{if (audio.readyState>=3) blocked=false;beat();});
      audio.addEventListener('pause',()=>{if (audio.paused) sleep(audio.ended || !audio.currentTime);});
      audio.addEventListener('ended',()=>{if (audio.ended) {suspend(true);engaged=false;}});
      audio.addEventListener('loadedmetadata',update);
      audio.addEventListener('loadeddata',update);
      if (!audio.paused || audio.currentTime) begin();
    }
    motion?.addEventListener?.('change',update);
    function refreshBudget() {
      limited=Boolean(net?.saveData);
      if (!track) small=!preferWide();
      // Existing streams follow the new budget at keyframes. No resize
      // should reset a running decoder or force a competing download.
      else if (!preferWide()) track.fast=0;
    }
    window.addEventListener('resize',refreshBudget);
    net?.addEventListener?.('change',refreshBudget);
    checkDecoder();
    document.addEventListener('visibilitychange', update);
    window.addEventListener('pagehide',()=>{away=true;suspend();});
    window.addEventListener('pageshow',()=>{away=false;update();});
    window.addEventListener('offline',()=>{
      offline=true;
      // Keep playing whatever is buffered. Do not rotate decoders or
      // race a failed request while the network interface is down.
      stopRequests(track);
    });
    window.addEventListener('online',()=>{
      offline=false;
      reconnectAt=0;
      if(stopped){dispose();stopped=false;}
      if (track) {
        clearTimeout(track.timer);
        track.timer=0;
        track.errors=0;
        track.retarget=true;
      }
      update();
    });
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
  // A browser can play MP3 while refusing both HLS and MediaSource. In
  // that case retain the storytelling with a print on each sung line.
  // Never download prints on a healthy stream or clock them with a timer
  // independent of the recording. The film takes over as soon as it can.
  const interludes = [0,4.2,8.7,73.6,80.6,98.4,102.5,143.1,145.4,165.9,172.5,236.5,243.9,267];
  function mountSequence(song) {
    const frame=host.querySelector('.coast-frame');
    const dir=frame?.dataset?.frames;
    if (!dir || typeof Image!=='function') return;
    const home=document.getElementById('view-journey');
    const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const choice=host.querySelector('.nature-motion-choice input');
    const cues=interludes.concat(lines.filter(line=>line[1]).map(line=>line[0])).sort((a,b)=>a-b);
    let current=null, pending=null, wake=0, active=false, previous=-1;
    function reset() {
      if (wake) clearTimeout(wake);
      wake=0; active=false; previous=-1;
      if(pending) {
        pending.onload=pending.onerror=null;
        pending.removeAttribute('src');
        pending=null;
      }
      current?.remove();
      current=null;
    }
    function hidden() {
      return frame.classList.contains('filming') || document.hidden || home?.hidden ||
        song.ended || (motion?.matches && !choice?.checked);
    }
    function cue() {
      let at=0;
      for(const t of cues) {
        if(t>song.currentTime) break;
        at=t;
      }
      return at;
    }
    function draw() {
      if(!active || song.seeking || pending || hidden())return;
      const t=cue();
      if(previous===t) return;
      previous=t;
      const image=pending=new Image();
      image.className='coast-cue';
      image.alt='';
      image.decoding='async';
      image.fetchPriority='low';
      image.onload=()=>{
        if(pending!==image)return;
        pending=null;
        if(hidden())return reset();
        if(cue()!==t)return draw();
        // Swap only after the new image can paint. One full-resolution
        // scene is retained, even on devices where video memory is scarce.
        current?.remove();
        current=image;
        frame.append(image);
      };
      image.onerror=()=>{if(pending===image)pending=null;};
      image.src=dir+Math.round(t*100)+'.webp';
    }
    function sync() {
      if(hidden() || (song.paused && !song.currentTime)) return reset();
      if(active) return draw();
      if(song.paused || song.seeking) {
        if(wake)clearTimeout(wake);
        wake=0;
        return;
      }
      if(!wake)wake=setTimeout(()=>{
        wake=0;
        if(!hidden() && !song.paused){
          active=true;
          draw();
        }
      },4500);
    }
    if(typeof MutationObserver==='function') {
      const observer=new MutationObserver(sync);
      observer.observe(frame,{attributes:true,attributeFilter:['class']});
      if(home)observer.observe(home,{attributes:true,attributeFilter:['hidden']});
    }
    for(const event of ['playing','pause','ended','emptied','seeked'])song.addEventListener(event,sync);
    song.addEventListener('timeupdate',()=>{if(active)draw();});
    document.addEventListener('visibilitychange',sync);
    choice?.addEventListener('change',sync);
    motion?.addEventListener?.('change',sync);
    window.addEventListener('online',()=>{previous=-1;sync();});
    window.addEventListener('pagehide',reset);
    sync();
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
      mountSequence(song);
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
      for (const event of ['hashchange','pagehide']) window.addEventListener(event,close);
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

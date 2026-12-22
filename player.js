// True Nature • The Changing Shore
// One deferred script keeps the artwork, controls and synchronized film together.
// The host requests one small preview and one print. All playback is same-origin.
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
            <span aria-hidden="true" class="coast-veil"><i></i><i></i><i></i></span>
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
      <a class="nature-direct" href="/music-video/">Open the full film with sound</a>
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
  /* Only blend the opening print. At later handoffs hiding a recovery
     image during a fade would expose the opening landscape again. */
  .coast-frame:not(.resume-cut) .coast-film { transition: opacity .15s linear; }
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
/* standby:generated */
.coast-frame.rippling{isolation: isolate;}.coast-frame.rippling[data-phase]:not(.filming):not([data-ink])::before,.coast-frame.rippling[data-phase]:not(.filming):not([data-ink]) .coast-paper::after{content: '';position: absolute;z-index: 1;pointer-events: none;}.coast-frame.rippling[data-phase]:not(.filming):not([data-ink])::before{inset: 58% 24% 19% 26%;background: radial-gradient(ellipse 7% 1.3% at 16% 38%,#fffadbbf,transparent),radial-gradient(ellipse 4% 1.6% at 29% 69%,#fff9ddad,transparent),radial-gradient(ellipse 9% 2.1% at 39% 31%,#ffffece0,transparent),radial-gradient(ellipse 4% 1.8% at 48% 45%,#fffef3d9,transparent),radial-gradient(ellipse 7% 1.2% at 57% 25%,#fffcecbb,transparent),radial-gradient(ellipse 5% 1.8% at 61% 60%,#ffffeedd,transparent),radial-gradient(ellipse 8% 1.6% at 77% 45%,#fffae2b0,transparent),radial-gradient(ellipse 4% 1.9% at 89% 72%,#ffffeeb3,transparent),radial-gradient(ellipse 28% 29% at 48% 43%,#ffefb853,transparent);animation: coast-ripples 3.7s ease-in-out infinite;}.coast-frame.rippling[data-phase]:not(.filming):not([data-ink]) .coast-paper::after{inset: 24% 38% 24% 9%;background: radial-gradient(ellipse 14% 19% at 77% 24%,#fffeedb8,transparent),radial-gradient(ellipse 11% 22% at 22% 62%,#fffff4aa,transparent),radial-gradient(ellipse 20% 13% at 36% 68%,#fffdee80,transparent),radial-gradient(ellipse 32% 10% at 49% 73%,#fffdf554,transparent);animation: coast-mist 7.4s ease-in-out infinite alternate;}@keyframes coast-ripples{0%{opacity: 0;transform: translate3d(-1%,-12%,0)}36%{opacity: 1}67%{opacity: .52}100%{opacity: 0;transform: translate3d(1.5%,16%,0)}}@keyframes coast-mist{0%{opacity: 0;transform: translate3d(-2%,3%,0)}65%{opacity: .64}100%{opacity: .46;transform: translate3d(4%,-4%,0)}}.coast-water{position:absolute;inset:0;z-index:2;width:100%;height:100%;pointer-events:none;}.coast-frame.filming .coast-water,.coast-frame[data-video=off] .coast-water{display:none}.coast-veil{display:none}@media (prefers-reduced-motion:no-preference){.coast-frame.rippling[data-phase]:not(.filming):not([data-ink]) .coast-veil{display:block;position:absolute;inset:0;z-index:2;pointer-events:none;}}.coast-veil::before,.coast-veil::after{content:'';position:absolute;}.coast-veil::before{left:52%;top:62%;width:45%;height:14%;background: radial-gradient(ellipse 27% 4% at 35% 43%,#fffef0e0,transparent),radial-gradient(ellipse 18% 2% at 30% 49%,#5864657a,transparent),radial-gradient(ellipse 18% 4% at 69% 66%,#ffffecc9,transparent),radial-gradient(ellipse 21% 8% at 25% 63%,#fefce3a4,transparent);animation:inlet 5.9s ease-in-out infinite;}[data-phase=sea] .coast-veil::before{animation-duration:3.6s}[data-phase=ice] .coast-veil::before{animation-duration:8.7s}@keyframes inlet{0%,100%{opacity:0;transform:translate(2%,-34%) scale(.75)}38%{opacity:.94;transform:translate(-5%,25%) scale(1.1) rotate(-4deg)}61%{opacity:.53;transform:translate(-6%,33%) rotate(-5deg)}}.coast-veil i{display:none}[data-phase=gulls] .coast-veil i,[data-phase=ice] .coast-veil i,[data-phase=settle] .coast-veil i{position:absolute;display:block;width:1.52%;height:4%;left:56%;top:13%;background: radial-gradient(ellipse 9% 9% at 86% 46%,#504538 77%,transparent),radial-gradient(ellipse 40% 9% at 50% 51%,#403a33 65%,transparent);animation:coast-glide 8.1s linear infinite both;}.coast-veil i:nth-child(2){left:59%;top:18%;animation-delay:.8s;--beat:3.4s;}.coast-veil i:last-child{left:61%;top:11%;animation-delay:1.6s;--beat:3.8s;}.coast-veil i::before,.coast-veil i::after{content:'';position:absolute;width:90%;height:75%;left:-3%;top:-25%;background:#443b32;clip-path:polygon(0 4%,36% 17%,57% 37%,88% 99%,66% 100%,48% 53%,30% 26%);transform-origin:70% 100%;animation:gull-wing var(--beat,3.1s) ease-in-out infinite;}.coast-veil i::after{--side:-.64;opacity:.77}@keyframes gull-wing{0%,19%,38%,100%{transform:scale(var(--side,1),.95)}9%,28%{transform:scale(var(--side,1),-.61)}52%,84%{transform:scale(var(--side,1),.28)}}@keyframes coast-glide{0%{opacity:0;transform:rotate(-12deg)}11%,79%{opacity:.85}38%{transform:translate(1010%,-170%) rotate(-4deg)}72%{transform:translate(1910%,32%) rotate(6deg)}100%{opacity:0;transform:translate(2660%,-32%)}}[data-phase=dawn] .coast-veil::after,[data-phase=gulls] .coast-veil::after{content:none}.coast-veil::after{inset:10% 40% 36.5%;background:radial-gradient(var(--sun,#ffeeba9c),transparent 52%,#ffdc8324 65%,transparent 70%);animation:shore-light 4.6s ease-in-out infinite alternate;}[data-phase=sea] .coast-veil{--sun:#99e9fa65}[data-phase=forest] .coast-veil{--sun:#d9faac64}[data-phase=ash] .coast-veil{--sun:#eb79385c}[data-phase=ice] .coast-veil{--sun:#dcf8ff9c}[data-phase=settle] .coast-veil{--sun:#ffcb7666}[data-phase=touch] .coast-veil{--sun:#fffcebb0}@keyframes shore-light{from{opacity:0;transform:scale(.46)}to{opacity:.72;transform:scale(1)}}
/* standby:end */
.coast-cue {
  display:block; position:absolute; inset:0; width:100%; height:100%;
  pointer-events:none;
}
.coast-frame.filming .coast-cue { display:none; }
.coast-paper:not(.printed) {
  background: /* first paint */ url(data:image/webp;base64,UklGRkwKAABXRUJQVlA4IEAKAABwOgCdASryAFoAPtlep06oJSMiKrQM2QAbCWlrAzDJxViQxmFbqPse21YIPelDNZYv24yS8O5E/yOX/mnTdJm9XKR1xBm5v8tEzHAuKzGPZ8HmqmXWlAAlJ+/3HJQOOE9+0XBYDtyGj2xgT8+baJkCnXTIZSATqm7rDLMpJVo4dwPOHiqsnCfERrdl2rIJcbEY0LTJiIb9T6yM9HCQcpBJrQB55KFrVabaO8eABdm9En/KpbuRei/YEkIuyQpwwUxjzCuwUyM439Ssb58y+Wq1QZEGt8NCXKpGLIAiIur4k+qmovRifd3RFO9QFJvipnocNELFI+WA2yUhN8qW6rGfgRNnilVSYb3T7dL4/1rUV4tg5uUrO+kOdu74P6lCYbkfIV96P2ihOY+zBgTUSf6hOrQF/59MNv/0HstzrqvBZJIsg2wBvN9cZvrYKB8YpRA7nnph5nXvBlCgGzZvoSbqasIpDQvml8ybT/WbbjUNhDWUsTY1a7K0l20Mwml976H51HzCqGYF1oj5FqI4BuVi7iLCYp+URtnZNJtCO0DdgdjhQRvbN+6RzwC11lxDHk3EasM1BtOpAq0CK+dO62bDOt3+EWFjyEOb2q9XHqVDPdc+tQYhc6T1KQHWwAD+8cfqixjWIsyA6DUmDVU2QuqM78YoFHeIxQ8WqKJ+7vryBLgagOZa6Tc2QHH/XOi32n0T4dwe0vXyh+mXeK03KkGFFHhp5SB52HPkNOUimTcG6rHRbTqXNyiSxc6Q/XwTe8kuwm37O5Ms4B/XoWPZCAi/Z539aBelk5gDnheJ0c8twN+i5iCBPk+B5fJnYTjDWnlojjbZXFDb46HuiFxazvRSyi1PREuFPfrM4ld9w3sgng2vH5JDizPzq2y2NTaEou7osXOOlL+nDIQjgy/qzWHOppsfx6VO8PDQrKoSal26WnZS9Racx0hWRLFqepfXJl9AxFiOj4PZFgRDPcemTmXU1owXS7bYaBTYv/u5J3TzY9tZOTtPJB4+8HxPrQtYVttSl2R/iizNfe8K8BSf18IxSSOy53qX2CRu1ebeUD3K50qHUTmoKSdixwUCf0ak1BaSqnsbUpYXNvr97XOzAToSTigraYiBiHO83VPlzTvuKSjoQePaSL+AvZmzVykeEzJQ+/R3UuaW9g8Yfk7oDU7ruda9nHS+pxIegQRrNIwyVI60QJQ2vaEEG42dVJta6A5TI0rTtvuBLWla0QVfwYkKxM9nalYGDHRe5dZVeAMRVZNf/byztPpShdqzzkMOSwfuL3tIgQ7Okcwla6E+meIJvssidbOecb/97CUzQEVXpIYDuUODgypspocYsGyLDjGtHvr/DMf06BTGDb0yqydmm1Sjla6BLML4R3XvLBnd9uPzEG8lWAF9Ud6XR925CLu4PeKJEI+CI+6FkkbJvBl9HZrxsyUuKYpemL8gy1fAIxkAJ1ySCP5BrgvF7qmR3TAGkKaJrXizQ3eIhO+OQlGpi9GRWTXzxiH7kEAgL0pZWoKOsmcT9SKBPmClIDDpgFFQjPTb/DHHw4FEGIJnmV7s1O6EH2rUO2YLc7ughGruYGa3zBDyAUE1qxcMZqr7jIIyX0c3KOHrEjqRVgz7C8QkXXZgmWy0mBI9ckPbUxRPeSvaOd5WKSpuRKCRQqQE8PJ871dcegBC50ZBgVpwfACF2nCqhExrhmsp0rMsjhsMiCBV0CrNJHARxk1Dpg0WFzjqOss0XPWdCudZtaZNnRPHpDcRlrD1EvTlYoAFGur6ek+7C8Hu5D8UEW9ZEtRztFKi3q12Xz7Epz3pHx8Y+QfNTn1QF5MxtiDomElCN5VJjv+CuGAe74IsOLF6XVjdgU7/ljy9Ze0ohXadCb5pA9R+phg+XRN4aEAjG+Jss3XIsNuOEQbnTz9AB/Y2w7HTcbWxgtox0NYjQU9Air6XLrP8AWFR1/cbcCKOu4epbgFLVVlPp/Inq+TN6+yf3PE0jlzjmyPMMwUjluIwgpsU+XkeWapUzRRucTPrW01ppcFY+JQDdNNSwAAcD3qcY+jskCVo6x7fVgmgT5z14clshcElH6RZ7R9mHPT3YKg4s2x41a1oq3jnkxhnNCI3TASJirEcZaDAClNqVgkskhf2WQRBG9JktxKDSqi/S06Uf/SjSem+HSeP3gZ9kGXlwJ/4GiEFIVbFzyWycT+MMkFGbkSm16un5ZyPYfosKSzV2BCoOqXRAFrx/+lSUtVHJVFL2+fJMDRbdxFmO21JyQzVr/4tGzbTUTgDNSNv0Xv6h8CdaoR1eFT5lS74nGGN8fGiM4pt0mgAsaKIf9Gfm4DlGhGI9CGchgKgeNCsIpYoYUCxE/GiE78QZ8RgEwbAPWog1SqJoqdNkVH4vlZMAfEiNkED7bilJqjuuRNQaJrQ4MdxuLia/rR/tvZ1pvXumYRFQoHV1vbhnqs7PLIb72isnOwfnpJVfdfdPyiiu3o6Fr+csFHcxKLXTK6KBUQKw6MI+DEFIW09xUqYfEPQlm6hHJ+8Xqeir2oc9zkyx89CyzzROXOttIy7N6kBOMbLJtjH3iV+qm/3zXHg/cBFk42D8K2Po3IOsmJnoqZnMK+pchaIrinL5mgX8bAPuPw1e/45MD2JUQ7hRZmXglBIRJ9POYLiaMjhgqNpfhCH+L5G1fnicGSQG9WAMEUvljsBhgmXQTkQOiG67/PPNjJUmLeNnzZyOnIuSQ6D2eY1nQ1nj1UFbQTJGzzr6Zcqqv2Q2Cy+I2y56qfXo8RnAooitLLNudSt+vE38vvpTaA6jp4NzFA7MeiQsvUgEGPgG6I3OiUbrDig4vyY3PYsOc5O7Ws1Ei/HUKdBwCCt98F/GpJrIExqhHME8xoS96VFwfcqM7blreuKCSv8y5WAhqwd3awvDJi8bDqRk2ruF2Va0xjH2WJVBvU6NckJ0TAZkmXU8BoXjKK69JfpHKaFJg6Xwp6rysi3vkkkWZ8jircQQd+Lyt++pw0/y5XCkL0L4ZFb1Pm3FLVLfqFCetaeZZutwnSMcfnsZyW30iyFg1piYtlPBgHktmhud8L/tiEbefhskJO7ENrpdBXcpyyleyfQl7QYj68azxCYu7tsm7U5CMv/r9RnlUoz9Tb62ck6yaeeJlu5HPqGl+Q1PspDqbG5nAIskBr/CSokslZL2tC393JrRaueiK9J5sChqvOd0HHhU7o8ZLoOqGZSpEv6jTubxizgzMxv6dqaF7ruzMc8/321mcIFVMky2v2lcGfOE7mKl42s2TngyYFET1ixmLyuJa5aoveMKRb/tWUNuvz7EJJah/5jVqzF4KCVDqpAavoAZ+FqqUA0Ath3gmI8wJH1N7TEhmcTpZdTQDyZgjYGCmTEQZe+1TLEI3ct+QfRHOXzsMQnPP+/+BGYqwjMXfIrxsayFECY2BJylgv84M/jy7lK1is/j9Q4czd6y9CC9BUXgHkyA7WMja1Cx5Pl9KPNj+KRTNaLjcRX+HtNUeoKwAJgUCAAAA==) center / 100% 100% no-repeat;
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
.nature-error:not(:empty) + .nature-direct,
.coast-stack:has(.coast-frame:is([data-stream="stills"],[data-stream="stalled"])) .nature-direct {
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
    // Keep the full-height print independent of the film's decoder and clock.
    const source = document.createElement('source');
    source.type = 'image/avif';
    source.srcset = (small ? economy : hd).getAttribute('src');
    const frame = slot.closest('.coast-frame');
    const practice = document.documentElement.classList.contains('opening-practice');
    image.decoding = 'async';
    let generation = 0, timer, printed = false, failed = false, retried = false;
    function prioritize() {
      // Share the exact warmed request. Otherwise leave the opening audio
      // and film first in line on limited connections.
      const still = frame.dataset.video === 'off';
      image.fetchPriority = practice || (!hint && limited && !still) ? 'low' : 'high';
      if (still) { resume(); retry(); }
    }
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
      frame.removeEventListener('naturevideochange', prioritize);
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
        [audio,'pause'],[frame,'naturevideochange']];
      function ready() {
        return window.navigator?.onLine !== false && !limitedLink() &&
          (kbps || net?.downlink * 1000) >= 3000 && !document.hidden &&
          !document.getElementById('view-journey')?.hidden && !frame.classList.contains('filming') &&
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
      if (held || printed) return;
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
      if (held || printed || failed) return;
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
    // Only yield a transfer that has barely begun and has no header yet.
    // A play, pause or failed startup cannot leave the preview stranded.
    let held = false;
    function resume() {
      if (!held) return;
      held = false;
      image.before(source);
      image.src = fallback;
      watch();
    }
    if (small && limited && !offline && !practice && !hint) {
      const began = performance.now();
      slot.closest('.coast-hero').addEventListener('play', event => {
        const song = event.target;
        if (song.id !== 'site-song' || song.readyState >= 2 || frame.dataset.video === 'off' ||
            printed || failed || image.naturalWidth || !source.parentElement ||
            performance.now() - began > 350) return;
        held = true;
        image.removeAttribute('src');
        source.remove();
        // Never let a hidden poster consume the movie's last second
        // of runway. A failed movie cannot block the artwork. Check
        // early on interruption, pause, or a switch to audio-only.
        function reserve() {
          if (!held) return;
          const film=frame.querySelector?.('.coast-film');
          if (film && !film.paused && !film.seeking && !song.paused &&
              frame.classList.contains('filming') && performance.now()-began<18000) {
            for (let i=0;i<film.buffered.length;i++) {
              if (film.buffered.start(i)<=film.currentTime+.07 &&
                  film.buffered.end(i)>film.currentTime && film.buffered.end(i)-film.currentTime<3.5)
                return after(400,reserve);
            }
          }
          resume();
        }
        song.addEventListener('playing', () => {
          if (held && !frame.querySelector?.('.coast-film')) resume();
        }, {once:true});
        song.addEventListener('pause', resume, {once:true});
        after(1800, reserve);
      }, {capture:true, once:true});
    }
    prioritize();
    frame.addEventListener('naturevideochange', prioritize);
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
      // A native MP3 request can keep downloading all 4.4 MB alongside
      // the first video key. Pace both CBR recordings on measured links
      // where that burst would delay motion. Fast cached starts stay native.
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
          localSong='music-video/stream/true-nature-6e3253c8bd87.mp4';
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
      function loadingFilm() {
        const frame = document.querySelector?.('.coast-frame');
        if (frame?.dataset?.stream === 'buffering' && frame.dataset.video !== 'off') return frame;
      }
      // Count network time toward the opening wait. A missing, hidden
      // or disabled film never delays the song.
      async function alignOpening(signal) {
        const remaining = 1500 - (performance.now() - requestedAt);
        const frame = loadingFilm();
        if (!frame || frame.dataset.buffered === 'ready' || document.hidden ||
            remaining <= 0 || !window.MutationObserver) return;
        await new Promise(resolve => {
          const observer = new window.MutationObserver(() => {
            if (!loadingFilm() || frame.dataset.buffered === 'ready') release();
          });
          const timer = setTimeout(release, remaining);
          function release() {
            observer.disconnect();
            clearTimeout(timer);
            signal.removeEventListener('abort', release);
            document.removeEventListener('visibilitychange', release);
            resolve();
          }
          signal.addEventListener('abort', release);
          document.addEventListener('visibilitychange', release);
          observer.observe(frame, {attributes:true, attributeFilter:['data-stream','data-buffered','data-video']});
        });
      }
      // Limit the audio lead on a weak link. Native preload can otherwise
      // race the entire track against the first seconds of the picture.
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
            // The opening MP3 already holds 4.86 seconds. Give the next
            // video key a head start while more than three seconds remain.
            const opening = !target && task.offset === wire.first && !retries && loadingFilm();
            // Once the film has a running start, build a larger reserve for
            // brief mobile outages. Ramp up over two ranges so a new seek
            // or the first HD keyframe still gets a clear network slot.
            const running = Math.max(0, audio.currentTime - task.target);
            const reserve = 4.5 + Math.min(6,Math.max(0,running-6)*.5);
            const lead = isOffline() ? .25 : document.hidden ? 20 : opening ? 3 : reserve;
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
                if (wanted && !media && !start && !written) await alignOpening(signal);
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

  function mountFilm() {
    // One silent 1080-line timeline. The audio element is the only clock.
    // A paced audio start can share a short, bounded warm-up on thin links.
    const home = document.getElementById('view-journey');
    const frame = document.querySelector('.coast-frame');
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const net = navigator.connection;
    // Respect Data Saver. A browser's old cellular speed estimate can stick
    // after switching to fast Wi-Fi. Measure the actual transfers instead.
    let limited=Boolean(net?.saveData);
    // Keep the playlist, decoder header and every frame on the same film revision.
    const filmRoot = 'music-video/assets/film/6e3253c8bd87/';
    if(frame.dataset)frame.dataset.frames=filmRoot+'frames/';
    const fps=30, duration=8300/fps, end=46;
    const part = t => t < 2 ? 0 : Math.min(end, 1 + Math.floor((t-2)/6));
    const start = i => i === 0 ? 0 : 2 + (i-1)*6;
    const filename = i => String(i).padStart(2,'0') + '.m4s';
    let audio, film, track, visible=true, away=false, engaged=false;
    let enabled=!motion?.matches, chosen=false;
    // All variants display the same 121:45 frame with 1080 rows. The
    // anamorphic encode fits chips limited to 1920 coded samples per line.
    const codec = {small:'video/mp4; codecs="avc1.640028"',wide:'video/mp4; codecs="avc1.640032"'};
    codec.lean=codec.flow=codec.small;
    const light = size => size==='lean' || size==='flow';
    const supported = type => {
      try { return !!window.MediaSource?.isTypeSupported?.(type); }
      catch { return false; }
    };
    const wideSupported = !window.MediaSource || supported(codec.wide);
    let weakDecoder=false, halfRate=false, rateTrial=false, deviceLimit=false;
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
        if (compact.supported && !compact.smooth && (!wide.supported || !wide.smooth)) {
          halfRate=deviceLimit=true;
          weakDecoder=true;
          refreshBudget();
        } else if (compact.supported && (!wide.supported || (!wide.smooth && compact.smooth) ||
            (compact.smooth && !wide.powerEfficient && compact.powerEfficient))) {
          weakDecoder=true;
          refreshBudget();
        }
      } catch {}
    }
    // Keep the zero-origin decoder headers in the page. No extra
    // round trip on Play, a seek, or a change of resolution.
    const headers = {"small":"AAAAHGZ0eXBpc281AAACAGlzbzVpc282bXA0MQAAAzptb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACPXRyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAALWAAABDgAAAAAADBlZHRzAAAAKGVsc3QAAAAAAAAAAgAAAAD/////AAEAAAAAAAAAAAQAAAEAAAAAAaltZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAADwAAAAAAFXEAAAAAAAtaGRscgAAAAAAAAAAdmlkZQAAAAAAAAAAAAAAAFZpZGVvSGFuZGxlcgAAAAFUbWluZgAAABR2bWhkAAAAAQAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABFHN0YmwAAADIc3RzZAAAAAAAAAABAAAAuGF2YzEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAHgAQ4AEgAAABIAAAAAAAAAAEVTGF2YzYxLjE5LjEwMSBsaWJ4MjY0AAAAAAAAAAAAAAAY//8AAAA+YXZjQwFkACj/4QAiZ2QAKKzZQHgCJ+X/wB5AFBqBAQCgAAADACAAAAeB4wYywAEABWjr7LIs/fj4AAAAABBwYXNwAAAAeQAAAFAAAAAUYnRydAAH0fQAMNQAACky4AAAABBzdHRzAAAAAAAAAAAAAAAQc3RzYwAAAAAAAAAAAAAAFHN0c3oAAAAAAAAAAAAAAAAAAAAQc3RjbwAAAAAAAAAAAAAAKG12ZXgAAAAgdHJleAAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAGF1ZHRhAAAAWW1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAALGlsc3QAAAAkqXRvbwAAABxkYXRhAAAAAQAAAABMYXZmNjEuNy4xMDM=","wide":"AAAAHGZ0eXBpc281AAACAGlzbzVpc282bXA0MQAAAzZtb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACOXRyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAALWAAABDgAAAAAADBlZHRzAAAAKGVsc3QAAAAAAAAAAgAAAAD/////AAEAAAAAAAAAAAQAAAEAAAAAAaVtZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAADwAAAAAAFXEAAAAAAAtaGRscgAAAAAAAAAAdmlkZQAAAAAAAAAAAAAAAFZpZGVvSGFuZGxlcgAAAAFQbWluZgAAABR2bWhkAAAAAQAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABEHN0YmwAAADEc3RzZAAAAAAAAAABAAAAtGF2YzEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAALWAQ4AEgAAABIAAAAAAAAAAEVTGF2YzYxLjE5LjEwMSBsaWJ4MjY0AAAAAAAAAAAAAAAY//8AAAA6YXZjQwFkADL/4QAeZ2QAMqzZQC2AieWXAWoEBAKAAAADAIAAAB4HjBjLAQAFaOvssiz9+PgAAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0ABDI4ABktUAAT1iAAAAAEHN0dHMAAAAAAAAAAAAAABBzdHNjAAAAAAAAAAAAAAAUc3RzegAAAAAAAAAAAAAAAAAAABBzdGNvAAAAAAAAAAAAAAAobXZleAAAACB0cmV4AAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAYXVkdGEAAABZbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAsaWxzdAAAACSpdG9vAAAAHGRhdGEAAAABAAAAAExhdmY2MS43LjEwMw==","flow":"AAAAHGZ0eXBpc281AAACAGlzbzVpc282bXA0MQAAAzhtb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACO3RyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAALWAAABDgAAAAAADBlZHRzAAAAKGVsc3QAAAAAAAAAAgAAAAD/////AAEAAAAAAAAAAAQAAAEAAAAAAadtZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAADwAAAAAAFXEAAAAAAAtaGRscgAAAAAAAAAAdmlkZQAAAAAAAAAAAAAAAFZpZGVvSGFuZGxlcgAAAAFSbWluZgAAABR2bWhkAAAAAQAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABEnN0YmwAAADGc3RzZAAAAAAAAAABAAAAtmF2YzEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAHgAQ4AEgAAABIAAAAAAAAAAEVTGF2YzYxLjE5LjEwMSBsaWJ4MjY0AAAAAAAAAAAAAAAY//8AAAA8YXZjQwFkACj/4QAhZ2QAKKzTAeAIn5f/AHkAUGoEBAKAAAADAIAAAA8HjBicAQAEaOrvLP34+AAAAAAQcGFzcAAAAHkAAABQAAAAFGJ0cnQAAmJaAA9CQAANu6AAAAAQc3R0cwAAAAAAAAAAAAAAEHN0c2MAAAAAAAAAAAAAABRzdHN6AAAAAAAAAAAAAAAAAAAAEHN0Y28AAAAAAAAAAAAAAChtdmV4AAAAIHRyZXgAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAABhdWR0YQAAAFltZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAACxpbHN0AAAAJKl0b28AAAAcZGF0YQAAAAEAAAAATGF2ZjYxLjcuMTAz","lean":"AAAAHGZ0eXBpc281AAACAGlzbzVpc282bXA0MQAAAzhtb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACO3RyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAALWAAABDgAAAAAADBlZHRzAAAAKGVsc3QAAAAAAAAAAgAAAAD/////AAEAAAAAAAAAAAQAAAEAAAAAAadtZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAADwAAAAAAFXEAAAAAAAtaGRscgAAAAAAAAAAdmlkZQAAAAAAAAAAAAAAAFZpZGVvSGFuZGxlcgAAAAFSbWluZgAAABR2bWhkAAAAAQAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABEnN0YmwAAADGc3RzZAAAAAAAAAABAAAAtmF2YzEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAHgAQ4AEgAAABIAAAAAAAAAAEVTGF2YzYxLjE5LjEwMSBsaWJ4MjY0AAAAAAAAAAAAAAAY//8AAAA8YXZjQwFkACj/4QAhZ2QAKKzTAeAIn5f/AHkAUGoEBAKAAAADAIAAAA8HjBicAQAEaOrvLP34+AAAAAAQcGFzcAAAAHkAAABQAAAAFGJ0cnQAAMqjAATWSAAEk+AAAAAQc3R0cwAAAAAAAAAAAAAAEHN0c2MAAAAAAAAAAAAAABRzdHN6AAAAAAAAAAAAAAAAAAAAEHN0Y28AAAAAAAAAAAAAAChtdmV4AAAAIHRyZXgAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAABhdWR0YQAAAFltZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAACxpbHN0AAAAJKl0b28AAAAcZGF0YQAAAAEAAAAATGF2ZjYxLjcuMTAz"};
    const seekOffsets = {"lean":[[],[77677,168685],[87115,176977],[77931,149659],[74334,145554],[78523,161705],[84478,163202],[78048,149671],[83972,162233],[77538,144390],[81443,162296],[75405,150533],[79269,158039],[78029,156308],[75383,159169],[77368,153274],[84658,160080],[80246,165535],[77504,153764],[80545,165029],[76273,157421],[78559,156942],[83614,163718],[73002,145657],[77891,156923],[38024,95765],[84847,156825],[81614,162959],[81188,160025],[76669,159885],[73288,151330],[80546,163426],[76064,143451],[63113,129331],[80538,162386],[78130,151266],[84190,167803],[73357,152368],[78952,164010],[76698,156233],[78967,158769],[70890,148026],[74181,150078],[83435,162469],[77573,152699],[83912,158842],[78361,153282]],"flow":[[],[243297,510653],[249483,511124],[221906,442598],[221630,467247],[227723,443873],[227552,445121],[245466,497995],[248212,458112],[210956,396334],[238283,494229],[234125,457023],[232622,459748],[222366,447545],[216949,464746],[224516,446460],[253752,488180],[235189,490940],[247897,490951],[251407,499900],[221547,457992],[241586,484211],[249399,496432],[242663,466605],[219225,448340],[103314,266054],[285056,518248],[241476,482369],[246361,489241],[235793,489451],[227418,463584],[230055,457324],[210171,401289],[209634,455088],[227236,448430],[225066,435744],[236797,471502],[218791,445904],[236359,496053],[228755,462970],[246563,479968],[202425,424141],[215276,436471],[255470,493094],[221966,447473],[249121,491300],[240891,462780]],"small":[[],[797074,1575156],[710943,1435400],[616782,1189688],[633457,1470558],[760602,1331848],[632564,1227814],[671474,1404024],[800951,1412172],[624705,1194207],[700260,1417841],[699928,1370510],[690363,1345532],[648391,1319319],[600555,1285025],[630291,1225494],[760239,1437560],[696567,1437763],[805183,1539383],[739892,1452354],[613570,1265816],[719746,1416207],[709699,1427438],[848330,1598845],[625056,1317355],[354704,907165],[830458,1574027],[678380,1334790],[671874,1368109],[727907,1501976],[673518,1362789],[673370,1344852],[602536,1184670],[738454,1568614],[612239,1222038],[649600,1273093],[742111,1409873],[597952,1237421],[681230,1439194],[676284,1357625],[754289,1453456],[607850,1280905],[613743,1266416],[745431,1454104],[660494,1308146],[704883,1473400],[732879,1343344]],"wide":[[],[1535987,3082487],[1319322,2649882],[1182274,2258698],[1190430,2806515],[1559927,2658543],[1224796,2379300],[1257096,2620912],[1619680,2799509],[1199290,2286929],[1338654,2716986],[1370255,2676083],[1348953,2626313],[1249224,2492605],[1131198,2380436],[1201300,2288072],[1455197,2739768],[1331191,2736862],[1581753,2983146],[1482532,2905981],[1107945,2291204],[1367061,2669666],[1417853,2807047],[1699358,3211681],[1189408,2449674],[698954,1762141],[1625201,3068275],[1324817,2605936],[1291665,2606923],[1341480,2803006],[1312630,2636070],[1346394,2694630],[1154690,2262213],[1451079,3055800],[1211627,2386401],[1261420,2519071],[1444358,2748334],[1124330,2326548],[1265371,2679767],[1327963,2605374],[1437228,2819752],[1193516,2474692],[1159077,2384658],[1420864,2794749],[1240634,2455523],[1363609,2868519],[1474857,2644545]]};
    const initBytes = size => Uint8Array.from(atob(headers[size]), ch=>ch.charCodeAt(0));
    let align=true, lastJump=-Infinity, lastTrim=0, running=null, stopped=false;
    let reconnectAt=0, restarts=0, offline=false;
    // Same timestamps, native H.264 decoding. This path needs neither HLS
    // support nor access to fragment URLs or MediaSource blob URLs.
    const directURL='music-video/stream/true-nature-6e3253c8bd87.mp4';
    let directRetry=0, retryMotionAt=0;
    const canDirect=()=>film?.canPlayType?.('video/mp4; codecs="avc1.640028"') ||
      film?.canPlayType?.('video/mp4');
    function direct(s) {
      if (!s || track!==s || s.direct || !canDirect() || performance.now()<directRetry) return false;
      dispose();
      sleep(true);
      const fresh=track={native:true,direct:true,size:'mp4',changedAt:performance.now()};
      small=true;
      if (frame.dataset) frame.dataset.stream='buffering';
      film.preload='auto';
      film.src=directURL;
      if (animate() && fresh===track) run();
      return true;
    }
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
          track.size!==job.size) return;
      // A decoder can report a later group as seeked. Wait for the song
      // clock to confirm that offset before changing the decoder again.
      const error=film.currentTime-job.target;
      track.wrongKey=error>.4;
      if (Math.abs(error)>.05) return;
      const spent=position()-job.start;
      if(spent<0 || spent>.55 || job.distance<.18) return;
      const cost=Math.min(.20,spent/(job.distance+.25));
      const previous=decoding.get(job.size);
      decoding.set(job.size,previous==null?cost:.58*previous+.42*cost);
      trimRate(spent-(job.target-job.start));
    }
    function trimRate(drift) {
      // Some decoders flush frames on every rate change. Once confirmed
      // by persistent drift, keep this track on the recording's speed.
      if (track?.fixedSpeed) return;
      const speed=audio.playbackRate || 1;
      const limit=Math.abs(drift) > .115 ? .14 : .08;
      const rate=speed+(Math.abs(drift)<.025?0:Math.max(-limit,Math.min(limit,drift*1.17)));
      if(Math.abs(rate-film.playbackRate)>.007)film.playbackRate=rate;
    }
    const allowed = () => enabled;
    const inView = () => visible && !away && !document.hidden && !home.hidden &&
      !document.documentElement.classList.contains('opening-practice');
    const show = () => allowed() && inView() && !stopped;
    const animate = () => !audio.paused && !audio.seeking && !audio.ended && !blocked && audio.readyState >= 2;
    const position = () => Math.max(0,Math.min(duration-1/fps, audio.currentTime || 0));
    function contains(ranges,t) {
      // Some MSE demuxers expose the B-frame composition lead, even
      // with the movie edit list. Accept it only at a closed two-second
      // boundary. Otherwise a paused opener can refetch itself forever.
      const edge=2*Math.floor(t/2);
      for (let i=0; i<ranges.length; i++) {
        const from=ranges.start(i);
        if (ranges.end(i)>t && (from<=t+.002 || Math.abs(from-edge-2/fps)<.002)) return true;
      }
      return false;
    }
    function sleep(reset=false) {
      sample=null;
      if (track) {
        track.quality=null;
        track.holdSince=0;
        track.frozenAt=null;
        track.skew=null;
        track.wrongKey=false;
        track.clean=null;
      }
      if (film && !film.paused) film.pause();
      if (reset) frame.classList.remove('filming','first-swell','resume-cut');
      else frame.classList.remove('first-swell');
      align=true;
    }
    function stopRequests(s) {
      if (frame.dataset) {
        delete frame.dataset.stream;
        delete frame.dataset.buffered;
      }
      if (!s || s.native) return;
      clearTimeout(s.timer);
      s.timer=0;
      s.next?.controller.abort();
      s.next=null;
      if (s.pending) interrupt(s);
    }
    function dispose() {
      running=null;
      stopRequests(track);
      if (track?.url) URL.revokeObjectURL(track.url);
      track=null;
    }
    function fallback(s) {
      if (s !== track) return;
      // A broken native playlist, disabled blob URLs or repeated MSE
      // failures must not leave the song permanently in the print viewer.
      if (s.direct) directRetry=performance.now()+30000;
      else if ((restarts>=1 || (small && !film.canPlayType('application/vnd.apple.mpegurl'))) && direct(s)) return;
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
      small=size!=='wide';
      s.size=size;
      s.switched=true;
      s.initialised=false;
      s.fast=0;
      s.slow=0;
      s.quality=null;
      s.dropWindows=0;
      s.clean=null;
      s.changedAt=performance.now();
      fill(s);
      return true;
    }
    // Each part starts on a keyframe with its original presentation time.
    async function readPart(s, file, controller, offset=0, last=null) {
      if (!['lean','flow','small','wide'].includes(s.size) || !/^\d{2}\.m4s$/.test(file)) throw Error('Invalid film asset');
      const urgent=engaged && (light(s.size) || (animate() && !limited)) &&
        start(parseInt(file,10))<=position()+2;
      // Keep the new first three lean groups and their byte offsets together,
      // even if a returning tablet has the previous encoding in its cache.
      const revision=s.size==='lean' && file<='02.m4s' ? '?v=3' : '';
      const response = await fetch(filmRoot + s.size + '/' + file + revision, {
        signal:controller.signal, credentials:'same-origin', mode:'same-origin',
        headers:offset || last!=null ? {Range:'bytes='+offset+'-'+(last??'')} : undefined,
        cache:s.errors?'reload':'force-cache', priority:urgent?'auto':'low', redirect:'error'
      });
      // Some CDNs ignore Range and return the complete group. It is also
      // decodable. Reject a mismatched or truncated partial response.
      if (response.status===206) {
        const range=response.headers?.get('Content-Range')?.match(/^bytes (\d+)-(\d+)\/(\d+)$/);
        if ((!offset && last==null) || !range || +range[1]!==offset ||
            +range[2]!== (last??(+range[3]-1)) || +range[2]>=+range[3] ||
            Number(response.headers.get('Content-Length')||(+range[2]+1-offset))!==+range[2]+1-offset) {
          s.noRange=true;
          throw Error('Incomplete film range');
        }
      } else if (!response.ok) {
        if (offset) s.noRange=true;
        throw Error('Incomplete film transfer');
      }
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
    // Resource Timing reports the share received by a single request.
    // Count concurrent page, artwork and audio bytes once, prorated to the
    // same interval. A cold document can otherwise halve the estimate and
    // keep the first eight seconds on a visibly over-compressed rendition.
    function capacity(sample, minimum=0) {
      const a=sample.responseStart, b=sample.responseEnd;
      let bytes=sample.encodedBodySize;
      const page=performance.getEntriesByType?.('navigation')?.[0];
      const reads=performance.getEntriesByType?.('resource') || [];
      for (const row of page ? [page,...reads] : reads) {
        if (row===sample || row.name===sample.name || !row.encodedBodySize ||
            !(row.transferSize>300) || row.responseEnd<=a || row.responseStart>=b ||
            row.responseEnd<=row.responseStart) continue;
        if (row!==page && !/\/(?:music-video\/(?:player\.js|assets\/(?:coast-|true-nature))|assets\/parchment-texture)/.test(row.name)) continue;
        const overlap=Math.min(b,row.responseEnd)-Math.max(a,row.responseStart);
        bytes+=row.encodedBodySize*overlap/(row.responseEnd-row.responseStart);
      }
      // Short cached or coalesced responses cannot certify unlimited speed.
      return Math.min(2*sample.encodedBodySize,bytes)/Math.max(minimum,b-a);
    }
    // Use the wire interval, not decoder time or a stale network hint.
    // An HTTP cache hit/revalidation has no evidence about the current link.
    function transferRate(s,i,began,now,total) {
      const suffix='/'+filmRoot+s.size+'/'+filename(i);
      const rows=performance.getEntriesByType?.('resource') || [];
      for (let k=rows.length-1;k>=0;k--) {
        const row=rows[k];
        if (!row.name.split('?')[0].endsWith(suffix) || row.responseEnd<began) continue;
        if (!(row.transferSize>300) || row.encodedBodySize!==total) return 0;
        const elapsed=row.responseEnd-row.responseStart;
        if (elapsed>0) return capacity(row,Math.max((row.responseEnd-began)*.40,12));
        break;
      }
      return now-began>=30 ? total/(now-began) : 0;
    }
    // A weak opener, a queue already in flight or an earlier downgrade can
    // outlive a Wi-Fi handover. Recheck every completed network group, even
    // after scrubbing. A real capacity increase may skip intermediate tiers.
    function upgrade(s,i,now,total,rate) {
      if (!rate || s.size==='wide' || s.next || limited || s.lowMemory ||
          s.retarget || total<40000 || restarts || s.errors || !contains(s.buffer.buffered,position()+1))
        return false;
      const opening=!s.switched && i<=2 && position()<8;
      const buffered=i>0 && contains(s.buffer.buffered,position()+4);
      if (!opening && (!buffered || !animate() || total<85000 ||
          (s.switched && now-s.changedAt<6000))) return false;
      const size=rate>=(buffered?850:940) && !halfRate && preferWide() ? 'wide' :
        rate>=(buffered?423:460) && !halfRate && light(s.size) ? 'small' :
        rate>=(buffered?153:182) && s.size==='lean' ? 'flow' : null;
      return size && selectSize(s,size);
    }
    // Overlap at most one request on high-latency links. Two sequential
    // round trips can outlast the two-second opening and starve the next cut.
    // Always append in order, even if the second response wins the race.
    function queueNext(s) {
      const i=s.loading+1;
      // A quick opener can finish before the next round trip matters.
      // Let it pick the next rendition instead of queuing six seconds
      // at the old bitrate. Keep the overlap on latency-bound links.
      if (i===1 && !s.switched && s.size!=='wide' && !limited &&
          performance.now()-s.requestAt<315) return;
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
        // Let the independently timed images take over on a failure,
        // never compete for a third share of a working narrow connection.
        if (frame.dataset && !s.errors) frame.dataset.stream='buffering';
        const queued=s.next?.i===i ? s.next : null;
        const began=s.requestAt=s.headerWait=queued?.began ?? performance.now();
        s.progressAt=began;
        refresh();
        // A jump to the last seconds of a six-second transfer need only
        // fetch the keyframe immediately preceding the requested lyric.
        // Full plays and sequential prefetches always use the normal URL.
        const t=Math.max(position(),s.joinTime||0), key=Math.floor((t-start(i))/2);
        const offset=!queued && !s.errors && !s.noRange && i===part(t) && key>0 &&
          !contains(b.buffered,t) ? seekOffsets[s.size]?.[i]?.[key-1] : 0;
        s.loadingFrom=start(i)+(offset?key*2:0);
        const request=queued ? queued.response : readPart(s,filename(i),controller,offset||0);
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
        let block=new Uint8Array(light(s.size)?65536:262144);
        let n=0, total=0, firstBytes=0, sampleTime;
        if (header) { block.set(header);n=header.byteLength; }
        for (;;) {
          const {value,done}=reader ? await reader.read() :
            {value:new Uint8Array(await response.arrayBuffer()),done:true};
          if (!current()) return;
          refresh();
          if (value?.length) {
            s.progressAt=performance.now();
            total+=value.length;
            if (!firstBytes) {
              firstBytes=total;
              sampleTime=performance.now();
              if (frame.dataset && frame.dataset.stream!=='buffering') frame.dataset.stream='buffering';
            }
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
            const nearEnd=expected>0 && (remaining<(light(s.size)?24576:196608) || total>expected*.80);
            // Give startup contention a chance to clear. Later, switch if
            // the remaining transfer will overrun the current buffer.
            const runway=Math.max(0,start(i)-position());
            const late=!expected || remaining/bytesPerMs>Math.max(0,runway-.75)*1000;
            // Never restart a healthy lean transfer just because a group
            // boundary passed. The new frames are useful as they arrive.
            // A higher rate can be exchanged in place before the first
            // key arrives, avoiding six seconds of unplayable backlog.
            const clock=position();
            const expired=!initial && bytesPerMs<160 && s.partial.has(i) && animate() &&
              !playingSeek && part(clock)===i && clock>s.loadingFrom+.4 && !contains(b.buffered,clock);
            // A fragment can start quickly, then slow down after its first
            // frames have already reached the decoder. Replace that partial
            // group while it is still ahead, before playback reaches the gap.
            const replaceAhead=runway>1.5 && s.partial.has(i) && animate() && elapsed>1200 &&
              bytesPerMs<(s.size==='wide'?470:s.size==='small'?244:94);
            if (s.size!=='lean' && !nearEnd && !b.updating &&
                elapsed>(initial?290:770) && (initial || late) &&
                (replaceAhead || expired || !contains(b.buffered,s.loadingFrom+.1))) {
              const openingBytes=333596;
              const low=bytesPerMs<160, medium=bytesPerMs<345;
              const target=low?'lean':medium?'flow':'small';
              // Count the cost to finish the opener already in flight.
              // Sharing its first packets with a short MP3 range can make
              // a healthy link look too slow until that range completes.
              // A 140 kB intermediate opener can share the connection
              // with the first audio range and the unfinished cover. A
              // third of a 2 Mbps connection is enough during that burst.
              const shared=initial && s.size==='flow' && elapsed<680 && bytesPerMs>65;
              const affordable=shared || (initial && expected>0 && remaining/bytesPerMs<850);
              const downgrade=!affordable && (low || (s.size!=='flow' && (medium ||
                (s.size==='wide' && bytesPerMs<(initial?850:705)))));
              if (downgrade && target!==s.size) {
                const t=position();
                // Reuse the current shot if a key can still arrive in
                // time. Otherwise connect to the next independent group.
                const key=low?16384:medium?45056:openingBytes*.48;
                const eta=Math.max(0,sampleTime-began)+key/bytesPerMs;
                if (animate() && !playingSeek && i<end && part(t)===i &&
                    t>.35 && (t+eta/1000>start(i+1)-.45 ||
                      (low && i>0 && t>start(i)+1.5))) {
                  // A six-second response contains a fresh closed key every
                  // two seconds. Skip only the images that cannot arrive in time.
                  if (low && i>0 && !s.noRange) s.joinTime=Math.min(start(i+1),Math.ceil((t+1.12)/2)*2);
                  else s.joinAt=i+1;
                }
                if (selectSize(s,target)) return;
              }
            }
            if (!s.next && expected>0 && remaining>0 && start(i+1)<position()+5 &&
                remaining/bytesPerMs<Math.min(650,Math.max(120,sampleTime-began+25))) queueNext(s);
          }
          // During a shared audio/video start, the first 16 KiB of
          // the lean opener reveal whether we can release the song early.
          // Keep the full runway near the sustainable bitrate floor.
          if (!i && s.size==='lean' && !s.openingLead && total>=16384 && total>firstBytes) {
            const speed=(total-firstBytes)/Math.max(1,performance.now()-sampleTime);
            s.openingLead=speed>=29 ? .48 : speed>=27 ? .75 : 1.75;
          }
          const needsFrames=!contains(b.buffered,Math.min(position()+.75,duration-1/fps));
          // Avoid holding back a full quarter second of a slow 1080p
          // connection when the decoder is already waiting for samples.
          const target=light(s.size) ? (needsFrames?6144:32768) :
            needsFrames ? (s.size==='small'?32768:65536) : 196608;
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
        // The network hint can be stale or absent. If the lean transfer
        // itself took longer than playback and all its frames expired,
        // give future bytes to the upcoming cue instead of chasing time.
        if (s.size==='lean' && i>0 && animate() && !s.retarget && i<end &&
            position()>=start(i+1) && !contains(b.buffered,position())) {
          if (performance.now()-began>7200) s.misses=(s.misses||0)+1;
          if (s.misses>=2) {
            if (!offline && direct(s)) return;
            usePrints();return;
          }
          // A cold jump may cost a whole round trip before the first
          // packet arrives. Rejoin on the next key before giving up.
          s.joinTime=Math.min(276,Math.ceil((position()+.45)/2)*2);
        } else s.misses=0;
        // Let Chrome present a paused seek into the final fraction of
        // a second. Subsequent appends reopen this same MediaSource.
        if (i===end && s.source.readyState==='open' && !b.updating && contains(b.buffered,duration-1/fps)) {
          try { s.source.endOfStream(); } catch {}
        }
        const now=performance.now();
        const rate=s.size==='wide'?0:transferRate(s,i,began,now,total);
        if (upgrade(s,i,now,total,rate)) return;
        // After startup, require sustained throughput and a healthy buffer.
        if (s.size==='wide' && i===0 && now-began>1600 && !s.next && animate() &&
            !contains(b.buffered,position()+.1) && selectSize(s,'small')) return;
        if (light(s.size) && !s.next && animate() && i>0) {
          // Promote only with measured headroom. A fast cache read
          // must not persuade a weak link to download the entire wide cut.
          const floor=s.size==='lean'?149:410;
          s.fast=rate>floor ? s.fast+1 : 0;
          const promote=s.fast>=3 && !limited && now-s.changedAt>6500 && contains(b.buffered,position()+9);
          // A burst of CPU pressure must not lock a capable phone at
          // 15 fps for the whole song. With both bandwidth and a clean
          // decode window, try 30 fps once. Respect reported chip limits.
          if (s.size==='flow' && halfRate && !deviceLimit && !rateTrial &&
              film.getVideoPlaybackQuality && !film.seeking && film.readyState>=3) {
            const q=film.getVideoPlaybackQuality(), prev=s.clean;
            if (!prev || q.droppedVideoFrames-prev.dropped>2 || q.totalVideoFrames<prev.frames) {
              s.clean={at:now,frames:q.totalVideoFrames,dropped:q.droppedVideoFrames};
            } else if (promote && now-prev.at>=23000 && q.totalVideoFrames-prev.frames>=320) {
              rateTrial=true;
              halfRate=false;
            }
          }
          if (promote && (!halfRate || s.size==='lean') &&
              selectSize(s,s.size==='lean'?'flow':'small')) return;
          if (s.size==='flow' && rate && rate<128 && !contains(b.buffered,position()+5) &&
              selectSize(s,'lean')) return;
        } else if (s.size==='small' && preferWide() && !s.next && animate()) {
          s.fast=rate>846 ? s.fast+1 : 0;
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
        if (frame.dataset) delete frame.dataset.stream;
        s.next?.controller.abort();
        s.next=null;
        if (show() && s.errors>=4 && !offline && direct(s)) return;
        if (show() && s.size==='wide' && selectSize(s,'small')) return;
        if (show() && s.errors>=2 && s.size!=='lean' && selectSize(s,'lean')) return;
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
      // An updateend from the abandoned group can race the new audio
      // range. Let seeked choose its target before issuing any requests.
      if (audio.seeking && s.retarget) return;
      if (s !== track || !s.buffer || s.buffer.updating || s.pending || s.timer || offline || denied || !show()) return;
      const t=position(), b=s.buffer, current=part(t);
      if (current>=s.joinAt || !animate()) s.joinAt=0;
      if (audio.paused || t>=s.joinTime) s.joinTime=0;
      const target=Math.max(s.joinTime||0,t);
      let i=s.joinAt || part(target);
      const ahead = !engaged || !animate() ? 0 : s.lowMemory ? 5 : limited ? 9 : 15;
      const ranges=b.buffered;
      while (i<=end && !s.partial.has(i) && contains(ranges,i===part(target)?target:start(i)+.10)) i++;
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
      if (limited && s.size!=='lean' && selectSize(s,'lean')) return;
      if (halfRate && !light(s.size) && selectSize(s,'flow')) return;
      if (!preferWide() && s.size==='wide' && selectSize(s,'small')) return;
      if (s.next && s.next.i!==i) {s.next.controller.abort();s.next=null;}
      const controller=s.next?.controller || new AbortController();
      s.pending=controller;
      s.loading=i;
      appendPart(s,i,controller);
    }
    // A recent same-origin transfer is more useful than an old cellular
    // estimate. Short cache hits and time to first byte are not throughput.
    function firstSize() {
      const now=performance.now();
      let sample;
      for (const row of performance.getEntriesByType?.('resource') || []) {
        if (!row.transferSize || row.encodedBodySize<16384 || now-row.responseEnd>10000 ||
            row.responseStart>=row.responseEnd ||
            !/\/music-video\/(?:assets\/coast-[^/]+\.(?:webp|avif)|player\.js)(?:\?|$)/.test(row.name)) continue;
        if (!sample || row.encodedBodySize>sample.encodedBodySize) sample=row;
      }
      const rate=sample ? capacity(sample,12) :
        net?.downlink>0 ? net.downlink*125 : /(?:3g|2g)$/.test(net?.effectiveType) ? 110 : Infinity;
      // A saved mobile estimate can outlive the connection it describes.
      // Leave room for the song and a slow round trip at each boundary.
      if (limited || rate<(sample?158:183)) return 'lean';
      if (halfRate || rate<420) return 'flow';
      return rate<(sample?835:1000) || !preferWide() ? 'small' : 'wide';
    }
    function usePrints() {
      dispose();
      sleep(true);
      stopped=true;
      // Probe again on the song clock. Android can switch networks without
      // firing online or connection.change. A seek or Play retries sooner.
      retryMotionAt=performance.now()+12000;
      if (frame.dataset) frame.dataset.stream='stills';
    }
    function openStream(native=false) {
      const size=firstSize();
      small=size!=='wide';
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
      const s=track={size,initialised:false,errors:0,partial:new Set(),joinAt:0,
        changedAt:performance.now(),fast:0,slow:0,dropWindows:0,retarget:false};
      film.preload='auto';
      if (native || !supported(mime)) {
        if (!film.canPlayType('application/vnd.apple.mpegurl')) {
          if (!direct(s)) usePrints();
          return;
        }
        s.native=true;
        // A native stall can be caused by the link as well as the decoder.
        // Retry at the lowest 1080p rate even on phones already using a
        // 1920-wide rendition. A 2.7 Mbps retry can outspend a slow link.
        const recoverLean=limited || weakDecoder || restarts>0;
        film.src=filmRoot+(recoverLean?'lean/index.m3u8?v=2':'adaptive.m3u8');
        return;
      }
      let source;
      try { source=s.source=new MediaSource(); }
      catch { fallback(s);return; }
      source.addEventListener('sourceopen',()=>{
        if (s!==track) return;
        try {
          // The cover may have finished transferring during sourceopen.
          s.size=firstSize();small=s.size!=='wide';
          s.buffer=source.addSourceBuffer(s.size==='wide'?codec.wide:codec.small);
          source.duration=duration;
          s.buffer.addEventListener('updateend',()=>{
            if (s!==track) return;
            // The first audio bytes may deliberately wait for this
            // event. Test the buffer before consulting audio.readyState.
            if (frame.dataset && frame.dataset.buffered!=='ready' &&
                contains(s.buffer.buffered,Math.min(position()+(s.size==='lean' ? (s.openingLead||1.75) : .30),duration-1/fps)))
              frame.dataset.buffered='ready';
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
            if (frame.dataset) frame.dataset.stream='stills';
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
      if (stopped) {
        if (offline || !inView() || !animate() || performance.now()<retryMotionAt ||
            !(supported(codec.small) || canDirect() || film?.canPlayType('application/vnd.apple.mpegurl'))) {
          if (frame.dataset && frame.dataset.stream!=='stills') frame.dataset.stream='stills';
          return;
        }
        stopped=false;
        reconnectAt=0;
        align=true;
      }
      if (!show()) {suspend();return;}
      if (audio.seeking) {
        if (track) track.retarget=true;
        sleep();return;
      }
      if (audio.readyState<2 && !audio.paused) {
        // Start the first shot with the recording on native players too.
        if (!track && !offline && performance.now()>=reconnectAt &&
            (supported(codec.small) || !limited) && (!audio.currentTime || light(firstSize()))) openStream();
        if (film && !film.paused && film.readyState>=2) film.pause();
        return;
      }
      if (!track) {
        if (offline || performance.now()<reconnectAt) return;
        if (!audio.readyState) return;
        openStream();if(track?.native && animate()) run();return;
      }
      const t=position(), s=track;
      // A few decoders report an impossible timestamp after a distant
      // scrub. Rejoin immediately instead of waiting for a frozen clock.
      if (!s.direct && film.readyState && !film.seeking && film.currentTime>duration+.5 &&
          !offline && direct(s)) return;
      if (!s.native) {
        if (!s.buffer) {
          if (animate() && performance.now()-s.changedAt>1800) fallback(s);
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
        if (s.pending && !light(s.size) && s.loading===0 && s.headerWait!=null && s.next?.i===1 &&
            t>=2 && t<8 && animate()) interrupt(s);
        if (s.pending && (s.retarget || part(t)>s.loading+1) &&
            (s.loading!==part(t) || s.loadingFrom>t+.002 ||
              (s.retarget && !s.noRange && t-s.loadingFrom>=2)) &&
            !contains(s.buffer.buffered,t)) interrupt(s);
        if (s.retarget && playingSeek && !audio.paused && s.size==='lean' && t>1 &&
            !contains(s.buffer.buffered,t) && !s.pending && t<duration-2) {
          // At 500 kbps, fetching two seconds already partly elapsed can
          // leave the decoder chasing the clock for an entire verse. A
          // running jump joins the next key. Paused frame selection stays exact.
          s.joinTime=Math.min(276,Math.ceil((t+1.12)/2)*2);
        }
        s.retarget=false;
        fill(s);
        if (s.pending && !light(s.size) && s.headerWait!=null && performance.now()-s.headerWait>=650) queueNext(s);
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
        if (s.native && frame.dataset) frame.dataset.stream=s.direct?'mp4':'hls';
        if (t>=2) frame.classList.add('resume-cut');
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
      if (s.native || light(s.size) || halfRate || (s.size==='wide' && weakDecoder) ||
          !film.getVideoPlaybackQuality ||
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
      // A tablet may support 1080p decoding but lose frames at 30 fps
      // even on the narrower rendition. Keep all 1080 lines and halve
      // the frame rate after repeated drops on that rendition.
      if (s.size==='small') halfRate=true;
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
      const now=performance.now(), t=position(), drift=t-film.currentTime;
      const s=track;
      // Brief gaps keep the last decoded frame. A silent server gets a
      // bounded chance, including when it sent headers and no body.
      const waiting=align || s.starved || (!contains(film.buffered,t) && Math.abs(drift)>.4);
      if (waiting) {
        s.frozenAt??=now;
        if (now-s.frozenAt>1550 && t<duration-.25 && frame.classList.contains('filming')) {
          if (frame.dataset) frame.dataset.stream='stalled';
          frame.classList.remove('filming');
          align=true;
        }
      } else s.frozenAt=null;
      if (offline) return;
      if (!s.native && waiting && s.pending && now-s.frozenAt>=1400 &&
          now-s.progressAt>=1750 && !s.next?.arrived &&
          !contains(s.buffer?.buffered || film.buffered,t) && direct(s)) return;
      // A decoder can remain in "seeking" or "waiting" indefinitely
      // despite having the requested footage. Bound recovery and keep
      // the audio clock running throughout it.
      if (s.native && ((s.starved && now-s.starvedAt>3600) ||
          (film.readyState<2 && now-s.changedAt>(s.direct?6000:3200) && !film.currentTime))) {
        fallback(s);
        return;
      }
      if (align || !contains(film.buffered,position())) {
        s.holdSince=0;
        return;
      }
      if (film.seeking || film.paused || s.lastTime===film.currentTime) {
        if (!s.holdSince) s.holdSince=now;
        else if (now-s.holdSince>1950 && position()<duration-.25) fallback(s);
        return;
      }
      s.holdSince=0;
      s.lastTime=film.currentTime;
      if (now-s.changedAt>4500) restarts=0;
      checkFrames(s,now);
      // Some mobile decoders accept a playbackRate change but advance
      // at 1x after a scrub. Give continuous trimming at least a second.
      // Correct a persistent offset only if it has failed to close, with
      // the destination already decoded. Avoid repeated long GOP seeks.
      const gap=Math.abs(drift);
      if (gap<(s.fixedSpeed && drift>0 ? .095 : .18) || film.readyState<3 || film.seeking || position()>duration-.6 ||
          !contains(film.buffered,position()+.32)) s.skew=null;
      else if (!s.skew || gap<s.skew.gap-.045 || Math.sign(drift)!==s.skew.sign)
        s.skew={at:now,gap,sign:Math.sign(drift)};
      if (now-lastJump>2400 || (gap<.10 && now-lastJump>500)) s.wrongKey=false;
      // Rejoin near the beginning of an independent two-second group.
      // Decoding its entire tail can put the picture behind again.
      const startup=.135;
      const rejoin=s.wrongKey && s.skew && drift<-.31 && now-lastJump>340 &&
        (t+startup)%2<.85;
      const stuck=s.skew && now-s.skew.at>1250 && now-lastJump>2400 &&
        now-(s.correctedAt??-Infinity)>3400;
      // Changing playbackRate can itself flush a decoder that has
      // returned the wrong group. Reuse the fixed-speed recovery.
      const fixed=rejoin || (stuck && gap<=.55 && (t+startup)%2<.85);
      if (fixed || (gap>.55 && now-lastJump>2400)) {
        s.wrongKey=false;
        if (fixed) {
          s.fixedSpeed=true;
          s.correctedAt=now;
          film.playbackRate=audio.playbackRate||1;
        }
        s.skew=null;
        lastJump=now;
        s.quality=null;
        // Compensate for decoder startup only on the fixed-speed recovery
        // path. The song and all paused seeks remain exact.
        const offset=s.fixedSpeed && contains(film.buffered,t+.32) ? startup : 0;
        film.currentTime=Math.min(duration-1/fps,t+offset);
        return;
      }
      if (film.readyState<3 || now-lastTrim<180 || s.wrongKey) return;
      lastTrim=now;
      // Ease small decode delays back to within one film frame, without
      // seeking or varying the pitch or speed of the actual recording.
      trimRate(drift);
    }
    function bind(media) {
      if (!media || media===audio || media.id!=='site-song') return;
      audio=media;
      const toggle=media.parentElement.querySelector('.nature-video-toggle');
      function setVideo(on) {
        enabled=on;
        toggle?.setAttribute('aria-pressed',String(on));
        if (toggle) toggle.title=on?'Turn video off':'Turn video on';
        if (frame.dataset) frame.dataset.video=on?'on':'off';
        if (!on) {
          // Release even a primed native playlist. Aborting fetch alone
          // leaves an HLS/MP4 decoder filling its own network buffer.
          dispose();
          sleep(true);
          if (film) {
            film.removeAttribute?.('src');
            film.load?.();
          }
          denied=stopped=false;
          restarts=directRetry=reconnectAt=0;
        }
        frame.dispatchEvent?.(new Event('naturevideochange'));
        if (on && engaged) {
          playingSeek=!audio.paused && audio.currentTime>1;
          align=true;
          update();
          if (track && animate() && show()) run();
        }
      }
      toggle?.addEventListener('click',()=>{chosen=true;setVideo(!enabled);});
      motion?.addEventListener?.('change',()=>{if (!chosen) setVideo(!motion.matches);});
      setVideo(enabled);
      const button=media.parentElement.querySelector('.nature-play');
      let interested=false;
      const hint=(gesture=false)=>{
        interested=true;
        if (!track && !engaged && !offline && show() &&
            ((!limited && audio.readyState>=2) || (gesture===true && (!audio.currentTime || light(firstSize())))) &&
            supported(small?codec.small:codec.wide)) openStream();
      };
      button.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') hint(); });
      button.addEventListener('pointerdown',()=>hint(true),{passive:true});
      button.addEventListener('focus',hint);
      for (const name of ['pointerleave','pointercancel','blur']) {
        button.addEventListener(name,()=>{interested=false;});
      }
      // Once the poster is visible, prime exactly the first two seconds.
      // Keep the song paused and do no speculative work in Data Saver,
      // reduced motion, hidden tabs, other views or native HLS.
      const prime=()=>{
        if (!engaged && !track && !limited && !offline && navigator.onLine!==false &&
            show() && !audio.currentTime && !audio.error && supported(codec.small) &&
            !(net?.downlink>0 && net.downlink<.38)) openStream();
      };
      const poster=frame.querySelector?.('.coast-print');
      if (poster?.complete && poster.naturalWidth) prime();
      else poster?.addEventListener('load',prime,{once:true});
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
        // Claim the inline movie on the original gesture on mobile.
        // update() holds it at the origin if the song is still waiting.
        if (track && show() && !audio.seeking) run();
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
        if (stopped) retryMotionAt=0;
        playingSeek=!audio.paused && !audio.ended;
        engaged=true;
        if (track) {track.retarget=true;track.joinAt=0;track.joinTime=0;track.misses=0;}
        if (frame.dataset) delete frame.dataset.buffered;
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
    function refreshBudget() {
      limited=Boolean(net?.saveData);
      if (!track) small=!preferWide();
      // Existing streams follow the new budget at keyframes. No resize
      // should reset a running decoder or force a competing download.
      else if (!preferWide()) track.fast=0;
    }
    window.addEventListener('resize',refreshBudget);
    net?.addEventListener?.('change',()=>{
      refreshBudget();
      if (stopped && net.downlink>=.5 && supported(codec.small)) {
        stopped=false;
        update();
      }
    });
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
        // On reconnect the song can already be beyond the last good
        // frame. Spending a slow transfer on expired footage can put the
        // film several verses behind. Preserve buffered and paused frames.
        if (track.size==='lean' && track.buffer && audio && animate() && show()) {
          const t=position();
          if (t>1 && t<duration-2 && !contains(track.buffer.buffered,t)) {
            track.joinAt=0;
            track.joinTime=Math.min(276,Math.ceil((t+1.12)/2)*2);
          }
        }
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
  const lines = [[13.12,"I watched the shoreline breathe"],[16.85,"Like it knew my name"],[19.9,"Salt on the wooden rail"],[24,"Rain in the cane"],[27.06,"The gulls cut silver arcs"],[31.08,"Over sleeping stone"],[34.28,"And every root below"],[37.54,"Was learning how to grow"],[40.83,""],[42.88,"Then the water rose"],[45.61,"The reflections meet its eyes"],[49.1,"Pulled the core from my bones"],[50.96,"Laid the light at my feet for me to walk"],[56.33,"True Nature unfolding"],[59.86,"True Nature unfolding"],[63.56,"The seas growing tall"],[66.21,"In wisdom like trees"],[70.04,"oh, true nature"],[72.7,""],[77.1,"oh, true nature"],[79.9,""],[84.6,"True Nature unfolding"],[88.17,"True Nature unfolding"],[91.91,"I bend to the tide"],[94.35,"And it bends me free"],[97.6,""],[105.84,"A river wore the moon"],[109.27,"Like a ring of glass"],[112.64,"I saw the old pine stand"],[115.96,"Watching shadows pass"],[119.32,"The hill kept its silence"],[123.4,"But the moss still sang"],[127.03,"Every wound I hid"],[130.03,"Found a gentler hand"],[134.71,"Then the water rose"],[136.75,"And the sky came near"],[138.56,"Every broken part of me"],[140.63,"Started crystal-clear"],[144.7,""],[148.2,"True Nature unfolding"],[151.75,"True Nature unfolding"],[155.58,"The seas growing tall"],[158.1,"In wisdom like trees"],[161.95,"oh, true nature"],[164.7,""],[169.35,"oh, true nature"],[171.8,""],[176.38,"True Nature unfolding"],[179.85,"True Nature unfolding"],[183.62,"I bend to the tide"],[186.05,"And it bends me free"],[189.45,""],[191.92,"I used to call it loss"],[195.62,"When the flood came in"],[198.76,"Now I see the wide, wild way"],[201.72,"A beginning lives within"],[205.62,"One hand to the driftwood"],[209.18,"One hand to the flame"],[212.43,"The whole world humming low"],[216.56,"Saying I'm the same"],[218.88,"True Nature unfolding"],[222.39,"True Nature unfolding"],[226.24,"The seas growing tall"],[228.98,"In wisdom like trees"],[232.86,"oh, true nature"],[235.4,""],[240.04,"oh, true nature"],[242.6,""],[247.28,"True Nature unfolding"],[250.85,"True Nature unfolding"],[254.78,"I bend to the tide"],[257.21,"And it bends me free"],[261.55,"True Nature unfolding"],[265.09,"True Nature unfolding"],[268.99,"The seas growing tall"],[271.77,"In wisdom like trees"]];
  // A browser can play MP3 while refusing both HLS and MediaSource. In
  // that case retain the storytelling with a print on each sung line.
  // Never download prints on a healthy stream or clock them with a timer
  // independent of the recording. The film takes over as soon as it can.
  const interludes = [0,4.2,8.7,73.6,80.6,98.4,102.5,143.1,145.4,165.9,172.5,236.5,243.9,267];
  function mountSequence(song) {
    const frame=host.querySelector('.coast-frame');
    const dir=frame?.dataset?.frames;
    if (!dir || typeof Image!=='function') return;
    const compact=dir.replace(/frames\/$/,'stills/');
    const home=document.getElementById('view-journey');
    const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const cues=interludes.concat(lines.filter(line=>line[1]).map(line=>line[0])).sort((a,b)=>a-b);
    const net=window.navigator?.connection;
    let current=null, pending=null, next=null, fading=null;
    let wake=0, active=false, stream, away=false, offline=false;
    let lead=0, retryAt=0, avifFailed=false;
    function cancel() {
      if(pending) {
        pending.image.onload=pending.image.onerror=null;
        pending.image.removeAttribute('src');
        pending=null;
      }
      next=null;
      retryAt=0;
    }
    function disarm() {
      if(wake)clearTimeout(wake);
      wake=0;
    }
    function clearScene() {
      fading?.remove();
      current?.image.remove();
      fading=current=null;
      recoveryMotion();
    }
    function hidden() {
      return away || frame.classList.contains('filming') || document.hidden || home?.hidden ||
        song.ended || frame.dataset.video==='off' || (!frame.dataset.video && motion?.matches);
    }
    function cue(t) {
      let i=0;
      while(i+1<cues.length && cues[i+1]<=t)i++;
      return i;
    }
    function present(item) {
      const {image}=item;
      fading?.remove();
      const last=fading=current?.image;
      current=item;
      frame.append(image);
      recoveryMotion();
      if((last || item.index===1) && !motion?.matches && !song.paused && image.animate) {
        // Cross-fade decoded pictures. Release the previous texture as
        // soon as the compositor finishes, even on an interrupted fade.
        const span=(cues[item.index+1]||276.67)-cues[item.index];
        const duration=Math.max(200,Math.min(1650,span*625/(song.playbackRate||1)));
        const fade=image.animate({opacity:[0,1]},{duration,easing:'ease-in-out'});
        fade.onfinish=fade.oncancel=()=>{
          if(fading===last){last?.remove();fading=null;}
        };
      } else {
        last?.remove();
        fading=null;
      }
    }
    function request(index,lean) {
      const image=new Image();
      const item=pending={index,image,began:performance.now()};
      image.className='coast-cue';
      image.alt='';
      image.decoding='async';
      image.fetchPriority='low';
      function finish() {
        if(pending!==item)return;
        pending=null;
        image.onload=image.onerror=null;
        if(hidden() || song.seeking)return;
        // Estimate the next transfer, including decode. On a link slower
        // than a lyric, skip ahead to the scene that will be due then.
        // Always wait for the song before revealing an early arrival.
        const seconds=Math.min(24,(performance.now()-item.began)/1000);
        lead=lead ? .35*lead+.65*seconds : seconds;
        next=item;
        draw();
      }
      function failed() {
        if(pending!==item)return;
        pending=null;
        if(hidden() || song.seeking)return;
        if(lean) {
          // Older decoders may support WebP alone. Do not pay for a
          // second unsupported AVIF on every subsequent phrase.
          avifFailed=true;
          lead=0;
          draw();
        } else retryAt=performance.now()+2000;
      }
      image.onload=()=>{
        if(image.decode)image.decode().then(finish,failed);
        else finish();
      };
      image.onerror=failed;
      const name=Math.round(cues[index]*100);
      image.src=lean ? compact+name+'.avif' : dir+name+'.webp';
    }
    function draw() {
      if(!active || song.seeking || hidden() || offline)return;
      if(pending) {
        if(performance.now()-pending.began<30000)return;
        cancel();
      }
      const t=song.currentTime, due=cue(t);
      if(next) {
        if(next.index>due)return;
        // A slight miss is preferable to a frozen cover. A seek has
        // its own cancellation path and must never resurrect old art.
        if(next.index>=due-1)present(next);
        next=null;
      }
      if(performance.now()<retryAt)return;
      const rate=song.playbackRate||1;
      // Bootstrap legacy WebP on the slowest links. Budget about 2 Mbit
      // per print and reserve 100 kbit/s for audio and request overhead.
      // Replace this estimate as soon as a real transfer completes.
      const initial=avifFailed && net?.downlink>0 && (stream==='stills' || net.downlink<.4)
        ? 2/Math.max(.14,net.downlink-.10) : 0;
      let target=song.paused ? due : cue(t+(lead||initial)*rate);
      // The original illustration is already a better first shot than
      // another compressed copy. Leave it alone through the opening.
      const print=frame.querySelector?.('.coast-print');
      if (!target && print?.complete && print.naturalWidth>=1920) {
        if (song.paused || cues[1]-t>Math.max(1,lead)*rate) return;
        target=1;
      }
      if(current?.index===target) {
        // Allow for timeupdate granularity and round-trip variance when
        // fetching the next cue. Never get a second image ahead.
        if(song.paused || !lead || target+1===cues.length ||
           cues[target+1]-t>(lead+.55)*rate)return;
        target++;
      }
      const rich=print?.complete && print.naturalWidth>=1920 &&
        !print.currentSrc?.includes('economy') && !print.currentSrc?.includes('light') &&
        net?.downlink>=4;
      const lean=!avifFailed && ((!rich && stream==='stills') || stream==='stalled' || stream==='buffering' ||
        net?.saveData || /2g|3g/.test(net?.effectiveType) ||
        net?.downlink<=1.5 || lead>1.5 ||
        print?.currentSrc?.includes('coast-economy.avif'));
      request(target,lean);
    }
    // No secondary playback clock. On healthy connections the native
    // decoder owns every pixel and there is no canvas or animation loop.
    /* shore:generated */
function surf(c,t,fade) {
const {sin,cos,PI}=Math;
const night=fade(3,4.6,t)*(1-fade(10,14,t));
const ice=fade(173,180,t)*(1-fade(198,204,t));
const rise=fade(40,47,t)*(1-fade(78,83,t));
const foreground=fade(0,.6,t);
c.lineCap='round';
if (t<22 || (t>49 && t<79) || t>240) {
const wet=1-fade(16,22,t)+fade(49,56,t)*(1-fade(70,79,t))+fade(240,250,t);
for (let i=0;i<32;i++) {
const f=(i*.618034+t*(1.23+.12*sin(i)))%1;
const x=585+19*cos(i*8.3)+9*sin(i*3.1)+24*f+8*sin(3*f);
const y=434+21*f+155*f*f;
c.globalAlpha=foreground*wet*.36*sin(PI*f);
c.strokeStyle=i%3?'#fff9e9':'#657777';
c.lineWidth=1.25+(i%3)*.5;
c.beginPath();
c.moveTo(x,y);
c.quadraticCurveTo(x+1.2,y+4+f*5,x+2.3,y+9+f*20);
c.stroke();
}
}
const breeze=t*.21+.8*sin(t*.13);
const width=1830-940*fade(92,102,t)*(1-fade(152,167,t));
for (let i=1;i<=68;i++) {
const u=(i*.754878+t*.074+.026*sin(breeze+i*3))%1;
const s=sin(i*31.41+2.8*t), swell=sin(i*5.44+1.7*t);
const x=780+width*((i*.618034)%1)+60*cos(breeze+i*8)+16*swell;
const y=666+215*u*(.49+.51*u)+3*s+7*swell;
const a=foreground*(1-.7*ice)*(.22+.08*rise)*sin(PI*u)*(.72+.28*s);
const length=18+(u+.25)*(53+35*swell);
c.lineWidth=.9+1.6*u;
c.globalAlpha=a;
c.strokeStyle=night>.65?'#062e4b':'#3d625f';
c.beginPath();
c.moveTo(x,y);
c.bezierCurveTo(x+length*.24,y+4*s,x+length*.74,y-5*swell,x+length,y+1.6*s);
c.stroke();
if (t>1.2) {
c.globalAlpha=a*1.7*fade(1.2,3,t);
c.strokeStyle='#fff9e6';
c.beginPath();
c.moveTo(x+3,y-2);
c.quadraticCurveTo(x+length*.25,y-2+3*s,x+length*.77,y-3-2*swell);
c.stroke();
}
}
}
function migration(c,t,fade) {
const {sin,cos,PI}=Math;
for (const from of [27.06,176.38,226.24]) {
const age=t-from;
if (age<=0 || age>17) continue;
const count=from>220?18:5;
c.fillStyle=from>175?'#3c3b36':'#594a38';
for (let i=0;i<count;i++) {
const phase=age-.48*(i%5)-.11*i;
if (phase<0) continue;
const a=phase/14;
const x=2994-3180*a+37*cos(i*23);
const y=196+87*sin(7*a+i*.08)+56*sin(i*14.7)+19*cos(i+11*a);
const turn=sin(8*a+i*.4);
const flap=phase*2*PI*(1.4+.05*cos(i))+i*.7;
const beat=.12+.74*fade(-.4,.56,sin(2.4*phase+.5*i));
const span=(from>220?10:21)*(1+sin(i*1.77)*.22)*(.9+.35*sin(PI*a));
c.save();
c.translate(x,y);
c.rotate(turn*.17);
c.scale(span,span);
c.globalAlpha=.74*fade(0,.85,phase)*(1-fade(12,14,phase));
for (const side of [-1,1]) {
const tip=-.28-beat*cos(flap-.82)+side*turn*.42;
const wrist=-.24-beat*.56*cos(flap)+side*turn*.15;
const reach=.69+side*.28+beat*.18*sin(flap);
c.beginPath();
c.moveTo(-.18,0);
c.quadraticCurveTo(.08*side,wrist-.13,.28*side,wrist);
c.quadraticCurveTo(.54*side,wrist,side*reach,tip);
c.quadraticCurveTo(.48*side,wrist+.18,.26*side,wrist+.12);
c.lineTo(.12,.05);
c.closePath();
c.fill();
}
c.beginPath();
c.ellipse(-.08,0,.265,.074,0,0,2*PI);
c.fill();
c.restore();
}
}
if (t<53 || t>80) return;
for (let i=0;i<22;i++) {
const age=t-53-.35*i;
if (age<0) continue;
const x=2980-age*84+94*cos(i*53+age*.56);
const y=602+65*sin(i*85)+44*cos(age*.82)+12*sin(3*age+i);
const tail=4*sin(12*age+i);
c.save();
c.translate(x,y);
c.rotate(.26*sin(age*.82));
c.globalAlpha=.54*fade(0,2,age)*(1-fade(12,16,age));
c.fillStyle='#215065';
c.beginPath();
c.moveTo(-11,0);
c.quadraticCurveTo(-5,-6,8,-.6);
c.lineTo(16,tail-4);
c.lineTo(15,tail+4);
c.lineTo(8,.6);
c.quadraticCurveTo(-5,6,-11,0);
c.fill();
c.restore();
}
}
function epochs(c,t,fade) {
if (t<4.2 || t>261.55) return;
const {sin,cos,PI}=Math;
const age=t<13.12?0:t<42.88?1:t<80?2:t<137.62?3:t<151.75?4:t<205.62?5:6;
const pigment=['#fff4d2','#886843','#396678','#795038','#943d1c','#6e8290','#75552c'];
const ink=fade(4.2,6,t)*(1-fade(254,261.55,t));
c.translate(1437,374);
if (t<13.12 || (t>105.84 && t<112.64)) {
const night=t<13.12 ? 1-fade(10.7,13.12,t) : fade(105.84,107,t)*(1-fade(110,112.64,t));
c.fillStyle='#fff7d2';
for (let i=1;i<=62;i++) {
const p=i*2.399963+t*.13, r=34+239*Math.sqrt(i/62);
c.globalAlpha=ink*night*(.52+.27*sin(2.9*t+i));
c.beginPath();
c.arc(r*cos(p),r*sin(p),.9+i%4*.46,0,2*PI);
c.fill();
}
return;
}
const impact=fade(137.62,143.1,t)*(1-fade(143.1,151.75,t));
c.strokeStyle=pigment[age];
c.lineCap='round';
for (let i=0;i<7;i++) {
const f=(t*.155+i/7)%1;
const r=(154+116*f)*(1-.65*impact);
c.globalAlpha=ink*.29*sin(PI*f)*(1-.4*impact);
c.lineWidth=1+i%3*.47;
for (const side of [0,PI]) {
const a=.12+.18*(1+sin(t*.9+i));
c.beginPath();
for (let j=0;j<=44;j++) {
const u=side+a+j*(PI-2*a)/44;
const d=r+4*cos(u*5+2*f+t*.31)+3*sin(9*u-.8*t);
c.lineTo(cos(u)*d,sin(u)*d);
}
c.stroke();
}
}
}
/* shore:end */
    let surface=null, ink=null, raf=0, previous=-1, failed=false;
    const fade=(a,b,t)=>{
      const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
      return x*x*(3-2*x);
    };
    function release() {
      if (raf) cancelAnimationFrame(raf);
      raf=0;
      if (!surface) return;
      surface.remove();
      surface.width=surface.height=0;
      ink=surface=null;
      previous=-1;
      delete frame.dataset.ink;
    }
    function paint() {
      raf=0;
      if (hidden() || song.seeking || (!song.currentTime && song.paused)) return release();
      if (song.paused) return;
      const t=song.currentTime;
      // Do no work while audio is buffering. Limit drawing to the
      // original 30 Hz even on high refresh-rate phones.
      if (song.readyState<2) return;
      if (Math.abs(t-previous)<.031 || t<.05) {
        raf=requestAnimationFrame(paint);
        return;
      }
      try {
        if (!ink) {
          surface=document.createElement('canvas');
          surface.className='coast-water';
          surface.setAttribute('aria-hidden','true');
          surface.width=2904;
          surface.height=1080;
          ink=surface.getContext('2d',{alpha:true});
          if (!ink) throw Error('Canvas unavailable');
          frame.append(surface);
          frame.dataset.ink='on';
        }
        previous=t;
        ink.clearRect(0,0,2904,1080);
        for (const layer of [surf,migration,epochs]) {
          ink.save();
          layer(ink,t,fade);
          ink.restore();
        }
        raf=requestAnimationFrame(paint);
      } catch {
        failed=true;
        release();
      }
    }
    function animateScene() {
      if (hidden() || song.seeking || (song.paused && !song.currentTime)) return release();
      if (song.paused && raf) {cancelAnimationFrame(raf);raf=0;}
      if (!raf && !song.paused && !failed && typeof requestAnimationFrame==='function')
        raf=requestAnimationFrame(paint);
    }
    function recoveryMotion() {
      animateScene();
      const t=current && cues[current.index];
      const on=Boolean(t && song.currentTime>=cues[1] && !song.paused && !song.seeking && !hidden());
      if (on) {
        const phase=t<27.06?'dawn':t<42.88?'gulls':t<80?'sea':t<137.62?'forest':t<151.75?'ash':
          t<176.38?'forest':t<205.62?'ice':t<247?'settle':'touch';
        if (frame.dataset.phase!==phase) frame.dataset.phase=phase;
      } else if (frame.dataset.phase) delete frame.dataset.phase;
      if (frame.classList.contains('rippling')!==on) frame.classList.toggle('rippling',on);
    }
    function sync() {
      const was=stream;
      stream=frame.dataset.stream;
      const off=hidden();
      if(off || (song.paused && !song.currentTime)) {
        disarm();
        cancel();
        clearScene();
        active=false;
        lead=0;
        return;
      }
      recoveryMotion();
      // A real film transfer has priority. Keep the last decoded still
      // on screen until the video is visible, but free the network.
      if(was!==stream) {
        disarm();
        if(stream==='buffering') {active=false;cancel();}
        else if(was==='buffering')active=true;
      }
      if(stream==='stills' || stream==='stalled')active=true;
      if(song.seeking) {
        disarm();
        cancel();
        lead=0;
        if(current && current.index!==cue(song.currentTime))clearScene();
        return;
      }
      if(active)return draw();
      if(song.paused || offline)return disarm();
      if(!wake)wake=setTimeout(()=>{
        wake=0;
        if(!hidden() && !song.paused && !song.seeking){
          active=true;
          draw();
        }
      },stream==='buffering'?3200:1800);
    }
    if(typeof MutationObserver==='function') {
      const observer=new MutationObserver(sync);
      observer.observe(frame,{attributes:true,attributeFilter:['class','data-stream','data-video']});
      if(home)observer.observe(home,{attributes:true,attributeFilter:['hidden']});
    }
    for(const event of ['play','playing','pause','ended','emptied','seeking','seeked'])song.addEventListener(event,sync);
    song.addEventListener('timeupdate',()=>{
      if(stream!==frame.dataset.stream)sync();
      else if(active)draw();
      if (!raf && !song.paused && !hidden()) animateScene();
    });
    document.addEventListener('visibilitychange',sync);
    frame.addEventListener?.('naturevideochange',sync);
    motion?.addEventListener?.('change',sync);
    window.addEventListener('offline',()=>{offline=true;disarm();cancel();});
    window.addEventListener('online',()=>{offline=false;avifFailed=false;lead=0;sync();});
    window.addEventListener('pagehide',()=>{away=true;sync();});
    window.addEventListener('pageshow',()=>{away=false;sync();});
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

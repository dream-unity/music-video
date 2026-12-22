// A pre-split tab can still request src/true-nature.js on first Play.
// The existing song stays in charge. Do not attach the old canvas renderer.
(() => {
  const song = document.getElementById('site-song');
  const frame = document.querySelector('.coast-frame');
  if (!song || !frame || frame.querySelector('video')) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const film = document.createElement('video');
  film.muted = film.defaultMuted = film.playsInline = true;
  film.setAttribute('aria-hidden', 'true');
  film.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:4;opacity:0;transition:opacity .22s linear;mask-image:linear-gradient(#000 85%,transparent);-webkit-mask-image:linear-gradient(#000 85%,transparent)';
  frame.appendChild(film);
  const direct = document.createElement('a');
  direct.href = '/music-video/';
  direct.textContent = 'Open True Nature in the HD player';
  direct.style.cssText = 'display:block;text-align:center;color:#633d13';
  const fail = () => {
    film.style.opacity = 0;
    if (!direct.isConnected) (document.querySelector('.site-music') || frame.parentNode).after(direct);
  };
  let waiting = false, pending = false, lastJump = -Infinity;
  function follow(event) {
    const tap = event?.type === 'play';
    if (event?.type === 'waiting') waiting = true;
    if (event?.type === 'playing' || tap) waiting = false;
    if (motion.matches || song.ended || (!song.currentTime && song.paused)) film.style.opacity = 0;
    if (motion.matches || document.hidden || song.paused || song.ended || song.seeking || waiting) {
      film.pause();
      return;
    }
    if (!film.src || (tap && film.error)) {
      film.src = '/music-video/stream/true-nature-7986d01885e0.mp4';
    }
    if (film.error || film.seeking) return;
    const gap = song.currentTime - film.currentTime;
    if (film.readyState && Math.abs(gap) > .32 &&
        (event?.type === 'seeked' || performance.now()-lastJump > 1400)) {
      lastJump = performance.now();
      film.currentTime = song.currentTime;
    } else if (film.readyState >= 2 && Math.abs(gap) <= .32) {
      film.playbackRate = song.playbackRate + Math.max(-.08,Math.min(.08,gap));
      film.style.opacity = 1;
      direct.remove();
    }
    if (film.paused && !pending && !film.ended && (!direct.isConnected || tap)) {
      pending = true;
      film.play().catch(e => { if (e.name !== 'AbortError') fail(); }).finally(() => { pending = false; });
    }
  }
  for (const name of ['playing','waiting','play','pause','ended','seeking','seeked','timeupdate']) song.addEventListener(name,follow);
  for (const name of ['loadedmetadata','loadeddata','playing']) film.addEventListener(name,follow);
  film.addEventListener('error',fail);
  document.addEventListener('visibilitychange',follow);
  motion.addEventListener?.('change',follow);
  follow();
})();

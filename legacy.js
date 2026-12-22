// Very old tabs load this URL on first Play. Keep their own audio active
// and offer the current accessible player without starting a second track.
(() => {
  const panel = document.querySelector('.site-music');
  if (!panel || panel.querySelector('a[data-shore]')) return;
  const link = document.createElement('a');
  link.href = '/music-video/';
  link.dataset.shore = '';
  link.textContent = 'Open True Nature';
  panel.appendChild(link);
})();

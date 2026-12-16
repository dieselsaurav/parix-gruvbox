/* Keyboard showcase, scroll frames: pins the block while the page scrolls and draws the frame for the scroll position on a canvas over the picture. Frame 0 is the picture itself, so the canvas stays hidden until the page has scrolled. The frames have a clear background and sit straight on the page colour. Not used with reduced motion. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!(window.CSS && CSS.supports && CSS.supports('position', 'sticky'))) return;
  document.querySelectorAll('[data-pxs-frames]').forEach(function (tag) {
    var root = tag.closest('.pxs');
    var pin = root && root.querySelector('.pxs__pin');
    var cv = root && root.querySelector('.pxs__frames');
    var still = root.querySelector('.pxs__media img');
    if (!pin || !cv || !still) return;
    var data;
    try { data = JSON.parse(tag.textContent); } catch (e) { return; }
    var urls = window.innerWidth * (window.devicePixelRatio || 1) > 1100 ? data.l : data.s;
    var n = urls.length, frames = [], shown = 0, started = false, queued = false;
    var ctx = cv.getContext('2d');
    root.classList.add('pxs--scroll');
    function ready(i) { return frames[i] && frames[i].complete && frames[i].naturalWidth > 0; }
    function draw() {
      queued = false;
      var r = root.getBoundingClientRect();
      var top = parseFloat(getComputedStyle(pin).top) || 0;
      var span = r.height - pin.offsetHeight;
      var p;
      if (span > 20) {
        p = (top - r.top) / span / 0.85; /* pinned: the last 15% of the travel holds on the final frame */
      } else {
        /* phones: not pinned, so play while the block scrolls up and the keyboard is still on screen */
        var start = Math.min(r.top + window.scrollY, window.innerHeight * 0.35);
        p = (start - r.top) / (pin.offsetHeight * 0.65);
      }
      var i = Math.round(Math.min(1, Math.max(0, p)) * (n - 1));
      while (i > 0 && !ready(i)) i--;
      if (i === shown) return;
      shown = i;
      root.style.setProperty('--pxs-zoom', (1 + 0.07 * (1 - i / (n - 1))).toFixed(4)); /* phones only use this: zoom eases out as the board gets wider in frame */
      if (i === 0) { cv.hidden = true; still.style.visibility = ''; return; }
      var f = frames[i];
      if (cv.width !== f.naturalWidth || cv.height !== f.naturalHeight) { cv.width = f.naturalWidth; cv.height = f.naturalHeight; }
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(f, 0, 0);
      cv.hidden = false;
      still.style.visibility = 'hidden'; /* the frames have a clear background, so the picture must not show through */
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
    function load() {
      if (started) return;
      started = true;
      urls.forEach(function (u, i) { var im = new Image(); im.decoding = 'async'; im.onload = queue; im.src = u; frames[i] = im; });
    }
    if (document.readyState === 'complete') load(); else window.addEventListener('load', load);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
  });
})();

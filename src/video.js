// Phone videos: loaded and played only while they are on screen, paused otherwise.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // posters only
  const figs = [...document.querySelectorAll('.phone-video')];
  if (!figs.length) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target.querySelector('video');
      if (e.isIntersecting) {
        if (!v.getAttribute('src')) v.setAttribute('src', v.dataset.src);
        const p = v.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        v.pause();
      }
    }
  }, { threshold: 0.35 });
  figs.forEach((f) => {
    const v = f.querySelector('video');
    v.addEventListener('playing', () => f.classList.add('is-playing'));
    io.observe(f);
  });
})();

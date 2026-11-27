(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Fit the big name to the full content width.
  function fit(el) {
    const box = el.parentElement;
    el.style.fontSize = '100px';
    const k = box.clientWidth / el.scrollWidth;
    el.style.fontSize = `${Math.floor(100 * k * 0.975 * 100) / 100}px`; // a little air so the last letter never touches the edge
  }
  const names = ['bigname'].map((id) => document.getElementById(id)).filter(Boolean);
  const fitAll = () => names.forEach(fit);
  fitAll();
  addEventListener('resize', fitAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);

  // Day / night switch (the first paint is set by a small script in <head>).
  const root = document.documentElement;
  const toggle = document.querySelector('.theme');
  const label = () => {
    if (!toggle) return;
    const dark = root.dataset.theme === 'dark';
    toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    const t = toggle.querySelector('.theme-label');
    if (t) t.textContent = dark ? t.dataset.light : t.dataset.dark;
  };
  label();
  if (toggle) {
    toggle.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('ms-theme', root.dataset.theme); } catch (e) { /* private mode */ }
      label();
    });
  }

  // One-time hero intro.
  if (!reduce && window.gsap) {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('[data-intro]', { y: 24, opacity: 0, duration: 0.9, stagger: 0.12, delay: 0.15 })
      .from('#bigname', { yPercent: 40, opacity: 0, duration: 1.1 }, 0.25);
  }
})();

// Copy the address (mailto: links do not always open from inside a shared page).
document.querySelectorAll('[data-copy]').forEach((btn) => {
  const label = btn.textContent;
  btn.addEventListener('click', async () => {
    const text = btn.dataset.copy;
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const r = document.createRange(); const a = document.querySelector('.mail');
      if (a) { r.selectNodeContents(a); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    }
    btn.textContent = btn.dataset.done;
    setTimeout(() => { btn.textContent = label; }, 1800);
  });
});

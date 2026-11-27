// Live project tiles: a tile holds a still image and, on top of it, a working copy of the site
// in an iframe. The portfolio scrolls that copy to the section that has the animation and plays
// it again and again. Iframes are created only for tiles near the viewport and removed after.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // stills only
  const tiles = [...document.querySelectorAll('[data-live]')];
  if (!tiles.length) return;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  class LiveTile {
    constructor(el) {
      this.el = el;
      this.stage = el.querySelector('.live-stage');
      this.url = el.dataset.live;
      this.target = el.dataset.target || '';
      this.mode = el.dataset.mode || 'load';
      this.span = Number(el.dataset.span) || 0;
      this.offset = Number(el.dataset.offset) || 0; // px kept above the target, under the page's own header
      this.color = this.url.includes('turquoise') ? '#07080c' : '#ffffff';
      this.vw = Number(el.dataset.vw) || 1440;
      this.vh = Number(el.dataset.vh) || 900;
      this.stage.style.width = this.vw + 'px';
      this.stage.style.height = this.vh + 'px';
      this.hold = Number(el.dataset.hold) || 7500; // how long the finished animation stays on screen
      this.token = 0;
      this.visible = false;
      this.frame = null;
      new ResizeObserver(() => this.fit()).observe(el);
      this.fit();
    }
    fit() {
      this.stage.style.transform = `scale(${this.el.clientWidth / this.vw})`;
    }
    mount() {
      if (this.frame) return;
      const f = document.createElement('iframe');
      f.title = this.el.dataset.title || 'Live preview';
      f.setAttribute('tabindex', '-1');
      f.setAttribute('aria-hidden', 'true');
      f.setAttribute('scrolling', 'no');
      f.addEventListener('load', () => this.onLoad());
      f.style.background = this.color;
      f.src = this.url;
      this.frame = f;
      this.stage.appendChild(f);
      if (!this.curtain) {
        this.curtain = document.createElement('div');
        this.curtain.className = 'curtain';
        this.curtain.style.background = this.color;
      }
      this.curtain.classList.remove('on');
      this.stage.appendChild(this.curtain);
    }
    unmount() {
      this.token++;
      if (!this.frame) return;
      this.frame.remove();
      this.frame = null;
      this.stage.classList.remove('is-on');
      if (this.curtain) this.curtain.classList.remove('on');
    }
    async whenVisible(tok) {
      while (!this.visible && tok === this.token) await sleep(300);
    }
    async onLoad() {
      const tok = ++this.token;
      let win, doc;
      try { win = this.frame.contentWindow; doc = this.frame.contentDocument; doc.body; } catch (e) { return; }
      const st = doc.createElement('style');
      st.textContent = 'html{scroll-behavior:auto!important;scrollbar-width:none}::-webkit-scrollbar{display:none}';
      doc.head.appendChild(st);
      if (this.mode === 'load') await sleep(120);
      else if (!(await this.settle(win, doc, tok))) return;
      try {
        if (this.mode === 'load') await this.playLoad(tok);
        else if (this.mode === 'enter') await this.playEnter(tok, win, doc);
        else if (this.mode === 'pin') await this.playPin(tok, win, doc);
        else if (this.mode === 'pass') await this.playPass(tok, win, doc);
      } catch (e) { /* the frame went away while playing */ }
    }
    // wait until the copy has really finished laying out (images, fonts), so positions are final
    async settle(win, doc, tok) {
      doc.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
      const done = Promise.all([...doc.images].map((i) => (i.decode ? i.decode().catch(() => {}) : Promise.resolve())));
      await Promise.race([done, sleep(8000)]);
      if (doc.fonts && doc.fonts.ready) await Promise.race([doc.fonts.ready, sleep(2500)]);
      await sleep(400);
      return this.alive(tok);
    }
    // the section's top sits `offset` px below the top of the tile, re-measured until it holds
    async align(win, el) {
      for (let i = 0; i < 12; i++) {
        win.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + win.scrollY - this.offset));
        await sleep(140);
        if (Math.abs(el.getBoundingClientRect().top - this.offset) < 3 || win.scrollY === 0) return true;
      }
      return false;
    }
    // between rounds the tile dips into the colour of the site and comes back: no flashing, no poster
    async dip() { if (this.curtain) this.curtain.classList.add('on'); await sleep(540); }
    async lift() { if (this.curtain) this.curtain.classList.remove('on'); await sleep(540); }
    alive(tok) { return tok === this.token && this.frame; }
    async glide(win, from, to, ms, tok) {
      const t0 = performance.now();
      for (;;) {
        if (!this.alive(tok)) return false;
        const k = Math.min(1, (performance.now() - t0) / ms);
        win.scrollTo(0, from + (to - from) * ease(k));
        if (k >= 1) return true;
        await new Promise(requestAnimationFrame);
      }
    }
    // the page animates by itself on load; reload it from time to time to replay
    async playLoad(tok) {
      this.stage.classList.add('is-on');
      await sleep(16000);
      if (!this.alive(tok)) return;
      await this.whenVisible(tok);
      if (!this.alive(tok)) return;
      await this.dip();
      if (this.alive(tok)) this.frame.contentWindow.location.reload();
    }
    // each round: jump from above the section to the section while the tile is covered, so its own
    // animation starts from the beginning when the cover lifts
    async playEnter(tok, win, doc) {
      const el = doc.querySelector(this.target);
      if (!el) return;
      let first = true;
      while (this.alive(tok)) {
        await this.whenVisible(tok);
        const y = el.getBoundingClientRect().top + win.scrollY;
        win.scrollTo(0, Math.max(0, y - this.offset - 1400));
        await sleep(450);
        if (!(await this.align(win, el))) { await sleep(500); continue; }
        if (first) { this.stage.classList.add('is-on'); first = false; await sleep(700); } else await this.lift();
        await sleep(this.hold);
        await this.dip();
      }
    }
    // a block that animates while it scrolls through the screen (phones): ride past it from top to bottom
    async playPass(tok, win, doc) {
      const el = doc.querySelector(this.target);
      if (!el) return;
      let first = true;
      while (this.alive(tok)) {
        await this.whenVisible(tok);
        const top = el.getBoundingClientRect().top + win.scrollY;
        const from = Math.max(0, top - this.vh * 0.85);
        win.scrollTo(0, from);
        await sleep(500);
        if (first) { this.stage.classList.add('is-on'); first = false; await sleep(700); } else await this.lift();
        const to = top + el.offsetHeight - this.vh * 0.15;
        if (!(await this.glide(win, from, to, this.hold || 14000, tok))) return;
        await sleep(1200);
        await this.dip();
      }
    }
    // a pinned, scroll-driven story: scrub through it from start to end
    async playPin(tok, win, doc) {
      const el = doc.querySelector(this.target);
      if (!el) return;
      const span = this.span || 3000;
      let first = true;
      while (this.alive(tok)) {
        await this.whenVisible(tok);
        if (!(await this.align(win, el))) { await sleep(500); continue; }
        const y0 = el.getBoundingClientRect().top + win.scrollY;
        if (first) { this.stage.classList.add('is-on'); first = false; await sleep(700); } else await this.lift();
        if (!(await this.glide(win, y0, y0 + span - 40, 17000, tok))) return;
        await sleep(1500);
        await this.dip();
        win.scrollTo(0, 0);
        await sleep(300);
      }
    }
  }

  const items = tiles.map((el) => new LiveTile(el));
  const near = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const t = items.find((i) => i.el === e.target);
      if (e.isIntersecting) t.mount(); else t.unmount();
    }
  }, { rootMargin: '250px 0px' });
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) items.find((i) => i.el === e.target).visible = e.isIntersecting;
  }, { threshold: 0.35 });
  items.forEach((t) => { near.observe(t.el); seen.observe(t.el); });
})();

// Particle butterfly: a large cobalt-blue butterfly with a dark border, white edge marks,
// a segmented body and antennae. It is built from dots that fly in along curved
// paths, then it slowly opens and closes its wings. Dots scatter away from the cursor.
// All shapes are drawn here, no external assets.
(() => {
  const canvas = document.getElementById('butterfly');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const hero = canvas.parentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wideScreen = innerWidth > 760;

  // ---------- 1. Colours ----------
  // 0-6 wing blue (dark to light), 7-8 border, 9 white marks, 10-12 body, 13 legs
  const PAL = [
    '#071a47', '#0b2c7d', '#1040b8', '#1b5ce6', '#3f81ff', '#79a9ff', '#bcd6ff',
    '#03060f', '#0a1432', '#f4f6fb',
    '#39425a', '#6c7a99', '#bcc5db',
    '#e6eaf5',
  ];
  const C_EDGE = 7, C_WHITE = 9, C_BODY = 10, C_LEG = 13;

  // ---------- 2. Draw the butterfly once and sample dots from it ----------
  const S = 400; // design space, body axis at x = 200
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = c.height = S;
    return c.getContext('2d', { willReadFrequently: true });
  };
  const fillCtx = mk(), bandCtx = mk(), dashCtx = mk(), partCtx = mk();

  const FORE = new Path2D('M 214 176 C 212 112 248 50 324 10 C 366 30 394 104 374 152 C 350 190 276 198 214 188 Z');
  const HIND = new Path2D('M 214 196 C 262 190 318 200 342 246 C 354 302 306 348 252 334 C 218 316 210 252 214 196 Z');

  const parts = []; // {x, y, wing, c}
  const STEP = wideScreen ? 2.1 : 2.6;
  const rnd = Math.random;

  function sampleWing(path, mirror, wingId) {
    for (const g of [fillCtx, bandCtx, dashCtx]) {
      g.clearRect(0, 0, S, S);
      g.save();
      if (mirror) { g.translate(S, 0); g.scale(-1, 1); }
    }
    fillCtx.fill(path);
    // border band: stroke centred on the outline, clipped to the inside
    bandCtx.clip(path); bandCtx.lineWidth = 22; bandCtx.stroke(path);
    // white marks: dashes along the border
    dashCtx.clip(path); dashCtx.lineWidth = 7; dashCtx.setLineDash([4, 17]); dashCtx.lineDashOffset = wingId * 5;
    dashCtx.stroke(path);
    for (const g of [fillCtx, bandCtx, dashCtx]) g.restore();

    const f = fillCtx.getImageData(0, 0, S, S).data;
    const b = bandCtx.getImageData(0, 0, S, S).data;
    const d = dashCtx.getImageData(0, 0, S, S).data;
    for (let y = 0; y < S; y += STEP) {
      for (let x = 0; x < S; x += STEP) {
        const jx = x + rnd() * STEP, jy = y + rnd() * STEP;
        const k = (((jy | 0) * S) + (jx | 0)) * 4 + 3;
        if (f[k] < 128) continue;
        let c;
        if (d[k] > 128 && rnd() < 0.9) c = C_WHITE;
        else if (b[k] > 128) c = C_EDGE + (rnd() < 0.35 ? 1 : 0);
        else {
          // cobalt fill: brightest in the middle of the wing, a sheen band, grain
          const dx = Math.abs(jx - 200) / 170;
          const sheen = Math.sin((jx + jy * 0.6) * 0.035) * 0.12;
          const t = 0.98 - Math.abs(dx - 0.5) * 1.3 + sheen + (rnd() - 0.5) * 0.3;
          c = Math.min(6, Math.max(0, Math.floor(t * 6)));
        }
        parts.push({ x: jx - 200, y: jy - 200, wing: wingId, c });
      }
    }
  }
  sampleWing(FORE, false, 0);
  sampleWing(FORE, true, 1);
  sampleWing(HIND, false, 2);
  sampleWing(HIND, true, 3);

  // Body, antennae and legs (not affected by the wing flap)
  {
    const g = partCtx;
    const grab = (colour, step) => {
      const d = g.getImageData(0, 0, S, S).data;
      for (let y = 0; y < S; y += step) for (let x = S / 2; x < S; x += step) {
        // right half only, then mirrored: the body is exactly symmetric
        const jx = x + rnd() * step, jy = y + rnd() * step;
        if (d[(((jy | 0) * S) + (jx | 0)) * 4 + 3] > 128) {
          const c = colour();
          parts.push({ x: jx - 200, y: jy - 200, wing: 4, c });
          parts.push({ x: 200 - jx, y: jy - 200, wing: 4, c });
        }
      }
      g.clearRect(0, 0, S, S);
    };
    const bodyStep = wideScreen ? 1.8 : 2.2;
    // thorax, abdomen, head
    g.fillStyle = '#000'; g.strokeStyle = '#000';
    g.beginPath(); g.ellipse(200, 176, 9, 19, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(200, 226, 6, 46, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(200, 150, 7, 0, Math.PI * 2); g.fill();
    grab(() => (rnd() < 0.12 ? C_BODY + 2 : rnd() < 0.5 ? C_BODY : C_BODY + 1), bodyStep);
    // antennae with small clubs
    g.lineWidth = 2.4; g.lineCap = 'round';
    for (const m of [1, -1]) {
      const X = (v) => 200 + (v - 200) * m;
      g.beginPath(); g.moveTo(X(198), 146); g.bezierCurveTo(X(190), 114, X(176), 92, X(158), 76); g.stroke();
      g.beginPath(); g.arc(X(157), 75, 3.2, 0, Math.PI * 2); g.fill();
    }
    grab(() => C_BODY + 1, bodyStep);
  }

  // ---------- 3. Particles ----------
  // Every dot flies in on its own curved path (quadratic bezier) from a loose swarm
  // off the left edge, eased with smootherstep, and lands on its spot.
  // Sort once by colour: every frame can then draw one colour after another
  // without building any lists (no garbage, no per-frame sorting).
  parts.sort((a, b) => a.c - b.c);
  const N = parts.length;
  const colStart = new Uint32Array(PAL.length + 1);
  for (let i = 0; i < N; i++) colStart[parts[i].c + 1]++;
  for (let c = 0; c < PAL.length; c++) colStart[c + 1] += colStart[c];
  const px = new Float32Array(N), py = new Float32Array(N);
  const ox = new Float32Array(N), oy = new Float32Array(N);
  const ovx = new Float32Array(N), ovy = new Float32Array(N);
  const sx0 = new Float32Array(N), sy0 = new Float32Array(N);
  const ccx = new Float32Array(N), ccy = new Float32Array(N);
  const delay = new Float32Array(N), dur = new Float32Array(N);
  const size = new Float32Array(N);
  const col = new Uint8Array(N);
  const wing = new Uint8Array(N);
  const tx0 = new Float32Array(N), ty0 = new Float32Array(N);
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 0.9;
  for (let i = 0; i < N; i++) {
    const p = parts[i];
    tx0[i] = p.x; ty0[i] = p.y; wing[i] = p.wing; col[i] = p.c;
    size[i] = 0.9 + rnd() * 0.9;
    sx0[i] = -520 + gauss() * 150;
    sy0[i] = 260 + gauss() * 90;
    ccx[i] = -160 + gauss() * 130;
    ccy[i] = -230 + gauss() * 120;
    delay[i] = 0.1 + ((sx0[i] + 700) / 400) * 0.55 + rnd() * 0.5;
    dur[i] = 3.2 + rnd() * 0.9;
  }
  parts.length = 0;

  const smoother = (u) => u * u * u * (u * (u * 6 - 15) + 10);

  // ---------- 4. Layout ----------
  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, scale = 1;
  const mouse = { x: -9999, y: -9999, on: false };

  function layout() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const wide = W > 760;
    if (wide) {
      // big, behind the text: the wings reach the top and bottom of the screen
      scale = Math.min((H * 0.98) / 300, (W * 0.66) / 290);
      cx = W * 0.62;
      cy = H * 0.5 + 2 * scale;
    } else {
      const tag = hero.querySelector('.tagline');
      const bottom = hero.querySelector('.hero-bottom');
      const top = tag ? tag.offsetTop + tag.offsetHeight + 8 : 0;
      const zoneH = Math.max(200, (bottom ? bottom.offsetTop : H * 0.7) - 16 - top);
      scale = Math.min(zoneH / 300, (W * 1.02) / 290);
      cx = W * 0.5;
      cy = top + zoneH * 0.5 + 2 * scale;
    }
  }

  // ---------- 5. Loop ----------
  let t0 = 0, running = true, last = 0, phase = 0, calmAt = 0;
  const dotScale = () => 0.66 * scale + 0.5;

  function frame(now) {
    if (!running) return;
    if (!last) last = now;
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    if (!t0) t0 = now;
    const t = (now - t0) / 1000;

    // flutter while flying in, then slow, calm wing beats
    const settle = Math.exp(-t / 1.9);
    phase += dt * (1.15 + 7 * settle);
    const flap = 0.5 + 0.5 * Math.sin(phase);
    const sx = 1 - (0.2 + 0.45 * settle) * flap;
    const bob = Math.sin(t * 0.8) * 5 * scale * (1 - settle * 0.6);
    const rad = 110 * (W > 760 ? 1 : 0.7);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const spring = 40 * dt, damp = Math.pow(0.02, dt);
    // the cursor offsets only need updating while the cursor is near or dots are still returning
    if (mouse.on) calmAt = t + 2.5;
    const settling = t < calmAt;

    for (let i = 0; i < N; i++) {
      const w = wing[i];
      const tx = tx0[i] * (w === 4 ? 1 : sx) * scale;
      const ty = ty0[i] * scale + bob;
      const u = Math.min(1, Math.max(0, (t - delay[i]) / dur[i]));
      const e = smoother(u), m = 1 - e;
      const bx = m * m * sx0[i] * scale + 2 * m * e * ccx[i] * scale + e * e * tx;
      const by = m * m * sy0[i] * scale + 2 * m * e * ccy[i] * scale + e * e * ty;

      if (settling) {
        if (mouse.on && u > 0.85) {
          const dx = cx + bx + ox[i] - mouse.x, dy = cy + by + oy[i] - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < rad * rad && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = (1 - d / rad) * 60;
            ovx[i] += (dx / d) * f * 0.65; ovy[i] += (dy / d) * f * 0.65;
          }
        }
        ovx[i] = (ovx[i] - ox[i] * spring) * damp; ovy[i] = (ovy[i] - oy[i] * spring) * damp;
        ox[i] += ovx[i] * dt * 60 * 0.12; oy[i] += ovy[i] * dt * 60 * 0.12;
      }

      px[i] = cx + bx + ox[i];
      py[i] = cy + by + oy[i];
    }

    // dots are sorted by colour: one fillStyle per colour, no lists, no garbage
    const ds = dotScale();
    for (let c = 0; c < PAL.length; c++) {
      const from = colStart[c], to = colStart[c + 1];
      if (from === to) continue;
      ctx.fillStyle = PAL[c];
      for (let i = from; i < to; i++) {
        const s = size[i] * ds;
        ctx.fillRect(px[i] - s / 2, py[i] - s / 2, s, s);
      }
    }
    requestAnimationFrame(frame);
  }

  function renderStatic() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const ds = dotScale();
    for (let i = 0; i < N; i++) {
      ctx.fillStyle = PAL[col[i]];
      const s = size[i] * ds;
      ctx.fillRect(cx + tx0[i] * scale - s / 2, cy + ty0[i] * scale - s / 2, s, s);
    }
  }

  layout();
  // the big name is fitted after fonts load, which moves the layout
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(layout, 60));

  if (reduce) {
    renderStatic();
    addEventListener('resize', () => { layout(); renderStatic(); });
    return;
  }

  function move(e) {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;
  }
  hero.addEventListener('pointermove', move);
  hero.addEventListener('pointerdown', move);
  hero.addEventListener('pointerleave', () => { mouse.on = false; });
  addEventListener('resize', layout);

  // The arrow turns into a small comet: a bright head with a thin tail that fades out.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const tc = document.createElement('canvas');
    tc.className = 'trail';
    tc.setAttribute('aria-hidden', 'true');
    hero.appendChild(tc);
    hero.classList.add('has-spark');
    const tx = tc.getContext('2d');
    const pts = []; // recent pointer positions {x, y, t}
    const LIFE = 360; // ms a point of the tail stays visible
    let inside = false, looping = false, head = { x: 0, y: 0 };

    const fitTrail = () => { tc.width = Math.round(W * dpr); tc.height = Math.round(H * dpr); };
    fitTrail();
    addEventListener('resize', fitTrail);

    function drawTrail(now) {
      tx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tx.clearRect(0, 0, W, H);
      while (pts.length && now - pts[0].t > LIFE) pts.shift();

      // smooth the recent pointer path, then draw it as ONE tapered ribbon:
      // a needle at the old end, widest at the head, fading out towards the tail
      const n = pts.length;
      if (n > 2) {
        const P = pts.map((p, i) => {
          const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
          return { x: (a.x + p.x + b.x) / 3, y: (a.y + p.y + b.y) / 3 };
        });
        P[n - 1] = { x: head.x, y: head.y };
        const L = [], R = [];
        for (let i = 0; i < n; i++) {
          const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
          let dx = b.x - a.x, dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          dx /= len; dy /= len;
          const k = i / (n - 1);
          const w = (k ** 1.15) * 3.4; // half width in px
          L.push({ x: P[i].x - dy * w, y: P[i].y + dx * w });
          R.push({ x: P[i].x + dy * w, y: P[i].y - dx * w });
        }
        const g = tx.createLinearGradient(P[0].x, P[0].y, P[n - 1].x, P[n - 1].y);
        g.addColorStop(0, 'rgba(180, 205, 255, 0)');
        g.addColorStop(0.55, 'rgba(200, 220, 255, .45)');
        g.addColorStop(1, 'rgba(255, 255, 255, .95)');
        tx.fillStyle = g;
        tx.beginPath();
        tx.moveTo(L[0].x, L[0].y);
        for (let i = 1; i < n; i++) tx.lineTo(L[i].x, L[i].y);
        for (let i = n - 1; i >= 0; i--) tx.lineTo(R[i].x, R[i].y);
        tx.closePath();
        tx.fill();
      }
      if (inside) {
        // a small, crisp head with only a faint glow
        const g = tx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 9);
        g.addColorStop(0, 'rgba(255,255,255,.55)');
        g.addColorStop(1, 'rgba(120,160,255,0)');
        tx.fillStyle = g;
        tx.beginPath(); tx.arc(head.x, head.y, 9, 0, Math.PI * 2); tx.fill();
        tx.fillStyle = '#fff';
        tx.beginPath(); tx.arc(head.x, head.y, 3.4, 0, Math.PI * 2); tx.fill();
      }
      if (inside || pts.length) requestAnimationFrame(drawTrail); else looping = false;
    }
    const startLoop = () => { if (!looping) { looping = true; requestAnimationFrame(drawTrail); } };

    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      head = { x: e.clientX - r.left, y: e.clientY - r.top };
      pts.push({ x: head.x, y: head.y, t: performance.now() });
      inside = true;
      startLoop();
    });
    hero.addEventListener('pointerleave', () => { inside = false; startLoop(); });
  }

  // coming back to the top after being away for a while: the butterfly assembles again
  let leftAt = 0;
  new IntersectionObserver(([e]) => {
    const was = running;
    running = e.isIntersecting && !document.hidden;
    if (!e.isIntersecting && !leftAt) leftAt = performance.now();
    if (running && !was) {
      if (leftAt && performance.now() - leftAt > 2500) { t0 = 0; phase = 0; }
      leftAt = 0;
      last = 0;
      requestAnimationFrame(frame);
    }
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    const was = running;
    running = !document.hidden;
    if (running && !was) { last = 0; requestAnimationFrame(frame); }
  });

  requestAnimationFrame(frame);
})();

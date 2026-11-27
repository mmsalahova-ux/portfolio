/* Нихао Линк — поведение и анимации.
   GSAP + ScrollTrigger (cdnjs). Если GSAP не загрузился или включено «уменьшить движение»,
   сайт остаётся полностью читаемым: скрытые состояния включаются только когда анимации реально работают. */
(function () {
  'use strict';
  var doc = document.documentElement;
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  if (!location.hash) window.scrollTo(0, 0);
  window.addEventListener('load', function () { if (!location.hash) window.scrollTo(0, 0); });
  window.addEventListener('pageshow', function (ev) { if (!ev.persisted && !location.hash) window.scrollTo(0, 0); });
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  var animated = !!G && !reduced;
  if (animated && ST) G.registerPlugin(ST);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ── шапка ── */
  var hdr = $('.hdr');
  function onScroll() { if (hdr) hdr.classList.toggle('is-stuck', window.scrollY > 12); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  var burger = $('.burger'), nav = $('.nav');
  function setMenu(open) {
    if (!burger || !nav) return;
    nav.classList.toggle('is-open', open);
    var bar = $('.hdr__bar'); if (bar) doc.style.setProperty('--hb', bar.offsetHeight + 'px');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && animated) {
      var items = $$('.nav__i, .nav__cta-m', nav);
      G.fromTo(items, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .07, ease: 'power3.out', delay: .18, clearProps: 'transform,opacity' });
    }
  }
  if (burger && nav) {
    burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a'); if (a) setMenu(false); });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1500) setMenu(false); });
  }
  $$('.nav__sub-t').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = b.parentNode, open = i.classList.toggle('is-sub-open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ── «прокатывающийся» текст на кнопках без готовой разметки ── */
  $$('.nl-btn').forEach(function (el) {
    var n = el.lastChild;
    if (!n || n.nodeType !== 3 || !n.nodeValue.trim()) return;
    var t = n.nodeValue.trim(), r = document.createElement('span');
    r.className = 'roll';
    r.innerHTML = '<span></span><span aria-hidden="true"></span>';
    r.children[0].textContent = t; r.children[1].textContent = t;
    el.replaceChild(r, n);
  });

  /* ── подгонка гигантского слова под ширину ── */
  function fitGiant() {
    var g = $('.hero__giant'); if (!g) return;
    var box = g.parentElement, cs = getComputedStyle(g);
    var avail = box.clientWidth - parseFloat(getComputedStyle(box).paddingLeft) - parseFloat(getComputedStyle(box).paddingRight);
    var p = document.createElement('span');
    p.textContent = g.textContent.trim();
    p.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-size:100px;left:-9999px;top:0;' +
      'font-family:' + cs.fontFamily + ';font-weight:' + cs.fontWeight + ';letter-spacing:' + cs.letterSpacing + ';text-transform:' + cs.textTransform;
    document.body.appendChild(p);
    var w100 = p.getBoundingClientRect().width; document.body.removeChild(p);
    if (w100 > 0) g.style.fontSize = (100 * avail / w100 * 0.985).toFixed(2) + 'px';
    /* ширина одного «кадра» иллюстрации = 8 × высоты блока: так фон едет без шва */
    g.style.setProperty('--tile', Math.round(g.offsetHeight * 8) + 'px');
  }
  fitGiant();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitGiant(); if (ST) ST.refresh(); });
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(fitGiant, 120); });

  /* ── счётчик до 31.12.2026 ── */
  var cdEls = $$('[data-cd]');
  if (cdEls.length) {
    var target = new Date('2026-12-31T23:59:59+03:00').getTime();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var tick = function () {
      var ms = Math.max(0, target - Date.now());
      var v = { d: Math.floor(ms / 864e5), h: pad(Math.floor(ms % 864e5 / 36e5)), m: pad(Math.floor(ms % 36e5 / 6e4)), s: pad(Math.floor(ms % 6e4 / 1e3)) };
      cdEls.forEach(function (e) { e.textContent = v[e.getAttribute('data-cd')]; });
    };
    tick(); setInterval(tick, 1000);
  }

  /* ── раскрывающаяся «цепочка ВЭД» ── */
  $$('[data-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = document.getElementById(b.getAttribute('data-toggle')); if (!p) return;
      var open = p.classList.toggle('is-open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && animated) {
        G.fromTo(p.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .06, ease: 'power3.out' });
        if (ST) setTimeout(function () { ST.refresh(); }, 50);
      }
    });
  });

  /* ── плавный выход FAQ ── */
  $$('.faq details, .nl-faq-i').forEach(function (d) {
    d.addEventListener('toggle', function () { if (ST) ST.refresh(); });
  });

  /* ── калькулятор: примерная вилка по ставкам из data-rates ── */
  $$('[data-pcalc]').forEach(function (box) {
    var cfg; try { cfg = JSON.parse(box.getAttribute('data-rates')); } catch (e) { return; }
    var svc = $('[data-f=svc]', box), q = $('[data-f=q]', box), val = $('[data-f=val]', box), out = $('[data-out]', box), note = $('[data-note]', box), ql = $('[data-f=qlabel]', box);
    var qLab = q.closest('label'), vLab = val.closest('label');
    var fmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
    function upd() {
      var s = cfg.services[Number(svc.value)] || cfg.services[0], pct = s.type === 'percent';
      qLab.style.display = pct ? 'none' : ''; vLab.style.display = pct ? '' : 'none';
      if (!pct) ql.textContent = s.unit === 'кг' ? 'Вес, кг' : 'Количество, ' + s.unit;
      var base = parseFloat(String(pct ? val.value : q.value).replace(',', '.'));
      if (!(base > 0)) { out.textContent = '—'; note.textContent = pct ? 'Укажите стоимость товара.' : 'Укажите объём.'; return; }
      var lo = pct ? base * s.low / 100 : base * s.low, hi = pct ? base * s.high / 100 : base * s.high;
      out.textContent = fmt.format(Math.round(lo)) + ' — ' + fmt.format(Math.round(hi)) + ' ' + cfg.currency;
      note.textContent = (pct ? s.low + '–' + s.high + '% от ' + fmt.format(base) + ' ' + cfg.currency : fmt.format(base) + ' ' + s.unit + ' × ' + s.low + '–' + s.high + ' ' + cfg.currency + '/' + s.unit) + (s.days ? ' · ' + s.days : '');
    }
    box.addEventListener('input', upd); box.addEventListener('change', upd); upd();
  });

  if (!animated) { initCurtain(false); return; }

  doc.classList.add('gs');

  /* ── разбиение текста на слова ── */
  function splitWords(el) {
    var out = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (s) {
            if (!s) return;
            if (/^\s+$/.test(s)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'sp-w';
            var c2 = document.createElement('span'); c2.className = 'sp-c'; c2.textContent = s;
            w.appendChild(c2); frag.appendChild(w); out.push(c2);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') { walk(c); }
      });
    })(el);
    return out;
  }

  var splits = $$('[data-split]').map(function (el) {
    var label = el.textContent.replace(/\s+/g, ' ').trim();
    el.setAttribute('aria-label', label);
    var words = splitWords(el);
    words.forEach(function (w) { w.setAttribute('aria-hidden', 'true'); });
    G.set(words, { yPercent: 112 });
    el.style.visibility = 'visible';
    return { el: el, words: words };
  });

  function playSplit(s, delay) {
    G.to(s.words, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: { each: .045, from: 'start' }, delay: delay || 0 });
  }

  /* ── hero: вступление ── */
  var heroSplits = splits.filter(function (s) { return s.el.closest('.hero'); });
  var giant = $('.hero__giant');
  var tl = G.timeline({ defaults: { ease: 'power4.out' }, delay: .15 });
  /* clearProps обязателен: transform на шапке сделал бы её контейнером для position:fixed в мобильном меню */
  if (hdr) tl.from(hdr, { yPercent: -140, opacity: 0, duration: .9, clearProps: 'transform,opacity' }, 0);
  heroSplits.forEach(function (s, i) { tl.add(function () { playSplit(s, 0); }, .2 + i * .15); });
  if (giant) {
    G.set(giant, { clipPath: 'inset(0 0 100% 0)', yPercent: 14 });
    tl.to(giant, { clipPath: 'inset(0 0 0% 0)', yPercent: 0, duration: 1.5, ease: 'expo.out' }, .3);
  }
  var heroRows = $$('.hero [data-hero]');
  if (heroRows.length) tl.fromTo(heroRows, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .12, clearProps: 'transform' }, .85);

  /* ── прочие заголовки: по входу в экран ── */
  splits.filter(function (s) { return !s.el.closest('.hero'); }).forEach(function (s) {
    ST.create({ trigger: s.el, start: 'top 88%', once: true, onEnter: function () { playSplit(s, 0); } });
  });

  /* ── блоки: появление ── */
  $$('[data-reveal]').forEach(function (el) {
    G.fromTo(el, { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', clearProps: 'transform',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  $$('[data-stagger]').forEach(function (grp) {
    var kids = Array.prototype.slice.call(grp.children);
    G.set(kids, { opacity: 0, y: 48 });
    ST.create({ trigger: grp, start: 'top 86%', once: true, onEnter: function () {
      G.to(kids, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .09, clearProps: 'transform' });
    } });
  });

  /* ── «Путь груза»: закреплённая история — линии рисуются по мере прокрутки ── */
  var story = $('[data-story]');
  if (story) {
    var mm = G.matchMedia();
    mm.add('(min-width: 1px)', function () {
      var steps = $$('.story__step', story), navBtns = $$('.story__nav button', story), skip = $('.story__skip', story);
      story.classList.add('is-pinned');
      var drawn = steps.map(function (st) {
        var paths = $$('.story__scene path', st);
        paths.forEach(function (p) { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1'; p.style.strokeDashoffset = '1'; });
        var acc = $$('.acc', st); acc.forEach(function (a) { a.style.fillOpacity = '0'; });
        return { paths: paths, acc: acc, cap: $('.story__cap', st) };
      });
      G.set(steps, { autoAlpha: 0 });
      G.set(steps[0], { autoAlpha: 1 });
      var N = steps.length, tl = G.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: story, start: 'top top', end: '+=' + (N * 85) + '%', pin: '.story__pin', scrub: .6, anticipatePin: 1, onUpdate: function (self) { var i = Math.min(N - 1, Math.floor(self.progress * N)); navBtns.forEach(function (b, k) { b.classList.toggle('is-on', k === i); }); } }
      });
      steps.forEach(function (st, i) {
        var t = i, d = drawn[i];
        if (i > 0) tl.to(st, { autoAlpha: 1, duration: .15 }, t);
        tl.fromTo(d.cap.children, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .25, stagger: .06, ease: 'power2.out' }, t + .05);
        tl.to(d.paths, { strokeDashoffset: 0, duration: .5, stagger: { amount: .35 } }, t + .05);
        tl.to(d.acc, { fillOpacity: 1, duration: .15 }, t + .62);
        if (i < N - 1) tl.to(st, { autoAlpha: 0, duration: .15 }, t + .88);
      });
      navBtns.forEach(function (b, k) { b.addEventListener('click', function () { var st = tl.scrollTrigger; window.scrollTo({ top: st.start + (k + .3) / N * (st.end - st.start), behavior: 'smooth' }); }); });
      if (navBtns[0]) navBtns[0].classList.add('is-on');
      var onSkip = function () { window.scrollTo({ top: tl.scrollTrigger.end + 2, behavior: 'smooth' }); };
      if (skip) skip.addEventListener('click', onSkip);
      return function () {
        story.classList.remove('is-pinned');
        if (skip) skip.removeEventListener('click', onSkip);
        drawn.forEach(function (d) { d.paths.forEach(function (p) { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; }); d.acc.forEach(function (a) { a.style.fillOpacity = ''; }); });
      };
    });
  }

  /* ── «Путь груза» на телефоне и планшете: без закрепления, линии рисуются, пока блок проезжает экран ── */
  if (story) {
    var mmSmall = G.matchMedia();
    mmSmall.add('(max-width: 0px)', function () {
      var created = [];
      $$('.story__step', story).forEach(function (st) {
        var paths = $$('.story__scene path', st), acc = $$('.acc', st), cap = $('.story__cap', st);
        paths.forEach(function (p) { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1'; p.style.strokeDashoffset = '1'; });
        acc.forEach(function (a) { a.style.fillOpacity = '0'; });
        G.set(cap.children, { opacity: 0, y: 24 });
        var tl = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: st, start: 'top 82%', end: 'top 22%', scrub: .5 } });
        tl.to(paths, { strokeDashoffset: 0, duration: 1, stagger: { amount: .8 } }, 0)
          .to(acc, { fillOpacity: 1, duration: .25 }, 1)
          .to(cap.children, { opacity: 1, y: 0, duration: .5, stagger: .12, ease: 'power2.out' }, .5);
        created.push({ paths: paths, acc: acc, cap: cap });
      });
      return function () {
        created.forEach(function (d) {
          d.paths.forEach(function (p) { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; });
          d.acc.forEach(function (a) { a.style.fillOpacity = ''; });
          G.set(d.cap.children, { clearProps: 'opacity,transform' });
        });
      };
    });
  }

  /* ── полоса «маршрут»: самолёт, фура, корабль и склад едут с прокруткой ── */
  $$('.route').forEach(function (r) {
    /* каждый предмет стоит в своей ячейке и лишь слегка «едет» внутри неё — наложений нет */
    $$('img', r).forEach(function (im) {
      G.fromTo(im, { x: -28 }, { x: 28, ease: 'none', scrollTrigger: { trigger: r, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  /* ── нумерованные шаги: по очереди, сверху вниз ── */
  $$('[data-seq], .nl-steps').forEach(function (list) {
    Array.prototype.slice.call(list.children).forEach(function (row) {
      var parts = Array.prototype.slice.call(row.children);
      G.set(parts, { opacity: 0, y: 42 });
      G.set(row, { '--sl': 0 });
      ST.create({ trigger: row, start: 'top 86%', once: true, onEnter: function () {
        G.to(row, { '--sl': 1, duration: 1.1, ease: 'power3.inOut' });
        G.to(parts, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .14, clearProps: 'transform' });
      } });
    });
  });

  /* ── тёмные панели: «вырастают» при прокрутке ── */
  $$('.panel, .deadline, .final').forEach(function (p) {
    G.fromTo(p, { scale: .94, borderRadius: 56 }, { scale: 1, borderRadius: 32, ease: 'none',
      scrollTrigger: { trigger: p, start: 'top 98%', end: 'top 40%', scrub: true } });
  });

  /* ── контурный текст: параллакс ── */
  $$('.ghost, .ftr__big').forEach(function (g) {
    G.fromTo(g, { xPercent: -5 }, { xPercent: 5, ease: 'none',
      scrollTrigger: { trigger: g.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ── карточки: лёгкая реакция на курсор ── */
  if (window.matchMedia('(hover: hover)').matches) {
    $$('.cardx, .step, .nl-card').forEach(function (c) {
      c.addEventListener('pointerenter', function () { G.to(c, { y: -4, duration: .35, ease: 'power3.out' }); });
      c.addEventListener('pointerleave', function () { G.to(c, { y: 0, duration: .5, ease: 'power3.out' }); });
    });
  }

  initCurtain(true);
  window.addEventListener('load', function () { ST.refresh(); });
  /* плавный переход к якорям вручную: CSS scroll-behavior:smooth ломает пересчёт ScrollTrigger */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    var t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' });
  });
  /* картинки и шрифты догружаются и двигают блоки — пересчитываем закрепление, иначе история «слетает» */
  (function () {
    var t;
    function again() { clearTimeout(t); t = setTimeout(function () { ST.refresh(); }, 220); }
    if (window.ResizeObserver) new ResizeObserver(again).observe(document.body);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    $$('img').forEach(function (im) { if (!im.complete) im.addEventListener('load', again, { once: true }); });
  })();

  /* ── шторка при переходах между страницами ── */
  function initCurtain(withGsap) {
    var cur = $('.curtain');
    if (!cur || !withGsap) { doc.classList.remove('enter'); return; }
    var truck = $('.curtain__truck', cur);
    var parkTruck = function () { if (truck) G.set(truck, { x: 0, y: 0, xPercent: -50, yPercent: -100 }); };
    parkTruck();
    if (doc.classList.contains('enter')) {
      G.set(cur, { xPercent: 0 });
      G.to(cur, { xPercent: 105, duration: 1, ease: 'power3.inOut', delay: .05, onComplete: function () { doc.classList.remove('enter'); G.set(cur, { clearProps: 'transform' }); } });
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      if (a.target && a.target !== '_self') return;
      var u; try { u = new URL(a.href, location.href); } catch (_) { return; }
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
      e.preventDefault();
      try { sessionStorage.setItem('nl-enter', '1'); } catch (_) {}
      doc.classList.add('is-leaving');
      var go = G.timeline({ onComplete: function () { location.href = u.href; } });
      go.fromTo(cur, { xPercent: -105, x: 0 }, { xPercent: 0, x: 0, duration: .7, ease: 'power2.inOut' });
      if (truck) go.fromTo(truck, { x: -(window.innerWidth / 2 + truck.offsetWidth) }, { x: 0, duration: 1.7, ease: 'sine.inOut' }, .1);
    });
    window.addEventListener('pageshow', function (ev) {
      if (ev.persisted) { doc.classList.remove('is-leaving'); G.set(cur, { xPercent: -105 }); parkTruck(); }
    });
  }
})();

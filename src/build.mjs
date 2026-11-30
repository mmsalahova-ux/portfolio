import { mkdir, writeFile, cp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { th, ta, setLocale } from './tg.mjs';
import * as en from './content.mjs';
import * as ru from './content.ru.mjs';

const FIGMA = 'https://www.figma.com/design/ROaubHPOmsAdRWJMcg7zwc/Portfolio-MS';

// Status bar colours for screens captured from real sites (they have no status bar of their own).
const SB = {
  dark: { bg: '#07080c', fg: '#ffffff' },
  light: { bg: '#ececef', fg: '#101114' },
  pink: { bg: '#f9e1da', fg: '#1a1210' },
};
const SB_ICONS =
  '<svg viewBox="0 0 70 12" aria-hidden="true"><g fill="currentColor"><rect x="0" y="7.5" width="3" height="4" rx=".8"/><rect x="5" y="5.2" width="3" height="6.3" rx=".8"/><rect x="10" y="2.6" width="3" height="8.9" rx=".8"/><rect x="15" y=".2" width="3" height="11.3" rx=".8"/></g><path d="M31 3.2a9 9 0 0 1 12 0l-1.4 1.5a7 7 0 0 0-9.2 0zM33.4 5.9a5.6 5.6 0 0 1 7.2 0L39 7.5a3.4 3.4 0 0 0-4 0zM37 8.2l1.8 1.9-1.8 1.8-1.8-1.8z" fill="currentColor"/><rect x="47" y=".8" width="20" height="10.4" rx="3.2" fill="none" stroke="currentColor" stroke-opacity=".45"/><rect x="48.6" y="2.4" width="17" height="7.2" rx="1.9" fill="currentColor"/><path d="M68.6 4.4v3.2c.9-.3 1.4-1.1 1.4-1.6s-.5-1.3-1.4-1.6z" fill="currentColor" fill-opacity=".5"/></svg>';

// A phone drawn in CSS. The screen takes any content (image, video). Screens that already show the
// dynamic island (exported from a mockup) pass baked: true and do not get a second one. Screens captured
// from a real site get a status bar in the colour of the site's header (sb).
const mock = (device, inner, { baked = false, cls = '', sb = '' } = {}) => {
  const s = SB[sb];
  const bar = s ? `<span class="mock__sb" style="--sb:${s.bg};--sbfg:${s.fg}"><b>9:41</b>${SB_ICONS}</span>` : '';
  return `<figure class="mock mock--${device}${s ? ' has-sb' : ''}${cls ? ' ' + cls : ''}"><i class="mock__btn mock__btn--l"></i><i class="mock__btn mock__btn--r"></i><span class="mock__body"><span class="mock__screen">${bar}${inner}</span>${device === 'iphone' && !baked ? '<i class="mock__island"></i>' : ''}</span></figure>`;
};

// A laptop with a still screen.
const laptop = (src, alt, cls = '') =>
  `<figure class="laptop ${cls}"><div class="laptop__lid"><div class="shot"><img src="${src}" alt="${alt}" width="1440" height="900" loading="lazy" decoding="async"></div></div><div class="laptop__base" aria-hidden="true"></div></figure>`;

function render(C) {
  const { site, hero, services, work, about, contact, ui } = C;
  setLocale(ui.lang);

  const url = (key) =>
    key === 'email' ? `mailto:${site.email}` : key.startsWith('figma:') ? `${FIGMA}?node-id=${key.slice(6)}` : site[key] ?? key;
  const lang = (p) => (p.lang ? ` lang="${p.lang}"` : '');

  const mobileBlock = (p, desktop = false) => `
      <div class="shots shots--strip ${desktop ? 'shots--phones-d' : 'shots--mobile'}" style="--tint:${p.tint}">
        ${(desktop ? p.desktopPhones.map((n) => p.mobile[n]) : p.mobile.slice(0, p.mobileCount || p.mobile.length))
          .map((item, i) => {
            const it = typeof item === 'string' ? { img: item } : item;
            const file = existsSync(`public/img/mobile/${it.img}.webp`) ? `img/mobile/${it.img}.webp` : `img/mobile/${it.img}.jpg`;
            const alt = ta(`${p.title}, ${ui.mobileScreen} ${i + 1}`);
            const img = `<img src="${file}" alt="${alt}" width="524" height="1136" loading="lazy" decoding="async">`;
            if (it.video) return mock('iphone', `${img}<video muted loop playsinline preload="none" data-src="video/${it.video}.mp4" aria-hidden="true"></video>`, { baked: it.baked, cls: 'phone-video', sb: it.baked ? '' : p.sb });
            return mock('iphone', img, { baked: it.baked, sb: it.baked ? '' : p.sb });
          })
          .join('')}${desktop ? '' : p.webMobile.map((s, i) => laptop(`img/${s}.jpg`, ta(`${p.title}, ${ui.webScreen} ${i + 1}`), 'laptop--m')).join('')}
      </div>`;

  const actions = (p, plain) =>
    p.links.length
      ? `<div class="actions">${p.links
          .map((l, i) => `<a class="btn${!plain && i ? ' btn-ghost' : ''}" href="${url(l.href)}" target="_blank" rel="noopener">${th(l.label)}</a>`)
          .join('')}</div>`
      : '';

  const projectRow = (p, plain) => `
      <div class="project-row">
        <h3 class="project-title"${lang(p)}>${th(p.title)}</h3>
        <div class="project-body">
          <p>${th(p.text)}</p>
          ${actions(p, plain)}
        </div>
      </div>`;

  const projects = work.projects
    .map((p) =>
      p.screens
        ? `
    <article class="project" id="${p.id}">
      ${p.web ? `      <div class="shots shots--strip shots--web" style="--tint:${p.tint}">${p.web.map((s, i) => laptop(`img/figma/${s}.webp`, ta(`${p.title}, ${ui.webScreen} ${i + 1}`), 'laptop--top')).join('')}</div>
` : ''}
<div class="shots shots--strip" style="--tint:${p.tint}">
        ${p.screens
          .map((s, i) => mock(p.device || 'iphone', `<img src="img/figma/${s}.webp" alt="${ta(`${p.title}, ${ui.screen} ${i + 1}`)}" width="786" height="1704" loading="lazy" decoding="async">`))
          .join('')}
      </div>${projectRow(p, true)}
    </article>`
        : `
    <article class="project" id="${p.id}">
      <div class="shots shots--laptops">
        ${p.images
          .map((item, i) => {
            const it = typeof item === 'string' ? { img: item } : item;
            const file = existsSync(`public/img/${it.img}.jpg`) ? `img/${it.img}.jpg` : `img/${it.img}.png`;
            const alt = ta(`${p.title}, ${ui.screen} ${i + 1}`);
            const live = it.live
              ? ` data-live="${it.live}" data-mode="${it.mode || 'load'}"${it.target ? ` data-target="${it.target}"` : ''}${it.span ? ` data-span="${it.span}"` : ''}${it.hold ? ` data-hold="${it.hold}"` : ''}${it.offset ? ` data-offset="${it.offset}"` : ''} data-title="${alt}"`
              : '';
            const stage = it.live ? '<div class="live-stage" aria-hidden="true"></div>' : '';
            return `<figure class="laptop"><div class="laptop__lid"><div class="shot${it.live ? ' shot-live' : ''}"${live}><img src="${file}" alt="${alt}" width="1440" height="900" loading="lazy" decoding="async">${stage}</div></div><div class="laptop__base" aria-hidden="true"></div></figure>`;
          })
          .join('')}
      </div>${p.desktopPhones ? mobileBlock(p, true) : ''}${p.mobile ? mobileBlock(p) : ''}${projectRow(p, false)}
    </article>`,
    )
    .join('');

  const education = `
  <div class="edu">
    <h3 class="label">${th(about.education.heading)}</h3>
    <ul class="timeline">${about.education.items
      .map(
        (i) =>
          `<li><span class="when">${th(i.when)}</span><div><strong>${th(i.role)}</strong><p><a class="link" href="${site.studyKvo}" target="_blank" rel="noopener">${th(i.school)}</a></p></div></li>`,
      )
      .join('')}</ul>
  </div>`;

  const other = ui.lang === 'en' ? 'ru' : 'en';

  return `<!doctype html>
<html lang="${ui.lang}" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${ta(site.title)}</title>
<meta name="description" content="${ta(site.description)}">
<meta name="theme-color" content="#ffffff">
<link rel="alternate" hreflang="${other}" href="${ui.switchHref}">
<link rel="icon" type="image/png" sizes="64x64" href="favicon.png">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<script>try{var t=localStorage.getItem('ms-theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="preload" href="fonts/inter-tight-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css">
</head>
<body>
<header class="bar">
  <a class="brand" href="#top" aria-label="${ta(site.name)}, ${ta(ui.backToTop)}">${th(site.mark)}</a>
  <a class="navlink" href="#work">${th(ui.work)}</a>
  <button class="theme" type="button" aria-label="${ta(ui.toDark)}" data-aria-dark="${ta(ui.toDark)}" data-aria-light="${ta(ui.toLight)}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.8a8.2 8.2 0 0 0 0 16.4z" fill="currentColor"/></svg>
    <span class="theme-label" data-dark="${th(ui.dark)}" data-light="${th(ui.light)}">${th(ui.dark)}</span>
  </button>
  <a class="navlink" href="#about">${th(ui.about)}</a>
  <a class="navlink talk" href="${site.telegram}" target="_blank" rel="noopener">${th(hero.cta)}</a>
  <a class="lang" href="${ui.switchHref}" hreflang="${ui.switchLang}" lang="${ui.switchLang}" aria-label="${ta(ui.switchAria)}">${ui.switchLabel}</a>
</header>

<main id="top">
  <section class="hero" aria-label="${ta(ui.intro)}">
    <canvas id="butterfly" aria-hidden="true"></canvas>
    <div class="wrap hero-grid">
      <h1 class="tagline" data-intro>${th(hero.tagline)}</h1>
      <div class="hero-bottom">
        <div class="name" aria-hidden="true"><span id="bigname">${th(site.nameCaps)}</span></div>
      </div>
      <span class="sr-only">${th(site.name)}</span>
    </div>
  </section>

  <section class="services" aria-labelledby="s-h">
    <div class="wrap">
      <h2 id="s-h" class="h2">${th(services.heading)}</h2>
      <p class="lead">${th(services.lead)}</p>
      <ul class="steps">${services.steps
        .map((s) => `<li class="step"><h3>${th(s.title)}</h3><p>${th(s.text)}</p></li>`)
        .join('')}</ul>
      <ul class="tools" aria-label="${ta(ui.tools)}">${services.tools.map((t) => `<li>${th(t)}</li>`).join('')}</ul>
    </div>
  </section>

  <section class="work" id="work" aria-labelledby="w-h">
    <div class="wrap">
      <h2 id="w-h" class="h2">${th(work.heading)}</h2>
      ${projects}
    </div>
  </section>

  <section class="about" id="about" aria-labelledby="a-h">
    <div class="wrap">
      <h2 id="a-h" class="h2">${th(about.heading)}</h2>
      <div class="about-top">
        <div class="about-text">${about.text.map((t) => `<p>${th(t)}</p>`).join('')}</div>
        <figure class="portrait"><img src="img/maryam.jpg" alt="${ta(about.photoAlt)}" width="960" height="1280" loading="lazy" decoding="async"></figure>
      </div>
      ${education}
    </div>
  </section>
</main>

<footer class="contact" id="contact">
  <div class="wrap">
    <p class="contact-lead">${contact.heading.map((l) => (Array.isArray(l) ? l.map(th).join('<br class="br-m"> ') : th(l))).join('<br>')} <a class="mail" href="mailto:${site.email}">${site.email}</a></p>
    <ul class="links">${contact.links
      .map((l) => `<li><a class="btn btn-ghost" href="${url(l.href)}" ${l.href === 'email' ? '' : 'target="_blank" rel="noopener"'}>${th(l.label)}</a></li>`)
      .join('')}</ul>
    <div class="mark foot-mark" aria-hidden="true"><span id="footname">${th(site.mark)}</span></div>
  </div>
</footer>

<script src="vendor/gsap.min.js"></script>
<script src="main.js"></script>
<script src="butterfly.js"></script>
<script src="live.js"></script>
<script src="video.js"></script>
</body>
</html>
`;
}

// A page in /ru/ is one level deeper: every relative asset reference gets a "../" in front.
const deeper = (html) =>
  html.replace(/\b(src|href|data-src|data-live)="(?!https?:|#|mailto:|\.\.\/|\/|data:)([^"]+)"/g, '$1="../$2"');

await rm('dist', { recursive: true, force: true });
await mkdir('dist/ru', { recursive: true });
await writeFile('dist/index.html', render(en));
await writeFile('dist/ru/index.html', deeper(render(ru)));
await cp('public', 'dist', { recursive: true });
for (const f of ['styles.css', 'main.js', 'butterfly.js', 'live.js', 'video.js']) await cp(`src/${f}`, `dist/${f}`);
console.log('built dist/index.html and dist/ru/index.html');

// src/components/christmas/christmas-snow.js — Hope Community Church
// The falling snow and its ❄ on/off button, plus keeping the banner's
// "in 6 days" / "on now" fresh while a page stays open. Included by
// ChristmasSiteLayer.astro only while the season is on.
(function () {
  // ── Keep "in 6 days" / "on now" up to date while a page stays open ──
  if (window.hopeXmas) setInterval(() => window.hopeXmas.refresh(), 30000);

  // ── Snow ──────────────────────────────────────────────────────────────
  const canvas = document.querySelector('canvas.xmas-snow');
  const toggle = document.querySelector('.xmas-snow-toggle');
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (canvas && toggle) {
    const ctx = canvas.getContext('2d');
    let flakes = [];
    let width = 0;
    let height = 0;
    let rafId = 0;
    let last = 0;

    const wanted = () =>
      root.getAttribute('data-xmas') !== 'off' &&
      !root.classList.contains('xmas-no-snow') &&
      !reduceMotion.matches &&
      !document.hidden;

    const makeFlake = (anywhere) => {
      const r = 0.8 + Math.random() * Math.random() * 2.6; // mostly small, a few big
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -6,
        r,
        vy: 14 + r * 13 + Math.random() * 8, // px per second — big flakes fall faster
        sway: 6 + Math.random() * 16,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      // EDIT: christmas snow — how much snow. Bigger number = fewer flakes.
      const count = Math.min(70, Math.round((width * height) / 20000));
      while (flakes.length < count) flakes.push(makeFlake(true));
      flakes.length = count;
    };

    // EDIT: christmas snow — the dark parts of the site where snow shows.
    // It falls over the whole window but is only drawn inside these, so it
    // never speckles the light reading areas. Add or remove selectors freely.
    const SNOW_AREAS =
      '.xmas-ribbon, .xmas-feature, .hero, .times-strip, .wo-hero, .wo-activities-section, .wo-cta-section, .hire-banner, .page-hero, .page-heading, .footer';
    let areas = [];
    const findAreas = () => {
      areas = Array.from(document.querySelectorAll(SNOW_AREAS));
    };

    const frame = (t) => {
      rafId = 0;
      if (!ctx || !wanted()) {
        ctx?.clearRect(0, 0, width, height);
        return;
      }
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016;
      last = t;
      ctx.clearRect(0, 0, width, height);

      // only the snow areas that are on screen right now
      ctx.save();
      ctx.beginPath();
      let anyVisible = false;
      for (const el of areas) {
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < height && r.width > 0) {
          ctx.rect(r.left, r.top, r.width, r.height);
          anyVisible = true;
        }
      }
      ctx.clip();

      for (const f of flakes) {
        f.y += f.vy * dt;
        f.phase += dt * 0.9;
        if (f.y > height + 6) Object.assign(f, makeFlake(false));
        if (!anyVisible) continue;
        const x = f.x + Math.sin(f.phase) * f.sway;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + f.r * 0.16})`;
        ctx.fill();
      }
      ctx.restore();
      rafId = requestAnimationFrame(frame);
    };

    const start = () => {
      if (!rafId && wanted()) {
        last = 0;
        rafId = requestAnimationFrame(frame);
      }
    };

    const syncToggle = () => {
      const on = !root.classList.contains('xmas-no-snow');
      toggle.setAttribute('aria-pressed', String(on));
      toggle.title = on ? 'Turn the snow off' : 'Turn the snow on';
    };

    toggle.addEventListener('click', () => {
      const turnOff = !root.classList.contains('xmas-no-snow');
      root.classList.toggle('xmas-no-snow', turnOff);
      try {
        localStorage.setItem('hope-xmas-snow', turnOff ? 'off' : 'on');
      } catch (e) {
        /* private browsing — the choice just isn't remembered */
      }
      syncToggle();
      start();
    });

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', start);
    reduceMotion.addEventListener?.('change', start);
    resize();
    findAreas();
    syncToggle();
    start();
  }
})();

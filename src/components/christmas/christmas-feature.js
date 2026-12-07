// src/components/christmas/christmas-feature.js — Hope Community Church
// The moving parts of the "Christmas at Hope" section: the entrance as it
// scrolls into view, the countdown, the "Add to calendar" menus and the
// Share button. Placed at the very end of the section by
// ChristmasFeature.astro (only while the season is on), so it finds its
// own section through document.currentScript.
(function () {
  // this script sits at the end of its own section
  [document.currentScript && document.currentScript.closest('.xmas-feature')].forEach((section) => {
    if (!section) return;
    // ── Entrance: the star rises and the cards settle in, once, when the
    //    section first scrolls into view. ──
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            section.classList.add('is-visible');
            io.disconnect();
          }
        },
        { threshold: 0.12 },
      );
      io.observe(section);
    } else {
      section.classList.add('is-visible');
    }

    // ── Countdown to the next service ──
    const wrap = section.querySelector('[data-xmas-list]');
    const tiles = section.querySelector('[data-xmas-countdown]');
    const titleEl = section.querySelector('[data-xmas-countdown-title]');
    const nextEl = section.querySelector('.xmas-countdown-next');
    const pad = (n) => String(n).padStart(2, '0');
    let lastEnd = 0;

    const tick = () => {
      if (!wrap || !tiles) return;
      const current = wrap.querySelector('.xmas-event.is-current');
      // a service has just finished — move everything on to the next one
      if (lastEnd && Date.now() >= lastEnd) window.hopeXmas?.refresh();
      if (!current) return;
      const start = Number(current.dataset.xmasStart);
      lastEnd = Number(current.dataset.xmasEnd);
      if (titleEl) titleEl.textContent = current.dataset.title || '';
      const left = Math.max(0, start - Date.now());
      wrap.classList.toggle('is-on-now', left === 0);
      if (nextEl) nextEl.textContent = left === 0 ? 'Now on' : 'Next up';
      const s = Math.floor(left / 1000);
      const values = {
        d: String(Math.floor(s / 86400)),
        h: pad(Math.floor((s % 86400) / 3600)),
        m: pad(Math.floor((s % 3600) / 60)),
        s: pad(s % 60),
      };
      tiles.querySelectorAll('[data-unit]').forEach((el) => {
        const v = values[el.dataset.unit || ''];
        if (el.textContent !== v) el.textContent = v;
      });
      tiles.setAttribute(
        'aria-label',
        `${current.dataset.title} starts ${window.hopeXmas ? window.hopeXmas.when(start, Date.now()) : ''}`,
      );
    };
    tick();
    setInterval(tick, 1000);

    // ── "Add to calendar": only one menu open at a time; a tap elsewhere closes it ──
    const menus = section.querySelectorAll('.xmas-addcal');
    menus.forEach((d) =>
      d.addEventListener('toggle', () => {
        if (d.open) menus.forEach((o) => o !== d && (o.open = false));
        // lift this card above the ones below it, so its menu isn't hidden
        d.closest('.xmas-event')?.classList.toggle('has-open-menu', d.open);
      }),
    );
    document.addEventListener('click', (e) => {
      menus.forEach((d) => {
        if (d.open && !d.contains(e.target)) d.open = false;
      });
    });

    // ── Share: the phone's own share sheet, or copy the link on computers ──
    const share = section.querySelector('.xmas-share');
    const shareText = section.querySelector('.xmas-share-text');
    const url = new URL('/whats-on/#christmas', window.location.origin).href;
    if (share && (navigator.share || navigator.clipboard)) {
      share.hidden = false;
      share.addEventListener('click', async () => {
        const title =
          section.querySelector('.xmas-title')?.textContent?.trim() ?? 'Christmas at Hope';
        try {
          if (navigator.share) {
            await navigator.share({ title, text: `${title} — you're warmly invited!`, url });
          } else {
            await navigator.clipboard.writeText(url);
            if (shareText) {
              shareText.textContent = 'Link copied ✓';
              setTimeout(() => (shareText.textContent = 'Share with a friend'), 2500);
            }
          }
        } catch (err) {
          /* the visitor closed the share menu — nothing to do */
        }
      });
    }
  });
})();

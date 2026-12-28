// src/components/new-year/new-year-countdown.js — Hope Community Church
// The words of the New Year section: the countdown, the last ten seconds, the
// change to the greeting and prayer at midnight, and the "Pause" and "Play it
// again" buttons. The section stays hidden until this has run without a hitch
// (its last line), so the numbers are right from the start, and if it can't
// run, visitors get the normal homepage. The moving picture is separate
// (new-year-scene.js) and nothing here depends on it.
(function () {
  var ny = window.hopeNewYear;
  var section = document.querySelector('.ny-scene');
  if (!ny || !section) return;

  function find(name) {
    return section.querySelector('[data-ny="' + name + '"]');
  }
  function write(el, text) {
    if (el && el.textContent !== text) el.textContent = text;
  }
  function clockNow() {
    return window.performance && performance.now ? performance.now() : Date.now();
  }
  // Private browsing can refuse storage; the page simply doesn't remember then.
  function remember(store, key, value) {
    try {
      if (value === undefined) return window[store].getItem(key);
      window[store].setItem(key, value);
    } catch (e) {}
    return null;
  }

  // ── The countdown ───────────────────────────────────────────────────────
  var units = ['days', 'hours', 'minutes', 'seconds'].map(function (name) {
    var number = find(name);
    return { name: name, number: number, box: number.parentNode, label: number.nextElementSibling };
  });
  var clock = find('clock');
  var final = find('final');
  var lastFinal = '';

  function countDown(now) {
    // the second that is about to finish still counts, so it reads "1" for the
    // whole of the last second and never shows a zero
    var left = Math.max(0, Math.ceil((ny.midnight - now) / 1000));
    var parts = [
      Math.floor(left / 86400),
      Math.floor(left / 3600) % 24,
      Math.floor(left / 60) % 60,
      left % 60,
    ];
    var started = false;
    units.forEach(function (unit, i) {
      // finished units drop away: no "0 days" on New Year's Eve
      started = started || parts[i] > 0 || i === 3;
      unit.box.hidden = !started;
      write(unit.number, String(parts[i]));
      write(unit.label, parts[i] === 1 ? unit.name.slice(0, -1) : unit.name);
    });

    var isFinal = left <= 10 && left > 0;
    section.classList.toggle('is-final', isFinal);
    if (isFinal && String(left) !== lastFinal) {
      lastFinal = String(left);
      write(final, lastFinal);
      // restarts the number's little entrance
      final.style.animation = 'none';
      void final.offsetWidth;
      final.style.animation = '';
    }
    clock.setAttribute(
      'aria-label',
      section.getAttribute('data-year') + ' begins in ' + sentence(parts),
    );
  }

  // "3 days and 5 hours" — for screen readers, without reading out every second
  function sentence(parts) {
    var said = [];
    ['day', 'hour', 'minute'].forEach(function (name, i) {
      if (parts[i] && said.length < 2)
        said.push(parts[i] + ' ' + name + (parts[i] === 1 ? '' : 's'));
    });
    return said.join(' and ') || 'less than a minute';
  }

  // Phones dim their screens after half a minute or so, which would spoil the
  // last few minutes. This asks the phone to stay awake until just after
  // midnight. Some only agree straight after a tap, so it asks then as well; if
  // the answer is no, nothing else changes.
  var awake = null;
  function stayAwake() {
    var left = ny.midnight - ny.now();
    if (awake || left < 0 || left > 300000 || document.hidden || !navigator.wakeLock) return;
    awake = {};
    navigator.wakeLock.request('screen').then(
      function (lock) {
        awake = lock;
        lock.addEventListener('release', function () {
          awake = null;
        });
      },
      function () {
        awake = null;
      },
    );
  }
  function letSleep() {
    if (awake && awake.release) awake.release();
  }
  document.addEventListener('click', stayAwake);

  // ── Midnight ────────────────────────────────────────────────────────────
  var shown = '';

  // Starts the sunrise. "wait" is how long the night holds first.
  function dawn(wait) {
    ny.dawnAt = clockNow() + wait;
    section.classList.remove('is-dawning', 'is-settled');
    void section.offsetWidth;
    section.style.setProperty('--ny-wait', wait + 'ms');
    section.classList.add('is-dawning');
    if (ny.redraw) ny.redraw();
  }

  function settle() {
    ny.dawnAt = -1e7; // long finished
    section.classList.add('is-settled');
  }

  ny.watch(function (phase, now) {
    if (phase === 'before') {
      if (shown === 'after') {
        // the phone's clock was fast and has just been put right
        ny.dawnAt = null;
        section.classList.remove('is-dawning', 'is-settled');
        if (ny.redraw) ny.redraw();
      }
      countDown(now);
      if (ny.midnight - now < 300000) stayAwake();
    } else if (phase === 'after' && shown !== 'after') {
      // in a pocket, or another tab? Save the sunrise until they're looking
      if (document.hidden) return;
      if (shown === 'before') {
        // the page was open as the year turned: this is the big moment
        section.classList.remove('is-final');
        dawn(now - ny.midnight < 3000 ? 0 : 900);
        write(
          find('said'),
          section.getAttribute('data-greeting') +
            ', and welcome to ' +
            section.getAttribute('data-year'),
        );
        remember('sessionStorage', 'hope-new-year', 'seen');
        setTimeout(letSleep, 60000);
      } else if (remember('sessionStorage', 'hope-new-year') === 'seen') {
        settle();
      } else {
        dawn(1100);
        remember('sessionStorage', 'hope-new-year', 'seen');
      }
    }
    shown = phase;
  });

  // If someone is reading further down the page when the section changes height
  // or goes, keep what they're reading where it is. new-year-head.js calls this
  // just before it changes the page.
  ny.changing = function () {
    var below = section.nextElementSibling;
    var before = below ? below.getBoundingClientRect().top : 1;
    if (before > 0) return;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var moved = below.getBoundingClientRect().top - before;
        if (Math.abs(moved) < 2) return; // the browser already did it
        var root = document.documentElement;
        root.style.scrollBehavior = 'auto';
        window.scrollBy(0, moved);
        root.style.scrollBehavior = '';
      });
    });
  };

  // ── The two small buttons ───────────────────────────────────────────────
  var pause = find('pause');
  var pauseText = find('pause-text');
  ny.paused = remember('localStorage', 'hope-new-year-motion') === 'off';

  function showPause() {
    section.classList.toggle('is-paused', ny.paused);
    write(pauseText, ny.paused ? 'Play animation' : 'Pause animation');
  }
  showPause();

  pause.addEventListener('click', function () {
    ny.paused = !ny.paused;
    remember('localStorage', 'hope-new-year-motion', ny.paused ? 'off' : 'on');
    showPause();
    if (ny.redraw) ny.redraw();
  });

  find('again').addEventListener('click', function () {
    if (ny.paused) {
      ny.paused = false;
      remember('localStorage', 'hope-new-year-motion', 'on');
      showPause();
    }
    section.scrollIntoView();
    dawn(700);
  });

  // If the moving picture hasn't started by now (a slow signal, or it can't run
  // here), show the still version. The moving one takes over if it does arrive.
  setTimeout(function () {
    if (!section.classList.contains('is-live')) section.classList.add('is-flat');
  }, 6000);

  section.classList.add('is-ready');
})();

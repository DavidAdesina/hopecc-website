// src/components/new-year/new-year-head.js — Hope Community Church
// Runs in <head> before the page is drawn (NewYearHead.astro puts it there,
// with nyFrom / nyMidnight / nyUntil defined just before it). It marks the
// page "off", "before" or "after" (midnight) and keeps that right for as long
// as the page stays open. Everything New Year is hidden unless this says so,
// so if it can't run, visitors simply see the normal website.
(function () {
  var root = document.documentElement;
  var watchers = [];
  var shift = 0;
  var timer = 0;

  // EDIT: new year preview — add one of these to the end of the homepage
  // address to see any moment early: ?new-year=countdown, ?new-year=midnight
  // (starts 15 seconds before), ?new-year=prayer, ?new-year=off. It only
  // changes the page for the person who typed it, and stops working once the
  // New Year look is over.
  try {
    var asked = /[?&]new-year=([a-z]+)/.exec(window.location.search);
    var preview =
      asked &&
      {
        countdown: Math.max(nyFrom, nyMidnight - 266400000),
        midnight: nyMidnight - 15000,
        prayer: nyMidnight + 3600000,
        off: nyUntil,
      }[asked[1]];
    if (preview && Date.now() < nyUntil) shift = preview - Date.now();
  } catch (e) {}

  function now() {
    return Date.now() + shift;
  }

  function phase() {
    var t = now();
    if (!(t >= nyFrom && t < nyUntil)) return 'off';
    return t < nyMidnight ? 'before' : 'after';
  }

  // Runs on every whole second. Working from the real clock each time (rather
  // than counting ticks) means a phone that has been asleep catches straight up.
  function beat() {
    clearTimeout(timer);
    var current = phase();
    if (root.getAttribute('data-new-year') !== current) {
      try {
        if (window.hopeNewYear) window.hopeNewYear.changing();
      } catch (e) {} // only the homepage has anything to do here
      root.setAttribute('data-new-year', current);
    }
    for (var i = 0; i < watchers.length; i++) {
      try {
        watchers[i](current, now());
      } catch (e) {
        // one broken part must never stop the clock for the others
        if (window.console) console.warn('[new-year]', e);
      }
    }
    // nothing left to do once it's over
    if (now() < nyUntil) timer = setTimeout(beat, 1000 - (now() % 1000) + 4);
  }

  window.hopeNewYear = {
    from: nyFrom,
    midnight: nyMidnight,
    until: nyUntil,
    now: now,
    phase: phase,
    watch: function (fn) {
      watchers.push(fn);
      fn(phase(), now());
    },
  };

  beat();
  // waking up, switching back to the tab, or the Back button
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) beat();
  });
  window.addEventListener('pageshow', beat);
  window.addEventListener('focus', beat);
})();

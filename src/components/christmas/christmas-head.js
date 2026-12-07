// src/components/christmas/christmas-head.js — Hope Community Church
// Runs in <head> before the page is drawn (ChristmasHead.astro puts it there,
// with xmasFrom / xmasUntil — the season's start and end — defined just
// before it). Marks the page Christmas "on" or "off" by today's date, and
// provides window.hopeXmas for the banner and the Christmas sections.
(function () {
  var xmasRoot = document.documentElement;
  var xmasNow = Date.now();
  xmasRoot.setAttribute('data-xmas', xmasNow >= xmasFrom && xmasNow < xmasUntil ? 'on' : 'off');
  xmasRoot.classList.add('xmas-js');
  try {
    if (localStorage.getItem('hope-xmas-snow') === 'off') xmasRoot.classList.add('xmas-no-snow');
  } catch (e) {}

  // Shared by the banner and the Christmas sections: in every list
  // marked data-xmas-list, hide services that have finished, mark the
  // next one "is-current", and fill in "today" / "tomorrow" /
  // "in 6 days" / "on now". Called straight after each list (before
  // it's drawn) and again every 30 seconds while the page is open.
  window.hopeXmas = {
    when: function (start, now) {
      if (now >= start) return 'on now';
      var a = new Date(now);
      var b = new Date(start);
      var days = Math.round(
        (new Date(b.getFullYear(), b.getMonth(), b.getDate()) -
          new Date(a.getFullYear(), a.getMonth(), a.getDate())) /
          864e5,
      );
      if (days <= 0) return 'today';
      if (days === 1) return 'tomorrow';
      return 'in ' + days + ' days';
    },
    refresh: function () {
      var now = Date.now();
      var lists = document.querySelectorAll('[data-xmas-list]');
      for (var i = 0; i < lists.length; i++) {
        var items = lists[i].querySelectorAll('[data-xmas-end]');
        var current = null;
        for (var j = 0; j < items.length; j++) {
          var item = items[j];
          var over = now >= Number(item.getAttribute('data-xmas-end'));
          item.classList.toggle('is-over', over);
          item.classList.remove('is-current');
          if (!over && !current) current = item;
          var whenEl = item.querySelector('[data-xmas-when]');
          if (whenEl)
            whenEl.textContent = window.hopeXmas.when(
              Number(item.getAttribute('data-xmas-start')),
              now,
            );
        }
        if (current) current.classList.add('is-current');
        lists[i].classList.toggle('is-finished', !current);
      }
    },
  };
})();

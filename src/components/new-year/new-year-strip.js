// src/components/new-year/new-year-strip.js — Hope Community Church
// Keeps the slim strip's "3 days and 5 hours" and its gold line up to date.
(function () {
  var ny = window.hopeNewYear;
  var strip = document.querySelector('.ny-strip');
  if (!ny || !strip) return;
  var words = strip.querySelector('[data-ny-left]');

  function count(n, name) {
    return n + ' ' + name + (n === 1 ? '' : 's');
  }

  ny.watch(function (phase, now) {
    if (phase !== 'before') {
      strip.style.setProperty('--ny-gone', '1');
      return;
    }
    var left = Math.max(1, Math.ceil((ny.midnight - now) / 1000));
    var days = Math.floor(left / 86400);
    var hours = Math.floor(left / 3600) % 24;
    var minutes = Math.floor(left / 60) % 60;
    var text;
    if (days) text = count(days, 'day') + (hours ? ' and ' + count(hours, 'hour') : '');
    else if (hours)
      text = count(hours, 'hour') + (minutes ? ' and ' + count(minutes, 'minute') : '');
    else if (minutes) text = count(minutes, 'minute');
    else text = count(left, 'second');
    if (words.textContent !== text) words.textContent = text;
    strip.style.setProperty('--ny-gone', String(1 - (ny.midnight - now) / (ny.midnight - ny.from)));
  });
})();

// src/lib/new-year.js — Hope Community Church
// ─────────────────────────────────────────────────────────────────────────
// WHAT THIS FILE DOES
//   The single place that reads src/data/new-year.json (editable in Decap
//   CMS under "New Year") and works out the three moments that matter, as
//   exact points in time:
//     • showFrom  — the New Year look appears (start of that day)
//     • midnight  — 1 January of "year": the countdown ends and the
//                   greeting and prayer take over
//     • showUntil — everything disappears and the site is back to normal
//                   (start of that day)
//
//   Used by everything in src/components/new-year/. Nothing else reads
//   new-year.json.
//
// HOW IT SWITCHES ITSELF OFF (no one has to remember)
//   The switching happens in the visitor's browser, because the site is only
//   rebuilt when someone publishes a change. The first build after
//   "showUntil" also leaves every trace of it out of the pages.
//   "enabled": false (the tick-box in /admin) takes it all down on the next
//   deploy, about a minute later.
//
// SAFETY RULE
//   Like Christmas, this fails CLOSED: if a date is missing or makes no
//   sense, the New Year parts are left out, with a warning in the build log,
//   rather than breaking the build. A missing countdown is harmless; a broken
//   build stops every other CMS edit from going live.
// ─────────────────────────────────────────────────────────────────────────
import data from '../data/new-year.json';

const DAY = 86400000;
const off = { live: false };

function warn(message) {
  console.warn(`[new-year] ${message} — New Year section left out of this build.`);
}

// "2026-12-28" → the first moment of that day. The dates are UK dates, and
// between November and February UK time IS universal time, so no clock-change
// sums are needed (build() rejects anything outside those months).
function startOfDay(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(text ?? '').trim());
  if (!m) return null;
  const [y, mo, d] = m.slice(1).map(Number);
  const ms = Date.UTC(y, mo - 1, d);
  const check = new Date(ms);
  // turns away impossible dates such as 31 February
  return check.getUTCMonth() === mo - 1 && check.getUTCDate() === d ? ms : null;
}

const text = (value, fallback = '') => String(value ?? '').trim() || fallback;

// Each line typed in /admin is a line on the page; blank lines are ignored.
const lines = (value) =>
  text(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

export function build(source = data, now = Date.now()) {
  try {
    if (!source || source.enabled !== true) return off;

    const year = Number(source.year);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      warn('"year" must be a year such as 2027');
      return off;
    }
    const midnightMs = Date.UTC(year, 0, 1);
    const fromMs = startOfDay(source.showFrom);
    const untilMs = startOfDay(source.showUntil);
    if (fromMs === null || untilMs === null) {
      warn('"showFrom" / "showUntil" must be dates like 2026-12-28');
      return off;
    }
    if (fromMs >= midnightMs || untilMs <= midnightMs) {
      warn(`"showFrom" must be before 1 January ${year} and "showUntil" after it`);
      return off;
    }
    if (midnightMs - fromMs > 60 * DAY || untilMs - midnightMs > 58 * DAY) {
      warn('"showFrom" / "showUntil" are too far from New Year');
      return off;
    }
    // It's over — leave it out of the build completely.
    if (now >= untilMs) return off;

    return {
      live: true,
      year,
      fromMs,
      midnightMs,
      untilMs,
      countdownTitle: text(source.countdownTitle, 'A new year is dawning'),
      countdownVerse: lines(source.countdownVerse),
      countdownVerseRef: text(source.countdownVerseRef),
      greeting: text(source.greeting, 'Happy New Year'),
      prayerTitle: text(source.prayerTitle),
      prayer: lines(source.prayer),
      verse: lines(source.verse),
      verseRef: text(source.verseRef),
    };
  } catch (err) {
    warn(`new-year.json couldn't be read (${err?.message ?? err})`);
    return off;
  }
}

export const newYear = build();

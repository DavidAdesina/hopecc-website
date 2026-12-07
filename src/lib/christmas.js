// src/lib/christmas.js — Hope Community Church
// ─────────────────────────────────────────────────────────────────────────
// WHAT THIS FILE DOES
//   The single place that reads src/data/christmas.json (editable in Decap
//   CMS under "Christmas at Hope") and turns it into what the Christmas
//   components need: whether the season is on, and each service with its
//   date already written out ("Sunday 13th December", "4pm") and its start
//   and end as exact moments in time.
//
//   Used by everything in src/components/christmas/ and by
//   src/pages/christmas/[slug].ics.js. Nothing else reads christmas.json.
//
// HOW IT SWITCHES ITSELF OFF (no one has to remember)
//   • Each service disappears from the site by itself once it has finished
//     (its start time + "hours").
//   • The whole Christmas look — banner, snow, the homepage and What's On
//     sections — disappears by itself at the start of "showUntil" (UK time).
//   • Both happen in the visitor's browser (a tiny script compares the
//     clock with the times worked out here), because the site is only
//     rebuilt when someone publishes a change. The next build after
//     "showUntil" also leaves the Christmas parts out of the pages entirely.
//   • "enabled": false (the tick-box in /admin) switches everything off
//     straight away, on the next deploy (about a minute).
//
// SAFETY RULE
//   Unlike the Mission switches, this fails CLOSED: if christmas.json is
//   missing a field or has a date in the wrong format, the Christmas parts
//   are simply left out (with a warning in the build log) rather than
//   breaking the build. A missing Christmas banner is harmless; a broken
//   build stops every other CMS edit from going live.
// ─────────────────────────────────────────────────────────────────────────
import data from '../data/christmas.json';

const TIME_ZONE = 'Europe/London';
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/;
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const CHURCH_ADDRESS = 'Hope Community Church, Deveron Way, Hinckley LE10 0XD';

function warn(message, what = 'Christmas section') {
  console.warn(`[christmas] ${message} — ${what} left out of this build.`);
}

// How far UK clock time is ahead of UTC (0 in winter, 60 in summer) at a
// given moment. Lets a date typed as UK time become an exact moment,
// whatever time zone the build machine (or a visitor abroad) is in.
function londonOffsetMinutes(utcMs) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(utcMs));
  const get = (type) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return Math.round((asUtc - utcMs) / 60000);
}

// "2026-12-13T16:00" (UK time) → { ms, y, mo, d, h, mi }. Returns null if
// the text isn't in that shape.
function parseUkTime(text) {
  const m = DATE_RE.exec(String(text ?? '').trim());
  if (!m) return null;
  const [y, mo, d, h = 0, mi = 0] = m
    .slice(1)
    .map((v) => (v === undefined ? undefined : Number(v)));
  const naive = Date.UTC(y, mo - 1, d, h ?? 0, mi ?? 0);
  // Two passes so a time right next to a clock change still lands correctly.
  let ms = naive - londonOffsetMinutes(naive) * 60000;
  ms = naive - londonOffsetMinutes(ms) * 60000;
  return { ms, y, mo, d, h: h ?? 0, mi: mi ?? 0 };
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// 16:00 → "4pm", 10:30 → "10:30am", 12:00 → "12 noon"
function timeLabel(h, mi) {
  if (h === 12 && mi === 0) return '12 noon';
  const suffix = h < 12 ? 'am' : 'pm';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return mi === 0 ? `${h12}${suffix}` : `${h12}:${String(mi).padStart(2, '0')}${suffix}`;
}

function slugify(text) {
  return (
    String(text)
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'event'
  );
}

function build(now = Date.now()) {
  const off = { live: false, events: [] };
  try {
    if (!data || data.enabled !== true) return off;

    const from = parseUkTime(data.showFrom);
    const until = parseUkTime(data.showUntil);
    if (!from || !until) {
      warn('"showFrom" / "showUntil" must be dates like 2026-12-01');
      return off;
    }
    // The season is over — leave it out of the build completely.
    if (now >= until.ms) return off;

    const slugsSeen = new Set();
    const events = (Array.isArray(data.events) ? data.events : [])
      .map((e) => {
        const start = parseUkTime(e?.start);
        if (!start || !e?.title) {
          warn(
            `a service has no name, or its start isn't like 2026-12-13T16:00 (${JSON.stringify(e)})`,
            'that one service',
          );
          return null;
        }
        const hours = Number(e.hours) > 0 ? Number(e.hours) : 1.5;
        const endMs = start.ms + hours * 3600000;
        let slug = `${slugify(e.title)}-${start.y}`;
        while (slugsSeen.has(slug)) slug += '-2';
        slugsSeen.add(slug);
        const weekday = DAYS[new Date(Date.UTC(start.y, start.mo - 1, start.d)).getUTCDay()];
        const month = MONTHS[start.mo - 1];
        return {
          slug,
          title: String(e.title).trim(),
          description: String(e.description ?? '').trim(),
          startMs: start.ms,
          endMs,
          weekday,
          weekdayShort: weekday.slice(0, 3),
          day: start.d,
          month,
          monthShort: month.slice(0, 3),
          time: timeLabel(start.h, start.mi),
          // "Sunday 13th December" — as on the printed flyer
          dateLong: `${weekday} ${ordinal(start.d)} ${month}`,
          // "Sun 13 Dec" — for the slim banner
          dateShort: `${weekday.slice(0, 3)} ${start.d} ${month.slice(0, 3)}`,
        };
      })
      .filter(Boolean)
      // services that had already finished when the site was built are left out
      .filter((e) => e.endMs > now)
      .sort((a, b) => a.startMs - b.startMs);

    return {
      live: true,
      showFromMs: from.ms,
      showUntilMs: until.ms,
      title: String(data.title || 'Christmas at Hope'),
      intro: String(data.intro || ''),
      verse: String(data.verse || ''),
      verseRef: String(data.verseRef || ''),
      afterMessage: String(data.afterMessage || ''),
      flyer: data.flyer ? String(data.flyer) : '',
      flyerAlt: String(data.flyerAlt || 'Christmas at Hope flyer'),
      snow: data.snow !== false,
      events,
    };
  } catch (err) {
    warn(`christmas.json couldn't be read (${err?.message ?? err})`);
    return off;
  }
}

export const christmas = build();

// ── Calendar helpers ──────────────────────────────────────────────────────
function icsStamp(ms) {
  return new Date(ms)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

function icsText(text) {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');
}

// Long lines must be folded at 75 bytes (RFC 5545).
function fold(line) {
  const bytes = Buffer.from(line, 'utf8');
  if (bytes.length <= 75) return line;
  const out = [];
  let chunk = '';
  for (const ch of line) {
    if (Buffer.byteLength(chunk + ch, 'utf8') > (out.length ? 74 : 75)) {
      out.push(chunk);
      chunk = '';
    }
    chunk += ch;
  }
  out.push(chunk);
  return out.join('\r\n ');
}

export function icsFor(event, siteUrl) {
  const url = new URL('/whats-on/#christmas', siteUrl).href;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hope Community Church//hopecc.org.uk//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.slug}@hopecc.org.uk`,
    `DTSTAMP:${icsStamp(Date.now())}`,
    `DTSTART:${icsStamp(event.startMs)}`,
    `DTEND:${icsStamp(event.endMs)}`,
    `SUMMARY:${icsText(`${event.title} — Hope Community Church`)}`,
    `DESCRIPTION:${icsText(`${event.description}\n\n${url}`)}`,
    `LOCATION:${icsText(CHURCH_ADDRESS)}`,
    `URL:${url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

export function googleCalendarUrl(event, siteUrl) {
  const url = new URL('/whats-on/#christmas', siteUrl).href;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${event.title} — Hope Community Church`,
    dates: `${icsStamp(event.startMs)}/${icsStamp(event.endMs)}`,
    details: `${event.description}\n\n${url}`,
    location: CHURCH_ADDRESS,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

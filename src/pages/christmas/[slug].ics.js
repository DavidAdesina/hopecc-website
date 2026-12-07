// src/pages/christmas/[slug].ics.js — Hope Community Church
// Builds one small calendar file per Christmas service (for example
// /christmas/carol-service-2026.ics), used by the "Add to calendar → Apple /
// Outlook" option on the Christmas section. Everything comes from
// src/data/christmas.json via src/lib/christmas.js — nothing to edit here.
// When the season is switched off or over, no files are built at all.
import { christmas, icsFor } from '../../lib/christmas.js';

export function getStaticPaths() {
  return christmas.live
    ? christmas.events.map((event) => ({ params: { slug: event.slug }, props: { event } }))
    : [];
}

export function GET({ props, site }) {
  return new Response(icsFor(props.event, site ?? 'https://hopecc.org.uk'), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
}

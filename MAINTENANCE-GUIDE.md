# Updating the Hope Community Church Website — A Plain-English Guide

This guide is for **anyone** who needs to update text, photos, or contact
details on the church website — no coding experience required. You don't
need to understand how a website works to use this guide; you just need to
be able to open a file, find a word, change it, and save.

If you get stuck or something doesn't make sense, that's completely normal —
just ask whoever currently looks after the website's technical side for help.

---

## There's a proper "edit this website" screen — it's switched on

Six of the most-changed things on the site — **service times, activity
cards, gallery photos, the Romania photo carousel, mission stats, and
prayer points** — now have a proper point-and-click editing screen (Decap
CMS), so you don't need this guide at all for those six things.

**To use it:** go to the website's address with `/admin` on the end (e.g.
`hopecc.org.uk/admin`), and log in with GitHub when asked. Pick the section
you want, make your change in the form, and press **Publish** — the live
website updates itself automatically, usually within a minute or two. There
is no separate "save" step and nothing to pass along to anyone afterwards.

Two things worth knowing about logging in:

- **Always use `hopecc.org.uk/admin`** (with or without `www.`). Logging
  in from any other address is deliberately blocked for security.
- **The first time you log in** — and occasionally after a security
  update — GitHub shows a page asking you to approve "Hope Community
  Church CMS Login". That's expected: click **Authorize**. It only asks for
  access to public projects, nothing private.

The same `/admin` login also has a separate, seventh screen — **"Show/Hide
Pages"** — for temporarily switching a whole page on or off, which works a
bit differently from the six content-editing things above. See "A note on
switching whole pages on or off" further down.

If you don't have a login for this yet: you'll need a free GitHub account
(github.com), and whoever looks after the website's technical side then
adds that account to the website so the login works. Until then, those six
things can still be edited the old way, using their own small files (see
below), the same simple way as everything else in this guide.

**One exception to "you don't need this guide":** the Sunday times are
also typed out in a few other places that the editing screen doesn't
change — the footer at the bottom of every page, and a handful of
sentences like "Join us this Sunday at 10:30 am". If a Sunday time
changes, see "1. Service times" below for the full list.

---

## Before you start: one important thing

If you're using the `/admin` editing screen described just above, publishing
is automatic — skip straight to the rest of this guide.

For anything this guide asks you to edit as a file directly (most things
below), changing the file **still doesn't update the live website by
itself** — someone with access to the website's code needs to take your
change and send it live. So the process today is:

1. Open the file and make your change (following this guide).
2. Save the file.
3. Pass it to whoever manages the website's code.

The good news: getting it live from there is now quick and automatic on
their end too — once they add your change, the website updates itself
within about a minute, with no manual publishing step for them either.

**If you've been given your own access to the website's project on
GitHub** and edit a file directly on github.com, it works like the editing
screen instead: pressing **Commit changes** publishes it straight away,
with nobody checking it first. So read your change through carefully
before committing — and if you're unsure, pass it on rather than
committing it yourself.

---

## The one trick that makes this easy: searching for "EDIT:"

Every file that has editable content has been marked with little notes that
look like this:

```
<!-- EDIT: hero background image — swap for any landscape photo -->
```

or, in some files:

```
// EDIT: contact details
```

**You never need to touch anything else in the file.** Just:

1. Open the file in any text editor (Notepad, VS Code, even GitHub's own
   editor in a web browser all work fine).
2. Press **Ctrl+F** (Windows) or **Cmd+F** (Mac) to open the "Find" box.
3. Type `EDIT:` and press Enter.
4. It'll jump you straight to the next editable spot, with a short comment
   telling you what it is and how to change it.
5. Edit the actual words or numbers just below or after that comment line —
   never the comment itself, and never anything written in code-like
   symbols such as `<div>`, `class="..."`, or curly brackets `{ }`.

If you're ever unsure whether something is safe to change, a good rule of
thumb is: **if it's a sentence a normal person would read, it's safe to
edit. If it's technical-looking (lots of `<`, `>`, `{`, `}`, or CSS-looking
words), leave it alone and ask for help.**

---

## Common things people need to change

### 1. Service times

Service times used to live in two separate places that could drift out of
sync. They've now been combined into **one file**:

- **`src/data/services.json`** (or the **Service Times** section of the
  `/admin` editing screen) — find the service you want (e.g.
  `"Sunday Morning Service"`), and edit its `"time"` value (the fuller
  version shown on the What's On page) and `"shortTime"` value (the short
  version shown on the homepage strip). Both values need updating if the
  time changes, but they're now right next to each other in one file
  instead of split across two page files.
- **Please don't delete** "Sunday Morning Service" or "Sunday Evening
  Prayer" entirely — the homepage looks for those two specifically. Change
  their times and wording freely; just keep the entries.
- **A few other places type the Sunday times out by hand**, and the
  editing screen doesn't change them. If a Sunday time changes, also
  update:
  - **`src/components/Footer.astro`** — search `EDIT: service times` and
    change the two times just below it (Sunday morning **and** evening).
    Nothing else in the footer needs touching.
  - The Sunday **morning** time is also written into ordinary sentences
    in three more files. In each one, search for `10:30` and change every
    match:
    - **`src/pages/index.astro`** — 2 places (the homepage's description
      for search engines, and the "Watch & Listen" info card);
    - **`src/pages/whats-on.astro`** — 1 place (the "New here?" box);
    - **`src/pages/watch-listen.astro`** — 3 places.
- **Coffee N Chat is listed twice** on the What's On page — once under
  Regular Services (this file, or **Service Times** in `/admin`) and once
  as an activity card (`src/data/activities.json`, or **Activity Cards**
  in `/admin`). If its day or time changes, update both.

### 2. Activities (Rocky Kids, Fusion Youth, Dadz, Coffee N Chat, etc.)

In **`src/data/activities.json`**, each activity card has:
- `title` — the name of the activity
- `img` — the photo shown (see "Photos (swapping an existing image)" below)
- `focalPoint` — which part of the photo to keep visible (see "Photos getting
  cropped oddly?" below)
- `tag` — the short label shown on the photo (e.g. "Children · Yrs 2–6")
- `schedule` — when it runs
- `price` — entry cost
- `description` — the short paragraph about it
- `colour` and `tagColour` — the card's accent colours, written as colour
  codes like `#9b2020` (easiest to pick with the colour picker in
  `/admin`)

To add a brand new activity card, copy one whole block (from `{` to `}`,
including the commas) and change the details inside.

*Coffee N Chat also appears under Regular Services — see "1. Service
times" above.*

*Tip: landscape photos work best here — see "Photos getting cropped oddly?"
just below for the ideal shape and size.*

### Photos getting cropped oddly?

The activity cards and the Romania photo carousel show photos inside a
fixed-size box, so the site automatically trims the edges off any photo
that doesn't perfectly match that shape — a bit like when a photo gets
cropped to fit a square frame on social media.

If an important part of the photo (a face, a sign, whatever matters) is
getting cut off, you don't need to resize or edit the photo yourself.
Instead, use the **"Photo position"** option next to that photo:
- In `src/data/activities.json` or `src/data/romania-carousel.json`, this
  is the `focalPoint` value.
- In the `/admin` editing screen, it's a dropdown labelled "Photo position"
  right under the photo — just pick "Keep the top in view", "Keep the
  bottom in view", etc., press **Publish**, and check the page again a
  minute or two later.

This won't fix every case perfectly (it nudges the crop, it doesn't let
you zoom or drag like some apps do), but for most photos it's enough. If a
photo still doesn't look right after trying a few options, the simplest
fix is choosing a different photo that's already closer to a square or
landscape shape.

**Best photo shape and size to use in the first place**, so cropping is
rarely an issue:

- **Shape:** Landscape (wider than tall) — like a phone photo taken
  holding the phone sideways, not upright. Both the activity card boxes
  and the Romania carousel are wider than they are tall, so a landscape
  photo survives the crop far better than a portrait one.
- **Size:** At least **1200 × 800 pixels**. Most modern phone photos are
  already bigger than this — only worry if it's a very old or
  already-cropped image.
- **Main subject:** Try to keep faces or the key detail roughly in the
  **upper two-thirds** of the photo, not right at the very bottom edge.
- **Avoid:** Upright/portrait photos (like a vertical phone selfie) — these
  lose the most to cropping and are the ones most likely to need the
  "Photo position" dropdown above.

### 3. Photos (swapping an existing image)

Almost every photo on the site is referenced by a path like
`/images/Church-Front.jpg`. To swap a photo:

1. Find the new photo file.
2. Rename it to match the existing filename exactly (e.g. `Church-Front.jpg`),
   **or** give it a new name and update the path in the file to match.
3. Place it in the `public/images/` folder, replacing the old file if you
   reused the same name.
4. If you gave it a new filename, search for the old filename (e.g. search
   `Church-Front.jpg`) in the relevant page file and update the path there too.

**Adding a brand new photo to the "Life at Hope" gallery**: the easiest
way is the **Life at Hope Gallery** section of `/admin` — add a photo,
upload it, describe it, and publish. Or, by hand: put the photo in
`public/images/`, then in **`src/data/gallery.json`** add a new
`{ "src": ..., "alt": ... }` entry in the same format as the others. No
resizing needed — the gallery adjusts automatically to any photo shape.

### 4. The Romania page's sliding photo carousel

The carousel photos live in **`src/data/romania-carousel.json`**. To add,
remove, or swap a photo:

1. Open the file — you'll see a short list of photo filenames (e.g.
   `Village_1.png`, `Village_2.png`, `Village_3.png`) with a description
   for each.
2. To **swap** a photo, replace the file in `public/images/` (same
   filename) or update the filename in the JSON to match a new one — same
   as any other photo (see "Photos" above).
3. To **add or remove** a photo, copy or delete one whole `{ "src": ...,
   "alt": ..., "focalPoint": ... }` entry, including the closing comma if
   needed.

You **don't** need to add or remove anything else. The little gold dots
below the photos are created automatically to match however many photos are
there — one dot per photo, no matter how many you add or take away.

*Tip: landscape photos work best here too — see "Photos getting cropped
oddly?" above for the ideal shape and size, and the "Photo position"
dropdown if a photo's important part gets cut off.*

### 5. Numbers and stats (mission pages)

The India and Romania mission pages show headline numbers (like "200+ Easter
gathering" or "23 children sponsored"). These now live in **one shared
file**, **`src/data/mission-stats.json`**, under an `"india"` list and a
`"romania"` list. Each number has a `"value"`, a `"label"`, and a
`"showOnOverview"` true/false — the ones marked `true` also appear on the
Mission page's summary cards (up to three per country), so **updating a
number here keeps the summary card and the full country page in sync
automatically** — no more updating two places by hand.

*(The Mission pages are currently switched off site-wide — see "A note on
switching whole pages on or off" further down. Edits here are saved
correctly and will show live the moment Mission is switched back on.)*

### 6. Prayer points

Prayer points for both India and Romania now live in one file,
**`src/data/prayer-points.json`**, under an `"india"` list and a
`"romania"` list. Each entry is one line of text — add, remove, or reword
lines freely.

*(Same note as above — Mission is currently switched off, so this won't
show live until then, but your edit is saved safely either way.)*

### 7. Contact details (phone, email, address)

Contact details appear in **several different files**, since different pages
show different combinations of them.

**Phone number and email address** (`01455 233798`, `info@hopecc.org.uk`):

- **`src/pages/contact.astro`** — the main Contact page.
- **`src/pages/safeguarding.astro`** — has its own safeguarding-specific
  contact box.
- **`src/pages/privacy-policy.astro`** — has a "Data Controller" contact box.
- **`src/components/MissionRomaniaContent.astro`** — the contact box on the
  Romania mission page.

**Address** (Deveron Way, Hinckley, LE10 0XD):

- **`src/components/Footer.astro`** — at the bottom of every page (search
  `EDIT: address`).
- **`src/pages/index.astro`** — the homepage's information strip.
- **`src/pages/contact.astro`** and **`src/pages/privacy-policy.astro`**.

If any of these change, search for the old value in each of the files
listed, one at a time, so nothing gets missed. **The phone number is
written two ways**, so search for both: with spaces (`01455 233798` — what
people see) and without (`01455233798` — inside `tel:` links, which make it
tappable on phones). Searching for only one form will miss the other.

A few related things that aren't in that list:

- **The safeguarding email address** (separate from `info@`) is on the
  Contact page and the Safeguarding page — search `safeguarding@` in
  **`src/pages/contact.astro`** and **`src/pages/safeguarding.astro`**.
- **The map and the "Find Us" directions link** on the Contact page are
  Google Maps links built for the current address. If the church ever moves,
  those need new links from Google Maps — ask your technical volunteer.
- **Where contact-form messages go** (`info@hopecc.org.uk`) is set in the
  website's server settings, not in any page file — changing it is a job
  for your technical volunteer.

### 8. Safeguarding policy PDF

To replace the safeguarding policy document:

1. Place the new PDF file in `public/documents/`.
2. In **`src/pages/safeguarding.astro`**, search for `EDIT: PDF link` — there
   are two links pointing to the PDF filename (one to view, one to download).
   Update both to the new filename.
3. Just above that, search for `EDIT: PDF metadata` and update the "Issue"
   number and date badge so it matches the new document.

### 9. Social media links (Facebook, YouTube)

These appear in **`src/components/Footer.astro`**,
**`src/pages/contact.astro`**, **`src/pages/whats-on.astro`** (a Facebook
link), and **`src/pages/watch-listen.astro`** (the YouTube channel link).
Search for `facebook.com` or `youtube.com` in each file to find and update
the links.

### 10. Room hire checklist

The list of things someone needs to include in a room hire enquiry lives in
**`src/pages/contact.astro`**. Search for `EDIT: Room hire checklist` — each
bullet point is one `checklist-item` block you can edit, add to, or remove.

### 11. The Bible verse on the Contact page

Under the "Contact Details" heading on the Contact page there's a short
verse (currently *"Call to me and I will answer you" — Jeremiah 33:3*). To
change the wording or reference, or remove it altogether, search
`EDIT: verse line` in **`src/pages/contact.astro`** and edit the sentence
there — it's ordinary text, safe to change like anything else in this guide.

### 12. Mission page wing labels (India / Romania)

The two tall "wing" panels on the Mission page each show a country name, a
place name, and a "Read their story →" link (currently *India / Lonavala,
Maharashtra* and *Romania / Satu-Nou, Bacău County*). To change any of this
wording, search `EDIT: wing text` in
**`src/components/MissionAtmosphere.astro`** — there are two spots, one per
country, right next to each other in the file.

The wings only appear on wide screens. On phones, tablets and smaller
laptops, two small "India →" and "Romania →" labels do the same job —
if a country is ever renamed, search `EDIT: field labels` in the same file
and change those too.

*(Same note as "5." and "6." above — Mission is currently switched off
site-wide, so this won't be visible live until it's switched back on.)*

### 13. Homepage hero photo & caption

The large photo on the homepage — the blurred colour wash behind
everything, and the sharp framed photo beside the welcome text — is the
same picture, shown twice from one file:
**`public/images/church-photo.jpg`**. To use a different photo, follow the
same steps as "Photos (swapping an existing image)" above (replace that
one file, or give it a new name and update the path) — both copies update
together automatically, since they read the same file.

Unlike most photos on the site, this one is **never cropped** — whatever
shape you use will show in full. Landscape (wider than tall) still works
best, since a very tall, narrow photo will make the framed copy unusually
tall next to the text beside it.

The small caption on the framed photo (currently *"Our home on Deveron
Way"*) is ordinary text in the same spot — search `EDIT: hero photo` in
**`src/pages/index.astro`** to find and change it, or remove it entirely.

### 14. The church logo (top and bottom of every page)

The white **"HOPE Community Church"** logo in the menu bar at the top of
every page, and again in the footer at the bottom, is **one file** used in
both places: **`public/images/hope-logo-white.svg`**. It became the
church's logo in October 2026.

To swap it for a newer version of the logo, replace that one file with a
new one of exactly the same name — the menu bar and footer both update
together, on computers and phones, and the size is handled automatically.

Before you do, a few things matter more for a logo than for a photo:

- **It must be white, on a see-through (transparent) background.** The
  menu bar and footer are dark navy; a logo with its own white or coloured
  box around it will look like a sticker. A white logo will look blank or
  invisible when you open the file on your computer — that's normal.
- **It should be an `.svg` file**, ideally — ask whoever designed it for
  "the SVG version". An `.svg` stays crisp on every screen. A `.png` can
  work, but only a large one, and it has to be renamed and linked
  differently, so pass that to your technical volunteer rather than doing
  it yourself.
- **Roughly the same shape as now** (about twice as wide as it is tall).
  A much wider or taller logo will still show, but may look squashed or
  stretched until a technical volunteer adjusts two numbers.

Changing the logo does **not** change the little icon in the browser tab
or the picture that shows when the website's link is shared — those still
use the gold flame. See "A note on the tab icon..." further down.

If anything about this feels uncertain, it's a two-minute job for your
technical volunteer — and nothing is lost by asking.

### 15. The events calendar on the What's On page

The "Full Events Calendar" on the What's On page is a **Google Calendar**
(the church's `diary@hopecc.org.uk` calendar), shown live on the page.
**To add, change or remove an event, do it in that Google Calendar** — the
website picks it up by itself, and there's nothing to edit or publish here.

Only if the calendar itself ever moves to a different Google account does
the website need changing: search `EDIT: calendar` in
**`src/pages/whats-on.astro`** — the address appears in three places there,
and the note explains each one.

### 16. Christmas at Hope (the seasonal Christmas look)

Every December the website can put on a Christmas look: a banner with
twinkling fairy lights under the menu bar on every page (naming the next
Christmas service), gentle snow over the dark parts of the site, and a big
**"Christmas at Hope"** section on the homepage and on What's On, with a
countdown to the next service, "Add to calendar" buttons and the flyer.

**It switches itself on and off.** You don't need to remember to take it
down:

- each service disappears from the site by itself once it has finished;
- after the last one, a "thank you / Happy New Year" message shows instead;
- on the **"Show until"** date, everything Christmas disappears and the
  site looks exactly as it did before.

**To change anything** — a time, the wording, the flyer, the dates — go to
`/admin` and open **"Christmas at Hope"**. Change it, press **Publish**,
and the site updates in about a minute. (Or edit
`src/data/christmas.json` by hand.)

**To take it all down early**, untick **"Switched on"** in that screen and
press **Publish**.

**Next Christmas:** open the same screen, change the dates, update the
services (the day of the week and "4pm"-style wording are worked out for
you), upload the new flyer, make sure **"Switched on"** is ticked, and
publish. It will appear on the **"Show from"** date by itself.

A few things worth knowing:

- Visitors can turn the snow off for themselves with the small **❄**
  button on the banner. Anyone whose phone or computer asks for "reduce
  motion" never sees the snow or any movement at all. The snow never falls
  on the Safeguarding or Privacy pages.
- The flyer should be a landscape picture. Please also fill in **"Flyer
  description"** with what the flyer says — that's what blind visitors'
  screen readers read out.
- The Sunday 10:30 service listed under "Regular Services" isn't changed
  by any of this — if a Christmas service replaces it, mention that in the
  service's description.

### 17. New Year (the countdown, greeting and prayer)

After Christmas, the top of the homepage can turn into a New Year scene: a
night sky above the clouds, with the new year rising out of them and a
countdown underneath. At midnight on New Year's Eve the sun comes up, the
countdown goes, and the greeting and a prayer appear. The other pages get a
slim strip under the menu bar that links to it. The normal homepage carries
on underneath, unchanged.

**It switches itself on and off.** You don't need to remember to do
anything:

- it appears at the start of the **"Show from"** day;
- at midnight, UK time, the countdown changes into the greeting and prayer;
- on the **"Show until"** date it all disappears, and the site looks
  exactly as it did before.

**To change the wording, the prayer or the dates**, go to `/admin` and open
**"New Year"**. Change it, press **Publish**, and the site updates in about
a minute. In the prayer and the verses, each line you type is a line on the
page. (Or edit `src/data/new-year.json` by hand.)

**To take it all down early**, untick **"Switched on"** in that screen and
press **Publish**.

**To see it before the day**, go to one of these addresses. Only you will
see it:

- `hopecc.org.uk/?new-year=countdown` — the countdown
- `hopecc.org.uk/?new-year=midnight` — the last 15 seconds, then midnight
- `hopecc.org.uk/?new-year=prayer` — the greeting and prayer

**Next New Year:** open the same screen, change **"The new year"** and the
two dates, read through the prayer (it mentions the year), make sure
**"Switched on"** is ticked, and publish. The big numbers draw themselves,
so there's no picture to replace.

A few things worth knowing:

- The countdown goes by the clock on each person's own phone or computer.
  If you're showing it on the big screen in church, check that computer's
  clock is right first.
- Try to have Christmas finish on the day New Year starts. If the dates
  overlap, New Year shows and Christmas is hidden.
- Visitors can stop the movement with the **"Pause animation"** button.
  Anyone whose phone or computer asks for "reduce motion" sees a still
  picture instead, and so do very old phones.
- The year next to the © at the bottom of every page doesn't change at
  midnight. It catches up the next time anyone publishes a change.

---

## A note on switching whole pages on or off

Some pages on the site can be temporarily switched off — shown to
visitors as a friendly "this page is taking a short break" message
instead of their normal content — without anyone needing to touch any
code, and without losing anything. This is different from the six things
described at the very top of this guide (those edit content that's
always visible on the site; this switches whether a whole page is visible
at all).

**To use it:** go to `hopecc.org.uk/admin`, log in, and open **"Show/Hide
Pages."** You'll see one entry per page this applies to, with:

- **"Show this page on the live site?"** — a tick-box. Ticked means the
  page shows normally, exactly as before. Unticked means visitors see the
  "back soon" message instead, and the page's link disappears from the
  menu automatically.
- **"Custom message when hidden"** — optional. Leave it blank for the
  standard wording, or fill it in if you want visitors to see something
  more specific.

Switching a page off doesn't delete or change anything about its real
content — it's saved exactly as it is and comes back the instant the
tick-box is switched back on. If you've made edits to a page while it's
switched off (mission stats, prayer points, wing labels — see "5.", "6.",
and "12." above), those edits are saved correctly and will appear the
moment it's switched back on; you just won't see them live until then.

**Currently switched off: the Mission section** (the overview page, plus
the separate India and Romania pages), while its content is being
reviewed. Only switch it back on once you've checked with whoever asked
for it to come down that it's actually ready to go back up — it isn't
something to flip on as a quick test.

---

## A note on the "Watch & Listen" page

This page (`src/pages/watch-listen.astro`) is currently a "coming soon" page,
since the church doesn't yet have a live sermon archive or livestream set up.
There's already a ready-made structure sitting in the file, waiting to be
switched on once real sermon videos are available — a technical volunteer
will be able to activate this fairly quickly once YouTube video links are
ready to add. Nothing needs to be done here for now.

---

## A note on `Welcome.astro`

You may notice a file called `src/components/Welcome.astro`. This is a
leftover from when the website was first set up and isn't used anywhere on
the live site — you can ignore it completely. It's safe for a developer to
delete it in future; it doesn't affect anything.

---

## A note on the site's "cinematic" effects

Three parts of the site have moving, glowing, atmosphere-style visual
treatments: the **Mission page hero** (a turning globe with two "wing"
panels for India and Romania), the **Contact page**'s six contact options
(they light up like little glowing windows), and the **menu bar** at the
top of every page (a gold glow on hover/tap). These are **design effects,
not content** — nothing here needs regular updating, and none of the
usual page content (words, photos, numbers) moved or changed because of
them.

The **homepage hero** used to be a fourth effect in this same family, but
it's since been rebuilt around a real photo of the building instead — see
"13." above if you want to change that photo or its caption.

A few things worth knowing:

- Anyone with "reduce motion" turned on in their phone or computer's
  accessibility settings automatically sees a calm, still version of all
  three (and the homepage photo holds still too) — nothing flickers or
  drifts for them.
- These effects live in CSS and JavaScript — the "code-like" parts this
  guide already tells you to leave alone — inside
  `src/components/MissionAtmosphere.astro` (Mission page),
  `src/pages/contact.astro` (Contact page), and `src/components/Navbar.astro`
  (menu bar). Each file has its own "EDIT:" notes explaining what every
  effect does and how to turn it off, but they're written for a technical
  volunteer, not for a Ctrl+F-and-change edit.
- **Two exceptions** are genuinely ordinary text sitting inside these
  otherwise decorative files: the Bible verse on the Contact page (see
  "11." above) and the Mission page's wing wording (see "12." above).

---

## A note on the tab icon and the picture that shows when the link is shared

You may have noticed that pasting the website's link into WhatsApp or a
text message used to show a plain grey "A" instead of anything to do with
the church, and no picture at all. That's now fixed — sharing the link
shows the church's own flame logo as the icon, plus a proper preview
picture of the building with "Christ centred, People focused" underneath.

This isn't something you'll ever need to change yourself — there's no
"EDIT:" marker for it, because it isn't ordinary text or a simple photo
swap; it's several specially-sized image files that all need to work
together correctly across phones, browsers, and messaging apps. If the
church wants the tab icon to match the new logo, or a different picture to
show when the link is shared, ask your technical volunteer — they'll know
to look at the "Favicons & share image" section of `README.md`.

**Why the tab icon still shows the flame:** in October 2026 the logo in
the menu bar and footer changed to the new white "HOPE Community Church"
wordmark (see "14." above), which has no flame. The tab icon and the
shared-link picture were deliberately left as they were — the flame is
still part of the church's look, and the full wordmark is far too small to
read at tab-icon size. Nothing is broken; it's simply waiting on whether
the church wants a new icon.

One quirk worth knowing, since it can look like something's broken when it
isn't: WhatsApp and iMessage remember an old preview for any link that's
already been sent before, sometimes for several days, even after this is
fixed on the website's end. To check it's working, paste the link
somewhere it hasn't been sent before, rather than resending an old message.

---

## A note on the website's actual address (hopecc.org.uk)

Until 13 September 2026, going to `hopecc.org.uk` showed the church's
older website, even though everything described in this guide was already
built, tested, and ready behind the scenes. Since then, `hopecc.org.uk`
shows the real, current site this guide describes.

This was a one-time technical change and isn't something you'll ever need
to do again or think about while making ordinary content edits. Two
things worth knowing, since they could look like a fault if you didn't
know they were expected:

- For a day or so after a change like this, different devices can briefly
  show different things — one phone showing the new site while another
  still shows the old one. This sorts itself out on its own within a day
  or two at most, and is completely normal.
- The church's email address, `info@hopecc.org.uk`, was carefully checked
  and kept working throughout — nothing about this change affects email.

If the website's address itself is ever mentioned as needing to change
again in future (a new domain, a different hosting company, etc.), that's
a job for a technical volunteer, not something this guide covers.

---

## Important: the church's email still lives with NetNerd

The **website** moved away from NetNerd (the church's old hosting company)
in September 2026 — but the church's **email did not**. Every mailbox
(`info@`, `finance@` and the others), webmail, and the email settings
screen (cPanel) all still run on the NetNerd hosting account.

So **please don't cancel or downgrade the NetNerd account** just because
"the old website isn't used any more". Doing that would stop church email
working — and, as the September 2026 note further down explains, missing
email often gives no warning at all. If the NetNerd bill ever comes up for
renewal and someone wants to stop paying it, talk to your technical
volunteer first: email needs to be moved somewhere else before that
account can go.

---

## A note on checking the church's email (webmail)

If you ever need to check the church's email address, `info@hopecc.org.uk`,
in a web browser rather than in an email app on your phone or computer, go
to:

**https://mail.hopecc.org.uk:2096/**

**The easy way in:** there's a **"Staff email"** link (with a small
envelope) at the bottom of every page of the website, in the footer's
"More" list. It opens this same login page in a new tab, so nobody needs
to remember the address or keep a bookmark on each device. The link only
opens the login page — the mailbox password is still needed, so it's
safe to have on the site.

Log in with:

- **Username:** the full email address — `info@hopecc.org.uk`
- **Password:** the usual password for that mailbox

Once you're in, it's worth bookmarking that page, or letting your browser
remember the password, so you don't need to look this up again next time.

**If you used to get in by clicking a button or link on the old website:**
that's why it stopped working after `hopecc.org.uk` changed over to the new
site (see the note just above) — that button lived on the old website,
which isn't there to click on anymore. The mailbox itself was never
affected and nothing in it was lost; only that one shortcut disappeared
along with the old site's design.

---

## A note on managing email accounts (cPanel), not just checking one

The webmail address just above is for reading email in a browser. If you
need to do more than that — set up a new email account, change a
password, or anything else you used to do by going to
`hopecc.org.uk/cpanel/`, that link has stopped working for the same
reason everything else under the old address did (see the notes above):
it only worked because `hopecc.org.uk` used to point at the old hosting
company, and it now points at the new website instead.

The email accounts themselves haven't moved and haven't changed — go to:

**https://mail.hopecc.org.uk:2083/**

Log in the same way as webmail, above:

- **Username:** the full email address, e.g. `webmaster@hopecc.org.uk`
- **Password:** the usual password for that account

This is the same server as the webmail note above, just a different door
into it — port `2083` instead of `2096` — so it's worth bookmarking
separately from the webmail link, since they do different jobs.

**If that page doesn't load for any reason,** the same page is also
reachable at `https://185.229.21.118:2083/` (the server's address
directly, bypassing the domain name entirely).

---

## A note on a spell of missing emails (September 2026)

For a few days in mid-September 2026, emails sent to the church's
addresses (`info@hopecc.org.uk`, `finance@hopecc.org.uk`, and others)
simply weren't arriving — with no error or bounce-back message for
whoever sent them, so there was no obvious sign anything was wrong until
someone noticed nothing new was coming in.

Nothing was wrong with the mailboxes themselves, and nothing already in
them was lost. The problem was one step further back: the hosting
company's spam-filtering service had a setting pointing at the church's
website address itself, rather than at the mail server directly — the
same "old shortcut relying on the website address" problem behind the
webmail and cPanel notes just above, just one step earlier in the
journey, where it was harder to spot. The hosting company (NetNerd)
fixed it on their end once it was reported, and everything came through
in a rush shortly afterwards.

**If this ever happens again** — emails you know were sent just don't
arrive, with no bounce-back, and it seems to affect more than one
mailbox at once — that's the pattern to recognise. It isn't something
fixable from this guide; let your technical volunteer know straightaway
so they can report it to NetNerd.

---

## Quick reference: "I want to change..."

| What you want to change              | File(s) to open                                              |
|---------------------------------------|----------------------------------------------------------------|
| Service times                         | `src/data/services.json` (or `/admin`) — feeds the homepage and What's On; Sunday times **also** typed out in `Footer.astro`, `index.astro`, `whats-on.astro` and `watch-listen.astro` — see "1. Service times" for exactly where |
| Activity cards (Rocky Kids, etc.)     | `src/data/activities.json` (Coffee N Chat is also in `services.json`) |
| Gallery photos                        | `src/data/gallery.json`                                         |
| Any photo on any page                 | Find the page, swap the file in `public/images/`               |
| Romania photo carousel                | `src/data/romania-carousel.json` — add/remove a photo entry; dots update themselves |
| Mission stats/numbers                 | `src/data/mission-stats.json` — one file, feeds both the summary card and the full page |
| Prayer points                         | `src/data/prayer-points.json`                                   |
| Phone/email                           | `contact.astro`, `safeguarding.astro`, `privacy-policy.astro`, `MissionRomaniaContent.astro` (safeguarding email: `contact.astro`, `safeguarding.astro`) |
| Address                               | `Footer.astro`, `index.astro`, `contact.astro`, `privacy-policy.astro` |
| Safeguarding PDF                      | `safeguarding.astro` (and add the new file to `public/documents/`) |
| Facebook/YouTube links                | `Footer.astro`, `contact.astro`, `whats-on.astro`, `watch-listen.astro` |
| Room hire checklist                   | `contact.astro`                                                 |
| Christmas banner, snow and the "Christmas at Hope" section | `/admin` → **"Christmas at Hope"** (or `src/data/christmas.json`); it switches itself off after the "Show until" date — see "16." above |
| New Year countdown, greeting and prayer | `/admin` → **"New Year"** (or `src/data/new-year.json`); it switches itself off on the "Show until" date — see "17." above |
| Events on the What's On calendar      | Not a website edit — add them in the `diary@hopecc.org.uk` Google Calendar; see "15." above |
| Contact page's Bible verse             | `contact.astro` — search `EDIT: verse line`                    |
| Mission page wing labels (India/Romania) | `MissionAtmosphere.astro` — search `EDIT: wing text`          |
| Switching Mission (or another page) on or off | Not a text or photo edit — see "A note on switching whole pages on or off" above |
| Homepage hero photo/caption           | `public/images/church-photo.jpg` (both copies update together); caption is in `index.astro` — search `EDIT: hero photo` |
| The church logo (menu bar and footer) | `public/images/hope-logo-white.svg` — one file for both; see "14. The church logo" above before replacing it |
| Tab icon / link-preview picture       | Not a text or photo edit — see the note above, and ask your technical volunteer |
| Why does hopecc.org.uk look different than before? | Not a text or photo edit — see "A note on the website's actual address" above |
| Checking the church's email inbox (webmail)         | Not a text or photo edit — use the **Staff email** link at the bottom of any page, or see "A note on checking the church's email (webmail)" above |
| The "Staff email" link in the footer | `Footer.astro` — search `EDIT: staff email` |
| The "Website by Watling Web & Tech" credit in the footer | `Footer.astro` — search `EDIT: website credit` |
| Setting up/managing an email account, changing a password | Not a text or photo edit — see "A note on managing email accounts (cPanel)" above |
| Cancelling or renewing the old NetNerd hosting | Not a text or photo edit — read "Important: the church's email still lives with NetNerd" above first |
| Why did email stop arriving for a few days in September 2026? | Not a text or photo edit — see "A note on a spell of missing emails (September 2026)" above |

---

If in doubt, search `EDIT:`, make the smallest change you can, save, and pass
it along to your technical volunteer to publish. You won't break anything by
editing the words between the tags — just avoid touching anything written in
code symbols.

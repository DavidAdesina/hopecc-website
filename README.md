# Hope Community Church Website

The website for [Hope Community Church](https://hopecc.org.uk), a registered
charity (No. 1108872) based at Deveron Way, Hinckley, Leicestershire, LE10 0XD.

If you're looking for how to **edit the words, photos, or contact details on
the site** rather than how the code works, you want
[`MAINTENANCE-GUIDE.md`](./MAINTENANCE-GUIDE.md) instead — this file is for
developers setting up the project or working on the code itself.

---

## Tech stack

- **[Astro](https://astro.build) 7** — the framework the site is built with.
  Pages are `.astro` files that mix HTML with a small amount of JavaScript.
  Astro outputs plain, fast HTML/CSS with very little JavaScript sent to
  visitors' browsers.
- **[Tailwind CSS](https://tailwindcss.com) v4** — utility CSS framework,
  wired in via the official Vite plugin (`@tailwindcss/vite`, see
  [Tailwind / Vite build fix](#tailwind--vite-build-fix-important) below for
  the back-and-forth on why it's the Vite plugin again and not PostCSS).
  Most pages on this site currently use hand-written CSS in `<style>` blocks
  rather than Tailwind utility classes (see [Styling notes](#styling-notes)
  below for why).
- **[Prettier](https://prettier.io)**, with the official
  [`prettier-plugin-astro`](https://github.com/withastro/prettier-plugin-astro) —
  handles code formatting (indentation, quotes, trailing commas, line
  wrapping). Config lives in `.prettierrc.json`; `.prettierignore` excludes
  `watch-listen.astro` (under active development — see below) and build
  output. Run `npx prettier --write .` to reformat everything, or
  `npx prettier --check .` to see what would change without writing.
- **Plain HTML/CSS/JS** — all pages, including `contact.astro`,
  `safeguarding.astro`, and `privacy-policy.astro`, use the shared
  `Layout.astro` (Navbar + Footer), so navigation only has to be maintained
  in one place. (The one exception is `room-hire.astro`, which is only an
  instant redirect to the Contact page — see Project structure.)

As of the last dependency check, the project resolves to **Astro 7.1.6** and
**Tailwind CSS 4.3.3**. `package.json` uses caret ranges (`^7.1.5`, `^4.3.0`),
so exact installed versions may move slightly as patches are released —
run `npm outdated` to check.

**Live, in addition to the above (see [Deployment & infrastructure](#deployment--infrastructure)
for the full picture):**
- **AWS hosting** — S3 (private bucket) + CloudFront (CDN, TLS, routing) +
  ACM (certificate), with DNS on **Route 53**. Live at `hopecc.org.uk` since
  the DNS cutover on 13 September 2026.
- **AWS Lambda + API Gateway** — one HTTP API, two Lambda functions: the
  contact form (sends via SES) and Decap CMS's GitHub OAuth login proxy.
- **GitHub Actions** — automatic deployment on every push to `main`
  (build → sync to S3 → invalidate CloudFront), authenticated via OIDC
  with no long-lived AWS keys stored anywhere.
- **Decap CMS** — real GitHub login, confirmed working end-to-end on the
  live site.
- **Cloudflare Web Analytics** — a small, cookieless analytics script
  (`static.cloudflareinsights.com/beacon.min.js`) loaded on every page from
  `Layout.astro`. It's the only third-party script on the public pages.
- **Other things loaded from Google** (not scripts on the site's own pages,
  but they do send visitors' requests to Google): the **Nunito** font from
  Google Fonts on every page (`Layout.astro`), the **Google Maps** embed on
  the Contact page, and the **Google Calendar** embed on What's On, which
  shows the `diary@hopecc.org.uk` calendar — so events are added in that
  Google Calendar, not in this repo. Worth knowing for the privacy policy
  (see [Follow-ups](#follow-ups-october-2026-review)).

**Not on AWS:** the church's **email** (`info@`, `finance@` and the other
mailboxes, webmail, cPanel and spam filtering) still lives on the old
**NetNerd** cPanel hosting account. Only the website moved. See
[Old hosting and email](#old-hosting-and-email-netnerd) before cancelling or
changing anything with NetNerd.

---

## Getting started (local development)

**Requirements:** Node.js **22.12.0 or later** (set in `package.json` →
`engines.node`). Check your version with `node -v`.

```bash
# 1. Clone the repo and move into it
git clone https://github.com/DavidAdesina/hopecc-website.git
cd hopecc-website

# 2. Install dependencies
npm install

# 3. Start the local dev server (usually http://localhost:4321)
npm run dev
```

Other available scripts:

| Command           | What it does                                                        |
|-------------------|----------------------------------------------------------------------|
| `npm run dev`     | Starts a local dev server with live reload while you edit files      |
| `npm run build`   | Builds the production site into a `dist/` folder                     |
| `npm run preview` | Serves the built `dist/` folder locally, so you can check a build    |
| `npm run astro`   | Runs the Astro CLI directly (e.g. `npm run astro -- check`)          |

There is no test suite configured yet. Prettier is configured for formatting
(see [Tech stack](#tech-stack) above) — there's no linter (e.g. ESLint) yet.

### Branches

**`main` is the only long-lived branch, and the default** — every push to it
deploys to the live site. (An old `dev` branch, fully merged into `main`,
was deleted on 8 October 2026 when `main` became the default.)

**Run `git pull` before starting any work.** Decap CMS publishes by
committing straight to `main` on GitHub, so your local copy falls behind
every time someone edits content in `/admin`. Pulling first avoids having
to untangle a rejected push later.

---

## Project structure

```
hopecc-website/
├── astro.config.mjs        Astro's main config file — site URL, the
│                            /admin dev-server redirect, and the Tailwind
│                            Vite plugin (see Tailwind / Vite build fix below)
├── tailwind.config.mjs      Leftover v3-style Tailwind config. Tailwind v4
│                            doesn't read it, so its colours have no effect
│                            — see Styling notes below
├── .prettierrc.json          Prettier formatting config (Astro plugin)
├── .prettierignore           Files Prettier skips (watch-listen.astro, dist/)
├── package.json             Dependencies and npm scripts
├── tsconfig.json             TypeScript config (for editor tooling/type checks)
│
├── .github/
│   └── workflows/
│       └── deploy.yml         CI/CD — builds and deploys to AWS on every
│                                push to main. See "Deployment &
│                                infrastructure" below.
│
├── terraform/                 All AWS infrastructure as code — see
│   │                            "Deployment & infrastructure" below for
│   │                            what each file does and how to run it.
│   └── lambda/
│       ├── contact-form/       Source for the contact form Lambda
│       └── decap-oauth/        Source for Decap CMS's OAuth login Lambda
│
├── public/                   Static files served as-is, unprocessed
│   ├── admin/                  Decap CMS — config.yml (collections/fields)
│   │                            and index.html (the /admin screen)
│   ├── documents/             PDFs (e.g. the safeguarding policy)
│   ├── images/                 All site photos, logos, and og-home.jpg (the
│   │                            share-link image — see "Favicons & share
│   │                            image" below). The menu bar/footer logo is
│   │                            hope-logo-white.svg — see "Site logo" below
│   ├── favicon.ico / favicon.svg   Tab icon, built from the flame logo
│   ├── apple-touch-icon.png     180×180 iOS home-screen icon
│   ├── icon-192.png / icon-512.png  Manifest icons (Android "add to home
│   │                            screen")
│   └── manifest.json             Referenced by Layout.astro's <head>
│
└── src/
    ├── assets/                 Astro-starter placeholder images — only
    │                            imported by the unused Welcome.astro
    ├── data/                    CMS-editable content as JSON — see
    │                            "Content editing" section below for what
    │                            each file holds
    ├── lib/
    │   └── page-visibility.js  Shared helper for the Mission on/off
    │                            toggle — see "Mission on/off toggle" below
    ├── components/
    │   ├── christmas/           The seasonal Christmas look — see
    │   │                        "Christmas season" below
    │   ├── new-year/            The New Year countdown, greeting and
    │   │                        prayer — see "New Year season" below
    │   ├── Navbar.astro         Site header/navigation, used on every page
    │   ├── Footer.astro         Site footer, used on every page
    │   ├── HeroFlame.astro      The church's flame logo, animated; used on
    │   │                        the Contact page beside the "Contact
    │   │                        Details" heading
    │   ├── MissionAtmosphere.astro  Mission page hero's night-sky/globe/wings
    │   │                        scene — see "Cinematic effects" below
    │   ├── PageUnavailable.astro  Shared "back soon" notice for any page
    │   │                        currently switched off — see "Mission
    │   │                        on/off toggle" below
    │   ├── MissionOverviewContent.astro  Real Mission overview page content
    │   ├── MissionIndiaContent.astro     Real India mission story content
    │   ├── MissionRomaniaContent.astro   Real Romania mission story content
    │   └── Welcome.astro        Unused Astro-starter boilerplate — see below
    ├── layouts/
    │   └── Layout.astro         Shared page shell (Navbar + Footer + <head>
    │                            tags). Every page wraps its content in this.
    ├── pages/
    │   ├── index.astro           Homepage
    │   ├── whats-on.astro         Services, regular activities, gallery, calendar
    │   ├── watch-listen.astro     Sermons/live stream — currently a "coming soon"
    │   │                          page with a scaffold ready for real content
    │   ├── mission.astro           Thin route: shows MissionOverviewContent
    │   │                          or the "back soon" notice depending on
    │   │                          the toggle — see "Mission on/off toggle"
    │   ├── mission/
    │   │   ├── india.astro          Same pattern, India page
    │   │   └── romania.astro        Same pattern, Romania page
    │   ├── christmas/[slug].ics.js  "Add to calendar" files for the
    │   │                          Christmas services (only built in season)
    │   ├── contact.astro           Contact page (also handles room hire mode)
    │   ├── room-hire.astro         Redirects to contact.astro?enquiry=room-hire
    │   ├── safeguarding.astro       Safeguarding policy page
    │   ├── privacy-policy.astro     Privacy policy page
    │   └── 404.astro                Custom "page not found" page — served by
    │                                 CloudFront whenever S3 can't find a
    │                                 requested file (see Deployment section)
    └── styles/
        └── global.css            Tailwind entry point (see note below)
```

---

## Styling notes

- **Tailwind v4 custom design tokens go in `src/styles/global.css`, inside an
  `@theme` block — not in `tailwind.config.mjs`.** This tripped us up early on
  and is worth remembering if you add new brand colours or fonts. The current
  `global.css` only contains `@import "tailwindcss";` — no custom theme tokens
  have been added there yet, because most pages use their own hand-written CSS
  instead (see below).
- **`tailwind.config.mjs` does nothing at the moment.** Tailwind v4 only
  reads a JavaScript config file if `global.css` points at it with an
  `@config` line, and it doesn't — so the colours listed in that file
  (`navy`, `baby-blue`, etc.) never reach the build. Nothing depends on
  them, since no page uses Tailwind colour classes. Either delete the file
  or move its values into an `@theme` block if Tailwind classes are ever
  adopted.
- `global.css` must be imported in `Layout.astro`'s frontmatter for Tailwind
  to apply anywhere at all.
- **Most pages use plain CSS in `<style>` blocks with a shared set of CSS
  custom properties** (`--navy`, `--blue`, `--pale-blue`, `--gold`, `--cream`,
  font `'Nunito'`) repeated near the top of each file, rather than Tailwind
  utility classes. This was a deliberate choice during the build — dynamically
  inserted Tailwind classes were sometimes missed by the compiler, and direct
  CSS proved more reliable for quick layout fixes. If you refactor a page to
  use Tailwind properly, make sure the brand colours are moved into the
  `@theme` block first so they stay consistent site-wide. (`Layout.astro`
  also defines a site-wide set in its global `:root`, including
  `--gold-light` and pale blue under the name `--blue-pale`, and many
  components simply hard-code the hex values.)
- **Brand tokens**, for reference:

  | Token       | Value      |
  |-------------|------------|
  | Navy        | `#0d1f3c`  |
  | Baby blue   | `#4a90c4`  |
  | Pale blue   | `#e8f2f9`  |
  | Gold        | `#c9a84c`  |
  | Gold light  | `#f0dfa0`  |
  | Cream       | `#f7f9fc`  |
  | Font        | Nunito, weight 800 for headings |

- **Decorative motion:** three parts of the site (Mission page hero,
  Contact page, navbar) carry gold "glow"/kindle-style CSS+JS animation —
  see [Cinematic effects](#cinematic-effects) below for what each does and
  which files they live in. The homepage hero works differently — a real
  photo of the building rather than the candlelight treatment — see
  [Homepage hero](#homepage-hero) below.
- **The site logo** in the menu bar and footer is a single white SVG,
  `public/images/hope-logo-white.svg`, sized in each component's own CSS —
  see [Site logo](#site-logo) below.
- **The tab icon and link-preview image** are also built from real brand
  assets now (the flame logo and the church photo) rather than framework
  defaults — see [Favicons & share image](#favicons--share-image) below.
  These still use the flame, even though the menu bar and footer logo no
  longer does.
- **Worth knowing:** `EDIT:` comments in those files now cover two
  different audiences — plain content values (numbers, words, a line of
  verse, two wing labels) meant for `MAINTENANCE-GUIDE.md`'s non-technical
  readers, and CSS/JS design toggles meant for a technical volunteer. The
  guide's own "if it looks technical, leave it" rule already protects
  non-technical editors from the wrong ones, so this hasn't caused a real
  problem — but if it ever does, a future tidy-up could split them into two
  distinct marker prefixes (e.g. `EDIT:` vs. `DEV EDIT:`).

---

## Homepage hero

The homepage hero was rebuilt around a real photo of the building
(client-requested — see `7c`/`7d` in the Pre-launch plan table below),
replacing the animated night-sky scene it used to share with the other
three surfaces below. `HeroAtmosphere.astro` was deleted as part of this —
it's no longer used anywhere. `HeroFlame.astro` wasn't deleted; it moved
to the Contact page (see the project structure tree above).

Both parts of the new hero read the same one file,
**`public/images/church-photo.jpg`**, so replacing that single image
changes the whole scene at once:

- **The backdrop** — the same photo, blurred heavily and drifting very
  slowly, fills the entire hero as a soft wash of colour behind the words.
  Being blurred, it's cropped to fill the space (`object-fit: cover`) —
  invisible at this blur radius, so it's not worth worrying about.
- **The framed photo** — the same photo again, sharp and never cropped,
  in a gold-edged frame beside the words on computers (below them on
  phones), with a soft breathing glow behind it, a one-time sweep of
  light across it on load, and — computers only, and only for visitors
  who haven't asked their device for reduced motion — a gentle lean
  toward the mouse.

Unlike the three effects below, this isn't an optional decorative layer
sitting behind fixed content — the photo is structural to the hero now,
so there's no single line to delete to go back to a plain hero. The one
genuinely optional piece is the mouse-lean: a small, self-contained
`<script>` block at the end of `index.astro` — deleting it just leaves
the photo holding still. Everything here (including the tone/filter
applied to the photo) is marked `EDIT: hero photo` in `index.astro`.

---

## Cinematic effects

Three parts of the site have a layered "night sky and candlelight" visual
treatment, all built the same way: plain CSS `@keyframes`/`<style>` blocks
and small amounts of vanilla JavaScript, no added libraries, decoration
hidden from screen readers (`aria-hidden`), a calm static fallback under
`@media (prefers-reduced-motion: reduce)`, and each with its own in-file
`EDIT:` notes for turning individual layers on/off or dialling the motion
up or down.

| Where | File(s) | What it is |
|-------|---------|------------|
| Mission page hero | `src/components/MissionAtmosphere.astro`, rendered by `MissionOverviewContent.astro` when Mission is switched on (see "Mission on/off toggle" below) | A twinkling star field and a slowly turning globe, two arcs of light "sending" outward from Hinckley to India and Romania, two 3D "wing" panels (each a real link to that country's page) that lean toward the cursor on hover, drifting petals/snow/dust |
| Contact page | `src/pages/contact.astro`'s contact-details card | The six contact options ("candlelit windows") kindle on hover, tap, or scroll-into-view, plus a mouse-tracked candlelight glow across the card |
| Navbar | `src/components/Navbar.astro` | Links glow gold on hover/tap/focus, the Contact Us button pulses like a beacon, mobile menu items light up one-by-one as the menu opens, a mouse-tracked glow across the desktop bar |

The homepage hero used to be a fourth surface here, built the same way —
see [Homepage hero](#homepage-hero) above for what replaced it. The
Mission page treatment already existed by the time this section was
written. The Contact page and navbar were added afterward, at the
client's request, during the final pre-DNS review pass — see `7a`/`7b`
in the Pre-launch plan table below, including how those two were
verified. Each component's own header comment says how to switch its
effects off: for the Mission hero it's a single line (the
`<MissionAtmosphere />` tag in `MissionOverviewContent.astro`); the
Contact page and the navbar have a separate `EDIT:` note for each effect.

---

## Mission on/off toggle

The Mission section (overview page + India + Romania) can be switched on
or off from Decap CMS, under **"Show/Hide Pages,"** with no code change
or developer involvement needed. Added 14 September 2026, after the
church asked for Mission to be temporarily disabled while its content was
under review, and then asked whether that could be made self-service for
future situations like it.

**Currently: all three (`mission-overview`, `mission-india`,
`mission-romania`) are switched off.** Always check
`src/data/page-visibility.json` directly before assuming otherwise — see
the "shipped defaults" note below for why this matters more than it
might look like it should.

### How it works

| File | Role |
|------|------|
| `src/data/page-visibility.json` | Single source of truth — one entry per toggleable page (`mission-overview`, `mission-india`, `mission-romania`), each with an `enabled` boolean and an optional `customMessage` string. Editable directly, or via Decap. |
| `src/lib/page-visibility.js` | `getPageStatus(id)` / `isPageEnabled(id)` — the only code that reads the JSON above; everything else imports from here. |
| `src/components/PageUnavailable.astro` | The "this page is taking a short break" notice shown instead of real content when a page's flag is off. Rendered inside the normal `Layout` (Navbar/Footer stay visible), with its own `noindex` meta tag via a small additive prop added to `Layout.astro` for this purpose. |
| `src/pages/mission.astro`, `mission/india.astro`, `mission/romania.astro` | Thin, permanent route files — check the flag via `getPageStatus()`, then render either the real content component or `PageUnavailable`. These never need to change or move again. |
| `src/components/MissionOverviewContent.astro`, `MissionIndiaContent.astro`, `MissionRomaniaContent.astro` | The actual page content (hero, stats, prayer points, everything) — extracted unchanged from the original page files when this was built. |
| `Navbar.astro` / `Footer.astro` | Compute the Mission nav entry (parent link, India/Romania dropdown items, footer link) from the same three flags at build time — a switched-off page's link disappears automatically. If the overview page is off, the whole "Mission" nav entry disappears regardless of India/Romania's own state. |
| `public/admin/config.yml` | The Decap collection itself (`page_visibility`) — locked to exactly these three entries (`allow_add`/`allow_remove: false`); a genuinely new toggleable page needs the code-side wiring above too, not just a new CMS entry — see "Adding a new toggleable page" below. |

### Safety design, worth understanding before touching any of this

`getPageStatus()` **fails open** — a missing id, or any data shape the
code doesn't expect, is treated as "enabled," not "hidden." A page
silently disappearing is judged a worse failure than a page staying
visible that someone meant to hide.

The one thing that safety net *can't* catch: if `page-visibility.json`
itself becomes invalid JSON (not just missing a field — genuinely broken
syntax), the `import` fails at build time and takes down the **entire**
site build, not just Mission — confirmed directly by testing it on
purpose. This has been separately confirmed safe in a different way:
`.github/workflows/deploy.yml` runs "Build site" strictly before any
AWS-touching step, with no `continue-on-error` anywhere in the job — so a
failed build simply doesn't deploy; it doesn't take the live site down or
touch S3/CloudFront at all. In practice this specific failure is hard to
reach anyway, since Decap's tick-box/text-field UI structurally can't
produce invalid JSON — only hand-editing the file outside the CMS could.

**A shipped or edited default value is a judgement call, not something
testing can verify.** The toggle mechanism has been tested exhaustively
— every on/off combination, the fail-open behaviour, the malformed-JSON
build failure — and all of that only proves the *mechanism* works. None
of it proves a particular combination is the *correct* one to have live
right now; that's a real-world question about the current situation, not
a property of the code. This came up directly during development: a
version of `page-visibility.json` that defaulted all three pages to
`enabled: true` passed every automated check, and was still wrong to ship
at that moment, since Mission was (and is) supposed to stay off. Caught
before it was committed, not by any test. Treat "what should the default
actually be, right now" as its own question every time this file changes.

### Adding a new toggleable page

1. Extract the page's real content into a new component in
   `src/components/` (same pattern as `MissionIndiaContent.astro` etc.).
2. Add a new entry to `src/data/page-visibility.json` with a new `id`.
3. Replace the page's route file with a thin gate: import
   `getPageStatus`, `PageUnavailable`, and the new content component;
   render one or the other based on `enabled`.
4. If it needs a nav/footer link, make that link conditional on the same
   flag (see how `Navbar.astro`/`Footer.astro` do it for Mission).
5. Add a matching entry (`id`/`label`/`enabled`/`customMessage`) to the
   `page_visibility` collection's list in `public/admin/config.yml` —
   same field shape as the existing three.

---

## Christmas season

Added in December 2026 at the church's request (Ian): a temporary,
self-expiring Christmas look. Built so it can be reused every year by
editing `src/data/christmas.json` (Decap: **"Christmas at Hope"**), with
no code changes.

**What it adds while it's on:**

- **Every page** (`ChristmasSiteLayer.astro`, included once in
  `Layout.astro` under the navbar): a slim banner with CSS fairy lights
  naming the next service and linking to `/whats-on/#christmas`, and a
  canvas snowfall. The snow is only *drawn* inside the dark areas listed in
  `SNOW_AREAS` (`christmas-snow.js`), never over light reading areas or on
  `/safeguarding` and `/privacy-policy`; a ❄ button turns it off per
  visitor (`localStorage`, wrapped in try/catch).
- **Homepage** (under the times strip) and **What's On** (under the hero,
  `id="christmas"`): `ChristmasFeature.astro` — star, light beam, sparkles,
  a live countdown, one card per service with "Add to calendar" (a Google
  Calendar link, and an `.ics` file built per service by
  `src/pages/christmas/[slug].ics.js`), the flyer (open full size /
  download) and a Web Share button with a copy-link fallback.

**How it turns itself off — no rebuild needed.** Static pages don't change
on their own, so the decisions happen in the visitor's browser against
exact moments worked out at build time (`src/lib/christmas.js` converts the
UK-time strings in the JSON to epoch milliseconds, BST-aware):

- `christmas-head.js` (inline in `<head>`, before first paint) sets
  `<html data-xmas="on|off">` from `showFrom`/`showUntil`; CSS hides every
  `.xmas-only` element when it's `off`, so nothing flashes.
- Each service carries `data-xmas-start`/`data-xmas-end` (end = start +
  `hours`); `window.hopeXmas.refresh()` hides finished ones and marks the
  next as `is-current`. It runs inline straight after each list and every
  30 seconds; once all have passed, `afterMessage` shows instead.
- At build time, finished services are left out, and once `showUntil` has
  passed (or `enabled` is false) **nothing Christmas is rendered at all** —
  no markup, no scripts, no `.ics` files. Compared against the pre-Christmas
  build, every page was identical apart from one extra stylesheet link
  (the components' inert CSS).
- `christmas.js` fails *closed*: a bad date or missing field leaves the
  section (or just that one service) out with a build-log warning rather
  than breaking the build — a broken build would block every other CMS
  edit.

**The scripts** are plain JS files in `src/components/christmas/`
(`christmas-head.js`, `christmas-snow.js`, `christmas-feature.js`), pulled
in with `?raw` and emitted with `<script is:inline set:html>` *inside* the
`christmas.live` condition — so they're absent when it's off, and Prettier
can format them (it can't parse inline scripts inside `{…}` in `.astro`).

**Third-party:** one extra Google Fonts request (Dancing Script, for the
headings), only while in season.

**How it was checked:** clean build; headless Chromium with a faked clock
at seven moments (7 Dec, after the Carol Service, during the brunch,
Christmas Eve, after Christmas Day, 6 January, and before 1 December) × five
widths (1440–320px) — right service shown each time, no sideways scroll, no
console errors, snow off for reduced motion and on Safeguarding/Privacy;
builds with `enabled: false`, an expired `showUntil` and a malformed date;
the `.ics` output (RFC 5545 line folding, UTC times); and the Decap form
itself, by running Decap 3.15.1 against `decap-server` locally and
publishing through it — the date fields load and save in exactly the format
`christmas.js` reads.

**To remove it for good** (rather than leave it for next year): delete
`src/components/christmas/`, `src/lib/christmas.js`,
`src/pages/christmas/`, `src/data/christmas.json` and the flyer image,
the Christmas imports and tags in `Layout.astro`, `index.astro` and
`whats-on.astro` (search `EDIT: christmas`), and the `christmas`
collection at the end of `public/admin/config.yml`.

---

## New Year season

Added in December 2026 at the church's request: a temporary, self-expiring
New Year look that takes over from Christmas. Built so it can be reused
every year by editing `src/data/new-year.json` (Decap: **"New Year"**),
with no code changes.

**What it adds while it's on:**

- **Homepage** (`NewYearFeature.astro`, above the normal hero, which is
  untouched): the year standing in a sea of clouds, with a countdown to
  midnight UK time. At midnight the sun comes up behind the numerals, wings
  of light open (Psalm 91:4), and the countdown gives way to the greeting
  and then the prayer, line by line.
- **Every other page** except `/safeguarding` and `/privacy-policy`
  (`NewYearSiteLayer.astro`): a slim strip under the navbar saying how long
  is left, then the greeting, with a link to the homepage scene.

**How it switches itself — no rebuild needed.** The same idea as Christmas:

- `src/lib/new-year.js` turns the JSON into three exact moments:
  `showFrom`, midnight on 1 January of `year`, and `showUntil`.
- `new-year-head.js` (inline in `<head>`, before first paint) sets
  `<html data-new-year="off|before|after">` and checks again every second,
  and whenever a phone wakes up or the Back button is used. CSS shows only
  what matches.
- The first build after `showUntil` (or with `enabled: false`) leaves every
  trace of it out of the pages.
- It fails *closed* throughout: a bad date leaves it out of the build with a
  warning, and the homepage section stays hidden until its countdown script
  has run without a hitch.
- If its dates ever overlap with Christmas, New Year wins. For 2026 the
  Christmas `showUntil` was also brought forward, from 6 January to 28
  December.

**To see any moment early**, add one of these to the homepage address. It
only affects your own view, and works until `showUntil`:
`?new-year=countdown`, `?new-year=midnight` (starts 15 seconds before),
`?new-year=prayer`, `?new-year=off`.

**The moving picture** (`new-year-scene.js`) is plain WebGL with no added
library, and every word is ordinary page text on top of it. The numerals are
drawn from a table of pen strokes in the style of the HOPE logo, so any year
works. The clouds are one 67 KB image, `cloud-sea.webp`. It isn't a normal
photo: its colour channels hold light and solidity, so the same image can be
lit as night or as dawn.

**When a device can't keep up**, it steps down by itself: first coarser
detail, then a picture that holds still. If there's no WebGL, the clouds
don't load, the graphics chip is taken away, or the first frame comes out
wrong, it uses two ready-made stills instead (`still-night.webp`,
`still-dawn.webp`). "Reduce motion" gets a still picture from the start.
With JavaScript off, visitors get the normal homepage.

**How it was checked:** in headless Chromium (current, and 96 from 2021),
WebKit (current, and 16.4, to match an iPhone 8 Plus on iOS 16) and Firefox,
at 21 screen sizes from 320px to 3440px; with a faked clock through midnight
and through 4 January; with each failure above simulated; with the site on
4 January compared pixel by pixel against the version before (identical);
and by publishing through the Decap form locally. Not on physical phones.

**To remove it for good** (rather than leave it for next year): delete
`src/components/new-year/`, `src/lib/new-year.js` and
`src/data/new-year.json`, the New Year imports and tags in `Layout.astro`
and `index.astro` (search `EDIT: new year`), and the `new_year` collection
at the end of `public/admin/config.yml`.

---

## Site logo

The logo in the menu bar and the footer is **Julia's white "HOPE Community
Church" wordmark**, adopted in October 2026 (`baa11c2`). It replaced the
earlier flame-plus-serif-text logo in both places. Julia's notes on the
artwork: it must stay **white**, and the "HOPE" lettering is set in the
**Phosphate** typeface. Two versions were mocked up at the site's real sizes
before choosing — the wordmark exactly as sent, and the wordmark with the
gold flame beside it — and the church chose the wordmark on its own, with
no flame.

**The file:** `public/images/hope-logo-white.svg` — one file, used by both
`Navbar.astro` and `Footer.astro`.

- **Traced, not embedded.** Julia supplied a 1551×874 white-on-transparent
  PNG with a lot of empty space above the lettering. It was traced into a
  single vector path (~11 KB), cropped tight to the artwork (`viewBox="0 0
  1537 741"`, roughly 2.07 : 1). The letters are shapes, not text, so the
  site never has to load the Phosphate font, and the logo stays sharp at
  any size or screen density.
- **The fill is a fixed `#ffffff`, deliberately not `currentColor`.** An
  SVG loaded through `<img>` can't inherit CSS colour from the page, so
  `currentColor` would fall back to black — invisible on the navy bar. If
  the file is ever regenerated, keep the colour hard-coded.

**Sizes** — set in each component's own `<style>` block, not with Tailwind
classes (the old `h-16 w-auto` classes were removed):

| Where | Class | Computers | Phones / tablets (≤ 860px) |
|-------|-------|-----------|----------------------------|
| Menu bar (68px tall) | `.navbar-logo-img` | 50px tall (104px wide) | 44px tall |
| Footer | `.footer-logo-img` | 76px tall (158px wide) | 68px tall |

Each `<img>` also carries explicit `width`/`height` attributes matching its
computer size, so the browser reserves the right space before the file
arrives and nothing jumps while the page loads. The 860px breakpoint is
the same one the menu bar already used to switch to the hamburger menu.
The gold breathing halo behind the navbar logo (`EDIT: logo halo`) was
kept as it was.

**How it was checked:** a clean `npm ci` + `npm run build`; then the built
site in headless Chromium across 8 pages (including the 404 page) at five
widths (1440, 1024, 820, 390 and 320px) — both logos present, loaded, at
the intended sizes, and no sideways scrolling at any width — plus
screenshots of the menu bar and footer reviewed by eye. A quick look on a
real phone and computer after each deploy is still worth doing — automated
screenshots can't stand in for that.

**To replace it in future:** a new white-on-transparent SVG saved over
`public/images/hope-logo-white.svg` updates both places at once. If its
proportions differ noticeably from about 2 : 1, update the `width`/`height`
attributes on both `<img>` tags to match the new shape (height stays as
above; width = height × the new ratio). A PNG would work, but it would
need to be at least 2–3× the displayed size to stay sharp on phones — an
SVG is better.

**What didn't change:** the browser-tab icon, the home-screen icons and
the link-preview picture still use the gold flame (see
[Favicons & share image](#favicons--share-image) below), and so does the
animated flame on the Contact page (`HeroFlame.astro`). The two old logo
files were kept — see [Known unused files](#known-unused-files).

---

## Favicons & share image

Pasting the site's link into WhatsApp, iMessage, or a browser tab used to
show the default Astro starter logo (a plain "A") instead of anything
belonging to the church — `public/favicon.svg`/`favicon.ico` had simply
never been replaced, and the `og:image`/`twitter:image` tags pointed at a
file, `og-image.png`, that was never actually built. Fixed by generating a
full icon set from the church's own flame logo — the same flame drawn in
`HeroFlame.astro`, itself traced from `public/images/logo-white.svg` — plus
a real share-link image styled after the homepage hero.

New files, all in `public/` (see the project structure tree above):

- **`favicon.svg` / `favicon.ico`** (16/32/48px) — the browser tab icon.
- **`apple-touch-icon.png`** (180×180) — iOS "Add to Home Screen".
  Deliberately full-bleed and opaque with square corners: iOS applies its
  own rounded mask and composites any transparency onto black, so a
  transparent or pre-rounded icon would show a black square behind it.
- **`icon-192.png` / `icon-512.png` + `manifest.json`** — Android/PWA
  "add to home screen", referenced from `Layout.astro`'s `<head>` via
  `<link rel="manifest">`.
- **`public/images/og-home.jpg`** (1200×630 JPEG, ~80KB) — the actual
  link-preview image (`og:image` / `twitter:image` in `Layout.astro`),
  replacing the never-implemented `og-image.png` placeholder. That
  placeholder was never actually built as a real image and had no other
  references anywhere in the repo (confirmed by a full-repo search before
  removing it) — it's been deleted (`511f1f2`), not just superseded.

All of the flame artwork used is the same single SVG path + ellipse that
appears in `HeroFlame.astro` — there's no separate "icon version" of the
logo to keep in sync; it's the same flame, just laid out on a plain navy
tile instead of animated.

### Why `og:image` doesn't point at `hopecc.org.uk`

`Layout.astro` builds its canonical and Open Graph URLs from `Astro.site`
(`https://hopecc.org.uk` — see [`astro.config.mjs`](#astroconfigmjs)
below), but link-preview scrapers (WhatsApp, iMessage, Facebook, X) fetch
`og:image` from wherever *that specific tag's URL* points, independent of
the page it was found on. At the time this was built, `hopecc.org.uk`
still resolved to the old host, so an `og:image` pointing there would
have failed to load — which was exactly the symptom that prompted this
fix: the image never showed, even though `og:title`/`og:description` did,
since those are inline in the page's own HTML and don't need a second
fetch.

The fix: `og:image` and `twitter:image` are hardcoded to the CloudFront
domain (`https://d3jmbi4qqbxnbe.cloudfront.net/images/og-home.jpg`)
instead of being built from `Astro.site`. The DNS cutover has since
happened (see "DNS & domain registration" below), so `hopecc.org.uk` does
resolve correctly now — repointing both tags there is possible, but it's
still just optional tidy-up, not a requirement, since the CloudFront URL
keeps resolving indefinitely either way.

### A platform quirk worth knowing

WhatsApp and iMessage cache link previews **per device, with no official
refresh button** — a URL that's already been shared once may keep showing
its old preview (or no preview at all) for days after a fix like this
ships. Testing needs either a URL nobody's pasted before, or a throwaway
query string appended to force a fresh fetch (e.g. `?v=2`).

### If the icons should follow the new logo

The new logo arrived from Julia in October 2026 and replaced the menu bar
and footer logo (see [Site logo](#site-logo) above) — but the church chose
the wordmark **without** the flame, so the icon set and share image here
weren't touched and still show the flame. That's a deliberate "not yet",
not an oversight: whether the icons should change is the church's call.

The icon set isn't auto-generated from `HeroFlame.astro` at build time —
it's a separate, hand-built image set made once from the same flame
artwork. Regenerating it needs a developer or technical volunteer; there's
no `EDIT:` marker here for a non-technical editor, since it isn't a simple
text or photo swap (see `MAINTENANCE-GUIDE.md`'s note on this). One design
point if it's ever done: the full "HOPE Community Church" wordmark is
unreadable at 16–48px, so a tab icon based on the new logo would need a
simpler mark (for example just the "H" or the ringed "O" from the
lettering) on the navy tile, rather than the whole wordmark. Remember the
WhatsApp/iMessage preview caching quirk above when testing.

---

## Tailwind / Vite build fix (important)

This project has flip-flopped between the two official ways of wiring
Tailwind v4 into Astro — the Vite plugin and the PostCSS plugin — because
of two *separate*, unrelated upstream bugs in Astro's Rolldown-based Vite.
As of now, **it's back on the Vite plugin (`@tailwindcss/vite`)**, which is
the current working setup. The history, in case a future dependency update
resurfaces either issue:

**Bug #1 (hit first) — `@tailwindcss/vite` + Rolldown, missing `tsconfigPaths` field.**
`npm run build` would fail intermittently with:

```
[@tailwindcss/vite:generate:build] Missing field `tsconfigPaths` on
BindingViteResolvePluginConfig.resolveOptions
```

(Tracked upstream: [vitejs/vite#22322](https://github.com/vitejs/vite/issues/22322),
[withastro/astro#16542](https://github.com/withastro/astro/issues/16542).)
**Workaround at the time:** switched from the Vite plugin to the PostCSS
plugin (`@tailwindcss/postcss`), which sidestepped this bug entirely.

**Bug #2 (hit after switching to PostCSS) — Rolldown's CSS `@import`
resolver.** With the PostCSS plugin in place, `npm run build` started
failing instead with:

```
[postcss] ENOENT: no such file or directory, open '<project-root>/tailwindcss'
```

This one is a bug in how Rolldown's bundled `postcss-import` resolves the
bare `@import "tailwindcss";` in `global.css` — it was trying to open a
literal file named `tailwindcss` next to `package.json` instead of
resolving the npm package. Reproduced with a real `astro build` in a clean
sandbox; confirmed via a deliberately-broken `postcss.config.mjs` that the
config file itself *was* being loaded correctly, so the fault was further
downstream in Vite/Rolldown's own CSS-import handling, not a misconfiguration.
Pinning `vite` back to `8.0.16` via an override didn't help — the bug is
present there too, so it isn't a narrow version regression. This is a known,
already-traced issue specific to the **PostCSS** code path
([vitejs/vite#22766](https://github.com/vitejs/vite/pull/22766) fixed the
equivalent bug for the Vite-plugin path, not this one).

**Current fix:** since Bug #1 (the original reason for leaving the Vite
plugin) has since been fixed upstream, and Bug #2 (the PostCSS path) hasn't,
the project switched back to `@tailwindcss/vite`:

- `astro.config.mjs` imports `@tailwindcss/vite` and registers it under
  `vite.plugins`.
- `postcss.config.mjs` has been deleted — no longer needed, and leaving it
  in place risked both code paths fighting over the same `@import`.
- `package.json` depends on `@tailwindcss/vite` instead of
  `@tailwindcss/postcss`.

Verified with a completely clean install (`rm -rf node_modules
package-lock.json && npm install && npm run build`) — build succeeds, and
the generated CSS was checked to contain real compiled Tailwind utility
output (not just an empty pass-through), confirming Tailwind is actually
running, not silently skipped. No visual or behavioural change; this only
affects how Tailwind is wired into the build, and the site doesn't yet use
Tailwind utility classes on any page (see [Styling notes](#styling-notes)).

**If this breaks again on a future dependency update:** check which of the
two bugs above has resurfaced (the error message will tell you — `tsconfigPaths`
missing field vs. `ENOENT ... tailwindcss`) before assuming the other plugin
is automatically the fix; they are not the same bug and don't necessarily
get fixed on the same timeline.

---

## `astro.config.mjs`

`site` **must** stay set to `https://hopecc.org.uk`. `Astro.site` (used for
canonical URLs and Open Graph tags in `Layout.astro`) depends on it — removing
or leaving it blank throws `TypeError: Invalid URL` at build time.

### `cssTarget` (older phones and computers)

`vite.build.cssTarget` lists the oldest browsers the CSS has to work in,
roughly 2020 onwards. Please keep it. Without it the build assumes brand-new
browsers only: it strips the `-webkit-` versions of rules and rewrites
`max-width` media queries in a newer form that older browsers ignore. Until
it was added in December 2026, phones that hadn't been updated since about
2022–23 got the desktop menu on a small screen, and solid pale blocks in
place of the homepage hero's words. Up-to-date browsers look exactly the
same with or without it (compared pixel by pixel on every page).

### `/admin` redirect (dev-server workaround)

`astro.config.mjs` also has a `redirects` block:

```js
redirects: {
  '/admin': '/admin/index.html',
},
```

This exists because of a known, currently-open Astro dev-server bug
([withastro/astro#14800](https://github.com/withastro/astro/issues/14800)):
`index.html` files sitting in subfolders of `public/` (like
`public/admin/index.html`, the Decap CMS screen) aren't served for the bare
folder path — visiting `/admin` or `/admin/` 404s in `npm run dev`, and only
the full `/admin/index.html` works. The `redirects` entry above fixes that
for local dev by routing `/admin` through Astro's own router instead of
relying on the buggy static-file serving.

**⚠️ This fix doesn't carry over to the production build.** Running
`astro build` skips creating the `/admin` redirect, because its output path
collides with the real `public/admin/index.html` file — the real file wins,
and the bare `/admin` route silently isn't created in `dist/`. On S3 +
CloudFront, this turned out to be a real, confirmed problem — not just a
theoretical one — and not only for `/admin`: **every** directory-style
page on the site (e.g. `/mission/india`, `/contact/`) hit the same S3/403
issue, since S3 has no built-in "serve this folder's index.html" behaviour
without its own website-hosting mode (incompatible with the private-bucket
setup used here). It's now fixed by a CloudFront Function — see
[Deployment & infrastructure](#deployment--infrastructure) below for how.

---

## Deployment & infrastructure

The site is built as static files (`astro build` → `dist/`) and served from
AWS: **S3** holds the built files, **CloudFront** serves them over HTTPS
with a custom domain, and **GitHub Actions** deploys automatically on every
push to `main`. Two small **Lambda** functions handle the contact form and
Decap CMS's login. Everything is defined in Terraform, in `terraform/`.

**Current status:** all of this is live at **`hopecc.org.uk`** itself now,
not just on CloudFront's own domain — DNS was cut over on 13 September
2026, once everything above had already been proven working first. See
"DNS & domain registration" just below for how the cutover itself works and
what's worth knowing if this zone is ever touched again.

### Old hosting and email (NetNerd)

The site's previous host — a **NetNerd cPanel hosting account**, which ran
the old Sitejet-built site — no longer serves the website. **It still runs
all of the church's email:** the mailboxes themselves (`info@`, `finance@`
and the rest), webmail (`mail.hopecc.org.uk:2096`), cPanel
(`mail.hopecc.org.uk:2083`), and NetNerd's SpamExperts filtering that
incoming mail passes through. In Route 53, the MX records point at
SpamExperts (NetNerd's filtering service), which hands mail on to that
server, and the `mail` A record points at the server itself
(`185.229.21.118`).

**Cancelling the NetNerd hosting package would stop church email**, with no
bounce-back to warn anyone (the same silent pattern as the September 2026
incident in `MAINTENANCE-GUIDE.md`). Before cancelling or downgrading it,
either:

- switch to an email-only plan with NetNerd, if they offer one, keeping the
  same server and mailboxes; or
- move email to another provider first (both Google and Microsoft run
  discounted or free programmes for registered charities — check current
  terms), migrate the mailbox contents, update the MX, SPF, DKIM and `mail`
  records in `route53.tf`, and only then cancel.

The old Sitejet website files on that account are no longer needed and can
be removed whenever convenient — that part is safe.

### Architecture, at a glance

```
Visitor's browser
      │
      ▼
CloudFront (CDN + HTTPS + custom domain)
      │
      ├── default path (/, /whats-on, /admin, ...) ──▶ S3 (private bucket, the built site)
      │
      └── /api/*  ──▶ API Gateway (HTTP API) ──┬──▶ Lambda: contact form ──▶ SES ──▶ info@hopecc.org.uk
                                                 └──▶ Lambda: Decap OAuth  ──▶ GitHub (login for /admin)

git push to main ──▶ GitHub Actions ──▶ npm run build ──▶ aws s3 sync ──▶ CloudFront cache invalidation
                     (authenticates to AWS via OIDC — no stored AWS keys)
```

### DNS & domain registration

`hopecc.org.uk` is **registered** with **Fasthosts Internet Ltd**
(confirmed via Nominet's own RDAP lookup — the registrar is a separate
thing from wherever a domain's DNS happens to be hosted, and it's easy to
assume they're the same company). Its **DNS zone**, though, is hosted on
**Route 53** (hosted zone `Z04766982EAPQFTF6FXLQ`, defined in
`route53.tf`) — not with the registrar, and not with NetNerd, where it
lived before this cutover.

**Why Route 53, not NetNerd:** NetNerd's own DNS panel has no ALIAS/ANAME
record type (confirmed directly by inspecting its "Add Record" dropdown —
only A/AAAA/CAA/CNAME/HTTPS/SVCB/MX/SRV/TXT are offered), and the zone
apex (`hopecc.org.uk` with no subdomain) can never be a plain CNAME per
the DNS spec. Since CloudFront is only reachable by hostname
(`d3jmbi4qqbxnbe.cloudfront.net`), NetNerd had no way to point the bare
domain at it at all. Route 53's own ALIAS record type exists specifically
to solve this for AWS resources, so DNS hosting moved here instead of
building a workaround.

**Why Route 53, not Cloudflare** (the other realistic option): it keeps
everything inside the same AWS/Terraform-managed account as the rest of
this project, and avoids a standing Cloudflare footgun for this exact
setup — if Cloudflare's proxy (its default "orange cloud" mode) ever got
switched on in front of CloudFront, instead of staying DNS-only, it would
silently sit a second CDN in front of the first, breaking things like the
clean-URL CloudFront Function in ways that are annoying to debug months
later by someone who doesn't know the history.

**The four nameservers**, for reference if the domain's delegation at
Fasthosts ever needs checking or restoring:

```
ns-1476.awsdns-56.org
ns-1983.awsdns-55.co.uk
ns-315.awsdns-39.com
ns-745.awsdns-29.net
```

**Rollback:** the old NetNerd DNS zone was left fully intact throughout —
nothing in it was deleted or modified. Rolling back Route 53 means
changing the nameservers at Fasthosts back to `ns1.netnerd.com` /
`ns2.netnerd.com`, not restoring any records, since none were ever
removed from NetNerd's side.

**Two things fixed during the migration, worth understanding before
touching this zone again:**

- **`mail.hopecc.org.uk` is a direct `A` record to `185.229.21.118`**, not
  a `CNAME` to the bare apex like it was on NetNerd. On NetNerd, that
  CNAME only worked because the apex happened to point at the same cPanel
  box that mail lives on. Pointing the apex at CloudFront instead would
  have silently broken webmail login and any email client configured with
  `mail.hopecc.org.uk` as its server, since it would have started
  resolving to CloudFront too. Keep this one as a direct record rather
  than a CNAME to the apex, even if the apex changes again in future.
- **The DKIM record's (`default._domainkey`) `records` value is written
  *without* an outer pair of quotes**, even though it's a TXT value made
  of two quoted strings. Terraform's AWS provider automatically wraps
  every TXT `records[]` element in its own quotes before sending it to
  Route 53 — adding another pair on top (which looks like the "correct"
  way to write a multi-string TXT value by DNS convention) produces a
  doubled `""…"…"""` value that Route 53's API rejects outright. The `\"
  \"` boundary between the two DKIM chunks is still needed in the middle;
  there just shouldn't be a quote at the very start or end. See the
  comment directly above that resource in `route53.tf` for the full
  story.

**Deliberately not replicated into Route 53** — all specific to the old
cPanel/Sitejet hosting, with no purpose once DNS stopped pointing there:
`localhost.hopecc.org.uk`, cPanel's own one-off domain-control-validation
TXT record, and cPanel AutoSSL's four `_acme-challenge` renewal tokens.
`ftp.hopecc.org.uk` was also left out by choice — add it back (pointing
at `185.229.21.118`) if FTP access to the old cPanel account is ever
needed again before that hosting is finally cancelled.

**One pre-existing record worth knowing about, left as-is:** the SPF
record's `+a` mechanism now refers to whatever the apex resolves to
(CloudFront) instead of the real mail-sending server. Harmless —
`185.229.21.118` is also listed explicitly via `ip4:` in that same
record, so outbound mail keeps passing SPF regardless — but `+a` is worth
removing from it as a small tidy-up whenever someone's next in there for
another reason.

*(Unrelated aside from the same session: Fasthosts' registrant contact
details for the domain were found half-updated — a Registrant Type of "UK
Registered Charity" had been selected without the required Charity
Name/Number ever being filled in and saved. Completed using the charity's
official Charity Commission name, "THE HOPE COMMUNITY CHURCH HINCKLEY",
and number 1108872.)*

### The Terraform

Everything below lives in `terraform/` as one flat set of `.tf` files (no
modules/workspaces — this project is small enough that the extra structure
would just be overhead). **Nobody but the person applying it has AWS
credentials configured** — changes are written here, reviewed, then applied
by hand, one resource group at a time, with the plan output checked before
every apply. Terraform's state is kept in its own private S3 bucket
(`state.tf`), with every earlier version saved. To run Terraform from a new
machine, set up the AWS CLI's `default` profile there, then run
`terraform init` in `terraform/`.

| File | What it defines |
|------|------------------|
| `versions.tf` | Pins the Terraform CLI and AWS/archive provider versions |
| `providers.tf` | The AWS provider (`eu-west-2`) plus an aliased `us-east-1` one, required only because CloudFront certificates must be requested there |
| `state.tf` | Where Terraform keeps its own state: a private, versioned S3 bucket, and the backend setting that points at it |
| `variables.tf` | Every configurable value — domain name, budget threshold, GitHub repo, etc. |
| `outputs.tf` | Values printed after `apply`: ACM's DNS validation records, CloudFront's own domain, the IAM sign-in URL, the contact form's direct test URL, the Decap OAuth `base_url`, the GitHub Actions role ARN, and the Route 53 nameservers |
| `s3.tf` | The private site bucket, fully public-access-blocked, encrypted at rest, readable only by this CloudFront distribution |
| `acm.tf` | The TLS certificate for `hopecc.org.uk` + `www` — DNS-validated automatically via records `route53.tf` generates directly from this resource, now that DNS is on Route 53 |
| `cloudfront.tf` | The CDN distribution itself: both origins, the `/api/*` routing, the clean-URL fix, and the custom 404 page mapping — see below |
| `route53.tf` | The Route 53 hosted zone and every DNS record in it — see "DNS & domain registration" above |
| `iam.tf` | The two brothers' read-only + sandbox IAM users, and the "must have MFA" enforcement policy |
| `sandbox.tf` | A separate, low-stakes S3 bucket the brothers can freely read/write, with a 30-day auto-expiry |
| `billing.tf` | An AWS Budget ($/month cap — AWS Budgets always runs in USD, regardless of GBP billing — three warning tiers, emailed to three addresses) |
| `ses.tf` | The verified email identity (`info@hopecc.org.uk`) the contact form sends from |
| `lambda.tf` | The contact form Lambda, its IAM role, and its narrow SES-send permission |
| `api-gateway.tf` | The one HTTP API and its `POST /api/contact` route |
| `decap-oauth.tf` | The Decap CMS OAuth proxy Lambda, its `GET /auth` and `GET /callback` routes, and its narrow SSM-read permission |
| `github-actions-oidc.tf` | The GitHub OIDC trust relationship and the deploy role's permissions (see CI/CD below) |

**AWS resources this creates** (account `249994635027`, region `eu-west-2`
unless noted) — these are identifiers, not secrets, so they're fine to have
here for reference:

| Resource | Name / ID |
|----------|-----------|
| Site bucket | `hopecc-website-249994635027` |
| Sandbox bucket | `hopecc-website-sandbox-249994635027` |
| Terraform state bucket | `hopecc-website-tfstate-249994635027` |
| CloudFront distribution | `E26BTS9MBN5LNH` (`d3jmbi4qqbxnbe.cloudfront.net`) |
| CloudFront OAC | `E2Q0CFO958IOWX` |
| ACM certificate | `us-east-1`, covers `hopecc.org.uk` + `www.hopecc.org.uk` |
| Route 53 hosted zone | `Z04766982EAPQFTF6FXLQ` (`hopecc.org.uk`) |
| HTTP API | `b5emulwcc6` — serves both the contact form and Decap OAuth |
| Lambda functions | `hopecc-website-contact-form`, `hopecc-website-decap-oauth` (both `nodejs22.x`) |
| GitHub OIDC deploy role | `hopecc-website-github-actions-deploy` |
| AWS Budget | `hopecc-website-monthly-budget` ($10/month, 3 tiers) |

### Clean URLs (the CloudFront Function)

A private S3 bucket with CloudFront has no equivalent of S3's own
"website hosting" mode, so there's no automatic resolution of a folder
path (`/admin`, `/contact/`) to its `index.html`. Without a fix, visiting
almost any page directly (not just via an in-site link) returned a masked
403. `cloudfront.tf`'s `aws_cloudfront_function.rewrite_clean_urls` fixes
this on every request, with one important distinction:

- A path that **already ends in `/`** gets `index.html` silently appended —
  safe, since the browser's address bar already shows a directory.
- A path **missing its trailing slash** (`/admin`, not `/admin/`) gets a
  real `301` redirect to the same path *plus* a slash, rather than a
  silent rewrite. This matters specifically for Decap CMS: its admin
  screen fetches `config.yml` using a path *relative to the browser's
  address bar*, so silently serving `/admin`'s content without updating
  the address bar broke that fetch. Redirecting fixes the address bar
  first, so the relative fetch resolves correctly afterwards. The redirect
  keeps any query string — `/contact?enquiry=room-hire` becomes
  `/contact/?enquiry=room-hire`, not plain `/contact/` (losing it once broke
  the Room Hire link).

### The custom 404 page

S3 returns a **403**, not a 404, for a missing object — it can't
distinguish "this doesn't exist" from "you're not allowed to know if it
exists" without leaking bucket contents, so it defaults to the more
restrictive answer. `cloudfront.tf`'s `custom_error_response` maps that
403 to a real 404 response, served from `/404.html` (built from
`src/pages/404.astro`, styled to match the rest of the site rather than
showing a generic error page).

### The contact form & Decap CMS login

Both are small Lambda functions behind the same API Gateway HTTP API,
reached through CloudFront's `/api/*` routing so the browser never leaves
the site's own domain (no CORS involved):

- **Contact form** (`POST /api/contact`) — validates the submission,
  sends it via SES to `info@hopecc.org.uk`. If the request fails for any
  reason, `contact.astro`'s form falls back to opening the visitor's own
  email app, pre-filled with their message, so a bad moment for the API
  never costs a real enquiry.
- **Decap OAuth proxy** (`GET /auth`, `GET /callback`) — stands in for
  the OAuth exchange Netlify would normally provide, so `/admin`'s GitHub
  login works from a plain S3 + CloudFront site. The GitHub OAuth App's
  client ID is a public identifier (safe to commit; see `variables.tf`);
  its client **secret** lives only in SSM Parameter Store
  (`/hopecc-website/decap-oauth/github-client-secret`, `SecureString`) and
  is never written to Terraform state or this repo. Confirmed working
  end-to-end on the live site, not just local dev.

  **Hardened in October 2026:** the login popup only hands the token to
  `https://hopecc.org.uk` or `https://www.hopecc.org.uk` (`ALLOWED_ORIGINS`
  in `terraform/lambda/decap-oauth/index.mjs`) — previously it would reply
  to any website that opened it; each login carries a one-time OAuth
  `state`, checked against a short-lived cookie; and tokens are limited to
  the `public_repo` scope instead of `repo`. **If this repo is ever made
  private, the CMS will stop saving** until `OAUTH_SCOPE` in that file and
  `auth_scope` in `public/admin/config.yml` are both changed to `repo`.
  Editors must use `hopecc.org.uk/admin` (or `www.`) — logging in from the
  CloudFront address is deliberately refused.

### CI/CD

`.github/workflows/deploy.yml` runs on every push to `main`:

1. Check out the repo, set up Node 22, pin `npm@12` (see the `allowScripts`
   note below), `npm ci`, `npm run build`.
2. Authenticate to AWS via **OIDC** — GitHub issues a short-lived signed
   token; `github-actions-oidc.tf`'s trust policy only accepts one scoped
   specifically to this exact repo and the `main` branch. No AWS access
   keys are stored as a GitHub secret at all.
3. Upload `dist/` to `s3://hopecc-website-249994635027` with `aws s3 sync`,
   in three passes: `_astro/` first, then everything else, then a
   delete-only pass for files no longer in the build. New files are always
   up before old ones go.
4. `aws cloudfront create-invalidation` on the one distribution, so
   changes appear immediately rather than waiting for cached copies to
   expire.

**Cache headers:** the invalidation only clears CloudFront's copies, not the
ones in visitors' browsers. Those are controlled by the `Cache-Control`
header set during the upload:

| Files | `Cache-Control` | Why |
| --- | --- | --- |
| `_astro/*` | `public, max-age=31536000, immutable` | The filename contains a hash of the contents, so a changed file always gets a new name |
| Everything else (HTML, `/admin`, images, `manifest.json`) | `no-cache` | The name stays the same when the contents change, so the browser checks for a newer copy each time. If nothing changed, it gets a tiny "304 Not Modified" reply and uses the copy it has |

- CloudFront's `CachingOptimized` policy (`cloudfront.tf`) has a minimum
  cache time of 1 second, so it keeps a `no-cache` file for 1 second and
  then checks S3 again. `_astro/` files can stay at the edge for up to a
  year. No Terraform change is needed for either.
- Every deploy re-uploads every file, because a fresh checkout and build
  makes them all newer than the copies in S3. A change to these headers
  therefore reaches the whole site on the next deploy.
- Keep `--size-only` on the delete pass. Without it, that pass could
  re-upload files with no `Cache-Control` header.

The deploy role's permissions are scoped to exactly those two actions on
exactly this bucket and this distribution — nothing broader.

**Rollback:** `git revert` the commit, push, let the pipeline redeploy.
Deliberately simple — no S3 versioning or "keep last N builds" scheme, both
because it needs zero extra infrastructure and because it's easy to explain
to a future non-technical maintainer.

**If a deploy fails:** "Build site" runs before any AWS step, so a failed
build never touches S3 or CloudFront — the live site simply stays on the
last good version. The catch is *who finds out*: GitHub emails the person
whose push triggered the run. For a CMS publish, that's the editor who
pressed Publish, not the developer — and every later publish will keep
failing until the cause is fixed. Check the repo's Actions tab after any
report of "my change didn't show up". (A failure alert to the developer is
on the [Follow-ups](#follow-ups-october-2026-review) list.)

**`allowScripts` gotcha:** npm 12 blocks dependency install scripts unless
the package.json's `allowScripts` lists the *exact resolved* version from
`package-lock.json` (not just the package name). If a dependency with a
native build step (`sharp`, `esbuild`) is ever bumped, double check
`allowScripts` still matches the lockfile's resolved version — a stale pin
here fails silently at `npm ci` time in CI, not at `npm install` time
locally.

---

## Content editing today vs. the plan

**As of Day 5, the "Core scope" content is CMS-editable via Decap CMS:**
service times, activity cards, gallery photos, the Romania village carousel,
mission stats (India/Romania), and prayer points. These now live as JSON
files in `src/data/` (see below) instead of being hardcoded inside the
`.astro` pages, and `public/admin/config.yml` defines the Decap CMS forms
for editing them.

Decap also now includes a separate **"Show/Hide Pages"** collection for
temporarily switching a whole page on or off (currently used for Mission)
— see [Mission on/off toggle](#mission-onoff-toggle) above. This is a
different kind of control (page visibility, not page content), so it's
covered in its own section rather than folded into "Core scope" above.

**Everything else** — hero text, page copy, contact details, form fields,
the safeguarding PDF link, etc. — is still a direct code edit via the
`EDIT:` comment convention. See `MAINTENANCE-GUIDE.md` for the
non-technical walkthrough of both.

### ✅ Decap CMS login works on the live site

`/admin` is fully wired up: real GitHub login, confirmed working end-to-end
on the live site — first on CloudFront's own domain, and at
`hopecc.org.uk/admin` since the DNS cutover. The OAuth proxy that
makes this possible — a small Lambda behind API Gateway, since a plain S3 +
CloudFront site has nothing like Netlify's built-in OAuth support — is
covered in [Deployment & infrastructure](#deployment--infrastructure)
above. `config.yml`'s `backend.base_url` points at it already.

The CMS config can still be tested fully offline with no AWS/GitHub
involved at all — see the "Testing Decap locally" comment at the top of
`public/admin/config.yml` (`npx decap-server` + `npm run dev`, then visit
`localhost:4321/admin`). Handy for trying out a new field layout before
touching the live config.

### `/admin` script pinning (Day 6b hardening pass)

`public/admin/index.html` loads Decap CMS from unpkg. It used to reference
`decap-cms@^3.0.0`, which let unpkg serve whatever the newest matching
release was on every page load, with no check that the file hadn't
changed. It's now pinned to an exact version — currently
**`decap-cms@3.15.1`** — with a Subresource Integrity (SRI) hash, so the
browser won't run the script if the bytes it receives don't match what was
verified. (The hash was re-checked against the npm package on 16 October
2026 and matches.) Since this script handles GitHub-auth credentials with
push access to `main`, this was worth locking down before the OAuth login
went live in the AWS sessions rather than after.

This means the script **no longer auto-updates**. To bump the Decap
version in future, work in a scratch folder **outside** the repo (running
`npm install decap-cms` inside it would add Decap to `package.json`):

```bash
npm pack decap-cms@<new-version>
tar xzf decap-cms-<new-version>.tgz package/dist/decap-cms.js
echo "sha384-$(openssl dgst -sha384 -binary package/dist/decap-cms.js | openssl base64 -A)"
```

Then update both the version number and the `integrity` attribute in
`public/admin/index.html` together — never hand-edit or guess the hash —
and test logging in and publishing at `hopecc.org.uk/admin` after the
deploy.

One caveat worth knowing: `dist/decap-cms.js` is webpack code-split and
dynamically loads further chunk files from unpkg at runtime as different
CMS features are used. The SRI hash only covers the entry file the
`<script>` tag points at — it doesn't extend to those chunks. Fully
closing that gap would mean self-hosting the whole `dist/` folder instead
of pulling from unpkg; not needed now, but worth remembering if the
threat model here ever tightens further.

### The `src/data/` JSON files

| File | Used by | What it holds |
|------|---------|----------------|
| `services.json` | `index.astro` (times strip) + `whats-on.astro` (Services section) | Service times — editing this once keeps both of those in sync (previously these were two separate hardcoded lists, a known source of drift). **Not everything, though:** `Footer.astro` has its own hardcoded Sunday times (`EDIT: service times`), and "10:30" is also written out as plain text in `index.astro`, `whats-on.astro` and `watch-listen.astro` — see [Follow-ups](#follow-ups-october-2026-review) |
| `activities.json` | `whats-on.astro` | Rocky Kids, Fusion Youth, Dadz, Coffee N Chat cards. (Coffee N Chat is **also** in `services.json` — two separate copies on the same page) |
| `gallery.json` | `whats-on.astro` | "Life at Hope" photo gallery |
| `romania-carousel.json` | `MissionRomaniaContent.astro` (the `/mission/romania` page) | The sliding village photo carousel |
| `mission-stats.json` | `MissionOverviewContent.astro` (overview cards) + `MissionIndiaContent.astro` + `MissionRomaniaContent.astro` | Headline numbers — same drift-prevention benefit as `services.json`. Each stat has a `showOnOverview` flag controlling whether it appears on the summary card |
| `prayer-points.json` | `MissionIndiaContent.astro` + `MissionRomaniaContent.astro` | "How to Pray" lists |
| `christmas.json` | Everything in `src/components/christmas/` and `src/pages/christmas/[slug].ics.js` (via `src/lib/christmas.js`) | The seasonal Christmas look: on/off, `showFrom`/`showUntil` dates, the services, wording and flyer — see [Christmas season](#christmas-season) |
| `new-year.json` | Everything in `src/components/new-year/` (via `src/lib/new-year.js`) | The New Year look: on/off, the year, `showFrom`/`showUntil` dates, the greeting, prayer and verses — see [New Year season](#new-year-season) |
| `page-visibility.json` | `mission.astro`, `mission/india.astro`, `mission/romania.astro`, `Navbar.astro`, `Footer.astro` (via `src/lib/page-visibility.js`) | On/off state + optional custom message per toggleable page — see [Mission on/off toggle](#mission-onoff-toggle) above |

One small content fix made during this migration: the India "baptisms" stat
had two different labels in the two places it appeared ("Baptised
believers" on the overview card vs. "New baptisms" on the full page) — now
unified to "New baptisms" everywhere, sourced from the same file. Same for
two of the Romania stat labels (shortened to match between the overview
card and the full page).

**Not yet built:** the "Full scope" option (making every remaining
`EDIT:`-marked field CMS-editable) was considered and explicitly not
chosen for now — see Day 5 notes for the reasoning.

---

## Known unused files

- **`src/components/Welcome.astro`** — leftover boilerplate from the original
  Astro starter template. It is not imported anywhere (`index.astro` uses
  `Layout.astro` instead). Safe to ignore, or delete it entirely if you want
  to tidy the repo — nothing depends on it. If you do, delete
  `src/assets/astro.svg` and `src/assets/background.svg` with it: they're
  only imported by `Welcome.astro`.
- **`public/images/logo-navy.svg`** — the old footer logo, no longer shown
  anywhere since the October 2026 logo change (see [Site logo](#site-logo)).
  Nothing references it. Kept for now in case the church wants the old look
  back; safe to delete once nobody does. (Deleting it means it disappears
  from the live site on the next deploy, since the deploy syncs with
  `--delete`.)
- **`public/images/logo-white.svg`** — the old menu bar logo, also no longer
  shown on any page. **Not** quite unused, though: it's the original
  artwork the flame in `HeroFlame.astro` and the whole icon set were traced
  from, and comments in `HeroFlame.astro` and `Layout.astro` point at it as
  that source. Keep it unless the flame is retired everywhere.

---

## Known flagged items (intentionally left as-is)

These were spotted during a code-quality review. Most have since been
resolved (see below) — one remains outstanding by design:

- **`watch-listen.astro`** has an unused sermon-archive scaffold — a
  `featuredSermons` placeholder array plus matching `.sermons-*` /
  `.sermon-card` CSS — sitting ready for when a real sermon archive or YouTube
  playlist integration goes live. It isn't rendered on the page yet. **Left
  untouched deliberately** — this page is currently under active development,
  so the scaffold stays as-is until that work is done.

### Resolved

- ~~`Navbar.astro` listed the menu links twice~~ — fixed. Both the desktop
  nav and the mobile hamburger menu are now built from a single shared
  `navLinks` list defined once in the component, so adding, removing, or
  renaming a link only needs to happen in one place.
- ~~`mission.astro` had a dead `.cta-section` CSS block~~ — removed. No
  matching HTML existed anywhere in the file; the leftover styles (including
  a duplicate copy inside the mobile media query) have been deleted with no
  visual or behavioural change.
- ~~`mission/romania.astro`'s photo carousel required a matching dot button
  to be hand-added for every new photo~~ — fixed. The carousel script now
  counts the actual photo elements and generates the dot buttons itself at
  runtime, so photos are the only list a maintainer needs to touch.
- ~~`contact.astro`, `safeguarding.astro`, and `privacy-policy.astro` were
  standalone HTML documents with their own duplicated `<nav>` markup~~ —
  migrated onto the shared `Layout.astro` / `Navbar` component, so
  navigation is maintained in one place across the whole site.
- ~~`mission/romania.astro` had a malformed CSS comment~~ — a comment
  written as `/* ... -->` (mixing CSS and HTML comment syntax) was silently
  swallowing the entire rest of the stylesheet as one giant unclosed
  comment. Fixed by closing it properly with `*/`.
- ~~`Navbar.astro` was leaking internal comments into the live site's
  HTML~~ — three HTML-style comments (`<!-- -->`) were sitting inside JS
  map/ternary expressions, so Astro rendered them as literal text into
  every page's navigation markup instead of stripping them at build time
  (one was duplicating once per dropdown sub-link). Converted to JS-style
  `{/* */}` comments, which Astro does strip. Verified via a diff of the
  built HTML before and after — the comments no longer appear in any
  shipped page.
- Code formatting pass completed with Prettier + the official Astro plugin
  across all 13 in-use files (`watch-listen.astro` excluded, per its
  active-development status above). Verified via a real `astro build`
  before and after, plus a whitespace-normalized diff of every generated
  page — all differences were harmless whitespace inside existing tags,
  never new gaps between elements.
- ~~Stale comments in `config.yml`, `cloudfront.tf` and the Route 53
  validation notes~~ — tidied up on 15 September 2026 (`0f3c41e`). The last
  one, the header comment in `public/admin/index.html` (which still said the
  OAuth proxy was "planned for Phase 3" and pointed at the wrong guide for
  bumping the Decap version), was corrected in October 2026.
- ~~GitHub's default branch was a stale `dev` branch~~ — `main` made the
  default and `dev` (fully merged) deleted on 8 October 2026, so new clones
  and GitHub's web editor start from the branch that actually deploys.
- ~~Five page titles said "Hope Community Church" twice~~ — What's On,
  Watch & Listen and the three Mission pages passed a title that already
  ended in "| Hope Community Church", and `Layout.astro` adds that suffix
  itself, so browser tabs, search results and link previews showed it
  twice. Fixed in October 2026; the built HTML was compared before and
  after, and only the `<title>`, `og:title` and `twitter:title` tags of
  those five pages changed.
- ~~Stale code comments~~ — a 16 October 2026 audit checked these docs and
  the code comments against the code. Fixed: comments that still said the
  homepage has the flame or that a new logo was "arriving from Ian"; CMS
  collection references to a "Website Sections" screen (it's "Show/Hide
  Pages"); the Mission content components still headed with their old page
  paths; a broken `EDIT: support` pointer in `MissionIndiaContent.astro`;
  the safeguarding page naming a background photo it doesn't use;
  pre-launch wording in `config.yml`; and Terraform comments/output
  descriptions that still described the DNS cutover as future work or said
  `www` redirects to the apex (it doesn't — see Follow-ups). Comment-only:
  the built pages differ only in the text of three HTML comments (plus the
  comments in the published `admin/config.yml`, whose settings parse
  identically), and a parse of the Terraform shows only comments and three
  `output` descriptions changed, which Terraform doesn't keep in state.

---

## Follow-ups (October 2026 review)

Small things worth doing, roughly in priority order. None of them is
breaking anything today.

1. **Tell the developer when a deploy fails, and stop deploys racing.** In
   `deploy.yml`: add a `concurrency` group (so two CMS publishes close
   together queue instead of syncing over each other), and a final
   `if: failure()` step that opens a GitHub issue assigned to the developer
   (see "If a deploy fails" under CI/CD for why this matters).
2. **Sunday times are still hardcoded outside `services.json`.** A Sunday
   time changed in the CMS won't update any of these:
   - `Footer.astro` — both times ("10:30 am", "6:00 pm"), under
     `EDIT: service times`;
   - "10:30" written into sentences in `index.astro` (the page's meta
     description, and the Watch & Listen info card), `whats-on.astro` (the
     "New here?" box) and `watch-listen.astro` (three places).

   Fix: have the footer read the `sunday-morning` / `sunday-evening`
   entries' `shortTime` the same way `index.astro` does, and either do the
   same in those sentences or reword them so they don't state the time.
   Until then, `MAINTENANCE-GUIDE.md` ("1. Service times") lists every
   place to change by hand.
3. **Basic protection on `main`.** A repository ruleset that blocks force
   pushes and branch deletion is free on a public repo and doesn't interfere
   with the CMS publishing straight to `main`. While in Settings, turn on
   secret scanning and push protection (also free for public repos).
4. **Rate-limit the API.** The contact form already has a honeypot and
   length limits, but the HTTP API stage has no throttling, so a script
   could still flood `info@` with submissions. A `default_route_settings`
   throttle on `aws_apigatewayv2_stage.default` (e.g. a small burst and a
   few requests per second) costs nothing.
5. **Protect the Terraform that can't be easily rebuilt.** Add
   `lifecycle { prevent_destroy = true }` to the Route 53 zone, the mail /
   MX / SPF / DKIM records, the ACM certificate, the site bucket and the
   distribution — a no-change plan that makes an accidental destroy
   impossible.
6. **Node.js 22 reaches end of life in April 2027.** Before then, bump the
   two Lambdas' `runtime = "nodejs22.x"`, `node-version` in `deploy.yml`,
   and `engines.node` in `package.json` to the next LTS, and test.
7. **Don't cancel NetNerd until email has a plan** — see
   [Old hosting and email](#old-hosting-and-email-netnerd).
8. **Privacy policy read-through.** It predates the AWS contact form and the
   Cloudflare analytics beacon; worth whoever owns the policy checking it
   still describes how visitors' data is handled and who processes it.
   Specific points a 16 October 2026 read found: it says the site may use
   "analytics cookies", but Cloudflare Web Analytics is cookieless; and it
   doesn't name the services that handle visitors' data — AWS (hosting,
   and the contact form, which sends through SES), Cloudflare (analytics),
   Google (the Nunito font on every page, the Maps embed on Contact, the
   Calendar embed on What's On) and NetNerd (where emails to the church
   are stored). The wording is the church's call, not a code change.
9. **Optional tidy-ups:** point `og:image` / `twitter:image` at
   `hopecc.org.uk` (see "Why `og:image` doesn't point at `hopecc.org.uk`");
   remove `+a` from the SPF record (see "DNS & domain registration");
   redirect `www.hopecc.org.uk` to `hopecc.org.uk` — both currently serve
   the site, and since CMS logins are stored per address, editors should
   always use `hopecc.org.uk/admin`.
10. **Prettier has drifted since the formatting pass.** As of 16 October
    2026, `npx prettier --list-different src` flags 10 files: `Footer.astro`,
    `Navbar.astro`, `Layout.astro`, `index.astro`, `contact.astro`,
    `MissionAtmosphere.astro`, the three `Mission…Content.astro` files and
    `global.css`. All of them were already flagged before the October 2026
    logo change, which deliberately didn't reformat anything so its diff
    stayed limited to the logo. `npx prettier --write` re-wraps unrelated
    markup (in `Footer.astro`, for example, the Mission, Facebook and
    YouTube links), so do it as its own commit and compare the built HTML
    before and after, the same way the original formatting pass was
    checked (see Resolved, above).
11. **New icons from the new logo — only if the church wants them.** See
    "If the icons should follow the new logo" under Favicons & share
    image. Not a problem today; the flame icons are still on-brand.
12. **No `robots.txt` or sitemap.** Neither exists (checked 16 October
    2026). Worth adding alongside setting up Google Search Console: a
    `public/robots.txt` that points at the sitemap, and a sitemap generated
    at build time (Astro's official `@astrojs/sitemap` integration does
    this, using the `site` value already in `astro.config.mjs`).
13. **Decap CMS is a few releases behind.** The pinned version is 3.15.1;
    npm's latest on 16 October 2026 was 3.17.1. Not urgent — bump it when
    convenient using the procedure under "`/admin` script pinning", then
    test logging in and publishing.
14. **The homepage mentions a live stream that doesn't exist yet.** The
    Watch & Listen info card in `index.astro` says "join our live stream
    every Sunday morning at 10:30 am", but the Watch & Listen page itself
    says live streaming is coming soon. Worth asking the church which
    wording they want until the stream exists.

---

## Pre-launch plan (status)

| Day | Task | Status |
|-----|------|--------|
| 1 | Dependency audit + migrate contact/safeguarding/privacy-policy onto shared Layout/Navbar/Footer | ✅ Done |
| 2 | Security review (whats-on.astro, romania.astro carousel script) | ✅ Done — no issues found |
| 3 | Consistent commenting pass across all in-use files | ✅ Done |
| 3b | README + plain-English maintenance guide | ✅ This document |
| 3c | Navbar.astro duplicate-list fix (single shared `navLinks` list) | ✅ Done |
| 3d | mission.astro dead `.cta-section` CSS removed | ✅ Done |
| 3e | romania.astro carousel dot-indicator dependency removed (dots now auto-generated from photo count) | ✅ Done |
| 4 | Code formatting pass (Prettier + Astro plugin, watch-listen.astro scaffold left untouched — page under active development). Also fixed the Tailwind/Vite build bug and two other bugs found along the way (see Resolved, above) | ✅ Done |
| 5 | Decap CMS setup (config, GitHub OAuth app) | ✅ Done — config.yml + data extraction complete. Real login went live in the AWS deployment phase below (Session 3) |
| 6 | CMS testing + maintainer instructions for `/admin` | ✅ Done — hands-on testing complete, all findings resolved |
| 6b | Final pre-AWS audit (security/performance sweep before Phase 3) | ✅ Done — dead `/admin` redirect comment corrected, `noindex` added to the CMS admin screen, this status table updated |
| 6c | Admin panel hardening — Decap CDN script pinned to an exact version with an SRI hash (was an unpinned `^3.0.0` range) | ✅ Done — see "`/admin` script pinning" in Content editing section |
| 7+ | AWS deployment (S3, CloudFront, ACM, Lambda, API Gateway) + GitHub Actions CI/CD | ✅ Done — see the AWS deployment table below |
| 7a | Cinematic "candlelit windows" glow treatment added to the Contact page's contact-details card (client-requested, during final pre-DNS review) | ✅ Done |
| 7b | Matching glow theme extended to `Navbar.astro` (client-requested) | ✅ Done |
| 7c | Homepage hero heading changed to "Christ centred, People focused" (client-requested) | ✅ Done |
| 7d | Homepage hero rebuilt around a real photo of the building; `HeroAtmosphere.astro` deleted as no longer used (client-requested) | ✅ Done — see "Homepage hero" above |
| 7e | Favicon + share-link image built from the flame logo; `og:image`/`twitter:image` fixed to a fetchable URL (client noticed the wrong icon/missing preview when sharing the link) | ✅ Done — see "Favicons & share image" above |
| Last | DNS cutover, launch, wind-down + ownership handover | DNS cutover ✅ Done (13 Sept 2026) — live at `hopecc.org.uk` via Route 53 + CloudFront, see "DNS & domain registration" above. Wind-down + handover still in progress |

**AWS deployment (this ran as its own set of sessions, tracked separately
since it's infrastructure work rather than code):**

| Session | Task | Status |
|---------|------|--------|
| 1 | AWS foundations + static hosting (S3, CloudFront, ACM, IAM, budget) | ✅ Done |
| 2 | Contact form backend (Lambda, API Gateway, SES) | ✅ Done |
| 3 | Decap OAuth proxy + `/admin` routing | ✅ Done — real GitHub login confirmed working end-to-end on the live CloudFront domain |
| 4 | CI/CD, rollback strategy, package-manager confirmation | ✅ Done — also caught and fixed two bugs (clean URLs, missing 404 page) and one commit gap (`config.yml`'s `base_url`) that would otherwise have surfaced during DNS cutover |
| 5 | DNS cutover, launch, wind-down + ownership handover to Ian | DNS cutover ✅ Done — DNS hosting moved from NetNerd to Route 53 and nameservers switched at Fasthosts; the site is now live at `hopecc.org.uk` itself. Wind-down + handover to Ian still in progress |

See [Deployment & infrastructure](#deployment--infrastructure) above for
what all of this actually built.

**Post-launch site changes** (ordinary site work happening after launch,
tracked separately since it isn't part of the phased pre-launch plan
above):

| Date | Task | Status |
|------|------|--------|
| 14 Sept 2026 | Mission section temporarily disabled at the church's request (content under review), then rebuilt as a proper CMS-driven on/off toggle so switching it back on is self-service rather than needing a code change | ✅ Done — see [Mission on/off toggle](#mission-onoff-toggle) above. **Currently switched off.** |
| 16 Oct 2026 | New logo: Julia's white "HOPE Community Church" wordmark (no flame) in the menu bar and footer, traced to `public/images/hope-logo-white.svg` and sized for computers and phones (`baa11c2`). Stale logo comments in `HeroFlame.astro` / `Layout.astro` corrected, docs updated | ✅ Done — see [Site logo](#site-logo) above. Tab icons and share image deliberately still use the flame |
| 16 Oct 2026 | Docs audit: `README.md`, `MAINTENANCE-GUIDE.md` and code comments checked line by line against the code; corrections made, and five doubled page titles fixed | ✅ Done — see Resolved and Follow-ups 2, 8 and 12–14 above |
| 7 Dec 2026 | Christmas at Hope: seasonal banner with fairy lights, snow, and a "Christmas at Hope" section (countdown, services with "Add to calendar", the flyer) on the homepage and What's On; editable in `/admin`, and switches itself off after `showUntil` | ✅ Done — see [Christmas season](#christmas-season) above |
| 28 Dec 2026 | New Year: a countdown at the top of the homepage that turns into a greeting and prayer at midnight, and a slim strip on the other pages; editable in `/admin`, and gone again on 4 January. Also fixed the menu and homepage hero on older phones (`cssTarget`) | ✅ Done — see [New Year season](#new-year-season) and [`cssTarget`](#csstarget-older-phones-and-computers) above |

---

## Contact

Hope Community Church, Deveron Way, Hinckley, Leicestershire, LE10 0XD
Registered Charity No. 1108872
info@hopecc.org.uk

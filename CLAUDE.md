# Hope Community Church website: working rules for Claude

## Start of every session
- Read `private/PROGRESS.md` if it exists. That file is the current state and to-do list.
- Run `git pull` before changing anything. Decap CMS (`/admin`) commits straight to `main`, so the local copy falls behind.
- Don't read README.md or MAINTENANCE-GUIDE.md in full. Search them for the section the task needs.

## How David works
- Windows and PowerShell, from the repo root. Give one step at a time, with exact commands, in plain English.
- Use `git --no-pager ...` for long git output.
- Keep answers short. Don't recap the steps you took.

## Safety (non-negotiable)
- Every push to `main` deploys to the live site in about a minute. Never commit to `main` or push to it.
  Work on a branch (`git switch -c <short-name>`), push the branch, and let David review and merge the pull request.
- Terraform and AWS are David's job, by hand. Never run `terraform apply`, `destroy`, `import` or `state`, or any AWS command that changes something.
  You can edit `.tf` files. Run `terraform plan` only when David asks.
- Never open `terraform.tfstate` or any secrets file. Never put keys, tokens or passwords in files, commits or chat.
- The repo is PUBLIC. Never describe an unfixed security weakness in a committed file, a commit message or a PR. Private notes go in `private/`, which git ignores.
- `src/data/page-visibility.json`: the Mission pages (all three) stay `enabled: false` until David says Julia has approved them. Never flip them, not even to test.
  Invalid JSON in that file breaks the whole site build.
- Don't change the main CMS behaviour. Decap must keep publishing straight to `main`, so never suggest a "require pull request" rule on `main`.

## Definition of done
- `npm run build` passes. Then tell David exactly what to check in `npm run preview` (http://localhost:4321), and at which screen widths.
- Keep diffs minimal: only the lines the task needs.
- Ten files already have Prettier drift (Footer, Navbar, Layout, index, contact, MissionAtmosphere, the three Mission*Content files, global.css).
  Never run `prettier --write` on existing files as part of a feature. Format new files only.
- If the change affects how something is edited or works, update the relevant section of MAINTENANCE-GUIDE.md and/or README.md in the same branch.
- When changing or documenting a value, grep all of `src/` for every form of it (e.g. `10:30` and `10:30am`, and the phone number both with and without spaces), not just the `EDIT:` markers.

## Project facts
- Astro 7, with Tailwind v4 via `@tailwindcss/vite` (not PostCSS). Most styling is hand-written CSS in `<style>` blocks.
  Brand colours: navy #0d1f3c, blue #4a90c4, pale blue #e8f2f9, gold #c9a84c, gold-light #f0dfa0, cream #f7f9fc. Font: Nunito (800 for headings).
- `astro.config.mjs`: `site` must stay `https://hopecc.org.uk`.
- CMS-editable content lives in `src/data/*.json`, with the forms in `public/admin/config.yml`. `EDIT:` comments mark the hand-editable spots.
- Deploy: GitHub Actions on push to `main` (build → S3 sync → CloudFront invalidation). A failed build never deploys.
- npm 12 `allowScripts` in package.json must match the lockfile's exact version if sharp or esbuild is ever bumped.
- Email is on NetNerd, not AWS. `mail.hopecc.org.uk` must stay a direct A record (never a CNAME to the apex).
- The Christmas feature (`src/data/christmas.json`, `src/lib/christmas.js`) switches itself off. It fails closed.

## Gotchas learned the hard way
- An SVG shown through `<img>` can't use `currentColor` (it falls back to black). Hard-code the fill.
- Tailwind preflight sets `svg` and `img` to `display: block`, so an icon inside link text needs `display: inline`.
- `overflow: hidden` on an ancestor breaks `position: sticky`. Use `overflow: clip`.
- `is:inline` scripts aren't TypeScript-compiled. Inline scripts inside `{cond && ...}` break Prettier.
  Use a `.js` file imported with `?raw` and emitted via `<script is:inline set:html={js} />`.
- HTML `<!-- -->` comments in `.astro` markup ship in the page source. Frontmatter and CSS comments don't.
- PowerShell: `Expand-Archive` and `Copy-Item` treat `[ ]` as wildcards (use `tar -xf`).
  `git diff --stat` doesn't show new files (run `git add -A`, then `git diff --cached --stat`).

## End of session
When David says "update progress", rewrite `private/PROGRESS.md`. Keep it under about 80 lines, with these sections:
Current state (branch/HEAD), Done recently (newest first, with commit hashes; keep about 5 and drop older ones),
In progress, Next (priority order), Waiting on people. Then tell David it's done in one line.

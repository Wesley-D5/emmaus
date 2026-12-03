# Emmaus

**Hearts burning. Scriptures opened.**

Emmaus is a free Bible study web app. It is a plain static site: no server, no accounts, no ads, no tracking. Everything it needs is in this repository, so it keeps working for as long as the files are hosted, and after the first visit it works with no connection at all.

## What is in it

- **Reader.** Five public-domain translations (BSB, KJV, ASV, YLT, NHEB), side-by-side view, verse-per-line or paragraph layout, read aloud, highlights in five colours, notes and bookmarks.
- **Original languages.** Tap any verse to see its Hebrew or Greek word by word, with transliteration, gloss and grammar. Every word opens a word study: definition, how it is translated, and every place it occurs.
- **Cross-references.** 341,421 of them, shown beside each verse.
- **Explore.** A zoomable atlas of the whole web of cross-references: pinch, drag or scroll from the whole canon down to one chapter, tap a book or chapter to light up its links, isolate the links between two books, filter by Testament or strength, and open any link to read the verses on both ends. Works with touch on phones and with a mouse or trackpad on laptops.
- **Search.** Whole-Bible search with exact phrases, prefixes and exclusions, plus Hebrew and Greek words by meaning, sound or Strong's number.
- **Library.** A short introduction to each of the 66 books: what it is, how it is built, key verses, and where it fits.
- **Courses.** Eleven interactive courses (67 lessons) that teach how to read biblical narrative, poetry and the storyline of the whole Bible. Lessons are built from interactive pieces: mirror structures, linked passages, timelines, threads traced across the canon, quizzes and reflection prompts.
- **Reading plans**, progress tracking, backup and restore, light and dark themes, reduced-motion support, installable on a phone.
- **ESV and NLT (optional).** These are copyrighted, so their text is not in this repository. A visitor can add a free personal API key in Settings and Emmaus will show them live from the publishers.

## Put it online (GitHub Pages)

1. Push this folder to a GitHub repository.
2. In the repository: **Settings → Pages → Build and deployment → Deploy from a branch**, pick `main` and `/ (root)`, and save.
3. A minute or two later the site is live at `https://<your-username>.github.io/<repository>/`.

Any static host works the same way (Netlify, Cloudflare Pages, an S3 bucket, a USB stick with a local server). There is no build step.

## Run it on your own computer

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173>. (Opening `index.html` directly from disk will not work, because browsers block module scripts on `file://`.)

## Changing things

| To change | Edit |
| --- | --- |
| App name, tagline, site-wide ESV/NLT keys | `config.js` |
| Colours, type, motion | `assets/css/base.css` (the tokens at the top) |
| A course, or add a new one | `assets/js/content/courses/` — see `tools/COURSES.md` |
| Book introductions | `assets/js/content/book-intros.js` |
| Reading plans | `assets/js/views/plans.js` |

After changing any file, run this so installed copies pick up the update:

```bash
node tools/build-precache.mjs
```

Check course content with `node tools/validate-courses.mjs` and introductions with `node tools/validate-intros.mjs`.

A note on `config.js` keys: anything in this file is public once the site is published. The ESV and NLT APIs have usage limits and terms of their own, so read those before putting a key there. The safer route is for each reader to add their own key in Settings.

## How it is built

- Vanilla JavaScript modules, CSS and HTML. No framework, no bundler, no dependencies.
- `index.html` loads `assets/js/main.js`, a small hash router that lazy-loads one module per screen from `assets/js/views/`.
- `data/` holds the Bible as small JSON files, one per book, fetched on demand and cached by the service worker (`sw.js`).
- `tools/build-data.mjs` converts the raw sources into `data/`. `tools/fetch-sources.sh` downloads those sources and rebuilds everything from scratch.
- Notes, highlights and progress are stored in the browser's `localStorage` under one key, `emmaus:v1`.

## Sources and licences

| What | Source | Licence |
| --- | --- | --- |
| BSB, KJV, ASV, YLT, NHEB text | [scrollmapper/bible_databases](https://github.com/scrollmapper/bible_databases) | Public domain |
| Tagged Hebrew OT (TAHOT), tagged Greek NT (TAGNT), brief lexicons (TBESH, TBESG) | [STEPBible Data](https://github.com/STEPBible/STEPBible-Data), Tyndale House, Cambridge — [STEPBible.org](https://www.stepbible.org) | CC BY 4.0 (reformatted for this app) |
| Cross-references | [OpenBible.info](https://www.openbible.info/labs/cross-references/) | CC BY |
| Fraunces, Literata, Inter, Noto Serif Hebrew | Their respective authors | SIL Open Font License 1.1 |
| App code | This project | MIT |
| Courses and book introductions | This project | CC BY-SA 4.0 |

The ESV® text is © Crossway and the NLT text is © Tyndale House Foundation. Neither is distributed here; each is fetched from its publisher's API only when a reader supplies a key, and the required copyright notice is shown with the text.

Emmaus is an independent project. It is not affiliated with, endorsed by, or derived from the materials of BibleProject, Logos Bible Software (Faithlife), Crossway or Tyndale House Publishers. The courses are original writing and will contain mistakes; corrections are welcome.

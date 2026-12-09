# Emmaus

**Hearts burning. Scriptures opened.**

Emmaus is a free Bible study web app. It is a plain static site: no server, no accounts, no ads, no tracking. Everything it needs is in this repository, so it keeps working for as long as the files are hosted, and after the first visit it works with no connection at all.

## What is in it

- **Reader.** Eleven translations — NIV, ESV, NLT, KJV, CSB, NASB, NRSV, BSB, ASV, YLT and NHEB, ordered by popularity — all bundled in `data/text/`, side-by-side view, verse-per-line or paragraph layout, read aloud, highlights in five colours, notes and bookmarks.
- **Listen.** Human narration, streamed, with the verse being read lit up as it goes: three narrators for the whole BSB, LibriVox volunteers for the ASV New Testament and parts of the KJV and YLT. Where a translation has no recording that may be played inside another app (NIV, NLT, CSB, NASB, NRSV, NHEB), a narrator reads the BSB while you follow along, and the menu links to the publisher's own free player. The device's built-in voice works offline for everything.
- **Original languages.** Tap any verse to see its Hebrew or Greek word by word, with transliteration, gloss and grammar. Every word opens a word study: definition, how it is translated, and every place it occurs.
- **Cross-references.** 341,421 of them, shown beside each verse.
- **Explore.** A zoomable atlas of the whole web of cross-references: pinch, drag or scroll from the whole canon down to one chapter, tap a book or chapter to light up its links, isolate the links between two books, filter by Testament or strength, and open any link to read the verses on both ends. Works with touch on phones and with a mouse or trackpad on laptops.
- **Search.** Whole-Bible search with exact phrases, prefixes and exclusions, plus Hebrew and Greek words by meaning, sound or Strong's number.
- **Library.** A short introduction to each of the 66 books: what it is, how it is built, key verses, and where it fits.
- **Courses.** Eleven interactive courses (67 lessons) that teach how to read biblical narrative, poetry and the storyline of the whole Bible. Lessons are built from interactive pieces: mirror structures, linked passages, timelines, threads traced across the canon, quizzes and reflection prompts.
- **Reading plans**, progress tracking, backup and restore, light and dark themes, reduced-motion support, installable on a phone.
- **Memory cards.** “Thy word have I hid in mine heart” — with a system. Add verses from the reader's selection bar, your highlights, or a reference box; spaced repetition brings each one back exactly when forgetting would take it (one day, three, seven, a month). Streaks included. Everything stays on the device.
- **Accent colours.** Ten palettes (gold, ember, rose, violet, lapis, teal, olive, sky, coral, magenta) in Settings → Reading & appearance; the whole site re-tints instantly and the choice is remembered.
- **Notes.** A notebook of your own pages: a title, free-form writing, and any verses you attach — from the reader's selection bar, from your highlights, or by typing a reference. Stored on the device, included in backups.
- **Made for the home screen.** Installed on an iPhone or Android home screen it runs full screen, has its own Back button, respects the notch and home indicator, and picks up where you left off.

## Put it online (GitHub Pages)

1. Push this folder to a GitHub repository.
2. In the repository: **Settings → Pages → Build and deployment → Deploy from a branch**, pick `main` and `/ (root)`, and save.
3. A minute or two later the site is live at `https://<your-username>.github.io/<repository>/`.

Any static host works the same way (Cloudflare Pages, an S3 bucket, a USB stick with a local server). There is no build step.

## Run it on your own computer

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173>. (Opening `index.html` directly from disk will not work, because browsers block module scripts on `file://`.)

## Read the whole Bible aloud, on your own machine

Most translations already have free human narration that the Listen menu links to. Two of them (NRSV, NHEB) do not — so Emmaus grows its own: it synthesises the entire Bible locally with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), an Apache-2.0 speech model, on your own computer. No API, no cloud, nothing leaves the machine.

```bash
uv venv tools/.venv-tts --python 3.12
uv pip install --python tools/.venv-tts/bin/python kokoro-onnx numpy

tools/.venv-tts/bin/python tools/tts_bible.py --list-voices   # 28 English voices
tools/.venv-tts/bin/python tools/tts_bible.py NRSV --voice af_heart --jobs 1 --provider cpu
tools/run-tts-overnight.sh        # NRSV then NHEB, overnight, resumable
```

Each chapter becomes a small M4A in `data/audio/<TR>/`, tracked by a resumable index; on an M4 Max a whole Bible takes about ten hours. The reader picks the generated audio up by itself (“This device · reads the …”). Audition voices in `data/audio/_samples/`.

## Changing things

| To change | Edit |
| --- | --- |
| App name, tagline | `config.js` |
| Colours, type, motion | `assets/css/base.css` (the tokens at the top) |
| A course, or add a new one | `assets/js/content/courses/` — see `tools/COURSES.md` |
| Book introductions | `assets/js/content/book-intros.js` |
| Reading plans | `assets/js/views/plans.js` |

After changing any file, run this so installed copies pick up the update:

```bash
node tools/build-precache.mjs
```

Check course content with `node tools/validate-courses.mjs` and introductions with `node tools/validate-intros.mjs`.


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
| NIV, ESV, NLT, CSB, NASB, NRSV text | Converted from e-book editions the reader owns | © their publishers (notices shown in About) |
| Tagged Hebrew OT (TAHOT), tagged Greek NT (TAGNT), brief lexicons (TBESH, TBESG) | [STEPBible Data](https://github.com/STEPBible/STEPBible-Data), Tyndale House, Cambridge — [STEPBible.org](https://www.stepbible.org) | CC BY 4.0 (reformatted for this app) |
| Cross-references | [OpenBible.info](https://www.openbible.info/labs/cross-references/) | CC BY |
| BSB narration (Bob Souer, Barry Hays, Jordan Gilbert) | [openbible.com](https://openbible.com/audio/), streamed | Public domain (CC0) |
| KJV, ASV and YLT narration (selected books) | [LibriVox](https://librivox.org) volunteers, streamed from the [Internet Archive](https://archive.org) | Public domain |
| Fraunces, Literata, Inter, Noto Serif Hebrew | Their respective authors | SIL Open Font License 1.1 |
| App code | This project | MIT |
| Courses and book introductions | This project | CC BY-SA 4.0 |

The ESV, NLT, NIV, NASB, CSB and NRSV are copyrighted by their publishers; their notices travel with the app (Settings → About). No audio is stored in this repository; the only generated audio is the local Kokoro narration described above, which lives in the git-ignored `data/audio/` folder. The map of LibriVox files is `assets/js/lib/audio-lv.js`.

Emmaus is an independent project. It is not affiliated with, endorsed by, or derived from the materials of BibleProject, Logos Bible Software (Faithlife), Crossway or Tyndale House Publishers. The courses are original writing and will contain mistakes; corrections are welcome.

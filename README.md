# Emmaus

**Hearts burning. Scriptures opened.**

[Open Emmaus](https://wesley-d5.github.io/emmaus/) · [Find a first lesson](https://wesley-d5.github.io/emmaus/#/learn?tab=start) · [Explore a word](https://wesley-d5.github.io/emmaus/#/word/G3056)

Emmaus is a free Bible reader and school. Open a passage, ask a question about a particular word, follow a journey on the map, or hear a lesson. Reading history, annotations and progress stay in the current browser profile. Use the backup and restore tools when changing devices or sites.

## Start here

- **Follow a story.** Open [Genesis 33](https://wesley-d5.github.io/emmaus/#/gallery/gen/33), see the brothers on the road and compare the artist’s choices with the text. Each of the 1,189 chapters has a painting, a spoken guide and a listening question. Play the art tour to follow the paintings in sequence, or pause after each chapter. In the gallery you can open the passage and inspect the sources for the picture. Images are AI-assisted acrylic-style interpretations. Archaeology can inform materials, buildings and places. Clothing, faces, gestures and scene layouts often have to be imagined.
- **Learn at your own pace.** Choose a few interests for a three-lesson route. Each course has its own reading list. You can try a translation, listen to a scene, take a speaking part, rearrange a story or test a claim against a passage. In [What Lasts?](https://wesley-d5.github.io/emmaus/#/learn/ecclesiastes/time) you can reconstruct the fourteen pairs of Ecclesiastes 3.
- **Study a word in its sentence.** Open a verse, then a Hebrew or Greek word. Follow forms, meanings and other occurrences. Match words from one verse with their short English labels. The exercise marks forms specific to the traditional Greek text. Selected passages add historical background and differing readings, with links for further study. A short gloss is only a starting point.
- **Read comfortably.** Use the reading settings to adjust typography, spacing, layout and motion. The reader can collapse its controls as you move down the page and restore them on the way back up.
- **Come back tomorrow.** Keep notes, highlights, memory cards and reading plans on your device. The library has introductions to all 66 books. Search by phrase, prefix, word or Strong’s number.

## Living paintings

[Download the offline field guide, painting index and short film](https://github.com/Wesley-D5/emmaus/releases/tag/living-paintings-2026.12.29).

Start with [A silent lyre](https://wesley-d5.github.io/emmaus/#/gallery/psa/137?collection=story&painting=exile) in Psalm 137. Watch the willow tips, the short fringe of the cloak and the lights on the river. Try **Breeze** and follow a single reflection. The guide includes the complete BSB text and 26 full-size pictures. The remaining 1,246 pictures are smaller so the file stays portable.

Choose **Full screen** on an enlarged illustration. Turn a phone sideways and drag, or enable **Tilt** where available. Select a verse to choose a narrator or prepare a message with each verse on its own.

Open [Night skies](https://wesley-d5.github.io/emmaus/#/gallery/gen/15?collection=night) and choose **View collection**. Watch for a shooting star, or try **Breeze** on a landscape. Swipe or use the arrow keys to move between paintings. In the enlarged view, press 1, 2 or 3 to explore a detail, 0 to see the whole scene, or use **Original** to compare the still painting.

The 1,189 chapters, 83 additional paintings and their previews use small scene files downloaded as needed. Each scene describes how light, water, fabric and plants respond to the weather. Each picture has its own depth field for the panoramic camera. The local preparation process uses DINOv2 with registers to identify materials, SegFormer to refine clothing boundaries, and Depth Anything V2 Small to estimate relative distance. Only the resulting scene data goes to the browser. Stars shimmer in the 55 scenes with night paths, and a shooting star passes occasionally. Six terrain maps use a separate lighting effect beneath the place names. The app respects reduced motion. Devices without WebGL 2 use simpler lighting and particles. Save paintings in Downloads to take the scenes offline.

## Listening

Choose a narrator in the player. The app distinguishes recorded readers, AI voices, a device’s built-in speech, publisher players and personal imports. A publisher’s player or website may require internet access or a separate account. Printed editions can differ from a reader’s recording.

| Feature | Public site | Edition with a full media library |
| --- | --- | --- |
| Human Bible audio | BSB, KJV, ASV and YLT from public recordings, plus publisher options | Local recordings in those four translations, plus publisher options |
| Cedar | Generates English audio in the browser for any of the eleven editions after a one-time model download of about 110 MB | Recorded AI narration for each chapter |
| Olive and Cedar for teaching | Lessons, journeys, art tours and chapter questions from GitHub Releases | The same teaching voices from the host |
| Dramatic readings | Selected BSB scenes with an AI cast | The same scenes |

The public Cedar player downloads its model from Hugging Face and checks the file before use. It generates speech on the device. Its pace depends on the hardware. For offline use, save the relevant text and voice while connected, then try them in airplane mode. Remote streams still require a connection. Download options depend on the site and available storage.

## Preview a checkout

With a recent Node.js installation, run `npm run serve` and open [localhost on port 4173](http://localhost:4173/). The preview supports audio seeking. Without the optional media library it selects public recordings. For a different port use `node tools/serve.mjs 4180`.

The app uses HTML, CSS and JavaScript modules. `tools/index.source.html` is the editable template and `assets/js/main.js` starts the reader. During development, run `node tools/serve.mjs 4180 . --source` on a separate port to see changes directly, with the service worker off. The router loads screens from `assets/js/views/`. Public hosting uses GitHub Pages at the repository root on `main`. The public audio manifest points at the two teaching releases for this project. Update `assets/js/lib/distribution.js` to use your own releases if you maintain a fork.

## Working on the app

| To change | Start with |
| --- | --- |
| App name and tagline | `config.js` |
| Typography and reading controls | `assets/css/reading.css`, `assets/js/views/reader.js` |
| A course | `assets/js/content/courses/`, `assets/js/content/workshop.js`, `tools/COURSES.md` |
| Starting interests and course references | `assets/js/content/starters.js`, `assets/js/content/course-sources.js` |
| Word and passage discussions | `assets/js/content/word-stories.js`, `assets/js/content/passage-voices.js` |
| Chapter art and gallery notes | `assets/js/content/paintings.js`, `assets/js/content/art-notes.js` |
| Motion, detail views and gallery collections | `assets/js/lib/living/`, `assets/js/lib/art-motion.js`, `assets/js/lib/gallery-sets.js`, `tools/validate-motion.mjs` |
| Narration and playback | `tools/narration/`, `assets/js/lib/audio.js`, `assets/js/lib/player.js` |

Run `npm run validate` to check courses, chapters, art, passages and language tools. Rebuild the chapter index with `node tools/build-chapters.mjs` when course references change. For spoken changes, regenerate and verify both sets of teaching tracks and timings before release. `node tools/narration/lessons.mjs --verify` checks narration fingerprints. On the media build host run `node tools/build-precache.mjs` to refresh the inventory and offline packs before packaging the site.

For GitHub Pages, install esbuild and sharp (`npm install --no-save --package-lock=false esbuild@0.28.2 sharp@0.35.6`) with Node 22 or later, then run `node tools/build-pages.mjs`. Check in the resulting `index.html`, `precache.json`, `sw.js` and generated assets with the source changes. The build keeps the previous set for open tabs. The two audio releases must contain the teaching assets referenced by `data/editions`. For a separate media host, `node tools/build-online.mjs <empty-directory>` creates the signed-in app shell.

## Sources and licences

| What | Source | Licence |
| --- | --- | --- |
| BSB, KJV, ASV, YLT, NHEB text | [scrollmapper/bible_databases](https://github.com/scrollmapper/bible_databases) | Public domain |
| NIV, ESV, NLT, CSB, NASB, NRSV text | Converted from e-book editions the reader owns | © their publishers (notices shown in About) |
| Tagged Hebrew OT (TAHOT), tagged Greek NT (TAGNT), brief lexicons (TBESH, TBESG) | [STEPBible Data](https://github.com/STEPBible/STEPBible-Data), Tyndale House, Cambridge — [STEPBible.org](https://www.stepbible.org) | CC BY 4.0 (reformatted for this app) |
| Cross-references | [OpenBible.info](https://www.openbible.info/labs/cross-references/) | CC BY |
| BSB narration (Bob Souer, Barry Hays, Jordan Gilbert) | [openbible.com](https://openbible.com/audio/), streamed | Public domain (CC0) |
| Public KJV, ASV and YLT readings | [LibriVox](https://librivox.org) volunteers, streamed from the [Internet Archive](https://archive.org) | Public domain |
| Fraunces, Literata, Inter, Noto Serif Hebrew, Atkinson Hyperlegible Next | Their respective authors | SIL Open Font License 1.1 |
| Generated readings | [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) and [ONNX Runtime](https://github.com/microsoft/onnxruntime) | [Voice credits and runtime notices](data/voice/NOTICE.txt) |
| App code | This project | MIT |
| Courses and book introductions | This project | CC BY-SA 4.0 |

The ESV, NLT, NIV, NASB, CSB and NRSV are copyrighted by their publishers. See the notices in About. Texts and third-party audio retain their respective terms. The public repository includes selected edited public-domain chapters and original dramatic readings. The voice menu identifies edits, including passages that combine human and generated speech. Files you import stay on your device.

Emmaus is independent. Mentioning an outside resource does not imply affiliation or endorsement. Corrections to the lessons, illustrations and study notes are welcome.

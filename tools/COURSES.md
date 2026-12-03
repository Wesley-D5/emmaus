# Writing courses for Emmaus

A course is one JavaScript module in `assets/js/content/courses/<id>.js` with a default export.
Lessons are a list of **blocks**. The app renders each block as an animated, interactive component.
`assets/js/content/courses/whole-story.js` is the reference example — read its first lesson before writing.

Always validate: `node tools/validate-courses.mjs <id>` must report **0 errors**.

Helpers while writing:

```
node tools/verse.mjs "Gen 1:1-3"        # exact BSB wording of a passage (use this for every quote)
node tools/verse.mjs --word shalom      # find Strong's ids by English gloss or transliteration
node tools/verse.mjs --strong H7965G    # show a lexicon entry
```

## Ground rules

- **Original writing only.** Do not reproduce or closely paraphrase any existing course, video script,
  study guide, commentary or study-Bible note. Well-known scholarly observations (a chiasm, a repeated
  key word, a narrative pattern) are fine to teach; the wording, framing and examples must be your own.
- **The text is the teacher.** Every claim should send the learner to a passage they can open. Prefer
  showing a pattern in the text over asserting a conclusion.
- **Accuracy.** Never quote Scripture from memory. Scripture blocks pull the real text at runtime; any phrase
  you put in `highlight` / `links` must appear verbatim in the **BSB** (check with `tools/verse.mjs`).
  Never type Hebrew or Greek yourself — use `word` blocks and `{{H1234}}` tokens, which pull the lemma from the lexicon.
- **Tone.** Warm, clear, curious, concrete. Second person. Short paragraphs. No filler, no hype,
  no sermonising. Broadly Christian and text-focused; where traditions or scholars differ (dating, authorship,
  interpretation) say so briefly and fairly rather than taking a side.
- **Shape of a lesson.** 12–18 blocks, ~900–1400 words of prose. Open with a hook, build one big idea,
  let the learner *do* something (practice, compare, chiasm, thread…), land it, then `quiz` (3–4 questions) and `reflect`.
  At least 5 different interactive block types per lesson; never more than two `text` blocks in a row.
- A course has 5–6 lessons that build on each other.

## Course shape

```js
export default {
  id: 'jonah',                      // kebab-case, same as the filename
  title: 'Jonah: The Prophet Who Ran',
  subtitle: 'One line that sells the course',
  description: 'Two or three sentences on what this course covers and why it matters.',
  color: 'teal',        // gold | ember | rose | violet | lapis | teal | olive | sky | coral | magenta
  glyph: 'fish',        // scroll | tree | crown | flame | mountain | wave | star | lamp | quill | dove | key | eye | harp | fish | temple | seed | rings | path
  level: 'Deep Dive',   // Foundations | Intermediate | Deep Dive
  outcomes: ['Three to five things the learner will be able to do', '…', '…'],
  lessons: [
    {
      id: 'running',                // kebab-case, unique in the course
      title: 'Down, Down, Down',
      summary: 'One sentence shown on the course page.',
      minutes: 12,
      scene: 'waters',  // hero animation: light | stars | waters | garden | fire | mountain | city | scroll | dust | dawn
      keyVerse: 'Jonah 1:3',
      blocks: [ /* … */ ],
    },
  ],
};
```

## Inline tokens (inside any `html`, `text`, `note`, `task`, `caption` string)

- `[[John 3:16]]` or `[[Gen 1:26-28|the image of God]]` — verse link with a hover preview of the text.
- `{{H7965G}}` or `{{H7965G|shalom}}` — a chip that shows the Hebrew/Greek word and opens its word study.
- Allowed HTML tags: `p strong em ul ol li br h3 h4 blockquote sup`. No attributes, no other tags.

References accept normal forms: `Gen 1:1`, `Genesis 1:1-5`, `Gen 1:26-2:3`, `Ps 23`, `Isa 40-55`, `1 Sam 16:7`, `Jude 5`.

## Blocks

```js
// Prose. Keep each block to 1–3 short paragraphs.
{ type: 'text', html: '<p>…</p>' }

// Section divider.
{ type: 'heading', kicker: 'Part two', title: 'The Pattern Repeats' }

// A passage, pulled live from the Bible data (BSB). `highlight` phrases get an animated underline.
{ type: 'scripture', ref: 'Gen 1:1-3', highlight: ['formless and void', 'Let there be light'], caption: 'Optional one-line comment.' }

// Callout. tone: insight | context | question | caution | key
{ type: 'callout', tone: 'insight', title: 'Notice the number', html: '<p>…</p>' }

// Original-language word card. Lemma, transliteration, gloss and usage count come from the lexicon.
{ type: 'word', strong: 'H7965G', note: '<p>Why this word matters here…</p>' }

// Mirror structure. Labels pair up: A with A′, B with B′. Mark the turning point with center: true.
{ type: 'chiasm', title: 'The sailors’ fear', ref: 'Jonah 1:4-16', intro: 'Optional sentence.',
  lines: [
    { label: 'A', text: 'The LORD hurls a wind; the sailors fear', ref: 'Jonah 1:4-5' },
    { label: 'B', text: '…' },
    { label: 'X', text: 'The turning point', center: true },
    { label: 'B′', text: '…' },
    { label: 'A′', text: '…' },
  ],
  note: '<p>What the shape is telling us.</p>' }

// Poetic parallelism. Type the two half-lines exactly as in the BSB; `links` connect matching phrases
// (each phrase must appear in its half-line). kind: echo | contrast | build | intensify
{ type: 'parallel', title: 'Two lines, one thought', ref: 'Ps 19:1',
  lines: [ { a: 'The heavens declare the glory of God;', b: 'the skies proclaim the work of His hands.', kind: 'echo',
             links: [['heavens', 'skies'], ['declare', 'proclaim'], ['the glory of God', 'the work of His hands']],
             note: 'Optional sentence about this pair.' } ] }

// Horizontal timeline. Dates are free text.
{ type: 'timeline', title: 'From promise to exile', events: [ { date: 'c. 2000 BC', title: 'Abraham', text: 'One or two sentences.', ref: 'Gen 12:1-3' } ] }

// A theme traced across the whole canon (3–8 stops, in canonical order). Each stop sits on a map of the Bible.
{ type: 'thread', title: 'The tree of life', intro: 'Optional sentence.',
  stops: [ { ref: 'Gen 2:9', title: 'Planted', text: 'One or two sentences.' }, /* … */ ] }

// Two passages side by side with matching phrases colour-linked. Phrases must appear verbatim in the BSB text
// of each side. Keep each side to 1–4 verses.
{ type: 'compare', title: 'Creation and flood', intro: 'Optional.',
  left: { ref: 'Gen 1:2', label: 'Before creation' }, right: { ref: 'Gen 8:1', label: 'After the flood' },
  links: [ { a: 'Spirit of God', b: 'wind', note: 'Same Hebrew word: ruach.' } ],
  note: '<p>Optional conclusion.</p>' }

// Paired columns (days 1–3 / days 4–6; chapter 1 / chapter 3 …).
{ type: 'pairs', title: 'Forming and filling', leftHead: 'Realms', rightHead: 'Rulers', intro: 'Optional.',
  rows: [ { left: { title: 'Day 1', text: 'Light and dark', ref: 'Gen 1:3-5' }, right: { title: 'Day 4', text: 'Sun, moon, stars', ref: 'Gen 1:14-19' }, link: 'What connects them' } ],
  note: '<p>Optional.</p>' }

// Click-through sequence — good for walking through an argument or a method.
{ type: 'steps', title: 'How to trace a repeated word', items: [ { title: 'Spot it', html: '<p>…</p>' } ] }

// Flip cards — terms, characters, symbols.
{ type: 'cards', title: 'Optional', items: [ { front: 'Tabernacle', back: 'A portable Eden: …', ref: 'Exod 25:8' } ] }

// Multiple choice. `answer` is the 0-based index of the right option. Always explain.
{ type: 'quiz', questions: [ { q: '…?', options: ['…', '…', '…', '…'], answer: 2, explain: 'Why.' } ] }

// Journal prompt (saved privately in the learner's browser).
{ type: 'reflect', prompt: 'A question that moves from the text to the learner’s life.' }

// Hands-on exercise in the reader. `reveal` is the "what to notice" list shown after they try.
{ type: 'practice', title: 'Your turn', ref: 'Jonah 1', task: '<p>Read the chapter and count how many times …</p>', reveal: ['“Down” appears in vv. 3 (twice) and 5', '…'] }

// The literary structure of a book or section, drawn to scale. `range` is a reference.
{ type: 'structure', title: 'The shape of Jonah', parts: [ { label: 'Running', range: 'Jonah 1', text: 'Short description.' } ] }

// Nested or stacked zones. shape: rings (first layer = outermost) | stack (first = top).
{ type: 'layers', title: 'Zones of holiness', shape: 'rings', intro: 'Optional.',
  layers: [ { label: 'The land', text: '…', ref: 'Gen 2:8' }, { label: 'The garden', text: '…' }, { label: 'The centre', text: '…' } ],
  note: '<p>Optional.</p>' }

// Pull quote (your own line or a short verse phrase).
{ type: 'quote', text: 'The Bible ends where it began — only better.', cite: 'optional source' }

// Full-width animated interlude with a line of text. scene: same list as lesson.scene
{ type: 'scene', scene: 'stars', title: 'Count the stars', text: 'If you are able.' }

// Big animated numbers.
{ type: 'stats', items: [ { value: '7', label: 'Hebrew words in Genesis 1:1', note: 'optional' } ] }
```

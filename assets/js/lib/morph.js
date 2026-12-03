// Human-readable grammar from morphology codes.
// Hebrew/Aramaic codes follow the OpenScriptures scheme; Greek codes follow Robinson's scheme
// with the Tyndale House extensions used in the STEPBible data.

const H_STEM = { q: 'Qal', N: 'Niphal', p: 'Piel', P: 'Pual', h: 'Hiphil', H: 'Hophal', t: 'Hithpael', o: 'Polel', O: 'Polal', r: 'Hithpolel', m: 'Poel', M: 'Poal', k: 'Palel', K: 'Pulal', Q: 'Qal passive', l: 'Pilpel', L: 'Polpal', f: 'Hithpalpel', D: 'Nithpael', j: 'Pealal', i: 'Pilel', u: 'Hothpaal', c: 'Tiphil', v: 'Hishtaphel', w: 'Nithpalel', y: 'Nithpoel', z: 'Hithpoel' };
const A_STEM = { q: 'Peal', Q: 'Peil', u: 'Hithpeel', p: 'Pael', P: 'Ithpaal', M: 'Hithpaal', a: 'Aphel', h: 'Haphel', s: 'Saphel', e: 'Shaphel', H: 'Hophal', i: 'Ithpeel', t: 'Hishtaphel', v: 'Ishtaphel', w: 'Hithaphel', o: 'Polel', z: 'Ithpoel', r: 'Hithpolel', f: 'Hithpalpel', b: 'Hephal', c: 'Tiphel', m: 'Poel', l: 'Palpel', L: 'Ithpalpel', O: 'Ithpolel', G: 'Ittaphal' };
const H_FORM = { p: 'perfect', q: 'sequential perfect', i: 'imperfect', w: 'sequential imperfect', h: 'cohortative', j: 'jussive', v: 'imperative', r: 'active participle', s: 'passive participle', a: 'infinitive absolute', c: 'infinitive construct' };
const PERSON = { 1: '1st person', 2: '2nd person', 3: '3rd person' };
const H_GENDER = { m: 'masculine', f: 'feminine', c: 'common', b: 'both' };
const H_NUMBER = { s: 'singular', p: 'plural', d: 'dual' };
const H_STATE = { a: 'absolute', c: 'construct', d: 'determined' };
const H_NOUN = { c: 'Noun', g: 'Gentilic noun', p: 'Proper noun' };
const H_ADJ = { a: 'Adjective', c: 'Cardinal number', g: 'Gentilic adjective', o: 'Ordinal number' };
const H_PRON = { d: 'Demonstrative pronoun', f: 'Indefinite pronoun', i: 'Interrogative pronoun', p: 'Personal pronoun', r: 'Relative pronoun' };
const H_PART = { a: 'Affirmation particle', d: 'Definite article', e: 'Exhortation particle', i: 'Interrogative particle', j: 'Interjection', m: 'Demonstrative particle', n: 'Negative particle', o: 'Direct object marker', r: 'Relative particle' };

function hebrew(code) {
  const lang = code[0] === 'A' ? 'Aramaic' : 'Hebrew';
  const c = code.slice(1);
  const pos = c[0];
  const join = (...a) => a.filter(Boolean).join(', ');
  const pgn = (s) => join(PERSON[s[0]], H_GENDER[s[1]], H_NUMBER[s[2]]);
  let text = '';
  switch (pos) {
    case 'V': {
      const stem = (lang === 'Aramaic' ? A_STEM : H_STEM)[c[1]] || '';
      const form = H_FORM[c[2]] || '';
      const rest = c.slice(3);
      const tail = /[rs]/.test(c[2]) ? join(H_GENDER[rest[0]], H_NUMBER[rest[1]], H_STATE[rest[2]]) : /[ac]/.test(c[2]) ? '' : pgn(rest);
      text = join(`Verb`, stem, form, tail);
      break;
    }
    case 'N': text = join(H_NOUN[c[1]] || 'Noun', H_GENDER[c[2]], H_NUMBER[c[3]], H_STATE[c[4]]); break;
    case 'A': text = join(H_ADJ[c[1]] || 'Adjective', H_GENDER[c[2]], H_NUMBER[c[3]], H_STATE[c[4]]); break;
    case 'P': text = join(H_PRON[c[1]] || 'Pronoun', c.length > 2 ? pgn(c.slice(2)) : ''); break;
    case 'T': text = H_PART[c[1]] || 'Particle'; break;
    case 'R': text = 'Preposition'; break;
    case 'C': text = 'Conjunction'; break;
    case 'D': text = 'Adverb'; break;
    case 'S': text = join('Suffix', c.length > 2 ? pgn(c.slice(2)) : ''); break;
    default: text = '';
  }
  return text ? `${text}${lang === 'Aramaic' ? ' (Aramaic)' : ''}` : code;
}

const G_CASE = { N: 'nominative', G: 'genitive', D: 'dative', A: 'accusative', V: 'vocative' };
const G_NUM = { S: 'singular', P: 'plural' };
const G_GEN = { M: 'masculine', F: 'feminine', N: 'neuter' };
const G_TENSE = { P: 'present', I: 'imperfect', F: 'future', A: 'aorist', R: 'perfect', L: 'pluperfect' };
const G_VOICE = { A: 'active', M: 'middle', P: 'passive', E: 'middle or passive', D: 'middle deponent', O: 'passive deponent', N: 'middle/passive deponent', Q: 'impersonal active', X: 'no voice' };
const G_MOOD = { I: 'indicative', S: 'subjunctive', O: 'optative', M: 'imperative', N: 'infinitive', P: 'participle' };
const G_POS = { N: 'Noun', A: 'Adjective', T: 'Article', V: 'Verb', P: 'Personal pronoun', R: 'Relative pronoun', C: 'Reciprocal pronoun', D: 'Demonstrative pronoun', K: 'Correlative pronoun', I: 'Interrogative pronoun', X: 'Indefinite pronoun', Q: 'Correlative/interrogative pronoun', F: 'Reflexive pronoun', S: 'Possessive pronoun',
  ADV: 'Adverb', CONJ: 'Conjunction', COND: 'Conditional', PRT: 'Particle', PREP: 'Preposition', INJ: 'Interjection', ARAM: 'Aramaic word', HEB: 'Hebrew word', 'N-PRI': 'Proper noun (indeclinable)', 'A-NUI': 'Numeral (indeclinable)', 'N-LI': 'Letter (indeclinable)', 'N-OI': 'Noun (indeclinable)' };
const G_SUFFIX = { P: 'person', L: 'place', T: 'title', C: 'comparative', S: 'superlative', N: 'negative', I: 'interrogative', K: 'crasis', ATT: 'Attic form', ABB: 'abbreviated', HEB: 'from Hebrew', ARAM: 'from Aramaic', LG: 'place/people', PG: 'person/people' };

function greek(code) {
  if (G_POS[code]) return G_POS[code];
  const parts = code.split('-');
  const pos = parts[0];
  const join = (...a) => a.filter(Boolean).join(', ');
  const cng = (s) => join(G_CASE[s[0]], G_NUM[s[1]], G_GEN[s[2]]);
  if (pos === 'V') {
    let t = parts[1] || '';
    const second = t[0] === '2'; if (second) t = t.slice(1);
    const tense = G_TENSE[t[0]], voice = G_VOICE[t[1]], mood = G_MOOD[t[2]];
    const tail = parts[2] || '';
    let extra = '';
    if (mood === 'participle') extra = cng(tail);
    else if (/^[123][SP]$/.test(tail)) extra = join(PERSON[tail[0]], G_NUM[tail[1]]);
    return join('Verb', `${second ? '2nd ' : ''}${tense || ''}`.trim(), voice, mood, extra);
  }
  const label = G_POS[pos] || G_POS[code.replace(/-.*$/, '')];
  if (!label) return code;
  let detail = '';
  const body = parts[1] || '';
  if (/^[123]/.test(body)) detail = join(PERSON[body[0]], cng(body.slice(1)));
  else if (/^[NGDAV][SP][MFN]?$/.test(body)) detail = cng(body);
  const suffix = parts.slice(2).map((s) => G_SUFFIX[s]).filter(Boolean).join(', ');
  return join(label, detail, suffix);
}

/** Decode a word's morphology code ("HVqp3ms", "V-AAI-3S") into plain English. */
export function parseMorph(code, strong = '') {
  if (!code) return '';
  try { return strong[0] === 'G' ? greek(code) : hebrew(code); } catch { return code; }
}

const LEX_POS = { N: 'noun', V: 'verb', A: 'adjective', ADV: 'adverb', Adv: 'adverb', PREP: 'preposition', Prep: 'preposition', CONJ: 'conjunction', Conj: 'conjunction', PRT: 'particle', Part: 'particle', INJ: 'interjection', Intj: 'interjection', T: 'article', P: 'pronoun', R: 'pronoun', D: 'pronoun', I: 'pronoun', X: 'pronoun', F: 'pronoun', S: 'pronoun', C: 'pronoun', K: 'pronoun', Q: 'pronoun', COND: 'conditional', Cond: 'conditional', Neg: 'negative', Inj: 'interjection', Pron: 'pronoun', Prt: 'particle' };
/** Decode a lexicon part-of-speech tag ("H:N-M", "G:V", "N:N-M-P"). */
export function lexPos(m) {
  if (!m) return '';
  const [lang, rest = ''] = m.split(':');
  const bits = rest.split('-');
  const pos = LEX_POS[bits[0]] || '';
  const g = { M: 'masculine', F: 'feminine', N: lang === 'G' ? 'neuter' : '', B: 'masc./fem.' }[bits[1]] || '';
  const kind = { P: 'personal name', L: 'place name', T: 'title', LG: 'place/people name', PG: 'people name' }[bits[2]] || '';
  const language = lang === 'A' ? 'Aramaic ' : '';
  if (kind) return `${language}${kind}`;
  return `${language}${[pos, g].filter(Boolean).join(', ')}`.trim();
}
